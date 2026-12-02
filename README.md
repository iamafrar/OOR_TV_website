# Oor TV — news website

News website and admin panel for **Oor TV (ஊர் TV)**, Kalpitiya, Sri Lanka.

- **Website in English**: menus, buttons, footer and dates. The labels are all in [`src/lib/ui.ts`](src/lib/ui.ts).
- **News in any language**: reporters type articles with their own keyboard (Tamil, Sinhala, English, Arabic, Hindi, Malayalam…). The language is detected automatically, so each article is shown with the right font and direction. Arabic and Urdu read right-to-left.
- **Admin panel at `/admin`**: controls articles, videos, sections, images, pages, contact messages, users and all site settings.

Built with Next.js 15 (App Router), Prisma and **MySQL 8**, and Tailwind CSS 4, with a TipTap rich-text editor.

---

## 1. Run it on your computer

You need **Node.js 20+** and **MySQL 8** (Homebrew `mysql@8.4`, MySQL Installer, XAMPP/MAMP or Docker).

```bash
# 1. Create a database and a user (in the MySQL shell, as root)
CREATE DATABASE oortv CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'oortv'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON oortv.* TO 'oortv'@'localhost';

# 2. Configure
cp .env.example .env          # then edit DATABASE_URL (see below)

# 3. Install, create the tables, add sections/pages (+ sample news on an empty site)
npm install
npm run db:deploy
npm run db:seed

# 4. Start
npm run dev                    # http://localhost:3000
```

Then open **http://localhost:3000/admin**. While there are no users, it asks you to **create the first admin account**.

Also put the round logo at **`public/logo.png`**. It is used in the header, footer, browser tab and share previews (you can also upload a logo in *Site settings*).

### Environment variables (`.env`)

| Variable | What it is |
|---|---|
| `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:PORT/DATABASE`. Special characters in the password must be URL-encoded (`@` → `%40`). MySQL normally uses port `3306`; check yours if it was set up differently (e.g. `mysql://oortv:…@127.0.0.1:3307/oortv`). |
| `NEXT_PUBLIC_SERVER_URL` | The public address, e.g. `https://oortv.lk` (no trailing slash). Used for share links, sitemaps and RSS. |
| `UPLOAD_DIR` | Folder for uploaded images (default `./uploads`). **Back it up.** |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_FORCE_PATH_STYLE`, `S3_PUBLIC_URL` | Optional. Store images in S3-compatible storage (AWS S3, Cloudflare R2, DigitalOcean Spaces…) instead of the disk. Set `S3_PUBLIC_URL` **before** building. |
| `SHOW_AD_PLACEHOLDERS` | Only used when ads are switched on (see *Advertising* below). `true` shows dashed boxes where ads will appear. |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Optional: `npm run db:seed` creates this admin. |
| `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` | Only for `docker compose`. |

### Useful commands

| Command | Does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build && npm start` | Production build and server |
| `npm run db:migrate -- --name what-changed` | After editing `prisma/schema.prisma` (development). Creates a migration. |
| `npm run db:deploy` | Applies migrations (servers, CI) |
| `npm run db:seed` | Sections, pages, settings (+ sample news on an empty site) |
| `npm run db:studio` | Browse the database in the browser |
| `npm run create-admin -- you@example.com "Your Name"` | Create an admin, or reset a forgotten admin password, from the terminal |

---

## 2. Using the admin panel

| Area | Who | What |
|---|---|---|
| **Articles** | everyone | Write in any language. *Save draft* / *Publish*. A future publish time **schedules** the article. Tick **Breaking news** for the red ticker and **Top story** for the homepage hero. |
| **Videos** | add: everyone · edit: editors | Paste a YouTube link. The thumbnail is fetched automatically. |
| **Media library** | upload: everyone · delete: editors | Images are auto-rotated, resized to max 2000 px and converted to WebP. |
| **Sections** | editors | Categories: name, colour, order, show in menu / on homepage. |
| **Pages** | editors | About us, Advertise, Privacy policy… Each page is served at `/<slug>`. |
| **Messages** | editors | Everything sent through the *Contact us* form. |
| **Users** | admins | Add reporters, editors and admins, reset passwords, disable accounts. |
| **Site settings** | admins | Name, logo, social links, *Live* button, breaking ticker, contact details. |

**Roles:**
- **Reporter**: writes articles and can edit, publish or delete **only their own**.
- **Editor**: all content.
- **Admin**: everything, including users and settings.

Publishing or editing refreshes the public site immediately. Pages are also re-checked every 60 seconds.

### Advertising (switched off for now)

Google AdSense support is built in but **commented out**. No ad spaces are shown, no Google ad script is loaded, and the *Advertising* box is hidden in *Site settings*.

Every disabled line is tagged **`ADS-OFF`**. To switch ads back on:

1. Search the project for `ADS-OFF` (VS Code: <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd>) and remove the `// ADS-OFF:` / `{/* ADS-OFF: … */}` wrappers so the original code is active again. The tagged spots are in:
   - `src/app/(site)/page.tsx`: homepage ad spaces (top, sidebar, middle, bottom)
   - `src/app/(site)/news/[slug]/page.tsx`: below the story and in the sidebar
   - `src/components/site/SiteShell.tsx`: the AdSense script
   - `src/components/admin/SettingsForm.tsx`: the *Advertising* box in Site settings
   - `src/lib/actions/settings.ts`: saving the ad settings
2. Get an AdSense account at <https://adsense.google.com>. The site must be live on its real domain to be approved.
3. In AdSense, create **responsive display ad units** and note the publisher ID (`ca-pub-…`) and each unit's slot number.
4. In **Admin → Site settings → Advertising**, tick *Show ads*, paste the publisher ID and the slot IDs (header, homepage, sidebar, in-article, footer), then save.
5. Add `public/ads.txt` containing `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`, using your own number without the `ca-` prefix.

---

## 3. Deploy to a server

Any Linux VPS works (DigitalOcean, Hetzner, AWS Lightsail, Contabo…). A 2 GB RAM server is enough to start.

### Option A — Docker (simplest)

```bash
git clone <your repo> oortv && cd oortv
cp .env.example .env      # set NEXT_PUBLIC_SERVER_URL=https://your-domain, MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD
docker compose up -d --build
```

This starts MySQL and the website on port 3000. Database migrations run automatically every time the app container starts. Data is kept in the Docker volumes `mysql_data` and `uploads`.

To use a **managed MySQL** instead (DigitalOcean, AWS RDS, PlanetScale-compatible…), remove the `db` service and set `DATABASE_URL` in `.env`. Add `?sslaccept=strict` when the provider requires SSL.

### Option B — Node.js + PM2 (no Docker)

```bash
npm ci
npm run db:deploy
npm run build
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
cd .next/standalone && PORT=3000 UPLOAD_DIR=/var/oortv/uploads pm2 start server.js --name oortv
```

### Domain, HTTPS and Cloudflare

1. Point your domain to the server and put **Nginx** (or Caddy) in front of port 3000:
   ```nginx
   server {
     server_name oortv.lk www.oortv.lk;
     client_max_body_size 12m;            # image uploads
     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```
   Get a free certificate with `certbot --nginx` (or use Cloudflare origin certificates).
2. In **Cloudflare**:
   - Set the DNS record to *Proxied* and SSL to *Full (strict)*.
   - Add a cache rule to **bypass cache** for `/admin*` and `/api/*`.
   - Images under `/media/*` and `/_next/static/*` are cached for a year automatically.

### Backups

```bash
# Daily database backup (crontab -e), keeps 14 days
0 3 * * * mysqldump --single-transaction -u oortv -p'PASSWORD' oortv | gzip > /backups/oortv-$(date +\%F).sql.gz && find /backups -name 'oortv-*.sql.gz' -mtime +14 -delete
# Images (local storage only)
30 3 * * * tar czf /backups/uploads-$(date +\%F).tgz -C /var/oortv uploads
```

With Docker, run `docker compose exec db mysqldump …` instead.

Copy the backups off the server (rclone to Google Drive, S3, etc.). Managed MySQL providers also have automatic backups.

**Restore:** `gunzip < oortv-2026-12-01.sql.gz | mysql -u oortv -p oortv`

---

## 4. SEO & performance

- Every page has a title, description, **Open Graph** and **Twitter card**, so links shared on Facebook or WhatsApp show the headline and image.
- Article pages include **NewsArticle** structured data.
- Feeds: `/sitemap.xml`, `/news-sitemap.xml` (Google News, last 48 h), `/rss.xml`, `/robots.txt`.
- Fast pages:
  - System fonts, so there is no font download.
  - Images are optimised by Next.js into AVIF/WebP at the right size.
  - The YouTube player only loads when *play* is pressed.
  - The breaking ticker is pure CSS.
- Accessibility:
  - Skip link, keyboard-friendly menus and video player.
  - Alt text on images and good colour contrast.
  - Every article sets `lang`/`dir` for the language it is written in.

## 5. Project structure

```
prisma/              schema.prisma, migrations, seed
src/app/(site)/      public website (home, news, category, tag, author, videos, search, contact, pages)
src/app/admin/       admin panel (login + panel pages)
src/app/api/         image upload, media library, view counter, health check
src/components/      site/ and admin/ components
src/lib/             database, auth, queries, server actions, languages, SEO, storage
src/lib/ui.ts        ← all English interface labels
```
