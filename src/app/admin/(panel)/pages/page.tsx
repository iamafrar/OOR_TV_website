import Link from 'next/link'

import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { btn, cardClass } from '@/components/admin/styles'
import { deletePage } from '@/lib/actions/pages'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDateTime } from '@/lib/format'
import { links } from '@/lib/links'

export const metadata = { title: 'Pages' }

export default async function PagesAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(['ADMIN', 'EDITOR'])
  const sp = await searchParams
  const pages = await db.page.findMany({ orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }] })

  return (
    <>
      {sp.deleted && <Notice>Page deleted.</Notice>}
      <PageHeader
        title="Pages"
        description="About us, Advertise with us, Privacy policy and other fixed pages."
        actions={
          <Link href="/admin/pages/new" className={btn.primary}>
            + New page
          </Link>
        }
      />
      <div className={`${cardClass} overflow-x-auto p-0`}>
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pages.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold">
                  <Link href={`/admin/pages/${p.id}`} dir="auto" className="hover:text-navy-bright">
                    {p.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">/{p.slug}</td>
                <td className="px-4 py-3 text-xs">
                  {p.isPublished ? 'Published' : 'Hidden'}
                  {p.showInFooter && ' · in footer'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(p.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {p.isPublished && (
                      <a href={links.page(p.slug)} target="_blank" rel="noopener" className={`${btn.small} text-navy-bright hover:bg-slate-100`}>
                        View
                      </a>
                    )}
                    <Link href={`/admin/pages/${p.id}`} className={`${btn.small} text-slate-700 hover:bg-slate-100`}>
                      Edit
                    </Link>
                    <ConfirmButton action={deletePage.bind(null, p.id)} message={`Delete the page “${p.title}”?`} className={`${btn.small} text-breaking hover:bg-red-50`}>
                      Delete
                    </ConfirmButton>
                  </div>
                </td>
              </tr>
            ))}
            {pages.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-slate-500">
                  No pages yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
