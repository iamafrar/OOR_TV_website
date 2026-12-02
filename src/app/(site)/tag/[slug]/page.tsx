import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ArticleList } from '@/components/site/ArticleList'
import { links } from '@/lib/links'
import { decodeSlug, getPage } from '@/lib/params'
import { getTagArticles, getTagBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { ui } from '@/lib/ui'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeSlug((await params).slug)
  const [tag, settings] = await Promise.all([getTagBySlug(slug), getSettings()])
  if (!tag) return {}
  return pageMetadata({ title: `#${tag.name}`, description: `News tagged ${tag.name}.`, path: links.tag(tag.slug), settings })
}

export default async function TagPage({ params, searchParams }: Props) {
  const slug = decodeSlug((await params).slug)
  const page = getPage(await searchParams)
  const tag = await getTagBySlug(slug)
  if (!tag) notFound()

  const result = await getTagArticles(tag.id, page, 13)

  return (
    <ArticleList
      eyebrow={ui.taggedWith}
      title={<span dir="auto">#{tag.name}</span>}
      articles={result.items}
      page={result.page}
      pages={result.pages}
      pageHref={(p) => links.tag(tag.slug, p)}
    />
  )
}
