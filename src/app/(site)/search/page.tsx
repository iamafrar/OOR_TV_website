import type { Metadata } from 'next'

import { ArticleList } from '@/components/site/ArticleList'
import { SearchIcon } from '@/components/icons'
import { links } from '@/lib/links'
import { getPage, getParam } from '@/lib/params'
import { searchArticles } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { ui } from '@/lib/ui'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = getParam(await searchParams, 'q').trim()
  const settings = await getSettings()
  return pageMetadata({
    title: q ? `${ui.resultsFor} “${q}”` : ui.search,
    path: links.search(),
    settings,
    noindex: true,
  })
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams
  const q = getParam(sp, 'q').trim()
  const page = getPage(sp)
  const result = await searchArticles(q, page, 12)

  return (
    <ArticleList
      title={q ? <>{ui.resultsFor} <span dir="auto">“{q}”</span></> : ui.search}
      description={q ? `${result.total} result${result.total === 1 ? '' : 's'}` : ui.searchHint}
      articles={result.items}
      page={result.page}
      pages={result.pages}
      pageHref={(p) => links.search(q, p)}
      emptyText={q ? ui.noResults : ui.searchHint}
    >
      <form action="/search" method="get" role="search" className="mt-5 flex max-w-2xl gap-2">
        <label htmlFor="search-q" className="sr-only">
          {ui.search}
        </label>
        <input
          id="search-q"
          name="q"
          type="search"
          dir="auto"
          defaultValue={q}
          placeholder={ui.searchPlaceholder}
          className="h-12 min-w-0 flex-1 border border-line bg-white px-4 text-base outline-none focus:border-navy-bright"
        />
        <button type="submit" className="inline-flex h-12 items-center gap-2 bg-navy px-5 font-bold text-white hover:bg-navy-bright">
          <SearchIcon size={18} />
          {ui.search}
        </button>
      </form>
    </ArticleList>
  )
}
