# visit-urls

Free **URL shortener**, **link-in-bio pages** and **QR code generator**.
**No login, no sign-up, no payment.** Runs entirely on Cloudflare's free tier at **https://visit-urls.pages.dev** (no custom domain).

Powered by [Sharmaji Technology Media](https://gitesh-sharma.github.io/en/org/index.html).

> **Rule for this project:** update this README (features, structure, API, changelog) with every change.

---

## 1. Status (29 Nov 2026)

| Item | State |
|---|---|
| Live site | https://visit-urls.pages.dev (Cloudflare Pages, auto-deploys from GitHub `gitesh-sharma/visit-urls`, branch `main`) |
| Database | Cloudflare D1 `visit-urls-db`, binding `DB` |
| Turnstile (bot check) | On (`/api/health` shows `turnstile: true`) |
| Google Safe Browsing | On (`/api/health` shows `safeBrowsing: true`) |
| Google Search Console | Verified (tag in `public/index.html`). Sitemap submitted; Search Console first showed "Couldn't fetch", which is common for new sitemaps and usually clears in 1-2 days |
| Custom domain | None (uses `pages.dev`) |

---

## 2. Pages and routes

| What | URL | Indexed by Google |
|---|---|---|
| Home + URL shortener | `/` | yes |
| Short link | `/random-word` or `/custom-name` | no (redirect) |
| Link-in-bio builder / editor | `/create-bio` (edit: `/create-bio?edit=username`) | yes |
| Public bio page | `/p/username` | no (`noindex`) |
| QR code generator | `/qr` | yes |
| Manage (one secret key) | `/manage` | no |
| Report a link or page | `/report` | no |
| Contact form | `/contact` | yes |
| About, Terms, Privacy | `/about`, `/terms`, `/privacy` | yes |
| 404 page | any unknown path | no |

**Navigation:** header has Link in bio, QR code, Manage (a hamburger menu on phones, inline on desktop). Footer has About, Contact, QR code, Terms, Privacy, Report a link, plus "Powered by Sharmaji Technology Media".

---

## 3. Features

### 3.1 Short links
- Paste a long link, optionally pick a **custom name** (3-30 characters: `a-z`, `0-9`, `-`) and an **expiry** (never, 1, 7 or 30 days).
- Without a custom name a random name like `blue-tiger` or `lotus-amber42` is made from a built-in word list (8 retries on a clash).
- Result card shows the short link, a copy button, an open button, a **QR code** (site logo in the centre) and the **secret key**.
- Redirect is a `302` with `no-store`, so edits and deletes work at once. Clicks are counted in the background (`waitUntil`). Expired or disabled links show a "Link unavailable" page (`410`). Unknown names fall through to the 404 page.

### 3.2 Link-in-bio pages
- Fields: page name (3-20 characters: `a-z`, `0-9`, `-`, `_`), display name (50), bio (200), emoji avatar, **6 colour themes** (Neon, Ocean, Sunset, Forest, Night, Paper), up to **20 links** (title 40 characters + address), up to **10 social icons**.
- **Profile photo:** chosen on the user's device, cropped to a 256 px square JPEG (about 20-40 KB) in the browser, stored in D1 (`bios.avatar_img`), served from `/api/avatar/<username>`. No R2 or other paid storage. Falls back to the emoji.
- **Social icons:** 15 real brand icons (Instagram, YouTube, Facebook, X, WhatsApp, Telegram, LinkedIn, GitHub, TikTok, Snapchat, Pinterest, Threads, Discord, Spotify, Twitch). Users type a username (a base URL is added) or paste a full link. Discord and Spotify need a full link.
- **Public page** `/p/username` is rendered on the server: top-left site logo button (links home), top-right **Share** button (Web Share API, falls back to copying the link), avatar, name, bio, social icons, link buttons, footer ("Make your own page", "Report", "Powered by ...").
- **QR card:** a "View on mobile" QR code, fixed bottom-right, **desktop only** (hidden on phones and tablets). Its centre image follows the owner's choice.
- Security: strict Content-Security-Policy (`default-src 'none'; img-src 'self'; font-src 'self'; script-src 'self'; style-src 'unsafe-inline'`), everything HTML-escaped, `noindex`, `referrer-policy: no-referrer`, outbound links use `rel="nofollow noopener ugc"`.

### 3.3 QR codes
- **Generator `/qr`** (runs in the browser; the text typed there is not sent to the server): link or text up to 1000 characters, error-correction level, size (256 / 512 / 1024), QR colour and background (contrast must be at least 3:1 and the code darker than the background), **centre image**, download **PNG** or **SVG**.
- **Centre image options everywhere:** the site logo (default), the user's own photo or logo, or blank. A centre image always forces error-correction level **H**, and the centre plate covers about 24% of the code width, so it still scans (verified by decoding the output).
- Short-link QR: shown on creation; customised and saved in `/manage`; public image at **`/api/qr/<slug>.svg`** (inline SVG with the logo or photo embedded, 5-minute cache).
- Bio-page QR: generated on the server as inline SVG (no JavaScript).
- Library: `qrcode-generator` 2.0.4 (MIT), vendored as `lib/qrcode.js` (server) and inside `public/assets/qr.js` (browser, with helpers `drawQR`, `qrSvg`, `loadImg`).

### 3.4 Manage everything with one secret key (`/manage`)
Every short link and bio page gets a random **secret key** (20 characters) shown once. Only a SHA-256 hash is stored. The key is also remembered in the creator's browser (`localStorage`: `vu_keys` for links, `vu_bio_keys` for bios). **A lost key cannot be recovered.**

The dropdown has four choices:
1. **Short link:** change the destination, see clicks and expiry, edit the QR, delete.
2. **QR code of a short link:** QR-only view (centre image, colours, save, download, public QR address).
3. **Link-in-bio page:** edit (opens the builder), see views and link count, edit the QR centre, delete.
4. **QR code of a link-in-bio page:** QR-only view (centre: logo, profile photo, blank).

Disabled (removed) items can be viewed but not edited.

### 3.5 Report and Contact
- **`/report`:** address + reason, saved in the `reports` table. Turnstile + 10 per network per day.
- **`/contact`:** topic (General question, Feedback or suggestion, Problem with a link or page, Business or partnership, Other), optional name and email, message of 10-2000 characters, saved in the `messages` table (`status` starts as `new`). Turnstile, a hidden honeypot field, and 5 messages per network per day. There is no email delivery (no free service without a domain); messages are read from D1 (see section 9).

### 3.6 Design
- Dark "neon" theme (CSS variables in `public/assets/style.css`): background `#07090f`, accent neon mint `#2df5c9`, violet glow.
- Fonts are **self-hosted** in `public/assets/fonts/` (SIL Open Font License): **Newsreader** (serif, headings) and **Hind** (text). No requests to Google Fonts.
- Favicon set for Windows, Mac and phones: `favicon.ico` (16/32/48), `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`. The header logo is the same image.
- Responsive: hamburger menu below 640 px, stacked footer below 900 px, two-column footer from 900 px.

---

## 4. Abuse protection

| Protection | Where | Details |
|---|---|---|
| Cloudflare **Turnstile** | create short link, create bio page, report, contact | Invisible unless Cloudflare needs a check. Server check in `lib/guard.js` (`verifyTurnstile`). Skipped if `TURNSTILE_SECRET` is missing (see `/api/health`). |
| **Rate limits** per network | D1 table `ratelimit`, only a one-way hash of the IP | links 30/day, bio pages 10/day, reports 10/day, contact messages 5/day, manage attempts 40/hour (stops key guessing). HTTP `429` when exceeded. Old rows are cleaned up automatically. |
| **Link hardening** | `validUrl` in `lib/util.js` | Only `http(s)`. Rejects other URL shorteners (bit.ly, tinyurl, t.co and more), raw IP addresses, `localhost`, hosts without a dot, links with `user@` in them, and links to this site itself (no loops). |
| **Google Safe Browsing** | new and edited links, bio links and socials | Lookup API v4 (`threatMatches:find`) with the secret `SAFE_BROWSING_KEY`. If Google cannot be reached the check is skipped (fails open). |
| Same-origin check | all POST APIs | Rejects a foreign `Origin`. |
| Reserved names | short names and usernames | see section 8 |
| Moderation | by hand | see section 9 |

---

## 5. SEO and Google search
- `public/robots.txt`: allow all except `/api/`, points to the sitemap. `public/sitemap.xml`: `/`, `/create-bio`, `/qr`, `/about`, `/contact`, `/terms`, `/privacy`.
- Each public page has its own title and description, a canonical link, Open Graph and Twitter tags and the share image `public/og-image.png` (1200 x 630). The home page also has WebApplication JSON-LD.
- `/manage`, `/report`, `/404` and bio pages are `noindex`.
- The Google verification `<meta name="google-site-verification" ...>` tag is in the `<head>` of `public/index.html`. **Do not remove it.**
- How the site was added: Search Console, "URL prefix" property `https://visit-urls.pages.dev/` (a "Domain" property needs DNS, which pages.dev does not give), HTML tag verification, submit `sitemap.xml`, then URL Inspection, "Request indexing" for the main pages. Check progress with the search `site:visit-urls.pages.dev`. Indexing can take days to weeks. Links from other sites help.

---

## 6. Tech
- Cloudflare **Pages** (static files in `public/`) + **Pages Functions** (`functions/`) + **D1** (SQLite) + **Turnstile**.
- No framework and no build step: plain HTML, CSS and JavaScript.
- Icons: Simple Icons (CC0) and Font Awesome Free brands (CC BY 4.0, LinkedIn only). QR: `qrcode-generator` (MIT). Fonts: Newsreader and Hind (OFL).

### Project structure
```
public/                      static site (Pages build output)
  index.html                 home + shortener (+ Search Console tag, JSON-LD)
  create-bio.html            bio builder / editor
  qr.html                    QR generator
  manage.html  report.html  contact.html  about.html  terms.html  privacy.html  404.html
  robots.txt  sitemap.xml  og-image.png
  favicon.ico  favicon.svg  apple-touch-icon.png  icon-192.png  icon-512.png  site.webmanifest
  assets/
    style.css                dark neon theme + @font-face
    app.js                   helpers: $, api(), store(), copy()
    nav.js                   mobile hamburger menu
    qr.js                    QR library + drawQR / qrSvg / loadImg
    share.js                 bio page Share button
    ts.js                    Turnstile helper (public site key)
    fonts/                   Newsreader + Hind (woff2) and OFL licences
functions/
  [slug].js                  short-link redirect (falls through to static pages)
  p/[username].js            server-rendered bio page (with QR, share, icons)
  api/
    shorten.js  bio.js  manage.js  check.js  report.js  contact.js  health.js
    avatar/[username].js     profile photo (JPEG)
    qr/[slug].js             public QR image of a short link (SVG)
lib/
  util.js                    validation, themes, reserved names, contrast check
  guard.js                   Turnstile, rate limit, Safe Browsing, same-origin
  icons.js                   15 brand icon paths    logo.js   logo as a data URI
  qr.js                      server QR SVG          qrcode.js QR library (ESM)
schema.sql                   all tables + upgrade notes
wrangler.toml                Pages config and the D1 binding
```

---

## 7. Database (D1 `visit-urls-db`)

| Table | Columns |
|---|---|
| `links` | `slug` (PK), `url`, `edit_key_hash`, `clicks`, `created_at`, `expires_at`, `disabled`, `qr_json`, `qr_img` |
| `bios` | `username` (PK), `display_name`, `bio`, `avatar`, `theme`, `links_json`, `socials_json`, `avatar_img`, `qr_center`, `edit_key_hash`, `views`, `created_at`, `updated_at`, `disabled` |
| `reports` | `id`, `target`, `reason`, `created_at` |
| `messages` | `id`, `topic`, `name`, `email`, `message`, `created_at`, `status` |
| `blocked_domains` | `domain` (PK) |
| `ratelimit` | `k` (PK), `n`, `reset` |

All columns above already exist on the live database. For a fresh database run `schema.sql`; for an older one use the commented `ALTER TABLE` lines at the bottom of `schema.sql`.

---

## 8. API reference
All POST bodies are JSON. Errors are `{ "error": "..." }`.

| Method and path | Purpose | Notes |
|---|---|---|
| `POST /api/shorten` | create a short link | body `url`, `slug?`, `days?` (1, 7, 30), `ts` (Turnstile). Returns `short`, `slug`, `key`. 400 / 403 / 409 (name taken) / 429 |
| `POST /api/bio` | create a bio page | body `username`, `display_name`, `bio`, `avatar`, `theme`, `links[]`, `socials[]`, `photo` (JPEG data URL), `qr_center`, `ts`. Returns `username`, `key` |
| `POST /api/manage` | owner actions | body `type` (`link` or `bio`), `id`, `key`, `action`: `get`, `update` (link URL, or the whole bio), `qr` (QR settings), `delete`. 403 for a wrong name or key. 40 per hour per network |
| `GET /api/check?type=slug\|username&v=` | is a name free | returns `available`, `reason` |
| `POST /api/report` | report | `target`, `reason`, `ts` |
| `POST /api/contact` | contact message | `topic`, `name?`, `email?`, `message`, `website` (honeypot), `ts` |
| `GET /api/health` | which protections are on | `ok`, `db`, `turnstile`, `safeBrowsing` (true/false only) |
| `GET /api/avatar/<username>` | profile photo | JPEG, 1 hour cache |
| `GET /api/qr/<slug>.svg` | QR image of a short link | SVG, 5 minute cache, 404 if missing, expired or disabled |

**Reserved names** (cannot be a short name or username): `qr api p manage create-bio assets admin login terms privacy report about contact index index.html favicon.ico robots.txt sitemap.xml`. Any name with a `.` is treated as a file.

---

## 9. Running the site

### Deploy
1. GitHub repo `gitesh-sharma/visit-urls`, connected to a Cloudflare Pages project named `visit-urls`: build command none, output directory `public`.
2. `wrangler.toml` holds the D1 binding. `database_id` must be the real database UUID: `144e29a3-3894-4f3a-bd4a-5c4d74c67900`. A placeholder here makes the Functions deploy fail with "Invalid database UUID".
3. Push to `main` and Cloudflare deploys in about a minute. After a deploy open `/api/health` and check it.
4. Uploading through the GitHub web page works: keep the folder structure and replace files with the same name.

### Secrets (Pages project, never in the repo)
| Name | Purpose | State |
|---|---|---|
| `TURNSTILE_SECRET` | Turnstile server check (the site key is public, in `public/assets/ts.js`; widget `visit-urls` in the Cloudflare account) | set |
| `SAFE_BROWSING_KEY` | Google Safe Browsing Lookup API key (restrict the key to the Safe Browsing API in Google Cloud) | set |
| `KEY_SALT` | extra salt for the IP hash | optional, not set |

A new or changed secret only takes effect on the **next deployment**, so retry the latest deployment after changing one.

### Moderation and messages (run in the Cloudflare D1 console, or `npx wrangler d1 execute visit-urls-db --remote --command "..."`)
```sql
SELECT * FROM reports ORDER BY created_at DESC LIMIT 50;
SELECT id, topic, name, email, message FROM messages WHERE status='new' ORDER BY created_at DESC;
UPDATE messages SET status='done' WHERE id=1;
UPDATE links SET disabled=1 WHERE slug='bad-link';
UPDATE bios  SET disabled=1 WHERE username='badpage';
INSERT INTO blocked_domains (domain) VALUES ('bad-site.com');
```
Claude can also list reports and messages or disable items on request.

### Free-tier limits to watch
Pages Functions about 100,000 requests per day (every redirect, bio view and API call counts). D1 about 100,000 writes per day (click counters, view counters and rate-limit counters use writes) and 5 GB storage.

### Troubleshooting
| Problem | Fix |
|---|---|
| Deploy says "Invalid database UUID" | put the real id in `wrangler.toml` |
| `/api/health` shows `turnstile: false` or `safeBrowsing: false` | the secret is missing or was added after the last deploy: add it, then retry the deployment |
| Old icon or style after a deploy | hard refresh (`Ctrl + Shift + R`); browsers cache favicons for a long time |
| A short link says "Link not found" | the name does not exist, or the file has a `.` in it |
| Forms say "Verification failed" | reload the page; ad blockers can block the Turnstile script |
| Sitemap "Couldn't fetch" in Search Console | wait 1-2 days; check `/sitemap.xml` opens in a browser |

---

## 10. Known limits
- No accounts, so a lost secret key cannot be recovered and anyone who has the key controls the item.
- Rate limits are per network: many people behind one shared IP share a limit.
- Turnstile is skipped if its secret is missing, and Safe Browsing is skipped if Google cannot be reached (both by design, so the site never locks everyone out).
- Photos live in D1, so they are kept small (256 px JPEG).
- The bio-page QR is hidden on phones and tablets by design.
- There is no email delivery for contact messages and no admin page; messages and reports are read from D1.
- No automated test suite. Checks so far were done by running the code against a fake database and in a simulated browser, plus manual use. There is no local dev setup documented because it has not been tried.

## 11. Ideas, not built yet
Live preview in the bio builder; per-link click counts on bio pages; a small admin page for reports and messages; email notification for new contact messages; editing a link's expiry; a custom domain; Hindi and English switch.

---

## 12. Changelog
**28 Nov 2026**
- Phase 1-2: shortener, redirect handler, D1 schema, home page.
- All pages from the plan: bio builder and renderer, manage, report, about, terms, privacy, 404, API endpoints.
- Real social brand icons and profile photo upload for bio pages.
- Dark neon redesign and the Neon bio theme.
- Favicon set (ico, svg, apple-touch-icon, 192/512 PNG, web manifest); the site logo now matches the favicon.
- Bio page: logo button, Share button, automatic desktop QR code. New `/qr` generator. "Powered by Sharmaji Technology Media" footer. `qr` reserved.
- QR centre image: site logo by default, own photo, or blank (`/qr`, create-bio, bio pages). New `bios.qr_center` column.
- Phase 3 protection: Turnstile, D1 rate limits, link hardening, optional Safe Browsing, same-origin check, `/api/health`, `ratelimit` table.
- Fonts: Newsreader for headings and Hind for text, self-hosted (no Google Fonts requests).

**29 Nov 2026**
- Bio page: "Powered by" line matches the other footer text, footer links without underline, QR stays desktop-only.
- Site footer redesigned and made responsive; header links become a hamburger menu on phones; fixed oversized footer gaps (a header `nav a` rule was also hitting the footer links).
- Footer link renamed from "Rules" to "Terms". Terms, Privacy and About rewritten to match the current features.
- `/manage` also manages QR codes with the same key (four dropdown choices, QR-only view); new public `/api/qr/<slug>.svg`; new columns `links.qr_json`, `links.qr_img`.
- Grammar: "terms" is lowercase inside sentences (the footer link and page title stay "Terms").
- SEO: robots.txt, sitemap.xml, canonical and Open Graph tags, JSON-LD, share image, better titles and descriptions, `noindex` on manage, report and 404.
- Safe Browsing key added and working; Google Search Console verification tag added and verified; sitemap submitted.
- Contact page (`/contact`), `/api/contact`, `messages` table, footer link, sitemap entry, and updates to About, Terms and Privacy. Footer uses the two-column layout from 900 px.
- README rewritten in full.
