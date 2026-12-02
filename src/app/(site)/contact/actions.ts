'use server'

import { headers } from 'next/headers'
import { z } from 'zod'

import { db } from '@/lib/db'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export type ContactState = { ok?: boolean; error?: string; errors?: Record<string, string> }

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(191),
  phone: z.string().trim().max(40).optional(),
  type: z.enum(['general', 'advertising', 'correction']).default('general'),
  subject: z.string().trim().min(3, 'Please add a subject.').max(200),
  message: z.string().trim().min(10, 'Your message is too short.').max(5000),
})

/** Saves a contact form message to the database (read it in Admin → Messages). */
export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real visitors never fill the hidden "website" field
  if (formData.get('website')) return { ok: true }

  const ip = clientIp(await headers())
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60_000)
  if (!limit.ok) return { error: 'Too many messages. Please try again in a few minutes.' }

  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message
    return { errors }
  }

  await db.contactMessage.create({ data: { ...parsed.data, phone: parsed.data.phone || null, ip } })
  return { ok: true }
}
