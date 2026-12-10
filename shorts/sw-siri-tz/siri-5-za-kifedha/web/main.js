import { SECTIONS, TOTAL, CUES } from './story.js';
import { SCENES } from './scenes.js';
import { backdrop, chrome, dotField, pill, sans, wrapWords, W, setLastNum } from './core.js';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

function caption(f) {
  let i = -1;
  for (let k = 0; k < CUES.length; k++) { if (f >= CUES[k].a && f < CUES[k].b) { i = k; } }
  if (i < 0) return;
  const cue = CUES[i];
  let size = 52;
  let lines = wrapWords(cue.t, W - 260, size);
  while (lines.length > 2 && size > 38) { size -= 4; lines = wrapWords(cue.t, W - 260, size); }
  ctx.save(); ctx.font = '800 ' + size + 'px AltraSans, sans-serif';
  let wide = 0; for (const ln of lines) wide = Math.max(wide, ctx.measureText(ln).width);
  ctx.restore();
  const padX = 60, padY = 34, lh = size * 1.22;
  const bw = wide + padX * 2, bh = lines.length * lh + padY * 2 - (lh - size);
  const bx = (W - bw) / 2, by = 1740 - bh;
  const slide = Math.min(1, (f - cue.a) / 5);
  ctx.save();
  ctx.globalAlpha = 0.92 * slide; ctx.translate(0, 16 * (1 - slide));
  ctx.fillStyle = 'rgba(4,16,12,0.86)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(200,244,90,0.22)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  lines.forEach((ln, k) => {
    sans(ln, W / 2, by + padY + size + k * lh, size, '#f6f1e6', 'center', 800, 0);
  });
}

function renderFrame(f) {
  const idx = Math.max(0, SECTIONS.findLastIndex((s) => f >= s.a));
  const sec = SECTIONS[idx];
  const last = SECTIONS.slice(0, idx + 1).filter((s) => s.num).pop();
  setLastNum(last ? last.num : '');
  backdrop(sec, f);
  dotField(f);
  SCENES[sec.id](sec, f);
  chrome(sec.id === 'hook' ? { num: '' } : sec, f);
  caption(f);
}

window.__ready = document.fonts.ready.then(() => { renderFrame(0); return true; });
window.__frame = (f) => { renderFrame(f); return true; };
window.__total = TOTAL;