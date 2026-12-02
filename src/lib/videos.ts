import type { VideoItem } from '@/components/site/VideoGallery'
import { formatRelative, toISO } from './format'
import { getLanguage } from './languages'
import type { VideoData } from './queries'
import { getYouTubeThumbnail } from './youtube'

/** Convert a video row into the plain object the client gallery needs. */
export function toVideoItem(video: VideoData): VideoItem {
  const lang = getLanguage(video.language)
  return {
    id: video.id,
    title: video.title,
    youtubeId: video.youtubeId,
    lang: lang.code,
    dir: lang.dir,
    thumbnail: video.thumbnail?.url || getYouTubeThumbnail(video.youtubeId, 'hqdefault'),
    dateLabel: formatRelative(video.publishedAt),
    dateISO: toISO(video.publishedAt) ?? '',
    categoryName: video.category?.name ?? null,
  }
}
