"""Emit web/story.js for the uwakala-million-10 reel from measured VO beats."""
import json
from pathlib import Path

FPS = 30
beats = json.loads(Path("work/beats.json").read_text(encoding="utf-8"))
lines = beats["lines"]
TOTAL = round(beats["total"], 3)
N = int(round(TOTAL * FPS))
assert len(lines) == 16

B = [
 ("shop_hook",   "duka", "wave",     "wave",  "shop_warm",    None,    "UWAKALA SI BIASHARA YA PESA",   "NI BIASHARA YA MTIRIRIKO", "#fbbf24", False),
 ("shop_tozo",   "duka", "point",    "point", "shop_warm",    None,    "FAIDA HAIPO KWENYE TOZO",       "IPO KWENYE MTAJI UNAOZUNGUKA", "#38bdf8", False),
 ("tech_split",  "tech", "desk",     "none",  "tech_cobalt",  "split", None, None, None, False),
 ("tech_float",  "tech", "point",    "aim",   "tech_violet",  "floatA", None, None, None, False),
 ("tech_dayA",   "tech", "phone",    "none",  "tech_violet",  "dayA",  None, None, None, False),
 ("tech_risk",   "tech", "point",    "point", "tech_cobalt",  None,    "10M ZOTE ZIMEFUNGWA",           "BENKI - HOFU - WIZI", "#f87171", True),
 ("tech_yearA",  "tech", "cheer",    "none",  "tech_cobalt",  "yearA", None, None, None, False),
 ("tech_mix",    "tech", "desk",     "none",  "tech_cobalt",  "mixbar", None, None, None, False),
 ("shop_bidhaa", "duka", "point",    "point", "shop_warm",    None,    "SODA - VOCHA - UMEME",          "TV YA MPIRA + PS", "#34d399", False),
 ("shop_chambo", "duka", "ok",       "none",  "shop_dusk",    None,    "UWAKALA NI CHAMBO",             "BIDHAA NDIZO MVUTO", "#fbbf24", False),
 ("shop_stream", "duka", "point",    "aim",   "shop_warm",    None,    "LUNINGA - VOCHA - BEI",         "BIASHARA NDANI YA BIASHARA", "#a78bfa", False),
 ("tech_loop",   "tech", "phone",    "none",  "tech_cobalt",  "loop",  None, None, None, False),
 ("tech_dayB",   "tech", "thumbsup", "none",  "tech_emerald", "dayB",  None, None, None, False),
 ("tech_race",   "tech", "cheer",    "none",  "tech_emerald", "race",  None, None, None, False),
 ("tech_punch",  "tech", "point",    "point", "tech_violet",  None,    "UNAWATAJIRISHA WENYE MITANDAO", "WEWE NI MLINZI WA HELA ZAO", "#f87171", True),
 ("tech_cta",    "tech", "cheer",    "none",  "tech_emerald", None,    'COMMENT "ALTRAWARE"',           "altra.tanzaniareach.com", "#10b981", False),
]
assert len(B) == 16

cuts = [0]
for i in range(1, len(lines)):
    cuts.append(int(round(((lines[i-1]["end"] + lines[i]["start"]) / 2) * FPS)))
cuts.append(N - 1)

LIGHTS = {
 "shop_warm": dict(az=38, el=45, sky="#fff3e0", ground="#6d4c3d", hemi=1.30, sun="#ffd8a8", sunI=2.35,
   fog="#f4e7d3", fogNear=12, fogFar=60, skyTop="#f4e7d3", skyHor="#eec9a6",
   sat=1.12, gain="#fffaf2", lift="#040202", ink="#1a1218", vig=0.18),
 "shop_dusk": dict(az=27, el=24, sky="#fca5a5", ground="#3b1f2b", hemi=1.16, sun="#fb923c", sunI=2.45,
   fog="#4a2534", fogNear=10, fogFar=50, skyTop="#2a1220", skyHor="#7c2d42",
   sat=1.15, gain="#fff1f2", lift="#060205", ink="#180a10", vig=0.26),
 "tech_cobalt": dict(az=42, el=38, sky="#7dd3fc", ground="#0a1d3a", hemi=1.32, sun="#e0f2fe", sunI=2.30,
   fog="#06142b", fogNear=12, fogFar=48, skyTop="#030b1c", skyHor="#0c2a5a",
   sat=1.16, gain="#f5fbff", lift="#020816", ink="#040c1a", vig=0.22),
 "tech_violet": dict(az=36, el=40, sky="#c4b5fd", ground="#1b113a", hemi=1.30, sun="#ddd6fe", sunI=2.30,
   fog="#120b2e", fogNear=12, fogFar=48, skyTop="#0a061c", skyHor="#261759",
   sat=1.18, gain="#f8f5ff", lift="#040212", ink="#09061a", vig=0.22),
 "tech_emerald": dict(az=46, el=42, sky="#6ee7b7", ground="#06261d", hemi=1.34, sun="#fef08a", sunI=2.40,
   fog="#062019", fogNear=12, fogFar=48, skyTop="#031510", skyHor="#093f30",
   sat=1.20, gain="#f4fff9", lift="#020c08", ink="#04140e", vig=0.22),
}

POSE_XY = {
 "shop_hook":   (0.26, 0.86, 1.08),
 "shop_tozo":   (0.10, 0.86, 1.06),
 "tech_split":  (0.00, 0.62, 1.12),
 "tech_float":  (0.00, 0.62, 1.12),
 "tech_dayA":   (0.00, 0.62, 1.12),
 "tech_risk":   (0.16, 0.56, 1.10),
 "tech_yearA":  (0.00, 0.62, 1.12),
 "tech_mix":    (0.00, 0.62, 1.12),
 "shop_bidhaa": (0.10, 0.86, 1.06),
 "shop_chambo": (0.26, 0.86, 1.08),
 "shop_stream": (0.10, 0.86, 1.06),
 "tech_loop":   (0.00, 0.62, 1.12),
 "tech_dayB":   (0.00, 0.62, 1.12),
 "tech_race":   (0.00, 0.62, 1.12),
 "tech_punch":  (0.16, 0.56, 1.10),
 "tech_cta":    (0.00, 0.64, 1.14),
}

def cam_keys(i, key, mode, has_screen):
    a, zz = cuts[i], cuts[i + 1]
    alt = (i % 2) == 0
    if mode == "duka":
        z0, z1 = 4.62, 4.30
        y0, y1 = 1.96, 1.90
        x0, x1 = (-0.20 if alt else 0.18), (-0.04 if alt else 0.02)
        f0, f1 = 41.5, 39.2
    elif has_screen:
        z0, z1 = 5.62, 5.34
        y0, y1 = 1.98, 1.96
        x0, x1 = (-0.14 if alt else 0.12), (-0.02 if alt else 0.0)
        f0, f1 = 42.5, 40.6
    else:
        z0, z1 = 4.95, 4.70
        y0, y1 = 1.97, 1.94
        x0, x1 = (-0.16 if alt else 0.14), (-0.02 if alt else 0.0)
        f0, f1 = 41.0, 38.8
    look = [round(0.0 if mode != "tech" else (-0.02 if alt else 0.02), 3), 1.86, 0.0]
    if key == "tech_dayB":
        return [
            (a, [0.16, 2.0, 5.10], [0.0, 1.86, 0.0], 41.0, 0.0),
            ((a + zz)//2, [0.08, 1.98, 4.74], [0.0, 1.86, 0.0], 39.8, -1.2),
            (zz, [0.0, 1.96, 4.42], [0.0, 1.86, 0.0], 38.6, 0.5),
        ]
    return [
        (a, [round(x0,3), y0, z0], look, f0, 0.0),
        ((a + zz)//2, [round((x0+x1)/2,3), round((y0+y1)/2,3), round((z0+z1)/2,3)], look, round((f0+f1)/2,2), (-0.8 if alt else 0.7)),
        (zz, [round(x1,3), y1, z1], look, f1, (0.4 if alt else -0.5)),
    ]

def j(v):
    return json.dumps(v, ensure_ascii=False)

o = []
o.append('// Altraware Business Case Study - Noellyne: "Msinifokoe Nnaumwa" / uwakala wa milioni 10')
o.append(f"// {TOTAL:.2f} s @ {FPS} fps ({N} frames). VO: Gemini 3.8 Flash TTS (Kore, sw) - work/beats.json")
o.append("import { M, clamp, lerp, ramp, camFromKeys } from './motion.js';")
o.append("")
o.append(f"export const FPS = {FPS}, TOTAL = {N};")
o.append("export const SHOTS = [")
for i, b in enumerate(B):
    o.append(f" {{ id: '{b[0]}', a: {cuts[i]}, b: {cuts[i+1]}, light: '{b[4]}' }},")
o.append("];")
o.append("export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];")
o.append("")
o.append("export const LIGHTS = {")
for k, v in LIGHTS.items():
    body = ", ".join((f"{kk}: '{vv}'" if isinstance(vv, str) else f"{kk}: {vv}") for kk, vv in v.items())
    o.append(f" {k}: {{ {body} }},")
o.append("};")
o.append("export const lightFor = (S) => ({ ...LIGHTS[S.light] });")
o.append("")
o.append("const CAMS = {")
for i, b in enumerate(B):
    o.append(f" {b[0]}: [")
    for f, pos, look, fov, roll in cam_keys(i, b[0], b[1], b[5] is not None):
        o.append(f"  {{ f: {f}, pos: [{pos[0]}, {pos[1]}, {pos[2]}], look: [{look[0]}, {look[1]}, {look[2]}], fov: {fov}, roll: {roll} }},")
    o.append(" ],")
o.append("};")
o.append("")
o.append("const KICKS = [")
KICK_A = {2: 0.030, 5: 0.032, 7: 0.022, 11: 0.022, 12: 0.052, 13: 0.024, 14: 0.030, 15: 0.024}
for i, amt in KICK_A.items():
    o.append(f" {{ f: {cuts[i]}, a: {amt} }},")
o.append("];")
o.append("")
o.append("export const camAt = (f) => {")
o.append(" const S = shotAt(f);")
o.append(" const c = camFromKeys(CAMS[S.id], f, { creep: 0.0006, kicks: KICKS });")
o.append(" c.flash = 0;")
o.append(" for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 6) c.flash = Math.max(c.flash, (1 - d / 6) * (k.a > 0.026 ? 0.8 : 0.45)); }")
o.append(" return c;")
o.append("};")
o.append("")
o.append("const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);")
o.append("export const dofAt = (f) => {")
o.append(" const S = shotAt(f), C = camAt(f);")
o.append(" return { focus: dist(C.pos, [0.15, 1.85, -0.35]), cinf: S.id.startsWith('shop') ? 5.8 : 3.2, near: 0.5 };")
o.append("};")
o.append("")
o.append("const SCREEN_AT = {")
for b in B:
    if b[5]:
        o.append(f" '{b[0]}': {{ screen: '{b[5]}', visible: true }},")
o.append("};")
o.append("")
o.append("export const worldAt = (f) => {")
o.append(" const S = shotAt(f);")
o.append(" if (S.mode === 'duka' || S.id.startsWith('shop')) return { mode: 'duka' };")
o.append(" const conf = SCREEN_AT[S.id];")
o.append(" const p = clamp((f - S.a) / Math.max(1, S.b - S.a), 0, 1);")
o.append(" if (!conf) return { mode: 'tech', screen: null };")
o.append(" const pop = M.back(ramp(f, S.a, S.a + 18), 1.45);")
o.append(" return { mode: 'tech', screen: conf.screen, sp: p,")
o.append(" tabX: 0.0, tabY: 3.16 + Math.sin(f * 0.09) * 0.05, tabZ: 0.25,")
o.append(" tabScale: clamp(pop * 0.90, 0.05, 0.94) };")
o.append("};")
o.append("")
o.append("const POSE_BEATS = [")
for i, b in enumerate(B):
    x, y, s = POSE_XY[b[0]]
    o.append(f" {{ f: {cuts[i]}, pose: '{b[2]}', style: '{b[3]}', x: {x}, y: {y}, s: {s} }},")
o.append("];")
o.append("")
o.append("export const noellyneAt = (f, ls) => {")
o.append(" let beat = POSE_BEATS[0];")
o.append(" for (const b of POSE_BEATS) if (f >= b.f) beat = b;")
o.append(" const dt = f - beat.f;")
o.append(" const k = clamp(dt / 12, 0, 1);")
o.append(" const env = Math.exp(-dt * 0.26) * Math.sin(dt * 0.72);")
o.append(" const sy = 1.0 + env * 0.075 + (ls.e || 0) * 0.018;")
o.append(" const sx = 1.0 - env * 0.048 - (ls.e || 0) * 0.008;")
o.append(" const jumpY = Math.max(0, Math.sin(k * Math.PI)) * 0.065;")
o.append(" const breathe = Math.sin(f * 0.09) * 0.018 + (ls.e || 0) * 0.022;")
o.append(" const swayX = Math.sin(f * 0.055) * 0.032;")
o.append(" const roll = Math.sin(f * 0.062) * 0.026 + (ls.e || 0) * Math.sin(f * 0.22) * 0.012;")
o.append(" let armDeg = 0;")
o.append(" if (beat.style === 'wave') armDeg = Math.sin(dt * 0.26) * 15 * Math.exp(-Math.max(0, dt - 36) * 0.05);")
o.append(" else if (beat.style === 'point') armDeg = -6 + Math.sin(dt * 0.09) * 7 + (ls.e || 0) * 6;")
o.append(" else if (beat.style === 'aim') armDeg = -4 + Math.sin(dt * 0.22) * 9;")
o.append(" const blink = (f % 78) >= 71 && (f % 78) <= 74;")
o.append(" return {")
o.append(" visible: true, pose: beat.pose, mouth: ls.m || 'closed', blink, armDeg,")
o.append(" x: beat.x + swayX, y: beat.y + breathe + jumpY, z: -0.32, s: beat.s, sx, sy, roll,")
o.append(" };")
o.append("};")
o.append("")
o.append("export const fxAt = (f, T) => {")
o.append(" const S = shotAt(f);")
o.append(" const out = [];")
for i, b in enumerate(B):
    if not b[6]:
        continue
    x, y, z, s = ((-0.05, 2.02, 0.35, 0.88) if b[0].startswith("shop") else (0.0, 2.08, 0.35, 0.92))
    if b[0] == "tech_cta":
        x, y, z, s = (0.0, 1.98, 0.35, 0.92)
    inpad = 4 if b[8] else 0
    o.append(f" if (S.id === '{b[0]}') {{")
    o.append(f"  const q = f >= {cuts[i]} + {6 + inpad};")
    o.append(f"  const a = M.back(ramp(f, {cuts[i]} + {inpad}, {cuts[i]} + {18 + inpad}), 1.42);")
    o.append(f"  out.push({{ x: {x}, y: {y}, z: {z}, s: {s} * a, key: '{b[0]}',")
    o.append(f"   draw: (p) => T.fxBlueprintTag(p, {j(b[6])}, {j(b[7])}, '{b[8]}', {str(b[9]).lower()}, q) }});")
    o.append(" }")
o.append(" return out;")
o.append("};")
texts = [l.strip() for l in Path('script.txt').read_text(encoding='utf-8').splitlines() if l.strip()]
assert len(texts) == 16, len(texts)
o.append('// VO captions - one line per spoken beat (silent number beat has no caption)')
o.append('export const LINES = [')
for i, b in enumerate(B):
    if lines[i].get('silent'):
        o.append(f" {{ a: {cuts[i]}, b: {cuts[i+1]}, text: null }},")
    else:
        o.append(f" {{ a: {cuts[i]}, b: {cuts[i+1]}, text: {j(texts[i])} }},")
o.append('];')
o.append('export const lineAt = (f) => LINES.find((l) => f >= l.a && f <= l.b) || null;')
o.append('')
Path('web/story.js').write_text(chr(10).join(o) + chr(10), encoding='utf-8')
print("story.js", N, "frames |", TOTAL, "s")
for i, b in enumerate(B):
    print(f" {b[0]:12s} {cuts[i]:5d}-{cuts[i+1]:5d}  {lines[i]['start']:6.2f}-{lines[i]['end']:6.2f}")
