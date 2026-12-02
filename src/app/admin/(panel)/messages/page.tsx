import type { MessageStatus } from '@prisma/client'
import Link from 'next/link'

import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { PageHeader } from '@/components/admin/PageHeader'
import { btn, cardClass } from '@/components/admin/styles'
import { Pagination } from '@/components/site/Pagination'
import { deleteMessage, setMessageStatus } from '@/lib/actions/messages'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDateTime } from '@/lib/format'

export const metadata = { title: 'Messages' }

const TABS: { key: string; label: string; status?: MessageStatus }[] = [
  { key: 'new', label: 'New', status: 'NEW' },
  { key: 'read', label: 'Read', status: 'READ' },
  { key: 'replied', label: 'Replied', status: 'REPLIED' },
  { key: 'spam', label: 'Spam', status: 'SPAM' },
  { key: 'all', label: 'All' },
]
const TYPE_LABEL: Record<string, string> = { general: 'News tip / general', advertising: 'Advertising', correction: 'Correction' }
const PER_PAGE = 20

export default async function MessagesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(['ADMIN', 'EDITOR'])
  const sp = await searchParams
  const tab = TABS.find((t) => t.key === sp.tab) ?? TABS[0]
  const page = Math.max(1, Number(sp.page) || 1)
  const where = tab.status ? { status: tab.status } : { status: { not: 'SPAM' as const } }

  const [messages, total] = await Promise.all([
    db.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    db.contactMessage.count({ where }),
  ])

  return (
    <>
      <PageHeader title="Messages" description="Sent through the Contact us form on the website." />

      <nav aria-label="Message folders" className="mb-5 flex flex-wrap gap-1">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/messages?tab=${t.key}`}
            aria-current={t.key === tab.key ? 'page' : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${t.key === tab.key ? 'bg-navy text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {messages.length === 0 ? (
        <p className={`${cardClass} text-center text-slate-500`}>No messages here.</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={cardClass}>
              <details open={m.status === 'NEW'}>
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0">
                    <span dir="auto" className="font-semibold">
                      {m.subject}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {m.name} · {TYPE_LABEL[m.type] ?? m.type} · {formatDateTime(m.createdAt)}
                    </span>
                  </span>
                  {m.status === 'NEW' && <span className="rounded-full bg-breaking px-2 py-0.5 text-xs font-bold text-white">New</span>}
                </summary>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p dir="auto" className="whitespace-pre-line text-[15px]">
                    {m.message}
                  </p>
                  <p className="mt-4 text-sm text-slate-600">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="font-semibold text-navy-bright hover:underline">
                      {m.email}
                    </a>
                    {m.phone && (
                      <>
                        {' · '}
                        <a href={`tel:${m.phone}`} className="hover:underline">
                          {m.phone}
                        </a>
                      </>
                    )}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1">
                    {(['READ', 'REPLIED', 'SPAM'] as const)
                      .filter((s) => s !== m.status)
                      .map((s) => (
                        <form key={s} action={setMessageStatus.bind(null, m.id, s)}>
                          <button type="submit" className={`${btn.small} bg-slate-100 text-slate-700 hover:bg-slate-200`}>
                            Mark as {s.toLowerCase()}
                          </button>
                        </form>
                      ))}
                    <ConfirmButton action={deleteMessage.bind(null, m.id)} message="Delete this message?" className={`${btn.small} text-breaking hover:bg-red-50`}>
                      Delete
                    </ConfirmButton>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => `/admin/messages?tab=${tab.key}${p > 1 ? `&page=${p}` : ''}`} />
    </>
  )
}
