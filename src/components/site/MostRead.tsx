import Link from 'next/link'

import { langAttrs } from '@/lib/languages'
import { links } from '@/lib/links'
import type { CardArticle } from '@/lib/queries'
import { ui } from '@/lib/ui'

/** Numbered "Most read" list. */
export function MostRead({ articles, title = ui.mostRead }: { articles: CardArticle[]; title?: string }) {
  if (!articles.length) return null
  return (
    <section aria-labelledby="most-read-heading">
      <h2 id="most-read-heading" className="mb-4 border-t-4 border-breaking pt-2 text-lg font-black uppercase tracking-tight">
        {title}
      </h2>
      <ol className="space-y-4">
        {articles.map((article, i) => (
          <li key={article.id} className="group relative flex gap-4">
            <span aria-hidden className="w-7 shrink-0 text-3xl font-black leading-none text-gold">
              {i + 1}
            </span>
            <h3 {...langAttrs(article.language)} className="font-headline text-[15px] font-bold leading-snug group-hover:text-navy-bright">
              <Link href={links.article(article.slug)} className="after:absolute after:inset-0">
                {article.title}
              </Link>
            </h3>
          </li>
        ))}
      </ol>
    </section>
  )
}
