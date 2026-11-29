(function () {
  var b = document.querySelector('.mt'), n = document.getElementById('mn');
  if (!b || !n) return;
  function set(o) { n.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); }
  b.addEventListener('click', function (e) { e.stopPropagation(); set(!n.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!n.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); b.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 639) set(false); });
})();
