import Link from 'next/link'

import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { btn, cardClass } from '@/components/admin/styles'
import { deleteUser } from '@/lib/actions/users'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatShortDate } from '@/lib/format'
import { ROLE_LABELS } from '@/lib/permissions'

export const metadata = { title: 'Users' }

const ERRORS: Record<string, string> = {
  self: 'You cannot delete your own account.',
  'has-articles': 'This user has articles, so they cannot be deleted. Untick “Account active” to disable them instead.',
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireUser(['ADMIN'])
  const sp = await searchParams
  const users = await db.user.findMany({
    orderBy: [{ isActive: 'desc' }, { role: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { articles: true } }, photo: { select: { url: true } } },
  })

  return (
    <>
      {sp.saved && <Notice>User saved.</Notice>}
      {sp.deleted && <Notice>User deleted.</Notice>}
      {sp.error && ERRORS[sp.error] && <Notice tone="error">{ERRORS[sp.error]}</Notice>}
      <PageHeader
        title="Users"
        description="Everyone who can log in to the admin panel."
        actions={
          <Link href="/admin/users/new" className={btn.primary}>
            + Add user
          </Link>
        }
      />

      <div className={`${cardClass} overflow-x-auto p-0`}>
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Articles</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className={u.isActive ? 'hover:bg-slate-50' : 'bg-slate-50 text-slate-400'}>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-3">
                    {u.photo ? (
                      <img src={u.photo.url} alt="" className="size-8 rounded-full object-cover" />
                    ) : (
                      <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                        {u.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span>
                      <span dir="auto" className="font-semibold">
                        {u.name}
                      </span>
                      {u.id === me.id && <span className="ml-1 text-xs text-slate-500">(you)</span>}
                      {!u.isActive && <span className="ml-1 text-xs font-bold">(disabled)</span>}
                      <span className="block text-xs text-slate-500">{u.email}</span>
                    </span>
                  </span>
                </td>
                <td className="px-4 py-3">{ROLE_LABELS[u.role]}</td>
                <td className="px-4 py-3 text-right tabular-nums">{u._count.articles}</td>
                <td className="px-4 py-3 text-xs">{formatShortDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/users/${u.id}`} className={`${btn.small} text-slate-700 hover:bg-slate-100`}>
                      Edit
                    </Link>
                    {u.id !== me.id && u._count.articles === 0 && (
                      <ConfirmButton action={deleteUser.bind(null, u.id)} message={`Delete ${u.name}?`} className={`${btn.small} text-breaking hover:bg-red-50`}>
                        Delete
                      </ConfirmButton>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
