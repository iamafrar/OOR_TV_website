import { notFound } from 'next/navigation'

import { PageForm } from '@/components/admin/PageForm'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'

export const metadata = { title: 'Edit page' }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }

export default async function EditPage({ params, searchParams }: Props) {
  await requireUser(['ADMIN', 'EDITOR'])
  const id = Number((await params).id)
  const sp = await searchParams
  if (!Number.isInteger(id) || id <= 0) notFound()
  const page = await db.page.findUnique({ where: { id } })
  if (!page) notFound()

  return (
    <>
      {sp.saved && <Notice>Page created.</Notice>}
      <PageHeader title="Edit page" description={`/${page.slug}`} />
      <PageForm
        page={{
          id: page.id,
          title: page.title,
          slug: page.slug,
          content: page.content,
          language: page.language,
          metaDescription: page.metaDescription ?? '',
          sortOrder: page.sortOrder,
          isPublished: page.isPublished,
          showInFooter: page.showInFooter,
        }}
      />
    </>
  )
}
