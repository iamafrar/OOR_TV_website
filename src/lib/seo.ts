import type { Metadata } from 'next'

import type { FullArticle } from './queries'
import type { Settings } from './settings'
import { absoluteUrl, SITE } from './site'
import { stripHtml, truncate } from './text'

const OG_LOCALE: Record<string, string> = {
  en: 'en_GB',
  ta: 'ta_LK',
  si: 'si_LK',
  ar: 'ar_AR',
  ur: 'ur_PK',
  hi: 'hi_IN',
  ml: 'ml_IN',
}

const toAbsolute = (url: string) => (url.startsWith('http') ? url : absoluteUrl(url))

/** Metadata for list/static pages (Open Graph + Twitter cards so shared links show a preview). */
export function pageMetadata(opts: {
  title: string
  description?: string | null
  path: string
  settings: Settings
  image?: string | null
  noindex?: boolean
}): Metadata {
  const description = truncate(stripHtml(opts.description || opts.settings.tagline), 200)
  const image = toAbsolute(opts.image || opts.settings.logo?.url || SITE.logo)
  return {
    title: opts.title,
    description,
    alternates: { canonical: opts.path },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      siteName: opts.settings.siteName,
      title: opts.title,
      description,
      url: opts.path,
      images: [{ url: image }],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description, images: [image] },
  }
}

/** Metadata for an article — this is what Facebook and WhatsApp show when a link is shared. */
export function articleMetadata(article: FullArticle, settings: Settings, path: string): Metadata {
  const title = article.metaTitle || article.title
  const description = truncate(article.metaDescription || article.excerpt || stripHtml(article.content), 200)
  const img = article.ogImage || article.featuredImage
  const image = img
    ? { url: toAbsolute(img.url), width: img.width, height: img.height, alt: img.alt || article.title }
    : { url: toAbsolute(settings.logo?.url || SITE.logo) }

  return {
    title,
    description,
    alternates: { canonical: path },
    authors: [{ name: article.author.name, url: `/author/${article.author.slug}` }],
    keywords: article.tags.map((t) => t.name),
    openGraph: {
      type: 'article',
      siteName: settings.siteName,
      title,
      description,
      url: path,
      locale: OG_LOCALE[article.language] ?? 'en_GB',
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      section: article.category?.name,
      tags: article.tags.map((t) => t.name),
      authors: [absoluteUrl(`/author/${article.author.slug}`)],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  }
}

/** NewsArticle structured data (Google News / Top stories). */
export function articleJsonLd(article: FullArticle, settings: Settings, path: string) {
  const img = article.featuredImage || article.ogImage
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(path) },
    headline: truncate(article.title, 110),
    description: article.excerpt || undefined,
    inLanguage: article.language,
    image: img ? [toAbsolute(img.url)] : undefined,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    articleSection: article.category?.name,
    keywords: article.tags.map((t) => t.name).join(', ') || undefined,
    author: [{ '@type': 'Person', name: article.author.name, url: absoluteUrl(`/author/${article.author.slug}`) }],
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: settings.siteName,
      url: SITE.url,
      logo: { '@type': 'ImageObject', url: toAbsolute(settings.logo?.url || SITE.logo) },
    },
  }
}

/** Safe JSON for <script type="application/ld+json"> (escapes "<" so it can't close the tag). */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')
