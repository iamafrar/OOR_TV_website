import type { Metadata } from 'next'

import { NotFoundContent } from '@/components/site/NotFoundContent'
import { SiteShell } from '@/components/site/SiteShell'
import { ui } from '@/lib/ui'

export const metadata: Metadata = { title: ui.notFoundTitle, robots: { index: false } }

/** 404 for URLs that match no route at all — shown with the normal header and footer. */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundContent />
    </SiteShell>
  )
}
