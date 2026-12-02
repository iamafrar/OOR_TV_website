'use client'

import { AdminForm } from '@/components/admin/AdminForm'
import { SubmitButton, TextField } from '@/components/admin/fields'
import { login, setupFirstAdmin } from '@/lib/actions/auth'

export function LoginForm() {
  return (
    <AdminForm action={login} className="space-y-4">
      <TextField label="Email" name="email" type="email" autoComplete="username" required autoFocus />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
      <SubmitButton className="w-full py-2.5">Log in</SubmitButton>
    </AdminForm>
  )
}

export function SetupForm() {
  return (
    <AdminForm action={setupFirstAdmin} className="space-y-4">
      <TextField label="Your name" name="name" autoComplete="name" required autoFocus />
      <TextField label="Email" name="email" type="email" autoComplete="username" required />
      <TextField label="Password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters." />
      <TextField label="Repeat password" name="confirm" type="password" autoComplete="new-password" required />
      <SubmitButton className="w-full py-2.5">Create admin account</SubmitButton>
    </AdminForm>
  )
}
