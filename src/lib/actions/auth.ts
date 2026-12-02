'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { createSession, destroySession } from '../auth'
import { db } from '../db'
import { fieldErrors, type FormState } from '../form'
import { getDummyHash, hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from '../password'
import { clientIp, rateLimit } from '../rate-limit'
import { uniqueSlug } from '../unique-slug'

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter your email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') })
  if (!parsed.success) return fieldErrors(parsed.error)
  const { email, password } = parsed.data

  const ip = clientIp(await headers())
  const limit = rateLimit(`login:${ip}:${email}`, 8, 15 * 60_000)
  if (!limit.ok) return { error: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minutes.` }

  const user = await db.user.findUnique({ where: { email } })
  const valid = user
    ? await verifyPassword(password, user.passwordHash)
    : await verifyPassword(password, await getDummyHash()).then(() => false)

  if (!user || !valid) return { error: 'Wrong email or password.' }
  if (!user.isActive) return { error: 'This account has been disabled. Ask an admin to enable it.' }

  await createSession(user.id)
  redirect('/admin')
}

const setupSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name.').max(120),
    email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(191),
    password: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`).max(200),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match.' })

/** Creates the first ADMIN account. Only works while there are no users at all. */
export async function setupFirstAdmin(_prev: FormState, formData: FormData): Promise<FormState> {
  if ((await db.user.count()) > 0) return { error: 'An admin account already exists. Please log in.' }

  const parsed = setupSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  const { name, email, password } = parsed.data

  const slug = await uniqueSlug(name, async (s) => Boolean(await db.user.findUnique({ where: { slug: s } })), 'admin')
  const user = await db.user.create({
    data: { name, email, slug, role: 'ADMIN', passwordHash: await hashPassword(password) },
  })
  await createSession(user.id)
  redirect('/admin?welcome=1')
}

export async function logout() {
  await destroySession()
  redirect('/admin/login')
}
