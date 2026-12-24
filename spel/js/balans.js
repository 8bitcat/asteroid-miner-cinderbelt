// ALLA balanssiffror i Cinderbelt: priser, inkomster, tider, styrka, belöningar och erbjudanden. Inget annat ställe har siffror.
// Basens kärna är klockan (32 steg, fyra per bälte). Allt som köps hör till ett steg, och stegets köp kostar tillsammans
// det man hinner tjäna på minuter(steg). När allt på steget är köpt betalar handlarna VAXT gånger mer för malmen.
export const STEG = 32, PER_BALTE = 4, BALTEN = 8;
export const balteFor = (s) => Math.min(BALTEN - 1, Math.floor((s - 1) / PER_BALTE));
export const BAS = 1.6, VAXT = 1.25;                              // mynt per sekund på steg 1, och ökningen per steg
export const minuter = (s) => (s <= 10 ? 3 + s * .9 : s <= 24 ? 12 + (s - 10) * .55 : 19.7 + (s - 24) * 1.9);
export const AKTIV = 3;                                           // en van spelares inkomst jämfört med planens (mätt)
export const START = { mynt: 0, glim: 10 };

// ---- det som går att köpa: r = steget det öppnar på, v = priset jämfört med stegets snitt ----
export const SKEPP = {
  borr: { r: 1, v: 1.1 }, skrov: { r: 1, v: .9 }, last: { r: 1, v: 1 }, kanon: { r: 2, v: 1 }, motor: { r: 2, v: .8 }, magnet: { r: 3, v: .7 }, skold: { r: 5, v: .9 }, radar: { r: 9, v: .8 },
};
export const STATION = {
  smalta: { r: 2, v: .8 }, kaj: { r: 4, v: .9 }, odling: { r: 6, v: .8 }, nudlar: { r: 8, v: .8 }, segel: { r: 10, v: .9 }, kikare: { r: 12, v: .8 }, garage: { r: 14, v: 1 },
  klocka: { r: 16, v: .8 }, bio: { r: 18, v: .9 }, museum: { r: 20, v: 1 }, bad: { r: 22, v: .9 }, fyr: { r: 24, v: 1 }, tradet: { r: 27, v: 1 },
};
export const KARNA = { r: 1, v: 2 };
export const ALLT = { karna: KARNA, ...SKEPP, ...STATION };
const FRAN_START = ['karna', 'borr', 'skrov', 'last', 'kanon', 'motor'];
export const startNiva = (k) => (FRAN_START.includes(k) ? 1 : 0);
export const kravSteg = (k, n) => Math.max(ALLT[k].r, ALLT[k].r + n - 1 - startNiva(k));
export const maxNiva = (k) => (k === 'karna' ? STEG : STEG - ALLT[k].r + 1 + startNiva(k));
const SUMMA = [0]; for (let s = 1; s <= STEG; s++) SUMMA[s] = Object.entries(ALLT).reduce((a, [k, q]) => a + (q.r <= s && !(k === 'karna' && s === STEG) ? q.v : 0), 0);
export const inkomst = (s) => BAS * VAXT ** (s - 1);
export const jamn = (x) => { if (x < 40) return Math.max(4, Math.round(x)); const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
export const pris = (k, n) => { const s = kravSteg(k, n); return jamn(inkomst(s) * minuter(s) * 60 * AKTIV * ALLT[k].v / SUMMA[s]); };
export const okning = (k, n) => VAXT ** (ALLT[k].v / SUMMA[kravSteg(k, n)]);
// kärnan kräver också mätningar: varje malmbit, fiende och geod ger mätpunkter
export const MAT = { bit: .5, fiende: .6, geod: 3, ny: 10, minut: 6 };
export const matKrav = (s) => Math.round(minuter(s) * MAT.minut);

// ---- skeppet i siffror. Borr och vapen växer lika fort som stenen och fienderna mellan två bälten ----
export const KRAFT = 1.17, TAL = 1.15;
export const borrKraft = (n) => 13 * KRAFT ** (n - 1);            // skada per sekund mot sten
export const kanonKraft = (n) => 11 * KRAFT ** (n - 1);           // skada per sekund mot fiender
export const skrovLiv = (n) => 100 * TAL ** (n - 1);
export const skoldLiv = (n) => (n ? 24 * TAL ** (n + 2) : 0);
export const platser = (n) => 16 + Math.ceil((n - 1) * .7);
export const fart = (n) => 74 + 1.100 * (n - 1);                  // bildpunkter per sekund
export const drag = (n) => 26 + 1.200 * n;                        // hur långt malmen dras till skeppet
export const syn = (n) => (n ? 260 + 18 * n : 0);                 // radarns räckvidd
export const DOT_PLATSER = 6;
export const niva0 = (balte) => KRAFT ** (balte * PER_BALTE);     // bältets hårdhet
export const nivaT = (balte) => TAL ** (balte * PER_BALTE);

// ---- stenarna: tre ringar runt basen. Ju längre ut, desto hårdare sten och dyrare malm ----
export const RING = [{ till: 330, hard: 1, varde: 1, borr: 0 }, { till: 640, hard: 1.55, varde: 1.5, borr: 1 }, { till: 940, hard: 2.4, varde: 2.200, borr: 2 }];
export const FOR_HARD = .3;                                       // så mycket biter en för svag borr
export const STEN = [{ r: 6, liv: 13, bitar: 1 }, { r: 10, liv: 34, bitar: 2 }, { r: 15, liv: 78, bitar: 2, delar: [0, 0, 1] }, { r: 23, liv: 170, bitar: 4, delar: [1, 1, 1, 0] }];
export const ADER = 1.8;                                          // borra i den lysande ådern: så mycket fortare
export const TUR = { sek: 105, forlust: 1 / 3, plan: (s) => (16 + (s - 1) * .7) * 1.45 };     // en full last är värd så många sekunders inkomst
export const REN = .012;                                          // chansen att en bit är ett rent prov
export const SKROT = .012;                                        // mynt per fiende, som del av en full last

// ---- fienderna: f = steget de dyker upp på ----
export const FIENDE = {
  mal: { f: 1, r: 5, liv: 16, skada: 6, fart: 46 }, borre: { f: 3, r: 7, liv: 30, skada: 16, fart: 9 }, krabba: { f: 6, r: 7, liv: 34, skada: 5, fart: 52 }, pirat: { f: 8, r: 8, liv: 42, skada: 8, fart: 40 },
  manet: { f: 11, r: 9, liv: 60, skada: 9, fart: 26 }, torn: { f: 15, r: 9, liv: 80, skada: 9, fart: 0 }, bagge: { f: 18, r: 9, liv: 90, skada: 18, fart: 30 }, rocka: { f: 24, r: 10, liv: 85, skada: 13, fart: 58 },
};
export const VAKTARE = { liv: 900, skada: 11, r: 24, avstand: 760, ggr: [1, 1, 1, 1, .8, 1, 1, 1.1], arr: .1, arrMax: 5 };      // arr: varje förlorad strid sitter kvar som skador på väktaren

// ---- utrustningen: s = steget den låses upp på ----
export const VAPEN = {
  puls: { s: 1, kraft: 1 }, hagel: { s: 3, kraft: 1.15 }, raket: { s: 7, kraft: 1.05 }, bage: { s: 9, kraft: .95 }, mina: { s: 13, kraft: 1.4 }, rals: { s: 17, kraft: 1.2 }, vakt: { s: 21, kraft: 1.05 }, nova: { s: 25, kraft: 1.1 },
};
export const VERKTYG = {
  strale: { s: 1, kraft: 1, rack: 44 }, hammare: { s: 4, kraft: .62, rack: 40 }, sag: { s: 8, kraft: .95, rack: 25 }, laddning: { s: 12, kraft: .95, rack: 70 }, svarm: { s: 16, kraft: .42, rack: 78 }, lans: { s: 23, kraft: .82, rack: 88 },
};
export const MODUL = {
  sack: { s: 5, last: 4 }, eld: { s: 6, fart: 1.18 }, bot: { s: 10, lagar: .012 }, klover: { s: 14, geod: 1.6, ren: 2 }, kyla: { s: 19, borr: 1.2 }, taggar: { s: 22, tagg: 1.5 }, eko: { s: 26, vapen: 1.25 }, stjarna: { s: 30, borr: 1.12, vapen: 1.12 },
};
export const PLATS2 = { vapen: 6, modul: 11 };                     // stegen då den andra platsen öppnar
export const LAGEN = { uppdrag: 2, vaktare: 4, komet: 7, vrak: 10, vingman: 11, rivan: 15, fyren: 5 };

// ---- vraken, kometen och Rivan ----
export const VRAK = { sek: 3.5, mynt: 60, glim: 2, blad: 12 };
export const KOMET = { sek: 60, mynt: 120, glim: 3 };
export const RIVAN = { vag: 14, glimVar: 5, glim: 1, mynt: 9, max: 14, rekord: 2 };    // sekunder per våg, en glim var femte våg, sekunders inkomst per våg
export const RIVMAL = { vagor: 25, glim: 8 };                      // veckans mål

// ---- smältan: väntan växer ----
export const GEOD = { liten: { t: 60, s: 2 }, grov: { t: 600, s: 5 }, adrad: { t: 2700, s: 8 }, djup: { t: 7200, s: 11 }, stjarn: { t: 21600, s: 14 } };
export const GEODLON = { liten: { sek: 25 }, grov: { sek: 50, glim: 1 }, adrad: { sek: 90, glim: 2 }, djup: { sek: 130, glim: 2 }, stjarn: { sek: 200, glim: 4, ren: 1 } };
export const GEOD_CHANS = .07;                                    // per stor sten
export const ugnar = (n) => (n >= 14 ? 3 : n >= 5 ? 2 : 1);
export const GEOD_KO = 6;
const HOPP = [[60, 2], [600, 6], [2700, 15], [7200, 29], [21600, 62]];
export function hoppPris(sek) { if (sek <= 3) return 0; if (sek <= 60) return 2; let i = 0; while (i < HOPP.length - 2 && sek > HOPP[i + 1][0]) i++; const [a, x] = HOPP[i], [b, y] = HOPP[i + 1]; return Math.min(62, Math.ceil(x * (y / x) ** (Math.log(sek / a) / Math.log(b / a)) - 1e-6)); }

// ---- medan man är borta ----
export const BORTA = { andel: .02, tim: 2, perNiva: .03, minst: 120 };

// ---- glims (köpvalutan) ----
export const GLIM = { malm: 2, vaktare: 10, uppdrag: 1, allaUppdrag: 2, karna: 2, ren: 3 };
export const FYR = 8;                                             // malmfyren: nästa tur har dubbelt så många stora stenar
export const FARG = { koppar: 0, moss: 60, frost: 60, korall: 60, natt: 90, viol: 120, zebra: 160, guld: 320 };
export const FLAMMA = { glod: 0, bla: 50, gron: 50, rosa: 80, stjarn: 140, regnbage: 200 };
export const HJALM = { ingen: 0, gruva: 40, krona: 160, blomma: 70, fena: 60, horn: 110 };
export const STIL = { FARG, FLAMMA, HJALM };
export const STILSUMMA = Object.values(STIL).flatMap((o) => Object.values(o)).reduce((a, b) => a + b, 0);
export const FORMER = ['mygga', 'kapsel', 'rocka', 'hammare', 'padda', 'fisk', 'tefat', 'bi', 'snigel'];       // den första är gratis, de åtta andra är köpet Painted Hulls

// ---- dagen ----
export const GAVOR = [{ sek: 100 }, { glim: 3 }, { sek: 140 }, { glim: 4 }, { sek: 180, glim: 3 }, { glim: 5 }, { sek: 350, glim: 10 }];
export const SVIT = { per: .1, max: 1 };
export const UPPDRAG = { turer: 4, malm: 60, fiender: 25, stora: 6, geoder: 2, kop: 5 };
export const UPPDRAG_SEK = 60;
export const VINGMAN = .5;                                        // vännens skepp borrar och skjuter så stor del av vad ens eget gör
export const VECKOSTEN = { bas: 400, per: 300, max: 1600, glim: 10, sek: 300 };
export const stenMal = (vanner) => Math.min(VECKOSTEN.max, VECKOSTEN.bas + VECKOSTEN.per * vanner);

// ---- köpen i App Store ----
export const KOP = { starter: { glim: 60, stil: ['massing', 'glasogon'] }, dot: { dot: 1 }, hulls: { former: 1 }, handful: { glim: 45 }, crate: { glim: 900 }, all: { glim: 1500, allt: 1, stil: ['guld'] } };
export const ERBJUD = { pass: 3 };                                // tidigast tredje passet, högst ett per pass
