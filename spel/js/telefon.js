// Broar till iPhone (Capacitor), mätningen och telefonens minne. På webben är allt nedan tomma steg.
export const FRAGA = new URLSearchParams(globalThis.location?.search || '');
export const tillagg = (n) => (window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.[n] || null : null);
const tyst = (fn) => { try { return fn(); } catch { return undefined; } };
export const stat = (h, falt) => tyst(() => window.stats8?.h(h, falt));
export const stat8 = (metod, ...varden) => tyst(() => window.stats8?.[metod]?.(...varden));
const P = 'cinderbelt.';
export const minne = { las: (k, annars = null) => tyst(() => JSON.parse(localStorage.getItem(P + k))) ?? annars, spara: (k, v) => tyst(() => { localStorage.setItem(P + k, JSON.stringify(v)); return true; }) || false, bort: (k) => tyst(() => localStorage.removeItem(P + k)) };
export const oppna = (url) => tyst(() => window.open(url, '_blank'));
export const skaka = (ms = 8) => tyst(() => navigator.vibrate?.(ms));
