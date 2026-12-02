/**
 * Where uploaded images are stored.
 *  - Local disk (default): files go to UPLOAD_DIR and are served by /media/[...path]
 *  - S3-compatible storage: set S3_BUCKET (+ credentials) and S3_PUBLIC_URL
 *
 * Not marked server-only because the seed script uses it too.
 */
import { randomBytes } from 'crypto'
import { mkdir, unlink, writeFile } from 'fs/promises'
import path from 'path'

import { slugify } from './slugify'

export const uploadRoot = () => path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads')

export const usingS3 = () => Boolean(process.env.S3_BUCKET)

async function s3Client() {
  const { S3Client } = await import('@aws-sdk/client-s3')
  return new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  })
}

/** "2026/12/k3j9x2-kalpitiya-beach.webp" — unique, readable, grouped by month. */
export function makeKey(originalName: string, ext: string): string {
  const now = new Date()
  const base = slugify(originalName.replace(/\.[^.]+$/, ''), 40).replace(/[^a-z0-9-]/g, '') || 'image'
  const id = randomBytes(5).toString('hex')
  return `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${id}-${base}.${ext}`
}

export async function saveFile(key: string, data: Buffer, contentType: string): Promise<{ url: string; storage: 'local' | 's3' }> {
  if (usingS3()) {
    const { PutObjectCommand } = await import('@aws-sdk/client-s3')
    const client = await s3Client()
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: `media/${key}`,
        Body: data,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    )
    const base = (process.env.S3_PUBLIC_URL || '').replace(/\/$/, '')
    return { url: `${base}/media/${key}`, storage: 's3' }
  }

  const filePath = path.join(uploadRoot(), key)
  await mkdir(path.dirname(filePath), { recursive: true })
  await writeFile(filePath, data)
  return { url: `/media/${key}`, storage: 'local' }
}

export async function deleteFile(key: string, storage: string): Promise<void> {
  try {
    if (storage === 's3') {
      const { DeleteObjectCommand } = await import('@aws-sdk/client-s3')
      const client = await s3Client()
      await client.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: `media/${key}` }))
      return
    }
    await unlink(path.join(uploadRoot(), key))
  } catch {
    // already gone — nothing to do
  }
}

/** Resolve a /media/... request path to a file inside UPLOAD_DIR (blocks ../ traversal). */
export function resolveLocalPath(segments: string[]): string | null {
  const root = uploadRoot()
  const filePath = path.resolve(root, ...segments)
  return filePath.startsWith(root + path.sep) ? filePath : null
}
