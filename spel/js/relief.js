// Ritmotorn: former med höjd blir platta pixeltoner. Ljuset faller alltid uppifrån vänster, även när skeppet svänger.
// En bildpunkt här = 2×2 punkter på skärmen. Allt får samma mörka kontur (sel-out) från kit.js.
const A = window.ARK; export const { Pix, css, mix, mul, hash, rng } = A;
const h = (s) => s.split(' ').map((q) => parseInt(q, 16));
export const R = {
  koppar: h('ffd8a8 e89a5c c06a3c 8c4630 5c2e2c'), moss: h('d8f0a0 98c060 688f48 466440 2e4438'), frost: h('f4fcff b4dcec 78acd0 4e789c 34506e'), korall: h('ffd0c0 ff9080 d85c60 983c50 602840'),
  natt: h('b0a8d8 6c64a0 4a4478 322e58 221e3c'), viol: h('f0c8ff c088e0 9058b8 643c88 40285c'), guld: h('fffac8 ffe070 e8ac38 a87028 6c4424'), massing: h('fff0b8 e0c070 b08840 7c5c34 503c28'),
  metall: h('fff4e8 ccbcb4 948488 685a64 443844'), plat: h('a8949c 7c6872 5a4a56 40343e 2c2430'), glas: h('f8ffff a8e8f0 54b0d0 306c98 244868'), glod: h('fffce0 ffe080 ffa040 e85c30 a03030'),
  sten: h('e8d8c4 bca898 8c7c78 64565c 443a44'), sot: h('786470 5a4854 44343e 32262e 221a22'), vitt: h('fffcf4 fff0dc e0ccb8 b09c98 7c6c74'), rod: h('ffb090 f06850 c03c40 84283c 501c30'), tra: h('e8b878 c98e52 a46a3a 7c4a2a 56321e'),
  gron: h('e0ffb0 98e070 50b058 307850 205040'), bla: h('d0e4ff 80b0f0 4c7ccc 345490 243860'), katt: h('ffd890 f8a848 d87c30 a05028 683424'), rosa: h('fff0f4 ffb8cc f07ca4 b04c80 703058'), mint: h('e8fff0 a0f0c8 50c8a0 309080 206060'),
};
R.zebra = (x) => (Math.abs(Math.floor(x / 2.5)) % 2 ? R.vitt : R.natt); R.regnbage = R.rosa;
// formerna: E ellips, B låda, K kapsel, Y månghörning. o: m = spegla i y, z = grundhöjd, l = lyser, b = kantens bredd
export const E = (x, y, rx, ry, H, r, o) => ({ t: 0, x, y, rx, ry, H, r, ...o }), B = (x, y, hx, hy, H, r, o) => ({ t: 1, x, y, hx, hy, H, r, b: 1.5, ...o }), K = (x, y, x1, y1, q, H, r, o) => ({ t: 2, x, y, x1, y1, q, H, r, ...o }), Y = (p, H, r, o) => ({ t: 3, p, H, r, b: 2, ...o });
function hojd(d, x, y) {
  const z = d.z || 0;
  if (d.t === 0) { const a = (x - d.x) / d.rx, b = (y - d.y) / d.ry, q = 1 - a * a - b * b; return q > 0 ? z + d.H * Math.sqrt(q) : -1; }
  if (d.t === 1) { const a = d.hx - Math.abs(x - d.x), b = d.hy - Math.abs(y - d.y), q = Math.min(a, b); return q > 0 ? z + d.H * Math.min(1, .35 + q / d.b * .65) : -1; }
  if (d.t === 2) { const vx = d.x1 - d.x, vy = d.y1 - d.y, l = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((x - d.x) * vx + (y - d.y) * vy) / l)), q = 1 - ((x - d.x - vx * k) ** 2 + (y - d.y - vy * k) ** 2) / (d.q * d.q); return q > 0 ? z + d.H * Math.sqrt(q) : -1; }
  let inne = false, m = 1e9; const p = d.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inne = !inne; const vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))), q = Math.hypot(x - ax - vx * k, y - ay - vy * k); if (q < m) m = q; }
  return inne ? z + d.H * Math.min(1, .3 + m / d.b * .7) : -1;
}
const spegla = (d) => (d.t === 2 ? { ...d, y: -d.y, y1: -d.y1, m: 0 } : d.t === 3 ? { ...d, p: d.p.map(([a, b]) => [a, -b]), m: 0 } : { ...d, y: -d.y, m: 0 });
// delar → pixelbuffert. v = riktning (0 = höger). byt = {K: färgramp} för delar med r: 'K'
export function relief(w, hh, delar, v = 0, { byt = {}, kontur = true, P = Pix(w, hh), x0 = w / 2, y0 = hh / 2, mjuk = .42 } = {}) {
  const l = delar.flatMap((d) => (d.m ? [d, spegla(d)] : [d])), c = Math.cos(v), s = Math.sin(v), n = w + 2, H = new Float32Array(n * (hh + 2)), V = new Array(n * (hh + 2)), LX = new Float32Array(n * (hh + 2));
  for (let y = -1; y <= hh; y++) for (let x = -1; x <= w; x++) { const sx = x + .5 - x0, sy = y + .5 - y0, a = sx * c + sy * s, b = -sx * s + sy * c, i = (y + 1) * n + x + 1; let bast = 0; for (const d of l) { const q = hojd(d, a, b); if (q > bast) { bast = q; V[i] = d; } } H[i] = bast; LX[i] = a; }
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const i = (y + 1) * n + x + 1, d = V[i]; if (!d) continue; let r = byt[d.r] || R[d.r] || d.r; if (typeof r === 'function') r = r(LX[i]);
    if (d.l) { P.px(x, y, r[Math.hypot(H[i + 1] - H[i - 1], H[i + n] - H[i - n]) > d.H * .55 ? 1 : 0]); continue; }
    const g = (H[i + 1] - H[i - 1] + H[i + n] - H[i - n]) * mjuk; P.px(x, y, r[g > .95 ? 0 : g > .35 ? 1 : g > -.55 ? 2 : g > -1.5 ? 3 : 4] ?? r[r.length - 1]);
  }
  if (kontur) P.kontur(); return P;
}
const minne = new Map(); export function sparad(k, f) { let q = minne.get(k); if (!q) { q = f(); minne.set(k, q); } return q; }
export const glomSparat = (start) => { for (const k of minne.keys()) if (k.startsWith(start)) minne.delete(k); };
// vit blixt när något träffas
export function vit(c, farg = '#fff8ec') { const q = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }), g = q.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = farg; g.fillRect(0, 0, q.width, q.height); return q; }
// små bilder skrivna som text: ett tecken per bildpunkt
export function text(rader, F, o = {}) { const w = Math.max(...rader.map((r) => r.length)), P = Pix(w + 2, rader.length + 2); rader.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.' && c !== ' ') P.px(x + 1, y + 1, F[c]); })); if (o.kontur !== false) P.kontur(); return P; }
