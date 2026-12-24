// Plåtarna: en ruta i taget, en kö för allt som vill synas, korta skyltar och belöningar som flyger till räknaren.
import { t } from './ord.js';
import { img, url } from './ikoner.js';
import { ljud } from './ljud.js';
import { skaka } from './telefon.js';
export const el = (id) => document.getElementById(id), q1 = (s, r = document) => r.querySelector(s);
const rot = () => el('plat'); let nu = null, lov = () => true; const koen = [];
export const oppen = () => (nu ? nu.id : ''); export const inuti = (s) => nu && q1(s, nu.e);
// d: id, rubrik, kropp, fot, hel (fyller höjden), last (inget kryss), gor (namn → funktion), slut (när den stängs)
export function visa(d) {
  const e = document.createElement('div'); e.className = 'moln' + (d.hel ? ' hel' : '') + (d.klass ? ' ' + d.klass : ''); e.dataset.id = d.id;
  e.innerHTML = `<div class="plat" role="dialog" aria-modal="true"><b class="skruv"></b><b class="skruv h"></b>${d.rubrik ? `<h2>${d.rubrik}</h2>` : ''}${d.last ? '' : `<button class="ut" aria-label="${t('ui.close')}"></button>`}<div class="rull">${d.kropp}</div><i class="merned" hidden></i><div class="fot">${d.fot || ''}</div></div>`;
  if (nu) slapp(nu, true); nu = { id: d.id, d, e }; rot().append(e); ljud(d.ljud || 'plat'); e.offsetWidth; e.classList.add('inne');
  const oppnad = performance.now(); e.addEventListener('click', (h) => {
    if (performance.now() - oppnad < 300) return; // ett snabbt tryck till får inte träffa en ruta som just kom upp
    const b = h.target.closest('[data-do]'); if (b) { const [namn, ...arg] = b.dataset.do.split(' '); if (!('tyst' in b.dataset)) ljud('klick'); d.gor?.[namn]?.(arg.join(' '), b); return; }
    if (h.target.closest('.ut') || (h.target === e && !d.last)) { ljud('klick'); stang(); }
  });
  const r = q1('.rull', e); r.addEventListener('scroll', merned, { passive: true }); for (const ms of [50, 350]) setTimeout(merned, ms); return e;
}
export function toppen() { const r = nu && inuti('.rull'); if (r) r.scrollTop = 0; }
function merned() { if (!nu) return; const r = inuti('.rull'), m = inuti('.merned'); if (r && m) m.hidden = r.scrollHeight - r.clientHeight - r.scrollTop < 24; }
// nytt innehåll i samma ruta, på samma ställe i listan
export function rita(kropp, fot) { if (!nu) return; const r = inuti('.rull'), y = r.scrollTop; r.innerHTML = kropp; r.scrollTop = y; if (fot !== undefined) inuti('.fot').innerHTML = fot; merned(); }
function slapp(p, strax) { p.d.slut?.(); p.e.classList.remove('inne'); if (strax) p.e.remove(); else setTimeout(() => p.e.remove(), 200); }
export function stang() { if (!nu) return; const p = nu; nu = null; slapp(p); setTimeout(nasta, 260); }
// ---- kön: lägst tal visas först ----
export function ko(id, visaDen, tur = 5) { const i = koen.findIndex((k) => k.id === id); if (i >= 0) koen.splice(i, 1); koen.push({ id, visaDen, tur }); koen.sort((a, b) => a.tur - b.tur); setTimeout(nasta, 50); }
export function nasta() { if (!nu && koen.length && lov()) koen.shift().visaDen(); }
export const lovNar = (f) => { lov = f; }; export const vantar = () => koen.length;
// ---- skyltar och det som flyger ----
export function skylt(text, ikon, ms = 2200, klass = '') { const h = el('skyltar'), e = document.createElement('div'); e.className = 'skylt ' + klass; e.innerHTML = (ikon ? img(ikon) : '') + `<span>${text}</span>`; while (h.children.length >= 2) h.firstChild.remove(); h.append(e); setTimeout(() => { e.classList.add('bort'); setTimeout(() => e.remove(), 220); }, ms); return e; }
const mitt = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
export function flyg(ikon, fran, till, n, klart) {
  const m = el(till); if (!m || !n) return klart?.(); const [ax, ay] = Array.isArray(fran) ? fran : mitt(fran), r = m.getBoundingClientRect(), bx = r.left + 20, by = r.top + r.height / 2, u = url(ikon); let kvar = n;
  for (let i = 0; i < n; i++) { const e = document.createElement('img'); e.src = u.src; e.className = 'px luft'; e.width = u.w; e.height = u.h; el('luft').append(e); const v = Math.random() * 6.300, l = 26 + Math.random() * 44, x1 = ax + Math.cos(v) * l, y1 = ay + Math.sin(v) * l - 20, T = 560 + i * 40, t0 = performance.now() + i * 26;
    const steg = (nuT) => { const k = (nuT - t0) / T; if (k < 0) { e.style.opacity = 0; requestAnimationFrame(steg); return; } if (k >= 1) { e.remove(); m.classList.remove('studs'); void m.offsetWidth; m.classList.add('studs'); if (i % 2 === 0) ljud(ikon === 'glim' ? 'glim' : 'mynt', .7); if (--kvar === 0) klart?.(); return; } e.style.opacity = 1; const a = Math.min(1, k / .35), b = Math.max(0, (k - .35) / .65) ** 2, X = ax + (x1 - ax) * (1 - (1 - a) ** 2), Y = ay + (y1 - ay) * (1 - (1 - a) ** 2); e.style.transform = `translate(${Math.round((X + (bx - X) * b - u.w / 2) / 2) * 2}px,${Math.round((Y + (by - Y) * b - u.h / 2) / 2) * 2}px)`; requestAnimationFrame(steg); }; requestAnimationFrame(steg); }
}
// konfetti i fyrkanter bakom rutans text
export function konfetti(n = 50) { skaka(16); const h = nu ? nu.e : el('luft'), F = ['#ffa040', '#ffe070', '#50c8a0', '#f07ca4', '#80b0f0', '#fff8ec']; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'bitk'; e.style.background = F[i % 6]; h.prepend(e); let x = innerWidth / 2 + (Math.random() - .5) * 90, y = innerHeight * .4, vx = (Math.random() - .5) * 620, vy = -260 - Math.random() * 520, l = performance.now(); const s0 = l, steg = (tid) => { const dt = Math.min(.04, (tid - l) / 1000); l = tid; vy += 900 * dt; vx *= 1 - dt; x += vx * dt; y += vy * dt; if (y > innerHeight + 20 || tid - s0 > 3500) { e.remove(); return; } e.style.transform = `translate(${Math.round(x / 2) * 2}px,${Math.round(y / 2) * 2}px) rotate(${Math.floor(tid / 120 + i) % 4 * 90}deg)`; requestAnimationFrame(steg); }; requestAnimationFrame(steg); } }
export function nej(e) { if (!e) return; e.classList.remove('nej'); void e.offsetWidth; e.classList.add('nej'); ljud('nej'); skaka(12); }
export const stapel = (k, klass = '') => `<span class="stapel ${klass}"><i style="width:${(Math.max(0, Math.min(1, k)) * 100).toFixed(1)}%"></i></span>`;
export const kn = (gor, text, klass = '', mer = '') => `<button class="kn ${klass}" data-do="${gor}" ${mer}>${text}</button>`;
export const mynt = (n) => img('mynt') + `<span>${n}</span>`, glim = (n) => img('glim') + `<span>${n}</span>`;
// övergången mellan bas och rymd: en iris av stora bildpunkter
export async function byte(fn) { const d = el('iris'), g = d.getContext('2d'), N = 16, W = d.width = Math.ceil(innerWidth / N), H = d.height = Math.ceil(innerHeight / N), R = Math.hypot(W, H) / 2 + 1; d.style.display = 'block'; const kor = (fran, till, ms) => new Promise((ok) => { const t0 = performance.now(), f = () => { const k = Math.min(1, (performance.now() - t0) / ms), r = fran + (till - fran) * k; g.clearRect(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = Math.hypot(x + .5 - W / 2, y + .5 - H / 2) - r; if (l > 0) { g.fillStyle = l < 1.200 ? '#c06a3c' : l < 2.200 ? '#5c2e2c' : '#221a22'; g.fillRect(x, y, 1, 1); } } if (k < 1) requestAnimationFrame(f); else ok(); }; f(); }); await kor(R, -3, 260); try { await fn(); } finally { await kor(-3, R, 300); d.style.display = 'none'; } }
