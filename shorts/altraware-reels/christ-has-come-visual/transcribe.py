
import json
from faster_whisper import WhisperModel
SRC = r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\Christ Has Come - Mercy - Treblo.mp3'
m = WhisperModel('base.en', device='cpu', compute_type='int8')
segs, info = m.transcribe(SRC, language='en', word_timestamps=True,
                          vad_filter=True, condition_on_previous_text=False, beam_size=5)
out = {'duration': info.duration, 'segments': []}
for s in segs:
    out['segments'].append({'s': round(s.start,2), 'e': round(s.end,2), 'text': s.text.strip(),
                            'words': [[round(w.start,2), round(w.end,2), w.word] for w in (s.words or [])]})
json.dump(out, open('lyrics_timing.json','w'), indent=1)
for s in out['segments']:
    if s['s'] < 85: print(f"{s['s']:6.2f} {s['e']:6.2f}  {s['text']}")

