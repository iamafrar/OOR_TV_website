import { NextResponse } from 'next/server'

import { adminApiUser } from '@/lib/admin-api'
import { db } from '@/lib/db'

/** Media library listing for the image picker: GET /api/admin/media?page=1&q=beach */
export async function GET(request: Request) {
  const user = await adminApiUser(request)
  if (user instanceof NextResponse) return user

  const params = new URL(request.url).searchParams
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1)
  const q = (params.get('q') ?? '').trim().slice(0, 100)
  const perPage = 24
  const where = q ? { OR: [{ alt: { contains: q } }, { filename: { contains: q } }] } : {}

  const [items, total] = await Promise.all([
    db.media.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      select: { id: true, url: true, width: true, height: true, alt: true, filename: true },
    }),
    db.media.count({ where }),
  ])

  return NextResponse.json({ items, page, pages: Math.ceil(total / perPage) })
}
