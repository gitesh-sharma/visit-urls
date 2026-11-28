const page = (title, msg, status) => new Response(
  `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;background:#eef3f7;color:#12303a;text-align:center"><div><h1>${title}</h1><p>${msg}</p><p><a href="/">Make your own short link</a></p></div>`,
  { status, headers: { 'content-type': 'text/html;charset=utf-8' } });

export async function onRequestGet({ params, env, waitUntil }) {
  const slug = String(params.slug).toLowerCase();
  const row = await env.DB.prepare('SELECT url, expires_at, disabled FROM links WHERE slug = ?').bind(slug).first();
  if (!row) return page('Link not found', 'This short link does not exist.', 404);
  if (row.disabled || (row.expires_at && row.expires_at < Date.now()))
    return page('Link unavailable', 'This link has expired or was removed.', 410);
  waitUntil(env.DB.prepare('UPDATE links SET clicks = clicks + 1 WHERE slug = ?').bind(slug).run());
  return new Response(null, { status: 302, headers: { location: row.url, 'cache-control': 'no-store' } });
}
