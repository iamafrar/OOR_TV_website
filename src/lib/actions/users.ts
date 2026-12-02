'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

import { requireUser } from '../auth'
import { db } from '../db'
import { checkbox, fieldErrors, formToObject, optId, optText, type FormState } from '../form'
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from '../password'
import { revalidateSite } from '../revalidate'
import { uniqueSlug } from '../unique-slug'

const userSchema = z.object({
  id: optId,
  name: z.string().trim().min(2, 'Enter a name.').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(191),
  role: z.enum(['ADMIN', 'EDITOR', 'REPORTER']),
  password: optText(200).refine((v) => !v || v.length >= MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`),
  slug: optText(191),
  designation: optText(120),
  bio: optText(2000),
  photoId: optId,
  isActive: checkbox,
})

/** Admins create and edit accounts (incl. role and password reset). */
export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireUser(['ADMIN'])
  const parsed = userSchema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  const { id, password, ...data } = parsed.data

  if (!id && !password) return { errors: { password: 'Set a password for the new account.' } }

  const emailTaken = await db.user.findFirst({ where: { email: data.email, NOT: { id: id ?? 0 } }, select: { id: true } })
  if (emailTaken) return { errors: { email: 'Another account already uses this email.' } }

  if (id === me.id && (data.role !== 'ADMIN' || !data.isActive)) {
    return { error: 'You cannot remove your own admin rights or disable your own account.' }
  }
  if (id && (data.role !== 'ADMIN' || !data.isActive)) {
    const otherAdmins = await db.user.count({ where: { role: 'ADMIN', isActive: true, NOT: { id } } })
    if (otherAdmins === 0) return { error: 'There must be at least one active admin.' }
  }

  const slug = await uniqueSlug(
    data.slug || data.name,
    async (s) => Boolean(await db.user.findFirst({ where: { slug: s, NOT: { id: id ?? 0 } }, select: { id: true } })),
    'author',
  )
  const fields = {
    name: data.name,
    email: data.email,
    role: data.role,
    slug,
    designation: data.designation ?? null,
    bio: data.bio ?? null,
    photoId: data.photoId ?? null,
    isActive: data.isActive,
    ...(password ? { passwordHash: await hashPassword(password) } : {}),
  }

  if (id) {
    await db.user.update({ where: { id }, data: fields })
    // a disabled user or a reset password logs them out everywhere
    if (!data.isActive || password) await db.session.deleteMany({ where: { userId: id } })
  } else {
    await db.user.create({ data: { ...fields, passwordHash: await hashPassword(password!) } })
  }

  revalidateSite()
  redirect('/admin/users?saved=1')
}

/** Users with articles cannot be deleted (articles need an author) — disable them instead. */
export async function deleteUser(id: number) {
  const me = await requireUser(['ADMIN'])
  if (id === me.id) redirect('/admin/users?error=self')
  const count = await db.article.count({ where: { authorId: id } })
  if (count > 0) redirect('/admin/users?error=has-articles')
  await db.user.delete({ where: { id } }).catch(() => null)
  redirect('/admin/users?deleted=1')
}

/* ── My profile (any logged-in user) ───────────────────────── */

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(120),
  designation: optText(120),
  bio: optText(2000),
  photoId: optId,
})

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireUser()
  const parsed = profileSchema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)
  await db.user.update({
    where: { id: me.id },
    data: {
      name: parsed.data.name,
      designation: parsed.data.designation ?? null,
      bio: parsed.data.bio ?? null,
      photoId: parsed.data.photoId ?? null,
    },
  })
  revalidateSite()
  return { ok: true, message: 'Profile saved.' }
}

const passwordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password.'),
    password: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`).max(200),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match.' })

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireUser()
  const parsed = passwordSchema.safeParse(formToObject(formData))
  if (!parsed.success) return fieldErrors(parsed.error)

  const user = await db.user.findUniqueOrThrow({ where: { id: me.id }, select: { passwordHash: true } })
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { errors: { current: 'Your current password is not correct.' } }
  }
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(parsed.data.password) } })
  return { ok: true, message: 'Password changed.' }
}
