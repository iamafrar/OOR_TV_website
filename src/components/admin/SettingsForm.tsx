'use client'

import type { ReactNode } from 'react'

import { saveSettings } from '@/lib/actions/settings'
import { AdminForm } from './AdminForm'
import { Checkbox, SubmitButton, TextArea, TextField } from './fields'
import { ImageField } from './ImageField'
import { cardClass } from './styles'

export type SettingsValues = Record<string, string | number | boolean | null>
type Logo = { id: number; url: string; alt: string | null } | null

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className={`${cardClass} space-y-4`}>
      <legend className="sr-only">{title}</legend>
      <div>
        <h2 className="font-bold">{title}</h2>
        {description && <p className="text-sm text-slate-600">{description}</p>}
      </div>
      {children}
    </fieldset>
  )
}

export function SettingsForm({ s, logo }: { s: SettingsValues; logo: Logo }) {
  const v = (key: string) => (s[key] ?? '') as string

  return (
    <AdminForm action={saveSettings} className="max-w-4xl space-y-6">
      <Section title="General">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Site name" name="siteName" required defaultValue={v('siteName')} />
          <TextField label="Tagline" name="tagline" required defaultValue={v('tagline')} />
        </div>
        <ImageField name="logoId" label="Logo" initial={logo} aspect="square" hint="Round/square logo. If empty, /public/logo.png is used." />
        <TextArea label="About text (footer)" name="aboutText" rows={3} defaultValue={v('aboutText')} />
      </Section>

      <Section title="Breaking news ticker">
        <Checkbox name="breakingEnabled" label="Show the red breaking-news bar" defaultChecked={Boolean(s.breakingEnabled)} />
        <TextField
          label="Show breaking articles from the last … hours"
          name="breakingHours"
          type="number"
          min={1}
          max={720}
          defaultValue={String(s.breakingHours ?? 24)}
          className="max-w-xs"
        />
      </Section>

      <Section title="Social media & live stream">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Facebook" name="facebookUrl" type="url" defaultValue={v('facebookUrl')} />
          <TextField label="YouTube" name="youtubeUrl" type="url" defaultValue={v('youtubeUrl')} />
          <TextField label="Instagram" name="instagramUrl" type="url" defaultValue={v('instagramUrl')} />
          <TextField label="TikTok" name="tiktokUrl" type="url" defaultValue={v('tiktokUrl')} />
          <TextField label="X (Twitter)" name="xUrl" type="url" defaultValue={v('xUrl')} />
          <TextField label="WhatsApp channel" name="whatsappUrl" type="url" defaultValue={v('whatsappUrl')} />
        </div>
        <TextField label="“Live” button link" name="liveUrl" type="url" defaultValue={v('liveUrl')} hint="e.g. your YouTube live page. Leave empty to hide the Live button." />
      </Section>

      <Section title="Contact details" description="Shown on the Contact us page.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Contact email" name="contactEmail" type="email" defaultValue={v('contactEmail')} />
          <TextField label="Advertising email" name="advertisingEmail" type="email" defaultValue={v('advertisingEmail')} />
          <TextField label="Phone" name="contactPhone" defaultValue={v('contactPhone')} />
          <TextField label="WhatsApp number" name="whatsappNumber" defaultValue={v('whatsappNumber')} placeholder="+94 77 123 4567" />
        </div>
        <TextArea label="Address" name="address" rows={2} defaultValue={v('address')} />
      </Section>

      {/* ADS-OFF: Advertising section
      <Section title="Advertising (Google AdSense)" description="Ads appear only when switched on and the IDs below are filled in.">
        <Checkbox name="adsEnabled" label="Show ads on the website" defaultChecked={Boolean(s.adsEnabled)} />
        <TextField label="AdSense publisher ID" name="adsenseClient" defaultValue={v('adsenseClient')} placeholder="ca-pub-1234567890123456" />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Header slot ID" name="adSlotHeader" defaultValue={v('adSlotHeader')} inputMode="numeric" />
          <TextField label="Homepage slot ID" name="adSlotHome" defaultValue={v('adSlotHome')} inputMode="numeric" />
          <TextField label="Sidebar slot ID" name="adSlotSidebar" defaultValue={v('adSlotSidebar')} inputMode="numeric" />
          <TextField label="In-article slot ID" name="adSlotArticle" defaultValue={v('adSlotArticle')} inputMode="numeric" />
          <TextField label="Footer slot ID" name="adSlotFooter" defaultValue={v('adSlotFooter')} inputMode="numeric" />
        </div>
      </Section>
      */}

      <div className="sticky bottom-0 -mx-1 bg-slate-100/90 px-1 py-3 backdrop-blur">
        <SubmitButton>Save settings</SubmitButton>
      </div>
    </AdminForm>
  )
}
