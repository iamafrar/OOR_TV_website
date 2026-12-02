/**
 * Unicode-aware slugify.
 *
 * Text in any script is kept (letters AND combining vowel signs — \p{M} — are preserved), so a
 * Tamil headline "கல்பிட்டி கடற்கரை" becomes "கல்பிட்டி-கடற்கரை". Browsers, Facebook and
 * WhatsApp all handle these URLs. Editors can always overwrite the slug with an English one.
 */
export function slugify(input: string, maxLength = 90): string {
  const slug = input
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/['’"“”`]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\u200C\u200D\s-]+/gu, ' ') // keep ZWJ/ZWNJ (Sinhala, Malayalam…)
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  if (slug.length <= maxLength) return slug

  // cut on a word boundary where possible
  const cut = slug.slice(0, maxLength)
  const lastDash = cut.lastIndexOf('-')
  return (lastDash > maxLength * 0.5 ? cut.slice(0, lastDash) : cut).replace(/-$/, '')
}
