// Påminnelser på telefonen: geoden, morgondagens komet och gåvan. Högst två om dagen, aldrig mellan 21 och 09, tyst efter en vecka.
import { t, SPR } from './ord.js';
import { tillagg, minne, stat, FRAGA } from './telefon.js';
import { vanner } from './vanner.js';
const M = { svar: null, token: '', kl: 18, ...minne.las('notis', {}) }, spar = () => minne.spara('notis', M), NR = { geod: 21, dag: 22, gava: 23, tre: 24, vecka: 25 }; let spel;
const lokal = () => tillagg('LocalNotifications') || (FRAGA.has('testnotis') ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null), fjarr = () => tillagg('PushNotifications');
export const kanFraga = () => M.svar === null && !!lokal(), arPa = () => M.svar === true;
const kl = () => Math.max(10, Math.min(20, M.kl)), dagtid = (ms) => { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 5, 0, 0); } else if (d.getHours() < 9) d.setHours(9, 5, 0, 0); return +d; };
export function plan(nu = Date.now()) {
  const om = (n, min) => { const d = new Date(nu); d.setDate(d.getDate() + n); d.setHours(kl(), min, 0, 0); return +d; }, l = [], g = spel.geod(); if (g > nu + 9e5) l.push(['geod', dagtid(g), 'nn.geode']); if (spel.komet()) l.push(['dag', om(1, 0), 'nn.day']); l.push(['gava', om(2, 15), 'nn.gift']); if (!M.token) l.push(['tre', om(3, 0), 'nn.three'], ['vecka', om(7, 0), 'nn.seven']);
  const perDag = {}; return l.filter(([, nar]) => nar > nu && (perDag[new Date(nar).toDateString()] = (perDag[new Date(nar).toDateString()] || 0) + 1) < 3).map(([k, nar, text]) => ({ id: NR[k], nar, text: t(text) }));
}
const avboka = () => lokal()?.cancel?.({ notifications: Object.values(NR).map((id) => ({ id })) })?.catch?.(() => {});
async function boka() { const L = lokal(); if (!M.svar || !L?.schedule) return; try { if ((await L.checkPermissions()).display !== 'granted') return; await avboka(); await L.schedule({ notifications: plan().map((p) => ({ id: p.id, title: 'Cinderbelt', body: p.text, schedule: { at: new Date(p.nar), allowWhileIdle: true } })) }); } catch (e) { console.warn('påminnelse', e?.message); } }
async function fjarrPa() { const P = fjarr(); if (!P) return; try { let s = await P.checkPermissions(); if (s.receive === 'prompt') s = await P.requestPermissions(); if (s.receive === 'granted') await P.register(); } catch { /* nästa start */ } }
export async function svara(ja) { M.svar = ja; spar(); if (!ja) { stat('notis_nej'); avboka(); halsa(true); return; } const L = lokal(); try { let s = await L?.checkPermissions(); if (s?.display === 'prompt') s = await L.requestPermissions(); stat(s?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } catch { /* inget svar */ } fjarrPa(); }
// servern får veta kärnans nivå, skeppets utseende och veckans malm. Samma uppgifter skickas högst var tionde minut
let sist = '', sistT = 0, idag = '', haller = false;
export async function halsa(nu) {
  if (haller || !spel) return; haller = true; const j = spel.jag(), k = { sprak: SPR, token: M.svar && M.token ? M.token : null, rang: j.steg, streak: j.svit, vecka: j.vecka, vfynd: j.malm, skepp: j.skepp }, s = JSON.stringify(k);
  try { if (s !== sist || Date.now() - sistT > 6e5) { if (await vanner.reg(k)) sist = s; sistT = Date.now(); } const d = new Date(), dag = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); if (j.turer > 0 && !(idag.startsWith(dag) && !nu) && idag !== dag + j.turer) { idag = dag + j.turer; await vanner.rapportera({ dag, djur: j.turer, streak: j.svit, rang: j.steg }); } } finally { haller = false; }
}
export function startaNotis(o) {
  spel = o; M.kl = new Date().getHours(); spar(); const oppnad = () => { stat('notis_oppnad'); o.oppnad?.(); }, P = fjarr(); lokal()?.addListener?.('localNotificationActionPerformed', oppnad);
  if (P?.addListener) { P.addListener('registration', (r) => { if (r?.value && r.value !== M.token) { M.token = r.value; spar(); halsa(); } }); P.addListener('pushNotificationActionPerformed', oppnad); if (M.svar) fjarrPa(); } document.addEventListener('visibilitychange', () => { if (document.hidden) { boka(); halsa(true); } else { avboka(); halsa(); } }); avboka(); setTimeout(halsa, 1800);
}
