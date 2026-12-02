import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/admin/PageHeader'
import { VideoForm } from '@/components/admin/VideoForm'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { toDateTimeLocal } from '@/lib/format'

export const metadata = { title: 'Edit video' }

export default async function EditVideoPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(['ADMIN', 'EDITOR'])
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id <= 0) notFound()

  const [video, categories] = await Promise.all([
    db.video.findUnique({ where: { id }, include: { thumbnail: { select: { id: true, url: true, alt: true } } } }),
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
  ])
  if (!video) notFound()

  return (
    <>
      <PageHeader title="Edit video" />
      <VideoForm
        categories={categories}
        video={{
          id: video.id,
          title: video.title,
          youtubeUrl: video.youtubeUrl,
          description: video.description ?? '',
          language: video.language,
          categoryId: video.categoryId,
          thumbnail: video.thumbnail,
          publishedAt: toDateTimeLocal(video.publishedAt),
          isPublished: video.isPublished,
        }}
      />
    </>
  )
}
