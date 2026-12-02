import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/admin/PageHeader'
import { UserForm } from '@/components/admin/UserForm'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'

export const metadata = { title: 'Edit user' }

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(['ADMIN'])
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id <= 0) notFound()
  const user = await db.user.findUnique({ where: { id }, include: { photo: { select: { id: true, url: true, alt: true } } } })
  if (!user) notFound()

  return (
    <>
      <PageHeader title={`Edit ${user.name}`} />
      <UserForm
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          slug: user.slug,
          designation: user.designation ?? '',
          bio: user.bio ?? '',
          isActive: user.isActive,
          photo: user.photo,
        }}
      />
    </>
  )
}
