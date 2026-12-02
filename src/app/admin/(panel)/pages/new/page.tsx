import { PageForm } from '@/components/admin/PageForm'
import { PageHeader } from '@/components/admin/PageHeader'
import { requireUser } from '@/lib/auth'

export const metadata = { title: 'New page' }

export default async function NewPage() {
  await requireUser(['ADMIN', 'EDITOR'])
  return (
    <>
      <PageHeader title="New page" />
      <PageForm />
    </>
  )
}
