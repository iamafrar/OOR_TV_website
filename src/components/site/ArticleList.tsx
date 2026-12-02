import type { ReactNode } from 'react'

import type { CardArticle } from '@/lib/queries'
import { ui } from '@/lib/ui'
import { Container } from './Container'
import { NewsCard } from './NewsCard'
import { Pagination } from './Pagination'

type Props = {
  title: ReactNode
  eyebrow?: string
  description?: ReactNode
  color?: string | null
  articles: CardArticle[]
  page: number
  pages: number
  pageHref: (page: number) => string
  showCategory?: boolean
  emptyText?: string
  children?: ReactNode
}

/** Shared layout for category, tag, author, latest and search pages. */
export function ArticleList({
  title,
  eyebrow,
  description,
  color,
  articles,
  page,
  pages,
  pageHref,
  showCategory = true,
  emptyText = ui.noArticles,
  children,
}: Props) {
  const [lead, ...rest] = page === 1 ? articles : [null, ...articles]

  return (
    <Container className="pt-8">
      <header className="border-t-4 pt-3" style={{ borderColor: color || '#0B1F4D' }}>
        {eyebrow && <p className="text-xs font-black uppercase tracking-widest text-muted">{eyebrow}</p>}
        <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl" style={color ? { color } : undefined}>
          {title}
        </h1>
        {description && <div className="mt-2 max-w-3xl text-muted">{description}</div>}
        {children}
      </header>

      {articles.length === 0 ? (
        <p className="py-16 text-center text-muted">{emptyText}</p>
      ) : (
        <>
          {lead && (
            <div className="mt-8 border-b border-line pb-8">
              <NewsCard
                article={lead}
                variant="hero"
                showCategory={showCategory}
                showExcerpt
                priority
                headingLevel="h2"
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="lg:[&>div:first-child]:aspect-[21/9]"
              />
            </div>
          )}
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) =>
              a ? (
                <li key={a.id}>
                  <NewsCard
                    article={a}
                    showCategory={showCategory}
                    showExcerpt
                    headingLevel="h2"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                </li>
              ) : null,
            )}
          </ul>
          <Pagination page={page} pages={pages} href={pageHref} />
        </>
      )}
    </Container>
  )
}
