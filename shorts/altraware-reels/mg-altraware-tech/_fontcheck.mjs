import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('web');
const srv = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(p)) { console.log('404', q.url); s.writeHead(404); return s.end(); }
  const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.html': 'text/html' };
  s.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch();
const pg = await b.newPage();
pg.on('requestfailed', r => console.log('FAILED', r.url().slice(-40), r.failure()?.errorText));
await pg.goto('http://localhost:' + srv.address().port + '/index.html');
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 60000 });
const info = await pg.evaluate(async () => {
  await document.fonts.ready;
  return {
    status: document.fonts.status,
    sora: document.fonts.check('800 92px Sora'),
    inter: document.fonts.check('500 42px Inter'),
    mono: document.fonts.check('500 22px "JetBrains Mono"'),
    families: [...new Set([...document.fonts].map(f => f.family + ':' + f.status + ':' + f.weight))].slice(0, 12),
  };
});
console.log(JSON.stringify(info));
await b.close(); srv.close();
