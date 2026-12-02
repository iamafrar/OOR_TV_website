import { SITE } from './site'

/** All dates are shown in Sri Lanka time, in English (the interface language). */
const TZ = SITE.timeZone

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...opts })

const fullDate = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDate = fmt({ day: 'numeric', month: 'short', year: 'numeric' })
const time = fmt({ hour: '2-digit', minute: '2-digit', hour12: false })
const dayMonthTime = fmt({ day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

/** "Wednesday, 2 December 2026" */
export const formatFullDate = (d: Date | string) => fullDate.format(new Date(d))

/** "2 Dec 2026" */
export const formatShortDate = (d: Date | string) => shortDate.format(new Date(d))

/** "14:30" */
export const formatTime = (d: Date | string) => time.format(new Date(d))

/** "2 Dec 2026, 14:30" */
export const formatDateTime = (d: Date | string) => dayMonthTime.format(new Date(d))

/** "5 mins ago", "3 hours ago" — or the short date when older than a day */
export function formatRelative(d: Date | string | null | undefined): string {
  if (!d) return ''
  const date = new Date(d)
  const diffSec = Math.round((Date.now() - date.getTime()) / 1000)
  if (diffSec < 0) return formatShortDate(date) // scheduled (future)
  if (diffSec < 60) return 'Just now'
  if (diffSec < 3600) {
    const m = Math.round(diffSec / 60)
    return `${m} min${m === 1 ? '' : 's'} ago`
  }
  if (diffSec < 86400) {
    const h = Math.round(diffSec / 3600)
    return `${h} hour${h === 1 ? '' : 's'} ago`
  }
  return formatShortDate(date)
}

export const toISO = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString() : undefined)

/** Value for <input type="datetime-local"> in Sri Lanka time: "2026-12-02T14:30" */
export function toDateTimeLocal(d: Date | string | null | undefined): string {
  if (!d) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(d))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  const hour = get('hour') === '24' ? '00' : get('hour')
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`
}

/** Parse a datetime-local value typed in Sri Lanka time (UTC+05:30, no daylight saving). */
export function fromDateTimeLocal(value: string | null | undefined): Date | null {
  if (!value) return null
  const d = new Date(`${value}:00+05:30`)
  return Number.isNaN(d.getTime()) ? null : d
}

export const formatNumber = (n: number) => new Intl.NumberFormat('en').format(n)

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
