'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

import { requireUser } from '../auth'
import { db } from '../db'
import { fromDateTimeLocal } from '../format'
import { checkbox, fieldErrors, formToObject, optId, optText, type FormState } from '../form'
import { AUTO_LANGUAGE, detectLanguage } from '../languages'
import { isEditor } from '../permissions'
import { revalidateSite } from '../revalidate'
import { getYouTubeId } from '../youtube'

const schema = z.object({
  id: optId,
  title: z.string().trim().min(3, 'Enter a title.').max(300),
  youtubeUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => Boolean(getYouTubeId(v)), 'Paste a YouTube link (youtube.com/watch?v=…, youtu.be/… or /shorts/…).'),
  description: optText(3000),
  language: z.string().max(10).default(AUTO_LANGUAGE),
  categoryId: optId,
  thumbnailId: optId,
  publishedAt: optText(30),
  isPublished: checkbox,
})

/** Reporters can add videos; editing existing ones needs editor rights. */
export async function saveVideo(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = schema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  const { id, ...data } = parsed.data
  if (id && !isEditor(user)) return { error: 'Only editors can change existing videos.' }

  const fields = {
    title: data.title,
    youtubeUrl: data.youtubeUrl,
    youtubeId: getYouTubeId(data.youtubeUrl)!,
    description: data.description ?? null,
    language: data.language !== AUTO_LANGUAGE ? data.language : detectLanguage(data.title, data.description),
    categoryId: data.categoryId ?? null,
    thumbnailId: data.thumbnailId ?? null,
    isPublished: data.isPublished,
    publishedAt: fromDateTimeLocal(data.publishedAt) ?? new Date(),
  }

  if (id) await db.video.update({ where: { id }, data: fields })
  else await db.video.create({ data: fields })

  revalidateSite()
  redirect('/admin/videos?saved=1')
}

export async function deleteVideo(id: number) {
  await requireUser(['ADMIN', 'EDITOR'])
  await db.video.delete({ where: { id } }).catch(() => null)
  revalidateSite()
  redirect('/admin/videos?deleted=1')
}
