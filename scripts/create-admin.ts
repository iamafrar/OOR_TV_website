/**
 * Create an admin account (or reset an existing user to admin with a new password) from the terminal:
 *
 *   npm run create-admin -- you@example.com "Your Name"
 *
 * The password is asked interactively (not saved in your shell history).
 */
import { createInterface } from 'readline/promises'

import { db } from '../src/lib/db'
import { hashPassword, MIN_PASSWORD_LENGTH } from '../src/lib/password'
import { slugify } from '../src/lib/slugify'

async function main() {
  const [emailArg, ...nameParts] = process.argv.slice(2)
  const email = emailArg?.trim().toLowerCase()
  if (!email || !email.includes('@')) {
    console.error('Usage: npm run create-admin -- you@example.com "Your Name"')
    process.exit(1)
  }
  const name = nameParts.join(' ').trim() || 'Admin'

  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const password = await rl.question(`Password for ${email} (min ${MIN_PASSWORD_LENGTH} characters): `)
  rl.close()
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error('Password too short.')
    process.exit(1)
  }

  const passwordHash = await hashPassword(password)
  const existing = await db.user.findUnique({ where: { email } })
  if (existing) {
    await db.user.update({ where: { id: existing.id }, data: { role: 'ADMIN', isActive: true, passwordHash } })
    await db.session.deleteMany({ where: { userId: existing.id } })
    console.log(`Updated ${email}: now an active ADMIN with the new password.`)
  } else {
    let slug = slugify(name) || 'admin'
    if (await db.user.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`
    await db.user.create({ data: { email, name, slug, role: 'ADMIN', passwordHash } })
    console.log(`Created admin ${email}.`)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
