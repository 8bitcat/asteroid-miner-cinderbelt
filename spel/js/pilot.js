// En pilot som flyger själv. Den visar spelet bakom startskärmen, och balansagenten använder den för att mäta tempot.
// skick 0–1: hur ofta den hittar ådern, hur bra den väjer och hur fort den bestämmer sig.
const H = Math.hypot;
export class Pilot {
  constructor(T, skick = .65, ring = 0, jagar = false) { Object.assign(this, { T, skick, ring, jagar, tank: 0, stenen: null, v: 0 }); }
  steg(dt) {
    const { T } = this, { p } = T; if (T.klar) return; if (T.vantar) { T.valj(Math.random() * 3 | 0); return; } if (T.hemfard) return; this.tank -= dt;
    if (T.vaktSlagen) this.seger ||= T.t; const boss = T.bo?.vaken && !T.vaktSlagen;
    if (T.lage === 'vanlig' && !boss && (T.last.length >= T.platser && !(this.jagar && T.bo && !T.bo.vaken) || p.liv < p.maxLiv * .3 || T.t > 190 || (this.seger && T.t - this.seger > 4))) { T.hem(); return; }
    const [mx, my] = this.mal(), l = H(mx, my), g = l > 9 ? Math.min(1, l / 40) : 0, [fx, fy] = this.vaj(); let x = l ? mx / l * g : 0, y = l ? my / l * g : 0;
    // runda stenar som ligger i vägen
    for (const s of T.stenar) { const dx = p.x - s.x, dy = p.y - s.y, d = H(dx, dy); if (d < s.r + 15 && dx * x + dy * y < 0) { const q = Math.sign(x * dy - y * dx) || 1; x += dy / d * q * .8; y -= dx / d * q * .8; } }
    T.styr.x = x + fx; T.styr.y = y + fy;
  }
  vaj() {
    const { T, skick } = this, { p } = T; let x = 0, y = 0;
    for (const s of T.eld) { const dx = p.x - s.x, dy = p.y - s.y, d = H(dx, dy); if (d < 46 && s.vx * dx + s.vy * dy > 0) { const sida = Math.sign(s.vx * dy - s.vy * dx) || 1; x -= s.vy / 90 * sida * skick; y += s.vx / 90 * sida * skick; } }
    for (const f of T.fiender) { const dx = p.x - f.x, dy = p.y - f.y, d = H(dx, dy) || 1; if (d < (f.vakt ? 78 : 40)) { x += dx / d * 1.3 * skick; y += dy / d * 1.3 * skick; } } return [x, y];
  }
  mal() {
    const { T, skick } = this, { p } = T, till = (x, y) => [x - p.x, y - p.y], b = T.bo, v = T.vraket, k = T.komet, f = T.vakten && !T.vakten.dod ? T.vakten : null;
    if (f) { const a = Math.atan2(p.y - f.y, p.x - f.x) + .5; return till(f.x + Math.cos(a) * 88, f.y + Math.sin(a) * 88); }
    if (b && !b.vaken && this.jagar && T.t > 3) return till(b.x, b.y);
    if (v && !v.tomt && T.t > 8) { const q = till(v.x, v.y); return H(...q) < 26 ? [0, 0] : q; }
    if (k) return till(k.x + Math.cos(k.v + 2.2) * (k.r + 20), k.y + Math.sin(k.v + 2.2) * (k.r + 20));
    if (T.lage === 'rivan') { this.v += 1 / 30; return till(Math.cos(this.v) * 130, Math.sin(this.v) * 130); }
    let bit = null, bd = 75; if (T.last.length < T.platser) for (const q of T.bitar) { const d = H(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; bit = q; } }
    if (this.tank <= 0 || this.stenen?.dod || !this.stenen) { this.tank = 6; this.stenen = null; let bast = 1e9; for (const s of T.stenar) { const d = H(s.x - p.x, s.y - p.y) + (s.hard ? 900 : 0) + Math.abs(s.ring - this.ring) * 260 - s.st * 14; if (d < bast) { bast = d; this.stenen = s; } } this.ader = Math.random() < skick; }
    const s = this.stenen; if (bit && (!s || !T.mal || bd < 45 && T.mal !== s)) return till(bit.x, bit.y); if (!s) return [0, 0];
    const a = this.ader && s.st ? s.ader : Math.atan2(p.y - s.y, p.x - s.x), l = s.r + ({ sag: 20, hammare: 22, strale: 22 }[T.u.verktyg] || 34); return till(s.x + Math.cos(a) * l, s.y + Math.sin(a) * l);
  }
}
// flyg en hel tur utan skärm
export function provtur(T, { skick = .65, dt = 1 / 15, ring = 0, jagar = false, max = 500 } = {}) { const P = new Pilot(T, skick, ring, jagar); while (!T.klar && T.t < max) { P.steg(dt); T.steg(dt); } if (!T.klar) T.slut(false); return T.klar; }
