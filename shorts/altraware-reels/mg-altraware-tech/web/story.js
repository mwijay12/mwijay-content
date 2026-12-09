// Timeline for "Altraware — Teknolojia inayofanya kazi" (60 fps, 1080x1920)
export const FPS = 60;
export const TOTAL = Math.round(24.6 * FPS); // 1476 frames
export const SCENES = [
  { from: 0.00,  to: 3.00,  draw: 's01' },
  { from: 3.00,  to: 5.90,  draw: 's02' },
  { from: 5.90,  to: 12.40, draw: 's03' },
  { from: 12.40, to: 16.60, draw: 's04' },
  { from: 16.60, to: 19.90, draw: 's05' },
  { from: 19.90, to: 24.60, draw: 's06' },
];
export const CUES = [
  { start: 0.35,  end: 2.05,  text: 'Teknolojia si kitu cha mbali.' },
  { start: 3.25,  end: 5.21,  text: 'Ni kile unachotumia kila siku.' },
  { start: 6.15,  end: 11.45, text: 'Tovuti, malipo, data — vinaweza kufanya kazi pamoja.' },
  { start: 12.65, end: 15.89, text: 'Altraware tunajenga mifumo inayokua na biashara yako.' },
  { start: 16.85, end: 19.16, text: 'Bila kelele. Bila usumbufu.' },
  { start: 20.15, end: 23.44, text: 'Altraware. Teknolojia inayofanya kazi.' },
];
