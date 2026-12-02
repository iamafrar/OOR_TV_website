import Link from 'next/link'

import { formatTime, toISO } from '@/lib/format'
import { langAttrs } from '@/lib/languages'
import { links } from '@/lib/links'
import type { CardArticle } from '@/lib/queries'
import { ui } from '@/lib/ui'
import { ChevronRightIcon } from '../icons'

/** "Latest news" timeline: time + headline, like a live news feed. */
export function LatestList({ articles, title = ui.latestNews }: { articles: CardArticle[]; title?: string }) {
  if (!articles.length) return null
  return (
    <section aria-labelledby="latest-list-heading" className="flex h-full flex-col">
      <h2 id="latest-list-heading" className="mb-3 flex items-center gap-2 border-t-4 border-navy pt-2 text-lg font-black uppercase tracking-tight">
        <span aria-hidden className="size-2 rounded-full bg-breaking" />
        {title}
      </h2>
      <ol className="relative flex-1 border-l-2 border-line pl-4">
        {articles.map((article) => (
          <li key={article.id} className="group relative pb-4 last:pb-0">
            <span aria-hidden className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border-2 border-white bg-navy-bright" />
            {article.publishedAt && (
              <time dateTime={toISO(article.publishedAt)} className="text-xs font-bold text-breaking">
                {formatTime(article.publishedAt)}
              </time>
            )}
            <h3 {...langAttrs(article.language)} className="text-[15px] font-semibold leading-snug group-hover:text-navy-bright">
              <Link href={links.article(article.slug)} className="after:absolute after:inset-0">
                {article.title}
              </Link>
            </h3>
          </li>
        ))}
      </ol>
      <Link href={links.latest()} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-navy-bright hover:underline">
        {ui.viewAll} <ChevronRightIcon />
      </Link>
    </section>
  )
}
