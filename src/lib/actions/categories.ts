'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

import { requireUser } from '../auth'
import { db } from '../db'
import { checkbox, fieldErrors, formToObject, optId, optText, type FormState } from '../form'
import { revalidateSite } from '../revalidate'
import { uniqueSlug } from '../unique-slug'

const schema = z.object({
  id: optId,
  name: z.string().trim().min(2, 'Enter a name.').max(100),
  slug: optText(120),
  description: optText(1000),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a colour.'),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(100),
  showInNav: checkbox,
  showOnHome: checkbox,
})

export async function saveCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser(['ADMIN', 'EDITOR'])
  const parsed = schema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  const { id, ...data } = parsed.data

  const slug = await uniqueSlug(
    data.slug || data.name,
    async (s) => Boolean(await db.category.findFirst({ where: { slug: s, NOT: { id: id ?? 0 } }, select: { id: true } })),
    'section',
  )
  const fields = { ...data, slug, description: data.description ?? null }

  if (id) await db.category.update({ where: { id }, data: fields })
  else await db.category.create({ data: fields })

  revalidateSite()
  redirect(`/admin/categories?saved=1`)
}

export async function deleteCategory(id: number) {
  await requireUser(['ADMIN', 'EDITOR'])
  // articles in this section keep existing, just without a section
  await db.category.delete({ where: { id } }).catch(() => null)
  revalidateSite()
  redirect('/admin/categories?deleted=1')
}
