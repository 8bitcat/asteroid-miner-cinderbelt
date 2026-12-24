// Hembasen: en asteroid med klipphyllor där byggena växer fram. Skeppet svävar vid kajen och små katter går omkring.
import { BERG } from './malm.js';
import { Pix, css, rng, sparad, R, text } from './relief.js';
import { hus, tomt } from './husen.js';
import { skepp, eldhal, FLAMMOR } from './former.js';
import { ritaHimmel } from './flygvy.js';
const PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos;
export const RADER = [['smalta', 'karna', 'kaj'], ['odling', 'nudlar', 'segel'], ['kikare', 'garage', 'klocka'], ['bio', 'museum', 'bad'], ['fyr', 'tradet']];
export const RADH = 58, TOPP = 146;             // höjden på en hylla, och var den översta hyllans golv ligger
const kol = (i, n, W) => W / 2 + (n === 2 ? [-33, 33][i] : [-60, 0, 60][i]);
export const PLATS = (W) => Object.fromEntries(RADER.flatMap((r, j) => r.map((k, i) => [k, { x: kol(i, r.length, W), y: TOPP + j * RADH }])));
function klippan(W, rader, b) {
  return sparad(`klippa:${W}:${rader}:${b}`, () => {
    const Hh = TOPP + rader * RADH + 50, P = Pix(W, Hh), T = BERG[b], g = rng(b * 31 + 7), C = 13, fr = new Map(), vid = (y) => { const k = (y - TOPP + 46) / (rader * RADH + 60), q = k < .12 ? .72 + k * 1.900 : k > .78 ? 1 - (k - .78) ** 1.500 * 5.200 : .95 + sin(k * 9) * .03; return Math.max(0, Math.min(97, W * .5)) * q + sin(y * .31) * 1.500 + sin(y * .11 + 2) * 3; };
    const fro = (i, j) => { const k = i * 1000 + j; let q = fr.get(k); if (!q) fr.set(k, q = [(i + .1 + g() * .8) * C, (j + .1 + g() * .8) * C, g()]); return q; };
    const golv = (y) => { const j = Math.floor((y - TOPP + RADH) / RADH); return { j, f: y - (TOPP + (j - 1) * RADH) }; };
    for (let y = TOPP - 40; y < Hh; y++) { const v = vid(y); for (let x = Math.ceil(W / 2 - v); x < W / 2 + v; x++) {
      const kant = v - Math.abs(x - W / 2), { j, f } = golv(y); let a = 1e9, a2 = 1e9, t = 0; const ci = Math.floor(x / C), cj = Math.floor(y / C); for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const o = fro(ci + q, cj + r), l = (o[0] - x) ** 2 + (o[1] - y) ** 2; if (l < a) { a2 = a; a = l; t = o[2]; } else if (l < a2) a2 = l; }
      let k = t > .7 ? 1 : t > .3 ? 2 : 3; if (Math.sqrt(a2) - Math.sqrt(a) < 1) k = 4;
      const oppen = j <= rader && f >= 8 && kant > 8 + sin(y * .5) * 2, tak = f < 8 + sin(x * .21) * 2 + sin(x * .5); if (y < TOPP) { continue; }
      if (oppen && !tak && y < TOPP + (rader - 1) * RADH) { P.px(x, y, f < 13 ? 0x2e2230 : (Math.sqrt(a2) - Math.sqrt(a) < 1 ? 0x382a38 : 0x443442)); continue; }
      if (kant < 2) k = x < W / 2 ? 0 : 4; if (f === 0 && j >= 1 && j <= rader) k = 0; if (f === 1 && j <= rader) k = 1; if (f > 6 && f < 10 && tak && j < rader) k = 4; P.px(x, y, T[k]);
    } }
    for (let i = 0; i < rader * 5; i++) { const x = W / 2 + (g() < .5 ? -1 : 1) * (W * .42 + g() * 8), y = TOPP + 12 + g() * (rader * RADH - 10), f = [R.glod, R.mint, R.viol][i % 3]; for (let j = 0; j < 5; j++) P.rect(x - (j > 2 ? 1 : 0), y - j, j > 2 ? 2 : 1 + (j < 2), 1, f[j > 3 ? 0 : 1]); }
    P.kontur(); return P.canvas();
  });
}
const KATT = { o: 0xf8a848, m: 0xd87c30, w: 0xfff8ec, k: 0x3a2428, y: 0xffe070, g: 0x948488, G: 0x685a64, s: 0x5a4a56 }, KR = [['.......yy.', 'm.....yyyy', 'o.....okok', 'oooooooooo', '.oooooowwo', '.ommommoo.', '.o.o.o.o..'], ['.......yy.', 'm.....yyyy', '.o....okok', '.ooooooooo', '.oooooowwo', '.ommommoo.', '..oo..oo..']];
const katten = (f, v, farg) => sparad(`katt${f}${v}${farg}`, () => { const F = farg ? { ...KATT, o: 0xccbcb4, m: 0x948488 } : KATT, r = v ? KR[f].map((s) => [...s].reverse().join('')) : KR[f]; return text(r, F).canvas(); });
export class BasVy {
  constructor(bas) { this.b = bas; this.t = 0; this.y = 0; this.vy = 0; this.pt = []; this.katter = []; this.nytt = {}; this.flyg = 1; this.dolj = false; }
  matt(W, Hh, marg = 0) { this.W = W; this.H = Hh; this.P = PLATS(W); this.marg = Math.round(Math.max(marg, Math.min(marg + 44, marg + (Hh - 100 - marg - TOPP - this.rader() * RADH) / 2))); }
  rader() { return Math.max(1, RADER.findIndex((r, i) => i && !r.some((k) => this.b.synlig(k))) < 0 ? RADER.length : RADER.findIndex((r, i) => i && !r.some((k) => this.b.synlig(k)))); }
  maxY() { return Math.max(0, TOPP + this.rader() * RADH - RADH + 92 + this.marg - this.H); }
  flytta(d) { this.vy = 0; this.y = Math.max(0, Math.min(this.maxY(), this.y + d)); this.mal = null; }
  till(k) { const q = this.P[k]; if (q) this.mal = Math.max(0, Math.min(this.maxY(), q.y + this.marg - this.H * .55)); }
  byggt(k, nytt) { this.nytt[k] = 1; const q = this.P[k]; if (!q) return; for (let i = 0; i < (nytt ? 46 : 22); i++) { const a = Math.random() * PI2, v = 20 + Math.random() * 60; this.pt.push({ x: q.x + (Math.random() - .5) * 34, y: q.y - Math.random() * 30, vx: cos(a) * v, vy: sin(a) * v - 20, t: .5 + Math.random() * .7, f: ['#ffe080', '#fff8ec', '#ffa040', '#a0f0c8'][i % 4], s: 1 + (i % 3 === 0) }); } }
  traff(x, y) { y += this.y - this.marg; for (const k in this.P) { const q = this.P[k]; if (this.b.synlig(k) && Math.abs(x - q.x) < (k === 'karna' ? 31 : 26) && y < q.y + 4 && y > q.y - 44) return k; } if (y > 40 && y < 88 && Math.abs(x - this.W / 2) < 36) return 'skepp'; return null; }
  steg(dt) { this.t += dt; if (this.mal != null) { this.y += (this.mal - this.y) * Math.min(1, dt * 6); if (Math.abs(this.mal - this.y) < .5) this.mal = null; } this.y = Math.max(0, Math.min(this.maxY(), this.y)); for (const k in this.nytt) if ((this.nytt[k] -= dt * 2.400) <= 0) delete this.nytt[k]; for (const q of this.pt) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g ?? 60) * dt; } this.pt = this.pt.filter((q) => q.t > 0); }
  rita(g) {
    const { W, H: Hh, t, b } = this, y0 = this.marg - Math.round(this.y), n = this.rader(), S = b.S; const BB = this.balte ?? b.balte; ritaHimmel(g, W, Hh, BB, t * 5, this.y * 1.500);
    // den döende stjärnan bakom basen
    const sx = W - 34, sy = 74 + Math.round(y0 * .4); for (const [r, f] of [[31, .1], [26, .16], [22, .25]]) { g.globalAlpha = f + sin(t + r) * .02; cirkel(g, sx, sy, r, '#ffa040'); } g.globalAlpha = 1; cirkel(g, sx, sy, 18, '#e85c30'); cirkel(g, sx - 1, sy - 1, 16, '#ffa040'); cirkel(g, sx - 4, sy - 4, 10, '#ffe080'); for (let i = 0; i < 4; i++) { g.fillStyle = '#c04830'; g.fillRect(sx - 9 + i * 5 + Math.round(sin(t * .3 + i) * 2), sy + 3 + (i % 2) * 5, 4, 1); }
    g.drawImage(klippan(W, n, BB), 0, y0);
    for (const k in this.P) { if (!b.synlig(k)) continue; const q = this.P[k], v = b.nv(k), c = v ? hus(k, v) : tomt(), z = this.nytt[k], hopp = z ? Math.round(sin(z * Math.PI) * 5) : 0, x = Math.round(q.x - c.width / 2), y = q.y + y0 - c.height + (k === 'karna' ? 3 : 5) - hopp; if (y > Hh || y < -50) continue; g.fillStyle = 'rgba(30,20,26,.35)'; g.fillRect(Math.round(q.x - 18), q.y + y0, 36, 2); g.drawImage(c, x, y); this.liv(k, v, q, y0, x, y); }
    // katterna
    const antal = Math.min(7, 1 + Math.floor(b.steg / 4)); while (this.katter.length < antal) { const i = this.katter.length; this.katter.push({ r: i % n, x: W / 2 + (i * 37 % 120) - 60, m: W / 2 + 30, v: 0, vila: i, f: i % 3 === 1 }); }
    for (const q of this.katter) { if (q.vila > 0) q.vila -= .016; else { const d = q.m - q.x; if (Math.abs(d) < 1) { q.vila = 1 + Math.random() * 4; q.m = W / 2 + (Math.random() - .5) * 140; q.r = Math.min(q.r, n - 1); } else { q.v = d < 0 ? 1 : 0; q.x += Math.sign(d) * .22; } } const c = katten(q.vila > 0 ? 0 : Math.floor(t * 7) % 2, q.v, q.f); g.drawImage(c, Math.round(q.x - 6), TOPP + q.r * RADH + y0 - 8); }
    if (!this.dolj) { const u = b.utrustning(), bob = Math.round(sin(t * 1.800) * 2), c = skepp(S.stil, u.verktyg, -Math.PI / 2), X = Math.round(W / 2), f = this.flyg, Y = Math.round(66 + y0 + bob - (1 - f) * (1 - f) * 240); g.fillStyle = '#8c4630'; g.fillRect(X - 26, 92 + y0, 52, 3); g.fillStyle = '#e89a5c'; g.fillRect(X - 26, 92 + y0, 52, 1); g.fillStyle = '#5c2e2c'; for (const d of [-22, 20]) g.fillRect(X + d, 95 + y0, 3, 12); if (Math.sin(t * 4) > 0) { g.fillStyle = '#ffe080'; g.fillRect(X - 28, 90 + y0, 3, 3); g.fillRect(X + 25, 90 + y0, 3, 3); } const F = FLAMMOR[S.stil.FLAMMA] || FLAMMOR.glod; for (const [ex, ey] of eldhal(S.stil.FORM)) { const l = f < 1 ? 14 : 3 + Math.round(sin(t * 20)); g.fillStyle = F[2]; g.fillRect(X + ey - 1, Y - ex, 3, l); g.fillStyle = F[0]; g.fillRect(X + ey, Y - ex, 1, l - 1); } g.drawImage(c, X - 22, Y - 22); if (f < 1) for (let i = 0; i < 3; i++) this.pt.push({ x: X + (Math.random() - .5) * 12, y: Y + 14 - y0, vx: (Math.random() - .5) * 30, vy: 60, t: .5, f: F[i], s: 2, g: 0 }); }
    for (const q of this.pt) { g.fillStyle = q.f; g.globalAlpha = q.a || 1; g.fillRect(q.x | 0, q.y + y0 | 0, q.s, q.s); } g.globalAlpha = 1;
  }
  // rök, ånga och ljus från byggena
  liv(k, v, q, y0, x, y) { if (!v || Math.random() > .05) return; const rok = { smalta: [q.x + 4, -40, '#786870'], nudlar: [q.x - 3, -40, '#fff0dc'], karna: [q.x - 24, -20, '#948488'], bad: [q.x, -18, '#f8ffff'], tradet: [q.x + (Math.random() - .5) * 26, -26, '#ffb8cc'], fyr: [q.x, -36, '#ffe080'] }[k]; if (rok) this.pt.push({ x: rok[0], y: q.y + rok[1], vx: (Math.random() - .5) * 5 + 2, vy: k === 'tradet' ? 6 : -9, g: 0, t: 1.600 + Math.random(), f: rok[2], s: 2, a: .7 }); }
}
function cirkel(g, x, y, r, f) { g.fillStyle = f; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r + r * .6 - j * j)); if (w > 0) g.fillRect(x - w, y + j, w * 2, 1); } }
