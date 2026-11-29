import { json } from '../../lib/util.js';
import { sameOrigin, ipOf, verifyTurnstile, limit } from '../../lib/guard.js';

const TOPICS = ['General question', 'Feedback or suggestion', 'Problem with a link or page', 'Business or partnership', 'Other'];

export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  if (!sameOrigin(request)) return json({ error: 'Bad request.' }, 403);
  if (b.website) return json({ ok: true }); // hidden field filled in by bots: pretend it worked
  if (!(await verifyTurnstile(env, b.ts, ipOf(request)))) return json({ error: 'Verification failed. Refresh the page and try again.' }, 403);
  if (!(await limit(env, request, 'contact', 5, 86400))) return json({ error: 'You have sent several messages today. Please try again tomorrow.' }, 429);
  const topic = TOPICS.includes(b.topic) ? b.topic : 'Other';
  const name = String(b.name || '').trim().slice(0, 80), email = String(b.email || '').trim().slice(0, 120), message = String(b.message || '').trim();
  if (message.length < 10) return json({ error: 'Please write a message of at least 10 characters.' }, 400);
  if (message.length > 2000) return json({ error: 'Your message is too long. Please keep it under 2000 characters.' }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'That email address does not look right. Fix it or leave it empty.' }, 400);
  await env.DB.prepare('INSERT INTO messages (topic,name,email,message,created_at) VALUES (?,?,?,?,?)').bind(topic, name, email, message, Date.now()).run();
  return json({ ok: true });
}
