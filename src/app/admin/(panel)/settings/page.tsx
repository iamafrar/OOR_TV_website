import { PageHeader } from '@/components/admin/PageHeader'
import { SettingsForm, type SettingsValues } from '@/components/admin/SettingsForm'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { SETTINGS_DEFAULTS } from '@/lib/settings'

export const metadata = { title: 'Site settings' }

export default async function SettingsPage() {
  await requireUser(['ADMIN'])
  const row = await db.siteSettings.findUnique({
    where: { id: 1 },
    include: { logo: { select: { id: true, url: true, alt: true } } },
  })
  const { logo, updatedAt: _u, ...rest } = row ?? { ...SETTINGS_DEFAULTS, logo: null }

  return (
    <>
      <PageHeader title="Site settings" description="Changes appear on the website as soon as you save." />
      <SettingsForm s={rest as SettingsValues} logo={logo && 'id' in logo ? logo : null} />
    </>
  )
}
