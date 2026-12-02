import Image from 'next/image'
import Link from 'next/link'

import { SITE } from '@/lib/site'

type Props = {
  siteName: string
  logoUrl?: string | null
  size?: number
  tone?: 'light' | 'dark'
  priority?: boolean
}

/** Round logo + site name. `tone="dark"` is for navy backgrounds. */
export function Logo({ siteName, logoUrl, size = 52, tone = 'light', priority = false }: Props) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-3" aria-label={`${siteName} — Home`}>
      <Image
        src={logoUrl || SITE.logo}
        alt=""
        width={size}
        height={size}
        priority={priority}
        className="shrink-0 rounded-full"
      />
      <span className="flex flex-col leading-none">
        <span className={`text-xl font-black tracking-tight sm:text-2xl ${tone === 'dark' ? 'text-white' : 'text-navy'}`}>
          {siteName}
        </span>
        <span
          className={`mt-1 text-[10px] font-bold uppercase tracking-[0.22em] ${tone === 'dark' ? 'text-gold-light' : 'text-gold-dark'}`}
        >
          Kalpitiya · Sri Lanka
        </span>
      </span>
    </Link>
  )
}
