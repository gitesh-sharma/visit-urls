import { SOCIALS } from './icons.js';
export const RESERVED = new Set(['qr','api','p','manage','create-bio','assets','admin','login','terms','privacy','report','about','contact','favicon.ico','robots.txt','sitemap.xml','index','index.html']);

const WORDS = ('apple tiger river cloud maple lotus mango pearl amber coral delta ember forest garden harbor island jungle kite lemon meadow nectar ocean pepper quartz raven sunny tulip velvet willow zephyr breeze candle dolphin eagle falcon ginger honey indigo jasmine koala lantern monsoon nimbus orchid panda quill rocket saffron thunder umbrella violet walnut yonder zebra blue green silver golden swift calm bright brave happy lucky').split(' ');

const pick = a => a[crypto.getRandomValues(new Uint32Array(1))[0] % a.length];

export const randomSlug = () => pick(WORDS) + '-' + pick(WORDS) + (Math.random() < 0.5 ? '' : Math.floor(10 + Math.random() * 90));

export const validSlug = s => /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(s) && !RESERVED.has(s);

const SHORTENERS = new Set(['bit.ly','tinyurl.com','t.co','goo.gl','is.gd','v.gd','cutt.ly','rebrand.ly','shorturl.at','tiny.cc','ow.ly','buff.ly','lnkd.in','rb.gy','t.ly','bl.ink','s.id','trib.al','shorte.st','adf.ly']);

export function validUrl(raw, origin) {
  if (typeof raw !== 'string' || raw.length > 2048) return null;
  let u;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (!['http:', 'https:'].includes(u.protocol)) return null;
  if (u.origin === origin || u.hostname === 'visit-urls.pages.dev') return null;
  if (u.username || u.password) return null;
  const h = u.hostname.toLowerCase().replace(/^www\./, '');
  if (SHORTENERS.has(h) || h === 'localhost' || !h.includes('.') || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.startsWith('[')) return null;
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
export const THEMES = { neon: ['#07090f', '#2df5c9', '#04110d'], ocean: ['#e3f2fd', '#0b5563', '#ffffff'], sunset: ['#fff1e0', '#d9480f', '#ffffff'], forest: ['#e8f5e9', '#2e7d32', '#ffffff'], night: ['#14202b', '#f2a900', '#14202b'], paper: ['#f7f5f0', '#1b1b1b', '#ffffff'] };
export const validUsername = s => /^[a-z0-9][a-z0-9_-]{1,18}[a-z0-9]$/.test(s) && !RESERVED.has(s);

export const PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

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
  const socials = [];
  for (const s of (Array.isArray(d.socials) ? d.socials : []).slice(0, 10)) {
    const p = s && SOCIALS[s.p];
    if (!p) return { error: 'Pick a social platform from the list.' };
    let v = String(s.url || '').trim();
    if (!v) continue;
    if (!/^https?:\/\//i.test(v) && p.base) v = p.base + v.replace(/^@/, '').replace(/\s+/g, '');
    const url = validUrl(v, origin);
    if (!url) return { error: `Check your ${p.name} username or link.` };
    socials.push({ p: s.p, url });
  }
  let photo = null;
  if (d.photo) {
    if (typeof d.photo !== 'string' || d.photo.length > 90000 || !PHOTO_RE.test(d.photo)) return { error: 'Photo must be a small JPEG. Try a different photo.' };
    photo = d.photo;
  }
  return {
    name, links, socials, photo, removePhoto: !!d.remove_photo,
    bio: String(d.bio || '').trim().slice(0, 200),
    avatar: [...String(d.avatar || '🙂').trim()].slice(0, 2).join('') || '🙂',
    theme: THEMES[d.theme] ? d.theme : 'ocean',
    qrCenter: ['logo', 'photo', 'none'].includes(d.qr_center) ? d.qr_center : 'logo'
  };
}

const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
// QR colours scan reliably only when the code is darker than its background with enough contrast.
export const goodContrast = (fg, bg) => { const a = lum(fg), b = lum(bg); return a < b && (b + 0.05) / (a + 0.05) >= 3; };
