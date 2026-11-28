import qrcode from './qrcode.js';

// Inline SVG QR code. Optional centre image: { href, round }. A centre image forces the highest error correction.
export function qrSvg(text, { dark = '#000', light = '#fff', level = 'M', margin = 2, center = null } = {}) {
  const q = qrcode(0, center ? 'H' : level);
  q.addData(String(text));
  q.make();
  const n = q.getModuleCount(), z = n + margin * 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + margin} ${r + margin}h1v1h-1z`;
  let mid = '';
  if (center && center.href) {
    const p = z * 0.24, a = (z - p) / 2, pad = p * 0.1, im = p - pad * 2, ra = center.round ? im / 2 : im * 0.18;
    mid = `<rect x="${a}" y="${a}" width="${p}" height="${p}" rx="${p * 0.2}" fill="${light}"/><clipPath id="qc"><rect x="${a + pad}" y="${a + pad}" width="${im}" height="${im}" rx="${ra}"/></clipPath><image href="${center.href}" x="${a + pad}" y="${a + pad}" width="${im}" height="${im}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qc)"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${z} ${z}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${z}" height="${z}" fill="${light}"/><path d="${d}" fill="${dark}"/>${mid}</svg>`;
}
