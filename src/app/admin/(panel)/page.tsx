import Link from 'next/link'

import { Notice, PageHeader, StatusBadge } from '@/components/admin/PageHeader'
import { btn, cardClass } from '@/components/admin/styles'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDateTime, formatNumber } from '@/lib/format'
import { can, isEditor } from '@/lib/permissions'

type Props = { searchParams: Promise<Record<string, string | undefined>> }

export default async function Dashboard({ searchParams }: Props) {
  const user = await requireUser()
  const sp = await searchParams
  const now = new Date()
  const mine = isEditor(user) ? {} : { authorId: user.id }

  const [published, drafts, scheduled, views, newMessages, recent] = await Promise.all([
    db.article.count({ where: { ...mine, status: 'PUBLISHED', publishedAt: { lte: now } } }),
    db.article.count({ where: { ...mine, status: 'DRAFT' } }),
    db.article.count({ where: { ...mine, status: 'PUBLISHED', publishedAt: { gt: now } } }),
    db.article.aggregate({ where: mine, _sum: { views: true } }),
    can.manageMessages(user) ? db.contactMessage.count({ where: { status: 'NEW' } }) : Promise.resolve(0),
    db.article.findMany({
      where: mine,
      orderBy: { updatedAt: 'desc' },
      take: 8,
      select: { id: true, title: true, status: true, publishedAt: true, updatedAt: true, language: true, author: { select: { name: true } } },
    }),
  ])

  const stats = [
    { label: 'Published', value: published, href: '/admin/articles?status=published' },
    { label: 'Drafts', value: drafts, href: '/admin/articles?status=draft' },
    { label: 'Scheduled', value: scheduled, href: '/admin/articles?status=scheduled' },
    { label: 'Total views', value: views._sum.views ?? 0 },
    ...(can.manageMessages(user) ? [{ label: 'New messages', value: newMessages, href: '/admin/messages' }] : []),
  ]

  return (
    <>
      {sp.welcome && <Notice>Your admin account is ready. Start by checking Site settings, then write your first article.</Notice>}
      {sp.denied && <Notice tone="error">You don’t have permission to open that page.</Notice>}

      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]} 👋`}
        description="Here is what is happening on the website."
        actions={
          <Link href="/admin/articles/new" className={btn.primary}>
            + Write an article
          </Link>
        }
      />

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <li key={s.label} className={cardClass}>
            {s.href ? (
              <Link href={s.href} className="block">
                <p className="text-3xl font-black text-navy">{formatNumber(s.value)}</p>
                <p className="mt-1 text-sm text-slate-600">{s.label}</p>
              </Link>
            ) : (
              <>
                <p className="text-3xl font-black text-navy">{formatNumber(s.value)}</p>
                <p className="mt-1 text-sm text-slate-600">{s.label}</p>
              </>
            )}
          </li>
        ))}
      </ul>

      <section className={`${cardClass} mt-6`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Recently edited</h2>
          <Link href="/admin/articles" className="text-sm font-semibold text-navy-bright hover:underline">
            All articles →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-6 text-center text-slate-500">No articles yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link href={`/admin/articles/${a.id}`} dir="auto" lang={a.language} className="min-w-0 flex-1 font-semibold hover:text-navy-bright">
                  {a.title}
                </Link>
                <span className="flex items-center gap-3 text-xs text-slate-500">
                  <StatusBadge status={a.status} publishedAt={a.publishedAt} />
                  {a.author.name} · {formatDateTime(a.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <Link href="/admin/videos/new" className={`${cardClass} hover:border-navy-bright`}>
          <p className="font-bold">🎬 Add a video</p>
          <p className="mt-1 text-sm text-slate-600">Paste a YouTube link to show it in the Videos section.</p>
        </Link>
        <Link href="/admin/media" className={`${cardClass} hover:border-navy-bright`}>
          <p className="font-bold">🖼 Media library</p>
          <p className="mt-1 text-sm text-slate-600">Upload and manage photos.</p>
        </Link>
        {can.manageSettings(user) ? (
          <Link href="/admin/settings" className={`${cardClass} hover:border-navy-bright`}>
            <p className="font-bold">⚙️ Site settings</p>
            <p className="mt-1 text-sm text-slate-600">Logo, social links, live stream, ticker, ads, contact details.</p>
          </Link>
        ) : (
          <Link href="/admin/profile" className={`${cardClass} hover:border-navy-bright`}>
            <p className="font-bold">👤 My profile</p>
            <p className="mt-1 text-sm text-slate-600">Your name, photo and bio on the author page.</p>
          </Link>
        )}
      </section>
    </>
  )
}
