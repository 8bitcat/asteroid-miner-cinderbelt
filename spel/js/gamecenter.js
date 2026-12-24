// Game Center: tre topplistor och femton prestationer. Spelet väntar aldrig på Apple, och utan pluginen syns ingen knapp.
import { tillagg, minne, FRAGA, stat } from './telefon.js';
import { veckNr } from './bas.js';
const ROT = 'io.eightbitcat.cinderbelt.', LAT = FRAGA.has('prov') && FRAGA.has('gc'); const gc = () => tillagg('GameCenter') || (LAT ? (globalThis.gcProv ||= { rader: [], signIn: async () => ({ inloggad: true }), show: async () => ({ ok: true }), submitScore: async (r) => { globalThis.gcProv.rader.push(r); return { ok: true }; }, reportAchievement: async (r) => { globalThis.gcProv.rader.push(r); return { ok: true }; } }) : null);
export const finns = () => !!gc();
// varje prestation: så här långt av så här mycket
export const PREST = { malm1: [(S) => S.sum.malm, 1], vakt1: [(S) => Object.keys(S.vakter).length, 1], vakt4: [(S) => Object.keys(S.vakter).length, 4], vakt8: [(S) => Object.keys(S.vakter).length, 8], malmer12: [(S) => Object.keys(S.bok).length, 12], malmer24: [(S) => Object.keys(S.bok).length, 24], ren1: [(S) => Object.keys(S.rena).length, 1], ren12: [(S) => Object.keys(S.rena).length, 12], ren24: [(S) => Object.keys(S.rena).length, 24], blad: [(S) => S.blad, 12], riv5: [(S) => S.riv.bast, 5], riv15: [(S) => S.riv.bast, 15], komet40: [(S) => S.komet.bast, 40], stora100: [(S) => S.sum.stora, 100], fiender500: [(S) => S.sum.fiender, 500] };
export const TOPP = { rivan: (S) => S.riv.bast, komet: (S) => S.komet.bast, vecka: (S) => (S.sten.v === veckNr() ? S.sten.n : 0) };
let S = null, inne = false, kor = false; const gjort = minne.las('gc', { p: {}, t: {}, v: 0 });
export async function skicka() {
  const G = gc(); if (!G || !S || !inne || kor) return; kor = true; if (gjort.v !== veckNr()) { gjort.v = veckNr(); delete gjort.t.vecka; }
  try { for (const [k, [f, mal]] of Object.entries(PREST)) { const p = Math.min(100, Math.floor(f(S) / mal * 100)); if (p > (gjort.p[k] || 0)) { if (!(await G.reportAchievement({ id: ROT + 'pr.' + k, percent: p }))?.ok) break; gjort.p[k] = p; } } for (const [k, f] of Object.entries(TOPP)) if (f(S) > (gjort.t[k] || 0)) { if (!(await G.submitScore({ leaderboardId: ROT + 'topp.' + k, score: f(S) }))?.ok) break; gjort.t[k] = f(S); } minne.spara('gc', gjort); } catch { /* nästa gång */ } finally { kor = false; }
}
async function logga() { try { inne = !!(await gc()?.signIn())?.inloggad; } catch { inne = false; } if (inne) skicka(); }
export function startaGC(s, nu) { S = s; if (finns()) setTimeout(logga, nu ? 0 : 2500); }
export async function visaGC() { stat('gamecenter'); try { const r = await gc()?.show(); if (r?.inloggning) setTimeout(logga, 8000); return !!r?.ok; } catch { return false; } }
