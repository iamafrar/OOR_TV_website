import type { ReactNode } from 'react'

/** Title row at the top of each admin page. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Green / red notice from ?saved=… / ?deleted=… query strings. */
export function Notice({ tone = 'success', children }: { tone?: 'success' | 'error'; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`mb-5 rounded-md border-l-4 px-4 py-3 text-sm font-semibold ${
        tone === 'error' ? 'border-breaking bg-red-50 text-red-800' : 'border-green-600 bg-green-50 text-green-800'
      }`}
    >
      {children}
    </div>
  )
}

export function StatusBadge({ status, publishedAt }: { status: 'DRAFT' | 'PUBLISHED'; publishedAt: Date | null }) {
  if (status === 'DRAFT') return <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">Draft</span>
  if (publishedAt && publishedAt > new Date())
    return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">Scheduled</span>
  return <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">Published</span>
}
