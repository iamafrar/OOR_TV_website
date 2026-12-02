import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { SITE } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description:
    'Oor TV — local news from Kalpitiya and Puttalam, Sri Lanka and world news, videos and vlogs.',
  applicationName: SITE.name,
  icons: { icon: SITE.logo, apple: SITE.logo },
}

export const viewport: Viewport = {
  themeColor: '#0B1F4D',
  width: 'device-width',
  initialScale: 1,
}

/** Root layout shared by the public website and the admin panel. Interface language: English. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (QuillBot, Grammarly, password managers, translators…)
    // add attributes to <html>/<body> before React loads. This ignores those extra attributes only on
    // these two tags; real mismatches inside the page are still reported.
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
