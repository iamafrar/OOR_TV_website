// ADS-OFF: import Script from 'next/script'
import type { ReactNode } from 'react'

import { links } from '@/lib/links'
import { getBreaking, getCategories, getFooterPages } from '@/lib/queries'
import { getSettings } from '@/lib/settings'
import { getSocialLinks } from '@/lib/social'
import { ui } from '@/lib/ui'
import { BreakingTicker } from './BreakingTicker'
import { Footer } from './Footer'
import { Header } from './Header'
import { NavBar } from './NavBar'

/** Header + breaking ticker + footer around every public page. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const [settings, categories, pages] = await Promise.all([getSettings(), getCategories(), getFooterPages()])
  const breaking = settings.breakingEnabled ? await getBreaking(settings.breakingHours, 10) : []
  const socialLinks = getSocialLinks(settings)
  const navCategories = categories.filter((c) => c.showInNav)
  // ADS-OFF: const adsenseClient = settings.adsEnabled && settings.adsenseClient ? settings.adsenseClient : null

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold focus:text-navy"
      >
        {ui.skipToContent}
      </a>

      <Header
        siteName={settings.siteName}
        logoUrl={settings.logo?.url ?? null}
        liveUrl={settings.liveUrl}
        categories={navCategories}
        pages={pages}
        socialLinks={socialLinks}
      />
      <NavBar
        siteName={settings.siteName}
        logoUrl={settings.logo?.url ?? null}
        videosHref={links.videos()}
        items={[
          { href: '/', label: ui.home },
          ...navCategories.map((c) => ({ href: links.category(c.slug), label: c.name, color: c.color })),
        ]}
      />
      <BreakingTicker items={breaking} />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <Footer
        siteName={settings.siteName}
        logoUrl={settings.logo?.url ?? null}
        aboutText={settings.aboutText}
        categories={categories}
        pages={pages}
        socialLinks={socialLinks}
      />

      {/* ADS-OFF: Google AdSense script
      {adsenseClient && (
        <Script
          id="adsense"
          async
          strategy="lazyOnload"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`}
        />
      )}
      */}
    </div>
  )
}
