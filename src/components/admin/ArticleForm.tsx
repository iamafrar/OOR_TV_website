'use client'

import { AUTO_LANGUAGE, CONTENT_LANGUAGES } from '@/lib/languages'
import { saveArticle } from '@/lib/actions/articles'
import { AdminForm } from './AdminForm'
import { Checkbox, SelectField, SubmitButton, TextArea, TextField } from './fields'
import { ImageField } from './ImageField'
import { RichTextEditor } from './RichTextEditor'
import { cardClass, hintClass } from './styles'

type Img = { id: number; url: string; alt: string | null } | null

export type ArticleFormData = {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  language: string
  status: 'DRAFT' | 'PUBLISHED'
  publishedAt: string // datetime-local value (Sri Lanka time)
  isScheduled: boolean
  isBreaking: boolean
  isFeatured: boolean
  youtubeUrl: string
  imageCaption: string
  metaTitle: string
  metaDescription: string
  categoryId: number | null
  authorId: number
  tags: string
  featuredImage: Img
  ogImage: Img
  publicUrl: string | null
}

type Props = {
  article?: ArticleFormData
  categories: { id: number; name: string }[]
  /** null when the user may not choose the author (reporters) */
  authors: { id: number; name: string }[] | null
}

export function ArticleForm({ article, categories, authors }: Props) {
  const published = article?.status === 'PUBLISHED'
  const languageOptions = [
    { value: AUTO_LANGUAGE, label: 'Auto-detect from the text' },
    ...CONTENT_LANGUAGES.map((l) => ({ value: l.code, label: l.label })),
  ]

  return (
    <AdminForm action={saveArticle} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {article && <input type="hidden" name="id" value={article.id} />}

      {/* ── Main column ─────────────────────────────── */}
      <div className="min-w-0 space-y-6">
        <div className={cardClass}>
          <TextField
            label="Headline"
            name="title"
            required
            dir="auto"
            defaultValue={article?.title}
            placeholder="Write the headline in any language"
            className="[&_input]:py-3 [&_input]:text-xl [&_input]:font-bold"
          />
          <TextArea
            label="Summary"
            name="excerpt"
            rows={3}
            dir="auto"
            defaultValue={article?.excerpt}
            className="mt-4"
            hint="One or two sentences shown under the headline and on cards. Left empty, it is taken from the story."
          />
        </div>

        <div className={cardClass}>
          <RichTextEditor
            name="content"
            label="Story"
            initialHtml={article?.content}
            hint="Type in any language with your keyboard. Arabic and Urdu paragraphs flow right-to-left automatically."
          />
        </div>

        <details className={cardClass}>
          <summary className="cursor-pointer text-sm font-bold text-slate-800">SEO & social sharing (optional)</summary>
          <div className="mt-4 space-y-4">
            <TextField label="SEO title" name="metaTitle" dir="auto" defaultValue={article?.metaTitle} maxLength={200} hint="Defaults to the headline. Ideal: 50–60 characters." />
            <TextArea label="SEO description" name="metaDescription" dir="auto" rows={2} defaultValue={article?.metaDescription} maxLength={400} hint="Defaults to the summary. Ideal: 120–160 characters." />
            <ImageField name="ogImageId" label="Social share image" initial={article?.ogImage} hint="Shown on Facebook / WhatsApp. Defaults to the main image. Best size 1200 × 630." />
            <TextField label="URL slug" name="slug" defaultValue={article?.slug} hint="Made from the headline automatically. You can type a short English one, e.g. kalpitiya-beach-cleanup." />
          </div>
        </details>
      </div>

      {/* ── Sidebar ─────────────────────────────────── */}
      <div className="space-y-6">
        <div className={`${cardClass} space-y-4`}>
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Publish</h2>
          <p className="text-sm">
            Status:{' '}
            <strong>{!article ? 'New' : article.isScheduled ? 'Scheduled' : published ? 'Published' : 'Draft'}</strong>
            {article?.publicUrl && published && !article.isScheduled && (
              <>
                {' · '}
                <a href={article.publicUrl} target="_blank" rel="noopener" className="font-semibold text-navy-bright underline">
                  View on site ↗
                </a>
              </>
            )}
          </p>
          <TextField
            label="Publish date & time"
            name="publishedAt"
            type="datetime-local"
            defaultValue={article?.publishedAt}
            hint="Sri Lanka time. Leave empty to publish now. A future time schedules the article."
          />
          <div className="flex flex-wrap gap-2">
            {published ? (
              <>
                <SubmitButton name="intent" value="publish" variant="publish" className="flex-1">
                  Update
                </SubmitButton>
                <SubmitButton name="intent" value="draft" variant="secondary">
                  Unpublish
                </SubmitButton>
              </>
            ) : (
              <>
                <SubmitButton name="intent" value="draft" variant="secondary">
                  Save draft
                </SubmitButton>
                <SubmitButton name="intent" value="publish" variant="publish" className="flex-1">
                  Publish
                </SubmitButton>
              </>
            )}
          </div>
        </div>

        <div className={`${cardClass} space-y-4`}>
          <Checkbox name="isBreaking" label="Breaking news" hint="Shows in the red ticker at the top of the site." defaultChecked={article?.isBreaking} />
          <Checkbox name="isFeatured" label="Top story" hint="Eligible for the big story at the top of the homepage." defaultChecked={article?.isFeatured} />
        </div>

        <div className={`${cardClass} space-y-4`}>
          <SelectField
            label="Section"
            name="categoryId"
            defaultValue={article?.categoryId ?? ''}
            options={[{ value: '', label: '— No section —' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
          />
          <SelectField
            label="Language of this article"
            name="language"
            defaultValue={article?.language ?? AUTO_LANGUAGE}
            options={languageOptions}
            hint="Auto-detect works for Tamil, Sinhala, English, Arabic, Hindi and Malayalam."
          />
          {authors && (
            <SelectField
              label="Author"
              name="authorId"
              defaultValue={article?.authorId ?? ''}
              options={[{ value: '', label: '— Me —' }, ...authors.map((a) => ({ value: a.id, label: a.name }))]}
            />
          )}
          <TextField label="Tags" name="tags" dir="auto" defaultValue={article?.tags} hint="Separate with commas, e.g. Kalpitiya, fishing, weather" />
        </div>

        <div className={`${cardClass} space-y-4`}>
          <ImageField name="featuredImageId" label="Main image" initial={article?.featuredImage} />
          <TextField label="Image caption" name="imageCaption" dir="auto" defaultValue={article?.imageCaption} maxLength={300} />
        </div>

        <div className={cardClass}>
          <TextField
            label="YouTube video (optional)"
            name="youtubeUrl"
            type="url"
            defaultValue={article?.youtubeUrl}
            placeholder="https://www.youtube.com/watch?v=…"
          />
          <p className={hintClass}>Shown below the main image. To place a video inside the story, use the ▶ YouTube button in the editor.</p>
        </div>
      </div>
    </AdminForm>
  )
}
