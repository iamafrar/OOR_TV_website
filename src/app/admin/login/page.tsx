import type { Metadata } from 'next'
import Image from 'next/image'
import { redirect } from 'next/navigation'

import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import { SITE } from '@/lib/site'
import { LoginForm, SetupForm } from './forms'

export const metadata: Metadata = { title: 'Log in · Admin', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

/** Login page. While no users exist it shows "Create the first admin account" instead. */
export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/admin')
  const [userCount, settings] = await Promise.all([db.user.count(), getSettings()])
  const setup = userCount === 0

  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy px-4 py-12">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image src={settings.logo?.url || SITE.logo} alt="" width={72} height={72} className="rounded-full" priority />
          <h1 className="mt-3 text-2xl font-black text-navy">{settings.siteName} Admin</h1>
          <p className="mt-1 text-sm text-slate-600">
            {setup ? 'Welcome! Create the first admin account to get started.' : 'Log in to manage the website.'}
          </p>
        </div>
        {setup ? <SetupForm /> : <LoginForm />}
      </div>
    </main>
  )
}
