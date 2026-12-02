/**
 * YouTube helpers — shared by the admin panel (validation) and the public site.
 * Supports watch, youtu.be, shorts, live, embed and /v/ URLs.
 */
const YOUTUBE_ID_RE =
  /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/

export function getYouTubeId(url: string | null | undefined): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed
  const match = trimmed.match(YOUTUBE_ID_RE)
  return match ? match[1] : null
}

export type YouTubeThumbQuality = 'default' | 'mqdefault' | 'hqdefault' | 'sddefault' | 'maxresdefault'

export function getYouTubeThumbnail(id: string, quality: YouTubeThumbQuality = 'hqdefault'): string {
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`
}

/** Privacy-friendly embed URL (no cookies until the user presses play). */
export function getYouTubeEmbedUrl(id: string, autoplay = false): string {
  const params = new URLSearchParams({ rel: '0', modestbranding: '1', playsinline: '1' })
  if (autoplay) params.set('autoplay', '1')
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`
}

export function getYouTubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`
}

/** Payload `validate` function for optional/required YouTube URL text fields. */
export const validateYouTubeUrl = (
  value: string | null | undefined,
  { required }: { required?: boolean } = {},
): true | string => {
  if (!value) return required ? 'A YouTube URL is required.' : true
  return getYouTubeId(value) ? true : 'Please enter a valid YouTube URL (youtube.com/watch?v=…, youtu.be/…, or /shorts/…).'
}
