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

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const THEMES = { ocean: ['#e3f2fd', '#0b5563', '#ffffff'], sunset: ['#fff1e0', '#d9480f', '#ffffff'], forest: ['#e8f5e9', '#2e7d32', '#ffffff'], night: ['#14202b', '#f2a900', '#14202b'], paper: ['#f7f5f0', '#1b1b1b', '#ffffff'] };
export const validUsername = s => /^[a-z0-9][a-z0-9_-]{1,18}[a-z0-9]$/.test(s) && !RESERVED.has(s);

export function cleanBio(d, origin) {
  const name = String(d.display_name || '').trim().slice(0, 50);
  if (!name) return { error: 'Add a display name.' };
  const links = [];
  for (const l of (Array.isArray(d.links) ? d.links : []).slice(0, 20)) {
    const url = validUrl(l && l.url, origin), title = String((l && l.title) || '').trim().slice(0, 40);
    if (!url || !title) return { error: 'Every link needs a title and a valid http:// or https:// address.' };
    links.push({ title, url });
  }
  if (!links.length) return { error: 'Add at least one link.' };
  return {
    name, links,
    bio: String(d.bio || '').trim().slice(0, 200),
    avatar: [...String(d.avatar || '🙂').trim()].slice(0, 2).join('') || '🙂',
    theme: THEMES[d.theme] ? d.theme : 'ocean'
  };
}
