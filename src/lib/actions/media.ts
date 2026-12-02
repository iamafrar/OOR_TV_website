'use server'

import { redirect } from 'next/navigation'

import { requireUser } from '../auth'
import { db } from '../db'
import { revalidateSite } from '../revalidate'
import { deleteFile } from '../storage'

export async function updateMediaAlt(id: number, formData: FormData) {
  await requireUser()
  const alt = String(formData.get('alt') ?? '').trim().slice(0, 300)
  await db.media.update({ where: { id }, data: { alt } }).catch(() => null)
  revalidateSite()
}

/** Deletes the image everywhere: articles that used it simply lose their image. */
export async function deleteMedia(id: number) {
  await requireUser(['ADMIN', 'EDITOR'])
  const media = await db.media.findUnique({ where: { id } })
  if (media) {
    await db.media.delete({ where: { id } })
    await deleteFile(media.key, media.storage)
    revalidateSite()
  }
  redirect('/admin/media?deleted=1')
}
