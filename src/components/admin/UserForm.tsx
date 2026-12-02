'use client'

import { saveUser } from '@/lib/actions/users'
import { AdminForm } from './AdminForm'
import { Checkbox, SelectField, SubmitButton, TextArea, TextField } from './fields'
import { ImageField } from './ImageField'
import { cardClass } from './styles'

export type UserFormData = {
  id: number
  name: string
  email: string
  role: 'ADMIN' | 'EDITOR' | 'REPORTER'
  slug: string
  designation: string
  bio: string
  isActive: boolean
  photo: { id: number; url: string; alt: string | null } | null
}

const ROLE_OPTIONS = [
  { value: 'REPORTER', label: 'Reporter — writes and publishes only their own articles' },
  { value: 'EDITOR', label: 'Editor — manages all articles, videos, sections, pages, messages' },
  { value: 'ADMIN', label: 'Admin — everything, including users and site settings' },
]

export function UserForm({ user }: { user?: UserFormData }) {
  return (
    <AdminForm action={saveUser} className={`${cardClass} grid max-w-4xl gap-6 md:grid-cols-[1fr_200px]`}>
      {user && <input type="hidden" name="id" value={user.id} />}
      <div className="space-y-4">
        <TextField label="Name" name="name" required dir="auto" defaultValue={user?.name} hint="Shown as the author on articles." />
        <TextField label="Email (login)" name="email" type="email" required autoComplete="off" defaultValue={user?.email} />
        <TextField
          label={user ? 'New password' : 'Password'}
          name="password"
          type="password"
          autoComplete="new-password"
          required={!user}
          hint={user ? 'Leave empty to keep the current password.' : 'At least 8 characters. Share it with the person privately.'}
        />
        <SelectField label="Role" name="role" defaultValue={user?.role ?? 'REPORTER'} options={ROLE_OPTIONS} />
        <TextField label="Job title" name="designation" dir="auto" defaultValue={user?.designation} placeholder="e.g. Reporter, Kalpitiya" />
        <TextArea label="Short bio" name="bio" rows={3} dir="auto" defaultValue={user?.bio} hint="Shown on the author page and under their articles." />
        <TextField label="Author page slug" name="slug" defaultValue={user?.slug} hint="/author/<slug>. Made from the name if empty." />
        <Checkbox name="isActive" label="Account active" hint="Disabled accounts cannot log in. Their articles stay online." defaultChecked={user?.isActive ?? true} />
        <SubmitButton>{user ? 'Save user' : 'Create user'}</SubmitButton>
      </div>
      <div>
        <ImageField name="photoId" label="Photo" initial={user?.photo} aspect="square" />
      </div>
    </AdminForm>
  )
}
