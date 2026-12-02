import Link from 'next/link'

import { links } from '@/lib/links'
import { SITE } from '@/lib/site'
import type { SocialLink } from '@/lib/social'
import { ui } from '@/lib/ui'
import { Container } from './Container'
import { Logo } from './Logo'
import { SocialLinks } from './SocialLinks'

type Props = {
  siteName: string
  logoUrl: string | null
  aboutText: string | null
  categories: { id: number; name: string; slug: string }[]
  pages: { title: string; slug: string }[]
  socialLinks: SocialLink[]
}

export function Footer({ siteName, logoUrl, aboutText, categories, pages, socialLinks }: Props) {
  const year = new Date().getFullYear()
  const quickLinks = [
    { href: links.latest(), label: ui.latestNews },
    { href: links.videos(), label: ui.videos },
    ...pages.map((p) => ({ href: links.page(p.slug), label: p.title })),
    { href: links.contact(), label: ui.contact },
  ]

  return (
    <footer className="mt-16 border-t-4 border-gold bg-navy text-white">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo siteName={siteName} logoUrl={logoUrl} tone="dark" size={60} />
          {aboutText && <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85">{aboutText}</p>}
          <p className="mb-2 mt-6 text-sm font-bold text-gold-light">{ui.followUs}</p>
          <SocialLinks links={socialLinks} size={19} className="flex-wrap gap-2" itemClassName="size-10 bg-white/10 hover:bg-gold hover:text-navy" />
        </div>

        <nav aria-label={ui.sections}>
          <h2 className="mb-4 text-sm font-black uppercase tracking-widest text-gold-light">{ui.sections}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={links.category(c.slug)} className="text-white/85 hover:text-white hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={ui.quickLinks}>
          <h2 className="mb-4 text-sm font-black uppercase tracking-widest text-gold-light">{ui.quickLinks}</h2>
          <ul className="space-y-2">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/85 hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <div className="border-t border-white/10">
        <Container className="py-5 text-center text-sm text-white/75">
          <p>
            © {year} {SITE.legalName}. <span aria-hidden className="mx-1 text-white/40">||</span> Powered by{' '}
            <a
              href="https://www.forgex-solutions.com/"
              target="_blank"
              rel="noopener"
              className="font-semibold text-gold-light underline-offset-4 hover:text-white hover:underline"
            >
              ForgeX Solutions
            </a>
            .
          </p>
        </Container>
      </div>
    </footer>
  )
}
