'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

import { requireUser } from '../auth'
import { db } from '../db'
import { checkbox, fieldErrors, formToObject, optId, optText, type FormState } from '../form'
import { AUTO_LANGUAGE, detectLanguage } from '../languages'
import { revalidateSite } from '../revalidate'
import { sanitizeArticleHtml } from '../sanitize'
import { stripHtml } from '../text'
import { uniqueSlug } from '../unique-slug'

/** URLs already used by the website — a page cannot take these slugs. */
const RESERVED = new Set(['admin', 'api', 'news', 'category', 'tag', 'author', 'videos', 'search', 'latest', 'contact', 'media', 'rss.xml', 'sitemap.xml', 'robots.txt', 'news-sitemap.xml'])

const schema = z.object({
  id: optId,
  title: z.string().trim().min(2, 'Enter a title.').max(200),
  slug: optText(191),
  content: z.string().max(5_000_000).default(''),
  language: z.string().max(10).default(AUTO_LANGUAGE),
  metaDescription: optText(400),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(100),
  isPublished: checkbox,
  showInFooter: checkbox,
})

export async function savePage(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser(['ADMIN', 'EDITOR'])
  const parsed = schema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  const { id, ...data } = parsed.data

  const content = sanitizeArticleHtml(data.content)
  const slug = await uniqueSlug(
    data.slug || data.title,
    async (s) =>
      RESERVED.has(s) || Boolean(await db.page.findFirst({ where: { slug: s, NOT: { id: id ?? 0 } }, select: { id: true } })),
    'page',
  )
  const fields = {
    title: data.title,
    slug,
    content,
    language: data.language !== AUTO_LANGUAGE ? data.language : detectLanguage(data.title, stripHtml(content).slice(0, 2000)),
    metaDescription: data.metaDescription ?? null,
    sortOrder: data.sortOrder,
    isPublished: data.isPublished,
    showInFooter: data.showInFooter,
  }

  if (id) {
    await db.page.update({ where: { id }, data: fields })
    revalidateSite()
    return { ok: true, message: 'Page saved.' }
  }
  const created = await db.page.create({ data: fields })
  revalidateSite()
  redirect(`/admin/pages/${created.id}?saved=1`)
}

export async function deletePage(id: number) {
  await requireUser(['ADMIN', 'EDITOR'])
  await db.page.delete({ where: { id } }).catch(() => null)
  revalidateSite()
  redirect('/admin/pages?deleted=1')
}
