export const RESERVED = new Set(['api','p','manage','create-bio','assets','admin','login','terms','privacy','report','about','contact','favicon.ico','robots.txt','sitemap.xml','index','index.html']);

const WORDS = ('apple tiger river cloud maple lotus mango pearl amber coral delta ember forest garden harbor island jungle kite lemon meadow nectar ocean pepper quartz raven sunny tulip velvet willow zephyr breeze candle dolphin eagle falcon ginger honey indigo jasmine koala lantern monsoon nimbus orchid panda quill rocket saffron thunder umbrella violet walnut yonder zebra blue green silver golden swift calm bright brave happy lucky').split(' ');

const pick = a => a[crypto.getRandomValues(new Uint32Array(1))[0] % a.length];

export const randomSlug = () => pick(WORDS) + '-' + pick(WORDS) + (Math.random() < 0.5 ? '' : Math.floor(10 + Math.random() * 90));

export const validSlug = s => /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(s) && !RESERVED.has(s);

export function validUrl(raw, origin) {
  if (typeof raw !== 'string' || raw.length > 2048) return null;
  let u;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (!['http:', 'https:'].includes(u.protocol)) return null;
  if (u.origin === origin || u.hostname === 'visit-urls.pages.dev') return null;
  return u.href;
}

export async function sha256(t) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function randomKey() {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(20))].map(b => c[b % c.length]).join('');
}

export const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
