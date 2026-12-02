import type { SocialLink } from '@/lib/social'
import { ui } from '@/lib/ui'
import { SOCIAL_ICONS } from './SocialLinks'

/** "Follow us" box with big brand-coloured buttons. */
export function FollowUs({
  links,
  text = ui.followUsText,
  compact = false,
  headingId = 'follow-heading',
}: {
  links: SocialLink[]
  text?: string
  compact?: boolean
  headingId?: string
}) {
  const items = links.filter((l) => l.key !== 'whatsapp' && l.key !== 'x')
  if (!items.length) return null

  return (
    <section aria-labelledby={headingId} className="bg-mist p-5 ring-1 ring-line sm:p-6">
      <h2 id={headingId} className="text-lg font-black uppercase tracking-tight text-navy">
        {ui.followUs}
      </h2>
      <p className="mt-1 text-[15px] text-muted">{text}</p>
      <ul className={`mt-4 grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {items.map((link) => {
          const Icon = SOCIAL_ICONS[link.key]
          return (
            <li key={link.key}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: link.color }}
              >
                <Icon size={20} />
                {link.key === 'youtube' ? ui.subscribe : link.label}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
