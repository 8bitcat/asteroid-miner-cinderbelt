// Köpen i App Store. Knappen visar alltid Apples eget pris, och «…» tills det har kommit. ?testkop=1 låtsas köpa i proven.
import { BUNDLE } from './config.js';
import { tillagg, stat8, FRAGA } from './telefon.js';
import { KOP } from './balans.js';
export const VARA = { starter: { en: 1, usd: '$1.99' }, dot: { en: 1, usd: '$5.99' }, hulls: { en: 1, usd: '$3.99' }, all: { en: 1, usd: '$22.99' }, handful: { usd: '$0.99' }, crate: { usd: '$12.99' } };
const butik = () => tillagg('NativePurchases'), LATSAS = FRAGA.has('testkop'), id = (k) => `${BUNDLE}.${k}`, sort = (i) => Object.keys(VARA).find((k) => id(k) === i), pris = {}; let spel = null, trycker = false;
export const lapp = (k) => pris[k]?.text || (butik() ? '…' : VARA[k].usd);
export const kanKopa = () => !!butik() || LATSAS;
const belopp = (k) => (pris[k] ? pris[k].tal : butik() ? 0 : +VARA[k].usd.slice(1));
const tolka = (s) => { const d = String(s).replace(/[^\d.,]/g, ''), m = d.match(/^(.*)[.,](\d{2})$/); return m ? +`${m[1].replace(/\D/g, '')}.${m[2]}` : +d.replace(/\D/g, ''); };
// procent fler glims per krona i lådan än i näven, och så mycket billigare är allt på en gång. 0 = visa inget
export const merGlims = () => { const a = belopp('crate'), b = belopp('handful'); return a && b ? Math.max(0, Math.floor((KOP.crate.glim / a / (KOP.handful.glim / b) - 1) * 100)) : 0; };
export const rabatt = () => { const p = ['starter', 'dot', 'hulls', 'crate', 'all'].map(belopp); if (p.some((q) => !q)) return 0; const [s, d, h, c, a] = p; return Math.max(0, Math.floor((1 - a / (s + d + h + c * KOP.all.glim / KOP.crate.glim)) * 100)); };
// ett kvitto delas ut högst en gång, och varan och spelet sparas i samma stund
function dela(kv) { const k = sort(kv?.productIdentifier), nr = String(kv?.transactionId || kv?.id || ''); if (!k || kv.revocationDate || (nr && spel.kand(nr))) return ''; if (nr) spel.minns(nr); spel.ge(k); return k; }
// svar: klart, avbrutet, vantar, fel, webb eller har
export async function kopVara(k, plats) {
  if (VARA[k].en && spel.har(k)) return 'har'; stat8('kopStart', k, plats); const S = butik();
  if (!S) { if (!LATSAS) return 'webb'; spel.ge(k); stat8('kop', k, belopp(k), 'USD', plats); return 'klart'; }
  trycker = true;
  try { const kv = await S.purchaseProduct({ productIdentifier: id(k), productType: 'inapp', quantity: 1, isConsumable: !VARA[k].en }); if (!dela(kv) && !kv?.transactionId) spel.ge(k); stat8('kop', k, belopp(k) || +VARA[k].usd.slice(1), pris[k]?.valuta || 'USD', plats); return 'klart'; }
  catch (e) { const m = String(e?.message || e); if (/pending|deferred/i.test(m)) { stat8('kopVantar', k, plats); return 'vantar'; } if (/cancel/i.test(m)) { stat8('kopAvbrutet', k, plats, 'avbrot'); return 'avbrutet'; } stat8('kopFel', k, plats, m.slice(0, 80)); return 'fel'; } finally { trycker = false; }
}
// antal köp som kom tillbaka, eller -1 om butiken inte svarar
export async function hamtaTillbaka(sjalv) { const S = butik(); if (!S) return LATSAS ? 0 : -1; try { if (sjalv) { stat8('aterstall'); await S.restorePurchases(); } const r = await S.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }); return (r?.purchases || []).map(dela).filter(Boolean).length; } catch { return -1; } }
export function startaKop(o) {
  spel = o; const S = butik(); if (!S) return; S.addListener?.('transactionUpdated', (kv) => { const k = dela(kv); if (k && !trycker) o.kom(k); });
  S.getProducts({ productIdentifiers: Object.keys(VARA).map(id), productType: 'inapp', vantaTills: true }).then((r) => { for (const p of r?.products || []) { const k = sort(p.identifier || p.productIdentifier); if (k && p.priceString) { const text = String(p.priceString).replace(/[\u2009\u202f]/g, '\u00a0'); pris[k] = { text, tal: +p.price || tolka(text), valuta: p.currencyCode || (text.match(/[^\d.,\s\u00a0]+/) || ['USD'])[0].slice(0, 3) }; } } o.priser?.(); }).catch(() => {});
  setTimeout(() => hamtaTillbaka(false), 2500);
}
