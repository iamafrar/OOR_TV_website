import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ArticleList } from '@/components/site/ArticleList'
import { links } from '@/lib/links'
import { decodeSlug, getPage } from '@/lib/params'
import { getCategoryArticles, getCategoryBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = decodeSlug((await params).slug)
  const page = getPage(await searchParams)
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSettings()])
  if (!category) return {}
  return pageMetadata({
    title: page > 1 ? `${category.name} — Page ${page}` : category.name,
    description: category.description || `${category.name} news from ${settings.siteName}.`,
    path: links.category(category.slug, page),
    settings,
  })
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const slug = decodeSlug((await params).slug)
  const page = getPage(await searchParams)
  const category = await getCategoryBySlug(slug)
  if (!category) notFound()

  const result = await getCategoryArticles(category.id, page, 13)

  return (
    <ArticleList
      title={category.name}
      description={category.description}
      color={category.color}
      articles={result.items}
      page={result.page}
      pages={result.pages}
      pageHref={(p) => links.category(category.slug, p)}
      showCategory={false}
    />
  )
}
