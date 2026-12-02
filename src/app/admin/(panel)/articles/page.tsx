import type { Prisma } from '@prisma/client'
import Link from 'next/link'

import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Notice, PageHeader, StatusBadge } from '@/components/admin/PageHeader'
import { btn, cardClass, inputClass } from '@/components/admin/styles'
import { Pagination } from '@/components/site/Pagination'
import { deleteArticle, toggleArticleFlag } from '@/lib/actions/articles'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDateTime, formatNumber } from '@/lib/format'
import { links } from '@/lib/links'
import { can, isEditor } from '@/lib/permissions'

export const metadata = { title: 'Articles' }

type Props = { searchParams: Promise<Record<string, string | undefined>> }
const PER_PAGE = 25

export default async function ArticlesPage({ searchParams }: Props) {
  const user = await requireUser()
  const sp = await searchParams
  const q = (sp.q ?? '').trim()
  const status = sp.status ?? 'all'
  const categoryId = Number(sp.category) || undefined
  const onlyMine = sp.mine === '1' || !isEditor(user)
  const page = Math.max(1, Number(sp.page) || 1)
  const now = new Date()

  const where: Prisma.ArticleWhereInput = {
    ...(q ? { title: { contains: q } } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(onlyMine ? { authorId: user.id } : {}),
    ...(status === 'draft' ? { status: 'DRAFT' } : {}),
    ...(status === 'published' ? { status: 'PUBLISHED', publishedAt: { lte: now } } : {}),
    ...(status === 'scheduled' ? { status: 'PUBLISHED', publishedAt: { gt: now } } : {}),
    ...(status === 'breaking' ? { isBreaking: true } : {}),
  }

  const [articles, total, categories] = await Promise.all([
    db.article.findMany({
      where,
      orderBy: [{ updatedAt: 'desc' }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        title: true,
        slug: true,
        language: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
        isBreaking: true,
        isFeatured: true,
        views: true,
        authorId: true,
        author: { select: { name: true } },
        category: { select: { name: true, color: true } },
      },
    }),
    db.article.count({ where }),
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
  ])

  const qs = (p: number) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (status !== 'all') params.set('status', status)
    if (categoryId) params.set('category', String(categoryId))
    if (sp.mine === '1') params.set('mine', '1')
    if (p > 1) params.set('page', String(p))
    const s = params.toString()
    return `/admin/articles${s ? `?${s}` : ''}`
  }

  return (
    <>
      {sp.deleted && <Notice>Article deleted.</Notice>}
      {sp.denied && <Notice tone="error">You can only change your own articles.</Notice>}

      <PageHeader
        title="Articles"
        description={`${formatNumber(total)} article${total === 1 ? '' : 's'}${onlyMine ? ' written by you' : ''}`}
        actions={
          <Link href="/admin/articles/new" className={btn.primary}>
            + New article
          </Link>
        }
      />

      <form method="get" className={`${cardClass} mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto_auto] lg:items-end`}>
        <label className="text-sm font-semibold">
          Search headlines
          <input name="q" defaultValue={q} dir="auto" className={inputClass} placeholder="Any language…" />
        </label>
        <label className="text-sm font-semibold">
          Status
          <select name="status" defaultValue={status} className={inputClass}>
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
            <option value="scheduled">Scheduled</option>
            <option value="breaking">Breaking</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Section
          <select name="category" defaultValue={categoryId ?? ''} className={inputClass}>
            <option value="">All sections</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {isEditor(user) && (
          <label className="flex items-center gap-2 pb-2 text-sm font-semibold">
            <input type="checkbox" name="mine" value="1" defaultChecked={sp.mine === '1'} className="size-4 accent-navy-bright" />
            Only mine
          </label>
        )}
        <button type="submit" className={btn.secondary}>
          Filter
        </button>
      </form>

      <div className={`${cardClass} overflow-x-auto p-0`}>
        {articles.length === 0 ? (
          <p className="p-10 text-center text-slate-500">No articles found.</p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Headline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Views</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {articles.map((a) => {
                const editable = can.editArticle(user, a)
                const live = a.status === 'PUBLISHED' && a.publishedAt && a.publishedAt <= now
                return (
                  <tr key={a.id} className="align-top hover:bg-slate-50">
                    <td className="max-w-md px-4 py-3">
                      <Link href={`/admin/articles/${a.id}`} dir="auto" lang={a.language} className="font-semibold text-slate-900 hover:text-navy-bright">
                        {a.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {a.category && (
                          <span className="font-semibold" style={{ color: a.category.color }}>
                            {a.category.name} ·{' '}
                          </span>
                        )}
                        {a.author.name} · {a.language.toUpperCase()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} publishedAt={a.publishedAt} />
                      <p className="mt-1 text-xs text-slate-500">{formatDateTime(a.publishedAt ?? a.updatedAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      {editable ? (
                        <div className="flex flex-wrap gap-1">
                          <form action={toggleArticleFlag.bind(null, a.id, 'isBreaking')}>
                            <button
                              type="submit"
                              title="Toggle breaking news"
                              className={`${btn.small} ${a.isBreaking ? 'bg-breaking text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                            >
                              Breaking
                            </button>
                          </form>
                          <form action={toggleArticleFlag.bind(null, a.id, 'isFeatured')}>
                            <button
                              type="submit"
                              title="Toggle top story"
                              className={`${btn.small} ${a.isFeatured ? 'bg-gold text-navy' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                            >
                              Top story
                            </button>
                          </form>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatNumber(a.views)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {live && (
                          <a href={links.article(a.slug)} target="_blank" rel="noopener" className={`${btn.small} text-navy-bright hover:bg-slate-100`}>
                            View
                          </a>
                        )}
                        {editable && (
                          <>
                            <Link href={`/admin/articles/${a.id}`} className={`${btn.small} text-slate-700 hover:bg-slate-100`}>
                              Edit
                            </Link>
                            <ConfirmButton
                              action={deleteArticle.bind(null, a.id)}
                              message={`Delete “${a.title}”? This cannot be undone.`}
                              className={`${btn.small} text-breaking hover:bg-red-50`}
                            >
                              Delete
                            </ConfirmButton>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} href={qs} />
    </>
  )
}
