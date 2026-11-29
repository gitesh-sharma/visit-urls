import { esc, THEMES } from '../../lib/util.js';
import { ICONS, SOCIALS } from '../../lib/icons.js';
import { qrSvg } from '../../lib/qr.js';

const H = { 'content-type': 'text/html;charset=utf-8', 'content-security-policy': "default-src 'none'; img-src 'self'; font-src 'self'; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'", 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
const COMPANY = 'https://gitesh-sharma.github.io/en/org/index.html';

export async function onRequestGet({ request, params, env, waitUntil }) {
  const u = String(params.username).toLowerCase();
  const r = await env.DB.prepare('SELECT display_name,bio,avatar,theme,links_json,socials_json,qr_center,updated_at,disabled,avatar_img IS NOT NULL AS has_img FROM bios WHERE username=?').bind(u).first();
  if (!r || r.disabled) return new Response('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Page not found</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>Page not found</h1><p>This page does not exist or was removed.</p><p><a href="/create-bio">Create your own page</a></p></div>', { status: 404, headers: H });
  waitUntil(env.DB.prepare('UPDATE bios SET views = views + 1 WHERE username=?').bind(u).run());
  const pageUrl = `${new URL(request.url).origin}/p/${u}`;
  const [bg, ac] = THEMES[r.theme] || THEMES.ocean;
  const dark = r.theme === 'night' || r.theme === 'neon';
  const fg = dark ? '#eef3f7' : '#12303a', on = dark ? '#14202b' : '#fff';
  const links = JSON.parse(r.links_json || '[]').map(l => `<a class="b" href="${esc(l.url)}" rel="nofollow noopener ugc" target="_blank">${esc(l.title)}</a>`).join('');
  const soc = JSON.parse(r.socials_json || '[]').filter(s => ICONS[s.p]).map(s => `<a class="s" href="${esc(s.url)}" rel="nofollow noopener ugc" target="_blank" aria-label="${esc(SOCIALS[s.p].name)}"><svg viewBox="${ICONS[s.p].vb}" fill="currentColor" aria-hidden="true"><path d="${ICONS[s.p].d}"/></svg></a>`).join('');
  const av = r.has_img ? `<img class="av" src="/api/avatar/${encodeURIComponent(u)}?v=${r.updated_at}" alt="">` : `<div class="av" aria-hidden="true">${esc(r.avatar)}</div>`;
  const qc = r.qr_center || 'logo';
  const center = qc === 'none' ? null : (qc === 'photo' && r.has_img ? { href: `/api/avatar/${encodeURIComponent(u)}?v=${r.updated_at}`, round: true } : { href: '/favicon.svg' });
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>${esc(r.display_name)}</title><style>
@font-face{font-family:Newsreader;font-weight:700;font-display:swap;src:url(/assets/fonts/newsreader-latin-700-normal.woff2) format('woff2')}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:${bg};color:${fg};font:17px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;display:flex;flex-direction:column;align-items:center;padding:20px 18px 28px}
.top{width:100%;max-width:520px;display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.tb{width:44px;height:44px;border:0;border-radius:50%;background:rgba(128,128,128,.22);color:inherit;display:grid;place-items:center;cursor:pointer;text-decoration:none}.tb:hover{background:rgba(128,128,128,.34)}.tb:focus-visible{outline:3px solid ${fg};outline-offset:2px}
.tb img{width:28px;height:28px;border-radius:8px}.tb svg{width:22px;height:22px}
main{width:100%;max-width:520px;text-align:center}.av{display:block;object-fit:cover;font-size:56px;width:96px;height:96px;line-height:96px;border-radius:50%;background:${ac};margin:0 auto 14px;color:${on}}
h1{margin:0 0 6px;font-size:32px;line-height:1.15;font-family:Newsreader,Georgia,'Times New Roman',serif;font-weight:700}p{margin:0 0 20px;opacity:.85}.soc{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:0 0 24px}
.s{width:46px;height:46px;border-radius:50%;background:${ac};color:${on};display:grid;place-items:center}.s svg{width:22px;height:22px}.s:focus-visible,.b:focus-visible{outline:3px solid ${fg};outline-offset:2px}
.b{display:block;background:${ac};color:${on};text-decoration:none;font-weight:600;padding:15px 18px;border-radius:14px;margin-bottom:12px;word-break:break-word}.b:hover{filter:brightness(1.1)}
footer{margin-top:26px;font-size:14px;font-weight:400;opacity:.8;text-align:center}footer a{color:inherit;margin:0 8px;font-weight:400;text-decoration:none}footer a:hover{opacity:.7}footer a:focus-visible{outline:3px solid ${fg};outline-offset:2px;border-radius:4px}footer .pw{margin:10px 0 0;font-size:inherit;font-weight:400}footer .pw a{margin:0}
.qr{display:none;background:#fff;color:#111;border-radius:16px;padding:10px 10px 8px;text-align:center;font-size:13px;font-weight:600;box-shadow:0 8px 30px rgba(0,0,0,.25)}.qr svg{display:block;width:100%;height:auto;margin-top:6px;border-radius:6px}
@media(min-width:901px) and (hover:hover){.qr{display:block;position:fixed;right:20px;bottom:20px;width:150px}}
#toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);background:#111;color:#fff;padding:10px 16px;border-radius:999px;font-size:15px;opacity:0;pointer-events:none;transition:all .2s;max-width:90vw}#toast.on{opacity:1;transform:translate(-50%,0)}
</style></head><body>
<div class="top"><a class="tb" href="/" aria-label="Visit URLs home"><img src="/favicon.svg" alt=""></a><button class="tb" id="sh" type="button" aria-label="Share this page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></button></div>
<main>${av}<h1>${esc(r.display_name)}</h1><p>${esc(r.bio)}</p>${soc ? `<div class="soc">${soc}</div>` : ''}${links}</main>
<aside class="qr" aria-label="QR code for this page"><span>View on mobile</span>${qrSvg(pageUrl, { center })}</aside>
<footer><a href="/create-bio">Make your own page</a><a href="/report?t=${encodeURIComponent('/p/' + u)}">Report</a><p class="pw">Powered by <a href="${COMPANY}">Sharmaji Technology Media</a></p></footer>
<div id="toast" role="status" aria-live="polite"></div><script src="/assets/share.js"></script></body></html>`, { headers: H });
}
