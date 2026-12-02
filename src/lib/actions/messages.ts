'use server'

import type { MessageStatus } from '@prisma/client'
import { revalidatePath } from 'next/cache'

import { requireUser } from '../auth'
import { db } from '../db'

const STATUSES: MessageStatus[] = ['NEW', 'READ', 'REPLIED', 'SPAM']

export async function setMessageStatus(id: number, status: MessageStatus) {
  await requireUser(['ADMIN', 'EDITOR'])
  if (!STATUSES.includes(status)) return
  await db.contactMessage.update({ where: { id }, data: { status } }).catch(() => null)
  revalidatePath('/admin', 'layout')
}

export async function deleteMessage(id: number) {
  await requireUser(['ADMIN', 'EDITOR'])
  await db.contactMessage.delete({ where: { id } }).catch(() => null)
  revalidatePath('/admin', 'layout')
}
