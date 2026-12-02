'use client'

import Image from 'next/image'
import { useState } from 'react'

import { ui } from '@/lib/ui'
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from '@/lib/youtube'
import { PlayIcon } from '../icons'

/**
 * "Lite" YouTube embed: shows the thumbnail and loads the real player only when clicked,
 * which keeps article pages fast on phones.
 */
export function YouTubeEmbed({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {playing ? (
        <iframe
          src={getYouTubeEmbedUrl(videoId, true)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`${ui.playVideo}: ${title}`} className="group absolute inset-0">
          <Image
            src={getYouTubeThumbnail(videoId, 'hqdefault')}
            alt=""
            fill
            sizes="(min-width: 1024px) 720px, 100vw"
            className="object-cover opacity-90 group-hover:opacity-100"
          />
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 inline-flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-breaking text-white shadow-xl ring-4 ring-white/30 transition-transform group-hover:scale-110"
          >
            <PlayIcon size={30} className="translate-x-0.5" />
          </span>
        </button>
      )}
    </div>
  )
}
