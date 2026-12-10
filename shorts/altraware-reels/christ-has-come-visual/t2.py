
import subprocess, tempfile, json
from pathlib import Path
from faster_whisper import WhisperModel
SRC = r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\Christ Has Come - Mercy - Treblo.mp3'
tmp = Path(tempfile.mkdtemp())/'ex.wav'
subprocess.run(['ffmpeg','-v','error','-y','-ss','127','-t','40','-i',SRC,'-ar','16000','-ac','1',str(tmp)], check=True)
m = WhisperModel('base.en', device='cpu', compute_type='int8')
segs, info = m.transcribe(str(tmp), language='en', word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
for s in segs:
    print(f'{s.start+127:7.2f} {s.end+127:7.2f} | {s.text.strip()}')
print('---lang detect:')
m2 = WhisperModel('base', device='cpu', compute_type='int8')

