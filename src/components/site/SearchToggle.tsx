'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import { links } from '@/lib/links'
import { ui } from '@/lib/ui'
import { CloseIcon, SearchIcon } from '../icons'

/**
 * Search icon that opens a search bar sliding down over the top of the page
 * (instead of jumping to the search page). Enter → results. Escape / ✕ / click outside → close.
 */
export function SearchToggle() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const router = useRouter()
  const pathname = usePathname()
  const id = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  // close after navigating
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const query = q.trim()
    if (!query) return inputRef.current?.focus()
    setOpen(false)
    router.push(links.search(query))
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ui.search}
        aria-expanded={open}
        aria-controls={id}
        className="inline-flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-mist"
      >
        <SearchIcon size={22} />
      </button>

      {open && (
        <>
          {/* dimmed page behind; click to close */}
          <div aria-hidden onClick={close} className="fixed inset-0 z-[60] animate-fade-in bg-navy/50 backdrop-blur-[2px]" />

          <div
            id={id}
            role="search"
            className="fixed inset-x-0 top-0 z-[61] animate-search-in border-b-4 border-gold bg-white shadow-2xl"
          >
            <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-4xl items-center gap-2 px-4 py-4 sm:gap-3 sm:px-6 sm:py-6">
              <label htmlFor={`${id}-q`} className="sr-only">
                {ui.search}
              </label>
              <SearchIcon size={24} className="hidden shrink-0 text-navy sm:block" />
              <input
                ref={inputRef}
                id={`${id}-q`}
                type="search"
                name="q"
                dir="auto"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={ui.searchPlaceholder}
                autoComplete="off"
                enterKeyHint="search"
                className="h-12 min-w-0 flex-1 border-0 border-b-2 border-line bg-transparent text-lg outline-none transition-colors focus:border-navy-bright sm:h-14 sm:text-2xl"
              />
              <button type="submit" className="inline-flex h-11 shrink-0 items-center gap-2 bg-navy px-4 font-bold text-white transition-colors hover:bg-navy-bright sm:h-12 sm:px-6">
                <SearchIcon size={18} />
                <span className="hidden sm:inline">{ui.search}</span>
              </button>
              <button
                type="button"
                onClick={close}
                aria-label={ui.closeSearch}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-navy hover:bg-mist"
              >
                <CloseIcon />
              </button>
            </form>
          </div>
        </>
      )}
    </>
  )
}
