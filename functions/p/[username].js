import { esc, THEMES } from '../../lib/util.js';

const H = { 'content-type': 'text/html;charset=utf-8', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'", 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };

export async function onRequestGet({ params, env, waitUntil }) {
  const u = String(params.username).toLowerCase();
  const r = await env.DB.prepare('SELECT * FROM bios WHERE username=?').bind(u).first();
  if (!r || r.disabled) return new Response('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Page not found</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>Page not found</h1><p>This page does not exist or was removed.</p><p><a href="/create-bio">Create your own page</a></p></div>', { status: 404, headers: H });
  waitUntil(env.DB.prepare('UPDATE bios SET views = views + 1 WHERE username=?').bind(u).run());
  const [bg, ac, bt] = THEMES[r.theme] || THEMES.ocean;
  const dark = r.theme === 'night';
  const fg = dark ? '#eef3f7' : '#12303a';
  const links = JSON.parse(r.links_json || '[]').map(l => `<a class="b" href="${esc(l.url)}" rel="nofollow noopener ugc" target="_blank">${esc(l.title)}</a>`).join('');
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(r.display_name)}</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:${bg};color:${fg};font:17px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;display:flex;flex-direction:column;align-items:center;padding:40px 18px 28px}
main{width:100%;max-width:520px;text-align:center}.av{font-size:56px;width:96px;height:96px;line-height:96px;border-radius:50%;background:${ac};margin:0 auto 14px;color:#fff}
h1{margin:0 0 6px;font-size:26px}p{margin:0 0 26px;opacity:.85}
.b{display:block;background:${ac};color:${dark ? '#14202b' : '#fff'};text-decoration:none;font-weight:600;padding:15px 18px;border-radius:14px;margin-bottom:12px;word-break:break-word}
.b:hover{filter:brightness(1.1)}.b:focus-visible{outline:3px solid ${fg};outline-offset:2px}
footer{margin-top:30px;font-size:14px;opacity:.75}footer a{color:inherit;margin:0 8px}</style></head><body><main><div class="av" aria-hidden="true">${esc(r.avatar)}</div><h1>${esc(r.display_name)}</h1><p>${esc(r.bio)}</p>${links}</main><footer><a href="/create-bio">Make your own page</a><a href="/report?t=${encodeURIComponent('/p/' + u)}">Report</a></footer></body></html>`, { headers: H });
}
