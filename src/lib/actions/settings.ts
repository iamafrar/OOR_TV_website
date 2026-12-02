'use server'

import { z } from 'zod'

import { requireUser } from '../auth'
import { db } from '../db'
import { checkbox, fieldErrors, formToObject, optId, optText, optUrl, type FormState } from '../form'
import { revalidateSite } from '../revalidate'

const optEmail = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim() || undefined : undefined),
  z.string().email('Enter a valid email address.').max(191).optional(),
)
// ADS-OFF: const optSlotId = z.preprocess(
// ADS-OFF:   (v) => (typeof v === 'string' ? v.trim() || undefined : undefined),
// ADS-OFF:   z.string().regex(/^\d{5,20}$/, 'Ad slot IDs are numbers only.').optional(),
// ADS-OFF: )

const schema = z.object({
  siteName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(200),
  logoId: optId,
  aboutText: optText(2000),
  footerText: optText(300),
  facebookUrl: optUrl,
  instagramUrl: optUrl,
  youtubeUrl: optUrl,
  tiktokUrl: optUrl,
  xUrl: optUrl,
  whatsappUrl: optUrl,
  liveUrl: optUrl,
  breakingEnabled: checkbox,
  breakingHours: z.coerce.number().int().min(1).max(720),
  // ADS-OFF: adsEnabled: checkbox,
  // ADS-OFF: adsenseClient: z.preprocess(
  // ADS-OFF: (v) => (typeof v === 'string' ? v.trim() || undefined : undefined),
  // ADS-OFF: z.string().regex(/^ca-pub-\d{10,20}$/, 'Format: ca-pub-1234567890123456').optional(),
  // ADS-OFF: ),
  // ADS-OFF: adSlotHeader: optSlotId,
  // ADS-OFF: adSlotHome: optSlotId,
  // ADS-OFF: adSlotSidebar: optSlotId,
  // ADS-OFF: adSlotArticle: optSlotId,
  // ADS-OFF: adSlotFooter: optSlotId,
  contactEmail: optEmail,
  advertisingEmail: optEmail,
  contactPhone: optText(40),
  whatsappNumber: optText(40),
  address: optText(1000),
})

/** Site Settings — admins only. Empty fields are saved as "not set". */
export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser(['ADMIN'])
  const parsed = schema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)

  const data = Object.fromEntries(
    Object.entries(parsed.data).map(([k, v]) => [k, v === undefined ? null : v]),
  ) as Record<string, unknown>

  await db.siteSettings.upsert({
    where: { id: 1 },
    create: { id: 1, ...(data as object) },
    update: data,
  })
  revalidateSite()
  return { ok: true, message: 'Settings saved. The website is updated.' }
}
