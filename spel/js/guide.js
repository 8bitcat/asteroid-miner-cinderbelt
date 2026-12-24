// Soots guide. Spelaren gör sakerna på riktigt: en utpekad knapp lyser och allt annat är mörkt och stilla tills den trycks.
import { t } from './ord.js';
import { el, q1, oppen } from './ruta.js';
import { img, url } from './ikoner.js';
import { stat } from './telefon.js';
import { ljud } from './ljud.js';
import * as B from './balans.js';
// id · text · pekar på · händelsen som för vidare · sort: 'las' = bara en förklaring, 'dra' = visar tummen
const STEG = [{ id: 'hej', text: 'gu.hi', sort: 'las' }, { id: 'styr', text: 'gu.steer', nar: 'framme', sort: 'dra' }, { id: 'ader', text: 'gu.vein', nar: 'malm' }, { id: 'hem', text: 'gu.home', pa: '#tHem', nar: 'hem' }, { id: 'verkstad', text: 'gu.up', pa: '#bUpp', nar: 'verkstad' }, { id: 'borr', text: 'gu.buy', pa: '[data-rad=borr] .kn', nar: 'kopt' }];
let G, i = -1, ram = 0, fri = 0, syns = false, start = 0, fast = 0; const rot = () => el('guide'), nr = (id) => STEG.findIndex((s) => s.id === id);
export const igang = () => i >= 0, klar = () => G.S.sett.guide === 99, nuId = () => STEG[i]?.id || '', stilla = () => i >= 0 && (STEG[i].sort === 'las' || (!!STEG[i].pa && syns)), kanPausa = () => !stilla();
const ruta = (s) => { const e = q1(s); if (!e || !e.isConnected) return null; const p = e.closest('.moln'); if (!p && q1('#plat .moln')) return null; if (p && (!p.classList.contains('inne') || q1('.plat', p).getAnimations().some((a) => a.playState === 'running'))) return null; const r = e.getBoundingClientRect(); return r.width > 10 && r.bottom > 0 && r.top < innerHeight ? r : null; };
export function koppla(g) {
  G = g; for (const typ of ['pointerdown', 'click']) document.addEventListener(typ, (h) => {
    if (i < 0) return; const b = h.target.closest?.('#guide button'); if (b) { h.stopPropagation(); if (typ === 'click') { ljud('klick'); b.dataset.hoppa ? hoppa() : fram(); } return; }
    const s = STEG[i]; if (!s.pa || !syns || h.target.closest?.(s.pa)) return; h.preventDefault(); h.stopPropagation(); if (typ === 'click') { const p = q1('.gprat', rot()); if (p) { p.classList.remove('nej'); void p.offsetWidth; p.classList.add('nej'); } }
  }, true);
}
export function borja(id = 'hej') { i = nr(id); visaSteg(); }
function visaSteg() {
  cancelAnimationFrame(ram); rot().innerHTML = ''; if (i < 0) return; if (i >= STEG.length || (STEG[i].id === 'verkstad' && !G.iLuften() && G.h.lage('borr') !== 'kop')) return slut(); const s = STEG[i], jag = i; G.S.sett.guide = i; fri = 0; syns = false; start = 0; fast = 0;
  rot().innerHTML = `${s.pa ? '<div class="morkt"></div><div class="morkt"></div><div class="morkt"></div><div class="morkt"></div><div class="ringen"></div><div class="pil"></div>' : ''}<div class="gprat">${img('soot:prat', 'sprat')}<div><p>${t(s.text, t('nav.up'))}</p><div class="grad">${s.sort === 'las' ? `<button class="kn">${t('ui.next')}</button>` : `<small>${i + 1}/${STEG.length}</small>`}<button class="glank" data-hoppa="1">${t('ui.skip')}</button></div></div></div>${s.sort === 'dra' ? '<div class="tumme"><i></i></div>' : ''}`;
  ljud('soot'); const bub = q1('.gprat', rot()), sp = q1('.sprat', rot()), M = [...rot().querySelectorAll('.morkt')], R = q1('.ringen', rot()), P = q1('.pil', rot()); let n = 0;
  const folj = () => {
    if (i !== jag) return; ram = requestAnimationFrame(folj); n++; if (!start && (!s.pa || syns)) start = performance.now(); if (start && !document.hidden) { const w = performance.now() - start; rot().classList.toggle('stark', w > 8000); if (w > 45000 && !fast) { fast = 1; stat('guide_fast_' + s.id); } } if (n < 90 ? n % 9 === 0 : n % 150 === 0 || n % 150 === 8) sp.src = url(n < 90 ? (n % 18 ? 'soot:prat' : 'soot:lugn') : n % 150 ? 'soot:lugn' : 'soot:blink').src; if (!s.pa) { const dolj = !!oppen(); bub.style.visibility = dolj ? 'hidden' : ''; const tum = q1('.tumme', rot()); if (tum) tum.style.visibility = bub.style.visibility; if (s.id === 'ader' && n % 10 === 0) malmText(); return; }
    const r = ruta(s.pa); for (const e of [bub, R, P, ...M]) e.style.visibility = r ? '' : 'hidden'; syns = !!r; if (!r) { if (!oppen() && !G.iLuften() && ++fri > 900) slut(); return; } fri = 0; const W = innerWidth, H = innerHeight, p = 6, a = Math.round(r.left - p), b = Math.round(r.top - p), c = Math.round(r.right + p), d = Math.round(r.bottom + p), box = (e, x, y, w, h) => { e.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`; };
    box(M[0], 0, 0, W, b); box(M[1], 0, d, W, H - d); box(M[2], 0, b, a, d - b); box(M[3], c, b, W - c, d - b); box(R, a, b, c - a, d - b); const ner = b > H / 2, gl = Math.round(Math.abs(Math.sin(n / 14)) * 4) * 2; P.className = 'pil' + (ner ? '' : ' upp'); P.style.left = Math.round((a + c) / 2 - 12) + 'px'; P.style.top = (ner ? b - 34 - gl : d + 10 + gl) + 'px'; bub.style.bottom = 'auto'; bub.style.top = (ner ? Math.max(90, b - bub.offsetHeight - 52) : Math.min(H - bub.offsetHeight - 16, d + 52)) + 'px';
  }; folj();
}
function fram() { if (i < 0) return; stat('guide_steg_' + (i + 1)); i++; visaSteg(); }
function stada() { i = -1; cancelAnimationFrame(ram); rot().innerHTML = ''; rot().classList.remove('stark'); G.S.sett.guide = 99; G.spara(); }
function slut() { stada(); stat('intro_klar'); G.guideSlut(); }
function hoppa() { stat('guide_hoppad', { plats: STEG[i].id }); slut(); }
export function hande(vad) { if (i < 0) return; if (vad === 'bit') { const p = q1('p', rot()); if (STEG[i].id === 'ader' && p) malmText(); return; } if (vad === 'landat') { if (i < nr('verkstad')) { i = nr('verkstad'); } visaSteg(); return; } if (vad === 'hem' && i < nr('hem')) return; if (STEG[i].nar === vad) fram(); }
// säger alltid det som går att göra just nu: borra ådran, plocka det som ligger löst eller ta nästa sten
function malmText() { const T = G.tur(), p = q1('p', rot()); if (!T || !p) return; const m = mal(T), s = m?.bit ? t('gu.collect') : T.last.length ? t('gu.more', T.last.length, MALM_KRAV) : t('gu.vein'); if (p.textContent !== s) p.textContent = s; }
export const MALM_KRAV = 5;
// stenen eller malmen som guiden pekar på (flygvyn ritar pilen)
export function mal(T) { const id = nuId(); if (id !== 'styr' && id !== 'ader') return null; const d = (o) => Math.hypot(o.x - T.p.x, o.y - T.p.y), b = id === 'ader' && T.bitar.filter((o) => o.malm != null && !o.tagen && d(o) < 200).sort((x, y) => d(x) - d(y))[0]; if (b) return { x: b.x, y: b.y - 9, bit: 1 }; const s = T.stenar.filter((o) => o.liv > 0 && !o.dod).sort((x, y) => d(x) - x.r - d(y) + y.r)[0]; return s ? { x: s.x, y: s.y - s.r - 5 } : null; }
export const antal = STEG.length;
