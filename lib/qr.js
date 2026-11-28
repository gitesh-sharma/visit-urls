import qrcode from './qrcode.js';

// Returns an inline SVG string for a QR code. Works inside the Worker (no JS needed in the browser).
export function qrSvg(text, { dark = '#000', light = '#fff', level = 'M', margin = 2 } = {}) {
  const q = qrcode(0, level);
  q.addData(String(text));
  q.make();
  const n = q.getModuleCount(), size = n + margin * 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + margin} ${r + margin}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${size}" height="${size}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
