import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { ArticleList } from '@/components/site/ArticleList'
import { links } from '@/lib/links'
import { decodeSlug, getPage } from '@/lib/params'
import { getAuthorArticles, getAuthorBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { ui } from '@/lib/ui'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeSlug((await params).slug)
  const [author, settings] = await Promise.all([getAuthorBySlug(slug), getSettings()])
  if (!author) return {}
  return pageMetadata({
    title: author.name,
    description: author.bio || `${ui.articlesBy} ${author.name}`,
    path: links.author(author.slug),
    settings,
    image: author.photo?.url,
  })
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const slug = decodeSlug((await params).slug)
  const page = getPage(await searchParams)
  const author = await getAuthorBySlug(slug)
  if (!author) notFound()

  const result = await getAuthorArticles(author.id, page, 13)

  return (
    <ArticleList
      eyebrow={ui.articlesBy}
      title={author.name}
      articles={result.items}
      page={result.page}
      pages={result.pages}
      pageHref={(p) => links.author(author.slug, p)}
    >
      <div className="mt-4 flex items-start gap-4">
        {author.photo?.url && (
          <Image src={author.photo.url} alt="" width={80} height={80} className="size-20 shrink-0 rounded-full object-cover" />
        )}
        <div>
          {author.designation && <p className="font-semibold text-navy">{author.designation}</p>}
          {author.bio && (
            <p dir="auto" className="mt-1 max-w-2xl text-muted">
              {author.bio}
            </p>
          )}
        </div>
      </div>
    </ArticleList>
  )
}
