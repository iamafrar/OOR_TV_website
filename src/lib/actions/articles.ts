'use server'

import type { Prisma } from '@prisma/client'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { requireUser } from '../auth'
import { db } from '../db'
import { fromDateTimeLocal } from '../format'
import { checkbox, fieldErrors, formToObject, optId, optText, type FormState } from '../form'
import { AUTO_LANGUAGE, detectLanguage } from '../languages'
import { can } from '../permissions'
import { revalidateSite } from '../revalidate'
import { sanitizeArticleHtml } from '../sanitize'
import { slugify } from '../slugify'
import { excerptFromHtml, stripHtml } from '../text'
import { uniqueSlug } from '../unique-slug'
import { getYouTubeId } from '../youtube'

const schema = z.object({
  id: optId,
  title: z.string().trim().min(3, 'Write a headline (at least 3 characters).').max(300),
  slug: optText(191),
  excerpt: optText(1000),
  content: z.string().max(5_000_000).default(''),
  language: z.string().max(10).default(AUTO_LANGUAGE),
  categoryId: optId,
  authorId: optId,
  tags: optText(1000),
  featuredImageId: optId,
  ogImageId: optId,
  imageCaption: optText(300),
  youtubeUrl: optText(300).refine((v) => !v || getYouTubeId(v), 'Enter a valid YouTube link.'),
  metaTitle: optText(200),
  metaDescription: optText(400),
  publishedAt: optText(30),
  isBreaking: checkbox,
  isFeatured: checkbox,
  intent: z.enum(['draft', 'publish']),
})

function parseTags(raw: string | undefined) {
  const seen = new Set<string>()
  const tags: { name: string; slug: string }[] = []
  for (const part of (raw ?? '').split(/[,،\n]/)) {
    const name = part.trim().replace(/^#/, '').slice(0, 100)
    const slug = slugify(name)
    if (!name || !slug || seen.has(slug)) continue
    seen.add(slug)
    tags.push({ name, slug })
    if (tags.length >= 15) break
  }
  return tags
}

/** Create or update an article. "Publish" with a future date = scheduled. */
export async function saveArticle(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = schema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  const data = parsed.data

  const existing = data.id
    ? await db.article.findUnique({ where: { id: data.id }, select: { id: true, authorId: true, publishedAt: true, slug: true } })
    : null
  if (data.id && !existing) return { error: 'This article no longer exists.' }
  if (existing && !can.editArticle(user, existing)) return { error: 'You can only edit your own articles.' }

  const content = sanitizeArticleHtml(data.content)
  const publishing = data.intent === 'publish'
  if (publishing && !stripHtml(content) && !content.includes('<img') && !content.includes('<iframe')) {
    return { errors: { content: 'Write the story before publishing.' }, error: 'The article body is empty.' }
  }

  // Language: auto-detect from what the writer typed (any language/script)
  const language =
    data.language && data.language !== AUTO_LANGUAGE
      ? data.language
      : detectLanguage(data.title, data.excerpt, stripHtml(content).slice(0, 2000))

  const slug = await uniqueSlug(
    data.slug || data.title,
    async (s) => Boolean(await db.article.findFirst({ where: { slug: s, NOT: { id: data.id ?? 0 } }, select: { id: true } })),
    'article',
  )

  // Author: reporters always write as themselves; editors/admins may choose
  const authorId = can.chooseAuthor(user) ? (data.authorId ?? existing?.authorId ?? user.id) : (existing?.authorId ?? user.id)

  const chosenDate = fromDateTimeLocal(data.publishedAt)
  const publishedAt = publishing ? (chosenDate ?? existing?.publishedAt ?? new Date()) : (chosenDate ?? existing?.publishedAt ?? null)

  const tags = parseTags(data.tags)
  const fields = {
    title: data.title,
    slug,
    excerpt: data.excerpt ?? (content ? excerptFromHtml(content) : null),
    content,
    language,
    status: publishing ? ('PUBLISHED' as const) : ('DRAFT' as const),
    publishedAt,
    isBreaking: data.isBreaking,
    isFeatured: data.isFeatured,
    youtubeUrl: data.youtubeUrl ?? null,
    imageCaption: data.imageCaption ?? null,
    metaTitle: data.metaTitle ?? null,
    metaDescription: data.metaDescription ?? null,
    featuredImage: data.featuredImageId ? { connect: { id: data.featuredImageId } } : existing ? { disconnect: true } : undefined,
    ogImage: data.ogImageId ? { connect: { id: data.ogImageId } } : existing ? { disconnect: true } : undefined,
    category: data.categoryId ? { connect: { id: data.categoryId } } : existing ? { disconnect: true } : undefined,
    author: { connect: { id: authorId } },
  } satisfies Prisma.ArticleUpdateInput

  const tagOps = tags.map((t) => ({ where: { slug: t.slug }, create: t }))

  let id: number
  if (existing) {
    await db.article.update({
      where: { id: existing.id },
      data: { ...fields, tags: { set: [], connectOrCreate: tagOps } },
    })
    id = existing.id
  } else {
    const created = await db.article.create({
      data: { ...fields, tags: { connectOrCreate: tagOps } } as Prisma.ArticleCreateInput,
    })
    id = created.id
  }

  revalidateSite()

  const scheduled = publishing && publishedAt && publishedAt > new Date()
  const message = publishing ? (scheduled ? 'Scheduled — it will go live at the chosen time.' : 'Published! It is live on the website.') : 'Draft saved.'

  if (!existing) redirect(`/admin/articles/${id}?saved=${encodeURIComponent(message)}`)
  return { ok: true, message }
}

export async function deleteArticle(id: number) {
  const user = await requireUser()
  const article = await db.article.findUnique({ where: { id }, select: { authorId: true } })
  if (!article) redirect('/admin/articles')
  if (!can.editArticle(user, article)) redirect('/admin/articles?denied=1')

  await db.article.delete({ where: { id } })
  revalidateSite()
  redirect('/admin/articles?deleted=1')
}

/** One-click toggles from the articles list. */
export async function toggleArticleFlag(id: number, flag: 'isBreaking' | 'isFeatured') {
  const user = await requireUser()
  const article = await db.article.findUnique({ where: { id }, select: { authorId: true, isBreaking: true, isFeatured: true } })
  if (!article || !can.editArticle(user, article)) return
  await db.article.update({ where: { id }, data: { [flag]: !article[flag] } })
  revalidateSite()
}
