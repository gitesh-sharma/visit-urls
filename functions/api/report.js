import { json } from '../../lib/util.js';
import { sameOrigin, ipOf, verifyTurnstile, limit } from '../../lib/guard.js';
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  if (!sameOrigin(request)) return json({ error: 'Bad request.' }, 403);
  if (!(await verifyTurnstile(env, b.ts, ipOf(request)))) return json({ error: 'Verification failed. Refresh the page and try again.' }, 403);
  if (!(await limit(env, request, 'report', 10, 86400))) return json({ error: 'Too many reports from your network today.' }, 429);
  const target = String(b.target || '').trim().slice(0, 300), reason = String(b.reason || '').trim().slice(0, 600);
  if (!target || !reason) return json({ error: 'Tell us which link or page, and why.' }, 400);
  await env.DB.prepare('INSERT INTO reports (target,reason,created_at) VALUES (?,?,?)').bind(target, reason, Date.now()).run();
  return json({ ok: true });
}
