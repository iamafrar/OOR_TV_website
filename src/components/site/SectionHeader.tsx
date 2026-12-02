import Link from 'next/link'

import { ui } from '@/lib/ui'
import { ChevronRightIcon } from '../icons'

type Props = {
  title: string
  id?: string
  href?: string
  linkLabel?: string
  color?: string | null
  as?: 'h1' | 'h2'
  tone?: 'light' | 'dark'
}

/** Section title with a coloured top rule (Al Jazeera-style) and an optional "View all" link. */
export function SectionHeader({ title, id, href, linkLabel = ui.viewAll, color, as: Tag = 'h2', tone = 'light' }: Props) {
  const accent = color || (tone === 'dark' ? '#F2C94C' : '#0B1F4D')
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-t-4 pt-2" style={{ borderColor: accent }}>
      <Tag id={id} className={`text-xl font-black uppercase tracking-tight sm:text-2xl ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>
        {title}
      </Tag>
      {href && (
        <Link
          href={href}
          className={`inline-flex shrink-0 items-center gap-1 text-sm font-bold hover:underline ${
            tone === 'dark' ? 'text-gold-light' : 'text-navy-bright'
          }`}
        >
          {linkLabel}
          <span className="sr-only">: {title}</span>
          <ChevronRightIcon />
        </Link>
      )}
    </div>
  )
}
