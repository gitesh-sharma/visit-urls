import { sha256 } from './util.js';

export const ipOf = req => req.headers.get('cf-connecting-ip') || '';
export const sameOrigin = req => { const o = req.headers.get('origin'); return !o || o === new URL(req.url).origin; };

// Cloudflare Turnstile. If TURNSTILE_SECRET is not set the check is skipped (see /api/health).
export async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token || typeof token !== 'string' || token.length > 2048) return false;
  try {
    const f = new FormData();
    f.append('secret', env.TURNSTILE_SECRET); f.append('response', token); if (ip) f.append('remoteip', ip);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f });
    return !!(await r.json()).success;
  } catch { return true; }
}

// Per-IP counter in D1 (only a hash of the IP is stored). Returns false when the limit is reached.
export async function limit(env, request, action, max, windowSec) {
  const k = action + ':' + (await sha256(ipOf(request) + (env.KEY_SALT || 'visit-urls'))).slice(0, 24);
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare('SELECT n, reset FROM ratelimit WHERE k=?').bind(k).first();
  if (!row || row.reset < now) {
    await env.DB.prepare('INSERT OR REPLACE INTO ratelimit (k,n,reset) VALUES (?,1,?)').bind(k, now + windowSec).run();
    if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM ratelimit WHERE reset < ?').bind(now).run();
    return true;
  }
  if (row.n >= max) return false;
  await env.DB.prepare('UPDATE ratelimit SET n = n + 1 WHERE k=?').bind(k).run();
  return true;
}

// Google Safe Browsing Lookup API. Needs SAFE_BROWSING_KEY; without it nothing is checked.
export async function unsafeUrls(env, urls) {
  if (!env.SAFE_BROWSING_KEY || !urls.length) return false;
  try {
    const r = await fetch('https://safebrowsing.googleapis.com/v4/threatMatches:find?key=' + env.SAFE_BROWSING_KEY, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        client: { clientId: 'visit-urls', clientVersion: '1.0' },
        threatInfo: { threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'], platformTypes: ['ANY_PLATFORM'], threatEntryTypes: ['URL'], threatEntries: urls.slice(0, 100).map(url => ({ url })) }
      })
    });
    const d = await r.json();
    return !!(d.matches && d.matches.length);
  } catch { return false; }
}
