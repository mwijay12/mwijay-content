import json, urllib.request, pathlib
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key={keys[0]}'
body = {'contents':[{'parts':[{'text':'a red apple on a table'}]}],'generationConfig':{'responseModalities':['TEXT','IMAGE']}}
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
try:
    urllib.request.urlopen(req, timeout=90).read()
except Exception as e:
    print(e.read().decode()[:900])
