import json, urllib.request, pathlib, time
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
prompt = 'Andika sentensi MOJA tu, kwa Kiswahili cha Tanzania, kuhusu riba ya mkopo. Hakuna maelezo.'
for attempt in range(5):
    key = keys[attempt % len(keys)]
    url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key={key}'
    body = {'contents':[{'parts':[{'text':prompt}]}]}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=90).read())
        parts = d['candidates'][0]['content'].get('parts')
        print('ATTEMPT', attempt, 'OK', json.dumps(d)[:400] if not parts else parts[0].get('text','')[:200])
        break
    except Exception as e:
        print('attempt', attempt, (str(e)[:60]))
        time.sleep(4)
