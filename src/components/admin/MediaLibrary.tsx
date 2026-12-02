'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { UploadedImage } from '@/lib/upload-client'
import { CloseIcon, SearchIcon } from '../icons'
import { btn, inputClass } from './styles'

type Item = UploadedImage & { filename: string }

/** Modal that lists uploaded images so one can be picked again. */
export function MediaLibrary({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (item: UploadedImage) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState<Item[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async (p: number, query: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/media?page=${p}&q=${encodeURIComponent(query)}`)
      const json = await res.json()
      setItems(json.items ?? [])
      setPages(json.pages || 1)
      setPage(p)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      load(1, q)
    }
    if (!open && d.open) d.close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-[min(1000px,95vw)] max-w-none rounded-lg bg-white p-0 shadow-2xl backdrop:bg-navy/70"
      aria-label="Media library"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
        <h2 className="text-lg font-bold">Choose an image</h2>
        <button type="button" onClick={onClose} aria-label="Close" className={btn.ghost}>
          <CloseIcon size={20} />
        </button>
      </div>

      <div className="px-5 pt-4">
        <div className="flex gap-2">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                load(1, q)
              }
            }}
            placeholder="Search by description or file name"
            aria-label="Search images"
            className={`${inputClass} mt-0`}
          />
          <button type="button" onClick={() => load(1, q)} className={btn.secondary} aria-label="Search">
            <SearchIcon size={18} />
          </button>
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-5">
        {loading ? (
          <p className="py-10 text-center text-slate-500">Loading…</p>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-slate-500">No images yet. Upload one first.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item)
                    onClose()
                  }}
                  className="group block w-full overflow-hidden rounded-md border border-slate-200 text-left hover:border-navy-bright focus-visible:border-navy-bright"
                >
                  <img src={item.url} alt={item.alt} className="aspect-video w-full object-cover" loading="lazy" />
                  <span dir="auto" className="block truncate px-2 py-1 text-xs text-slate-600">
                    {item.alt || item.filename}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 border-t border-slate-200 px-5 py-3">
          <button type="button" disabled={page <= 1} onClick={() => load(page - 1, q)} className={btn.secondary}>
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {page} of {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => load(page + 1, q)} className={btn.secondary}>
            Next
          </button>
        </div>
      )}
    </dialog>
  )
}
