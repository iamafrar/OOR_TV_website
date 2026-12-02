'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { CloseIcon, MenuIcon } from '../icons'

export type NavItem = { href: string; label: string; icon: string; badge?: number }

/** Admin sidebar (desktop) / slide-down menu (mobile) with the current page highlighted. */
export function AdminNav({ items, siteName }: { items: NavItem[]; siteName: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href))

  const list = (
    <ul className="space-y-0.5 p-3">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={isActive(item.href) ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-[15px] font-medium transition ${
              isActive(item.href) ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span aria-hidden className="w-5 text-center">
              {item.icon}
            </span>
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="rounded-full bg-breaking px-2 py-0.5 text-xs font-bold text-white">{item.badge}</span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      {/* mobile top bar */}
      <div className="flex items-center justify-between bg-navy px-4 py-3 text-white lg:hidden">
        <Link href="/admin" className="font-black">
          {siteName} <span className="font-normal text-gold-light">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="inline-flex size-10 items-center justify-center rounded hover:bg-white/10"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav id="admin-mobile-nav" aria-label="Admin" className="bg-navy lg:hidden">
          {list}
        </nav>
      )}

      {/* desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-navy lg:block">
        <div className="sticky top-0 flex h-dvh flex-col">
          <Link href="/admin" className="flex items-center gap-2 border-b border-white/10 px-6 py-5 text-lg font-black text-white">
            {siteName} <span className="text-sm font-semibold text-gold-light">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex-1 overflow-y-auto">
            {list}
          </nav>
          <Link href="/" target="_blank" className="border-t border-white/10 px-6 py-4 text-sm text-white/75 hover:text-white">
            View website ↗
          </Link>
        </div>
      </aside>
    </>
  )
}
