import subprocess, json, os, sys

EP = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.join(EP, 'voice')
LEAD = 18       # air before the first word
GAP = 14        # frames of air between spoken segments
POST = 24       # tail after the last word

def dur(p):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()
    return float(out)

segs = sorted([f for f in os.listdir(VOICE) if f.startswith('seg') and f.endswith('.mp3')], key=lambda s: int(s[3:-4]))
assert segs == ['seg%d.mp3' % i for i in range(7)], segs
fps = 30
starts, cur = [], LEAD
for i, s in enumerate(segs):
    starts.append(cur + LEAD)
    n = int(round(dur(os.path.join(VOICE, s)) * fps))
    cur += n + (GAP if i < len(segs) - 1 else POST)
total = cur

args = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y']
for s in segs:
    args += ['-i', os.path.join(VOICE, s)]
parts = []
for i, s in enumerate(segs):
    delay = int(round(starts[i] / fps * 1000))
    parts.append('[%d:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=mono,adelay=%d[h%d]' % (i, delay, i))
filt = ';'.join(parts) + ';' + ''.join('[h%d]' % i for i in range(len(segs))) + 'amix=inputs=%d:normalize=0:duration=longest[a]' % len(segs)
args += ['-filter_complex', filt, '-map', '[a]', '-t', '%.3f' % (total / fps), '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(EP, 'voice_full.wav')]
subprocess.run(args, check=True)

timing = {'starts': starts, 'total': total, 'fps': fps}
open(os.path.join(EP, 'timing.json'), 'w').write(json.dumps(timing, indent=2))
js = "export const FPS = 30;\nexport const TOTAL = %d;\nexport const SEG_START = %s;\n" % (total, json.dumps(starts))
open(os.path.join(EP, 'web', 'timing.js'), 'w').write(js)
print(json.dumps({'starts': starts, 'total': total, 'seconds': round(total / fps, 2)}))