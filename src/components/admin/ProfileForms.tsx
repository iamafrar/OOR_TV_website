'use client'

import { changePassword, saveProfile } from '@/lib/actions/users'
import { AdminForm } from './AdminForm'
import { SubmitButton, TextArea, TextField } from './fields'
import { ImageField } from './ImageField'
import { cardClass } from './styles'

type Profile = {
  name: string
  email: string
  designation: string
  bio: string
  photo: { id: number; url: string; alt: string | null } | null
}

export function ProfileForm({ profile }: { profile: Profile }) {
  return (
    <AdminForm action={saveProfile} className={`${cardClass} grid gap-6 md:grid-cols-[1fr_200px]`}>
      <div className="space-y-4">
        <h2 className="font-bold">Your details</h2>
        <TextField label="Email (login)" name="email_display" defaultValue={profile.email} disabled hint="Ask an admin to change your email." />
        <TextField label="Name" name="name" required dir="auto" defaultValue={profile.name} />
        <TextField label="Job title" name="designation" dir="auto" defaultValue={profile.designation} />
        <TextArea label="Short bio" name="bio" rows={3} dir="auto" defaultValue={profile.bio} />
        <SubmitButton>Save profile</SubmitButton>
      </div>
      <ImageField name="photoId" label="Photo" initial={profile.photo} aspect="square" />
    </AdminForm>
  )
}

export function PasswordForm() {
  return (
    <AdminForm action={changePassword} resetOnSuccess className={`${cardClass} max-w-md space-y-4`}>
      <h2 className="font-bold">Change password</h2>
      <TextField label="Current password" name="current" type="password" autoComplete="current-password" required />
      <TextField label="New password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters." />
      <TextField label="Repeat new password" name="confirm" type="password" autoComplete="new-password" required />
      <SubmitButton>Change password</SubmitButton>
    </AdminForm>
  )
}
