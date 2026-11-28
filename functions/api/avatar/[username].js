export async function onRequestGet({ params, env }) {
  const r = await env.DB.prepare('SELECT avatar_img, disabled FROM bios WHERE username=?').bind(String(params.username).toLowerCase()).first();
  if (!r || !r.avatar_img || r.disabled) return new Response(null, { status: 404 });
  const bin = Uint8Array.from(atob(r.avatar_img.split(',')[1]), c => c.charCodeAt(0));
  return new Response(bin, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' } });
}
