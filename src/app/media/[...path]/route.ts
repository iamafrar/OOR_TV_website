import { readFile, stat } from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'

import { resolveLocalPath } from '@/lib/storage'

const TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
}

/** Serves uploaded images from UPLOAD_DIR (local storage). File names are unique, so cache forever. */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const segments = (await params).path
  const filePath = resolveLocalPath(segments)
  const type = filePath ? TYPES[path.extname(filePath).toLowerCase()] : undefined
  if (!filePath || !type) return new NextResponse('Not found', { status: 404 })

  try {
    const info = await stat(filePath)
    if (!info.isFile()) throw new Error('not a file')
    const data = await readFile(filePath)
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Content-Length': String(info.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Last-Modified': info.mtime.toUTCString(),
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
