import Link from 'next/link'

import { CategoryForm } from '@/components/admin/CategoryForm'
import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { btn, cardClass } from '@/components/admin/styles'
import { deleteCategory } from '@/lib/actions/categories'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { links } from '@/lib/links'

export const metadata = { title: 'Sections' }

type Props = { searchParams: Promise<Record<string, string | undefined>> }

export default async function CategoriesPage({ searchParams }: Props) {
  await requireUser(['ADMIN', 'EDITOR'])
  const sp = await searchParams
  const editId = Number(sp.edit) || null

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { articles: true } } },
  })
  const editing = editId ? categories.find((c) => c.id === editId) : undefined

  return (
    <>
      {sp.saved && <Notice>Section saved.</Notice>}
      {sp.deleted && <Notice>Section deleted. Its articles are kept without a section.</Notice>}
      <PageHeader title="Sections" description="The news categories shown in the menu and on the homepage." />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className={`${cardClass} overflow-x-auto p-0`}>
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Shown</th>
                <th className="px-4 py-3 text-right">Articles</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => (
                <tr key={c.id} className={editId === c.id ? 'bg-amber-50' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 font-semibold">
                      <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: c.color }} />
                      <span dir="auto">{c.name}</span>
                    </span>
                    <span className="text-xs text-slate-500">/category/{c.slug}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{c.sortOrder}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {[c.showInNav && 'Menu', c.showOnHome && 'Homepage'].filter(Boolean).join(', ') || '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{c._count.articles}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <a href={links.category(c.slug)} target="_blank" rel="noopener" className={`${btn.small} text-navy-bright hover:bg-slate-100`}>
                        View
                      </a>
                      <Link href={`/admin/categories?edit=${c.id}`} className={`${btn.small} text-slate-700 hover:bg-slate-100`}>
                        Edit
                      </Link>
                      <ConfirmButton
                        action={deleteCategory.bind(null, c.id)}
                        message={`Delete the section “${c.name}”? Its ${c._count.articles} article(s) will be kept without a section.`}
                        className={`${btn.small} text-breaking hover:bg-red-50`}
                      >
                        Delete
                      </ConfirmButton>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-slate-500">
                    No sections yet — add the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={cardClass}>
          <h2 className="mb-4 font-bold">{editing ? `Edit “${editing.name}”` : 'Add a section'}</h2>
          <CategoryForm key={editing?.id ?? 'new'} category={editing} />
        </div>
      </div>
    </>
  )
}
