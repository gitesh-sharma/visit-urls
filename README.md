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
| Manage (edit link or page, QR code, delete, stats) with one secret key | `/manage` |
| Report a link or page | `/report` |
| Contact form | `/contact` |
| About, Terms, Privacy | `/about`, `/terms`, `/privacy` |

### No login: how ownership works
Every short link and bio page gets a random **secret key**, shown once. Only a SHA-256 hash is stored.
The key is also saved in the creator's browser (`localStorage`) for convenience. Lost key = no edit access.

### Link-in-bio pages
- Display name, bio, 5+1 colour themes (Neon, Ocean, Sunset, Forest, Night, Paper), up to 20 links.
- **Profile photo upload:** cropped and compressed on the user's device to a 256 px JPEG (about 20-40 KB), stored in D1 and served from `/api/avatar/username`. No R2 needed. Falls back to an emoji avatar.
- **Social icons:** 15 real brand icons (Instagram, YouTube, Facebook, X, WhatsApp, Telegram, LinkedIn, GitHub, TikTok, Snapchat, Pinterest, Threads, Discord, Spotify, Twitch). Users type a username or a full link.
- Top-left: site logo (links to home). Top-right: **Share** button (Web Share API, falls back to copy link).
- Automatic **"View on mobile" QR code** card, fixed bottom-right on desktop only (hidden on phones and tablets).
- Pages are rendered on the server, HTML-escaped, with a strict Content-Security-Policy and `noindex`.

### Manage QR codes with the same secret key
The `/manage` dropdown has four choices: Short link, QR code of a short link, Link-in-bio page, QR code of a link-in-bio page. The two QR choices open a QR-only view (no URL editor, no delete button).

`/manage` shows a QR section for both short links and bio pages. For a **short link** the owner can change the centre image (site logo, own photo, blank) and the QR colours, save them, and download PNG/SVG. The saved QR is also public at `/api/qr/<slug>.svg` (inline SVG, logo or photo embedded). For a **bio page** the owner can change the centre option (logo, profile photo, blank). Colours are checked server-side (darker code on a lighter background, contrast at least 3:1). Settings are stored in `links.qr_json` / `links.qr_img` and `bios.qr_center`.

### QR codes
- Generated on the server for bio pages (inline SVG, no JavaScript) and in the browser for `/qr`, the home page and the create-bio result.
- **Centre image options:** the site logo (default), the user's own photo/logo (uploaded on `/qr`, or the bio profile photo for bio pages), or blank.
- A centre image forces error-correction level H so the code still scans. Colour contrast is checked on `/qr`.
- `/qr` downloads PNG and SVG.
- Library: `qrcode-generator` (MIT), vendored in `lib/qrcode.js` and `public/assets/qr.js`.

## SEO and Google search
- `public/robots.txt` (allows everything except `/api/`, points to the sitemap) and `public/sitemap.xml` (home, create-bio, qr, about, terms, privacy).
- Every public page has a unique title and description, a canonical link, Open Graph and Twitter tags, and the share image `public/og-image.png`. The home page also has WebApplication JSON-LD.
- `/manage`, `/report`, `/404` and all `/p/username` bio pages are `noindex`. Short links are redirects and are not indexed.
- The Google Search Console verification tag is in the `<head>` of `public/index.html`. **Do not remove it**, or the site loses its verified status.
- **Get it into Google:** (1) open Google Search Console, choose "URL prefix" and enter `https://visit-urls.pages.dev/` (a "Domain" property needs DNS, which a pages.dev site does not have); (2) verify with the HTML tag method: paste the `<meta name="google-site-verification" ...>` tag into the `<head>` of `public/index.html` and deploy, or upload the HTML file Google gives you into `public/`; (3) Sitemaps: submit `sitemap.xml`; (4) URL Inspection: paste each main page and click "Request indexing"; (5) wait days to weeks and check with the search `site:visit-urls.pages.dev`. Bing Webmaster Tools can import the site from Search Console. Links from your other sites help Google find and trust the pages.

## Abuse protection (Phase 3)
- **Cloudflare Turnstile** on creating a short link, creating a bio page and sending a report (invisible unless Cloudflare needs a check). Server side: `verifyTurnstile` in `lib/guard.js`.
- **Per-IP rate limits** stored in D1 (`ratelimit` table, only a one-way hash of the IP, auto-cleaned): 30 links/day, 10 bio pages/day, 10 reports/day, 40 manage attempts/hour (stops secret-key guessing). Responds with HTTP 429.
- **Safer links:** other URL shorteners (bit.ly, tinyurl, t.co and more), raw IP addresses, `localhost` and links with a `user@` part are rejected, which stops redirect chains and look-alike tricks.
- **Google Safe Browsing** check on new and edited links, switched on only when the secret `SAFE_BROWSING_KEY` exists.
- **Same-origin check** on all POST APIs.
- `GET /api/health` shows `true/false` for `db`, `turnstile` and `safeBrowsing` (no secrets).
- **Contact form** (`/contact`): topic, optional name and email, message (10 to 2000 characters). Protected by Turnstile, a hidden honeypot field and a limit of 5 messages per network per day. Messages are stored in the D1 table `messages` (`status` starts as `new`). Read them in the Cloudflare dashboard (D1, `visit-urls-db`, table `messages`) or ask Claude to list them.
- Moderation without login: read the `reports` table in D1, then set `disabled=1` on the link or bio, or add a domain to `blocked_domains`.

## Secrets and variables (Pages project, not in the repo)
| Name | Needed | Purpose |
|---|---|---|
| `TURNSTILE_SECRET` | yes (already set) | Turnstile server check. Widget site key is public, in `public/assets/ts.js`. |
| `SAFE_BROWSING_KEY` | optional | Google Safe Browsing Lookup API key. |
| `KEY_SALT` | optional | Extra salt for the IP hash. |

## Tech
- Cloudflare **Pages** (static files in `public/`) plus **Pages Functions** (`functions/`)
- Cloudflare **D1** database `visit-urls-db`, binding `DB`
- Icons: Simple Icons (CC0) and Font Awesome Free brands (CC BY 4.0). Fonts (self-hosted in `public/assets/fonts/`, SIL Open Font License, no Google Fonts requests): Newsreader for headings and Hind for text.

## Project structure
```
public/                  static site (Pages build output)
  index.html             home + shortener
  robots.txt sitemap.xml og-image.png
  create-bio.html        bio builder / editor (?edit=username)
  qr.html                QR generator
  contact.html  manage.html  report.html  about.html  terms.html  privacy.html  404.html
  favicon.ico favicon.svg apple-touch-icon.png icon-192.png icon-512.png site.webmanifest
  assets/ style.css (dark neon theme)  app.js  nav.js (mobile menu)  qr.js  share.js  ts.js (Turnstile)
functions/
  [slug].js              short-link redirect (falls through to static pages)
  p/[username].js        server-rendered bio page
  api/ shorten.js bio.js manage.js check.js report.js contact.js health.js avatar/[username].js qr/[slug].js
lib/  util.js (validation, themes, helpers)  logo.js (logo data URI)  guard.js (Turnstile, rate limit, Safe Browsing)  icons.js  qr.js  qrcode.js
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
`bios.avatar_img`, `bios.socials_json`, `bios.qr_center`, `links.qr_json`, `links.qr_img`, and the `ratelimit` and `messages` tables.

## Reserved names
Short names and usernames cannot be (the `/api/...` routes are separate and never clash): `qr api p manage create-bio assets admin login terms privacy report about contact` and a few file names (see `RESERVED` in `lib/util.js`).

## Free-tier limits to watch
Pages Functions about 100k requests/day (each redirect and bio view counts); D1 about 100k writes/day (click and view counters use writes).

## Not built yet
- Safe Browsing stays off until `SAFE_BROWSING_KEY` is added.
- Live preview in the bio builder; per-link click counts on bio pages.

## Changelog
- **2026-11-28** Phase 1-2: shortener, redirect handler, D1 schema, home page.
- **2026-11-28** All plan pages: bio builder and renderer, manage, report, about, terms, privacy, 404, API endpoints.
- **2026-11-28** Real social brand icons and profile photo upload for bio pages.
- **2026-11-28** Dark neon redesign and new Neon bio theme.
- **2026-11-28** Favicon set (ico, svg, apple-touch-icon, 192/512 PNG, web manifest); site logo now matches the favicon.
- **2026-11-28** Bio page: logo button, Share button, automatic desktop QR code. New `/qr` generator page. "Powered by Sharmaji Technology Media" footer. `qr` reserved.
- **2026-11-28** QR centre image: site logo by default, own photo, or blank (`/qr`, create-bio, bio pages). Added `qr_center` column. README rewritten.

- **2026-11-28** Fonts: headings now use the serif Newsreader (closest free match to Claude's serif look), body stays Hind. Fonts are self-hosted, so pages make no requests to Google Fonts and the bio page CSP allows `font-src 'self'`.
- **2026-11-29** Bio page footer: "Powered by" line matches the other footer text (normal weight, no underline); footer links have no underline. QR stays desktop-only.
- **2026-11-29** Main site footer redesigned and made responsive: centred and stacked on phones (links never split mid-label, "Rules and terms" shortened to "Rules"), two-column on desktop (notes left, links right), calmer link colours, no bold or underline.
- **2026-11-29** Contact page (`/contact`) with `/api/contact`, new `messages` table, footer link, sitemap entry, and updates to About, Terms and Privacy. Footer switches to the two-column layout from 900 px wide to fit the extra link.
- **2026-11-29** Safe Browsing key added and working (`/api/health` shows `safeBrowsing: true`). Google Search Console verification tag added to the home page.
- **2026-11-29** Grammar: "terms" is lowercase inside sentences (the footer link and page title stay "Terms"). `/manage` dropdown now has "QR code of a short link" and "QR code of a link-in-bio page" (QR-only view). SEO: robots.txt, sitemap.xml, canonical and Open Graph tags, JSON-LD, share image, better titles and descriptions, noindex on manage, report and 404.
- **2026-11-29** Footer link renamed "Rules" to "Terms". Terms, Privacy and About pages rewritten to match the current features (QR codes and centre images, profile photos, social icons, share, Turnstile, rate limits, Safe Browsing, secret key, public vs private data). Manage page now also manages QR codes with the same secret key; new public `/api/qr/<slug>.svg`; new columns `links.qr_json`, `links.qr_img`.
- **2026-11-29** Header: links are a hamburger menu on phones (dropdown panel, closes on outside tap or Esc, works without JS as an inline row) and stay inline on desktop. Footer: fixed oversized gaps (a header `nav a` rule was also hitting the footer links), tighter link spacing, one line on desktop.
- **2026-11-28** Phase 3: Turnstile, D1 rate limits, URL hardening (no shortener chains, IPs, `user@` links), optional Safe Browsing, same-origin check, `/api/health`, privacy page update. New `ratelimit` table.

> Rule for this project: update this README (features, structure, changelog) with every change.
