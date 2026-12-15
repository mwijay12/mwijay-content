// Timeline for "Altraware — Tovuti" v5 (60 fps, 1080x1920)
// Generated voice line windows (build_voice.py STARTS + measured mp3 durations):
//   L01 0.18–3.50  L02 4.02–9.35  L03 9.87–14.28  L04 14.80–19.75  L05 20.27–25.89
//   L06 26.41–31.78  L07 32.30–37.13  L08 37.65–42.56  L09 43.08–49.32  L10 49.84–54.93
// Every scene change and every element beat lands on a spoken phrase, never between lines.
export const FPS = 60;
export const DUR = 57.4;
export const TOTAL = Math.round(DUR * FPS);

export const SCENES = [
  { from: 0.00,  to: 3.72,  draw: 's01' }, // 01  leo, kila kitu kimegawanyika
  { from: 3.72,  to: 9.57,  draw: 's02' }, // 02  karatasi. excel. whatsapp. kazi moja, sehemu tatu.
  { from: 9.57,  to: 14.50, draw: 's03' }, // 03  hesabu zinapotea. stoki hailingani. mteja anasubiri.
  { from: 14.50, to: 20.09, draw: 's04' }, // 04  halafu, mstari mmoja wa kijani. simu moja inafanya vyote.
  { from: 20.09, to: 26.23, draw: 's05' }, // 05  mteja analipa. hela inaonekana. stoki inapungua. kila mtu anajua.
  { from: 26.23, to: 32.12, draw: 's06' }, // 06  faida pos kwa maduka. caretrack kwa vituo vya watoto.
  { from: 32.12, to: 37.47, draw: 's07' }, // 07  shulealtra pro kwa shule: necta, malipo, sms za wazazi.
  { from: 37.47, to: 42.86, draw: 's08' }, // 08  kazi kumi na moja zinaendeshwa leo. bei ziko wazi.
  { from: 42.86, to: 49.60, draw: 's09' }, // 09  hatuandiki msimbo kabla ya makubaliano. awamu tano.
  { from: 49.60, to: 57.40, draw: 's10' }, // 10  asubuhi unabonyeza. link iko kwenye bio.
];

// spoken windows — elements fire on these
export const CUES = [
  { start: 0.18,  end: 3.50,  text: 'Leo, kila kitu kimegawanyika.' },
  { start: 4.02,  end: 9.35,  text: 'Karatasi. Excel. WhatsApp. Kazi moja, sehemu tatu.' },
  { start: 9.87,  end: 14.28, text: 'Hesabu zinapotea. Stoki hailingani. Mteja anasubiri.' },
  { start: 14.80, end: 19.75, text: 'Halafu, mstari mmoja wa kijani. Simu moja inafanya vyote.' },
  { start: 20.27, end: 25.89, text: 'Mteja analipa. Hela inaonekana. Stoki inapungua. Kila mtu anajua.' },
  { start: 26.41, end: 31.78, text: 'Faida POS kwa maduka. CareTrack kwa vituo vya watoto.' },
  { start: 32.30, end: 37.13, text: 'ShuleAltra Pro kwa shule: NECTA, malipo, SMS za wazazi.' },
  { start: 37.65, end: 42.56, text: 'Kazi kumi na moja zinaendeshwa leo. Bei ziko wazi.' },
  { start: 43.08, end: 49.32, text: 'Hatuandiki msimbo kabla ya makubaliano. Awamu tano.' },
  { start: 49.84, end: 54.93, text: 'Asubuhi unabonyeza, unaona jana ilikuwa aje. Link iko kwenye bio.' },
];
