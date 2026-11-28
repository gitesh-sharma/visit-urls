import { randomSlug, validSlug, validUrl, sha256, randomKey, json } from '../../lib/util.js';
import { sameOrigin, ipOf, verifyTurnstile, limit, unsafeUrls } from '../../lib/guard.js';

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }

  if (!sameOrigin(request)) return json({ error: 'Bad request.' }, 403);
  if (!(await verifyTurnstile(env, b.ts, ipOf(request)))) return json({ error: 'Verification failed. Refresh the page and try again.' }, 403);
  if (!(await limit(env, request, 'link', 30, 86400))) return json({ error: 'Too many links from your network today. Please try again tomorrow.' }, 429);
  const origin = new URL(request.url).origin;
  const url = validUrl(b.url, origin);
  if (!url) return json({ error: 'Enter a valid link starting with http:// or https://. Other short links, IP addresses and links with a username in them are not allowed.' }, 400);
  if (await unsafeUrls(env, [url])) return json({ error: 'This link was flagged as unsafe and cannot be shortened.' }, 400);

  const host = new URL(url).hostname.replace(/^www\./, '');
  const blocked = await env.DB.prepare('SELECT 1 FROM blocked_domains WHERE domain = ?').bind(host).first();
  if (blocked) return json({ error: 'This website is not allowed.' }, 400);

  const key = randomKey();
  const keyHash = await sha256(key);
  const now = Date.now();
  const days = [1, 7, 30].includes(+b.days) ? +b.days : 0;
  const exp = days ? now + days * 864e5 : null;
  const insert = s => env.DB.prepare(
    'INSERT OR IGNORE INTO links (slug,url,edit_key_hash,created_at,expires_at) VALUES (?,?,?,?,?)'
  ).bind(s, url, keyHash, now, exp).run();

  let slug = (b.slug || '').trim().toLowerCase();
  if (slug) {
    if (!validSlug(slug)) return json({ error: 'Custom name: 3-30 letters, numbers or hyphens. This name is reserved or invalid.' }, 400);
    const r = await insert(slug);
    if (!r.meta.changes) return json({ error: 'That custom name is already taken. Try another.' }, 409);
  } else {
    let ok = false;
    for (let i = 0; i < 8 && !ok; i++) { slug = randomSlug(); ok = (await insert(slug)).meta.changes > 0; }
    if (!ok) return json({ error: 'Could not create a link. Please try again.' }, 500);
  }
  return json({ short: `${origin}/${slug}`, slug, key, expires_at: exp });
}
