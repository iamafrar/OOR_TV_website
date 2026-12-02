'use client'

import { useRef, useState } from 'react'

import { uploadImage, type UploadedImage } from '@/lib/upload-client'
import { FieldError } from './fields'
import { MediaLibrary } from './MediaLibrary'
import { btn, hintClass, labelClass } from './styles'

type Props = {
  name: string
  label: string
  hint?: string
  initial?: { id: number; url: string; alt?: string | null } | null
  /** shape of the preview box */
  aspect?: 'video' | 'square'
}

/** Pick an image: upload a new one or choose from the media library. Stores the media id. */
export function ImageField({ name, label, hint, initial = null, aspect = 'video' }: Props) {
  const [image, setImage] = useState<Pick<UploadedImage, 'id' | 'url'> & { alt?: string | null } | null>(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [libraryOpen, setLibraryOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function onFile(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const alt = window.prompt('Describe the image in a few words (for blind readers and Google):', '') ?? ''
      setImage(await uploadImage(file, alt))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <input type="hidden" name={name} value={image?.id ?? ''} />

      <div
        className={`mt-1 flex items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-slate-300 bg-slate-50 ${
          aspect === 'square' ? 'aspect-square w-40' : 'aspect-video w-full'
        }`}
      >
        {image ? (
          <img src={image.url} alt={image.alt ?? ''} className="size-full object-cover" />
        ) : (
          <span className="px-4 text-center text-sm text-slate-500">{busy ? 'Uploading…' : 'No image selected'}</span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="sr-only"
          id={`${name}-file`}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <label htmlFor={`${name}-file`} className={`${btn.secondary} cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
          {busy ? 'Uploading…' : 'Upload image'}
        </label>
        <button type="button" onClick={() => setLibraryOpen(true)} className={btn.secondary}>
          Choose from library
        </button>
        {image && (
          <button type="button" onClick={() => setImage(null)} className={btn.ghost}>
            Remove
          </button>
        )}
      </div>
      {hint && <p className={hintClass}>{hint}</p>}
      {error && <p className="mt-1 text-sm font-medium text-breaking">{error}</p>}
      <FieldError name={name} />

      <MediaLibrary open={libraryOpen} onClose={() => setLibraryOpen(false)} onSelect={(item) => setImage(item)} />
    </div>
  )
}
