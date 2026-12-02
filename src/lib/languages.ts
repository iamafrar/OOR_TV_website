/**
 * Languages that articles/videos can be written in.
 *
 * The website interface is English, but every article keeps the language its writer typed
 * it in. The language is detected automatically from the text when "Auto-detect" is chosen,
 * and is used to set `lang` / `dir` on the headline and body (correct fonts, screen-reader
 * pronunciation, right-to-left layout for Arabic & Urdu, and SEO).
 *
 * To support another language, add it here (and a script range below if it has its own script).
 */
export type ContentLanguage = {
  code: string
  label: string
  dir: 'ltr' | 'rtl'
}

export const CONTENT_LANGUAGES: ContentLanguage[] = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ta', label: 'Tamil — தமிழ்', dir: 'ltr' },
  { code: 'si', label: 'Sinhala — සිංහල', dir: 'ltr' },
  { code: 'ar', label: 'Arabic — العربية', dir: 'rtl' },
  { code: 'ur', label: 'Urdu — اردو', dir: 'rtl' },
  { code: 'hi', label: 'Hindi — हिन्दी', dir: 'ltr' },
  { code: 'ml', label: 'Malayalam — മലയാളം', dir: 'ltr' },
]

export const AUTO_LANGUAGE = 'auto'

const BY_CODE = new Map(CONTENT_LANGUAGES.map((l) => [l.code, l]))

export function getLanguage(code: string | null | undefined): ContentLanguage {
  return BY_CODE.get(code ?? '') ?? BY_CODE.get('en')!
}

/* Unicode script ranges → language code */
const SCRIPTS: { code: string; re: RegExp }[] = [
  { code: 'ta', re: /[஀-௿]/g },
  { code: 'si', re: /[඀-෿]/g },
  { code: 'ml', re: /[ഀ-ൿ]/g },
  { code: 'hi', re: /[ऀ-ॿ]/g },
  { code: 'ar', re: /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g },
  { code: 'en', re: /[A-Za-z]/g },
]

/**
 * Detect the language of a piece of text from the script that is used most.
 * (Arabic-script text is reported as Arabic; editors can switch it to Urdu manually.)
 */
export function detectLanguage(...texts: (string | null | undefined)[]): string {
  const text = texts.filter(Boolean).join(' ')
  if (!text) return 'en'
  let best = 'en'
  let bestCount = 0
  for (const { code, re } of SCRIPTS) {
    const count = text.match(re)?.length ?? 0
    // Latin letters appear in almost any text (names, "TV", "YouTube"…), so weight them down
    const weighted = code === 'en' ? count * 0.5 : count
    if (weighted > bestCount) {
      best = code
      bestCount = weighted
    }
  }
  return best
}

/** Resolve a stored value (which may be "auto") to a concrete language. */
export function resolveLanguage(code: string | null | undefined, ...texts: (string | null | undefined)[]): ContentLanguage {
  if (code && code !== AUTO_LANGUAGE && BY_CODE.has(code)) return getLanguage(code)
  return getLanguage(detectLanguage(...texts))
}

/** Spread onto any element that shows user-written content: <h2 {...langAttrs(lang)}> */
export function langAttrs(lang: ContentLanguage | string | null | undefined): { lang: string; dir: 'ltr' | 'rtl' } {
  const l = typeof lang === 'string' || !lang ? getLanguage(lang as string) : lang
  return { lang: l.code, dir: l.dir }
}
