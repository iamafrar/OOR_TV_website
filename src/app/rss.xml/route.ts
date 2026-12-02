import { buildSafe, db } from '@/lib/db'
import { links } from '@/lib/links'
import { publishedWhere } from '@/lib/queries'
import { getSettings } from '@/lib/settings'
import { absoluteUrl } from '@/lib/site'
import { xml, xmlUrl } from '@/lib/xml'

export const revalidate = 300

/** RSS 2.0 feed of the latest 50 articles: /rss.xml */
export async function GET() {
  const [settings, articles] = await Promise.all([
    getSettings(),
    buildSafe(
      () =>
        db.article.findMany({
          where: publishedWhere(),
          select: {
            title: true,
            slug: true,
            excerpt: true,
            publishedAt: true,
            category: { select: { name: true } },
            author: { select: { name: true } },
            featuredImage: { select: { url: true, size: true } },
          },
          orderBy: { publishedAt: 'desc' },
          take: 50,
        }),
      [],
    ),
  ])

  const abs = (u: string) => (u.startsWith('http') ? u : absoluteUrl(u))

  const items = articles
    .map((a) => {
      const url = xmlUrl(absoluteUrl(links.article(a.slug)))
      return `    <item>
      <title>${xml(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${a.publishedAt!.toUTCString()}</pubDate>
      <dc:creator>${xml(a.author.name)}</dc:creator>${a.category ? `\n      <category>${xml(a.category.name)}</category>` : ''}${
        a.excerpt ? `\n      <description>${xml(a.excerpt)}</description>` : ''
      }${a.featuredImage ? `\n      <enclosure url="${xmlUrl(abs(a.featuredImage.url))}" length="${a.featuredImage.size}" type="image/webp" />` : ''}
    </item>`
    })
    .join('\n')

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(settings.siteName)}</title>
    <link>${xmlUrl(absoluteUrl('/'))}</link>
    <description>${xml(settings.tagline)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${xmlUrl(absoluteUrl('/rss.xml'))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  })
}
