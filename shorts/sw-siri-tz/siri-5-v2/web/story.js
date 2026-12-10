// Timeline: sections are derived from the measured Gemini TTS durations.
import { FPS, TOTAL, SEG_START } from './timing.js';

export { FPS, TOTAL };

const DEFS = [
  { id: 'hook',        key: 'hook', num: '',        bg0: '#04160f', bg1: '#0a3023', bg2: '#020c08', glow: 'rgba(201,249,92,0.20)', ph: 0.0, img: 'plate_hook' },
  { id: 'interest',    key: 'f1',   num: '01 / 05', bg0: '#161004', bg1: '#3a2a06', bg2: '#0c0902', glow: 'rgba(255,176,46,0.18)', ph: 1.6, img: 'plate_loan' },
  { id: 'blacklist',   key: 'f2',   num: '02 / 05', bg0: '#1b0610', bg1: '#43101f', bg2: '#0d0308', glow: 'rgba(255,59,48,0.20)', ph: 3.0, img: 'plate_phone' },
  { id: 'permissions', key: 'f3',   num: '03 / 05', bg0: '#060f1e', bg1: '#0d2440', bg2: '#030812', glow: 'rgba(96,165,250,0.18)', ph: 4.3, img: 'plate_app' },
  { id: 'fastmoney',   key: 'f4',   num: '04 / 05', bg0: '#120b18', bg1: '#2c1430', bg2: '#08050c', glow: 'rgba(192,132,252,0.18)', ph: 5.7, img: 'plate_cash' },
  { id: 'capacity',    key: 'f5',   num: '05 / 05', bg0: '#04160f', bg1: '#0a3023', bg2: '#020c08', glow: 'rgba(201,249,92,0.20)', ph: 7.1, img: 'plate_bank' },
  { id: 'fiverule',    key: 'outro', num: '',       bg0: '#04160f', bg1: '#123a28', bg2: '#020c08', glow: 'rgba(201,249,92,0.16)', ph: 8.5, img: 'plate_clock' },
  { id: 'cta',         key: 'cta',  num: '',        bg0: '#04160f', bg1: '#0a3023', bg2: '#020c08', glow: 'rgba(201,249,92,0.22)', ph: 9.9, img: 'plate_hook' },
];

const BOUNDS = DEFS.map((d, i) => {
  const seg = SEG_START[DEFS.findIndex((x) => x.key === d.key)] ?? 0;
  return i === 0 ? 0 : Math.max(0, seg - 6);
});

export const SECTIONS = DEFS.map((d, i) => ({
  ...d,
  a: BOUNDS[i],
  b: i < BOUNDS.length - 1 ? BOUNDS[i + 1] : TOTAL,
}));

// caption cues: [sectionIndex, startOffset, endOffset, lines]
const CUES = [
  [0, 0, 999, ['Kuna mkopo wa dakika tano,', 'na deni la miaka mitano']],
  [1, 0, 999, ['Kila siku unayochelewa,', 'riba inaongezeka']],
  [2, 0, 999, ['Mkopo mmoja', 'unakuingiza kwenye orodha']],
  [3, 0, 999, ['Kila app inakuuliza', 'miamala yako yote']],
  [4, 0, 999, ['Hela ya haraka', 'inakwenda kwa vitu visivyokulipa']],
  [5, 0, 999, ['Benki inapima tabia,', 'sio kipato tu']],
  [6, 0, 999, ['Kama hujui riba kwa mwezi,', 'hiyo si mkopo. Ni mtego.']],
  [7, 0, 150, ['Kopa kwa dharura?', 'Andika kwenye maoni']],
];

export const CUE_LIST = CUES.map(([si, o1, o2, lines]) => {
  const s = SECTIONS[si];
  return { a: s.a + o1, b: Math.min(s.a + o2, s.b), lines };
}).filter((c) => c.b > c.a + 6);
