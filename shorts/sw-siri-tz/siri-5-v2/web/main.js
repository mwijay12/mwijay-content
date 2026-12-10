import { SECTIONS, TOTAL, CUE_LIST } from './story.js';
import { SCENES } from './scenes.js';
import { backdrop, chrome, caption } from './core.js';

const PLATES = [...new Set(SECTIONS.map((s) => s.img).filter(Boolean))];
const images = {};

function load(src) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res({ ok: true, el: img });
    img.onerror = () => res({ ok: false });
    img.src = src;
  });
}

async function loadPlates() {
  await Promise.all(PLATES.map(async (name) => {
    const r = await load(`./assets/plates/${name}.png`);
    images[name] = r;
    if (!r.ok) console.warn('missing plate', name);
  }));
}

function renderFrame(f) {
  const idx = Math.max(0, SECTIONS.findLastIndex((s) => f >= s.a));
  const sec = SECTIONS[idx];
  const view = { ...sec, lf: f - sec.a };
  backdrop(view, f, images[sec.img]);
  (SCENES[sec.id] || SCENES.hook)(view, f);
  chrome(view, f, TOTAL);
  for (const c of CUE_LIST) {
    if (f >= c.a && f < c.b) { caption(c.lines, f, c.a, c.b); break; }
  }
}

window.__ready = (async () => {
  await document.fonts.ready;
  await loadPlates();
  renderFrame(0);
  return true;
})().catch((e) => { window.err = String(e); console.error(e); throw e; });

window.__frame = (f) => { renderFrame(f); return true; };
window.__total = TOTAL;
