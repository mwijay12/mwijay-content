from pathlib import Path
p = Path('render.mjs'); s = p.read_text(encoding='utf-8')
a = s.index('for (const f of frames) {')
b = s.index('console.log(')
BT = chr(96)
new = (
'for (const f of frames) {\n'
' if (process.env.RESUME && fs.existsSync(path.join(outdir, ' + BT + 'f${String(f).padStart(4, \'0\')}.jpg' + BT + '))) continue;\n'
' await pg.evaluate(([f]) => { if (window.location.hash==="#nd") window.DEBUG_ND=1; if (window.location.hash==="#e") window.DEBUG_E=1; window.renderFrame(f); }, [f]);\n'
' await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));\n'
' const shot = await pg.screenshot({ type: \'jpeg\', quality: Math.round(+qual * 100), clip: { x: 0, y: 0, width: 1080, height: 1920 } });\n'
' fs.writeFileSync(path.join(outdir, ' + BT + 'f${String(f).padStart(4, \'0\')}.jpg' + BT + '), shot);\n'
'}')
s = s[:a] + new + s[b:]
p.write_text(s, encoding='utf-8')
print('patched')