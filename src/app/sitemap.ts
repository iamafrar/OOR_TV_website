import type { MetadataRoute } from 'next'

import { buildSafe, db } from '@/lib/db'
import { links } from '@/lib/links'
import { publishedWhere } from '@/lib/queries'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 600

/** /sitemap.xml — homepage, sections, pages, authors and the latest 5,000 articles. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, pages, authors] = await buildSafe(
    () =>
      Promise.all([
        db.article.findMany({
          where: publishedWhere(),
          select: { slug: true, updatedAt: true },
          orderBy: { publishedAt: 'desc' },
          take: 5000,
        }),
        db.category.findMany({ select: { slug: true, updatedAt: true } }),
        db.page.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
        db.user.findMany({ where: { isActive: true, articles: { some: publishedWhere() } }, select: { slug: true } }),
      ]),
    [[], [], [], []] as never,
  )

  return [
    { url: absoluteUrl('/'), changeFrequency: 'always', priority: 1 },
    { url: absoluteUrl(links.latest()), changeFrequency: 'always', priority: 0.9 },
    { url: absoluteUrl(links.videos()), changeFrequency: 'daily', priority: 0.7 },
    { url: absoluteUrl(links.contact()), changeFrequency: 'yearly', priority: 0.3 },
    ...categories.map((c) => ({ url: absoluteUrl(links.category(c.slug)), lastModified: c.updatedAt, changeFrequency: 'hourly' as const, priority: 0.8 })),
    ...pages.map((p) => ({ url: absoluteUrl(links.page(p.slug)), lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.4 })),
    ...authors.map((a) => ({ url: absoluteUrl(links.author(a.slug)), changeFrequency: 'weekly' as const, priority: 0.4 })),
    ...articles.map((a) => ({ url: absoluteUrl(links.article(a.slug)), lastModified: a.updatedAt, changeFrequency: 'daily' as const, priority: 0.7 })),
  ]
}
