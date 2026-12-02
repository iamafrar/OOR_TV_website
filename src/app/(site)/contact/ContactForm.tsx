'use client'

import { useActionState } from 'react'

import { ui } from '@/lib/ui'
import { sendContactMessage, type ContactState } from './actions'

const input =
  'mt-1 block w-full border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-navy-bright focus:ring-2 focus:ring-navy-bright/20'

export function ContactForm({ defaultType = 'general' }: { defaultType?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, {})

  if (state.ok) {
    return (
      <p role="status" className="border-l-4 border-green-600 bg-green-50 p-4 font-semibold text-green-800">
        {ui.messageSent}
      </p>
    )
  }

  const err = (name: string) =>
    state.errors?.[name] ? (
      <p id={`${name}-error`} className="mt-1 text-sm text-breaking">
        {state.errors[name]}
      </p>
    ) : null
  const aria = (name: string) => (state.errors?.[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {})

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && (
        <p role="alert" className="border-l-4 border-breaking bg-red-50 p-3 text-sm text-breaking">
          {state.error}
        </p>
      )}

      {/* honeypot (hidden from people, bots fill it in) */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          {ui.yourName}
          <input name="name" required autoComplete="name" dir="auto" className={input} {...aria('name')} />
          {err('name')}
        </label>
        <label className="block text-sm font-semibold">
          {ui.email}
          <input name="email" type="email" required autoComplete="email" className={input} {...aria('email')} />
          {err('email')}
        </label>
        <label className="block text-sm font-semibold">
          {ui.phone}
          <input name="phone" type="tel" autoComplete="tel" className={input} />
        </label>
        <label className="block text-sm font-semibold">
          {ui.messageType}
          <select name="type" defaultValue={defaultType} className={input}>
            <option value="general">{ui.typeGeneral}</option>
            <option value="advertising">{ui.typeAdvertising}</option>
            <option value="correction">{ui.typeCorrection}</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold">
        {ui.subject}
        <input name="subject" required dir="auto" className={input} {...aria('subject')} />
        {err('subject')}
      </label>
      <label className="block text-sm font-semibold">
        {ui.message}
        <textarea name="message" required rows={6} dir="auto" className={input} {...aria('message')} />
        {err('message')}
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center bg-navy px-6 py-3 font-bold text-white hover:bg-navy-bright disabled:opacity-60"
      >
        {pending ? ui.sending : ui.send}
      </button>
    </form>
  )
}
