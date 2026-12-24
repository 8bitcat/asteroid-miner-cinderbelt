// Texterna. En fil per språk; saknas något används engelskan.
import { FRAGA, minne } from './telefon.js';
import EN from './sprak/en.js';
export const NAMN = { en: 'English', sv: 'Svenska', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', de: 'Deutsch', nl: 'Nederlands', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', pl: 'Polski', tr: 'Türkçe', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu' };
function hitta() { const slakt = { no: 'nb', nn: 'nb', in: 'id' }; for (const o of [FRAGA.get('lang'), minne.las('sprak'), ...(navigator.languages || [navigator.language])]) { const två = String(o || '').slice(0, 2).toLowerCase(), k = slakt[två] || två; if (k in NAMN) return k; } return 'en'; }
export const SPR = hitta(); let ORD = EN; if (SPR !== 'en') { try { ORD = (await import(`./sprak/${SPR}.js`)).default; } catch { ORD = EN; } } document.documentElement.lang = SPR;
const REGEL = new Intl.PluralRules(SPR), HELT = new Intl.NumberFormat(SPR), DEC = new Intl.NumberFormat(SPR, { maximumFractionDigits: 1 }), FAST = String.fromCharCode(160), STORA = [[1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e4, 'K']];
export function tal(n) { n = Math.floor(n); for (const [g, s] of STORA) if (n >= g) { const d = g === 1e4 ? 1e3 : g, v = Math.floor(n / d * 10) / 10; return (v >= 100 ? HELT.format(Math.floor(v)) : DEC.format(v)) + s; } return HELT.format(n).replace(/\s/g, FAST); }
export function t(nyckel, ...med) { let s = ORD[nyckel] ?? EN[nyckel] ?? nyckel; const former = s.split('|'); if (former.length > 1) { const r = REGEL.select(+med[0] || 0); s = r === 'one' ? former[0] : former.length === 3 && r !== 'few' ? former[2] : former[1]; } return s.replace(/\{(\d)\}/g, (_, i) => (typeof med[i] === 'number' ? tal(med[i]) : med[i] ?? '')).replace(/(\d) (?=(m|s|%)(?![\p{L}]))/gu, '$1\u00a0'); }
export const finns = (k) => k in EN;
export function klocka(sek) { let s = Math.max(0, Math.ceil(sek)); const d = Math.floor(s / 86400), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s %= 60; if (d > 1) return `${d}${t('t.d')} ${h % 24}${t('t.h')}`; if (h) return `${h}${t('t.h')} ${m}${t('t.m')}`; return m ? `${m}${t('t.m')} ${s}${t('t.s')}` : `${s}${t('t.s')}`; }
export const ren = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
