import Link from 'next/link'

import { formatFullDate, toISO } from '@/lib/format'
import { links } from '@/lib/links'
import type { SocialLink } from '@/lib/social'
import { ui } from '@/lib/ui'
import { LiveDot, SearchIcon } from '../icons'
import { Container } from './Container'
import { Logo } from './Logo'
import { MobileMenu, type MenuLink } from './MobileMenu'
import { SocialLinks } from './SocialLinks'

type Props = {
  siteName: string
  logoUrl: string | null
  liveUrl: string | null
  categories: { id: number; name: string; slug: string; color: string }[]
  pages: { title: string; slug: string }[]
  socialLinks: SocialLink[]
}

export function Header({ siteName, logoUrl, liveUrl, categories, pages, socialLinks }: Props) {
  const now = new Date()
  const nav: MenuLink[] = [
    { href: '/', label: ui.home },
    ...categories.map((c) => ({ href: links.category(c.slug), label: c.name, color: c.color })),
  ]
  const secondary: MenuLink[] = [
    { href: links.videos(), label: ui.videos },
    { href: links.latest(), label: ui.latestNews },
    ...pages.map((p) => ({ href: links.page(p.slug), label: p.title })),
    { href: links.contact(), label: ui.contact },
  ]

  return (
    <header className="relative z-30 bg-white">
      {/* Utility bar */}
      <div className="bg-navy text-white">
        <Container className="flex h-9 items-center justify-between gap-4 text-xs">
          <time dateTime={toISO(now)} className="text-white/85">
            {formatFullDate(now)}
          </time>
          <SocialLinks
            links={socialLinks}
            size={14}
            className="-mr-2 hidden sm:flex"
            itemClassName="size-7 text-white/85 hover:bg-white/10 hover:text-gold-light"
          />
        </Container>
      </div>

      {/* Brand bar */}
      <div className="border-b border-line">
        <Container className="flex items-center justify-between gap-4 py-3">
          <Logo siteName={siteName} logoUrl={logoUrl} priority />

          <div className="flex items-center gap-1 sm:gap-2">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-breaking px-3 py-1.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-[#b81f18] sm:px-4"
              >
                <LiveDot />
                <span>{ui.live}</span>
              </a>
            )}
            <Link
              href={links.search()}
              aria-label={ui.search}
              className="inline-flex size-11 items-center justify-center rounded-full text-navy hover:bg-mist"
            >
              <SearchIcon size={22} />
            </Link>
            <MobileMenu nav={nav} secondary={secondary} socialLinks={socialLinks} />
          </div>
        </Container>
      </div>
    </header>
  )
}
