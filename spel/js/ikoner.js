// Ikonerna (20×20 bildpunkter) och Soot, basens katt och mekaniker.
import { R, E, B, K, Y, Pix, relief, sparad, text, css } from './relief.js';
import { malmPix, malm, geodPix, skepp, fiende, vaktare } from './former.js';
import { MALM } from './malm.js';
import { hus } from './husen.js';
const PI = Math.PI, PI2 = PI * 2, cos = Math.cos, sin = Math.sin, runt = (n, f, a0 = 0) => Array.from({ length: n }, (_, i) => f(a0 + i * PI2 / n, i)).flat(), KU = (r, n = 8, F = 'metall') => runt(n, (a) => E(cos(a) * r, sin(a) * r, r * .32, r * .32, 3, F));
const IK = {
  mynt: [E(0, 0, 7, 7.500, 4, 'guld'), E(0, 0, 4.800, 5.300, 4.600, 'massing'), Y([[0, -4], [3, 0], [0, 4], [-3, 0]], 6.500, 'guld')],
  glim: [Y([[0, -8.500], [5.500, -2], [0, 8.500], [-5.500, -2]], 6, 'mint', { b: 5 }), E(-1.500, -3, 1.200, 1.700, 8, 'vitt', { l: 1 })],
  karna: [E(0, 0, 8.500, 8.500, 3, 'metall'), E(0, 0, 6, 6, 4, 'plat'), E(0, 0, 4, 4, 7, 'glod', { l: 1 }), ...runt(4, (a) => B(cos(a) * 7, sin(a) * 7, 1.700, 1.700, 5, 'koppar'), PI / 4)],
  borr: [B(-4.500, 4.500, 3.400, 3.400, 4, 'koppar', { b: 2 }), Y([[-4, -1], [1, 4], [8, -8]], 6, 'metall', { b: 4 }), K(-1.500, -1.500, 2.500, 1.500, .9, 7, 'plat'), K(1, -4, 4.500, -1, .9, 7, 'plat')],
  skrov: [Y([[0, -8.500], [7, -5.500], [7, 1], [0, 8.500], [-7, 1], [-7, -5.500]], 4, 'koppar', { b: 3 }), B(0, -.500, .8, 7, 5.500, 'metall'), E(-4, -3, 1, 1, 6, 'metall'), E(4, -3, 1, 1, 6, 'metall')],
  last: [B(0, 2, 8, 6, 4, 'tra', { b: 1.500 }), B(0, 2, 1.400, 6, 5, 'metall'), E(-4, -4, 3, 3, 4, 'guld'), E(3, -5, 3.500, 3, 4, 'korall'), E(0, -4, 2, 2, 5, 'frost')],
  kanon: [B(-3, 4, 5, 3.500, 4, 'plat', { b: 2 }), K(-3, 3, 6, -6, 2.700, 5, 'metall'), E(7, -7, 1.600, 1.600, 7, 'glod', { l: 1 }), E(-3, 4, 2.200, 2.200, 7, 'koppar')],
  motor: [B(0, -4.500, 5, 3.500, 4, 'metall', { b: 1.500 }), Y([[-4, -1], [4, -1], [6, 4], [-6, 4]], 5, 'plat'), Y([[-4.500, 4], [4.500, 4], [0, 9.500]], 5, 'glod', { l: 1 })],
  magnet: [K(-5, 6, -5, -2, 2.600, 4, 'rod'), K(5, 6, 5, -2, 2.600, 4, 'rod'), K(-5, -2, 0, -6, 2.600, 4, 'rod'), K(5, -2, 0, -6, 2.600, 4, 'rod'), B(-5, 7, 2.500, 1.800, 5, 'vitt'), B(5, 7, 2.500, 1.800, 5, 'vitt')],
  skold: [E(0, 0, 8.500, 8.500, 4, 'glas'), E(0, 0, 6, 6, 5, 'bla'), Y([[0, -4], [4, 0], [0, 4], [-4, 0]], 7, 'vitt')],
  radar: [E(-1, -1, 7, 7, 3, 'metall'), E(-1, -1, 5, 5, 3.500, 'plat'), K(-1, -1, 4, -6, .9, 6, 'gron', { l: 1 }), E(-3, 1, 1.200, 1.200, 5, 'gron', { l: 1 }), K(1, 6, 1, 9, 1.700, 4, 'metall')],
  // vapnen
  puls: [K(-7, 2, -1, 2, 1.700, 4, 'glod', { l: 1 }), K(1, -2, 8, -2, 1.700, 4, 'glod', { l: 1 }), K(-8, -5, -5, -5, 1.200, 3, 'glod', { l: 1 })], hagel: [-2, -1, 0, 1, 2].flatMap((i) => [E(5 - Math.abs(i) * 1.400, i * 3.500, 1.900, 1.900, 4, 'guld'), K(-7, i * .8, -2, i * 2, .8, 3, 'koppar')]), raket: [Y([[8.500, -8.500], [6, 0], [0, 6], [-4, 2], [0, -4]], 5, 'vitt', { b: 3 }), Y([[8.500, -8.500], [7.600, -3.500], [3.500, -7.600]], 7, 'rod'), E(1.500, -1.500, 1.700, 1.700, 8, 'glas'), Y([[-3, 3], [-9, 9], [-1, 5]], 4, 'glod', { l: 1 })],
  bage: [Y([[2, -9], [-6, 1], [-1, 1], [-3, 9], [6, -2], [1, -2]], 5, 'glas', { l: 1, b: 1 })], mina: [...runt(8, (a) => K(cos(a) * 4, sin(a) * 4, cos(a) * 8, sin(a) * 8, 1.200, 3, 'metall')), E(0, 0, 5.500, 5.500, 5, 'plat'), E(0, 0, 2, 2, 8, 'rod', { l: 1 })], rals: [K(-8, 8, 5, -5, 1.400, 4, 'plat'), K(-5, 9, 8, -4, 1.400, 4, 'plat'), K(-6, 7, 8, -7, 1.100, 7, 'viol', { l: 1 })],
  vakt: [E(-5, 5, 3, 3, 4, 'metall'), E(5, -5, 3, 3, 4, 'metall'), E(-5, 5, 1.300, 1.300, 6, 'rod', { l: 1 }), E(5, -5, 1.300, 1.300, 6, 'rod', { l: 1 }), E(0, 0, 3.200, 3.200, 5, 'koppar')], nova: [E(0, 0, 8.500, 8.500, 2, 'rosa'), E(0, 0, 6, 6, 3, 'viol'), E(0, 0, 3.500, 3.500, 5, 'vitt', { l: 1 })],
  // brytverktygen
  strale: [B(-6, 6, 3, 3, 4, 'koppar'), K(-4, 4, 6, -6, 1.700, 6, 'glod', { l: 1 }), E(6, -6, 3, 3, 5, 'guld', { l: 1 })], hammare: [K(-7, 8, 2, -2, 1.500, 4, 'tra'), Y([[-3, -5], [2, -9], [9, -1], [4, 3]], 6, 'metall', { b: 2 })], sag: [...runt(10, (a) => Y([[cos(a) * 5, sin(a) * 5], [cos(a) * 9, sin(a) * 9], [cos(a + .5) * 6, sin(a + .5) * 6]], 3, 'metall', { b: 1 })), E(0, 0, 6.300, 6.300, 4, 'metall'), E(0, 0, 2.500, 2.500, 6, 'koppar')],
  laddning: [B(0, 2, 3, 6, 5, 'rod', { b: 2 }), B(-5, 3, 2.400, 5, 4, 'rod', { b: 2 }), B(5, 3, 2.400, 5, 4, 'rod', { b: 2 }), B(0, 2, 7.500, 1, 6.500, 'sot'), K(0, -4, 3, -8, .8, 3, 'sand'), E(4, -8, 1.700, 1.700, 5, 'glod', { l: 1 })], svarm: [[-5, -4], [5, -2], [-1, 5]].flatMap(([x, y]) => [E(x, y, 3.200, 2.700, 4, 'guld'), E(x + 1.500, y, 1, 1, 6, 'sot'), K(x + 3, y, x + 4.500, y + .8, .8, 3, 'metall')]), lans: [B(-6.500, 6.500, 2.500, 2.500, 4, 'plat'), K(-5, 5, 8, -8, 1.100, 6, 'glas', { l: 1 }), K(-4, 2, -1, 5, 1.100, 5, 'metall')],
  // modulerna
  sack: [E(0, 2.500, 7.500, 6.500, 5, 'tra'), B(0, -4, 3, 1.500, 6, 'sand'), E(0, 3, 2.500, 2.500, 7, 'sand')], eld: [Y([[0, -9], [6, 1], [4, 7], [-4, 7], [-6, 1]], 5, 'glod', { b: 3 }), Y([[0, -2], [3, 4], [0, 7], [-3, 4]], 8, 'vitt', { l: 1 })], bot: [B(0, 1, 6.500, 5.500, 5, 'metall', { b: 2 }), E(-2.700, 0, 1.700, 1.700, 7, 'glas', { l: 1 }), E(2.700, 0, 1.700, 1.700, 7, 'glas', { l: 1 }), K(0, -5, 0, -8, .8, 3, 'plat'), E(0, -8, 1.500, 1.500, 4, 'rod', { l: 1 }), K(-2.500, 4, 2.500, 4, .8, 7, 'plat')],
  klover: [...runt(4, (a) => E(cos(a) * 4, sin(a) * 4, 3.600, 3.600, 4, 'gron'), PI / 4), K(1, 1, 5, 8.500, .9, 3, 'moss')], kyla: [...runt(6, (a) => [K(0, 0, cos(a) * 8, sin(a) * 8, 1.100, 4, 'frost'), K(cos(a) * 5, sin(a) * 5, cos(a + .5) * 7.500, sin(a + .5) * 7.500, .8, 3, 'frost')])], taggar: [E(0, 0, 5.500, 5.500, 4, 'plat'), ...runt(8, (a) => Y([[cos(a - .3) * 5, sin(a - .3) * 5], [cos(a) * 9.500, sin(a) * 9.500], [cos(a + .3) * 5, sin(a + .3) * 5]], 4, 'metall', { b: 1 }))],
  eko: [E(-5, 0, 2.500, 2.500, 5, 'korall'), ...[4, 8, 12].flatMap((r) => [-.7, -.35, 0, .35, .7].map((a) => E(-5 + cos(a) * r, sin(a) * r, 1.100, 1.100, 3, 'korall')))], stjarna: [Y(runt(10, (a, i) => [[cos(a - PI / 2) * (i % 2 ? 3.800 : 9), sin(a - PI / 2) * (i % 2 ? 3.800 : 9)]]), 5, 'guld', { b: 3 })],
  // menyerna
  meny: [...KU(7), E(0, 0, 6, 6, 4, 'metall'), E(0, 0, 2.500, 2.500, 5, 'sot')], gava: [B(0, 2, 7.500, 6, 4, 'rod', { b: 2 }), B(0, -3, 8.500, 2, 5, 'korall'), B(0, 1, 1.400, 7.500, 6.500, 'guld'), E(-3, -7, 2.800, 1.900, 5, 'guld'), E(3, -7, 2.800, 1.900, 5, 'guld')], uppdrag: [B(0, 1, 6.500, 8, 3, 'tra', { b: 1 }), B(0, 1.500, 5, 6, 4, 'vitt', { b: 1 }), B(0, -7, 3, 1.500, 6, 'metall'), ...[-1.500, 1.500, 4.500].map((y) => K(-2.500, y, 2.500, y, .6, 5.500, 'plat'))],
  butik: [B(0, 3, 7, 5, 3, 'tra', { b: 1 }), B(2.500, 4.500, 2, 3.500, 5, 'sot'), ...[-6, -2, 2, 6].map((x, i) => B(x, -4, 2, 3, 5, i % 2 ? 'vitt' : 'rod', { b: 1 }))], stil: [K(-6, 7, 3, -2, 1.500, 4, 'tra'), K(3, -2, 5, -4, 2.200, 5, 'metall'), Y([[3, -5], [6, -2], [9, -9]], 6, 'viol'), E(-6, -4, 2, 2, 3, 'glod'), E(-1, -7, 2, 2, 3, 'mint')], vanner: [E(-4, -3, 3.500, 3.500, 4, 'katt'), E(4, -3, 3.500, 3.500, 4, 'frost'), E(-4, 5, 5, 4, 4, 'koppar'), E(4, 5, 5, 4, 4, 'bla')],
  bok: [B(0, 0, 7, 8, 3, 'viol', { b: 1 }), B(1.500, 0, 5.500, 7, 4, 'vitt', { b: 1 }), B(-5.500, 0, 1.500, 8, 5.500, 'viol'), Y([[2, -4], [5, 0], [2, 4], [-1, 0]], 6, 'mint')], hem: [Y([[0, -8.500], [9, 0], [-9, 0]], 5, 'rod'), B(0, 4, 6, 4.500, 4, 'sand', { b: 1 }), B(0, 5.500, 1.800, 3, 5, 'plat')], las: [K(-3.500, -2, -3.500, -5, 1.200, 3, 'metall'), K(3.500, -2, 3.500, -5, 1.200, 3, 'metall'), K(-3.500, -5, 3.500, -5, 1.600, 3, 'metall'), B(0, 3, 6, 5, 5, 'massing', { b: 2 }), E(0, 2, 1.700, 1.700, 7, 'sot'), B(0, 4.500, .7, 2, 7, 'sot')],
  bock: [K(-6, 1, -2, 5, 2, 4, 'gron'), K(-2, 5, 7, -5, 2, 4, 'gron')], not: [E(-4.5, 6, 3.6, 2.8, 4, 'koppar'), E(4.5, 4, 3.6, 2.8, 4, 'koppar'), K(-1.6, 6, -1.6, -6, .9, 4, 'koppar'), K(7.4, 4, 7.4, -8, .9, 4, 'koppar'), K(-1.6, -6, 7.4, -8, 1.7, 5, 'glod')], skaka: [B(0, 0, 4, 7, 4, 'metall', { b: 2 }), B(0, -1, 2.6, 4.4, 6, 'glas'), K(-8, -4, -8, 4, .9, 4, 'glod'), K(8, -4, 8, 4, .9, 4, 'glod')], klocka: [E(0, 0, 8.500, 8.500, 3, 'koppar'), E(0, 0, 6.500, 6.500, 4, 'vitt'), K(0, 0, 0, -4, .8, 6, 'sot'), K(0, 0, 3, 1.500, .8, 6, 'sot')], komet: [E(4, 4, 5, 5, 5, 'frost'), K(0, 0, -8, -8, 1.600, 3, 'glas', { l: 1 }), K(3, -1, -3, -8, 1.100, 3, 'frost'), K(-1, 3, -8, -3, 1.100, 3, 'frost')],
  rivan: [Y([[-9, -5], [-3, -9], [2, -3], [8, -6], [9, 2], [3, 9], [-2, 4], [-8, 7]], 4, 'natt', { b: 2 }), Y([[-6, -4], [-1, -2], [3, 2], [6, 0], [2, 6], [-1, 1], [-5, 3]], 6, 'viol', { l: 1, b: 1 })], vrak: [Y([[-9, 2], [-4, -5], [3, -5], [1, 0], [5, 4], [-3, 7]], 4, 'plat'), Y([[5, -7], [9, -3], [6, 1]], 4, 'plat'), E(-3, 0, 2, 2, 6, 'glod', { l: 1 })], fyren: [Y([[-3, 9], [3, 9], [2, -2], [-2, -2]], 4, 'vitt'), B(0, 3, 2.500, 1.300, 5, 'rod'), E(0, -5, 3.500, 3.500, 5, 'guld', { l: 1 }), K(-5, -5, -9, -7, .8, 3, 'guld', { l: 1 }), K(5, -5, 9, -7, .8, 3, 'guld', { l: 1 })],
  skott: [K(-6, 0, 6, 0, 2, 4, 'glod', { l: 1 })], hjarta: [E(-3.500, -2.500, 4.500, 4.500, 5, 'rod'), E(3.500, -2.500, 4.500, 4.500, 5, 'rod'), Y([[-7.600, -.500], [7.600, -.500], [0, 8.500]], 4.500, 'rod', { b: 4 })], mat: [B(0, 0, 8, 4, 3, 'massing', { b: 1 }), ...[-6, -3, 0, 3, 6].map((x, i) => B(x, i % 2 ? -2.500 : -1.500, .6, i % 2 ? 1.300 : 2.200, 5, 'sot', { b: .5 }))], skrot: [Y([[-8, -3], [-1, -8], [2, -2], [8, 0], [4, 7], [-3, 3], [-6, 6]], 4, 'metall'), E(-1, 0, 2, 2, 6, 'sot'), E(5, 3, 1, 1, 6, 'koppar')], glod: [E(0, 0, 6, 6, 5, 'glod', { l: 1 })],
  dot: [E(0, 0, 6.500, 5.500, 6, 'guld'), E(2, 0, 2.600, 2.600, 8, 'glas', { l: 1 }), B(-6, 5, 2, 2, 3, 'tra'), B(6, 5, 2, 2, 3, 'tra'), K(-7, -5, -2, -5, 1, 3, 'metall'), K(2, -5, 7, -5, 1, 3, 'metall')], gc: [E(0, 0, 8, 8, 5, 'viol'), Y(runt(10, (a, i) => [[cos(a - PI / 2) * (i % 2 ? 2.500 : 6), sin(a - PI / 2) * (i % 2 ? 2.500 : 6)]]), 9, 'guld')], bonus: [Y(runt(16, (a, i) => [[cos(a) * (i % 2 ? 5 : 9), sin(a) * (i % 2 ? 5 : 9)]]), 4, 'guld', { b: 2 }), E(0, 0, 3, 3, 7, 'vitt')],
  takt: [E(0, 0, 8, 8, 4, 'plat'), ...runt(6, (a) => E(cos(a) * 4.800, sin(a) * 4.800, 1.700, 1.700, 6, 'guld')), E(0, 0, 1.700, 1.700, 6, 'metall')], ren: [E(0, 0, 8.500, 8.500, 2, 'glas'), Y([[0, -6], [4, -1], [0, 6], [-4, -1]], 6, 'vitt', { b: 3 })], fart: 'eld', vapen: 'kanon', liv: 'hjarta', lagning: 'bot', tagg: 'taggar', vingman: 'vanner', vaktare: 'skrov', geod: 'smalta',
};
const SOT = { '.': 0, o: 0xf8a848, l: 0xffd890, m: 0xd87c30, d: 0xa05028, w: 0xfff8ec, p: 0xff9aa0, k: 0x3a2428, g: 0x70e0a0, G: 0x309080, y: 0xffe070, Y: 0xe8ac38, u: 0xa87028, b: 0x54b0d0, B: 0x306c98, h: 0xf8ffff, s: 0x5a4a56, S: 0x40343e, r: 0xd85c60, c: 0xc06a3c, C: 0x8c4630, q: 0xe89a5c };
// Soot rakt framifrån: rödrandig katt i gruvhjälm med lampa och glasögon i pannan. min: lugn, glad, prat, blink
const HUV = [
  '.....................................',
  '...........yyyyyyyyyyyyy.............',
  '.........yyyyyyyyyyyyyyyYY...........',
  '........yyyywwwwyyyyyyYYYYY..........',
  '.oo....yyyyyyyyySSSSSyyYYYYY....oo...',
  '.loo..yyyyyyyyySwwwwwSyYYYYYY..oom...',
  '.lpoo.yyyyyyyySwwhhwwwSYYYYYu.oopm...',
  '.lppooyyyyyyyySwhhhwwwSYYYYYuoopmm...',
  '.lppoyyyyyyyyySwwwwwyySYYYYYYuoppm...',
  '.oppoyyyyyyyyyySwwyyySyYYYYYYuoppm...',
  '.oopuuuuuuuuuuuuSSSSSuuuuuuuuuuopm...',
  '..oouYYYYYYYYYYYYYYYYYYYYYYYYYYuom...',
  '..ooouuuuuuuuuuuuuuuuuuuuuuuuuuoom...',
  '..loooooomoooooomooooomoooooomooom...',
  '..loooooommoooommmoooommoooommooom...',
  '.looooooooooooooooooooooooooooooomm..',
  '.loooookkkkoooooooooooooookkkkooomm..',
  '.looookggggkooooooooooooookggggkoomm.',
  '.ooookggwkggkoooooooooookggwkggkomm..',
  'mmoookggkkggkoooooooooookggkkggkommdd',
  '.ooookgGkkGgkoooowwoooookgGkkGgkomm..',
  'mmooookGkkGkooowwppwwooookGkkGkommdd.',
  '.ooooookkkkooowwwppwwwooookkkkoomm...',
  '..oooooooooowwwwwkkwwwwoooooooomm....',
  '..looopprooowwwkwkkwkwwwooopprmmm....',
  '...ooooooooowwwwkwwkwwwwooooommm.....',
  '....oooooooooowwwwwwwwooooommmm......',
  '......ooooooooowwwwwwooommmmm........',
  '.........rrrrrrrrrrrrrrrr............',
  '.......ccrrrrrrrwwrrrrrrCCC..........',
  '......qccccccrrrwwrrrCCccCCCC........',
  '.....qcccccccccrrrrCCcccccCCCC.......',
  '.....qccckcccccccccccccckcCCCC.......',
];
const byta = (rad, byt) => rad.map((r, y) => { let s = r; for (const [Y0, x, t] of byt) if (Y0 === y) s = s.slice(0, x) + t + s.slice(x + t.length); return s; });
const MIN = {
  lugn: [], blink: [[16, 7, 'oooo'], [17, 6, 'oooooo'], [18, 5, 'oooooooo'], [19, 5, 'okkkkkko'], [20, 5, 'oooooooo'], [21, 6, 'oooooo'], [22, 7, 'oooo'], [16, 26, 'oooo'], [17, 26, 'oooooo'], [18, 24, 'oooooooo'], [19, 24, 'okkkkkko'], [20, 24, 'oooooooo'], [21, 25, 'oooooo'], [22, 26, 'oooo']],
  prat: [[25, 12, 'wwwwkrrkwwww'], [26, 14, 'wwkppkww'], [27, 15, 'wwkkww']],
};
MIN.glad = [[16, 7, 'oooo'], [17, 6, 'ookkoo'], [18, 5, 'ookookoo'], [19, 5, 'okooooko'], [20, 5, 'oooooooo'], [21, 6, 'oooooo'], [22, 7, 'oooo'], [16, 26, 'oooo'], [17, 26, 'okkoo'], [18, 24, 'oookooko'], [19, 24, 'ookooook'], [20, 24, 'oooooooo'], [21, 25, 'oooooo'], [22, 26, 'oooo'], ...MIN.prat];
export const soot = (min = 'lugn') => sparad('soot:' + min, () => text(byta(HUV, MIN[min] || []), SOT).canvas());
export const ikonPix = (n, s = 20) => { let d = IK[n]; while (typeof d === 'string') { if (!IK[d]) return geodPix('liten', 7); d = IK[d]; } if (!d) { console.warn('ikon saknas', n); d = IK.meny; } return relief(s, s, d, 0, { mjuk: .5 }); };
// bild('mynt'), bild('malm:3'), bild('hus:bio:4'), bild('skepp:{…}') … ger en canvas; url() ger samma som data-url för <img>
const URLER = new Map();
export function bild(n) {
  const [a, b, c] = n.split(':'); if (n in IK) return sparad('ik:' + n, () => ikonPix(n).canvas()); if (a === 'soot') return soot(b);
  if (a === 'malm') return sparad(n, () => malmPix(isNaN(b) ? MALM.findIndex((m) => m.k === b) : +b, 7).canvas()); if (a === 'liten') return malm(+b); if (a === 'geod') return sparad(n, () => geodPix(b, 7).canvas()); if (a === 'hus') return hus(b, +c || 1);
  if (a === 'skepp') return skepp(JSON.parse(n.slice(6)), 'strale', -PI / 2); if (a === 'vakt') return vaktare(+b, PI / 2, .1, false, !!c); if (a === 'fiende') return fiende({ typ: b, v: -PI / 2 }, 0); return sparad('ik:' + n, () => ikonPix(n).canvas());
}
export function url(n) { let u = URLER.get(n); if (!u) { const c = bild(n); u = { src: c.toDataURL(), w: c.width * 2, h: c.height * 2 }; URLER.set(n, u); } return u; }
export const img = (n, klass = '') => { const u = url(n); return `<img class="px ${klass}" src="${u.src}" width="${u.w}" height="${u.h}" alt="">`; };
