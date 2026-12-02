import { NextResponse } from 'next/server'

import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

/** Health check for Docker / uptime monitors: GET /api/health (add ?db=1 to also ping MySQL). */
export async function GET(request: Request) {
  const checkDb = new URL(request.url).searchParams.get('db') === '1'
  if (checkDb) {
    try {
      await db.$queryRaw`SELECT 1`
    } catch {
      return NextResponse.json({ status: 'error', db: 'unreachable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
  }
  return NextResponse.json(
    { status: 'ok', db: checkDb ? 'ok' : undefined, time: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
