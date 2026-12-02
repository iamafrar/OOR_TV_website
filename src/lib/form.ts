import { z } from 'zod'

/** Result returned by every admin server action. */
export type FormState = {
  ok?: boolean
  message?: string
  error?: string
  errors?: Record<string, string>
}

/** First error message per field from a failed zod parse. */
export function fieldErrors(error: z.ZodError): FormState {
  const errors: Record<string, string> = {}
  for (const issue of error.issues) errors[String(issue.path[0] ?? 'form')] ??= issue.message
  return { errors, error: 'Please fix the highlighted fields.' }
}

const emptyToUndefined = (v: unknown) => (v === '' || v === null ? undefined : v)

/** Optional trimmed text: "" → undefined */
export const optText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.trim() || undefined : undefined),
    z.string().max(max, `Must be ${max} characters or fewer.`).optional(),
  )

/** Optional positive integer id from a <select>/<input type=hidden>: "" → undefined */
export const optId = z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional())

/** Checkbox: present ("on") → true, absent → false */
export const checkbox = z.preprocess((v) => v === 'on' || v === 'true' || v === true, z.boolean())

/** Optional URL (http/https) */
export const optUrl = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim() || undefined : undefined),
  z
    .string()
    .max(300)
    .url('Please enter a full link starting with https://')
    .refine((v) => /^https?:\/\//i.test(v), 'Links must start with http:// or https://')
    .optional(),
)

export const formToObject = (formData: FormData) => {
  const obj: Record<string, FormDataEntryValue> = {}
  for (const [key, value] of formData.entries()) if (!key.startsWith('$ACTION')) obj[key] = value
  return obj
}
