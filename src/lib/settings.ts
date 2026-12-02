import type { SiteSettings } from '@prisma/client'
import { cache } from 'react'

import { buildSafe, db } from './db'
import { DEFAULT_LIVE_URL, SITE, SOCIAL_LINKS } from './site'

export type Settings = SiteSettings & { logo: { url: string; width: number; height: number } | null }

const DEFAULTS: Settings = {
  id: 1,
  siteName: SITE.name,
  tagline: SITE.tagline,
  logoId: null,
  logo: null,
  aboutText:
    'Oor TV is an independent media outlet from Kalpitiya, Sri Lanka, publishing local news, stories and videos on the web, Facebook, YouTube, Instagram and TikTok.',
  footerText: null,
  facebookUrl: SOCIAL_LINKS.facebook,
  instagramUrl: SOCIAL_LINKS.instagram,
  youtubeUrl: SOCIAL_LINKS.youtube,
  tiktokUrl: SOCIAL_LINKS.tiktok,
  xUrl: null,
  whatsappUrl: null,
  liveUrl: DEFAULT_LIVE_URL,
  breakingEnabled: true,
  breakingHours: 24,
  adsEnabled: false,
  adsenseClient: null,
  adSlotHeader: null,
  adSlotHome: null,
  adSlotSidebar: null,
  adSlotArticle: null,
  adSlotFooter: null,
  contactEmail: null,
  advertisingEmail: null,
  contactPhone: null,
  whatsappNumber: null,
  address: 'Kalpitiya, Puttalam District, Sri Lanka',
  updatedAt: new Date(0),
}

/** Site settings (single row, id = 1), falling back to sensible defaults. Cached per request. */
export const getSettings = cache(async (): Promise<Settings> => {
  const row = await buildSafe(
    () =>
      db.siteSettings.findUnique({
        where: { id: 1 },
        include: { logo: { select: { url: true, width: true, height: true } } },
      }),
    null,
  )
  return row ?? DEFAULTS
})

export const SETTINGS_DEFAULTS = DEFAULTS
