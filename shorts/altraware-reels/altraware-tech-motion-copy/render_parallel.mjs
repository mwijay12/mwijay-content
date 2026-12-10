// Parallel Playwright frame renderer for multi-core Windows CPUs.
// Splits frame range across N worker processes (default 4) for ~3-4x speedup!
// Usage: node render_parallel.mjs <outdir> <start-end> [workers=4] [quality=0.95]
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const [,, outdir = 'frames', spec = '0-239', workersArg = '4', qual = '0.95'] = process.argv;
const workers = Math.max(1, parseInt(workersArg, 10) || 4);
fs.mkdirSync(outdir, { recursive: true });

let frames = [];
for (const part of spec.split(',')) {
  if (part.includes('-')) {
    const [a, b] = part.split('-').map(Number);
    for (let f = a; f <= b; f++) frames.push(f);
  } else {
    frames.push(+part);
  }
}

// Skip existing frames if RESUME=1
if (process.env.RESUME) {
  frames = frames.filter((f) => !fs.existsSync(path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`)));
}
if (frames.length === 0) {
  console.log('All frames already rendered.');
  process.exit(0);
}

// Partition into contiguous chunks for cache locality (card keys stay warm!)
const chunks = [];
const per = Math.ceil(frames.length / workers);
for (let i = 0; i < workers; i++) {
  const slice = frames.slice(i * per, (i + 1) * per);
  if (slice.length > 0) chunks.push(slice);
}

const t0 = Date.now();
console.log(`[parallel] Rendering ${frames.length} frames across ${chunks.length} Playwright workers...`);

let failed = false;
await Promise.all(chunks.map((slice, idx) => new Promise((resolve, reject) => {
  // Compact contiguous slice back to "a-b" if contiguous
  const contiguous = slice[slice.length - 1] - slice[0] === slice.length - 1;
  const subSpec = contiguous ? `${slice[0]}-${slice[slice.length - 1]}` : slice.join(',');
  const child = spawn(process.execPath, ['render.mjs', outdir, subSpec, '1', qual], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env },
  });
  child.stdout.on('data', (d) => process.stdout.write(`[w${idx}] ${d}`));
  child.stderr.on('data', (d) => process.stderr.write(`[w${idx} ERR] ${d}`));
  child.on('exit', (code) => {
    if (code === 0) resolve();
    else { failed = true; reject(new Error(`Worker ${idx} exited with code ${code}`)); }
  });
})));

if (failed) process.exit(1);
const dt = (Date.now() - t0) / 1000;
console.log(`[parallel] Done ${frames.length} frames in ${dt.toFixed(1)}s (${(dt / frames.length).toFixed(2)} s/frame effective)`);
