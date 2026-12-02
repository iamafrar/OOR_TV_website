import type { Metadata } from 'next'

import { ArticleList } from '@/components/site/ArticleList'
import { links } from '@/lib/links'
import { getPage } from '@/lib/params'
import { getLatestPage } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { ui } from '@/lib/ui'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  return pageMetadata({ title: ui.latestNews, description: `The latest news from ${settings.siteName}.`, path: links.latest(), settings })
}

export default async function LatestPage({ searchParams }: Props) {
  const page = getPage(await searchParams)
  const result = await getLatestPage(page, 19)

  return (
    <ArticleList
      title={ui.latestNews}
      articles={result.items}
      page={result.page}
      pages={result.pages}
      pageHref={(p) => links.latest(p)}
    />
  )
}
