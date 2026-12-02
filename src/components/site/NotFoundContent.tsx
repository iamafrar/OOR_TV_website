import Link from 'next/link'

import { links } from '@/lib/links'
import { ui } from '@/lib/ui'
import { SearchIcon } from '../icons'
import { Container } from './Container'

export function NotFoundContent() {
  return (
    <Container className="py-20 text-center">
      <p className="text-7xl font-black text-gold">404</p>
      <h1 className="mt-4 text-3xl font-black text-navy">{ui.notFoundTitle}</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">{ui.notFoundText}</p>

      <form action="/search" method="get" role="search" className="mx-auto mt-8 flex max-w-md gap-2">
        <label htmlFor="nf-q" className="sr-only">
          {ui.search}
        </label>
        <input
          id="nf-q"
          name="q"
          type="search"
          dir="auto"
          placeholder={ui.searchPlaceholder}
          className="h-12 min-w-0 flex-1 border border-line px-4 outline-none focus:border-navy-bright"
        />
        <button type="submit" aria-label={ui.search} className="inline-flex size-12 items-center justify-center bg-navy text-white">
          <SearchIcon />
        </button>
      </form>

      <Link href={links.home()} className="mt-8 inline-block font-bold text-navy-bright hover:underline">
        ← {ui.backHome}
      </Link>
    </Container>
  )
}
