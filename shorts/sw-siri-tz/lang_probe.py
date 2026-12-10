import asyncio, json, pathlib, base64, wave, urllib.request
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
URL = f'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key={keys[0]}'
TEXT = "Habari za leo. Ukilipa kodi ya nyumba kwa wakati, alama zako za mkopo zinapanda. Hii ni siri ya kwanza."
async def one(model, voice, extra=None):
    pcm = bytearray()
    async with websockets.connect(URL, max_size=None) as ws:
        gc = {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}
        if extra: gc.update(extra)
        await ws.send(json.dumps({"setup": {"model": model, "generationConfig": gc}}))
        r = json.loads(await ws.recv())
        if 'setupComplete' not in r: return None, json.dumps(r)[:200]
        await ws.send(json.dumps({"clientContent": {"turns": [{"role": "user", "parts": [{"text": TEXT}]}], "turnComplete": True}}))
        while True:
            msg = await ws.recv()
            if isinstance(msg, bytes): msg = msg.decode()
            r = json.loads(msg)
            sc = r.get('serverContent') or {}
            for p in (sc.get('modelTurn') or {}).get('parts', []):
                if 'inlineData' in p: pcm += base64.b64decode(p['inlineData']['data'])
            if sc.get('turnComplete'): break
    return bytes(pcm), 'OK'
import websockets
out = pathlib.Path('shorts/sw-siri-tz/voiceaudition'); out.mkdir(parents=True, exist_ok=True)
async def aio():
    for model in ['models/gemini-3.8-live', 'models/gemini-2.5-flash-native-audio-latest']:
        for v in ['Achernar','Zephyr']:
            for lang in ['sw-TZ','sw-KE']:
                try:
                    data, s = await one(model, v, {"speechConfig": {"languageCode": lang}})
                except Exception as e:
                    data, s = None, str(e)[:100]
                tag = f"{model.split('/')[-1].replace('models-','')}_{v}_{lang}"
                if data:
                    w = wave.open(str(out / f"lang_{tag}.wav"), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data); w.close()
                    print(tag, 'OK', round(len(data)/48000,2), 's')
                else:
                    print(tag, 'FAIL', s)
asyncio.run(aio())

