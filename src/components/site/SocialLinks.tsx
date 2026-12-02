import type { ComponentType } from 'react'

import type { SocialKey, SocialLink } from '@/lib/social'
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon, XIcon, YouTubeIcon } from '../icons'

export const SOCIAL_ICONS: Record<SocialKey, ComponentType<{ size?: number; className?: string }>> = {
  facebook: FacebookIcon,
  youtube: YouTubeIcon,
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
  x: XIcon,
  whatsapp: WhatsAppIcon,
}

type Props = {
  links: SocialLink[]
  size?: number
  className?: string
  itemClassName?: string
}

/** Row of round social icon links. */
export function SocialLinks({ links, size = 18, className = '', itemClassName = '' }: Props) {
  if (!links.length) return null
  return (
    <ul className={`flex items-center gap-1.5 ${className}`}>
      {links.map((link) => {
        const Icon = SOCIAL_ICONS[link.key]
        return (
          <li key={link.key}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Oor TV on ${link.label}`}
              title={link.label}
              className={`inline-flex size-9 items-center justify-center rounded-full transition-colors ${itemClassName}`}
            >
              <Icon size={size} />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
