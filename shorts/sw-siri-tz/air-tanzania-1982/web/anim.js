import { FPS, TOTAL, SCENES, CAPS } from './story.js';
import { DRAW } from './scenes.js';
import { W, H, P, clamp } from './kit.js';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const capEl = document.getElementById('cap');

const sceneAt = (f) => SCENES.find(s => f >= s.a && f <= s.b) || SCENES[SCENES.length-1];
const capAt = (f) => CAPS.find(s => f >= s.a && f <= s.b) || null;

// ---------- caption with per-word highlight ----------
let capKey = '', capWords = [], capSpans = [];
function buildCap(text){
  capEl.innerHTML = '';
  capWords = text.split(/\s+/).filter(Boolean);
  capSpans = capWords.map(w => {
    const s = document.createElement('span');
    s.textContent = w;
    capEl.appendChild(s);
    return s;
  });
  capEl.appendChild(document.createTextNode(' '));
}
function setCap(line, f){
  if(!line){ capEl.style.opacity = 0; capKey=''; return; }
  if(capKey !== line.text){ buildCap(line.text); capKey = line.text; }
  capEl.style.opacity = 1;
  const t0 = line.a + 3, t1 = Math.max(t0 + 12, line.b - 4);
  const total = capWords.reduce((a,w)=>a + w.length + 1.4, 0);
  const p = clamp((f - t0) / (t1 - t0));
  const target = p * total;
  let acc = 0, idx = capWords.length - 1;
  for(let i=0;i<capWords.length;i++){
    acc += capWords[i].length + 1.4;
    if(target <= acc){ idx = i; break; }
  }
  for(let i=0;i<capSpans.length;i++){
    const on = i === idx, done = i < idx;
    capSpans[i].style.opacity = (on || done) ? 1 : 0.62;
    capSpans[i].style.color = on ? '#ffd23f' : '#ffffff';
  }
}

// ---------- global overlays ----------
function lightSweep(f, t){
  if(t > 0.34) return;
  const p = t / 0.34;
  const x = -400 + p * (W + 1300);
  const g = ctx.createLinearGradient(x - 260, 0, x + 260, H);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, `rgba(255,255,255,${0.16 * (1 - p)})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0,0,W,H); ctx.restore();
}
function vignette(){
  const g = ctx.createRadialGradient(W/2, H*0.46, H*0.30, W/2, H*0.5, H*0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,10,26,0.30)');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
}
function progress(f){
  const p = clamp(f / (TOTAL - 1));
  ctx.fillStyle = 'rgba(10,12,30,.16)';
  ctx.fillRect(0, H - 10, W, 10);
  ctx.fillStyle = P.yellow;
  ctx.fillRect(0, H - 10, W * p, 10);
}

window.renderFrame = (f) => {
  f = Math.max(0, Math.min(TOTAL - 1, f|0));
  const S = sceneAt(f);
  const t = clamp((f - S.a) / Math.max(1, S.b - S.a));
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,W,H);
  // cinematic breathing: slow push-in + drift (kills static holds)
  const zoom = 1.008 + 0.012 * t;
  const dx = 10 * Math.sin(f * 0.011), dy = 8 * Math.cos(f * 0.009);
  ctx.save();
  ctx.translate(W/2 + dx, H/2 + dy);
  ctx.scale(zoom, zoom);
  ctx.translate(-W/2, -H/2);
  (DRAW[S.id] || DRAW.s01)(ctx, f, t);
  ctx.restore();
  lightSweep(f, t);
  vignette();
  progress(f);
  setCap(capAt(f), f);
  return true;
};

window.ready = true;
window.TOTAL = TOTAL;
window.FPS = FPS;
window.SCENES = SCENES;

// first paint
window.renderFrame(0);