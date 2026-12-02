'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { SITE } from '@/lib/site'
import { ui } from '@/lib/ui'
import { PlayIcon } from '../icons'

export type NavItem = { href: string; label: string; color?: string }

type Props = {
  items: NavItem[]
  videosHref: string
  siteName: string
  logoUrl: string | null
}

type Indicator = { left: number; width: number }

const GOLD = '#F2C94C'

// useLayoutEffect warns during SSR; this runs it only in the browser
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Section menu:
 *  - a gold line slides under the link you point at (or tab to) and glides back to the current page
 *  - sticks to the top while scrolling, with a small logo sliding in on the left
 *  - on phones it becomes a swipeable row that keeps the current section in view
 * All movement is switched off for visitors who prefer reduced motion (see globals.css).
 */
export function NavBar({ items, videosHref, siteName, logoUrl }: Props) {
  const pathname = usePathname()
  const listRef = useRef<HTMLUListElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const sentinelRef = useRef<HTMLDivElement>(null)

  const [indicator, setIndicator] = useState<Indicator | null>(null)
  const [animate, setAnimate] = useState(false) // no slide on the very first placement
  const [stuck, setStuck] = useState(false)

  const isActive = useCallback(
    (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)),
    [pathname],
  )
  const allItems = [...items, { href: videosHref, label: ui.videos }]
  const activeIndex = allItems.findIndex((item) => isActive(item.href))

  const moveTo = useCallback(
    (index: number) => {
      const el = itemRefs.current[index]
      if (index < 0 || !el) return setIndicator(null)
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth })
    },
    [],
  )

  /* Place the line under the current section, and keep it right when the layout changes */
  useIsoLayoutEffect(() => {
    moveTo(activeIndex)
    const id = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(id)
  }, [activeIndex, moveTo])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const ro = new ResizeObserver(() => moveTo(activeIndex))
    ro.observe(list)
    return () => ro.disconnect()
  }, [activeIndex, moveTo])

  /* Phones: scroll the current section into the middle of the swipeable row */
  useEffect(() => {
    const list = listRef.current
    const el = itemRefs.current[activeIndex]
    if (!list || !el || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' })
  }, [activeIndex])

  /* Sticky state: an invisible marker just above the bar leaves the screen → the bar is stuck */
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), { threshold: 0 })
    io.observe(sentinel)
    return () => io.disconnect()
  }, [])

  const reset = () => moveTo(activeIndex)

  return (
    <>
      <div ref={sentinelRef} aria-hidden className="h-px" />
      <nav
        aria-label={ui.mainNavigation}
        className={`sticky top-0 z-40 bg-navy text-white transition-shadow duration-300 ${
          stuck ? 'shadow-[0_6px_20px_-6px_rgba(11,31,77,0.55)]' : ''
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl items-stretch sm:px-6 lg:px-8">
          {/* mini logo that slides in while the bar is stuck (desktop) */}
          <Link
            href="/"
            aria-label={`${siteName} — ${ui.home}`}
            tabIndex={stuck ? 0 : -1}
            aria-hidden={!stuck}
            className={`hidden shrink-0 items-center overflow-hidden transition-all duration-300 ease-out md:flex ${
              stuck ? 'mr-3 max-w-12 opacity-100' : 'mr-0 max-w-0 -translate-x-2 opacity-0'
            }`}
          >
            <Image src={logoUrl || SITE.logo} alt="" width={34} height={34} className="size-[34px] rounded-full ring-2 ring-gold/70" />
          </Link>

          <ul
            ref={listRef}
            onMouseLeave={reset}
            className="relative flex min-w-0 flex-1 items-stretch overflow-x-auto scroll-smooth px-2 [scrollbar-width:none] sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {allItems.map((item, i) => {
              const active = i === activeIndex
              const isVideos = item.href === videosHref
              return (
                <li key={item.href} className={`shrink-0 ${isVideos ? 'md:ml-auto' : ''}`}>
                  <Link
                    ref={(el) => {
                      itemRefs.current[i] = el
                    }}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={() => moveTo(i)}
                    onFocus={() => moveTo(i)}
                    onBlur={reset}
                    className={`group relative flex h-12 items-center gap-1.5 px-3 text-[15px] font-bold tracking-wide transition-colors duration-200 sm:px-3.5 ${
                      active ? 'text-gold-light' : 'text-white/90 hover:text-white'
                    }`}
                  >
                    {/* soft glow behind the hovered link */}
                    <span
                      aria-hidden
                      className="absolute inset-x-1 inset-y-2 scale-90 rounded-md bg-white/0 transition-all duration-200 group-hover:scale-100 group-hover:bg-white/[0.07]"
                    />
                    {isVideos && (
                      <span aria-hidden className="relative inline-flex size-5 items-center justify-center rounded-full bg-breaking">
                        <PlayIcon size={11} className="translate-x-px" />
                      </span>
                    )}
                    <span className="relative">{item.label}</span>
                  </Link>
                </li>
              )
            })}

            {/* the sliding line */}
            {indicator && (
              <span
                aria-hidden
                className={`pointer-events-none absolute bottom-0 h-[3px] rounded-t-full ${
                  animate ? 'transition-[left,width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]' : ''
                }`}
                style={{
                  left: indicator.left + 8,
                  width: Math.max(indicator.width - 16, 12),
                  backgroundColor: GOLD,
                  boxShadow: `0 0 12px ${GOLD}`,
                }}
              />
            )}
          </ul>
        </div>
        {/* thin gold rule along the bottom of the bar */}
        <div aria-hidden className="h-px bg-linear-to-r from-gold/0 via-gold/60 to-gold/0" />
      </nav>
    </>
  )
}
