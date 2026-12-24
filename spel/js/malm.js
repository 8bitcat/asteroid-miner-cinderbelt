// Bältena, malmerna och väktarna. Bara vad de heter och hur de ser ut; siffrorna står i balans.js.
export const BALTE = ['glod', 'moss', 'frost', 'skrot', 'viol', 'storm', 'ugn', 'hjarta'];
// k = namn, f = färgramp ljus → mörk, form = hur den ser ut i stenen och i lasten
export const MALM = [
  { k: 'jarnsmula', f: [0xf4fcff, 0xb8ccd8, 0x7890a4, 0x4c5c74], form: 'klump' }, { k: 'kopparblad', f: [0xffc890, 0xe88a4c, 0xb85a34, 0x7c3830], form: 'blad' }, { k: 'saltglas', f: [0xfff8ec, 0xf0d8d0, 0xd0a8a8, 0x9c7078], form: 'kristall' },
  { k: 'mossten', f: [0xd8f088, 0x98c850, 0x649840, 0x406838], form: 'klump' }, { k: 'barnsten', f: [0xfff0a0, 0xf8c048, 0xd88828, 0x985020], form: 'droppe' }, { k: 'jadefena', f: [0xc8f8d0, 0x70d0a0, 0x389878, 0x206050], form: 'blad' },
  { k: 'frostparla', f: [0xf8ffff, 0xc0e8f0, 0x80b8d8, 0x5080a8], form: 'droppe' }, { k: 'blatenn', f: [0xc8e0ff, 0x80a8e8, 0x5070c0, 0x344888], form: 'klump' }, { k: 'iskvarts', f: [0xe8ffff, 0x90e8f0, 0x48b0d0, 0x2c6c98], form: 'kristall' },
  { k: 'rostsilver', f: [0xfff0e0, 0xd8c8c0, 0xa88880, 0x6c5050], form: 'klump' }, { k: 'kuggsten', f: [0xf8ffd0, 0xd0e078, 0x94a848, 0x586830], form: 'kugge' }, { k: 'gammelguld', f: [0xfff4b0, 0xf8d050, 0xc89030, 0x805420], form: 'klump' },
  { k: 'plommonit', f: [0xf8c0e0, 0xd070a8, 0x984078, 0x602850], form: 'droppe' }, { k: 'skymningsopal', f: [0xf0e0ff, 0xb8a0f0, 0x7c68c0, 0x4c4080], form: 'klump' }, { k: 'sammetskvarts', f: [0xffd0ff, 0xd880f0, 0x9848c0, 0x5c2c80], form: 'kristall' },
  { k: 'gniststen', f: [0xffffc0, 0xf0f060, 0xb8b030, 0x706c24], form: 'kugge' }, { k: 'askglas', f: [0xe0fff0, 0x70f0c8, 0x30b0a0, 0x1c6c70], form: 'kristall' }, { k: 'voltkorall', f: [0xffe0c8, 0xff9870, 0xd85868, 0x88344c], form: 'blad' },
  { k: 'glodit', f: [0xfff0a0, 0xffa040, 0xe85030, 0x982428], form: 'droppe' }, { k: 'obsidianros', f: [0xf0a0a8, 0xa05068, 0x683048, 0x401c30], form: 'blad' }, { k: 'solslagg', f: [0xffffe0, 0xffe060, 0xf09830, 0xa85024], form: 'klump' },
  { k: 'stjarnsalt', f: [0xffffff, 0xf8f0d8, 0xd0c8e0, 0x9088b8], form: 'kristall' }, { k: 'manmarg', f: [0xf8ffe8, 0xd0e8c0, 0x98b8a0, 0x607c70], form: 'droppe' }, { k: 'hjartljus', f: [0xfff8f0, 0xffb0b8, 0xf06888, 0xa83868], form: 'hjarta' },
];
// stenens egen färg i varje bälte
export const BERG = [
  [0xd8a080, 0xb07860, 0x885450, 0x643c44, 0x442834], [0xb8b080, 0x8c9064, 0x647050, 0x465244, 0x303838], [0xd0dce8, 0xa0b4cc, 0x7488a8, 0x526084, 0x3a405c], [0xd0a078, 0xa87854, 0x7c5444, 0x5a3c3a, 0x3c2830],
  [0xc8a0c8, 0x9c74a4, 0x745080, 0x543a62, 0x382844], [0xa8b8b8, 0x7c9098, 0x5a6c7c, 0x424e62, 0x2e3446], [0xa88078, 0x7c5858, 0x5c3e44, 0x442c36, 0x2e1c28], [0xf0dcc8, 0xccb0ac, 0xa08494, 0x745c74, 0x4c3c54],
];
// rymden: mörk botten, dimma, ljus dimma
export const RYMD = [[0x2a1a26, 0x46262e, 0x6e3634], [0x1c2428, 0x2a3c36, 0x445c40], [0x1c2238, 0x2c3a58, 0x486484], [0x2a1e20, 0x44302a, 0x684a34], [0x281838, 0x442654, 0x6c3a70], [0x18222e, 0x243c48, 0x3a6064], [0x2c1218, 0x521c1c, 0x8c3420], [0x2c2038, 0x583450, 0x985868]];
export const VAKT = ['mollan', 'taggen', 'isklon', 'skrotkung', 'manetdrottning', 'askrocka', 'ugnsbagge', 'ogat'];
export const oreIn = (balte, ring) => balte * 3 + ring;
