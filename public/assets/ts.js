// Cloudflare Turnstile helper. The site key is public.
var TS = { key: '0x4AAAAAAGXWsIudZMddUF3X', tok: '', id: null };
function tsInit() {
  if (!window.turnstile || TS.id !== null || !document.getElementById('ts')) return;
  TS.id = turnstile.render('#ts', { sitekey: TS.key, appearance: 'interaction-only', callback: function (t) { TS.tok = t; }, 'expired-callback': function () { TS.tok = ''; }, 'error-callback': function () { TS.tok = ''; } });
}
window.onloadTurnstileCallback = tsInit;
async function tsToken() {
  for (var i = 0; i < 60 && !TS.tok; i++) { tsInit(); await new Promise(function (r) { setTimeout(r, 200); }); }
  var t = TS.tok; TS.tok = '';
  if (window.turnstile && TS.id !== null) turnstile.reset(TS.id);
  return t;
}
