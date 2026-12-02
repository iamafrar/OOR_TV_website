'use client'

import { savePage } from '@/lib/actions/pages'
import { AUTO_LANGUAGE, CONTENT_LANGUAGES } from '@/lib/languages'
import { AdminForm } from './AdminForm'
import { Checkbox, SelectField, SubmitButton, TextArea, TextField } from './fields'
import { RichTextEditor } from './RichTextEditor'
import { cardClass } from './styles'

export type PageFormData = {
  id: number
  title: string
  slug: string
  content: string
  language: string
  metaDescription: string
  sortOrder: number
  isPublished: boolean
  showInFooter: boolean
}

export function PageForm({ page }: { page?: PageFormData }) {
  return (
    <AdminForm action={savePage} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {page && <input type="hidden" name="id" value={page.id} />}
      <div className="min-w-0 space-y-6">
        <div className={cardClass}>
          <TextField label="Title" name="title" required dir="auto" defaultValue={page?.title} className="[&_input]:text-lg [&_input]:font-bold" />
        </div>
        <div className={cardClass}>
          <RichTextEditor name="content" label="Content" initialHtml={page?.content} placeholder="Write the page…" />
        </div>
      </div>
      <div className="space-y-6">
        <div className={`${cardClass} space-y-4`}>
          <TextField label="URL slug" name="slug" defaultValue={page?.slug} hint="e.g. about → /about. Made from the title if empty." />
          <Checkbox name="isPublished" label="Published" defaultChecked={page?.isPublished ?? true} />
          <Checkbox name="showInFooter" label="Link in the footer & menu" defaultChecked={page?.showInFooter ?? true} />
          <TextField label="Order" name="sortOrder" type="number" min={0} max={9999} defaultValue={page?.sortOrder ?? 100} />
          <SelectField
            label="Language"
            name="language"
            defaultValue={page?.language ?? AUTO_LANGUAGE}
            options={[{ value: AUTO_LANGUAGE, label: 'Auto-detect' }, ...CONTENT_LANGUAGES.map((l) => ({ value: l.code, label: l.label }))]}
          />
          <TextArea label="SEO description" name="metaDescription" rows={3} dir="auto" defaultValue={page?.metaDescription} maxLength={400} />
          <SubmitButton className="w-full">{page ? 'Save page' : 'Create page'}</SubmitButton>
        </div>
      </div>
    </AdminForm>
  )
}
