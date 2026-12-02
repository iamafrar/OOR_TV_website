import { notFound, redirect } from 'next/navigation'

import { ArticleForm } from '@/components/admin/ArticleForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { btn } from '@/components/admin/styles'
import { deleteArticle } from '@/lib/actions/articles'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDateTime, toDateTimeLocal } from '@/lib/format'
import { links } from '@/lib/links'
import { can } from '@/lib/permissions'

export const metadata = { title: 'Edit article' }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }

export default async function EditArticlePage({ params, searchParams }: Props) {
  const user = await requireUser()
  const id = Number((await params).id)
  const sp = await searchParams
  if (!Number.isInteger(id) || id <= 0) notFound()

  const article = await db.article.findUnique({
    where: { id },
    include: {
      tags: { select: { name: true } },
      featuredImage: { select: { id: true, url: true, alt: true } },
      ogImage: { select: { id: true, url: true, alt: true } },
      author: { select: { name: true } },
    },
  })
  if (!article) notFound()
  if (!can.editArticle(user, article)) redirect('/admin/articles?denied=1')

  const [categories, authors] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    can.chooseAuthor(user)
      ? db.user.findMany({
          where: { OR: [{ isActive: true }, { id: article.authorId }] },
          orderBy: { name: 'asc' },
          select: { id: true, name: true },
        })
      : Promise.resolve(null),
  ])

  return (
    <>
      {sp.saved && <Notice>{sp.saved === '1' ? 'Saved.' : sp.saved}</Notice>}
      <PageHeader
        title="Edit article"
        description={`By ${article.author.name} · last saved ${formatDateTime(article.updatedAt)} · ${article.views} views`}
        actions={
          <ConfirmButton action={deleteArticle.bind(null, article.id)} message="Delete this article? This cannot be undone." className={btn.secondary}>
            Delete
          </ConfirmButton>
        }
      />
      <ArticleForm
        categories={categories}
        authors={authors}
        article={{
          id: article.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt ?? '',
          content: article.content,
          language: article.language,
          status: article.status,
          publishedAt: toDateTimeLocal(article.publishedAt),
          isScheduled: article.status === 'PUBLISHED' && !!article.publishedAt && article.publishedAt > new Date(),
          isBreaking: article.isBreaking,
          isFeatured: article.isFeatured,
          youtubeUrl: article.youtubeUrl ?? '',
          imageCaption: article.imageCaption ?? '',
          metaTitle: article.metaTitle ?? '',
          metaDescription: article.metaDescription ?? '',
          categoryId: article.categoryId,
          authorId: article.authorId,
          tags: article.tags.map((t) => t.name).join(', '),
          featuredImage: article.featuredImage,
          ogImage: article.ogImage,
          publicUrl: links.article(article.slug),
        }}
      />
    </>
  )
}
