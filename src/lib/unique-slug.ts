import { slugify } from './slugify'

/**
 * Make a slug unique by appending -2, -3 …
 * `exists(slug)` must return true when another record already uses the slug.
 */
export async function uniqueSlug(
  source: string,
  exists: (slug: string) => Promise<boolean>,
  fallback = 'item',
): Promise<string> {
  const base = slugify(source) || `${fallback}-${Date.now().toString(36)}`
  if (!(await exists(base))) return base
  for (let i = 2; i < 200; i++) {
    const candidate = `${base}-${i}`
    if (!(await exists(candidate))) return candidate
  }
  return `${base}-${Date.now().toString(36)}`
}
