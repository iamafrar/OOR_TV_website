import 'server-only'

import type { Prisma } from '@prisma/client'
import { cache } from 'react'

import { buildSafe, db } from './db'

/* ── Shared selections ─────────────────────────────────────── */

const imageSelect = { select: { url: true, width: true, height: true, alt: true } } as const

export const cardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  language: true,
  publishedAt: true,
  isBreaking: true,
  youtubeUrl: true,
  featuredImage: imageSelect,
  category: { select: { name: true, slug: true, color: true } },
  author: { select: { name: true, slug: true } },
} satisfies Prisma.ArticleSelect

export type CardArticle = Prisma.ArticleGetPayload<{ select: typeof cardSelect }>
export type ImageData = NonNullable<CardArticle['featuredImage']>

/** Only articles that are published AND whose publish time has come (future = scheduled). */
export const publishedWhere = (): Prisma.ArticleWhereInput => ({
  status: 'PUBLISHED',
  publishedAt: { lte: new Date() },
})

export type Paginated<T> = { items: T[]; total: number; page: number; pages: number }

const empty = <T>(): Paginated<T> => ({ items: [], total: 0, page: 1, pages: 0 })

async function paginateArticles(where: Prisma.ArticleWhereInput, page: number, perPage: number) {
  const safePage = Math.max(1, Math.floor(page) || 1)
  const fullWhere = { AND: [publishedWhere(), where] }
  const [items, total] = await Promise.all([
    db.article.findMany({
      where: fullWhere,
      select: cardSelect,
      orderBy: { publishedAt: 'desc' },
      skip: (safePage - 1) * perPage,
      take: perPage,
    }),
    db.article.count({ where: fullWhere }),
  ])
  return { items, total, page: safePage, pages: Math.ceil(total / perPage) }
}

/* ── Categories ────────────────────────────────────────────── */

export const getCategories = cache(() =>
  buildSafe(() => db.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }), []),
)

export const getCategoryBySlug = cache((slug: string) =>
  buildSafe(() => db.category.findUnique({ where: { slug } }), null),
)

/* ── Article lists ─────────────────────────────────────────── */

export const getBreaking = cache((hours: number, limit = 10) =>
  buildSafe(
    () =>
      db.article.findMany({
        where: {
          AND: [publishedWhere(), { isBreaking: true, publishedAt: { gte: new Date(Date.now() - hours * 3600_000) } }],
        },
        select: { id: true, title: true, slug: true, language: true, publishedAt: true },
        orderBy: { publishedAt: 'desc' },
        take: limit,
      }),
    [],
  ),
)

export const getFeatured = cache((limit = 5) =>
  buildSafe(
    () =>
      db.article.findMany({
        where: { AND: [publishedWhere(), { isFeatured: true }] },
        select: cardSelect,
        orderBy: { publishedAt: 'desc' },
        take: limit,
      }),
    [],
  ),
)

export const getLatest = cache((limit = 10) =>
  buildSafe(
    () => db.article.findMany({ where: publishedWhere(), select: cardSelect, orderBy: { publishedAt: 'desc' }, take: limit }),
    [],
  ),
)

/** Most viewed articles published in the last `days` days. */
export const getMostRead = cache((limit = 5, days = 7) =>
  buildSafe(
    () =>
      db.article.findMany({
        where: { AND: [publishedWhere(), { publishedAt: { gte: new Date(Date.now() - days * 86400_000) } }] },
        select: cardSelect,
        orderBy: [{ views: 'desc' }, { publishedAt: 'desc' }],
        take: limit,
      }),
    [],
  ),
)

export const getCategoryArticles = cache((categoryId: number, page = 1, perPage = 12) =>
  buildSafe(() => paginateArticles({ categoryId }, page, perPage), empty<CardArticle>()),
)

export const getLatestPage = cache((page = 1, perPage = 20) =>
  buildSafe(() => paginateArticles({}, page, perPage), empty<CardArticle>()),
)

/* ── Single article ────────────────────────────────────────── */

export const getArticleBySlug = cache((slug: string) =>
  buildSafe(
    () =>
      db.article.findFirst({
        where: { AND: [publishedWhere(), { slug }] },
        include: {
          featuredImage: imageSelect,
          ogImage: imageSelect,
          category: { select: { id: true, name: true, slug: true, color: true } },
          author: {
            select: { name: true, slug: true, designation: true, bio: true, photo: { select: { url: true } } },
          },
          tags: { select: { name: true, slug: true }, orderBy: { name: 'asc' } },
        },
      }),
    null,
  ),
)

export type FullArticle = NonNullable<Awaited<ReturnType<typeof getArticleBySlug>>>

/** Same-category articles first, topped up with the latest news. */
export const getRelated = cache(async (articleId: number, categoryId: number | null, limit = 4) => {
  const sameCategory = categoryId
    ? await buildSafe(
        () =>
          db.article.findMany({
            where: { AND: [publishedWhere(), { categoryId, id: { not: articleId } }] },
            select: cardSelect,
            orderBy: { publishedAt: 'desc' },
            take: limit,
          }),
        [],
      )
    : []
  if (sameCategory.length >= limit) return sameCategory
  const ids = [articleId, ...sameCategory.map((a) => a.id)]
  const more = await buildSafe(
    () =>
      db.article.findMany({
        where: { AND: [publishedWhere(), { id: { notIn: ids } }] },
        select: cardSelect,
        orderBy: { publishedAt: 'desc' },
        take: limit - sameCategory.length,
      }),
    [],
  )
  return [...sameCategory, ...more]
})

/* ── Tags & authors ────────────────────────────────────────── */

export const getTagBySlug = cache((slug: string) => buildSafe(() => db.tag.findUnique({ where: { slug } }), null))

export const getTagArticles = cache((tagId: number, page = 1, perPage = 12) =>
  buildSafe(() => paginateArticles({ tags: { some: { id: tagId } } }, page, perPage), empty<CardArticle>()),
)

export const getAuthorBySlug = cache((slug: string) =>
  buildSafe(
    () =>
      db.user.findFirst({
        where: { slug, isActive: true },
        select: { id: true, name: true, slug: true, designation: true, bio: true, photo: { select: { url: true } } },
      }),
    null,
  ),
)

export const getAuthorArticles = cache((authorId: number, page = 1, perPage = 12) =>
  buildSafe(() => paginateArticles({ authorId }, page, perPage), empty<CardArticle>()),
)

/* ── Search ────────────────────────────────────────────────── */

/**
 * Simple LIKE search on headline, summary and tags — works for every language and script.
 * (For very large archives switch to a MySQL FULLTEXT index with the ngram parser.)
 */
export const searchArticles = cache((query: string, page = 1, perPage = 12) => {
  const q = query.trim().slice(0, 100)
  if (!q) return Promise.resolve(empty<CardArticle>())
  return paginateArticles(
    {
      OR: [
        { title: { contains: q } },
        { excerpt: { contains: q } },
        { tags: { some: { name: { contains: q } } } },
      ],
    },
    page,
    perPage,
  )
})

/* ── Videos ────────────────────────────────────────────────── */

export const videoSelect = {
  id: true,
  title: true,
  youtubeId: true,
  description: true,
  language: true,
  publishedAt: true,
  thumbnail: imageSelect,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.VideoSelect

export type VideoData = Prisma.VideoGetPayload<{ select: typeof videoSelect }>

export const getVideos = cache((page = 1, perPage = 12) =>
  buildSafe(async () => {
    const safePage = Math.max(1, Math.floor(page) || 1)
    const where: Prisma.VideoWhereInput = { isPublished: true, publishedAt: { lte: new Date() } }
    const [items, total] = await Promise.all([
      db.video.findMany({
        where,
        select: videoSelect,
        orderBy: { publishedAt: 'desc' },
        skip: (safePage - 1) * perPage,
        take: perPage,
      }),
      db.video.count({ where }),
    ])
    return { items, total, page: safePage, pages: Math.ceil(total / perPage) }
  }, empty<VideoData>()),
)

/* ── CMS pages ─────────────────────────────────────────────── */

export const getPageBySlug = cache((slug: string) =>
  buildSafe(() => db.page.findFirst({ where: { slug, isPublished: true } }), null),
)

export const getFooterPages = cache(() =>
  buildSafe(
    () =>
      db.page.findMany({
        where: { isPublished: true, showInFooter: true },
        select: { title: true, slug: true },
        orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      }),
    [],
  ),
)
