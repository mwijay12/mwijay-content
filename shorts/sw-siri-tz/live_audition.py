import asyncio, json, pathlib, websockets, urllib.request
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
KEY = keys[0]
URL = f'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key={KEY}'
API = f'https://generativelanguage.googleapis.com/v1alpha/models?pageSize=1000&key={KEY}'
models = [m['name'] for m in json.loads(urllib.request.urlopen(API, timeout=60).read())['models']]
live = [m for m in models if ':bidiGenerateContent' in m.get('supportedGenerationMethods', [])] if False else []
d = json.loads(urllib.request.urlopen(API, timeout=60).read())
live = [m['name'] for m in d['models'] if 'bidiGenerateContent' in m.get('supportedGenerationMethods', [])]
print('LIVE MODELS:', live)

VOICES = ['Kore','Aoede','Leda','Zephyr','Autonoe','Despina','Achernar','Erinome','Callirrhoe','Laomedeia','Sulafat','Pulcherrima']
TEXT = "Habari za leo. Ukilipa kodi ya nyumba kwa wakati, alama zako za mkopo zinapanda. Hii ni siri ya kwanza."

async def one(model, voice):
    pcm = bytearray()
    async with websockets.connect(URL, max_size=None) as ws:
        await ws.send(json.dumps({"setup": {"model": model, "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}}))
        r = json.loads(await ws.recv())
        if 'setupComplete' not in r:
            return None, json.dumps(r)[:200]
        await ws.send(json.dumps({"clientContent": {"turns": [{"role": "user", "parts": [{"text": TEXT}]}], "turnComplete": True}}))
        while True:
            msg = await ws.recv()
            if isinstance(msg, bytes): msg = msg.decode()
            r = json.loads(msg)
            sc = r.get('serverContent') or {}
            for p in (sc.get('modelTurn') or {}).get('parts', []):
                if 'inlineData' in p:
                    pcm += base64.b64decode(p['inlineData']['data'])
            if sc.get('turnComplete'):
                break
    return bytes(pcm), 'OK'

import base64, wave
out = pathlib.Path('shorts/sw-siri-tz/voiceaudition')
out.mkdir(parents=True, exist_ok=True)
async def aio():
    for i, v in enumerate(VOICES):
        try:
            data, s = await one('models/gemini-3.8-live', v)
            if data:
                w = wave.open(str(out / f'live_{v}.wav'), 'wb')
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data); w.close()
                print(v, 'OK', round(len(data)/48000, 2), 's')
            else:
                print(v, 'FAIL', s)
        except Exception as e:
            print(v, 'ERR', str(e)[:120])
asyncio.run(aio())

