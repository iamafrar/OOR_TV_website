/** Escape text for XML (sitemaps, RSS). Also drops characters that are invalid in XML 1.0. */
export function xml(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/[^\u0009\u000A\u000D -퟿-�\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** Absolute URLs with non-Latin slugs must be percent-encoded inside XML. */
export const xmlUrl = (url: string) => xml(encodeURI(decodeURI(url)))
