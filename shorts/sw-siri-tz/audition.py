import json, urllib.request, pathlib, base64
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
VOICES = ['Kore','Aoede','Leda','Zephyr','Autonoe','Despina','Achernar','Erinome','Callirrhoe','Vindemiatrix']
TXT = "Habari za leo. Ukilipa kodi ya nyumba kwa wakati, alama zako za mkopo zinapanda. Hii ni siri ya kwanza."
def tts(key, model, voice):
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}'
    body = {'contents':[{'parts':[{'text':TXT}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voice}}}}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=180).read())
    except Exception as e:
        return None, str(e)[:50]
    for p in d['candidates'][0]['content']['parts']:
        if 'inlineData' in p: return p['inlineData']['data'], 'OK'
    return None, 'noaudio'
out = pathlib.Path('shorts/sw-siri-tz/voiceaudition'); out.mkdir(parents=True, exist_ok=True)
for i, v in enumerate(VOICES):
    data, s = tts(keys[i % len(keys)], 'gemini-3.8-flash-tts', v)
    if data:
        (out / f'{v}.wav').write_bytes(base64.b64decode(data))
    print(v, s)
