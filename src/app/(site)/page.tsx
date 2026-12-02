// ADS-OFF: import { AdSlot } from '@/components/site/AdSlot'
import { Container } from '@/components/site/Container'
import { FollowUs } from '@/components/site/FollowUs'
import { LatestList } from '@/components/site/LatestList'
import { MostRead } from '@/components/site/MostRead'
import { NewsCard } from '@/components/site/NewsCard'
import { SectionHeader } from '@/components/site/SectionHeader'
import { VideoGallery } from '@/components/site/VideoGallery'
import { links } from '@/lib/links'
import {
  getCategories,
  getCategoryArticles,
  getFeatured,
  getLatest,
  getMostRead,
  getVideos,
  type CardArticle,
} from '@/lib/queries'
import { getSettings } from '@/lib/settings'
import { getSocialLinks } from '@/lib/social'
import { ui } from '@/lib/ui'
import { toVideoItem } from '@/lib/videos'

// Re-render at most every 60 s; publishing in the admin panel refreshes it immediately.
export const revalidate = 60

export default async function HomePage() {
  const [settings, featured, latest, mostRead, videos, categories] = await Promise.all([
    getSettings(),
    getFeatured(4),
    getLatest(24),
    getMostRead(5),
    getVideos(1, 4),
    getCategories(),
  ])

  /* Top story + 3 secondary stories: featured first, topped up with the latest */
  const used = new Set<number>()
  const take = (pool: CardArticle[], n: number) => {
    const out: CardArticle[] = []
    for (const a of pool) {
      if (out.length >= n) break
      if (used.has(a.id)) continue
      used.add(a.id)
      out.push(a)
    }
    return out
  }
  const [main] = take([...featured, ...latest], 1)
  const secondary = take([...featured, ...latest], 3)
  // The "Latest news" timeline always lists the newest stories (except the big one), even if they
  // also appear as small cards — so the right-hand column is never empty on a young site.
  const feed = latest.filter((a) => a.id !== main?.id).slice(0, 8)
  for (const a of feed) used.add(a.id)
  const moreNews = take(latest, 8)

  const homeCategories = categories.filter((c) => c.showOnHome)
  const categoryBlocks = await Promise.all(homeCategories.map((c) => getCategoryArticles(c.id, 1, 5)))
  const sections = homeCategories
    .map((category, i) => ({ category, articles: categoryBlocks[i].items }))
    .filter((s) => s.articles.length > 0)

  const socialLinks = getSocialLinks(settings)

  if (!main) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-2xl font-black text-navy">{settings.siteName}</h1>
        <p className="mt-3 text-muted">{ui.noArticles}</p>
      </Container>
    )
  }

  return (
    <>
      <h1 className="sr-only">
        {settings.siteName} — {settings.tagline}
      </h1>

      <Container>
        {/* ADS-OFF: <AdSlot position="header" settings={settings} className="pt-5" /> */}

        {/* ── Top stories + live feed ─────────────────────────── */}
        <section aria-label={ui.topStories} className="grid gap-8 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <NewsCard
              article={main}
              variant="hero"
              priority
              showExcerpt
              headingLevel="h2"
              sizes="(min-width: 1280px) 820px, (min-width: 1024px) 66vw, 100vw"
            />
            {secondary.length > 0 && (
              <ul className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
                {secondary.map((a) => (
                  <li key={a.id}>
                    <NewsCard article={a} sizes="(min-width: 1024px) 260px, (min-width: 640px) 33vw, 100vw" />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <aside className="space-y-8 lg:col-span-4 lg:border-l lg:border-line lg:pl-8">
            <LatestList articles={feed} />
            {/* fill the column while there are only a few stories */}
            {feed.length < 6 && <FollowUs links={socialLinks} compact headingId="follow-heading-top" />}
            {/* ADS-OFF: {feed.length < 3 && <AdSlot position="sidebar" settings={settings} />} */}
          </aside>
        </section>

        {/* ── More news ───────────────────────────────────────── */}
        {moreNews.length > 0 && (
          <section aria-labelledby="more-news" className="mt-14">
            <SectionHeader id="more-news" title={ui.latestNews} href={links.latest()} />
            <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {moreNews.map((a) => (
                <li key={a.id}>
                  <NewsCard article={a} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ADS-OFF: <AdSlot position="home" settings={settings} className="mt-12" /> */}
      </Container>

      {/* ── Watch (videos) ────────────────────────────────────── */}
      {videos.items.length > 0 && (
        <section aria-labelledby="watch-heading" className="mt-14 bg-navy py-10 text-white">
          <Container>
            <SectionHeader id="watch-heading" title={ui.watch} href={links.videos()} tone="dark" />
            <VideoGallery videos={videos.items.map(toVideoItem)} />
          </Container>
        </section>
      )}

      {/* ── Category sections, with Most read + Follow us after the second ── */}
      <Container>
        {sections.map(({ category, articles }, i) => {
          const [lead, ...rest] = articles
          return (
            <div key={category.id}>
              <section aria-labelledby={`cat-${category.slug}`} className="mt-14">
                <SectionHeader id={`cat-${category.slug}`} title={category.name} href={links.category(category.slug)} color={category.color} />
                <div className="grid gap-8 lg:grid-cols-12">
                  <NewsCard
                    article={lead}
                    showCategory={false}
                    showExcerpt
                    className="lg:col-span-7"
                    sizes="(min-width: 1024px) 58vw, 100vw"
                  />
                  {rest.length > 0 && (
                    <ul className="space-y-5 lg:col-span-5">
                      {rest.map((a) => (
                        <li key={a.id} className="border-b border-line pb-5 last:border-0">
                          <NewsCard article={a} variant="compact" showCategory={false} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>

              {i === 1 && (
                <div className="mt-14 grid gap-8 lg:grid-cols-2">
                  <MostRead articles={mostRead} />
                  <FollowUs links={socialLinks} compact />
                </div>
              )}
            </div>
          )
        })}

        {sections.length < 2 && (
          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            <MostRead articles={mostRead} />
            <FollowUs links={socialLinks} compact />
          </div>
        )}

        {/* ADS-OFF: <AdSlot position="footer" settings={settings} className="mt-14" /> */}
      </Container>
    </>
  )
}
