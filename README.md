# visit-urls

Free URL shortener, link-in-bio pages and QR code generator. **No login, no sign-up, no payment.**
Runs entirely on Cloudflare's free tier at `https://visit-urls.pages.dev` (no custom domain needed).

Powered by [Sharmaji Technology Media](https://gitesh-sharma.github.io/en/org/index.html).

## What it does

| Feature | URL |
|---|---|
| URL shortener (home page) | `/` and short links at `/random-word` or `/custom-name` |
| Link-in-bio builder | `/create-bio` |
| Public bio page | `/p/username` |
| QR code generator | `/qr` |
| Manage (edit/delete/stats) | `/manage` |
| Report a link or page | `/report` |
| About, Rules and terms, Privacy | `/about`, `/terms`, `/privacy` |

### No login: how ownership works
Every short link and bio page gets a random **secret key**, shown once. Only a SHA-256 hash is stored.
The key is also saved in the creator's browser (`localStorage`) for convenience. Lost key = no edit access.

### Link-in-bio pages
- Display name, bio, 5+1 colour themes (Neon, Ocean, Sunset, Forest, Night, Paper), up to 20 links.
- **Profile photo upload:** cropped and compressed on the user's device to a 256 px JPEG (about 20-40 KB), stored in D1 and served from `/api/avatar/username`. No R2 needed. Falls back to an emoji avatar.
- **Social icons:** 15 real brand icons (Instagram, YouTube, Facebook, X, WhatsApp, Telegram, LinkedIn, GitHub, TikTok, Snapchat, Pinterest, Threads, Discord, Spotify, Twitch). Users type a username or a full link.
- Top-left: site logo (links to home). Top-right: **Share** button (Web Share API, falls back to copy link).
- Bottom-right on desktop: automatic **"View on mobile" QR code** for the page.
- Pages are rendered on the server, HTML-escaped, with a strict Content-Security-Policy and `noindex`.

### QR codes
- Generated on the server for bio pages (inline SVG, no JavaScript) and in the browser for `/qr`, the home page and the create-bio result.
- **Centre image options:** the site logo (default), the user's own photo/logo (uploaded on `/qr`, or the bio profile photo for bio pages), or blank.
- A centre image forces error-correction level H so the code still scans. Colour contrast is checked on `/qr`.
- `/qr` downloads PNG and SVG.
- Library: `qrcode-generator` (MIT), vendored in `lib/qrcode.js` and `public/assets/qr.js`.

## Tech
- Cloudflare **Pages** (static files in `public/`) plus **Pages Functions** (`functions/`)
- Cloudflare **D1** database `visit-urls-db`, binding `DB`
- Icons: Simple Icons (CC0) and Font Awesome Free brands (CC BY 4.0). Fonts: Bricolage Grotesque and Hind (Google Fonts).

## Project structure
```
public/                  static site (Pages build output)
  index.html             home + shortener
  create-bio.html        bio builder / editor (?edit=username)
  qr.html                QR generator
  manage.html  report.html  about.html  terms.html  privacy.html  404.html
  favicon.ico favicon.svg apple-touch-icon.png icon-192.png icon-512.png site.webmanifest
  assets/ style.css (dark neon theme)  app.js  qr.js  share.js
functions/
  [slug].js              short-link redirect (falls through to static pages)
  p/[username].js        server-rendered bio page
  api/ shorten.js bio.js manage.js check.js report.js avatar/[username].js
lib/  util.js (validation, themes, helpers)  icons.js  qr.js  qrcode.js
schema.sql  wrangler.toml
```

## Deploy
1. Push this repo to GitHub and connect it to a Cloudflare Pages project named `visit-urls`
   (build command: none, output directory: `public`).
2. Create the database: `npx wrangler d1 create visit-urls-db`, put its id in `wrangler.toml`
   (`database_id`). **The id must be a real UUID or the Functions deploy fails.**
3. Create tables: `npx wrangler d1 execute visit-urls-db --remote --file=schema.sql`
4. The `DB` binding comes from `wrangler.toml`. Push to deploy.

### Upgrading an existing database
New columns are added with `ALTER TABLE` (see the bottom of `schema.sql`). Already applied on the live database:
`avatar_img`, `socials_json`, `qr_center`.

## Reserved names
Short names and usernames cannot be: `qr api p manage create-bio assets admin login terms privacy report about contact` and a few file names (see `RESERVED` in `lib/util.js`).

## Free-tier limits to watch
Pages Functions about 100k requests/day (each redirect and bio view counts); D1 about 100k writes/day (click and view counters use writes).

## Not built yet
- Phase 3 abuse protection: Turnstile, rate limiting, Google Safe Browsing check. **Until then anyone can script unlimited links and pages.**
- Live preview in the bio builder; per-link click counts on bio pages.

## Changelog
- **2026-11-28** Phase 1-2: shortener, redirect handler, D1 schema, home page.
- **2026-11-28** All plan pages: bio builder and renderer, manage, report, about, terms, privacy, 404, API endpoints.
- **2026-11-28** Real social brand icons and profile photo upload for bio pages.
- **2026-11-28** Dark neon redesign and new Neon bio theme.
- **2026-11-28** Favicon set (ico, svg, apple-touch-icon, 192/512 PNG, web manifest); site logo now matches the favicon.
- **2026-11-28** Bio page: logo button, Share button, automatic desktop QR code. New `/qr` generator page. "Powered by Sharmaji Technology Media" footer. `qr` reserved.
- **2026-11-28** QR centre image: site logo by default, own photo, or blank (`/qr`, create-bio, bio pages). Added `qr_center` column. README rewritten.

> Rule for this project: update this README (features, structure, changelog) with every change.
