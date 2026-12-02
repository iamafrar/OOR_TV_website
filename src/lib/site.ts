/**
 * Static brand constants. Everything editable at runtime lives in Site Settings
 * (/admin/settings); these are the defaults / fallbacks.
 */
export const SITE = {
  name: 'Oor TV',
  nameLocal: 'ஊர் TV',
  legalName: 'Oor TV Media',
  tagline: 'News from Kalpitiya and beyond',
  location: 'Kalpitiya, Sri Lanka',
  logo: '/logo.png',
  url: (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, ''),
  timeZone: 'Asia/Colombo',
} as const

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1FTWxcXnVW/',
  instagram: 'https://www.instagram.com/oortv_kalpitiya',
  youtube: 'https://www.youtube.com/@oortvmedia',
  tiktok: 'https://www.tiktok.com/@oortvmedia',
} as const

export const DEFAULT_LIVE_URL = 'https://www.youtube.com/@oortvmedia/live'

export const BRAND_COLORS = {
  navy: '#0B1F4D',
  blue: '#12308A',
  gold: '#D4A017',
  goldLight: '#F2C94C',
  red: '#D7261E',
  white: '#FFFFFF',
  ink: '#111111',
  grey: '#F4F5F7',
} as const

export const absoluteUrl = (path = '/') => `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`
