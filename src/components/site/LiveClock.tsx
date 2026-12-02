'use client'

import { useEffect, useState } from 'react'

import { SITE } from '@/lib/site'
import { ui } from '@/lib/ui'
import { ClockIcon } from '../icons'

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: SITE.timeZone,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const shortDateFmt = new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, weekday: 'short', day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: SITE.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

/**
 * Today's date and the live Sri Lanka time (Asia/Colombo, UTC+05:30), ticking every second.
 * Always Sri Lanka time, wherever the visitor is.
 *
 * The server sends the date only; the clock starts in the browser after loading, so the HTML
 * from the server and the browser match (no hydration warning).
 */
export function LiveClock({ initialDate, initialShortDate }: { initialDate: string; initialShortDate: string }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    // tick exactly on the second
    let interval: ReturnType<typeof setInterval> | undefined
    const timeout = setTimeout(() => {
      setNow(new Date())
      interval = setInterval(() => setNow(new Date()), 1000)
    }, 1000 - (Date.now() % 1000))
    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [])

  return (
    <p className="flex items-center gap-2 text-white/85">
      <time dateTime={now?.toISOString()}>
        <span className="hidden sm:inline">{now ? dateFmt.format(now) : initialDate}</span>
        <span className="sm:hidden">{now ? shortDateFmt.format(now) : initialShortDate}</span>
      </time>
      <span aria-hidden className="h-3.5 w-px bg-white/25" />
      <span className="inline-flex items-center gap-1.5" title={ui.sriLankaTime}>
        <ClockIcon className="text-gold-light" />
        {/* fixed width + tabular digits so the bar doesn't jiggle every second */}
        <span className="inline-block w-[4.6em] font-semibold tabular-nums text-white">
          {now ? timeFmt.format(now) : '--:--:--'}
        </span>
        <span className="text-white/70">{ui.sriLankaTimeShort}</span>
      </span>
    </p>
  )
}
