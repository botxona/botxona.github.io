// Botning logosi, salomlashuv rasmi va mahsulot kartasi. Hammasi shu yerda chiziladi: internet ham, tayyor rasm ham kerak emas.
export const USLUB = 8;
// 24x24 to'rdagi chiziqli belgilar
const B = {
  '💐': 'M12 13c-3.500 0-5.500-2.200-5.500-5.500V3l3 2.500L12 2.500l2.500 3 3-2.500v4.500C17.500 10.800 15.500 13 12 13zM12 13v9M12 20.500c-.5-3-2.700-4.800-6-4.800 0 3 2.500 4.800 6 4.800zM12 20.500c.5-3 2.700-4.800 6-4.800 0 3-2.500 4.800-6 4.800z',
  '👕': 'M8 3 2.500 6l2 5L7 10v11h10V10l2.500 1 2-5L16 3c-.8 2.700-7.200 2.700-8 0z',
  '🍔': 'M3.500 10.500C3.500 2.500 20.500 2.500 20.500 10.500zM3 14c2 2 4 2 6 0s4 2 6 0 4 2 6 0M4 17.500h16c0 2-1.300 3-3 3H7c-1.700 0-3-1-3-3zM9 7.500h.01M13 6.500h.01M16 8h.01',
  '💄': 'M8.500 12V7.500L15.500 3v9M7.500 12h9v3.500h-9zM6 15.500h12V21H6z',
  '🎧': 'M4 15v-3a8 8 0 0 1 16 0v3M4 14h3.500v7H6a2 2 0 0 1-2-2zM20 14h-3.500v7H18a2 2 0 0 0 2-2z',
  '🛍': 'M5 8h14l1.200 13H3.800zM8.500 11V6.500a3.500 3.500 0 0 1 7 0V11',
  '🎂': 'M4 21v-7.500a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V21M2.500 21h19M4 16c2.700 2.500 5.300-1.500 8 0s5.300 2 8 0M8 11.500V8M12 11.500V8M16 11.500V8M8 5v.01M12 4.500v.01M16 5v.01',
  '📚': 'M12 6.500C10 4.500 6.500 4 3 4.500V19c3.500-.500 7 0 9 2 2-2 5.500-2.500 9-2V4.500c-3.500-.500-7 0-9 2zM12 6.500V21',
  '💈': 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.300 8 21 19M8.300 16 21 5',
  '💅': 'M11 3c.8 5.500 2.500 7.200 8 8-5.500.8-7.200 2.500-8 8-.8-5.500-2.500-7.200-8-8 5.500-.8 7.200-2.500 8-8zM19 16.500v5M16.500 19h5M19 3v3M17.500 4.500h3',
  '🩺': 'M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.500 4.700 4.700 0 0 1 9.500 1.500c0 3.500-2.500 7-9.500 12zM6 11.500h3l1.500-3 3 6 1.500-3h3',
  '🔧': 'M20.500 6.500 17 10l-3-3 3.500-3.500a5.500 5.500 0 0 0-7 7L3.500 17.500a2.100 2.100 0 0 0 3 3l7-7a5.500 5.500 0 0 0 7-7z',
  '🎓': 'M12 4 1.500 9.500 12 15l10.500-5.500zM6 12v5c3 3 9 3 12 0v-5M22.500 9.500V16',
  '📅': 'M4 5.500h16V21H4zM4 10h16M8 3v4.500M16 3v4.500M8.500 15.500l2.500 2.500 4.500-4.500',
  '🦷': 'M12 5.500C9.500 3.500 4.500 3 4 8c-.3 3.500 1.500 5 2 8 .4 2.500.7 5 2 5 2 0 1.500-6 4-6s2 6 4 6c1.300 0 1.600-2.500 2-5 .5-3 2.300-4.500 2-8-.5-5-5.500-4.500-8-2.500z',
  '🏋': 'M8 12h8M5 6.500h3v11H5zM16 6.500h3v11h-3zM2 9.500v5M22 9.500v5',
  '🛠': 'M13.500 7 4 16.500a2 2 0 0 0 3 3L16.500 10M11 4.500C14 2.500 17 3 19 5l2.500 2.500-4 4L11 5z',
  '💼': 'M3 7.500h18V20H3zM8.500 7.500V4h7v3.500M3 12.500c5.500 2.700 12.500 2.700 18 0M12 13v2.500',
  '📝': 'M5 4h14v17.500H5zM9 2.500h6V6H9zM8.500 11h7M8.500 14.500h7M8.500 18h4',
  '🏠': 'M2.500 11.500 12 3l9.500 8.500M5 9.500V21h14V9.500M9.500 21v-6.500h5V21',
  '🚕': 'M3 17.500v-5l2.500-1L7.500 6h9l2 5.500 2.500 1v5zM5.500 11.500h13M9.500 6V3.500h5V6M7.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  '🐾': 'M12 12c-3 0-5.500 3.500-5.500 6 0 3.500 3.500 2 5.500 2s5.500 1.500 5.500-2c0-2.500-2.500-6-5.500-6zM4.500 12a1.800 2.300 0 1 0 0-.01M9 7a1.800 2.500 0 1 0 0-.01M15 7a1.800 2.500 0 1 0 0-.01M19.500 12a1.800 2.300 0 1 0 0-.01',
  '✈': 'M21.500 2.500 2.500 10l7 3.500 3.500 7zM9.500 13.500l12-11',
  '🎮': 'M7.500 7h9a5.500 5.500 0 0 1 5.500 5.500c0 6-3.500 6.500-5.500 3.500h-9C5.500 19 2 18.500 2 12.500A5.500 5.500 0 0 1 7.500 7zM8 10v4M6 12h4M15.500 11h.01M17.500 13h.01',
  '📁': 'M3 19.500v-14h6.500l2 2.500H21v11.500zM10 11l5 2.900-5 2.900z', '🔒': 'M5 10.500h14V21H5zM8 10.500V7a4 4 0 0 1 8 0v3.500M12 14.500v2.500', '🛡': 'M12 2.500 4 5.500V11c0 5 3.300 8.500 8 10.500 4.700-2 8-5.500 8-10.500V5.500zM8.500 11.500l2.500 2.500 4.500-4.500',
  '🌍': 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9c-3-2.500-4-5.500-4-9s1-6.500 4-9',
  '🎵': 'M9 18V6l11-2v12M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0M20 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0',
  '🎬': 'M3 9h18v11H3zM3 9l1-4l17-1v5M9 4.500l-2 4M15 4l-2 4.500M10.500 12v5l4-2.500z',
  '📢': 'M4 9.500v5h3.500L17 20V4L7.500 9.500zM8 14.500l1.500 6h2.500l-1-5M20 9.500a4 4 0 0 1 0 5',
  '☕': 'M4 9h13v7a4.500 4.500 0 0 1-4.500 4.500h-4A4.500 4.500 0 0 1 4 16zM17 10.500h1.500a3 3 0 0 1 0 6H17M8 3v2.500M12.500 3v2.500',
};
const YOL = (() => { const m = new Map(); return b => { const k = (b || '').replace(/\ufe0f/g, ''); if (!B[k]) return null; if (!m.has(k)) m.set(k, new Path2D(B[k])); return m.get(k); }; })();
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const ar = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); }, yoruq = s => { const [r, g, b] = rgb(s); return (r * 299 + g * 587 + b * 114) / 255000; };
const bosh = c => ([...(c.nom || 'Bot').trim()].find(x => /[\p{L}\p{N}]/u.test(x)) || 'B').toUpperCase();
const SH = 'Dela,Onest,sans-serif';
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function belgi(x, c, cx, cy, h, rang, q = 1.7) { const y = YOL(c.belgi); x.save(); x.strokeStyle = x.fillStyle = rang; if (y) { x.translate(cx - h / 2, cy - h / 2); x.scale(h / 24, h / 24); x.lineWidth = q; x.lineCap = x.lineJoin = 'round'; x.stroke(y); } else harf(x, bosh(c), cx, cy, h * .95, rang); x.restore(); }
function harf(x, s, cx, cy, h, rang) { x.save(); x.fillStyle = rang; x.font = `${h}px ${SH}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const m = x.measureText(s); x.fillText(s, cx - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.restore(); }
function fon(x, w, h, a, b) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); }
function naqsh(x, c, w, h, q, rang, alfa) { x.save(); x.globalAlpha = alfa; let r = 0; for (let y = -q * .2; y < h + q; y += q, r++) for (let z = r % 2 ? 0 : -q / 2; z < w + q; z += q) { x.save(); x.translate(z, y); x.rotate(r % 2 ? .3 : -.3); belgi(x, c, 0, 0, q * .46, rang, 1.6); x.restore(); } x.restore(); }
const TUS = c => { const r = /^#[0-9a-f]{6}$/i.test(c.rang) ? c.rang : '#FF5B1F', q = yoruq(r) < .15; return { r, och: ar(r, '#ffffff', q ? .22 : .28), toq: ar(r, '#000000', q ? .3 : .32), qora: ar('#14110F', r, .1), oq: ar('#ffffff', r, .07), ustida: yoruq(r) > .62 ? '#14110F' : '#ffffff' }; };
export function logoChiz(c, u = c.logo || 0, H = 640) {
  const [k, x] = kanvas(H, H), t = TUS(c), m = H / 2, s = H / 640; u = ((u % USLUB) + USLUB) % USLUB;
  if (u === 0) { fon(x, H, H, t.och, t.toq); const g = x.createRadialGradient(m * .6, m * .45, 0, m * .6, m * .45, H * .8); g.addColorStop(0, '#ffffff40'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, H, H); belgi(x, c, m, m, 310 * s, t.ustida, 1.6); }
  if (u === 1) { x.fillStyle = t.qora; x.fillRect(0, 0, H, H); x.strokeStyle = t.och; x.lineWidth = 10 * s; x.beginPath(); x.arc(m, m, 226 * s, -1.2, 4.1); x.stroke(); x.fillStyle = t.och; x.beginPath(); x.arc(m + 226 * s * Math.cos(-1.63), m + 226 * s * Math.sin(-1.63), 13 * s, 0, 7); x.fill(); belgi(x, c, m, m, 230 * s, yoruq(t.r) < .15 ? '#ffffff' : ar(t.r, '#ffffff', .12), 1.7); }
  if (u === 2) { x.fillStyle = t.oq; x.fillRect(0, 0, H, H); x.save(); x.shadowColor = t.r + '55'; x.shadowBlur = 50 * s; x.shadowOffsetY = 22 * s; x.fillStyle = t.r; x.beginPath(); x.roundRect(m - 178 * s, m - 178 * s, 356 * s, 356 * s, 100 * s); x.fill(); x.restore(); belgi(x, c, m, m, 210 * s, t.ustida, 1.7); }
  if (u === 3) { x.fillStyle = t.r; x.fillRect(0, 0, H, H); harf(x, bosh(c), m, m, 370 * s, t.ustida); }
  if (u === 4) { x.fillStyle = t.r; x.fillRect(0, 0, H, H); x.fillStyle = t.toq; x.beginPath(); x.moveTo(H, 0); x.lineTo(H, H); x.lineTo(0, H); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(m, m, 196 * s, 0, 7); x.fill(); belgi(x, c, m, m, 220 * s, ar(t.r, '#000000', yoruq(t.r) > .5 ? .35 : .05), 1.8); }
  if (u === 5) { fon(x, H, H, t.r, t.toq); naqsh(x, c, H, H, 150 * s, t.ustida, .16); x.fillStyle = t.ustida; x.beginPath(); x.roundRect(m - 150 * s, m - 150 * s, 300 * s, 300 * s, 84 * s); x.fill(); harf(x, bosh(c), m, m, 190 * s, t.ustida === '#ffffff' ? t.r : '#ffffff'); }
  if (u === 6) { x.fillStyle = t.qora; x.fillRect(0, 0, H, H); x.strokeStyle = '#ffffff30'; x.lineWidth = 3 * s; x.beginPath(); x.arc(m, m, 292 * s, 0, 7); x.stroke(); x.fillStyle = t.r; x.beginPath(); x.arc(m, m, 168 * s, 0, 7); x.fill(); belgi(x, c, m, m, 180 * s, t.ustida, 1.8); aylana(x, (c.nom || 'Bot').toUpperCase(), m, 226 * s, 44 * s, '#ffffff'); }
  if (u === 7) { x.fillStyle = t.oq; x.fillRect(0, 0, H, H); belgi(x, c, m, m - 14 * s, 270 * s, ar(t.r, '#000000', yoruq(t.r) > .5 ? .3 : 0), 2); x.fillStyle = t.r; x.beginPath(); x.roundRect(m - 60 * s, m + 176 * s, 120 * s, 16 * s, 8 * s); x.fill(); }
  return k;
}
// Nom doira bo'ylab: sig'maguncha takrorlanadi, juda uzuni kichrayadi
function aylana(x, s, m, r, h, rang) { x.save(); x.fillStyle = rang; x.textAlign = 'center'; x.textBaseline = 'middle'; const en = () => { x.font = `${h}px ${SH}`; return [...s + ' • '].reduce((a, q) => a + x.measureText(q).width, 0); }, ay = 2 * Math.PI * r; while (en() > ay && h > 8) h *= .94; const n = Math.max(1, Math.floor(ay / en())), q = [...(s + ' • ').repeat(n)], bosh = ay / q.reduce((a, z) => a + x.measureText(z).width, 0); let b = -Math.PI / 2; for (const z of q) { const w = x.measureText(z).width * bosh / r; b += w / 2; x.save(); x.translate(m + r * Math.cos(b), m + r * Math.sin(b)); x.rotate(b + Math.PI / 2); x.fillText(z, 0, 0); x.restore(); b += w / 2; } x.restore(); }
const yuk = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s.replace(/^fayl:/, '/fayl/'); });
const tayyor = c => Promise.all([document.fonts.load(`40px Dela`, 'Aa'), document.fonts.load(`40px Dela`, 'Яя'), document.fonts.load(`600 40px Onest`, c.nom || 'A')]).catch(() => { });
export async function logoRasm(c) { await tayyor(c); if (c.logoRasm) try { const i = await yuk(c.logoRasm), [k, x] = kanvas(640, 640), q = Math.max(640 / i.width, 640 / i.height); x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 640); x.drawImage(i, 320 - i.width * q / 2, 320 - i.height * q / 2, i.width * q, i.height * q); return k.toDataURL('image/jpeg', .92); } catch { } return logoChiz(c).toDataURL('image/jpeg', .92); }
function qatorla(x, s, en, n) { const q = []; for (const w of s.split(/\s+/)) { const z = q.length ? q.at(-1) + ' ' + w : w; if (q.length && x.measureText(z).width <= en) q[q.length - 1] = z; else q.push(w); } if (q.length > n) { q.length = n; q[n - 1] += '…'; } return q; }
function sigdir(x, s, en, bal, n, h, eng) { for (; ; h -= 4) { x.font = `${h}px ${SH}`; const q = qatorla(x, s, en, 9); if (q.length <= n && q.length * h * 1.15 <= bal && q.every(z => x.measureText(z).width <= en)) return [q, h]; if (h <= eng) return [qatorla(x, s, en, n).map(z => { while (z.length > 1 && x.measureText(z).width > en) z = z.slice(0, -2) + '…'; return z; }), h]; } }
export async function bannerRasm(c) {
  await tayyor(c); const [k, x] = kanvas(1280, 640), t = TUS(c); fon(x, 1280, 640, t.r, t.toq); naqsh(x, c, 1280, 640, 170, t.ustida, .1);
  const l = c.logoRasm ? await yuk(await logoRasm(c)) : logoChiz(c, c.logo, 400); x.save(); x.shadowColor = '#00000055'; x.shadowBlur = 50; x.shadowOffsetY = 18; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(852, 140, 360, 360, 90); x.fill(); x.restore(); x.save(); x.beginPath(); x.roundRect(860, 148, 344, 344, 84); x.clip(); x.drawImage(l, 860, 148, 344, 344); x.restore();
  const [q, h] = sigdir(x, c.nom || 'Bot', 700, 300, 3, 104, 44); x.fillStyle = t.ustida; x.textBaseline = 'alphabetic'; const past = c.ishVaqti || c.haqida, jami = q.length * h * 1.15 + (past ? 60 : 0); let y = 320 - jami / 2 + h * .88; for (const z of q) { x.fillText(z, 76, y); y += h * 1.15; }
  if (past) { x.font = '600 34px Onest,sans-serif'; x.globalAlpha = .85; let z = qatorla(x, past, 700, 1)[0]; x.fillText(z, 80, y - h * .88 + 50); } return k.toDataURL('image/jpeg', .86);
}
// Surati yo'q mahsulotga chiroyli karta. Bu mahsulot surati emas, nomi yozilgan rasm.
export async function kartaRasm(c, m, i = 0) {
  await tayyor(c); const [k, x] = kanvas(640, 640), t = TUS(c), z = i % 3; if (z === 0) fon(x, 640, 640, t.och, t.toq); else { x.fillStyle = z === 1 ? t.oq : t.qora; x.fillRect(0, 0, 640, 640); } const r = z === 0 ? t.ustida : z === 1 ? ar(t.r, '#000000', yoruq(t.r) > .5 ? .35 : .1) : '#ffffff';
  naqsh(x, c, 640, 640, 170, r, .06); belgi(x, c, 320, 205, 200, z === 2 && yoruq(t.r) >= .15 ? t.och : r, 1.5); const [q, h] = sigdir(x, m.nom, 540, 220, 3, 68, 30); x.fillStyle = r; x.textAlign = 'center'; let y = 470 - (q.length - 1) * h * .575 + h * .35; for (const s of q) { x.fillText(s, 320, y); y += h * 1.15; } return k.toDataURL('image/jpeg', .82);
}
// Botga ketadigan tayyor rasmlar: server ularni o'zi logo va salomlashuvga qo'yadi
// Saytdan olingan logo: juda kichigi olinmaydi, oq logo to'q fonga qo'yiladi
export async function saytLogo(src, rang) {
  try { const i = await yuk(src), w = i.width || 512, b = i.height || 512; if (Math.max(w, b) < 48) return null; const [k, x] = kanvas(640, 640), q = Math.min(500 / w, 500 / b), chiz = () => x.drawImage(i, 320 - w * q / 2, 320 - b * q / 2, w * q, b * q);
    chiz(); const d = x.getImageData(0, 0, 640, 640).data; let n = 0, y = 0; for (let p = 0; p < d.length; p += 64) if (d[p + 3] > 128) { n++; y += d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11; } if (!n) return null; const toliq = n / (d.length / 64) > .55 && w === b;
    x.clearRect(0, 0, 640, 640); x.fillStyle = y / n > 215 && !toliq ? rang || '#14110F' : '#fff'; x.fillRect(0, 0, 640, 640); if (toliq) x.drawImage(i, 0, 0, 640, 640); else chiz(); return k.toDataURL('image/jpeg', .92); } catch { return null; }
}
export async function bezat(c) { c.logoTayyor = await logoRasm(c); c.banner = c.bannerYoq ? null : await bannerRasm(c); return c; }
