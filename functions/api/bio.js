import { validUsername, cleanBio, sha256, randomKey, json } from '../../lib/util.js';
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const username = String(b.username || '').trim().toLowerCase();
  if (!validUsername(username)) return json({ error: 'Page name: 3-20 letters, numbers, - or _. This name is invalid or reserved.' }, 400);
  const c = cleanBio(b, new URL(request.url).origin);
  if (c.error) return json({ error: c.error }, 400);
  const key = randomKey(), now = Date.now();
  const r = await env.DB.prepare('INSERT OR IGNORE INTO bios (username,display_name,bio,avatar,theme,links_json,socials_json,avatar_img,qr_center,edit_key_hash,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(username, c.name, c.bio, c.avatar, c.theme, JSON.stringify(c.links), JSON.stringify(c.socials), c.photo, c.qrCenter, await sha256(key), now, now).run();
  if (!r.meta.changes) return json({ error: 'That page name is already taken. Try another.' }, 409);
  return json({ username, key });
}
