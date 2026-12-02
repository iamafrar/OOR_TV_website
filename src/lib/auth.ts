import 'server-only'

import { createHash, randomBytes } from 'crypto'
import type { Role } from '@prisma/client'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

import { db } from './db'

export const SESSION_COOKIE = 'oortv_session'
const SESSION_DAYS = 30

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export type CurrentUser = {
  id: number
  name: string
  email: string
  role: Role
  slug: string
  photoUrl: string | null
}

/** Create a session for the user and set the httpOnly cookie. */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000)
  await db.session.create({ data: { id: hashToken(token), userId, expiresAt } })

  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })

  // housekeeping: remove expired sessions now and then
  if (Math.random() < 0.05) {
    await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } })
  }
}

export async function destroySession() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) await db.session.deleteMany({ where: { id: hashToken(token) } })
  store.delete(SESSION_COOKIE)
}

/** The logged-in user, or null. Cached for the duration of one request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null

  const session = await db.session.findUnique({
    where: { id: hashToken(token) },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          slug: true,
          isActive: true,
          photo: { select: { url: true } },
        },
      },
    },
  })
  if (!session || session.expiresAt < new Date() || !session.user.isActive) return null

  const { user } = session
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    slug: user.slug,
    photoUrl: user.photo?.url ?? null,
  }
})

/**
 * Use at the top of every admin page and server action.
 * Redirects to the login page when not logged in, and to the dashboard when the role is not allowed.
 */
export async function requireUser(roles?: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')
  if (roles && !roles.includes(user.role)) redirect('/admin?denied=1')
  return user
}
