import type { Settings } from '@/lib/settings'
import { ui } from '@/lib/ui'
import { AdSenseUnit } from './AdSenseUnit'

export type AdPosition = 'header' | 'home' | 'sidebar' | 'article' | 'footer'

const SLOT_FIELD = {
  header: 'adSlotHeader',
  home: 'adSlotHome',
  sidebar: 'adSlotSidebar',
  article: 'adSlotArticle',
  footer: 'adSlotFooter',
} as const satisfies Record<AdPosition, keyof Settings>

/* Reserved space stops the page from jumping when an ad loads (good for Lighthouse CLS) */
const MIN_HEIGHT: Record<AdPosition, string> = {
  header: 'min-h-[100px] sm:min-h-[90px]',
  home: 'min-h-[250px] sm:min-h-[120px]',
  sidebar: 'min-h-[250px]',
  article: 'min-h-[250px]',
  footer: 'min-h-[100px] sm:min-h-[90px]',
}

const showPlaceholders = () => process.env.NODE_ENV !== 'production' || process.env.SHOW_AD_PLACEHOLDERS === 'true'

/**
 * Real AdSense unit when ads are switched on in Site Settings and the slot ID is filled in;
 * a dashed placeholder in development; nothing otherwise.
 */
export function AdSlot({ position, settings, className = '' }: { position: AdPosition; settings: Settings; className?: string }) {
  const slot = settings[SLOT_FIELD[position]]
  const live = Boolean(settings.adsEnabled && settings.adsenseClient && slot)
  if (!live && !showPlaceholders()) return null

  return (
    <aside aria-label={ui.advertisement} className={`w-full ${className}`}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-[0.2em] text-muted">{ui.advertisement}</p>
      <div className={`flex w-full items-center justify-center overflow-hidden ${MIN_HEIGHT[position]}`}>
        {live ? (
          <AdSenseUnit client={settings.adsenseClient!} slot={slot!} />
        ) : (
          <div className="flex size-full min-h-[inherit] items-center justify-center border-2 border-dashed border-line bg-mist text-sm text-muted">
            Ad slot: {position}
          </div>
        )}
      </div>
    </aside>
  )
}
