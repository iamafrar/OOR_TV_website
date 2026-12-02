'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { uploadImage } from '@/lib/upload-client'
import { btn } from './styles'

/** Upload one or many images to the media library. */
export function MediaUploader() {
  const router = useRouter()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    const errors: string[] = []
    let done = 0
    for (const file of Array.from(files)) {
      setStatus(`Uploading ${done + 1} of ${files.length}…`)
      try {
        await uploadImage(file, file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))
        done++
      } catch (e) {
        errors.push(`${file.name}: ${e instanceof Error ? e.message : 'failed'}`)
      }
    }
    setBusy(false)
    setStatus(errors.length ? `Uploaded ${done}. Problems: ${errors.join('; ')}` : `Uploaded ${done} image${done === 1 ? '' : 's'}.`)
    router.refresh()
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        id="media-upload"
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(e) => {
          onFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <label htmlFor="media-upload" className={`${btn.primary} cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        {busy ? 'Uploading…' : '+ Upload images'}
      </label>
      {status && (
        <p role="status" className="text-sm text-slate-600">
          {status}
        </p>
      )}
    </div>
  )
}
