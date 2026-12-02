import { NextResponse } from 'next/server'

import { adminApiUser } from '@/lib/admin-api'
import { storeImage, UploadError } from '@/lib/media'

/** Image upload from the admin panel (featured images, editor images, logo, photos). */
export async function POST(request: Request) {
  const user = await adminApiUser(request)
  if (user instanceof NextResponse) return user

  const form = await request.formData()
  const file = form.get('file')
  const alt = String(form.get('alt') ?? '')
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Please choose an image file.' }, { status: 400 })
  }

  try {
    const media = await storeImage({
      data: Buffer.from(await file.arrayBuffer()),
      filename: file.name || 'image',
      mimeType: file.type,
      alt,
      uploadedById: user.id,
    })
    return NextResponse.json({
      id: media.id,
      url: media.url,
      width: media.width,
      height: media.height,
      alt: media.alt,
    })
  } catch (error) {
    const message = error instanceof UploadError ? error.message : 'Upload failed. Please try again.'
    if (!(error instanceof UploadError)) console.error('[upload]', error)
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
