'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import type { SocialLink } from '@/lib/social'
import { ui } from '@/lib/ui'
import { CloseIcon, MenuIcon, SearchIcon } from '../icons'
import { SocialLinks } from './SocialLinks'

export type MenuLink = { href: string; label: string; color?: string }

type Props = { nav: MenuLink[]; secondary: MenuLink[]; socialLinks: SocialLink[] }

/** Full-screen menu for phones. Escape closes it and keyboard focus stays inside while open. */
export function MobileMenu({ nav, secondary, socialLinks }: Props) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const id = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    buttonRef.current?.focus()
  }, [])

  useEffect(() => setOpen(false), [pathname])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector<HTMLElement>('input')?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab' || !panelRef.current) return
      const items = panelRef.current.querySelectorAll<HTMLElement>('a, button, input')
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={id}
        aria-label={ui.openMenu}
        className="inline-flex size-11 items-center justify-center rounded-full text-navy hover:bg-mist"
      >
        <MenuIcon />
      </button>

      {open && (
        <div
          id={id}
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={ui.menu}
          className="fixed inset-0 z-50 flex animate-menu-in flex-col overflow-y-auto bg-navy text-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="text-lg font-bold">{ui.menu}</span>
            <button
              type="button"
              onClick={close}
              aria-label={ui.closeMenu}
              className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10"
            >
              <CloseIcon />
            </button>
          </div>

          <form action="/search" method="get" role="search" className="px-4 pt-4">
            <label htmlFor={`${id}-q`} className="sr-only">
              {ui.search}
            </label>
            <div className="flex items-center gap-2 rounded-lg bg-white px-3 text-ink">
              <SearchIcon className="text-muted" />
              <input
                id={`${id}-q`}
                name="q"
                type="search"
                dir="auto"
                placeholder={ui.searchPlaceholder}
                className="h-12 w-full bg-transparent text-base outline-none"
              />
            </div>
          </form>

          <nav aria-label={ui.sections} className="px-2 pt-3">
            <ul>
              {nav.map((item, i) => {
                const active = isActive(item.href)
                return (
                  <li key={item.href} className="animate-item-rise" style={{ animationDelay: `${120 + i * 45}ms` }}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex items-center gap-3 rounded-lg px-3 py-3 text-lg font-semibold transition-colors ${
                        active ? 'bg-white/10 text-gold-light' : 'hover:bg-white/10'
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`h-5 w-1 rounded-full transition-all duration-300 ${active ? 'bg-gold' : 'bg-white/25 group-hover:h-6 group-hover:bg-gold-light'}`}
                      />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <ul className="mx-4 mt-2 grid grid-cols-2 gap-1 border-t border-white/10 pt-3">
            {secondary.map((item, i) => (
              <li key={item.href} className="animate-item-rise" style={{ animationDelay: `${120 + (nav.length + i) * 35}ms` }}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-white/85 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div
            className="mt-auto animate-item-rise border-t border-white/10 px-4 py-5"
            style={{ animationDelay: `${200 + (nav.length + secondary.length) * 35}ms` }}
          >
            <p className="mb-2 text-sm text-white/75">{ui.followUs}</p>
            <SocialLinks links={socialLinks} size={20} className="gap-2" itemClassName="size-11 bg-white/10 hover:bg-gold hover:text-navy" />
          </div>
        </div>
      )}
    </div>
  )
}
