import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

// ADS-OFF: import { AdSlot } from '@/components/site/AdSlot'
import { Container } from '@/components/site/Container'
import { FollowUs } from '@/components/site/FollowUs'
import { LatestList } from '@/components/site/LatestList'
import { MostRead } from '@/components/site/MostRead'
import { NewsCard } from '@/components/site/NewsCard'
import { SectionHeader } from '@/components/site/SectionHeader'
import { ShareButtons } from '@/components/site/ShareButtons'
import { ViewTracker } from '@/components/site/ViewTracker'
import { YouTubeEmbed } from '@/components/site/YouTubeEmbed'
import { formatDateTime, toISO } from '@/lib/format'
import { langAttrs } from '@/lib/languages'
import { links } from '@/lib/links'
import { decodeSlug } from '@/lib/params'
import { getArticleBySlug, getLatest, getMostRead, getRelated } from '@/lib/queries'
import { articleJsonLd, articleMetadata, jsonLdString } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { absoluteUrl } from '@/lib/site'
import { getSocialLinks } from '@/lib/social'
import { readingMinutes } from '@/lib/text'
import { ui } from '@/lib/ui'
import { getYouTubeId } from '@/lib/youtube'

export const revalidate = 60

// Articles are rendered on first visit and then cached (ISR) — nothing is pre-built.
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeSlug((await params).slug)
  const [article, settings] = await Promise.all([getArticleBySlug(slug), getSettings()])
  if (!article) return { title: ui.notFoundTitle }
  return articleMetadata(article, settings, links.article(article.slug))
}

export default async function ArticlePage({ params }: Props) {
  const slug = decodeSlug((await params).slug)
  const article = await getArticleBySlug(slug)
  if (!article) notFound()

  const [settings, related, latest, mostRead] = await Promise.all([
    getSettings(),
    getRelated(article.id, article.category?.id ?? null, 4),
    getLatest(7),
    getMostRead(5),
  ])

  const path = links.article(article.slug)
  const url = absoluteUrl(path)
  const lang = langAttrs(article.language)
  const videoId = getYouTubeId(article.youtubeUrl)
  const updated =
    article.publishedAt && article.updatedAt.getTime() - article.publishedAt.getTime() > 10 * 60_000 ? article.updatedAt : null
  const latestOthers = latest.filter((a) => a.id !== article.id).slice(0, 6)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(articleJsonLd(article, settings, path)) }} />
      <ViewTracker articleId={article.id} />

      <Container className="pt-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <article className="min-w-0 lg:col-span-8">
            <header>
              {article.category && (
                <Link
                  href={links.category(article.category.slug)}
                  className="text-sm font-black uppercase tracking-wider hover:underline"
                  style={{ color: article.category.color }}
                >
                  {article.category.name}
                </Link>
              )}
              <h1 {...lang} className="font-headline mt-2 text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-[44px]">
                {article.title}
              </h1>
              {article.excerpt && (
                <p {...lang} className="mt-4 text-lg leading-relaxed text-muted sm:text-xl">
                  {article.excerpt}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
                <div className="flex items-center gap-3">
                  {article.author.photo?.url && (
                    <Image src={article.author.photo.url} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
                  )}
                  <div className="text-sm">
                    <p>
                      {ui.by}{' '}
                      <Link href={links.author(article.author.slug)} className="font-bold text-navy hover:underline">
                        {article.author.name}
                      </Link>
                      {article.author.designation && <span className="text-muted"> · {article.author.designation}</span>}
                    </p>
                    <p className="text-muted">
                      {article.publishedAt && (
                        <>
                          {ui.published} <time dateTime={toISO(article.publishedAt)}>{formatDateTime(article.publishedAt)}</time>
                        </>
                      )}
                      {updated && (
                        <>
                          {' '}
                          · {ui.updated} <time dateTime={toISO(updated)}>{formatDateTime(updated)}</time>
                        </>
                      )}
                      {' '}· {readingMinutes(article.content)} min read
                    </p>
                  </div>
                </div>
                <ShareButtons url={url} title={article.title} />
              </div>
            </header>

            {article.featuredImage && (
              <figure className="mt-6">
                <Image
                  src={article.featuredImage.url}
                  alt={article.featuredImage.alt || article.title}
                  width={article.featuredImage.width}
                  height={article.featuredImage.height}
                  priority
                  sizes="(min-width: 1280px) 820px, (min-width: 1024px) 66vw, 100vw"
                  className="h-auto w-full"
                />
                {(article.imageCaption || article.featuredImage.alt) && (
                  <figcaption {...lang} className="mt-2 border-l-4 border-gold pl-3 text-sm text-muted">
                    {article.imageCaption || article.featuredImage.alt}
                  </figcaption>
                )}
              </figure>
            )}

            {videoId && (
              <div className="mt-6">
                <YouTubeEmbed videoId={videoId} title={article.title} />
              </div>
            )}

            <div {...lang} className="article-body mt-8" dangerouslySetInnerHTML={{ __html: article.content }} />

            {/* ADS-OFF: <AdSlot position="article" settings={settings} className="mt-10" /> */}

            {article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-black uppercase tracking-wider text-muted">{ui.tags}</span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={links.tag(tag.slug)}
                    dir="auto"
                    className="bg-mist px-3 py-1.5 text-sm font-semibold text-navy ring-1 ring-line hover:bg-navy hover:text-white"
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-8 border-t border-line pt-6">
              <ShareButtons url={url} title={article.title} />
            </div>

            <div className="mt-8">
              <FollowUs links={getSocialLinks(settings)} text={ui.followBoxText} />
            </div>

            {article.author.bio && (
              <aside aria-label={article.author.name} className="mt-8 flex gap-4 border-t border-line pt-6">
                {article.author.photo?.url && (
                  <Image src={article.author.photo.url} alt="" width={64} height={64} className="size-16 shrink-0 rounded-full object-cover" />
                )}
                <div>
                  <Link href={links.author(article.author.slug)} className="font-bold text-navy hover:underline">
                    {article.author.name}
                  </Link>
                  <p dir="auto" className="mt-1 text-[15px] text-muted">
                    {article.author.bio}
                  </p>
                </div>
              </aside>
            )}
          </article>

          <aside className="space-y-10 lg:col-span-4">
            <div className="space-y-10 lg:sticky lg:top-4">
              <LatestList articles={latestOthers} />
              {/* ADS-OFF: <AdSlot position="sidebar" settings={settings} /> */}
              <MostRead articles={mostRead} />
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-16">
            <SectionHeader id="related-heading" title={ui.related} />
            <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((a) => (
                <li key={a.id}>
                  <NewsCard article={a} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  )
}
