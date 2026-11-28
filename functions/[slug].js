import { RESERVED } from '../lib/util.js';

const gone = () => new Response('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Link unavailable</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>Link unavailable</h1><p>This link has expired or was removed.</p><p><a href="/">Make your own short link</a></p></div>', { status: 410, headers: { 'content-type': 'text/html;charset=utf-8' } });

export async function onRequestGet({ params, env, waitUntil, next }) {
  const slug = String(params.slug).toLowerCase();
  if (RESERVED.has(slug) || slug.includes('.')) return next();
  const row = await env.DB.prepare('SELECT url, expires_at, disabled FROM links WHERE slug = ?').bind(slug).first();
  if (!row) return next();
  if (row.disabled || (row.expires_at && row.expires_at < Date.now())) return gone();
  waitUntil(env.DB.prepare('UPDATE links SET clicks = clicks + 1 WHERE slug = ?').bind(slug).run());
  return new Response(null, { status: 302, headers: { location: row.url, 'cache-control': 'no-store' } });
}
