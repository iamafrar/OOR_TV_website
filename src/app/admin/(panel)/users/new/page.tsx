import { PageHeader } from '@/components/admin/PageHeader'
import { UserForm } from '@/components/admin/UserForm'
import { requireUser } from '@/lib/auth'

export const metadata = { title: 'Add user' }

export default async function NewUserPage() {
  await requireUser(['ADMIN'])
  return (
    <>
      <PageHeader title="Add user" description="Create a login for a reporter, editor or admin." />
      <UserForm />
    </>
  )
}
