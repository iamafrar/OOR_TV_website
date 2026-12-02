import Link from 'next/link'
import type { CSSProperties } from 'react'

import { formatTime, toISO } from '@/lib/format'
import { langAttrs } from '@/lib/languages'
import { links } from '@/lib/links'
import { ui } from '@/lib/ui'

type Item = { id: number; title: string; slug: string; language: string; publishedAt: Date | null }

/**
 * Red scrolling breaking-news bar. Pure CSS (no JavaScript); pauses on hover/focus and becomes a
 * static, swipeable list for visitors who turn off animations.
 */
export function BreakingTicker({ items }: { items: Item[] }) {
  if (!items.length) return null

  // ~8 seconds per headline keeps it readable whatever the count
  const style = { '--ticker-duration': `${Math.max(24, items.length * 8)}s` } as CSSProperties

  const render = (clone: boolean) =>
    items.map((item) => (
      <li
        key={`${clone ? 'c' : 'o'}-${item.id}`}
        aria-hidden={clone || undefined}
        className={`flex shrink-0 items-center ${clone ? 'ticker-clone' : ''}`}
      >
        <span aria-hidden className="mx-5 inline-block size-1.5 rotate-45 bg-gold-light" />
        {item.publishedAt && (
          <time dateTime={toISO(item.publishedAt)} className="mr-2 text-xs font-bold text-white/90">
            {formatTime(item.publishedAt)}
          </time>
        )}
        <Link
          href={links.article(item.slug)}
          tabIndex={clone ? -1 : undefined}
          {...langAttrs(item.language)}
          className="whitespace-nowrap font-semibold hover:underline focus-visible:underline"
        >
          {item.title}
        </Link>
      </li>
    ))

  return (
    <section aria-label={ui.breakingNews} className="ticker bg-breaking text-white" style={style}>
      <div className="mx-auto flex w-full max-w-7xl items-stretch sm:px-6 lg:px-8">
        <h2 className="relative z-10 flex shrink-0 items-center gap-2 bg-[#a81b15] px-3 py-2 text-xs font-black uppercase tracking-widest sm:px-4 sm:text-sm">
          <span aria-hidden className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/80" />
            <span className="relative inline-flex size-2.5 rounded-full bg-white" />
          </span>
          {ui.breaking}
        </h2>
        <div className="ticker-viewport relative flex min-w-0 flex-1 items-center overflow-hidden py-2 text-[15px]">
          <ul className="ticker-track flex w-max items-center">
            {render(false)}
            {render(true)}
          </ul>
        </div>
      </div>
    </section>
  )
}
