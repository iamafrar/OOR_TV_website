import Link from 'next/link'

import { ui } from '@/lib/ui'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons'

type Props = {
  page: number
  pages: number
  /** builds the URL for a page number */
  href: (page: number) => string
}

/** Previous / numbered / Next pagination. */
export function Pagination({ page, pages, href }: Props) {
  if (pages <= 1) return null

  const numbers: (number | '…')[] = []
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) numbers.push(n)
    else if (numbers[numbers.length - 1] !== '…') numbers.push('…')
  }

  const btn = 'inline-flex h-10 min-w-10 items-center justify-center gap-1 px-3 text-sm font-bold ring-1 ring-line'

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev" className={`${btn} hover:bg-mist`}>
          <ChevronLeftIcon /> {ui.previous}
        </Link>
      )}
      {numbers.map((n, i) =>
        n === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-muted">
            …
          </span>
        ) : n === page ? (
          <span key={n} aria-current="page" className={`${btn} bg-navy text-white ring-navy`}>
            {n}
          </span>
        ) : (
          <Link key={n} href={href(n)} aria-label={`${ui.page} ${n}`} className={`${btn} hover:bg-mist`}>
            {n}
          </Link>
        ),
      )}
      {page < pages && (
        <Link href={href(page + 1)} rel="next" className={`${btn} hover:bg-mist`}>
          {ui.next} <ChevronRightIcon />
        </Link>
      )}
    </nav>
  )
}
