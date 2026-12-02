'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

/** One responsive AdSense unit. The AdSense script is loaded once by SiteShell. */
export function AdSenseUnit({ client, slot }: { client: string; slot: string }) {
  const ref = useRef<HTMLModElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || el.dataset.pushed) return
    el.dataset.pushed = '1'
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // blocked by an ad blocker — ignore
    }
  }, [])

  return (
    <ins
      ref={ref}
      className="adsbygoogle block w-full"
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  )
}
