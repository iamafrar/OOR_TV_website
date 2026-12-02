import { NextResponse, type NextRequest } from 'next/server'

import { db } from '@/lib/db'
import { clientIp, rateLimit } from '@/lib/rate-limit'

/** +1 view for an article (called once per browser session by ViewTracker). */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number.parseInt((await params).id, 10)
  if (!Number.isFinite(id) || id <= 0) return new NextResponse(null, { status: 400 })

  const ip = clientIp(request.headers)
  if (!rateLimit(`view:${ip}:${id}`, 3, 60 * 60_000).ok) return new NextResponse(null, { status: 204 })

  await db.article.updateMany({ where: { id, status: 'PUBLISHED' }, data: { views: { increment: 1 } } })
  return new NextResponse(null, { status: 204 })
}
