/** Helpers for route params and query strings. */

/** Slugs can contain Tamil/Sinhala/Arabic… letters; params may arrive percent-encoded. */
export function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).normalize('NFC')
  } catch {
    return raw.normalize('NFC')
  }
}

type SP = Record<string, string | string[] | undefined>

export function getParam(searchParams: SP, key: string): string {
  const v = searchParams[key]
  return (Array.isArray(v) ? v[0] : v) ?? ''
}

export function getPage(searchParams: SP): number {
  const n = Number.parseInt(getParam(searchParams, 'page'), 10)
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 1
}
