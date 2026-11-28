import { validSlug, validUsername, json } from '../../lib/util.js';
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), v = (u.searchParams.get('v') || '').toLowerCase();
  const bio = u.searchParams.get('type') === 'username';
  if (!(bio ? validUsername(v) : validSlug(v))) return json({ available: false, reason: bio ? '3-20 letters, numbers, - or _. This name is invalid or reserved.' : '3-30 letters, numbers or hyphens. This name is invalid or reserved.' });
  const row = await env.DB.prepare(bio ? 'SELECT 1 FROM bios WHERE username=?' : 'SELECT 1 FROM links WHERE slug=?').bind(v).first();
  return json({ available: !row, reason: row ? 'Already taken.' : '' });
}
