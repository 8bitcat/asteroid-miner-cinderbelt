// Skeppen, fienderna, väktarna, stenarna och malmen.
import { R, E, B, K, Y, Pix, relief, sparad, vit, mix, mul, rng, hash } from './relief.js';
import { MALM, BERG } from './malm.js';
const PI = Math.PI, PI2 = PI * 2, cos = Math.cos, sin = Math.sin;
// ---------- skeppen: nosen åt höger ----------
const SKROV = {
  mygga: { d: [Y([[1, 4], [4, 6], [-3, 11.5], [-9, 11], [-7, 5]], 2.4, 'K', { m: 1 }), K(-10, 10.500, -5, 10.500, 1.8, 3, 'metall', { m: 1 }), B(-8.5, 0, 3, 4.2, 3.4, 'plat'), E(0, 0, 9.5, 6.5, 6, 'K'), E(-4, 0, 3, 2.2, 1.600, 'metall', { z: 5 })], glas: [3.5, 0, 4], eld: [[-12, 0]], nos: 9 },
  kapsel: { d: [E(-7, 6.5, 4, 3.4, 4, 'metall', { m: 1 }), B(-1, 0, 7, 8, 5, 'K', { b: 4 }), E(5, 0, 6, 7.5, 5, 'K'), B(-3, 0, 1, 8, 5.8, 'metall'), E(-5, 0, 2, 2, 6.4, 'metall')], glas: [5, 0, 4.4], eld: [[-12, 6], [-12, -6]], nos: 10 },
  rocka: { d: [Y([[11, 0], [2, 5], [-5, 13], [-9, 13], [-5, 4], [-8, 0]], 3, 'K', { m: 1, b: 3 }), E(1, 0, 9, 4.500, 5.500, 'K'), K(-12, 0, -6, 0, 1.600, 2, 'metall'), E(-5, 8, 1.600, 1.600, 4.200, 'glod', { m: 1, l: 1 })], glas: [4, 0, 3.4], eld: [[-13, 0]], nos: 11 },
  hammare: { d: [B(7, 0, 3, 11, 4, 'K', { b: 2 }), E(8, 10, 2, 2, 5, 'metall', { m: 1 }), B(-1, 0, 8, 4, 4.500, 'K', { b: 2 }), B(-8, 0, 3, 7, 3.4, 'plat'), B(-1, 0, 1, 4.400, 5.400, 'metall')], glas: [5.500, 0, 3.400], eld: [[-12, 4], [-12, -4]], nos: 10 },
  padda: { d: [E(-5, 8, 5, 4, 3, 'K', { m: 1 }), K(4, 8, 8, 10, 1.900, 2, 'K', { m: 1 }), E(-1, 0, 9.500, 9, 6.500, 'K'), E(5, 5, 3, 3, 8, 'K', { m: 1 }), E(6, 5, 1.700, 1.700, 9.500, 'guld', { m: 1, l: 1 })], glas: [1, 0, 4], eld: [[-11, 4], [-11, -4]], nos: 9 },
  fisk: { d: [Y([[-7, 0], [-13, 7], [-14, 3], [-12, 0]], 2.600, 'K', { m: 1 }), Y([[2, 4], [-2, 10], [-6, 9], [-4, 4]], 2, 'K', { m: 1 }), E(1, 0, 10.500, 6, 6, 'K'), K(-6, 0, -1, 0, 1, 1.500, 'vitt', { z: 5.200 }), E(7, 4, 1.300, 1.300, 5, 'vitt', { m: 1, l: 1 })], glas: [3.500, 0, 3.500], eld: [[-13, 0]], nos: 11 },
  tefat: { d: [E(0, 0, 11.500, 11.500, 3, 'K'), E(0, 0, 7.500, 7.500, 4.500, 'metall'), ...[.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5].map((i) => E(cos(i * PI / 4) * 9.500, sin(i * PI / 4) * 9.500, 1.200, 1.200, 4.200, 'glod', { l: 1 }))], glas: [0, 0, 5], eld: [[-11, 0]], nos: 11 },
  bi: { d: [E(0, 8, 4, 6, 2, 'glas', { m: 1 }), E(-5, 7, 3, 4.500, 1.800, 'glas', { m: 1 }), E(-3, 0, 9.500, 6, 6, 'K'), B(-3, 0, 1.300, 5.400, 6.600, 'sot'), B(-8, 0, 1.200, 4.200, 5.400, 'sot'), E(6, 0, 5, 5, 5.500, 'K'), K(9, 2.500, 13, 5, .9, 2, 'sot', { m: 1 })], glas: [6.500, 0, 3.400], eld: [[-13, 0]], nos: 11 },
  snigel: { d: [K(-10, 0, 9, 0, 4.400, 3, 'sand'), K(9, 2.500, 13, 5, 1, 2.500, 'sand', { m: 1 }), E(13, 5, 1.500, 1.500, 3.500, 'vitt', { m: 1, l: 1 }), E(-3, 0, 8, 8, 7, 'K'), E(-3, 0, 5, 5, 8, 'metall'), E(-3, 0, 4, 4, 9, 'K')], glas: [-3, 0, 2.600], eld: [[-12, 0]], nos: 12 },
};
R.sand = [0xfff0d0, 0xf0cc98, 0xc89c70, 0x906850, 0x5c4040];
const VERK = { strale: (n) => [K(n - 1, 0, n + 3, 0, 1.900, 3, 'metall'), E(n + 4, 0, 1.300, 1.300, 3.600, 'glod', { l: 1 })], hammare: (n) => [B(n + 1.500, 0, 1.700, 4.500, 4, 'metall')], sag: (n) => [K(n - 1, 0, n + 2, 0, 1.500, 3, 'metall')], laddning: (n) => [K(n - 1, 0, n + 2, 0, 2.600, 3, 'plat'), E(n + 2, 0, 1.200, 1.200, 4, 'rod', { l: 1 })], svarm: (n) => [E(n, 3, 1.700, 1.700, 3, 'guld', { m: 1 })], lans: (n) => [K(n - 1, 0, n + 6, 0, 1.200, 3, 'metall'), E(n + 6, 0, 1.300, 1.300, 3.600, 'glas', { l: 1 })] };
// hjälmen sitter på rutan i mitten av skeppet
const HATT = {
  gruva: (x) => [E(x, 0, 4.600, 4.600, 5, 'guld', { z: 5 }), E(x + 3.500, 0, 1.600, 1.600, 6, 'vitt', { z: 5, l: 1 })], krona: (x) => [E(x, 0, 4.200, 4.200, 3, 'guld', { z: 6 }), E(x, 0, 2.400, 2.400, 5, 'rod', { z: 6 }), ...[0, 1, 2, 3, 4].map((i) => E(x + cos(i * PI2 / 5) * 4.200, sin(i * PI2 / 5) * 4.200, 1.300, 1.300, 6, 'guld', { z: 6, l: 1 }))],
  blomma: (x) => [...[0, 1, 2, 3, 4].map((i) => E(x + cos(i * PI2 / 5) * 3.200, sin(i * PI2 / 5) * 3.200, 2.300, 2.300, 3, 'rosa', { z: 6 })), E(x, 0, 1.900, 1.900, 6, 'guld', { z: 6 })], fena: (x) => [K(x - 7, 0, x + 2, 0, 1.700, 7, 'rod', { z: 6 })], horn: (x) => [K(x - 1, 3, x + 4, 7, 1.700, 4, 'vitt', { z: 5, m: 1 })],
  glasogon: (x) => [K(x + 1, 2, x + 1.500, 2, 2.500, 4, 'guld', { z: 5, m: 1 }), E(x + 1.500, 2.200, 1.500, 1.500, 5, 'glas', { z: 7, m: 1, l: 1 })],
};
export const VARV = 32; const varv = (v, n = VARV) => ((Math.round(v / PI2 * n) % n) + n) % n;
export function skepp(stil, verktyg, v, storlek = 44) {
  const i = varv(v); return sparad(`skepp:${stil.FORM}:${stil.FARG}:${stil.HJALM}:${verktyg}:${i}:${storlek}`, () => { const F = SKROV[stil.FORM] || SKROV.mygga, [gx, gy, gr] = F.glas; return relief(storlek, storlek, [...F.d, E(gx, gy, gr + 1, gr * .86 + 1, 2, 'plat', { z: 4.500 }), E(gx, gy, gr, gr * .86, 4, 'glas', { z: 5 }), ...(VERK[verktyg]?.(F.nos) || []), ...(HATT[stil.HJALM]?.(gx) || [])], i * PI2 / VARV, { byt: { K: R[stil.FARG] || R.koppar } }).canvas(); });
}
export const eldhal = (form) => (SKROV[form] || SKROV.mygga).eld;
export const FLAMMOR = { glod: ['#fffce0', '#ffe080', '#ffa040', '#e85c30'], bla: ['#f8ffff', '#a8e8f0', '#54b0d0', '#345490'], gron: ['#f8ffe0', '#c8f880', '#68c860', '#307850'], rosa: ['#fff8fc', '#ffb8cc', '#f07ca4', '#b04c80'], stjarn: ['#ffffff', '#fff0b0', '#e0b8ff', '#9058b8'], regnbage: ['#fff8ec', '#ffe070', '#60d8a0', '#e070c0'] };

// ---------- fienderna: f = bildruta 0/1 ----------
const FI = {
  mal: { s: 22, d: (f) => [E(-1, f ? 3.500 : 5.500, 4.500, f ? 2.500 : 4.500, 2, 'viol', { m: 1 }), E(-2, f ? 3.500 : 5.500, 1.500, 1.500, 3, 'guld', { m: 1 }), K(-5, 0, 3, 0, 2.200, 3.500, 'sand'), E(4, 1.800, 1.500, 1.500, 4, 'rod', { m: 1, l: 1 })] },
  borre: { s: 26, d: (f) => [...Array.from({ length: 10 }, (_, i) => K(cos(i * PI / 5) * 4, sin(i * PI / 5) * 4, cos(i * PI / 5) * (f ? 9.500 : 8.500), sin(i * PI / 5) * (f ? 9.500 : 8.500), 1.300, 3, 'plat')), E(0, 0, 6, 6, 6, 'rod'), E(0, 0, f ? 3 : 2, f ? 3 : 2, 8, 'glod', { l: 1 })] },
  krabba: { s: 32, d: (f) => [...[-4, -1, 2].map((x, i) => K(x, 6, x - 2 + ((i + f) % 2) * 2, 11, 1.100, 2, 'korall', { m: 1 })), K(4, 6, 8, 8, 1.500, 2.500, 'korall', { m: 1 }), E(10, f ? 6.500 : 7.500, 3.600, 2.800, 4, 'korall', { m: 1 }), E(-1, 0, 6, 8.500, 5, 'korall'), E(4.500, 2.600, 1.700, 1.700, 6, 'vitt', { m: 1, l: 1 }), E(-3, 0, 2, 4, 5.800, 'guld')] },
  pirat: { s: 30, d: () => [Y([[11, 0], [1, 5], [-9, 11], [-5, 3], [-7, 0]], 3.500, 'plat', { m: 1 }), E(0, 0, 7, 3.500, 5.500, 'rod'), E(3, 0, 2.600, 2, 7, 'guld', { l: 1 }), K(-2, 8, 4, 8, 1.200, 3, 'metall', { m: 1 }), E(-8, 0, 2, 2.600, 3, 'metall')] },
  manet: { s: 34, d: (f) => [...[-5, -1.700, 1.700, 5].map((y, i) => K(-3, y, -12 + ((i + f) % 2) * 2.500, y + (f ? 1.500 : -1.500), 1.100, 2, 'rosa')), E(1, 0, f ? 7 : 8.500, f ? 9.500 : 8.500, 6.500, 'viol'), E(2, 0, 4, 5, 8, 'rosa'), E(3, 2.600, 1.200, 1.200, 9, 'vitt', { m: 1, l: 1 })] },
  torn: { s: 34, d: () => [...[-.5, 0, .5].map((a) => K(cos(a) * 5, sin(a) * 9, cos(a) * 12, sin(a) * 15, 2, 4, 'metall')), E(-1, 0, 10, 10, 5, 'sten'), E(-1, 0, 6.500, 6.500, 7, 'plat'), E(0, 0, 3, 3, 9, 'rod', { l: 1 }), ...[1.600, 2.500, 3.700, 4.600].map((a) => E(cos(a) * 8, sin(a) * 8, 1.800, 1.800, 6, 'moss'))] },
  bagge: { s: 36, d: (f) => [...[-6, -1, 4].map((x, i) => K(x, 5, x - 1 + ((i + f) % 2) * 2, 11, 1.300, 2, 'sot', { m: 1 })), E(-3, 0, 9.500, 8, 6.500, 'bla'), B(-4, 0, 8, .6, 7, 'sot', { b: .5 }), E(6, 0, 4.500, 5.500, 5.500, 'plat'), Y([[7, 3], [15, 5], [15, 2], [11, 0]], 5, 'guld', { m: 1 }), E(8, 3, 1.200, 1.200, 7, 'rod', { m: 1, l: 1 })] },
  rocka: { s: 40, d: (f) => [Y([[9, 0], [4, 7], [-3, f ? 15 : 13], [-6, f ? 13 : 14], [-6, 5], [-7, 0]], 3, 'vitt', { m: 1, b: 4 }), K(-15, f ? 1.500 : -1.500, -6, 0, 1.200, 2, 'vitt'), E(1, 0, 8, 5, 5.500, 'vitt'), E(5, 2.500, 1.500, 1.500, 7, 'viol', { m: 1, l: 1 }), E(-1, 7, 1.700, 1.700, 4, 'viol', { m: 1, l: 1 })] },
};
export function fiende(f, tid, dx = 1) {
  const F = FI[f.typ], r = f.typ === 'borre' || f.typ === 'torn' ? 0 : varv(f.v, 16), b = Math.floor(tid * (f.typ === 'mal' ? 11 : 5)) % 2, k = `f:${f.typ}:${r}:${b}:${f.liten ? 1 : 0}`, c = sparad(k, () => { const S = f.liten ? .62 : 1, l = F.d(b).map((q) => krymp(q, S)); return relief(F.s, F.s, l, r * PI2 / 16).canvas(); });
  return f.slag > 0 ? sparad(k + ':v', () => vit(c)) : c;
}
const krymp = (d, s) => (s === 1 ? d : { ...d, x: d.x * s, y: d.y * s, rx: d.rx * s, ry: d.ry * s, x1: d.x1 * s, y1: d.y1 * s, hx: d.hx * s, hy: d.hy * s, q: d.q * s, p: d.p?.map(([a, b]) => [a * s, b * s]) });
const runt = (n, f) => Array.from({ length: n }, (_, i) => f(i * PI2 / n, i)).flat();
const VA = {
  mollan: { snurr: 1, d: () => [...runt(4, (a) => [K(cos(a) * 12, sin(a) * 12, cos(a) * 21, sin(a) * 21, 3, 5, 'metall'), K(cos(a) * 21, sin(a) * 21, cos(a) * 27, sin(a) * 27, 1.500, 4, 'koppar'), K(cos(a + .16) * 18, sin(a + .16) * 18, cos(a - .16) * 18, sin(a - .16) * 18, 1.500, 7, 'koppar')]), E(0, 0, 16, 16, 8, 'sten'), ...runt(8, (a) => E(cos(a + .39) * 12.500, sin(a + .39) * 12.500, 1.800, 1.800, 9, 'metall')), E(0, 0, 9, 9, 10, 'koppar'), E(0, 0, 5.500, 5.500, 13, 'glod', { l: 1 })] },
  taggen: { snurr: .3, d: (f) => [...runt(16, (a, i) => K(cos(a) * 12, sin(a) * 12, cos(a) * (i % 2 ? 27 : 23 + f * 2), sin(a) * (i % 2 ? 27 : 23 + f * 2), 1.900, 4, i % 2 ? 'moss' : 'guld')), E(0, 0, 17, 17, 9, 'moss'), ...runt(6, (a) => E(cos(a) * 11, sin(a) * 11, 3, 3, 10, 'gron')), E(4, 5, 3.500, 3.500, 12, 'vitt', { m: 1 }), E(5, 5, 1.900, 1.900, 14, 'rod', { m: 1, l: 1 })] },
  isklon: { d: (f) => [K(2, 12, 12, 18, 4, 5, 'frost', { m: 1 }), Y([[10, 14], [27, 12 - f], [22, 18], [27, 23 + f], [14, 24]], 6, 'frost', { m: 1, b: 4 }), ...[-10, -4, 2].map((x) => K(x, 12, x - 6, 22, 1.900, 4, 'bla', { m: 1 })), E(-3, 0, 16, 14, 9, 'frost'), Y([[-14, 0], [-6, 6], [4, 0]], 12, 'glas', { m: 1, b: 5 }), E(9, 5, 3, 3, 9, 'vitt', { m: 1 }), E(10, 5, 1.700, 1.700, 12, 'rod', { m: 1, l: 1 })] },
  skrotkung: { d: (f) => [B(-12, 10, 7, 8, 5, 'koppar', { m: 1 }), B(4, 16, 9, 5, 5, 'metall', { m: 1 }), K(12, 16, 25, 13 + f, 2.500, 5, 'plat', { m: 1 }), B(-2, 0, 15, 12, 8, 'plat', { b: 3 }), B(-3, 0, 9, 8, 10, 'koppar', { b: 2 }), ...runt(5, (a) => K(-3 + cos(a) * 6, sin(a) * 6, -3 + cos(a) * 11, sin(a) * 11, 1.700, 13, 'guld')), E(-3, 0, 6, 6, 13, 'guld'), E(11, 5, 3, 3, 11, 'glod', { m: 1, l: 1 }), K(15, 5, 15, -5, 1.500, 9, 'sot')] },
  manetdrottning: { d: (f) => [...runt(9, (a, i) => (i < 5 ? K(-6, (i - 2) * 6, -27 + ((i + f) % 2) * 4, (i - 2) * 7 + (f ? 2 : -2), 1.900, 3, 'rosa') : [])), E(3, 0, f ? 16 : 18, f ? 21 : 19, 10, 'viol'), E(4, 0, 10, 13, 13, 'rosa'), ...runt(7, (a) => E(4 + cos(a) * 13, sin(a) * 15, 2, 2, 12, 'guld', { l: 1 })), E(8, 5, 3, 3.500, 15, 'vitt', { m: 1 }), E(9, 5, 1.700, 1.900, 17, 'natt', { m: 1 }), ...[-6, 0, 6].map((y) => K(-3, y, -9, y * 1.400, 1.900, 16, 'guld'))] },
  askrocka: { d: (f) => [Y([[20, 0], [9, 10], [-4, f ? 29 : 27], [-11, f ? 26 : 28], [-9, 9], [-13, 0]], 5, 'mint', { m: 1, b: 7 }), K(-29, f ? 3 : -3, -10, 0, 1.900, 4, 'plat'), E(3, 0, 15, 9, 9, 'plat'), ...[8, 13, 18].map((y) => K(4 - y * .4, y, -4 - y * .3, y + 1, 1.300, 8, 'guld', { m: 1, l: 1 })), E(12, 4, 2.500, 2.500, 11, 'guld', { m: 1, l: 1 })] },
  ugnsbagge: { d: (f) => [...[-14, -5, 5].map((x, i) => K(x, 12, x - 3 + ((i + f) % 2) * 4, 24, 2.400, 4, 'sot', { m: 1 })), E(-5, 0, 19, 16, 10, 'sot'), ...[-16, -9, -2, 5].map((x) => K(x, 3, x - 2, 12, 1.500, 12, 'glod', { m: 1, l: 1 })), B(-5, 0, 18, 1, 12, 'glod', { b: .5, l: 1 }), E(13, 0, 8, 10, 9, 'plat'), Y([[15, 5], [28, 10], [27, 4], [21, 1]], 9, 'koppar', { m: 1 }), E(17, 5, 2.500, 2.500, 12, 'glod', { m: 1, l: 1 })] },
  ogat: { d: (f) => [...runt(10, (a, i) => K(cos(a) * 16, sin(a) * 16, cos(a + .25) * (24 + (i + f) % 2 * 3), sin(a + .25) * (24 + (i + f) % 2 * 3), 2.500, 4, 'korall')), E(0, 0, 20, 20, 9, 'rod'), E(3, 0, 14, 14, 11, 'vitt'), E(7, 0, 8.500, 8.500, 14, 'viol'), E(9, 0, 4.500, 4.500, 17, 'natt'), E(5, -5, 2.200, 2.200, 19, 'vitt', { l: 1 })] },
};
export const VAKTNAMN = ['mollan', 'taggen', 'isklon', 'skrotkung', 'manetdrottning', 'askrocka', 'ugnsbagge', 'ogat'];
export function vaktare(nr, v, tid, slag = false, dov = false) {
  const F = VA[VAKTNAMN[nr]], r = varv(F.snurr ? tid * F.snurr : v, 24), b = Math.floor(tid * 4) % 2, k = `v:${nr}:${r}:${b}`, c = sparad(k, () => relief(66, 66, F.d(b), r * PI2 / 24, { mjuk: .3 }).canvas()); return slag ? sparad(k + ':v', () => vit(c)) : dov ? sparad(k + ':d', () => vit(c, '#44303c')) : c;
}

// ---------- stenarna: fasetter med var sin ton, malm i sprickorna och en lysande åder ----------
export function sten(s, balte) {
  const g = rng(s.fro), r = s.r, W = Math.ceil(r * 2) + 8, c = W / 2, P = Pix(W, W), T = BERG[balte], M = MALM[s.malm].f, n = 7 + (r / 4 | 0), kant = Array.from({ length: n }, () => .86 + g() * .2), N = 4 + Math.round(r * .62), f = [];
  for (let i = 0; i < N; i++) { const a = g() * PI2, d = Math.sqrt(g()) * r * .95; f.push([cos(a) * d, sin(a) * d, -(cos(a) + sin(a)) * .7 * (d / r) + (g() - .5) * .55]); }
  const rad = (a) => { const q = ((a / PI2) * n + n) % n, i = q | 0, t = q - i; return r * (kant[i] * (1 - t) + kant[(i + 1) % n] * t); };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy), R0 = rad(Math.atan2(dy, dx)); if (d > R0) continue; let b = 1e9, b2 = 1e9, t = 0; for (const q of f) { const l = (q[0] - dx) ** 2 + (q[1] - dy) ** 2; if (l < b) { b2 = b; b = l; t = q[2]; } else if (l < b2) b2 = l; }
    let k = t > .34 ? 1 : t > -.2 ? 2 : 3; const fog = Math.sqrt(b2) - Math.sqrt(b); if (fog < .8 && r > 8) k = Math.min(4, k + 1); else if (fog < 1.900 && r > 8 && k > 0 && t > -.2) k--; if (R0 - d < 1.600) k = dx + dy > r * .3 ? 4 : dx + dy < -r * .5 ? 0 : k; P.px(x, y, T[k]);
  }
  // några gropar
  for (let i = 0; i < r / 7; i++) { const a = g() * PI2, d = g() * r * .5, x = c + cos(a) * d, y = c + sin(a) * d, q = 1 + (g() * r / 10 | 0); P.ellips(x | 0, y | 0, q, q, T[3]); for (let j = -q; j <= q; j++) if (P.get((x | 0) + j, (y | 0) + q) >= 0) P.px((x | 0) + j, (y | 0) + q, T[1]); }
  const kristall = (x, y, a, l, b) => { for (let i = 0; i < l; i++) { const w = i < l * .3 ? b * (.5 + i / l) : b * (1 - (i - l * .3) / (l * .75)); for (let j = -w; j <= w; j += .5) { const X = x + cos(a) * i - sin(a) * j, Y0 = y + sin(a) * i + cos(a) * j; P.px(X, Y0, M[j < -w * .25 ? 0 : j < w * .45 ? 1 : 2]); } } };
  const ant = [1, 2, 4, 6][s.st]; for (let i = 0; i < ant; i++) { const a = g() * PI2, d = r * (.25 + g() * .45); kristall(c + cos(a) * d, c + sin(a) * d, a + (g() - .5), 3 + r * .16, 1 + r * .04); }
  // ådern: ett knippe på kanten som sticker ut
  if (s.st) { const a = s.ader, l = 3 + r * .3; for (const o of [-.34, .34, 0]) kristall(c + cos(a + o) * (r * .62), c + sin(a + o) * (r * .62), a + o * .8, l + (o ? 0 : 2.500), 1.200 + r * .05); }
  P.kontur(); const bild = P.canvas(), ram = [bild]; let nu = 0;
  // sprickorna växer från ådern in i stenen
  const Q = Pix(W, W), sp = Array.from({ length: s.st > 1 ? 4 : 2 }, (_, i) => { let a = s.ader + PI + (i - 1.500) * .7, x = c + cos(s.ader) * r * .7, y = c + sin(s.ader) * r * .7; const l = []; for (let j = 0; j < r * 1.500; j++) { a += (g() - .5) * .9; x += cos(a); y += sin(a); if (P.get(x | 0, y | 0) < 0) break; l.push([x | 0, y | 0]); } return l; });
  return { W, bild(del) { const k = Math.min(4, Math.floor((1 - del) * 5)); if (k > nu) { for (const l of sp) l.slice(Math.floor(l.length * nu / 4), Math.floor(l.length * k / 4)).forEach(([x, y]) => { Q.px(x, y, T[4]); if (P.get(x + 1, y + 1) >= 0) Q.px(x + 1, y + 1, T[1]); }); nu = k; const e = P.canvas(); e.getContext('2d').drawImage(Q.canvas(), 0, 0); ram[0] = e; this.v = null; } return ram[0]; }, v: null, blixt() { return (this.v ||= vit(ram[0], '#ffe8c0')); } };
}
// ---------- malmbitarna ----------
const MF = {
  klump: [E(-.12, -.1, .8, .72, .9, 'F'), E(.35, .3, .6, .55, .8, 'F')], blad: [Y([[-.95, .7], [-.5, -.5], [.5, -.95], [.95, -.8], [.5, .4], [-.3, .9]], .6, 'F', { b: .4 }), K(-.7, .7, .6, -.6, .12, .9, 'F')], kristall: [Y([[0, -1.100], [.55, -.4], [.45, .8], [-.45, .8], [-.55, -.4]], .9, 'F', { b: .5 }), Y([[.5, -.2], [.95, .2], [.8, .9], [.3, .9]], .7, 'F', { b: .3 })],
  droppe: [E(0, .25, .75, .72, 1, 'F'), Y([[0, -1.100], [.6, .1], [-.6, .1]], .8, 'F', { b: .5 })], kugge: [...Array.from({ length: 6 }, (_, i) => B(cos(i * PI / 3) * .8, sin(i * PI / 3) * .8, .24, .24, .6, 'F', { b: .2 })), E(0, 0, .75, .75, .9, 'F'), E(0, 0, .28, .28, 1.200, 'plat')], hjarta: [E(-.4, -.3, .55, .55, .9, 'F'), E(.4, -.3, .55, .55, .9, 'F'), Y([[-.92, -.1], [.92, -.1], [0, 1]], .85, 'F', { b: .5 })],
};
const skala = (d, s) => ({ ...krymp(d, s), H: d.H * s * .8, b: d.b ? d.b * s : d.b });
export const malmPix = (m, s) => { const M = MALM[m], w = Math.ceil(s * 2) + 4, f = M.f; return relief(w, w, MF[M.form].map((d) => skala(d, s)), 0, { byt: { F: [f[0], f[1], f[1], f[2], f[3]] }, mjuk: .55 }); };
export const malm = (m, ren) => sparad(`m:${m}:${ren ? 1 : 0}`, () => { const P = malmPix(m, ren ? 4.500 : 3.300); if (ren) { P.px(3, 3, 0xffffff); P.px(4, 3, 0xffffff); P.px(3, 4, 0xffffff); } return P.canvas(); });
export const GEODF = { liten: 'sten', grov: 'koppar', adrad: 'moss', djup: 'bla', stjarn: 'viol' };
export const geodPix = (k, s = 7) => { const r = GEODF[k]; return relief(Math.ceil(s * 2) + 4, Math.ceil(s * 2) + 4, [E(0, 0, s, s * .92, s * .8, r), E(-s * .1, s * .1, s * .5, s * .42, s, 'sot'), ...[0, 1, 2, 3, 4].map((i) => E(-s * .1 + cos(i * 1.256) * s * .3, s * .1 + sin(i * 1.256) * s * .26, s * .17, s * .17, s * 1.200, k === 'liten' ? 'guld' : k === 'stjarn' ? 'rosa' : 'glas', { l: 1 }))]); };
export const geod = (k) => sparad('g:' + k, () => geodPix(k, 5).canvas());

// ---------- basen uppifrån (i flygturen), vraket och kometen ----------
export function basen(steg, FARG = R.koppar) {
  return sparad('bas:' + Math.min(8, steg / 3 | 0), () => {
    const n = Math.min(8, steg / 3 | 0), d = [...runt(8, (a, i) => (i <= n ? [K(cos(a) * 20, sin(a) * 20, cos(a) * 42, sin(a) * 42, 2.200, 3, 'metall'), i % 2 ? E(cos(a) * 45, sin(a) * 45, 7, 7, 6, 'koppar') : B(cos(a) * 45, sin(a) * 45, 7, 6, 5, 'plat', { b: 2 }), E(cos(a) * 45, sin(a) * 45, 3, 3, 9, i % 3 ? 'glas' : 'glod', { l: 1 })] : [])),
      E(0, 0, 31, 31, 5, 'sten'), E(0, 0, 27, 27, 6, 'plat'), E(0, 0, 22, 22, 6.500, 'koppar'), E(0, 0, 18, 18, 7, 'plat'), ...runt(12, (a) => E(cos(a) * 24.500, sin(a) * 24.500, 1.300, 1.300, 9, 'glod', { l: 1 })), K(-9, 7, 0, -8, 1.400, 8, 'guld'), K(9, 7, 0, -8, 1.400, 8, 'guld'), K(-5, 2, 5, 2, 1.400, 8, 'guld')]; return relief(116, 116, d).canvas();
  });
}
export const vraket = (tomt) => sparad('vrak' + tomt, () => relief(64, 50, [Y([[-26, -6], [-10, -13], [4, -12], [1, -3], [6, 4], [-2, 12], [-18, 10]], 6, 'plat', { b: 4 }), Y([[10, -9], [24, -5], [27, 3], [14, 9], [11, 2]], 5, 'plat', { b: 3 }), B(-14, 0, 5, 3, 8, 'koppar'), E(-6, -5, 2.500, 2.500, 8, 'sot'), E(-4, 5, 2.500, 2.500, 8, 'sot'), K(2, -6, 9, -8, 1, 3, 'metall'), K(4, 5, 12, 5, 1, 3, 'metall'), E(20, -1, 3, 3, 8, tomt ? 'sot' : 'glod', { l: !tomt })]).canvas());
export const kometen = () => sparad('komet', () => { const s = sten({ fro: 991, r: 26, malm: 23, st: 3, ader: -2 }, 2); return s.bild(1); });
export const boet = (nr) => sparad('bo' + nr, () => relief(190, 190, runt(18, (a, i) => { const q = 86 + (hash(i, nr) - .5) * 8; return E(cos(a) * q, sin(a) * q, 7 + hash(i, 3) * 4, 7 + hash(i, 5) * 4, 7, BERG[nr]); })).canvas());
