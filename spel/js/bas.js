// Hembasen: mynt, glims, mätpunkter, byggen, utrustning, smältan, samlingen och dagen. Ingen skärm här; balansagenten kör samma fil.
import * as B from './balans.js';
import { MALM } from './malm.js';
import { Tur, slump } from './varld.js';
const nu = () => Date.now();
export const dagNr = (t = nu()) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const veckNr = (d = dagNr()) => Math.floor((d + 3) / 7);       // börjar på en måndag
export const SORT = { vapen: B.VAPEN, verktyg: B.VERKTYG, modul: B.MODUL };
export function nyttSpel() {
  const niva = {}; for (const k in B.ALLT) niva[k] = B.startNiva(k);
  return {
    v: 1, mynt: B.START.mynt, glim: B.START.glim, mat: 0, niva, ute: { vapen: ['puls'], verktyg: 'strale', modul: [] }, sedda: ['puls', 'strale'], bok: {}, rena: {}, vakter: {}, igen: {}, arr: {},
    ugn: [], ko: [], hoppat: 0, smalt: 0, blad: 0, komet: { dag: 0, bast: 0 }, vrak: 0, riv: { bast: 0, v: 0, vecka: 0, tagen: 0 }, vingman: { dag: 0, kod: null }, sten: { v: 0, n: 0, tagen: 0 }, fyr: 0,
    gava: { n: 0, dag: 0, svit: 0 }, uppdrag: null, stil: { FARG: 'koppar', FLAMMA: 'glod', HJALM: 'ingen', FORM: 'mygga' }, agda: ['koppar', 'glod', 'ingen', 'mygga'],
    kopt: {}, kvitton: [], pass: 0, dagar: 0, senast: nu(), sett: {}, sum: { turer: 0, malm: 0, fiender: 0, mynt: 0, stora: 0, kross: 0 },
  };
}
export class Bas {
  constructor(S = nyttSpel(), sag = () => {}) { this.S = S; this.sag = sag; this.rakna(); }
  // varde = mynt per sekund som malmen är värd just nu
  rakna() { let v = B.BAS; for (const k in B.ALLT) for (let n = 1 + B.startNiva(k); n <= this.S.niva[k]; n++) v *= B.okning(k, n); this.varde = v; }
  nv(k) { return this.S.niva[k] || 0; }
  get steg() { return this.S.niva.karna; }
  get balte() { return B.balteFor(this.steg); }
  sek(s) { return B.jamn(this.varde * s); }
  far(n, varfor) { n = Math.max(0, Math.round(n)); if (n) { this.S.mynt += n; this.S.sum.mynt += n; this.sag('mynt', { n, varfor }); } return n; }
  glimma(n, varfor) { if (n) { this.S.glim += n; this.sag('glim', { n, varfor }); } return n; }
  mata(n) { this.S.mat = Math.min(this.S.mat + n, B.matKrav(this.steg) * 1.5); }

  // ---- köpa ----
  synlig(k) { return this.steg >= B.ALLT[k].r; }
  // vad som fattas: max, steg (kärnan är för liten), vaktare (slå bältets väktare), mat (mätpunkter), dyrt eller kop
  lage(k) {
    const n = this.nv(k) + 1; if (n > B.maxNiva(k)) return 'max'; if (this.steg < B.kravSteg(k, n)) return 'steg';
    if (k === 'karna') { if (this.steg % B.PER_BALTE === 0 && !this.S.vakter[this.balte]) return 'vaktare'; if (this.S.mat < B.matKrav(this.steg)) return 'mat'; }
    return this.S.mynt >= B.pris(k, n) ? 'kop' : 'dyrt';
  }
  kopa(k) {
    if (this.lage(k) !== 'kop') return null; const { S } = this, n = this.nv(k) + 1, p = B.pris(k, n), b0 = this.balte; S.mynt -= p; S.niva[k] = n; this.rakna();
    if (k === 'karna') { S.mat = Math.max(0, S.mat - B.matKrav(n - 1)); this.glimma(B.GLIM.karna, 'karna'); if (this.balte !== b0) this.sag('balte', { b: this.balte }); for (const x of this.nyttPa(n)) this.sag('nytt', x); }
    this.bocka('kop', 1); if (k === 'smalta') this.fyllUgn(); this.sag('kopt', { k, n, p }); return { k, n, p, flytt: this.balte !== b0 };
  }
  // det som öppnar på ett steg: utrustning, byggen, lägen och den andra platsen
  nyttPa(s) {
    const l = []; for (const [sort, o] of Object.entries(SORT)) for (const k in o) if (o[k].s === s) l.push({ sort, k }); for (const k in B.ALLT) if (B.ALLT[k].r === s && s > 1) l.push({ sort: 'bygge', k });
    for (const k in B.LAGEN) if (B.LAGEN[k] === s) l.push({ sort: 'lage', k }); for (const k in B.PLATS2) if (B.PLATS2[k] === s) l.push({ sort: 'plats', k }); for (const k in B.GEOD) if (B.GEOD[k].s === s && s > 2) l.push({ sort: 'geod', k }); return l;
  }
  oppen(k) { return this.steg >= B.LAGEN[k]; }

  // ---- utrustningen ----
  har(sort, k) { return this.steg >= SORT[sort][k].s; }
  antal(sort) { return sort === 'verktyg' ? 1 : sort === 'vapen' ? (this.steg >= B.PLATS2.vapen ? 2 : 1) : this.steg >= B.PLATS2.modul ? 2 : this.steg >= B.MODUL.sack.s ? 1 : 0; }
  pa(sort, k) { return sort === 'verktyg' ? this.S.ute.verktyg === k : this.S.ute[sort].includes(k); }
  valj(sort, k) {
    if (!this.har(sort, k)) return false; const U = this.S.ute; if (!this.S.sedda.includes(k)) this.S.sedda.push(k); if (sort === 'verktyg') { U.verktyg = k; return true; }
    const l = U[sort], i = l.indexOf(k); if (i >= 0) { if (sort === 'vapen' && l.length === 1) return false; l.splice(i, 1); return true; } if (l.length >= this.antal(sort)) l.shift(); l.push(k); return true;
  }
  osedda() { return Object.entries(SORT).flatMap(([sort, o]) => Object.keys(o).filter((k) => this.har(sort, k) && !this.S.sedda.includes(k))); }
  utrustning() {
    const n = (k) => this.nv(k), { ute } = this.S;
    return { borr: B.borrKraft(n('borr')), borrNiva: n('borr'), kanon: B.kanonKraft(n('kanon')), liv: B.skrovLiv(n('skrov')), skold: B.skoldLiv(n('skold')), platser: B.platser(n('last')) + (this.S.kopt.dot ? B.DOT_PLATSER : 0), fart: B.fart(n('motor')), drag: B.drag(n('magnet')), syn: B.syn(n('radar')), vapen: [...ute.vapen], verktyg: ute.verktyg, moduler: [...ute.modul] };
  }

  // ---- ut på tur ----
  geodSort() { return this.nv('smalta') && this.S.ko.length < B.GEOD_KO ? Object.keys(B.GEOD).filter((k) => this.steg >= B.GEOD[k].s) : []; }
  vaktareUte() { return this.oppen('vaktare') && this.steg % B.PER_BALTE === 0 && !this.S.vakter[this.balte]; }
  kometKlar() { return this.oppen('komet') && this.S.komet.dag !== dagNr(); }
  vingmanKlar() { return this.oppen('vingman') && this.S.vingman.dag !== dagNr(); }
  vrakUte() { return this.oppen('vrak') && this.S.vrak !== dagNr(); }
  // en slagen väktare går att utmana igen, starkare för varje gång
  igen(b) { return !!this.S.vakter[b]; }
  tur({ lage = 'vanlig', balte = this.balte, vingman = 0, utmana = false, lektion = false } = {}, sag) {
    const { S } = this, d = dagNr(), u = this.utrustning(), o = { lage, u, balte, stegNr: this.steg, fro: d * 131 + S.sum.turer * 17 + (lage === 'komet' ? 5 : 0), geodSort: this.geodSort(), geodTak: B.GEOD_KO - S.ko.length, forsta: S.sum.turer === 0 || lektion };
    if (lage === 'vanlig') { o.vaktare = utmana || (balte === this.balte && this.vaktareUte()); o.igen = utmana ? S.igen[balte] || 1 : 0; o.arr = utmana ? 0 : (S.arr ||= {})[balte] || 0; o.vrak = this.vrakUte(); o.fyr = !!S.fyr; S.fyr = 0; }
    if (vingman && this.vingmanKlar()) { o.vingman = vingman; S.vingman.dag = d; } return new Tur(o, sag);
  }
  // Hemma igen: sälj, bokför, lämna geoderna. Ger allt som resultatet visar.
  landa(T) {
    const { S } = this, r = T.klar, d = dagNr(), v = veckNr(), forsta = S.sum.turer === 0, en = this.varde * B.TUR.sek / B.TUR.plan(this.steg), gammal = r.balte < this.balte ? .75 : 1;
    const ut = { lage: r.lage, mynt: 0, glim: 0, rader: [], nya: [], rena: [], geoder: r.geoder, tappat: r.tappat, kross: r.kross, vaktare: null, vrak: null, vag: r.vag, rekord: false, stor: null, kvar: { n: r.kvar.length, mynt: 0 }, fiender: r.fiender, full: T.full };
    const varde = (m) => en * B.RING[m % 3].varde * gammal, rad = (k, m, n = 1) => { const q = ut.rader.find((x) => x.k === k); if (q) { q.n += n; q.mynt += m; } else ut.rader.push({ k, n, mynt: m }); ut.mynt += m; };
    for (const m of r.last) { const k = MALM[m].k; rad(k, varde(m)); if (!S.bok[k]) { ut.nya.push(k); ut.glim += B.GLIM.malm; this.mata(B.MAT.ny); } S.bok[k] = (S.bok[k] || 0) + 1; this.mata(B.MAT.bit); } ut.kvar.mynt = Math.round(r.kvar.reduce((a, m) => a + varde(m), 0));
    for (const m of r.rena) { const k = MALM[m].k; if (!S.rena[k]) { S.rena[k] = 1; ut.rena.push(k); ut.glim += B.GLIM.ren; } }
    if (r.fiender) { rad('skrot', this.varde * B.TUR.sek * B.SKROT * r.fiender, r.fiender); this.mata(B.MAT.fiende * r.fiender); }
    if (forsta) { const fattas = B.pris('borr', 2) + 5 - ut.mynt; if (fattas > 0) rad('bonus', fattas); }
    if (r.lage === 'komet') { S.komet.dag = d; ut.rekord = r.komet > S.komet.bast; S.komet.bast = Math.max(S.komet.bast, r.komet); ut.glim += B.KOMET.glim; rad('komet', this.sek(B.KOMET.mynt) * Math.min(1.5, .4 + r.komet / 30)); }
    if (r.lage === 'rivan') {
      const R = S.riv; if (R.v !== v) Object.assign(R, { v, vecka: 0, tagen: 0 }); const vagor = Math.max(0, r.vag - 1); ut.rekord = r.vag > R.bast; if (ut.rekord) { if (R.bast) ut.glim += B.RIVAN.rekord; R.bast = r.vag; } R.vecka += vagor;
      if (vagor) rad('vagor', this.sek(B.RIVAN.mynt * vagor), vagor); ut.glim += Math.min(4, Math.floor(vagor / B.RIVAN.glimVar)) * B.RIVAN.glim; if (!R.tagen && R.vecka >= B.RIVMAL.vagor) { R.tagen = 1; ut.rivmal = B.RIVMAL.glim; ut.glim += B.RIVMAL.glim; }
    }
    if (r.vrak) { S.vrak = d; rad('vrak', this.sek(B.VRAK.mynt)); ut.glim += B.VRAK.glim; ut.vrak = S.blad < B.VRAK.blad ? S.blad++ : -1; }
    if (r.vaktSlagen) { const ny = !S.vakter[r.balte]; ut.vaktare = { b: r.balte, ny }; S.vakter[r.balte] = 1; S.igen[r.balte] = (S.igen[r.balte] || 0) + 1; ut.glim += ny ? B.GLIM.vaktare : 2; rad('vaktare', this.sek(ny ? 150 : 90)); }
    else if (T.bo?.vaken && !T.igen) S.arr[r.balte] = (S.arr[r.balte] || 0) + 1;
    for (const g of r.geoder) this.tillSmaltan(g);
    if (S.sten.v !== v) Object.assign(S.sten, { v, n: 0, tagen: 0 }); S.sten.n += r.last.length; S.sum.turer++; S.sum.malm += r.last.length; S.sum.fiender += r.fiender; S.sum.stora += r.stora; if (r.kross) S.sum.kross++;
    ut.mynt = ut.rader.reduce((a, q) => a + Math.round(q.mynt), 0); ut.komet = r.komet; this.far(ut.mynt, 'tur'); this.glimma(ut.glim, 'tur'); this.bocka('turer', 1); this.bocka('malm', r.last.length); this.bocka('fiender', r.fiender); this.bocka('stora', r.stora); this.ugnTid(); return ut;
  }

  // ---- smältan ----
  tillSmaltan(k) { this.S.ko.push({ k, id: ++this.S.smalt }); this.fyllUgn(); }
  fyllUgn() { const { S } = this; while (S.ko.length && this.nv('smalta') && S.ugn.length < B.ugnar(this.nv('smalta'))) { const q = S.ko.shift(); q.slut = nu() + B.GEOD[q.k].t * 1000; S.ugn.push(q); } }
  ugnTid() { for (const q of this.S.ugn) if (!q.klar && q.slut <= nu()) { q.klar = 1; this.sag('ugnKlar', q); } }
  hopp(q) { return this.S.hoppat ? B.hoppPris((q.slut - nu()) / 1000) : 0; }
  hoppa(q) { const p = this.hopp(q); if (q.klar || this.S.glim < p) return false; this.S.glim -= p; this.S.hoppat++; q.klar = 1; return true; }
  hamta(q) {
    const { S } = this; if (!q.klar) return null; S.ugn = S.ugn.filter((x) => x !== q); const L = B.GEODLON[q.k], ut = { k: q.k, mynt: this.sek(L.sek), glim: L.glim || 0, ren: null };
    if (L.ren) { const saknas = MALM.slice(0, (this.balte + 1) * 3).filter((m) => S.bok[m.k] && !S.rena[m.k]); if (saknas.length) { ut.ren = saknas[Math.random() * saknas.length | 0].k; S.rena[ut.ren] = 1; ut.glim += B.GLIM.ren; } }
    this.far(ut.mynt, 'geod'); this.glimma(ut.glim, 'geod'); this.mata(B.MAT.geod); this.bocka('geoder', 1); this.fyllUgn(); return ut;
  }

  // ---- dagen ----
  dagens() {
    const { S } = this, d = dagNr(); if (S.uppdrag?.dag !== d) { const R = slump(d * 3 + 1), l = Object.keys(B.UPPDRAG).filter((k) => k !== 'geoder' || this.steg > 3), tre = []; while (tre.length < 3) { const k = l.splice(R() * l.length | 0, 1)[0]; tre.push({ k, n: 0, mal: B.UPPDRAG[k], tagen: false }); } S.uppdrag = { dag: d, l: tre }; } return S.uppdrag;
  }
  bocka(k, n) { if (!n) return; const u = this.dagens().l.find((q) => q.k === k); if (u && u.n < u.mal) { u.n = Math.min(u.mal, u.n + n); if (u.n === u.mal) this.sag('uppdrag', { k }); } }
  taUppdrag(i) { const D = this.dagens(), u = D.l[i]; if (!u || u.tagen || u.n < u.mal) return null; u.tagen = true; const g = { mynt: this.sek(B.UPPDRAG_SEK), glim: B.GLIM.uppdrag + (D.l.every((q) => q.tagen) ? B.GLIM.allaUppdrag : 0) }; this.far(g.mynt, 'uppdrag'); this.glimma(g.glim, 'uppdrag'); return g; }
  gavaKlar() { return this.S.sum.turer > 0 && this.S.gava.dag !== dagNr(); }
  gavan(i) { const G = B.GAVOR[i % 7], bonus = Math.min(B.SVIT.max, Math.max(0, this.S.gava.svit - 1) * B.SVIT.per); return { mynt: G.sek ? this.sek(G.sek * (1 + bonus)) : 0, glim: G.glim || 0 }; }
  // En missad dag tar aldrig något: korten och bonusen fortsätter där man var
  taGava() { if (!this.gavaKlar()) return null; const G = this.S.gava, d = dagNr(); G.svit = d - G.dag === 1 ? G.svit + 1 : Math.max(1, G.svit); const g = this.gavan(G.n); G.n++; G.dag = d; this.far(g.mynt, 'gava'); this.glimma(g.glim, 'gava'); return { ...g, svit: G.svit }; }
  borta() { const s = (nu() - this.S.senast) / 1000; this.ugnTid(); if (s < B.BORTA.minst || this.S.sum.turer < 3) return 0; return Math.round(this.varde * B.BORTA.andel * B.AKTIV * Math.min(s, B.BORTA.tim * 3600 * (1 + B.BORTA.perNiva * this.nv('garage')))); }
  spar() { this.S.senast = nu(); return this.S; }

  // ---- veckans jättesten med vänner ----
  veckosten(vanner = [], ta = false) {
    const K = this.S.sten, v = veckNr(); if (K.v !== v) Object.assign(K, { v, n: 0, tagen: 0 }); const deras = vanner.reduce((a, q) => a + (q.vecka === v ? +q.vfynd || 0 : 0), 0), mal = B.stenMal(vanner.length), har = K.n + deras, full = vanner.length > 0 && har >= mal; if (!ta) return { v, jag: K.n, deras, har, mal, full, tagen: !!K.tagen };
    if (!full || K.tagen) return null; K.tagen = 1; const g = { mynt: this.sek(B.VECKOSTEN.sek), glim: B.VECKOSTEN.glim }; this.far(g.mynt, 'sten'); this.glimma(g.glim, 'sten'); return g;
  }

  // ---- glims ----
  stil(grupp, k) { const { S } = this; if (!S.agda.includes(k)) { const p = B.STIL[grupp]?.[k]; if (p == null || S.glim < p) return false; S.glim -= p; S.agda.push(k); } S.stil[grupp] = k; return true; }
  tandFyr() { const { S } = this; if (S.fyr || S.glim < B.FYR) return false; S.glim -= B.FYR; S.fyr = 1; return true; }

  // ---- köpen i App Store ----
  ge(sku) {
    const { S } = this, K = B.KOP[sku], ag = (k) => { if (!S.agda.includes(k)) S.agda.push(k); }; if (!K) return; S.kopt[sku] = (S.kopt[sku] || 0) + 1;
    if (K.dot || K.allt) S.kopt.dot ||= 1; if (K.former || K.allt) { S.kopt.hulls ||= 1; B.FORMER.forEach(ag); } (K.stil || []).forEach(ag); this.glimma(K.glim || 0, 'kop'); this.sag('kopApp', { sku });
  }
}
