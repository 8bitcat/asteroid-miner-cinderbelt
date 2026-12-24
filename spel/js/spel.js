// Cinderbelt: slingan, basens instrument, flygturen, styrningen, sparningen och allt som binder ihop delarna.
import * as B from './balans.js';
import { Bas, nyttSpel, dagNr, veckNr } from './bas.js';
import { MALM, BALTE, VAKT } from './malm.js';
import { FlygVy, VAL as VY } from './flygvy.js';
import { BasVy } from './basvy.js';
import { t, tal, klocka } from './ord.js';
import { el, q1, visa, stang, ko, nasta, oppen, lovNar, vantar, skylt, flyg as flygaTill, stapel, byte } from './ruta.js';
import { img } from './ikoner.js';
import { ljud, musik, vakna } from './ljud.js';
import { minne, stat, stat8, tillagg, FRAGA } from './telefon.js';
import { VERSION, STATS_APP } from './config.js';
import { startaUppdatering } from './appupdate.js';
import * as P from './sidor.js';
import * as guide from './guide.js';
import * as KP from './kop.js';
import * as N from './notis.js';
import * as GC from './gamecenter.js';
import { vanner } from './vanner.js';

// ---------- sparfilen: två platser, så att en halv skrivning aldrig tar spelet ----------
const hel = (s) => s && s.v === 1 && s.niva && s.sum;
function hamta() { const s = [minne.las('spel'), minne.las('spel2')].filter(hel).sort((a, b) => (b.nr || 0) - (a.nr || 0))[0]; if (!s) return null; const n = nyttSpel(), ut = { ...n, ...s }; for (const k of ['niva', 'ute', 'stil', 'sum', 'riv', 'komet', 'vingman', 'sten', 'gava', 'kopt', 'sett']) ut[k] = { ...n[k], ...s[k] }; ut.agda = [...new Set([...n.agda, ...(s.agda || [])])]; for (const k of ['ugn', 'ko', 'kvitton']) if (!Array.isArray(ut[k])) ut[k] = []; for (const k of ['mynt', 'glim', 'mat']) if (!Number.isFinite(ut[k])) ut[k] = 0; return ut; }
const gammal = hamta(), S = gammal || nyttSpel(), h = new Bas(S, basSag), spelat = !!gammal; let stopp = false;
function spara() { if (stopp) return; S.nr = (S.nr || 0) + 1; h.spar(); minne.spara(S.nr % 2 ? 'spel' : 'spel2', S); }

// ---------- skärmen ----------
const duk = el('duk'), g = duk.getContext('2d'); let W = 0, H = 0, SK = 2;
function matt() { SK = Math.min(innerWidth, innerHeight) >= 700 ? 3 : 2; W = Math.ceil(innerWidth / SK); H = Math.ceil(innerHeight / SK); duk.width = W; duk.height = H; duk.style.width = W * SK + 'px'; duk.style.height = H * SK + 'px'; g.imageSmoothingEnabled = false; { const u = parseFloat(getComputedStyle(q1('.topp')).top) || 10; vy.matt(W, H, Math.max(0, (u + 104) / SK - 42)); } lappar(); }
const vy = new BasVy(h); let T = null, F = null, byter = false, paus = false, tid = 0, ack = 0, slutT = 0, passErbj = false, senast = {}, vanSkepp = null, senDag = dagNr();
const hall = { mynt: 0, glim: 0 }, visat = { mynt: S.mynt, glim: S.glim };
function basSag(n, d) {
  if ((n === 'mynt' || n === 'glim') && !['kop', 'karna'].includes(d.varfor)) hall[n] += d.n;
  if (n === 'uppdrag') setTimeout(() => { skylt(t('u.done'), 'uppdrag'); ljud('klar', .7); }, 700);
  if (n === 'ugnKlar' && !T) { skylt(t('s.ready'), 'geod:' + d.k); ljud('geod'); }
}

// ---------- basens instrument ----------
const nv = (k, i, text) => `<button class="nav" id="${k}" data-ga="${k}">${img(i)}<span>${t(text)}</span></button>`, rund = (k, i, text) => `<button class="rund" id="${k}" data-ga="${k}" aria-label="${t(text)}">${img(i)}${k === 'bMeny' ? '' : `<small>${t(text)}</small>`}</button>`;
el('bas').innerHTML = `<div class="topp"><div class="pung" id="pMynt">${img('mynt')}<span></span></div><button class="pung" id="pGlim" data-ga="bGlim" aria-label="${t('nav.shop')}">${img('glim')}<span></span></button><i class="luftig"></i>${rund('bMeny', 'meny', 'nav.menu')}</div><button class="mal" id="bMal" data-ga="bMal"></button><div class="sida v">${rund('bVan', 'vanner', 'nav.friends')}<div id="ugnar"></div></div><div class="sida h">${rund('bGava', 'gava', 'nav.gift')}${rund('bUppdrag', 'uppdrag', 'nav.tasks')}${rund('bStil', 'stil', 'nav.looks')}</div><div id="lappar"></div><div class="pratar"></div><button class="vart" id="bVart" data-ga="bVart">${img('radar')}<span>${t('nav.map')}</span></button><div class="panel">${nv('bUpp', 'borr', 'nav.up')}${nv('bRust', 'kanon', 'nav.gear')}<button class="fly" id="bFly" data-ga="bFly">${img('skepp:' + JSON.stringify(S.stil))}<span>${t('nav.fly')}</span></button>${nv('bSaml', 'bok', 'nav.log')}${nv('bButik', 'butik', 'nav.shop')}</div>`;
const GA = { bMeny: () => P.meny(), bGlim: () => P.butik('glims'), bMal: () => (h.lage('karna') === 'vaktare' ? P.karta() : P.verkstad(undefined, 'karna')), bGava: () => P.gava(), bUppdrag: () => P.uppdrag(), bStil: () => P.utseende(), bVan: () => P.vannerna(), bVart: () => P.karta(), bUpp: () => P.verkstad(), bRust: () => P.utrustning(), bFly: () => flyg(), bSaml: () => P.samling(), bButik: () => P.butik('start') };
el('bas').addEventListener('click', (e) => { const b = e.target.closest('[data-ga]'); if (!b || byter || T) return; ljud('klick'); const [k, a] = b.dataset.ga.split(' '); if (k === 'hus') b.classList.contains('lapp') ? P.verkstad(a === 'karna' ? undefined : 'base', a) : P.huset(a); else if (k === 'ugn') P.smaltan(); else GA[k](); });
const satt = (e, html) => { if (e && e._h !== html) { e._h = html; e.innerHTML = html; } }, vis = (id, ja) => { const e = el(id); if (e.hidden === ja) e.hidden = !ja; e.style.display = ja ? '' : 'none'; }, ny = (id, ja) => el(id).classList.toggle('ny', !!ja);
function instrument() {
  const l = h.lage('karna'), n = h.steg; satt(el('bMal'), l === 'max' ? t('goal.last') : l === 'vaktare' ? t('goal.guard', t('h.' + VAKT[h.balte])) : `${t('goal.core', n + 1)}<div><span>${img('mynt')}${stapel(S.mynt / B.pris('karna', n + 1))}</span><span>${img('mat')}${stapel(S.mat / B.matKrav(n), 'mint')}</span></div>`);
  el('bMal').classList.toggle('studs', false); const tur = S.sum.turer; vis('bMal', tur > 0); vis('bGava', tur > 0); vis('bUppdrag', h.oppen('uppdrag')); vis('bStil', n > 1); vis('bVan', n > 2); vis('bVart', n >= B.LAGEN.vaktare); vis('bSaml', tur > 0); vis('bRust', tur > 0); vis('bButik', tur > 0);
  ny('bUpp', P.kanNagot()); ny('bRust', h.osedda().length); ny('bSaml', S.sett.nyMalm); ny('bGava', h.gavaKlar()); ny('bUppdrag', h.dagens().l.some((u) => u.n >= u.mal && !u.tagen)); ny('bVart', h.vaktareUte() || h.kometKlar()); ny('bButik', !S.sett.butik && n > 3);
  const e = q1('#bFly img'), key = JSON.stringify(S.stil); if (e._k !== key) { e._k = key; e.outerHTML = img('skepp:' + key); q1('#bFly img')._k = key; } el('bFly').classList.toggle('locka', tur < 4 && !P.kanNagot());
  satt(el('ugnar'), [...S.ugn].sort((a, b) => a.slut - b.slut).slice(0, 2).map((q) => `<button class="gchip ${q.klar ? 'klar' : ''}" data-ga="ugn">${img('geod:' + q.k)}<span>${q.klar ? t('s.open') : klocka((q.slut - Date.now()) / 1000)}</span></button>`).join('')); lappar();
}
// prislappar på de byggen man har råd med, på sin plats i basen
function lappar() { const l = ['karna', ...Object.keys(B.STATION)].filter((k) => vy.P[k] && h.synlig(k) && h.lage(k) === 'kop' && S.sum.turer > 0); satt(el('lappar'), l.map((k) => `<button class="lapp ${h.nv(k) ? '' : 'bygg'}" data-ga="hus ${k}" data-k="${k}" aria-label="${P.namn(k)}"><span>${img(h.nv(k) ? 'mynt' : 'hammare')}${tal(B.pris(k, h.nv(k) + 1))}</span></button>`).join('')); flyttaLappar(); }
function flyttaLappar() { for (const e of el('lappar').children) { const q = vy.P[e.dataset.k], y = (q.y + vy.marg - vy.y) * SK + 2, syns = y > 150 && y < innerHeight - 150; e.style.visibility = syns ? '' : 'hidden'; e.style.transform = `translate(${Math.round(q.x * SK - e.offsetWidth / 2)}px,${Math.round(y / 2) * 2 - 6}px)`; } }
function raknare(dt) { for (const k of ['mynt', 'glim']) { const mal = Math.max(0, S[k] - hall[k]), d = mal - visat[k]; visat[k] = Math.abs(d) < 1 ? mal : visat[k] + d * Math.min(1, dt * 9); const e = q1(k === 'mynt' ? '#pMynt span' : '#pGlim span'), s = tal(Math.round(visat[k])); if (e._t !== s) { e._t = s; e.textContent = s; } } }
// belöningen flyger till räknaren
function lon(r, fran, strax) { const f = fran?.getBoundingClientRect ? (() => { const q = fran.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })() : [innerWidth / 2, innerHeight / 2]; for (const [k, id] of [['mynt', 'pMynt'], ['glim', 'pGlim']]) { const n = r[k] || 0; if (!n) continue; const klar = () => { hall[k] = Math.max(0, hall[k] - n); }; if (strax) klar(); else { flygaTill(k, f, id, Math.min(k === 'mynt' ? 12 : 8, n), klar); setTimeout(klar, 2600); } } if (guide.igang() && !T) setTimeout(() => guide.hande('landat'), 700); }
let pratT = 0; function prata(text) { const e = q1('.pratar'); e.innerHTML = `${img('soot:prat')}<p>${text}</p>`; e.classList.add('pa'); ljud('soot'); pratT = 5; }

// ---------- flygturen ----------
el('tur').innerHTML = `<div class="rodkant"></div><div class="tt"><button class="rund paus" id="tPaus" aria-label="${t('n.pause')}"><i></i></button><div class="matt"><div class="lv">${img('hjarta')}<span class="stapel rod"><i></i></span></div><div class="sk">${img('skold')}<span class="stapel bla"><i></i></span></div></div><div class="lastm"><span>${img('last')}<b></b></span><span class="stapel"><i></i></span></div></div><div class="vaktm" hidden></div><div class="mittm"></div><div class="tips"></div><div class="spak"><i></i></div><button class="hemk" id="tHem">${img('hem')}<span>${t('f.home')}</span></button>`;
el('tPaus').onclick = () => { if (!T || T.klar || byter || !guide.kanPausa()) return; ljud('klick'); pausa(); };
el('tHem').onclick = () => { if (!T || paus || (guide.igang() && guide.nuId() !== 'hem')) return; T.hem(); };
const pausa = () => { if (paus || !T || T.klar) return; paus = true; T.styr.x = T.styr.y = 0; P.meny(true); };
let tipT = 0; function tips(text, ms = 3.4) { satt(q1('.tips'), `<span>${text}</span>`); tipT = ms; }
const engang = (k, text) => { const s = S.sett.tips ||= {}; if (s[k] || guide.igang()) return; s[k] = 1; tips(text, 4.2); };
function storn(a, b = '') { q1('.storn')?.remove(); const e = document.createElement('div'); e.className = 'storn'; e.innerHTML = `<b>${a}</b><small>${b}</small>`; (T ? el('tur') : el('bas')).append(e); setTimeout(() => e.remove(), 2600); }
const tatt = (k, ms) => { const n = performance.now(); if (n - (senast[k] || 0) < ms) return false; senast[k] = n; return true; }, VAPENLJUD = { puls: .35, hagel: .5, raket: .4, bage: .4, mina: .4, rals: .6, nova: .5 };
function turSag(n, d) {
  F?.hande(n, d); const nara = (q) => Math.hypot(q.x - T.p.x, q.y - T.p.y) < 230;
  switch (n) {
    case 'borr': if (d.slag ? tatt('b', 60) : tatt('b', 95)) ljud(d.ader ? 'borr2' : 'borr1', d.slag ? .7 : .38, 1 + Math.random() * .12); if (T.mal === d.s && d.s.hard && d.s !== T.komet) engang('hard', t('f.hard')); guide.hande('framme'); break;
    case 'spricka': ljud('sprick', .7); break; case 'kross': ljud(['kross0', 'kross', 'kross', 'kross3'][d.s.st], .8, 1.15 - d.s.st * .06); if (d.s.st > 1) skak(); break;
    case 'malm': ljud(d.b.ren ? 'ren' : 'malm', d.b.ren ? 1 : .55, 1 + Math.min(.7, d.n / T.platser * .7)); if (d.b.ren) tips(t('f.pure')); guide.hande(d.n >= guide.MALM_KRAV || T.full ? 'malm' : 'bit'); break;
    case 'kant': if (tatt('kant', 5000)) { ljud('nej', .6); tips(t('f.edge')); } break;
    case 'geod': ljud('geod'); tips(t('f.geode')); break; case 'full': ljud('full'); if (!guide.igang()) tips(t('f.full'), 5); break;
    case 'skott': ljud(d.k, VAPENLJUD[d.k] || .4, .95 + Math.random() * .1); break; case 'traff': if (tatt('t', 70)) ljud('traff', .3); break; case 'hammare': ljud('hammare', .8); break; case 'small': if (nara(d)) ljud('smal', .6); break; case 'dod': if (nara(d.f)) ljud('smal', .5, 1.3); break;
    case 'fiende': if (!d.f.vakt) engang('auto', t('f.auto')); if (B.RING[0].till < Math.hypot(T.p.x, T.p.y)) engang('ring', t('f.ring')); break;
    case 'ont': ljud('ont', .8); skak(); if (T.p.liv < T.p.maxLiv * .35 && tatt('v', 6000)) { ljud('varning', .7); if (T.lage === 'vanlig') tips(t('f.low')); } break; case 'skold': ljud('skold', .6); engang('skold', t('f.shield')); break;
    case 'sonder': ljud('sonder'); musik(''); tips(t('f.lost')); break; case 'stold': ljud('stold', .7); if (tatt('s', 9000)) tips(t('f.thief')); break; case 'hem': ljud('hem'); guide.hande('hem'); break;
    case 'vaknar': ljud('vaknar'); musik('vakt'); storn(t('h.' + VAKT[T.balte]), t('f.guard', '').replace(/^\s*/, '').trim()); break; case 'vaktdod': ljud('fanfar'); musik('tur'); storn(t('f.guarddown')); stat('vaktare', { plats: 'balte' + (T.balte + 1) }); break;
    case 'rusa': ljud('rusa', .7); break; case 'vag': ljud('vag'); storn(t('f.wave', d.n)); break; case 'vrak': tips(t('f.wreck'), 5); break; case 'vrakklart': ljud('klar'); tips(t('f.wreckdone')); break;
    case 'fordel': setTimeout(() => T && P.fordel(d.tre, (i) => { T.valj(i); ljud('kop'); }), 350); break; case 'slut': slutT = d.kross ? 1.7 : .15; delete S.pagar; landning(); break;
  }
}
const skak = () => { if (VY.skak) try { navigator.vibrate?.(12); } catch { /* finns inte */ } };
let resultatet = null, sistaVal = {};
function landning() { const ut = h.landa(T); ut.motte = !!T.bo?.vaken; resultatet = ut; if (ut.nya.length) S.sett.nyMalm = 1; const D = S.sett.dag; S.sett.dag = D?.d === dagNr() ? { d: D.d, n: D.n + 1 } : { d: dagNr(), n: 1 }; spara(); stat('tur', { plats: T.lage }); if (S.sum.turer === 1) stat('forsta_vinst'); GC.skicka(); N.halsa(); }
async function flyg(o = {}) {
  if (T || byter) return; byter = true; stang(); sistaVal = o; q1('.pratar').classList.remove('pa'); const van = P.vingen() && h.vingmanKlar() ? vanner.cachad()?.vanner?.[Math.random() * vanner.cachad().vanner.length | 0] : null;
  ljud('start'); for (let i = 0; i < 16; i++) { vy.flyg = 1 - i / 16; await new Promise((r) => setTimeout(r, 22)); }
  await byte(() => { T = h.tur({ ...o, vingman: van ? B.VINGMAN : 0 }, turSag); F = new FlygVy(T, { ...S.stil }, h.steg, van && JSON.parse(P.skeppAv(van).slice(6))); paus = false; ack = 0; slutT = 0; el('bas').hidden = true; el('tur').hidden = false; satt(q1('.tips'), ''); el('tHem').style.display = T.lage === 'vanlig' ? '' : 'none'; hudTur(true); musik('tur'); });
  byter = false; vy.flyg = 1; const namn = T.lage === 'komet' ? t('m.comet') : T.lage === 'rivan' ? t('m.rift') : t('a.' + BALTE[T.balte]); if (S.sett.guide === undefined || S.sett.guide < 1) guide.borja('hej'); else storn(namn, T.lage === 'komet' ? t('f.comet') : '');
}
async function hem() {
  if (byter) return; byter = true; await byte(() => { T = F = null; el('tur').hidden = true; el('bas').hidden = false; el('bas').querySelector('.storn')?.remove(); vy.y = 0; vy.mal = null; instrument(); musik('bas'); }); byter = false; const ut = resultatet; resultatet = null; if (ut) visaResultat(ut);
}
function visaResultat(ut) {
  P.resultat(ut, guide.igang()); if (ut.vaktare) ko('vakt', () => P.vaktSlagen(ut.vaktare.b, ut.vaktare.ny), 1);
  if (!guide.igang()) { if (ut.kvar.n >= 4 && !S.kopt.dot) erbjudande('dot', t('x.offer.dot'), 7); else if (S.sum.turer > 9 && !S.kopt.starter && !S.kopt.all) erbjudande('starter', t('x.offer.starter'), 7); if (S.sum.turer >= 5 && S.ugn.length + S.ko.length && N.kanFraga() && S.sett.nfr !== S.pass) ko('notis', () => { S.sett.nfr = S.pass; P.fragaNotis(); }, 6); }
}
function erbjudande(k, orsak, tur) { const E = S.sett.erb ||= {}; if (passErbj || S.pass < B.ERBJUD.pass || dagNr() - (E[k] || 0) < 7 || !KP.kanKopa() || Object.keys(S.kopt).length > 2) return; passErbj = true; ko('erbjud', () => { E[k] = dagNr(); P.erbjud(k, orsak); }, tur); }
const G = {
  h, S, guide, spara, lon, flyg, iLuften: () => !!T || byter, tur: () => T, igen: () => { const v = sistaVal, ej = v.lage === 'komet' || v.lektion || (v.utmana && resultatet); setTimeout(() => { if (vantar()) { nastaSen = () => flyg(ej ? {} : v); nasta(); } else flyg(ej ? {} : v); }, 60); },
  fortsatt: () => { paus = false; ack = 0; }, avbryt: () => { paus = false; if (!T) return; if (T.lage === 'vanlig') T.hem(); else T.slut(false); }, guideSlut: () => { instrument(); if (!T) prata(t('gu.fly')); setTimeout(() => { if (h.gavaKlar() && !S.gava.n) ko('gava', P.gava, 4); nasta(); }, 9000); },
  omGuide: () => { S.sett.guide = 0; flyg({ lektion: true }); },
  byggt: (k, nytt) => { vy.byggt(k, nytt); vy.till(k); instrument(); if (k !== 'karna') { if (!P.kanNagot()) window.balans8?.ingetAttKopa(); return; } window.balans8?.niva(h.steg); stat('karna', { plats: 'karna' + h.steg }); ljud('sken'); const flytt = h.balte !== vy.balte, n = h.steg; if (flytt) { byter = true; setTimeout(async () => { await byte(() => { vy.balte = h.balte; vy.y = 0; matt(); instrument(); }); byter = false; storn(t('a.' + BALTE[h.balte]), t('y.belt')); ljud('fanfar'); setTimeout(nasta, 2400); if (!S.kopt.hulls && !S.kopt.all) erbjudande('hulls', t('x.offer.hulls'), 7); }, 500); } setTimeout(() => ko('karna', () => P.nyKarna(n, flytt), 1), flytt ? 1200 : 500); },
  nollstall: () => { stopp = true; const k = { kopt: S.kopt, kvitton: S.kvitton }, n = nyttSpel(); n.kvitton = k.kvitton; const B2 = new Bas(n); for (const x of ['dot', 'hulls', 'starter', 'all']) if (k.kopt[x]) { const gl = n.glim; B2.ge(x); n.glim = gl; } n.nr = (S.nr || 0) + 1; minne.bort('spel2'); minne.spara('spel', n); location.reload(); },
};
let nastaSen = null; vy.balte = h.balte; P.koppla(G); guide.koppla(G); lovNar(() => !T && !byter && !guide.igang() && !q1('#bas .storn'));

// ---------- styrningen: dra var som helst ----------
let finger = null, bas0 = null; const spak = q1('.spak'), tang = new Set();
duk.addEventListener('pointerdown', (e) => {
  vakna(); if (byter || oppen()) return; if (T) { if (finger != null || T.klar || guide.stilla()) return; finger = e.pointerId; duk.setPointerCapture?.(finger); bas0 = [e.clientX, e.clientY]; spak.classList.add('pa'); spak.style.transform = `translate(${Math.round(e.clientX)}px,${Math.round(e.clientY)}px)`; spak.firstChild.style.transform = ''; q1('.tumme')?.remove(); return; } finger = e.pointerId; bas0 = [e.clientX, e.clientY, e.clientY, 0]; vy.vy = 0;
});
duk.addEventListener('pointermove', (e) => {
  if (e.pointerId !== finger) return; if (T) { let dx = e.clientX - bas0[0], dy = e.clientY - bas0[1]; const l = Math.hypot(dx, dy), R = 46; if (l > R) { bas0[0] += dx * (1 - R / l) * .35; bas0[1] += dy * (1 - R / l) * .35; spak.style.transform = `translate(${Math.round(bas0[0])}px,${Math.round(bas0[1])}px)`; dx *= R / l; dy *= R / l; } T.styr.x = dx / R; T.styr.y = dy / R; spak.firstChild.style.transform = `translate(${Math.round(dx)}px,${Math.round(dy)}px)`; return; }
  const d = bas0[2] - e.clientY; bas0[2] = e.clientY; bas0[3] += Math.abs(d); if (bas0[3] > 8) { vy.flytta(d / SK); flyttaLappar(); }
});
const slapp = (e) => { if (e.pointerId !== finger) return; finger = null; if (T) { T.styr.x = T.styr.y = 0; spak.classList.remove('pa'); return; } if (e.type === 'pointerup' && bas0[3] <= 8 && !oppen() && !byter && !guide.igang()) { const k = vy.traff(e.clientX / SK, e.clientY / SK); if (k) { ljud('klick'); P.huset(k); } } };
duk.addEventListener('pointerup', slapp); duk.addEventListener('pointercancel', slapp); duk.addEventListener('wheel', (e) => { if (!T) { vy.flytta(e.deltaY / SK / 2); flyttaLappar(); } }, { passive: true }); document.addEventListener('pointerdown', vakna, { capture: true }); document.addEventListener('contextmenu', (e) => e.preventDefault());
const TANG = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }; for (const typ of ['keydown', 'keyup']) addEventListener(typ, (e) => { if (e.target.tagName === 'INPUT') return; if (TANG[e.code]) { typ === 'keydown' ? tang.add(e.code) : tang.delete(e.code); if (T && finger == null) { T.styr.x = 0; T.styr.y = 0; for (const k of tang) { T.styr.x += TANG[k][0]; T.styr.y += TANG[k][1]; } } } if (typ === 'keydown' && e.code === 'KeyH' && T && !guide.igang()) T.hem(); if (typ === 'keydown' && e.code === 'Escape') { if (T && !oppen()) pausa(); else if (oppen() && q1('#plat .moln.inne .ut')) stang(); } });

// ---------- instrumenten under turen ----------
const bredd = (e, k) => { const s = Math.max(0, Math.min(100, k * 100)).toFixed(1) + '%'; if (e._b !== s) { e._b = s; e.style.width = s; } }, E = { lv: q1('.lv .stapel i'), sk: q1('.sk .stapel i'), la: q1('.lastm .stapel i'), n: q1('.lastm b'), m: q1('.lastm'), v: q1('.vaktm'), mitt: q1('.mittm'), rod: q1('.rodkant') };
function hudTur(allt) {
  const { p } = T, n = T.lage === 'komet' ? T.komet.tagna : T.last.length; bredd(E.lv, p.liv / p.maxLiv); bredd(E.sk, p.maxSkold ? p.skold / p.maxSkold : 0); if (allt) { q1('.sk').style.display = p.maxSkold ? '' : 'none'; E.m.style.display = T.lage === 'rivan' ? 'none' : ''; } const s = `${T.last.length}/${T.platser}`; if (E.n._t !== s) { E.n._t = s; E.n.textContent = s; bredd(E.la, T.last.length / T.platser); E.m.classList.remove('studs'); void E.m.offsetWidth; if (T.last.length) E.m.classList.add('studs'); } E.m.classList.toggle('full', T.full); el('tHem').classList.toggle('lyser', T.lage === 'vanlig' && !T.hemfard && (T.full || p.liv < p.maxLiv * .35)); E.rod.classList.toggle('pa', p.liv < p.maxLiv * .3 && !T.klar);
  const v = T.vakten && !T.vakten.dod ? T.vakten : null; E.v.hidden = !v; if (v) { satt(E.v, `${t('h.' + VAKT[v.nr])}<span class="stapel rod"><i></i></span>`); bredd(q1('i', E.v), v.liv / v.max); } const m = T.lage === 'komet' ? klocka(T.komet.kvar) : T.lage === 'rivan' && T.vag ? t('f.wave', T.vag) : ''; if (E.mitt._t !== m) { E.mitt._t = m; E.mitt.textContent = m; }
}

// ---------- slingan ----------
let forra = performance.now(), sek = 0;
function bild(nu) {
  requestAnimationFrame(bild); const dt = Math.max(0, Math.min(.1, (nu - forra) / 1000)); forra = nu; if (document.hidden) return; tid += dt; sek += dt; if (sek >= 1) { sek = 0; sekund(); }
  if (T) {
    const kor = !paus && !byter && !guide.stilla(); if (kor && !T.klar) { ack = Math.min(.1, ack + dt); while (ack >= 1 / 60) { ack -= 1 / 60; T.steg(1 / 60); if (T.klar) break; } } if (!paus) F.steg(dt); F.visaMal = guide.mal(T); F.rita(g, W, H); hudTur(); if (tipT > 0 && (tipT -= dt) <= 0) satt(q1('.tips'), ''); if (T.klar && !byter) { slutT -= dt; if (slutT <= 0) hem(); }
  } else { vy.steg(dt); vy.rita(g); raknare(dt); if (vy.mal != null) flyttaLappar(); if (pratT > 0 && (pratT -= dt) <= 0) q1('.pratar').classList.remove('pa'); if (nastaSen && !oppen() && !vantar() && !byter) { const f = nastaSen; nastaSen = null; f(); } }
}
let tyst = 0; function sekund() {
  window.balans8?.tick(1); P.sekund(); if (T) { if (!T.klar && T.t > 5) S.pagar = { balte: T.balte, last: T.last, ...T.fick, vaktSlagen: !!T.vaktSlagen, tid: T.t }; return; }
  instrument(); if (!oppen() && !byter && !q1('#luft').children.length) { hall.mynt = hall.glim = 0; if (!guide.igang() && !vantar() && (tyst += 1) > 22) { tyst = -40; prata(t('bt.' + (1 + (Math.random() * 8 | 0)))); } } else tyst = Math.min(tyst, 0);
  const d = dagNr(); if (d !== senDag) { senDag = d; if (h.gavaKlar()) ko('gava', P.gava, 4); }
}

// ---------- start ----------
let gomd = 0; const nyttPass = () => { S.pass++; S.sett.passT = Date.now(); passErbj = false; if (S.sett.sistaDag !== dagNr()) { S.sett.sistaDag = dagNr(); S.dagar++; } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { gomd = Date.now(); if (T && !T.klar && !byter && !guide.stilla()) { S.pagar = { balte: T.balte, last: T.last, ...T.fick, vaktSlagen: !!T.vaktSlagen, tid: T.t }; pausa(); } spara(); musik(''); } else { musik(T ? (T.vakten && !T.vaktSlagen ? 'vakt' : 'tur') : 'bas'); forra = performance.now(); if (gomd && Date.now() - gomd > 18e5) nyttPass(); if (!T && gomd) tillbaka(); gomd = 0; } });
addEventListener('pagehide', spara); addEventListener('resize', matt); setInterval(() => { if (!T) spara(); }, 15000);
function tillbaka() { const n = h.borta(); S.senast = Date.now(); if (n > 0) ko('valkommen', () => P.valkommen(n), 2); if (h.gavaKlar()) ko('gava', P.gava, 4); }
const lank = (u) => { const k = vanner.kodUrLank(u); if (k) ko('van', () => P.vannerna(k), 1); };
const befintlig = spelat; stat8('start', STATS_APP, { version: VERSION, befintlig }); startaUppdatering(); matt(); instrument(); el('bas').hidden = false;
KP.startaKop({ kand: (nr) => S.kvitton.includes(nr), minns: (nr) => { S.kvitton.push(nr); if (S.kvitton.length > 400) S.kvitton.shift(); spara(); }, ge: (k) => { h.ge(k); spara(); instrument(); if (oppen() === 'butik') P.butik('priser'); }, har: (k) => !!S.kopt[k], kom: (k) => ko('tack', () => P.tack(k), 0), priser: () => P.butik('priser') });
N.startaNotis({ geod: () => Math.min(...S.ugn.filter((q) => !q.klar).map((q) => q.slut), Infinity) % Infinity || 0, komet: () => h.oppen('komet'), jag: () => ({ steg: h.steg, svit: S.gava.svit, vecka: veckNr(), malm: S.sten.v === veckNr() ? S.sten.n : 0, skepp: [S.stil.FORM, S.stil.FARG, S.stil.HJALM, S.stil.FLAMMA].join('-'), turer: S.sett.dag?.d === dagNr() ? S.sett.dag.n : 0 }) }); GC.startaGC(S);
const A = tillagg('App'); A?.addListener?.('appUrlOpen', (e) => lank(e?.url || '')); A?.getLaunchUrl?.().then((r) => r?.url && lank(r.url)).catch(() => {}); if (FRAGA.get('v')) lank(FRAGA.get('v'));
nyttPass(); if (S.sum.turer) { if (S.pagar?.last?.length) { const q = S.pagar; delete S.pagar; const ut = h.landa({ lage: 'vanlig', full: false, klar: { lage: 'vanlig', tappat: 0, kross: false, kvar: [], vag: 0, komet: 0, geoder: [], rena: [], fiender: 0, stora: 0, ...q } }); spara(); ko('avbruten', () => visaResultat(ut), 0); } delete S.pagar; tillbaka(); }
spara(); musik('bas'); requestAnimationFrame(bild); if (S.sum.turer === 0) { S.sett.guide = 0; delete S.pagar; vy.dolj = false; flyg(); } else if (S.sett.guide !== 99) guide.borja('verkstad');
if (FRAGA.has('prov')) window.prov = { S, h, G, P, vy, guide, B, KP, N, GC, veckNr, MALM, spara, get T() { return T; }, get F() { return F; }, flyg, ko, lyft: () => { hall.mynt = hall.glim = 0; }, get byter() { return byter; } };
document.fonts.ready.then(() => { matt(); instrument(); window.klar = true; });
