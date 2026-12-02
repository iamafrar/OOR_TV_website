import { PageHeader } from '@/components/admin/PageHeader'
import { VideoForm } from '@/components/admin/VideoForm'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'

export const metadata = { title: 'Add video' }

export default async function NewVideoPage() {
  await requireUser()
  const categories = await db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } })
  return (
    <>
      <PageHeader title="Add video" description="Paste a link from YouTube — the thumbnail is added automatically." />
      <VideoForm categories={categories} />
    </>
  )
}
