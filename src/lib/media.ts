/**
 * Image upload pipeline: validate → auto-rotate, resize, convert to WebP (sharp) → store → DB row.
 * Not marked server-only because the seed script uses it too.
 */
import sharp from 'sharp'

import { db } from './db'
import { makeKey, saveFile } from './storage'

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
const MAX_DIMENSION = 2000

export class UploadError extends Error {}

export async function storeImage(opts: {
  data: Buffer
  filename: string
  mimeType: string
  alt?: string
  uploadedById?: number | null
}) {
  const { data, filename, mimeType, alt = '', uploadedById = null } = opts
  if (!ACCEPTED_TYPES.includes(mimeType)) throw new UploadError('Only JPG, PNG, WebP, AVIF or GIF images can be uploaded.')
  if (data.length > MAX_UPLOAD_BYTES) throw new UploadError('Image is too large (max 10 MB).')

  let output: Buffer
  let width: number
  let height: number
  try {
    const result = await sharp(data, { animated: mimeType === 'image/gif' })
      .rotate() // respect phone camera orientation
      .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true })
    output = result.data
    width = result.info.width
    height = result.info.pageHeight ?? result.info.height
  } catch {
    throw new UploadError('This file could not be read as an image.')
  }

  const key = makeKey(filename, 'webp')
  const { url, storage } = await saveFile(key, output, 'image/webp')

  return db.media.create({
    data: {
      key,
      url,
      storage,
      filename: filename.slice(0, 255),
      mimeType: 'image/webp',
      size: output.length,
      width,
      height,
      alt: alt.slice(0, 300),
      uploadedById,
    },
  })
}
