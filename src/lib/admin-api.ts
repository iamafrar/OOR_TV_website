import 'server-only'

import { NextResponse } from 'next/server'

import { getCurrentUser, type CurrentUser } from './auth'

/**
 * Guard for /api/admin/* route handlers: must be logged in, and state-changing requests must
 * come from this site (Origin check against CSRF). Returns the user or an error response.
 */
export async function adminApiUser(request: Request): Promise<CurrentUser | NextResponse> {
  if (request.method !== 'GET') {
    const origin = request.headers.get('origin')
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
    if (!origin || !host || new URL(origin).host !== host) {
      return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
    }
  }
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 })
  return user
}
