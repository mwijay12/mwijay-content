// Timeline for "Altraware — Tovuti" (60 fps, 1080x1920)
// Voice line durations are measured (Kore TTS); scene cuts sit just after each line ends.
export const FPS = 60;
export const DUR = 56.16;
export const TOTAL = Math.round(DUR * FPS); // 3370 frames
export const SCENES = [
  { from: 0.00,  to: 2.10,  draw: 's01' }, // L01 hii hapa altra.tanzaniareach.com
  { from: 2.10,  to: 4.44,  draw: 's02' }, // L02 karatasi, excel, whatsapp
  { from: 4.44,  to: 10.11, draw: 's03' }, // L03 ramani, hesabu, stoki, majalada
  { from: 10.11, to: 13.72, draw: 's04' }, // L04 kama simu moja
  { from: 13.72, to: 16.40, draw: 's05' }, // L05 faida pos, caretrack
  { from: 16.40, to: 20.06, draw: 's06' }, // L06 shulealtra pro
  { from: 20.06, to: 27.93, draw: 's07' }, // L07 kumi na moja + bei
  { from: 27.93, to: 34.77, draw: 's08' }, // L08 awamu tano
  { from: 34.77, to: 40.72, draw: 's09' }, // L09 fikiria ofisi yako
  { from: 40.72, to: 44.87, draw: 's10' }, // L10 tovuti ni mwanzo
  { from: 44.87, to: 56.16, draw: 's11' }, // end card
];
export const CUES = [
  { start: 0.18,  end: 1.88,  text: 'Hii hapa altra.tanzaniareach.com.' },
  { start: 2.26,  end: 4.22,  text: 'Karatasi, Excel, WhatsApp. Kazi moja imegawanyika sehemu tatu.' },
  { start: 4.58,  end: 9.88,  text: 'Ramani. Hesabu. Stoki. Majalada.' },
  { start: 10.22, end: 13.46, text: 'Kama simu moja ilifanya vyote? Mteja analipa. Hela inaonekana.' },
  { start: 13.84, end: 16.15, text: 'Faida POS, kwa maduka. CareTrack, kwa vituo vya watoto.' },
  { start: 16.52, end: 19.81, text: 'ShuleAltra Pro: NECTA, malipo, SMS za wazazi.' },
  { start: 20.14, end: 27.64, text: 'Kazi kumi na moja zinazoendeshwa. Bei ziko wazi.' },
  { start: 27.97, end: 34.44, text: 'Hatuanzi kuandika msimbo kabla ya makubaliano.' },
  { start: 34.86, end: 40.44, text: 'Fikiria ofisi yako ikiwa imepangwa.' },
  { start: 40.84, end: 44.62, text: 'Tovuti ni mwanzo wa kuzungumza.' },
];
