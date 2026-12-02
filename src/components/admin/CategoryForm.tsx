'use client'

import Link from 'next/link'

import { saveCategory } from '@/lib/actions/categories'
import { AdminForm } from './AdminForm'
import { Checkbox, SubmitButton, TextArea, TextField } from './fields'
import { btn } from './styles'

type Category = {
  id: number
  name: string
  slug: string
  description: string | null
  color: string
  sortOrder: number
  showInNav: boolean
  showOnHome: boolean
}

export function CategoryForm({ category }: { category?: Category }) {
  return (
    <AdminForm action={saveCategory} className="space-y-4">
      {category && <input type="hidden" name="id" value={category.id} />}
      <TextField label="Name" name="name" required dir="auto" defaultValue={category?.name} hint="Shown in the menu, e.g. Local, Sri Lanka, Sports" />
      <TextField label="URL slug" name="slug" defaultValue={category?.slug} hint="e.g. sports → /category/sports. Made from the name if empty." />
      <TextArea label="Description" name="description" rows={2} dir="auto" defaultValue={category?.description ?? ''} hint="Optional — shown on the section page and used for Google." />
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Colour" name="color" type="color" defaultValue={category?.color ?? '#12308A'} className="[&_input]:h-11 [&_input]:p-1" hint="Choose a dark colour." />
        <TextField label="Order" name="sortOrder" type="number" min={0} max={9999} defaultValue={category?.sortOrder ?? 100} hint="Lower = first" />
      </div>
      <Checkbox name="showInNav" label="Show in the top menu" defaultChecked={category?.showInNav ?? true} />
      <Checkbox name="showOnHome" label="Show a block on the homepage" defaultChecked={category?.showOnHome ?? true} />
      <div className="flex gap-2 pt-2">
        <SubmitButton>{category ? 'Save changes' : 'Add section'}</SubmitButton>
        {category && (
          <Link href="/admin/categories" className={btn.ghost}>
            Cancel
          </Link>
        )}
      </div>
    </AdminForm>
  )
}
