(function () {
  var b = document.getElementById('sh'), t = document.getElementById('toast');
  if (!b) return;
  function show(m) { t.textContent = m; t.classList.add('on'); setTimeout(function () { t.classList.remove('on'); }, 2400); }
  b.addEventListener('click', async function () {
    var u = location.href.split('#')[0];
    try { if (navigator.share) { await navigator.share({ title: document.title, url: u }); return; } }
    catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); show('Link copied'); } catch (e) { show('Copy this link: ' + u); }
  });
})();
