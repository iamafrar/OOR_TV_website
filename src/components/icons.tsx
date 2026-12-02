import type { SVGProps } from 'react'

/**
 * Inline SVG icons (no icon font, no extra JavaScript). Decorative by default (aria-hidden);
 * give the surrounding link/button an accessible name.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = (size: number, props: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  'aria-hidden': true as const,
  focusable: false as const,
  ...props,
})

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const FacebookIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} fill="currentColor">
    <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.03 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07Z" />
  </svg>
)

export const InstagramIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke}>
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.6" cy="6.4" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

export const YouTubeIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} fill="currentColor">
    <path
      fillRule="evenodd"
      d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95C1.96 8.9 1.96 12 1.96 12s0 3.1.46 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95c.46-1.71.46-4.81.46-4.81s0-3.1-.46-4.81ZM9.95 15.08V8.92L15.26 12l-5.31 3.08Z"
    />
  </svg>
)

export const TikTokIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} fill="currentColor">
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.73 5.73 0 0 0-.77-.05 5.68 5.68 0 1 0 5.68 5.68V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" />
  </svg>
)

export const XIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} fill="currentColor">
    <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z" />
  </svg>
)

export const WhatsAppIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} fill="currentColor">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
  </svg>
)

export const SearchIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke} strokeWidth={2.2}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.6-4.6" />
  </svg>
)

export const MenuIcon = ({ size = 24, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke} strokeWidth={2.2}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

export const CloseIcon = ({ size = 24, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke} strokeWidth={2.2}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const PlayIcon = ({ size = 24, ...p }: IconProps) => (
  <svg {...base(size, p)} fill="currentColor">
    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.03-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
  </svg>
)

export const ChevronRightIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke} strokeWidth={2.4}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const ChevronLeftIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke} strokeWidth={2.4}>
    <path d="m15 6-6 6 6 6" />
  </svg>
)

export const LinkIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke}>
    <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
    <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
  </svg>
)

export const ClockIcon = ({ size = 14, ...p }: IconProps) => (
  <svg {...base(size, p)} {...stroke}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)

export const LiveDot = ({ className = '' }: { className?: string }) => (
  <span aria-hidden className={`relative inline-flex size-2.5 ${className}`}>
    <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-75" />
    <span className="relative inline-flex size-2.5 rounded-full bg-current" />
  </span>
)
