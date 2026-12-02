import Link from 'next/link'

import { PageHeader } from '@/components/admin/PageHeader'
import { PasswordForm, ProfileForm } from '@/components/admin/ProfileForms'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { links } from '@/lib/links'

export const metadata = { title: 'My profile' }

export default async function ProfilePage() {
  const me = await requireUser()
  const user = await db.user.findUniqueOrThrow({
    where: { id: me.id },
    include: { photo: { select: { id: true, url: true, alt: true } } },
  })

  return (
    <>
      <PageHeader
        title="My profile"
        description={
          <>
            Shown on your{' '}
            <Link href={links.author(user.slug)} target="_blank" className="font-semibold text-navy-bright underline">
              author page
            </Link>{' '}
            and under your articles.
          </>
        }
      />
      <div className="space-y-6">
        <ProfileForm
          profile={{
            name: user.name,
            email: user.email,
            designation: user.designation ?? '',
            bio: user.bio ?? '',
            photo: user.photo,
          }}
        />
        <PasswordForm />
      </div>
    </>
  )
}
