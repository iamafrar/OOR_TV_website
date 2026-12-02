import 'server-only'

import { revalidatePath } from 'next/cache'

/**
 * Refresh every cached public page right away (called after any content change in the admin
 * panel), so breaking news appears on the site within seconds of pressing Publish.
 */
export function revalidateSite() {
  revalidatePath('/', 'layout')
}
