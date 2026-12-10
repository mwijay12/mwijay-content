
import json
d=json.load(open('lyrics_timing.json'))
print('dur', round(d['duration'],2), 'segs', len(d['segments']))
for s in d['segments']:
    print(f"{s['s']:7.2f} {s['e']:7.2f} | {s['text']}")

