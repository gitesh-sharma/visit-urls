import { json } from '../../lib/util.js';
// Shows which protections are switched on. Returns only true/false, never secrets.
export const onRequestGet = ({ env }) => json({ ok: true, db: !!env.DB, turnstile: !!env.TURNSTILE_SECRET, safeBrowsing: !!env.SAFE_BROWSING_KEY });
