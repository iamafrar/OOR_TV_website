/** Browser helper: upload an image to /api/admin/upload. */
export type UploadedImage = { id: number; url: string; width: number; height: number; alt: string }

export async function uploadImage(file: File, alt = ''): Promise<UploadedImage> {
  const body = new FormData()
  body.append('file', file)
  body.append('alt', alt)
  const res = await fetch('/api/admin/upload', { method: 'POST', body })
  const json = await res.json().catch(() => ({ error: 'Upload failed.' }))
  if (!res.ok) throw new Error(json.error || 'Upload failed.')
  return json as UploadedImage
}
