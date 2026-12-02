import type { Metadata } from 'next'

import { Container } from '@/components/site/Container'
import { FollowUs } from '@/components/site/FollowUs'
import { links } from '@/lib/links'
import { getParam } from '@/lib/params'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { getSocialLinks } from '@/lib/social'
import { ui } from '@/lib/ui'
import { ContactForm } from './ContactForm'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  return pageMetadata({ title: ui.contactTitle, description: ui.contactIntro, path: links.contact(), settings })
}

export default async function ContactPage({ searchParams }: Props) {
  const settings = await getSettings()
  const type = getParam(await searchParams, 'type')

  const details = [
    settings.contactEmail && { label: ui.email, value: settings.contactEmail, href: `mailto:${settings.contactEmail}` },
    settings.advertisingEmail && {
      label: ui.typeAdvertising,
      value: settings.advertisingEmail,
      href: `mailto:${settings.advertisingEmail}`,
    },
    settings.contactPhone && { label: 'Phone', value: settings.contactPhone, href: `tel:${settings.contactPhone.replace(/\s/g, '')}` },
    settings.whatsappNumber && {
      label: 'WhatsApp',
      value: settings.whatsappNumber,
      href: `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`,
    },
  ].filter(Boolean) as { label: string; value: string; href: string }[]

  return (
    <Container className="pt-8">
      <h1 className="border-t-4 border-navy pt-3 text-3xl font-black tracking-tight sm:text-4xl">{ui.contactTitle}</h1>
      <p className="mt-2 max-w-2xl text-muted">{ui.contactIntro}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm defaultType={['general', 'advertising', 'correction'].includes(type) ? type : 'general'} />
        </div>
        <aside className="space-y-8 lg:col-span-5">
          {(details.length > 0 || settings.address) && (
            <dl className="space-y-4 bg-mist p-5 ring-1 ring-line">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-xs font-black uppercase tracking-wider text-muted">{d.label}</dt>
                  <dd>
                    <a href={d.href} className="font-semibold text-navy-bright hover:underline">
                      {d.value}
                    </a>
                  </dd>
                </div>
              ))}
              {settings.address && (
                <div>
                  <dt className="text-xs font-black uppercase tracking-wider text-muted">Address</dt>
                  <dd className="whitespace-pre-line">{settings.address}</dd>
                </div>
              )}
            </dl>
          )}
          <FollowUs links={getSocialLinks(settings)} compact />
        </aside>
      </div>
    </Container>
  )
}
