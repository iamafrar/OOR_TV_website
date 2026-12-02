'use client'

import { saveVideo } from '@/lib/actions/videos'
import { AUTO_LANGUAGE, CONTENT_LANGUAGES } from '@/lib/languages'
import { AdminForm } from './AdminForm'
import { Checkbox, SelectField, SubmitButton, TextArea, TextField } from './fields'
import { ImageField } from './ImageField'
import { cardClass } from './styles'

export type VideoFormData = {
  id: number
  title: string
  youtubeUrl: string
  description: string
  language: string
  categoryId: number | null
  thumbnail: { id: number; url: string; alt: string | null } | null
  publishedAt: string
  isPublished: boolean
}

export function VideoForm({ video, categories }: { video?: VideoFormData; categories: { id: number; name: string }[] }) {
  return (
    <AdminForm action={saveVideo} className={`${cardClass} max-w-3xl space-y-5`}>
      {video && <input type="hidden" name="id" value={video.id} />}
      <TextField label="YouTube link" name="youtubeUrl" type="url" required defaultValue={video?.youtubeUrl} placeholder="https://www.youtube.com/watch?v=… or https://youtube.com/shorts/…" />
      <TextField label="Title" name="title" required dir="auto" defaultValue={video?.title} />
      <TextArea label="Description" name="description" rows={3} dir="auto" defaultValue={video?.description} />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField
          label="Section"
          name="categoryId"
          defaultValue={video?.categoryId ?? ''}
          options={[{ value: '', label: '— None —' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <SelectField
          label="Language"
          name="language"
          defaultValue={video?.language ?? AUTO_LANGUAGE}
          options={[{ value: AUTO_LANGUAGE, label: 'Auto-detect' }, ...CONTENT_LANGUAGES.map((l) => ({ value: l.code, label: l.label }))]}
        />
        <TextField label="Date" name="publishedAt" type="datetime-local" defaultValue={video?.publishedAt} hint="Empty = now" />
      </div>
      <ImageField name="thumbnailId" label="Custom thumbnail (optional)" initial={video?.thumbnail} hint="Leave empty to use the YouTube thumbnail automatically." />
      <Checkbox name="isPublished" label="Show on the website" defaultChecked={video?.isPublished ?? true} />
      <SubmitButton>{video ? 'Save video' : 'Add video'}</SubmitButton>
    </AdminForm>
  )
}
