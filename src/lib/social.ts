import type { Settings } from './settings'

export type SocialKey = 'facebook' | 'youtube' | 'instagram' | 'tiktok' | 'x' | 'whatsapp'

export type SocialLink = { key: SocialKey; label: string; href: string; color: string }

const META: Record<SocialKey, { label: string; color: string; field: keyof Settings }> = {
  facebook: { label: 'Facebook', color: '#1877F2', field: 'facebookUrl' },
  youtube: { label: 'YouTube', color: '#E00000', field: 'youtubeUrl' },
  instagram: { label: 'Instagram', color: '#C13584', field: 'instagramUrl' },
  tiktok: { label: 'TikTok', color: '#111111', field: 'tiktokUrl' },
  x: { label: 'X', color: '#111111', field: 'xUrl' },
  whatsapp: { label: 'WhatsApp', color: '#128C4B', field: 'whatsappUrl' },
}

/** Social links filled in Site Settings, in display order. */
export function getSocialLinks(settings: Settings): SocialLink[] {
  return (Object.keys(META) as SocialKey[])
    .map((key) => ({ key, href: settings[META[key].field] as string | null }))
    .filter((l): l is { key: SocialKey; href: string } => Boolean(l.href))
    .map(({ key, href }) => ({ key, href, label: META[key].label, color: META[key].color }))
}
