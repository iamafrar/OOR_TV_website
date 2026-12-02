import { buildSafe, db } from '@/lib/db'
import { links } from '@/lib/links'
import { publishedWhere } from '@/lib/queries'
import { getSettings } from '@/lib/settings'
import { absoluteUrl } from '@/lib/site'
import { xml, xmlUrl } from '@/lib/xml'

export const revalidate = 300

/** Google News sitemap: articles published in the last 48 hours (max 1,000). */
export async function GET() {
  const since = new Date(Date.now() - 48 * 3600_000)
  const [settings, articles] = await Promise.all([
    getSettings(),
    buildSafe(
      () =>
        db.article.findMany({
          where: { AND: [publishedWhere(), { publishedAt: { gte: since } }] },
          select: { slug: true, title: true, language: true, publishedAt: true },
          orderBy: { publishedAt: 'desc' },
          take: 1000,
        }),
      [],
    ),
  ])

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${articles
  .map(
    (a) => `  <url>
    <loc>${xmlUrl(absoluteUrl(links.article(a.slug)))}</loc>
    <news:news>
      <news:publication>
        <news:name>${xml(settings.siteName)}</news:name>
        <news:language>${xml(a.language)}</news:language>
      </news:publication>
      <news:publication_date>${a.publishedAt!.toISOString()}</news:publication_date>
      <news:title>${xml(a.title)}</news:title>
    </news:news>
  </url>`,
  )
  .join('\n')}
</urlset>`

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  })
}
