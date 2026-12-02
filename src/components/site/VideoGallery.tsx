'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { ui } from '@/lib/ui'
import { getYouTubeEmbedUrl, getYouTubeWatchUrl } from '@/lib/youtube'
import { CloseIcon, PlayIcon, YouTubeIcon } from '../icons'

/** Plain, serialisable video data (built on the server in lib/videos.ts). */
export type VideoItem = {
  id: number
  title: string
  youtubeId: string
  lang: string
  dir: 'ltr' | 'rtl'
  thumbnail: string
  dateLabel: string
  dateISO: string
  categoryName: string | null
}

type Props = {
  videos: VideoItem[]
  tone?: 'dark' | 'light'
  columns?: 3 | 4
}

/**
 * Video thumbnails; the YouTube player is only created after "play" is pressed (no YouTube
 * JavaScript on page load → fast pages). Uses the native <dialog> for focus trap + Escape.
 */
export function VideoGallery({ videos, tone = 'dark', columns = 4 }: Props) {
  const [active, setActive] = useState<VideoItem | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (active && !dialog.open) dialog.showModal()
    if (!active && dialog.open) dialog.close()
  }, [active])

  const muted = tone === 'dark' ? 'text-white/75' : 'text-muted'

  return (
    <>
      <ul className={`grid gap-x-5 gap-y-7 sm:grid-cols-2 ${columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {videos.map((video) => (
          <li key={video.id}>
            <article className="group">
              <button
                type="button"
                onClick={() => setActive(video)}
                aria-label={`${ui.playVideo}: ${video.title}`}
                className="relative block aspect-video w-full overflow-hidden bg-black"
              >
                <Image
                  src={video.thumbnail}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover opacity-90 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 left-3 inline-flex size-12 items-center justify-center rounded-full bg-breaking text-white shadow-lg ring-4 ring-white/25 transition-transform group-hover:scale-110"
                >
                  <PlayIcon size={22} className="translate-x-0.5" />
                </span>
              </button>
              {video.categoryName && (
                <p className={`mt-3 text-xs font-black uppercase tracking-wider ${tone === 'dark' ? 'text-gold-light' : 'text-navy-bright'}`}>
                  {video.categoryName}
                </p>
              )}
              <h3 lang={video.lang} dir={video.dir} className="mt-1 text-[15px] font-bold leading-snug line-clamp-2">
                {video.title}
              </h3>
              <p className={`mt-1 text-xs ${muted}`}>
                <time dateTime={video.dateISO}>{video.dateLabel}</time>
              </p>
            </article>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setActive(null)
        }}
        aria-label={active?.title ?? ui.videos}
        className="video-dialog m-auto w-[min(960px,94vw)] max-w-none overflow-visible bg-transparent p-0"
      >
        {active && (
          <div>
            <div className="mb-2 flex items-start justify-between gap-3 text-white">
              <h2 lang={active.lang} dir={active.dir} className="text-base font-bold sm:text-lg">
                {active.title}
              </h2>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label={ui.closeVideo}
                autoFocus
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <CloseIcon size={22} />
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden bg-black shadow-2xl">
              <iframe
                src={getYouTubeEmbedUrl(active.youtubeId, true)}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="size-full border-0"
              />
            </div>
            <a
              href={getYouTubeWatchUrl(active.youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-gold-light hover:underline"
            >
              <YouTubeIcon size={18} />
              {ui.watchOnYouTube}
            </a>
          </div>
        )}
      </dialog>
    </>
  )
}
