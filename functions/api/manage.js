import { sha256, validUrl, cleanBio, goodContrast, json } from '../../lib/util.js';
import { sameOrigin, limit, unsafeUrls } from '../../lib/guard.js';
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'Bad request.' }, 403);
  if (!(await limit(env, request, 'manage', 40, 3600))) return json({ error: 'Too many attempts. Please try again in an hour.' }, 429);
  let b; try { b = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const link = b.type === 'link';
  if (!link && b.type !== 'bio') return json({ error: 'Bad request.' }, 400);
  const t = link ? 'links' : 'bios', col = link ? 'slug' : 'username';
  const id = String(b.id || '').trim().toLowerCase();
  const row = await env.DB.prepare(`SELECT * FROM ${t} WHERE ${col}=?`).bind(id).first();
  if (!row || row.edit_key_hash !== await sha256(String(b.key || '').trim())) return json({ error: 'The name or secret key is wrong.' }, 403);
  const origin = new URL(request.url).origin;
  if (b.action === 'delete') { await env.DB.prepare(`DELETE FROM ${t} WHERE ${col}=?`).bind(id).run(); return json({ ok: true }); }
  if (b.action === 'get') {
    const { edit_key_hash, avatar_img, ...pub } = row;
    if (link) { try { pub.qr = JSON.parse(row.qr_json || '{}'); } catch { pub.qr = {}; } delete pub.qr_json; }
    if (!link) { pub.links = JSON.parse(row.links_json || '[]'); pub.socials = JSON.parse(row.socials_json || '[]'); pub.has_photo = !!avatar_img; }
    return json(pub);
  }
  if (b.action === 'qr') {
    if (row.disabled) return json({ error: 'This was removed for breaking the terms and cannot be changed.' }, 403);
    const d = b.data || {}, mode = ['logo', 'photo', 'none'].includes(d.center) ? d.center : null;
    if (!mode) return json({ error: 'Pick an image option for the centre.' }, 400);
    if (!link) { await env.DB.prepare('UPDATE bios SET qr_center=? WHERE username=?').bind(mode, id).run(); return json({ ok: true }); }
    const hex = /^#[0-9a-fA-F]{6}$/, fg = hex.test(d.fg) ? d.fg.toLowerCase() : '#000000', bg = hex.test(d.bg) ? d.bg.toLowerCase() : '#ffffff';
    if (!goodContrast(fg, bg)) return json({ error: 'Use a darker QR colour on a lighter background, with strong contrast, so every phone can scan it.' }, 400);
    let img = null;
    if (mode === 'photo') {
      img = d.img || row.qr_img || null;
      if (!img) return json({ error: 'Upload a photo first, or choose another centre option.' }, 400);
      if (typeof img !== 'string' || img.length > 110000 || !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(img)) return json({ error: 'The photo must be a small PNG or JPEG.' }, 400);
    }
    await env.DB.prepare('UPDATE links SET qr_json=?, qr_img=? WHERE slug=?').bind(JSON.stringify({ center: mode, fg, bg }), img, id).run();
    return json({ ok: true });
  }
  if (b.action === 'update') {
    if (row.disabled) return json({ error: 'This was removed for breaking the rules and cannot be changed.' }, 403);
    if (link) {
      const url = validUrl(b.data && b.data.url, origin);
      if (!url) return json({ error: 'Enter a valid http:// or https:// link. Other short links and IP addresses are not allowed.' }, 400);
      if (await unsafeUrls(env, [url])) return json({ error: 'This link was flagged as unsafe.' }, 400);
      await env.DB.prepare('UPDATE links SET url=? WHERE slug=?').bind(url, id).run();
    } else {
      const c = cleanBio(b.data || {}, origin);
      if (c.error) return json({ error: c.error }, 400);
      if (await unsafeUrls(env, [...c.links, ...c.socials].map(l => l.url))) return json({ error: 'One of your links was flagged as unsafe.' }, 400);
      await env.DB.prepare('UPDATE bios SET display_name=?,bio=?,avatar=?,theme=?,links_json=?,socials_json=?,avatar_img=?,qr_center=?,updated_at=? WHERE username=?')
        .bind(c.name, c.bio, c.avatar, c.theme, JSON.stringify(c.links), JSON.stringify(c.socials), c.removePhoto ? null : (c.photo || row.avatar_img), c.qrCenter, Date.now(), id).run();
    }
    return json({ ok: true });
  }
  return json({ error: 'Bad request.' }, 400);
}
