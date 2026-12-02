/**
 * Seed the database:  npm run db:seed
 *
 *  - Site settings, 7 sections and 3 pages (About, Advertise, Privacy) — safe to re-run
 *  - Optional admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
 *  - 2 sample authors, 12 sample articles (Tamil + English) and 4 videos — only when there are no articles yet
 */
import { randomBytes } from 'crypto'
import sharp from 'sharp'

import { db } from '../src/lib/db'
import { storeImage } from '../src/lib/media'
import { hashPassword } from '../src/lib/password'
import { slugify } from '../src/lib/slugify'
import { getYouTubeId } from '../src/lib/youtube'
import { articles, authors, categories, pages, videos } from './seed-data'

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000)
const log = (msg: string) => console.log(`[seed] ${msg}`)

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Branded placeholder cover (Latin text only — servers may not have Tamil fonts). */
async function cover(label: string, color: string, variant: number) {
  const w = 1600
  const h = 900
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs>
    <linearGradient id="g" gradientTransform="rotate(${(variant * 47) % 360} .5 .5)">
      <stop offset="0" stop-color="#0B1F4D"/><stop offset=".55" stop-color="#12308A"/><stop offset="1" stop-color="${color}"/>
    </linearGradient>
    <radialGradient id="r"><stop offset="0" stop-color="#F2C94C" stop-opacity=".45"/><stop offset="1" stop-color="#F2C94C" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <circle cx="${200 + ((variant * 173) % 1200)}" cy="${150 + ((variant * 97) % 600)}" r="420" fill="url(#r)"/>
  <g opacity=".12" stroke="#fff" stroke-width="2" fill="none">
    <path d="M0 650 Q400 560 800 650 T1600 650"/><path d="M0 720 Q400 630 800 720 T1600 720"/><path d="M0 790 Q400 700 800 790 T1600 790"/>
  </g>
  <rect x="80" y="${h - 200}" width="12" height="110" fill="#D4A017"/>
  <text x="115" y="${h - 135}" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="700" fill="#fff">${escapeXml(label)}</text>
  <text x="117" y="${h - 92}" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="600" fill="#F2C94C" letter-spacing="6">OOR TV · KALPITIYA</text>
  <text x="${w - 80}" y="90" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#fff" opacity=".7">SAMPLE IMAGE</text>
</svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toBuffer()
}

async function avatar(initials: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
  <rect width="400" height="400" fill="${color}"/>
  <circle cx="200" cy="200" r="170" fill="none" stroke="#D4A017" stroke-width="10"/>
  <text x="200" y="232" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="110" font-weight="700" fill="#fff">${initials}</text>
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

async function main() {
  /* Settings */
  await db.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      aboutText:
        'Oor TV is an independent media outlet from Kalpitiya, Sri Lanka, publishing local news, stories and videos on the web, Facebook, YouTube, Instagram and TikTok.',
      facebookUrl: 'https://www.facebook.com/share/1FTWxcXnVW/',
      instagramUrl: 'https://www.instagram.com/oortv_kalpitiya',
      youtubeUrl: 'https://www.youtube.com/@oortvmedia',
      tiktokUrl: 'https://www.tiktok.com/@oortvmedia',
      liveUrl: 'https://www.youtube.com/@oortvmedia/live',
      address: 'Kalpitiya, Puttalam District, Sri Lanka',
      footerText: 'Kalpitiya, Sri Lanka',
    },
  })
  log('site settings ready')

  /* Sections */
  const categoryIds: Record<string, number> = {}
  for (const c of categories) {
    const row = await db.category.upsert({ where: { slug: c.slug }, update: {}, create: c })
    categoryIds[c.slug] = row.id
  }
  log(`${categories.length} sections ready`)

  /* Pages */
  for (const page of pages) {
    await db.page.upsert({ where: { slug: page.slug }, update: {}, create: { ...page, language: 'en' } })
  }
  log(`${pages.length} pages ready`)

  /* Optional admin */
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const adminPassword = process.env.SEED_ADMIN_PASSWORD
  if (adminEmail && adminPassword) {
    const exists = await db.user.findUnique({ where: { email: adminEmail } })
    if (!exists) {
      await db.user.create({
        data: { name: 'Admin', email: adminEmail, slug: 'admin', role: 'ADMIN', passwordHash: await hashPassword(adminPassword) },
      })
      log(`admin created: ${adminEmail}`)
    }
  }

  /* Sample content only on an empty site */
  if ((await db.article.count()) > 0) {
    log('articles already exist — sample content skipped')
    return
  }

  const password = randomBytes(9).toString('base64url')
  const authorIds: Record<string, number> = {}
  const logins: string[] = []
  for (const a of authors) {
    const existing = await db.user.findUnique({ where: { email: a.email } })
    if (existing) {
      authorIds[a.key] = existing.id
      continue
    }
    const photo = await storeImage({ data: await avatar(a.initials, a.color), filename: `${a.slug}.png`, mimeType: 'image/png', alt: a.name })
    const user = await db.user.create({
      data: {
        name: a.name,
        slug: a.slug,
        email: a.email,
        role: a.role,
        designation: a.designation,
        bio: a.bio,
        photoId: photo.id,
        passwordHash: await hashPassword(password),
      },
    })
    authorIds[a.key] = user.id
    logins.push(`${a.email} / ${password} (${a.role.toLowerCase()})`)
  }
  log('sample authors ready')

  for (const [i, a] of articles.entries()) {
    const category = categories.find((c) => c.slug === a.category)!
    const image = await storeImage({
      data: await cover(category.name, category.color, i + 1),
      filename: `sample-${i + 1}-${category.slug}.jpg`,
      mimeType: 'image/jpeg',
      alt: a.title,
    })
    const language = /[஀-௿]/.test(a.title) ? 'ta' : 'en'
    await db.article.create({
      data: {
        title: a.title,
        slug: `sample-${i + 1}-${category.slug}`,
        excerpt: a.excerpt,
        content: a.content,
        language,
        status: 'PUBLISHED',
        publishedAt: hoursAgo(a.hoursAgo),
        isBreaking: Boolean(a.isBreaking),
        isFeatured: Boolean(a.isFeatured),
        youtubeUrl: a.youtubeUrl ?? null,
        views: Math.floor(Math.random() * 400),
        featuredImageId: image.id,
        categoryId: categoryIds[a.category],
        authorId: authorIds[a.author],
        tags: {
          connectOrCreate: a.tags.map((name) => {
            const slug = slugify(name)
            return { where: { slug }, create: { name, slug } }
          }),
        },
      },
    })
    log(`article ${i + 1}/${articles.length}`)
  }

  for (const v of videos) {
    await db.video.create({
      data: {
        title: v.title,
        youtubeUrl: v.url,
        youtubeId: getYouTubeId(v.url)!,
        language: /[஀-௿]/.test(v.title) ? 'ta' : 'en',
        categoryId: v.category ? categoryIds[v.category] : null,
        publishedAt: hoursAgo(v.hoursAgo),
        description: 'Sample video — replace with an Oor TV video.',
      },
    })
  }
  log(`${videos.length} videos ready`)

  console.log('\n──────────────────────────────────────────────')
  console.log('[seed] Done!')
  if (logins.length) {
    console.log('[seed] Sample author logins (change or delete before going live):')
    for (const l of logins) console.log(`        ${l}`)
  }
  console.log('[seed] Sample videos use placeholder YouTube links — replace them with Oor TV videos.')
  console.log('──────────────────────────────────────────────\n')
}

main()
  .catch((err) => {
    console.error('[seed] failed:', err)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
