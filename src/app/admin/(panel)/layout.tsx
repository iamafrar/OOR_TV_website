import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { AdminNav, type NavItem } from '@/components/admin/AdminNav'
import { btn } from '@/components/admin/styles'
import { logout } from '@/lib/actions/auth'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { can, ROLE_LABELS } from '@/lib/permissions'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser()
  const [settings, newMessages] = await Promise.all([
    getSettings(),
    can.manageMessages(user) ? db.contactMessage.count({ where: { status: 'NEW' } }) : Promise.resolve(0),
  ])

  const items: NavItem[] = [
    { href: '/admin', label: 'Dashboard', icon: '🏠' },
    { href: '/admin/articles', label: 'Articles', icon: '📰' },
    { href: '/admin/videos', label: 'Videos', icon: '🎬' },
    { href: '/admin/media', label: 'Media library', icon: '🖼' },
    ...(can.manageCategories(user) ? [{ href: '/admin/categories', label: 'Sections', icon: '🗂' }] : []),
    ...(can.managePages(user) ? [{ href: '/admin/pages', label: 'Pages', icon: '📄' }] : []),
    ...(can.manageMessages(user) ? [{ href: '/admin/messages', label: 'Messages', icon: '✉️', badge: newMessages }] : []),
    ...(can.manageUsers(user) ? [{ href: '/admin/users', label: 'Users', icon: '👥' }] : []),
    ...(can.manageSettings(user) ? [{ href: '/admin/settings', label: 'Site settings', icon: '⚙️' }] : []),
    { href: '/admin/profile', label: 'My profile', icon: '👤' },
  ]

  return (
    <div className="min-h-dvh bg-slate-100 lg:flex">
      <AdminNav items={items} siteName={settings.siteName} />

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-end gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-8">
          <Link href="/admin/profile" className="flex items-center gap-2 text-sm">
            {user.photoUrl ? (
              <Image src={user.photoUrl} alt="" width={32} height={32} className="size-8 rounded-full object-cover" />
            ) : (
              <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="hidden sm:inline">
              <span className="font-semibold text-slate-900">{user.name}</span>{' '}
              <span className="text-slate-500">· {ROLE_LABELS[user.role]}</span>
            </span>
          </Link>
          <form action={logout}>
            <button type="submit" className={btn.ghost}>
              Log out
            </button>
          </form>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
