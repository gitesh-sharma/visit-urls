import { qrSvg } from '../../../lib/qr.js';
import { LOGO_URI } from '../../../lib/logo.js';

// Public QR image of a short link, using the owner's saved QR settings: /api/qr/<slug>.svg
export async function onRequestGet({ params, env, request }) {
  const slug = String(params.slug).toLowerCase().replace(/\.svg$/, '');
  const r = await env.DB.prepare('SELECT qr_json, qr_img, disabled, expires_at FROM links WHERE slug=?').bind(slug).first();
  if (!r || r.disabled || (r.expires_at && r.expires_at < Date.now())) return new Response('Not found', { status: 404 });
  let q = {}; try { q = JSON.parse(r.qr_json || '{}'); } catch {}
  const m = q.center || 'logo';
  const center = m === 'none' ? null : (m === 'photo' && r.qr_img ? { href: r.qr_img, round: true } : { href: LOGO_URI });
  const svg = qrSvg(`${new URL(request.url).origin}/${slug}`, { dark: q.fg || '#000000', light: q.bg || '#ffffff', center });
  return new Response(svg, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' } });
}
