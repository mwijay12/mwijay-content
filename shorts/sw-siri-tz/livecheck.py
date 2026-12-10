import json, urllib.request, pathlib, base64
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
def img(key, model, prompt, aspect):
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}'
    body = {'contents':[{'parts':[{'text': prompt}]}], 'generationConfig':{'responseModalities':['TEXT','IMAGE'], 'imageConfig':{'aspectRatio': aspect}}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=180).read())
    except Exception as e:
        return None, str(e)[:40]
    for p in d['candidates'][0]['content']['parts']:
        if 'inlineData' in p: return p['inlineData']['data'], 'OK'
    return None, 'no-image'
prompt = 'Editorial product photograph of a young Tanzanian woman in a smart blazer holding a smartphone and smiling confidently, clean deep-green studio gradient background, soft rim light, cinematic, vertical 9:16 composition, negative space at top, shot on 85mm'
ok = None
for i, k in enumerate(keys):
    data, mt = img(k, 'gemini-3.1-flash-image', prompt, '9:16')
    print('key', i, mt)
    if data:
        pathlib.Path('shorts/sw-siri-tz/assetprobe').mkdir(parents=True, exist_ok=True)
        open('shorts/sw-siri-tz/assetprobe/probe.png','wb').write(base64.b64decode(data)); ok=i; break
print('USABLE KEY INDEX:', ok)