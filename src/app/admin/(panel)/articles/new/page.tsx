import { ArticleForm } from '@/components/admin/ArticleForm'
import { PageHeader } from '@/components/admin/PageHeader'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { can } from '@/lib/permissions'

export const metadata = { title: 'New article' }

export default async function NewArticlePage() {
  const user = await requireUser()
  const [categories, authors] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    can.chooseAuthor(user)
      ? db.user.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true } })
      : Promise.resolve(null),
  ])

  return (
    <>
      <PageHeader title="New article" description="Write in any language. Save a draft at any time, publish when ready." />
      <ArticleForm categories={categories} authors={authors} />
    </>
  )
}
