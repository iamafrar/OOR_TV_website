'use client'

import { useEffect } from 'react'

/** Counts one view per article per browser session (feeds the "Most read" list). */
export function ViewTracker({ articleId }: { articleId: number }) {
  useEffect(() => {
    const key = `viewed:${articleId}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    } catch {
      // private mode — count anyway
    }
    const url = `/api/views/${articleId}`
    if (navigator.sendBeacon) navigator.sendBeacon(url)
    else fetch(url, { method: 'POST', keepalive: true }).catch(() => {})
  }, [articleId])
  return null
}
