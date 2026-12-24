// En tur med skeppet: stenar, malm, fiender, skott, väktare, vrak, kometen och Rivan. Ingen skärm och inget ljud här:
// allt som ska synas eller höras skickas med sag(). Balansagenten flyger samma fil med pilot.js.
import * as B from './balans.js';
import { oreIn } from './malm.js';
export const slump = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PI2 = Math.PI * 2, H = Math.hypot, vink = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const vskil = (a, b) => { let d = (a - b) % PI2; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; return d; };
const avst = (a, b) => H(a.x - b.x, a.y - b.y);
export const FORDEL = { vapen: 1.25, fart: 1.1, liv: 1.25, lagning: 0, skold: 1.35, takt: 1.2, tagg: 1 };

const GOR = { strale: 1, hammare: 1, laddning: 1, lans: 1 };

export class Tur {
  constructor(o, sag = () => {}) {
    Object.assign(this, { lage: 'vanlig', vrak: false, vaktare: false, vingman: 0, fyr: false, forsta: false, geodTak: 6 }, o);
    this.sag = sag; this.R = slump((o.fro | 0) + 77); this.t = 0; this.klar = null; this.hemfard = false;
    const u = this.u, mod = (k) => u.moduler.reduce((a, m) => a * (B.MODUL[m][k] || 1), 1), plus = (k) => u.moduler.reduce((a, m) => a + (B.MODUL[m][k] || 0), 0);
    this.m = { borr: mod('borr'), vapen: mod('vapen'), fart: mod('fart'), geod: mod('geod'), ren: mod('ren'), takt: 1, tagg: plus('tagg'), lagar: plus('lagar') };
    this.platser = u.platser + plus('last');
    this.p = { x: 0, y: this.lage === 'rivan' ? 0 : 62, vx: 0, vy: 0, v: Math.PI / 2, liv: u.liv, maxLiv: u.liv, skold: u.skold, maxSkold: u.skold, traff: 0, skydd: 0, r: 8, sen: 9 };
    this.styr = { x: 0, y: 0 }; this.stenar = []; this.bitar = []; this.fiender = []; this.skott = []; this.eld = []; this.minor = []; this.klot = [];
    this.last = []; this.fick = { geoder: [], rena: [], fiender: 0, stora: 0, malm: 0, sten: 0 }; this.full = false; this.varit = false;
    this.kalas = u.vapen.map(() => .4); this.verkT = 0; this.sagV = 0; this.mal = null;
    this.svarm = [0, 1, 2].map((i) => ({ x: 0, y: 0, i, mal: null })); this.vakter = [0, 1].map((i) => ({ x: 0, y: 0, i, cd: 0 }));
    this.niva = B.niva0(this.balte); this.nivaT = B.nivaT(this.balte); this.fT = this.forsta ? 30 : 11; this.radie = B.RING[2].till; this.id = 1;
    if (this.lage === 'vanlig') this.bygg();
    if (this.lage === 'komet') this.byggKomet();
    if (this.lage === 'rivan') { this.radie = 300; this.vag = 0; this.vagT = 2; this.vantar = null; }
    if (this.vingman) this.van = { x: 20, y: 70, vx: 0, vy: 0, v: 0, cd: 0, mal: null };
  }

  // ---------- världen ----------
  ring(x, y) { const d = H(x, y); return d < B.RING[0].till ? 0 : d < B.RING[1].till ? 1 : 2; }
  sten(x, y, st, ring = this.ring(x, y), malm = null) {
    const S = B.STEN[st], G = B.RING[ring], krav = this.balte * B.PER_BALTE + G.borr + 1;
    const s = { id: this.id++, x, y, vx: 0, vy: 0, st, r: S.r, ring, malm: malm ?? oreIn(this.balte, ring > 0 && this.R() < .25 ? ring - 1 : ring), liv: S.liv * G.hard * this.niva, krav, hard: this.u.borrNiva < krav, ader: this.R() * PI2, fro: (this.R() * 1e6) | 0, slag: 0, halv: false };
    s.max = s.liv; this.stenar.push(s); return s;
  }
  ledig(x, y, r) { return H(x, y) > 88 + r && this.stenar.every((s) => H(s.x - x, s.y - y) > s.r + r + 5); }
  bygg() {
    const R = this.R;
    if (this.forsta) { this.sten(0, 128, 1, 0).ader = -Math.PI / 2; this.sten(36, 160, 1, 0); this.sten(-38, 166, 0, 0); this.sten(6, 200, 2, 0).ader = -Math.PI / 2; }
    for (const [ring, klungor, fran, till] of [[0, 13, 120, 320], [1, 17, 350, 630], [2, 18, 660, 920]]) for (let k = 0; k < klungor; k++) {
      const v = R() * PI2, d = Math.sqrt(fran * fran + R() * (till * till - fran * fran)), cx = Math.cos(v) * d, cy = Math.sin(v) * d, n = 2 + (R() * 3 | 0);
      for (let i = 0; i < n; i++) {
        const q = R() * (this.fyr ? .6 : 1), st = q < .1 + ring * .06 ? 3 : q < .42 + ring * .08 ? 2 : q < .8 ? 1 : 0, a = R() * PI2, l = i ? 22 + R() * 34 : 0, x = cx + Math.cos(a) * l, y = cy + Math.sin(a) * l;
        if (this.ledig(x, y, B.STEN[st].r)) this.sten(x, y, st, ring);
      }
    }
    if (this.vaktare) { const v = R() * PI2, d = B.VAKTARE.avstand; this.bo = { x: Math.cos(v) * d, y: Math.sin(v) * d, vaken: false }; this.stenar = this.stenar.filter((s) => avst(s, this.bo) > 95 + s.r); }
    if (this.vrak) { const v = R() * PI2, d = 380 + R() * 200; this.vraket = { x: Math.cos(v) * d, y: Math.sin(v) * d, klart: 0, tomt: false }; this.stenar = this.stenar.filter((s) => avst(s, this.vraket) > 44 + s.r); }
  }
  byggKomet() {
    const v = this.R() * PI2;
    this.komet = { x: Math.cos(v) * 120, y: Math.sin(v) * 120, vx: 0, vy: 0, v: v + 1.2, sv: (this.R() - .5) * .1, r: 26, st: 3, slag: 0, buff: 0, id: this.id++, kvar: B.KOMET.sek, tagna: 0 };
    this.radie = 1e6; this.fT = 9;
  }

  // ---------- ett steg ----------
  steg(dt) {
    if (this.klar || this.vantar) return;
    const { p } = this; this.t += dt;
    p.traff = Math.max(0, p.traff - dt); p.skydd = Math.max(0, p.skydd - dt); p.sen += dt;
    if (this.hemfard) this.flyHem(dt); else { this.flyg(dt); this.verktyget(dt); this.vapnen(dt); }
    this.stenSteg(dt); this.bitSteg(dt); this.fiendeSteg(dt); this.skottSteg(dt);
    if (this.van) this.vanSteg(dt);
    if (this.m.lagar) p.liv = Math.min(p.maxLiv, p.liv + p.maxLiv * this.m.lagar * dt);
    if (p.maxSkold && p.sen > 4) p.skold = Math.min(p.maxSkold, p.skold + p.maxSkold * .16 * dt);
    if (this.lage === 'vanlig' && !this.klar) { const d = H(p.x, p.y); if (d > 130) this.varit = true; if (this.varit && d < 30) this.slut(false); this.vrakSteg(dt); this.boSteg(); }
    if (this.lage === 'komet') this.kometSteg(dt);
    if (this.lage === 'rivan') this.rivSteg(dt);
  }
  flyg(dt) {
    const { p, styr } = this, l = Math.min(1, H(styr.x, styr.y)), f = this.u.fart * this.m.fart, k = 1 - Math.exp(-dt * 6.5);
    let mx = 0, my = 0;
    if (l > .08) { const n = H(styr.x, styr.y), g = f * Math.max(.45, l); mx = styr.x / n * g; my = styr.y / n * g; p.v += vskil(Math.atan2(my, mx), p.v) * Math.min(1, dt * 11); }
    p.vx += (mx - p.vx) * k; p.vy += (my - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; this.gas = l > .08;
    const d = H(p.x, p.y); if (d > this.radie) { p.x *= this.radie / d; p.y *= this.radie / d; if (!this.kant) this.sag('kant', {}); this.kant = true; } else this.kant = false;
    for (const s of this.stenMal()) {
      const dx = p.x - s.x, dy = p.y - s.y, q = H(dx, dy) || 1, min = s.r + p.r - 1; if (q >= min) continue;
      p.x = s.x + dx / q * min; p.y = s.y + dy / q * min; const v = (p.vx * dx + p.vy * dy) / q;
      if (v < 0) { p.vx -= dx / q * v * 1.3; p.vy -= dy / q * v * 1.3; if (v < -40) this.sag('stot', { x: p.x, y: p.y }); if (s.st < 2) { s.vx -= dx / q * 9; s.vy -= dy / q * 9; } }
    }
  }
  hem() { if (this.lage !== 'vanlig' || this.hemfard || this.klar) return false; this.hemfard = true; this.varit = true; this.p.skydd = 99; this.sag('hem', {}); return true; }
  flyHem(dt) {
    const { p } = this, d = H(p.x, p.y) || 1, v = Math.min(380, 120 + d); p.v += vskil(Math.atan2(-p.y, -p.x), p.v) * Math.min(1, dt * 12);
    p.vx = -p.x / d * v; p.vy = -p.y / d * v; p.x += p.vx * dt; p.y += p.vy * dt; this.gas = true;
  }

  // ---------- borra ----------
  narmaste(lista, fran, max, passar = null) { let b = null, bd = max; for (const s of lista) { const d = avst(s, fran) - s.r; if (d < bd && !s.dod && (!passar || passar(s))) { bd = d; b = s; } } return b; }
  stenMal() { return this.komet ? [this.komet] : this.stenar; }
  verktyget(dt) {
    const { u } = this, V = B.VERKTYG[u.verktyg]; this.verkT -= dt * this.m.takt; this.mal = null; ({ sag: this.sagen, svarm: this.svarmen })[u.verktyg]?.call(this, dt, u.borr * V.kraft * this.m.borr, V.rack, this.stenMal()) ?? (u.verktyg in GOR && this[u.verktyg](dt, u.borr * V.kraft * this.m.borr, V.rack, this.stenMal()));
    for (const k of this.klot) {
      k.t -= dt; if (k.fast) { k.x = k.mal.x + k.dx; k.y = k.mal.y + k.dy; } else { k.x += k.vx * dt; k.y += k.vy * dt; if (avst(k, k.mal) < k.mal.r + 2) { k.fast = true; k.dx = k.x - k.mal.x; k.dy = k.y - k.mal.y; } }
      if (k.t > 0) continue; this.sag('small', { x: k.x, y: k.y, r: 28 });
      for (const s of [...this.stenMal()]) if (avst(s, k) < s.r + 24) this.borra(s, k.kraft, k.a, true); for (const f of this.fiender) if (avst(f, k) < f.r + 24) this.skada(f, k.kraft * .5);
    }
    this.klot = this.klot.filter((k) => k.t > 0);
  }
  // strålen håller fast vid sin sten tills en annan är klart närmare
  strale(dt, kraft, rack, alla) {
    const { p } = this; let s = this.narmaste(alla, p, rack);
    if (this.malId && s && s.id !== this.malId) { const g = alla.find((q) => q.id === this.malId); if (g && avst(g, p) - g.r < rack + 3 && avst(g, p) - g.r < avst(s, p) - s.r + 9) s = g; }
    this.malId = s?.id; if (s) { this.mal = s; this.borra(s, kraft * dt, vink(s, p)); }
  }
  hammare(dt, kraft, rack, alla) { const { p } = this; if (this.verkT > 0) return; const l = alla.filter((s) => avst(s, p) - s.r < rack); if (!l.length) return; this.verkT = .85; this.sag('hammare', { x: p.x, y: p.y, r: rack }); for (const s of l) this.borra(s, kraft * .85, vink(s, p), true); }
  sagPos(i) { return { x: this.p.x + Math.cos(this.sagV + i * Math.PI) * B.VERKTYG.sag.rack, y: this.p.y + Math.sin(this.sagV + i * Math.PI) * B.VERKTYG.sag.rack }; }
  sagen(dt, kraft, rack, alla) {
    this.sagV += dt * 7; for (const i of [0, 1]) { const q = this.sagPos(i); for (const s of [...alla]) if (avst(s, q) < s.r + 8) { this.mal ||= s; this.borra(s, kraft * dt, vink(s, q)); } for (const f of this.fiender) if (avst(f, q) < f.r + 7) this.skada(f, kraft * dt * .5); }
  }
  laddning(dt, kraft, rack, alla) {
    const { p } = this; if (this.verkT > 0) return; const s = this.narmaste(alla, p, rack); if (!s) return; this.verkT = 1.15;
    const a = vink(p, s); this.klot.push({ x: p.x, y: p.y, mal: s, a: vink(s, p), t: .55, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, kraft: kraft * 1.15 }); this.sag('kasta', { x: p.x, y: p.y });
  }
  svarmen(dt, kraft, rack, alla) {
    const { p } = this;
    for (const q of this.svarm) {
      if (!q.mal || !alla.includes(q.mal) || avst(q.mal, p) - q.mal.r > rack) { const tagna = this.svarm.map((o) => o !== q && o.mal), l = alla.filter((s) => avst(s, p) - s.r < rack).sort((a, b) => avst(a, p) - avst(b, p)); q.mal = l.find((s) => !tagna.includes(s)) || l[0] || null; }
      const a = q.mal ? vink(q.mal, p) + (q.i - 1) * .7 : this.t * 2 + q.i * 2.1, m = q.mal ? { x: q.mal.x + Math.cos(a) * (q.mal.r + 5), y: q.mal.y + Math.sin(a) * (q.mal.r + 5) } : { x: p.x + Math.cos(a) * 17, y: p.y + Math.sin(a) * 17 }, k = 1 - Math.exp(-dt * 8);
      q.x += (m.x - q.x) * k; q.y += (m.y - q.y) * k; q.pa = !!q.mal && avst(q, m) < 7; if (q.pa) this.borra(q.mal, kraft * dt, a);
    }
  }
  lans(dt, kraft, rack, alla) {
    const { p } = this, m = this.narmaste(alla, p, rack), a = m ? vink(p, m) : p.v; this.lansV = a; this.lansPa = !!m; if (!m) return; this.mal = m;
    for (const s of [...alla]) { const dx = s.x - p.x, dy = s.y - p.y, l = dx * Math.cos(a) + dy * Math.sin(a), t = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (l > 0 && l < rack + s.r && t < s.r + 2) this.borra(s, kraft * dt, vink(s, p)); }
  }
  borra(s, n, fran, slag) {
    if (s.dod) return;
    if (s === this.komet) {
      s.slag = .12; s.buff += n; const krav = 32 * this.niva;
      while (s.buff > krav) { s.buff -= krav; s.tagna++; this.bit(s.x + Math.cos(fran) * s.r, s.y + Math.sin(fran) * s.r, oreIn(this.balte, 2), fran); }
      this.sag('borr', { s, fran, ader: true, slag }); return;
    }
    const ader = s.st !== 0 && Math.abs(vskil(fran, s.ader)) < .95; if (s.hard) n *= B.FOR_HARD; if (ader) n *= B.ADER;
    s.slag = .12; s.liv -= n; this.sag('borr', { s, fran, ader, slag });
    if (!s.halv && s.liv < s.max * .5 && s.st > 1) { s.halv = true; for (let i = 0; i < B.STEN[s.st].bitar >> 1; i++) this.bit(s.x, s.y, s.malm); this.sag('spricka', { s }); }
    if (s.liv <= 0) this.krossa(s);
  }
  krossa(s) {
    s.dod = true; const S = B.STEN[s.st], R = this.R; this.stenar.splice(this.stenar.indexOf(s), 1); this.fick.sten++; if (s.st > 1) this.fick.stora++;
    const n = S.bitar - (s.halv ? S.bitar >> 1 : 0); for (let i = 0; i < n; i++) this.bit(s.x, s.y, s.malm);
    if (S.delar) { const a0 = R() * PI2; S.delar.forEach((st, i) => { const a = a0 + i * PI2 / S.delar.length, q = this.sten(s.x + Math.cos(a) * s.r * .6, s.y + Math.sin(a) * s.r * .6, st, s.ring, s.malm); q.vx = Math.cos(a) * 26; q.vy = Math.sin(a) * 26; }); }
    if (s.st > 1 && this.geodSort?.length && this.fick.geoder.length < this.geodTak && R() < B.GEOD_CHANS * (s.st === 3 ? 2 : 1) * this.m.geod) this.bitar.push({ x: s.x, y: s.y, vx: 0, vy: -20, geod: this.geodSort[R() * this.geodSort.length | 0], t: 0, id: this.id++ });
    this.sag('kross', { s });
  }
  bit(x, y, malm, rikt) { const a = rikt ?? this.R() * PI2, v = 22 + this.R() * 34; this.bitar.push({ x: x + Math.cos(a) * 3, y: y + Math.sin(a) * 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, malm, ren: this.R() < B.REN * this.m.ren, t: 0, id: this.id++ }); }
  stenSteg(dt) { for (const s of this.stenar) { s.slag = Math.max(0, s.slag - dt); if (s.vx || s.vy) { s.x += s.vx * dt; s.y += s.vy * dt; const k = Math.exp(-dt * 2); s.vx *= k; s.vy *= k; if (H(s.vx, s.vy) < 1) s.vx = s.vy = 0; } } }
  bitSteg(dt) {
    const { p } = this, rack = this.u.drag;
    for (const b of this.bitar) {
      b.t += dt; const dx = p.x - b.x, dy = p.y - b.y, d = H(dx, dy) || 1, kan = b.geod || this.last.length < this.platser;
      if (b.t > .35 && kan && !this.hemfard && (d < rack || b.drar)) { b.drar = true; const v = 95 + 40 * Math.min(3, rack / d), k = Math.min(1, dt * 7); b.vx += (dx / d * v - b.vx) * k; b.vy += (dy / d * v - b.vy) * k; }
      else { const k = Math.exp(-dt * 2.2); b.vx *= k; b.vy *= k; b.drar = false; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > .35 && d < p.r + 5) this.ta(b);
    }
    this.bitar = this.bitar.filter((b) => !b.tagen && b.t < 70);
  }
  ta(b) {
    if (b.geod) { b.tagen = true; this.fick.geoder.push(b.geod); this.sag('geod', { b }); return; }
    if (this.last.length < this.platser) { b.tagen = true; this.last.push(b.malm); this.fick.malm++; if (b.ren) this.fick.rena.push(b.malm); this.sag('malm', { b, n: this.last.length }); }
    if (this.last.length >= this.platser && !this.full) { this.full = true; this.sag('full', {}); }
  }

  // ---------- vapnen ----------
  vapnen(dt) {
    const { u, p } = this, andel = u.vapen.length > 1 ? .6 : 1;
    u.vapen.forEach((k, i) => {
      this.kalas[i] -= dt * this.m.takt; const kraft = u.kanon * B.VAPEN[k].kraft * andel * this.m.vapen;
      if (k === 'vakt') return this.vaktSteg(dt, kraft);
      if (this.kalas[i] > 0) return;
      const m = this.narmaste(this.fiender, p, { nova: 74, mina: 90, rals: 190, bage: 105 }[k] || 145); if (!m) return;
      const tid = avst(p, m) / 230, a = Math.atan2(m.y + m.vy * tid * .7 - p.y, m.x + m.vx * tid * .7 - p.x);
      this.sag('skott', { k, x: p.x, y: p.y, a }); this.skjutVapen(k, i, kraft, a, m);
    });
    for (const m of this.minor) { m.t -= dt; if (this.narmaste(this.fiender, m, 20) || m.t <= 0) { m.t = 0; this.sag('small', { x: m.x, y: m.y, r: 26 }); for (const q of this.fiender) if (avst(q, m) < 30 + q.r) this.skada(q, m.n); } }
    this.minor = this.minor.filter((m) => m.t > 0);
  }
  skjutVapen(k, i, kraft, a, m) {
    const { p } = this, fram = (v, fart, o) => this.skott.push({ x: p.x + Math.cos(v) * 9, y: p.y + Math.sin(v) * 9, vx: Math.cos(v) * fart, vy: Math.sin(v) * fart, t: .8, typ: k, ...o });
    if (k === 'puls') { this.kalas[i] = .28; fram(a, 230, { n: kraft * .28 }); }
    if (k === 'hagel') { this.kalas[i] = .75; for (let j = -2; j <= 2; j++) fram(a + j * .13, 230, { n: kraft * .75 / 4, t: .45 }); }
    if (k === 'raket') { this.kalas[i] = .95; for (const j of [-1, 1]) fram(a + j * .9, 90, { n: kraft * .95 / 2, mal: m, t: 2.2 }); }
    if (k === 'mina') { this.kalas[i] = 1.2; this.minor.push({ x: p.x - Math.cos(p.v) * 10, y: p.y - Math.sin(p.v) * 10, t: 7, n: kraft * 1.2 }); }
    if (k === 'bage') {
      this.kalas[i] = .5; const l = [[p.x, p.y]], tagna = new Set(); let fran = p;
      for (let j = 0; j < 3; j++) { const n = this.narmaste(this.fiender, fran, j ? 60 : 105, (f) => !tagna.has(f)); if (!n) break; tagna.add(n); l.push([n.x, n.y]); this.skada(n, kraft * .5 * [.62, .42, .3][j]); fran = n; } this.sag('bage', { l });
    }
    if (k === 'rals') {
      this.kalas[i] = 1.3; for (const f of this.fiender) { const dx = f.x - p.x, dy = f.y - p.y, l = dx * Math.cos(a) + dy * Math.sin(a), t = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (l > 0 && l < 200 && t < f.r + 4) this.skada(f, kraft * 1.3); }
      this.sag('rals', { x: p.x, y: p.y, ex: p.x + Math.cos(a) * 200, ey: p.y + Math.sin(a) * 200 });
    }
    if (k === 'nova') { this.kalas[i] = 1.1; this.sag('nova', { x: p.x, y: p.y, r: 78 }); for (const f of this.fiender) if (avst(f, p) < 78 + f.r) { this.skada(f, kraft * .88); const v = vink(p, f); f.x += Math.cos(v) * 5; f.y += Math.sin(v) * 5; } }
  }
  vaktSteg(dt, kraft) { for (const d of this.vakter) { const a = this.t * 1.7 + d.i * Math.PI; d.x = this.p.x + Math.cos(a) * 21; d.y = this.p.y + Math.sin(a) * 21; d.cd -= dt; if (d.cd > 0) continue; const m = this.narmaste(this.fiender, d, 125); if (m) { d.cd = .55; const v = vink(d, m); this.skott.push({ x: d.x, y: d.y, vx: Math.cos(v) * 230, vy: Math.sin(v) * 230, t: .7, typ: 'puls', n: kraft * .55 / 2 }); } } }
  skada(f, n) { if (f.dod) return; if (f.dold) n *= .25; f.liv -= n; f.slag = .1; this.sag('traff', { f, n }); if (f.liv <= 0) this.dodad(f); }
  dodad(f) {
    f.dod = true;
    if (f.vakt) { this.vaktSlagen = true; this.sag('vaktdod', { f }); for (let i = 0; i < 8; i++) this.bit(f.x, f.y, oreIn(this.balte, 2)); this.eld.length = 0; for (const q of this.fiender) if (q !== f && !q.dod) { q.dod = true; this.sag('dod', { f: q }); } this.p.skydd = 4; return; }
    this.fick.fiender++; this.sag('dod', { f }); for (const m of f.stulet) this.bit(f.x, f.y, m);
    if (f.typ === 'manet' && !f.liten) for (const i of [-1, 1]) this.fiende('manet', f.x + i * 8, f.y, { liten: true, r: 5, liv: f.max * .3 });
  }

  // ---------- fienderna ----------
  fiende(typ, x, y, o = {}) {
    const F = B.FIENDE[typ], hard = 1 + (this.vag ? this.vag * .1 : .22 * this.ring(x, y));
    const f = { id: this.id++, typ, x, y, vx: 0, vy: 0, r: F.r, liv: F.liv * this.niva * hard, skada: F.skada * this.nivaT * (1 + (this.vag || 0) * .035), fart: F.fart, cd: 1 + this.R(), t: this.R() * 9, slag: 0, v: 0, stulet: [], ...o };
    f.max = f.liv; this.fiender.push(f); this.sag('fiende', { f }); return f;
  }
  slapp(n, langt = 210) {
    const l = Object.keys(B.FIENDE).filter((k) => B.FIENDE[k].f <= this.stegNr), nyast = l.slice(-4), v0 = this.R() * PI2;
    for (let i = 0; i < n; i++) {
      const ur = this.R() < .75 ? nyast : l, typ = ur[this.R() * ur.length | 0], v = v0 + i * .5, x = this.p.x + Math.cos(v) * langt, y = this.p.y + Math.sin(v) * langt; if (this.lage === 'vanlig' && H(x, y) < 130) continue;
      for (let j = 0; j < (typ === 'mal' ? 2 : 1); j++) this.fiende(typ, x + j * 14, y + j * 9);
    }
  }
  fiendeSteg(dt) {
    const { p } = this;
    if (this.lage === 'vanlig' && !this.hemfard && !this.bo?.vaken) { this.fT -= dt; if (this.fT <= 0) { const ring = this.ring(p.x, p.y); this.fT = 13 - ring * 1.6 + this.R() * 5; if (this.fiender.length < 4 + ring * 2 && H(p.x, p.y) > 120) this.slapp(1 + (this.stegNr > 3 ? 1 : 0) + (ring > 0 && this.R() < .6 ? 1 : 0)); } }
    for (const f of [...this.fiender]) {
      if (f.dod) continue; f.t += dt; f.slag = Math.max(0, f.slag - dt); if (f.vakt) { this.vaktarSteg(f, dt); continue; }
      f.cd -= dt; const d = avst(f, p) || 1, a = vink(f, p), [mx, my, tr] = this.tanke(f, d, a, dt), k = 1 - Math.exp(-dt * tr);
      f.vx += (mx - f.vx) * k; f.vy += (my - f.vy) * k; f.x += f.vx * dt; f.y += f.vy * dt; if (mx || my) f.v = Math.atan2(f.vy, f.vx);
      if (f.typ !== 'rocka') for (const s of this.stenar) { const min = s.r + f.r * .7; if (Math.abs(f.x - s.x) < min && avst(f, s) < min) { const v = vink(s, f); f.x = s.x + Math.cos(v) * min; f.y = s.y + Math.sin(v) * min; } }
      if (d < f.r + p.r - 1 && p.skydd <= 0 && !this.hemfard) {
        this.ont(f.skada, f); f.vx -= Math.cos(a) * 90; f.vy -= Math.sin(a) * 90; p.vx += Math.cos(a) * 60; p.vy += Math.sin(a) * 60; if (this.m.tagg) this.skada(f, this.u.kanon * this.m.tagg);
        if (f.typ === 'borre' && !f.dod) { this.sag('small', { x: f.x, y: f.y, r: 20 }); this.dodad(f); }
      }
      if (d > 430 && this.lage === 'vanlig') f.dod = true;
    }
    this.fiender = this.fiender.filter((f) => !f.dod);
  }
  // hur varje sort rör sig: [fart x, fart y, hur kvickt den svänger]
  tanke(f, d, a, dt) {
    const F = f.fart, mot = (v, s, tr = 3) => [Math.cos(v) * s, Math.sin(v) * s, tr];
    switch (f.typ) {
      case 'mal': return mot(a + Math.sin(f.t * 5) * .8, F * (.8 + .4 * Math.sin(f.t * 3)));
      case 'borre': return mot(a, d < 150 ? F * 1.6 : F * .4);
      case 'krabba': {
        if (f.stulet.length >= 2) { if (d > 330) f.dod = true; return mot(a + Math.PI, F); }
        let b = null, bd = 150; for (const q of this.bitar) if (!q.geod && !q.tagen) { const l = avst(q, f); if (l < bd) { bd = l; b = q; } }
        if (!b) return mot(a + Math.sin(f.t * 2) * 1.1, F * .8); if (bd < f.r + 5) { b.tagen = true; f.stulet.push(b.malm); this.sag('stold', { f }); } return mot(vink(f, b), F);
      }
      case 'pirat': if (f.cd <= 0 && d < 150) { f.cd = 1.9; this.skjut(f, a, 95); } return mot(d > 95 ? a : d < 65 ? a + Math.PI : a + 1.5, F);
      case 'manet': return mot(a, F * (.5 + Math.max(0, Math.sin(f.t * 3)) * 1.3));
      case 'torn': if (f.cd <= 0 && d < 170) { f.cd = 2.4; for (let i = -1; i <= 1; i++) this.skjut(f, a + i * .24, 85); } return [0, 0, 3];
      case 'bagge':
        if (f.rus > 0) { f.rus -= dt; return mot(f.rv, 165, 12); } if (f.ladda > 0) { f.ladda -= dt; if (f.ladda <= 0) { f.rus = .75; f.rv = a; this.sag('rusa', { f }); } return [0, 0, 6]; }
        if (f.cd <= 0 && d < 120) { f.cd = 3.4; f.ladda = .6; } return mot(a, F);
      default: f.dold = Math.sin(f.t * 1.4) > .25; if (!f.dold && f.cd <= 0 && d < 130) { f.cd = 2.6; for (let i = 0; i < 6; i++) this.skjut(f, i * PI2 / 6 + f.t, 62); } return mot(a + Math.sin(f.t * 1.2) * .9, F * (f.dold ? 1.25 : .7));
    }
  }
  skjut(f, a, v) { this.eld.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, n: f.skada, t: 3.2, r: 3 }); this.sag('eld', { x: f.x, y: f.y }); }
  ont(n, kalla) {
    const { p } = this; if (p.skydd > 0 || this.klar) return; p.sen = 0; p.skydd = .55; p.traff = .3;
    if (p.skold > 0) { const q = Math.min(p.skold, n); p.skold -= q; n -= q; this.sag('skold', { x: p.x, y: p.y }); if (n <= 0) return; }
    p.liv -= n; this.sag('ont', { n, x: p.x, y: p.y, kalla }); if (p.liv <= 0) { p.liv = 0; this.sag('sonder', { x: p.x, y: p.y }); this.slut(true); }
  }
  skottSteg(dt) {
    const { p } = this;
    for (const s of this.skott) {
      s.t -= dt; if (s.mal?.dod) s.mal = this.narmaste(this.fiender, s, 120);
      if (s.mal) { const a = Math.atan2(s.vy, s.vx), b = a + Math.max(-7 * dt, Math.min(7 * dt, vskil(vink(s, s.mal), a))), v = Math.min(190, H(s.vx, s.vy) + 200 * dt); s.vx = Math.cos(b) * v; s.vy = Math.sin(b) * v; }
      s.x += s.vx * dt; s.y += s.vy * dt; const f = this.fiender.find((q) => !q.dod && avst(q, s) < q.r + 4); if (f) { s.t = 0; this.skada(f, s.n); this.sag('gnista', { x: s.x, y: s.y, typ: s.typ }); continue; }
      const g = this.stenar.find((q) => Math.abs(q.x - s.x) < q.r && avst(q, s) < q.r); if (g) { s.t = 0; this.sag('gnista', { x: s.x, y: s.y, typ: s.typ }); this.borra(g, s.n * .15, vink(g, p)); }
    }
    this.skott = this.skott.filter((s) => s.t > 0);
    for (const s of this.eld) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (avst(s, p) < p.r - 1 + s.r) { s.t = 0; if (!this.hemfard) this.ont(s.n, s); } else if (this.stenar.some((q) => Math.abs(q.x - s.x) < q.r && avst(q, s) < q.r)) s.t = 0; }
    this.eld = this.eld.filter((s) => s.t > 0);
  }

  // ---------- väktaren ----------
  boSteg() {
    const b = this.bo; if (!b || b.vaken || this.hemfard || avst(this.p, b) > 125) return; b.vaken = true; const S = 1 + .35 * (this.igen || 0), liv = B.VAKTARE.liv * this.niva * S * B.VAKTARE.ggr[this.balte] * (1 - B.VAKTARE.arr * Math.min(B.VAKTARE.arrMax, this.arr || 0));
    this.vakten = { id: this.id++, vakt: 1, typ: 'vakt', nr: this.balte, x: b.x, y: b.y, vx: 0, vy: 0, r: B.VAKTARE.r, liv, max: liv, skada: B.VAKTARE.skada * this.nivaT * (1 + .15 * (this.igen || 0)), fart: 30, t: 0, cd: 2.2, fas: 0, slag: 0, v: 0, stulet: [] };
    this.fiender = [this.vakten]; this.sag('vaknar', { f: this.vakten });
  }
  // varje väktare har två egna anfall. När halva livet är borta blir de snabbare och ett ringanfall kommer till
  vaktarSteg(f, dt) {
    const { p } = this, a = vink(f, p), d = avst(f, p), arg = f.liv < f.max * .5, A = [['ring', 'yngel'], ['ring', 'solfjader'], ['rusa', 'solfjader'], ['sikta', 'yngel'], ['spiral', 'yngel'], ['rusa', 'ring'], ['sikta', 'rusa'], ['spiral', 'ring']][f.nr];
    const g = a + Math.sin(f.t) * .9, s = f.fart * (d > 85 ? 1 : -.4); let mx = Math.cos(g) * s, my = Math.sin(g) * s, tr = 2; f.cd -= dt;
    if (f.rus > 0) { f.rus -= dt; mx = Math.cos(f.rv) * 170; my = Math.sin(f.rv) * 170; tr = 10; }
    if (f.ladda > 0) { f.ladda -= dt; mx = my = 0; if (f.ladda <= 0) { f.rus = .8; f.rv = a; this.sag('rusa', { f }); } }
    if (f.spi > 0) { f.spi -= dt; f.st -= dt; mx = my = 0; if (f.st <= 0) { f.st = .13; f.sv = (f.sv || 0) + .47; this.skjut(f, f.sv, 72); if (arg) this.skjut(f, f.sv + Math.PI, 72); } }
    if (f.skur > 0) { f.st -= dt; if (f.st <= 0) { f.st = .2; f.skur--; this.skjut(f, a, 110); } }
    const k = 1 - Math.exp(-dt * tr); f.vx += (mx - f.vx) * k; f.vy += (my - f.vy) * k; f.x += f.vx * dt; f.y += f.vy * dt; const b = this.bo; if (avst(f, b) > 150) { const v = vink(b, f); f.x = b.x + Math.cos(v) * 150; f.y = b.y + Math.sin(v) * 150; }
    if (d < f.r + p.r - 2 && p.skydd <= 0) { this.ont(f.skada * 1.3, f); p.vx += Math.cos(a) * 130; p.vy += Math.sin(a) * 130; }
    if (f.cd > 0 || d > 260) return; f.cd = arg ? 2.2 : 2.9; const val = arg && f.fas % 3 === 2 ? 'ring' : A[f.fas % 2]; f.fas++; this.sag('vaktanfall', { f, val });
    if (val === 'ring') { const n = arg ? 14 : 10; for (let i = 0; i < n; i++) this.skjut(f, i * PI2 / n + f.t, 64); }
    if (val === 'solfjader') for (let i = -2; i <= 2; i++) this.skjut(f, a + i * .26, 88);
    if (val === 'sikta') { f.skur = arg ? 5 : 3; f.st = 0; } if (val === 'rusa') f.ladda = .7; if (val === 'spiral') { f.spi = 1.7; f.st = 0; }
    if (val === 'yngel' && this.fiender.length < 7) for (let i = 0; i < (arg ? 3 : 2); i++) this.fiende('mal', f.x + (this.R() - .5) * 50, f.y + (this.R() - .5) * 50);
  }

  // ---------- vraket, kometen, Rivan och vännen ----------
  vrakSteg(dt) {
    const v = this.vraket; if (!v || v.tomt) return; if (avst(this.p, v) > 46 || this.hemfard) { v.klart = Math.max(0, v.klart - dt * .5); return; }
    if (!v.larm) { v.larm = true; this.sag('vrak', {}); this.slapp(2, 170); } v.klart += dt; if (v.klart >= B.VRAK.sek) { v.tomt = true; this.fick.vrak = 1; this.sag('vrakklart', { v }); }
  }
  kometSteg(dt) { const k = this.komet, f = 40 + (B.KOMET.sek - k.kvar) * .25; k.kvar -= dt; k.v += k.sv * dt; k.vx = Math.cos(k.v) * f; k.vy = Math.sin(k.v) * f; k.x += k.vx * dt; k.y += k.vy * dt; k.slag = Math.max(0, k.slag - dt); this.fT -= dt; if (this.fT <= 0) { this.fT = 9; this.slapp(2); } if (k.kvar <= 0) this.slut(false); }
  rivSteg(dt) {
    this.vagT -= dt; const tomt = this.vag && this.vagT < B.RIVAN.vag - 4 && !this.fiender.length; if (this.vagT > 0 && !tomt) return;
    if (this.vag && !this.valt) { const l = Object.keys(FORDEL).filter((k) => k !== 'skold' || this.p.maxSkold), tre = []; while (tre.length < 3) tre.push(l.splice(this.R() * l.length | 0, 1)[0]); this.vantar = tre; this.sag('fordel', { tre }); return; }
    this.valt = false; this.vag++; this.vagT = B.RIVAN.vag; this.slapp(Math.min(10, 1 + Math.ceil(this.vag * .5)), 175); this.sag('vag', { n: this.vag });
  }
  valj(i) {
    const k = this.vantar?.[i], { p, m } = this; if (!k) return null; this.vantar = null; this.valt = true; const f = FORDEL[k];
    if (k === 'vapen' || k === 'fart' || k === 'takt') m[k] *= f; if (k === 'liv') { p.maxLiv *= f; p.liv += p.maxLiv * .25; } if (k === 'lagning') p.liv = p.maxLiv; if (k === 'skold') { p.maxSkold *= f; p.skold = p.maxSkold; } if (k === 'tagg') m.tagg += f;
    p.liv = Math.min(p.maxLiv, p.liv); this.vagT = 0; this.rivSteg(0); return k;
  }
  vanSteg(dt) {
    const q = this.van, { p } = this, V = this.vingman, m = this.narmaste(this.fiender, q, 130), s = m ? null : this.narmaste(this.stenMal(), q, 60), a = this.t * .5, k = 1 - Math.exp(-dt * 2.4), dx = p.x + Math.cos(a) * 32 - q.x, dy = p.y + Math.sin(a) * 32 - q.y;
    q.vx = dx * 2.4; q.vy = dy * 2.4; q.x += dx * k; q.y += dy * k; q.v += vskil(m || s ? vink(q, m || s) : Math.atan2(dy, dx), q.v) * Math.min(1, dt * 7); q.mal = s; q.cd -= dt; if (this.hemfard) return;
    if (s) this.borra(s, this.u.borr * V * dt, vink(s, q)); if (m && q.cd <= 0) { q.cd = .4; const v = vink(q, m); this.skott.push({ x: q.x, y: q.y, vx: Math.cos(v) * 230, vy: Math.sin(v) * 230, t: .7, typ: 'puls', n: this.u.kanon * V * .4 }); }
  }

  // ---------- slutet ----------
  slut(kross) {
    if (this.klar) return; const last = [...this.last], vanlig = this.lage === 'vanlig'; let tappat = 0;
    if (kross && vanlig) { tappat = Math.floor(last.length * B.TUR.forlust); for (let i = 0; i < tappat; i++) last.splice(this.R() * last.length | 0, 1); }
    this.klar = { lage: this.lage, balte: this.balte, last, tappat, kross, kvar: vanlig && this.full ? this.bitar.filter((b) => b.malm != null).map((b) => b.malm) : [], ...this.fick, tid: this.t, vaktSlagen: !!this.vaktSlagen, vag: this.vag || 0, komet: this.komet?.tagna || 0 };
    this.sag('slut', this.klar);
  }
}
