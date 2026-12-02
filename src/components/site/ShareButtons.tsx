'use client'

import { useState } from 'react'

import { ui } from '@/lib/ui'
import { FacebookIcon, LinkIcon, WhatsAppIcon, XIcon } from '../icons'

/** WhatsApp, Facebook, X and Copy-link buttons. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)

  const targets = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}`, Icon: WhatsAppIcon, color: '#128C4B' },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FacebookIcon, color: '#1877F2' },
    { label: 'X', href: `https://x.com/intent/post?url=${u}&text=${t}`, Icon: XIcon, color: '#111111' },
  ]

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const input = document.createElement('input')
      input.value = url
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      input.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-black uppercase tracking-wider text-muted">{ui.share}</span>
      {targets.map(({ label, href, Icon, color }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${ui.shareOn} ${label}`}
          title={label}
          className="inline-flex size-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-85"
          style={{ backgroundColor: color }}
        >
          <Icon size={18} />
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={ui.copyLink}
        title={ui.copyLink}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-mist px-3 text-sm font-semibold text-navy ring-1 ring-line hover:bg-white"
      >
        <LinkIcon size={18} />
        <span aria-live="polite">{copied ? ui.linkCopied : ui.copyLink}</span>
      </button>
    </div>
  )
}
