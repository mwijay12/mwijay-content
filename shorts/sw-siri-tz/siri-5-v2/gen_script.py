import json, urllib.request, pathlib, time
env = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env')
keys = [l.split('=',1)[1].strip().strip('"') for l in env.read_text().splitlines() if l.startswith('GEMINI_API_KEY') and '=' in l]
PROMPT = """Wewe ni mwandishi mahiri wa video fupi za TikTok/Reels kwa hadhira ya Tanzania (Dar es Salaam, Mwanza, Arusha, Dodoma). Andika SCRIPT YA SAUTI (voice-over) kwa video ya sekunde 55-70.

KANUNI:
1. Kiswahili cha Tanzania, cha mazungumzo: tumia maneno ya kila siku kama "hela", "benki", "kodi", "mkopo", "riba", "deni", "akaunti", "malipo", "SIM banking", "M-Pesa", "Lipa Namba", "TIN", "salary", "kadi", "shilingi".
2. Tumia shilingi za Tanzania TZS kwa mifano (mfano TZS 5,000,000) - sio dola. Tumia maneno: laki, milioni.
3. Hakuna takwimu za kubuni zisizo na msingi. Tumia tu ukweli unaojulikana kuhusu mikopo na fedha. Epuka madai ya uongo.
4. Mvuto mkubwa: anza na ukweli unaoumiza, mwisho uwe na swali linalosukuma maoni (comments).
5. Jibu kwa JSON safi pekee, bila maelezo. Muundo:
{"title":"...","segments":[{"id":"hook","script":"...","screen":"maandishi mafupi ya kuonekana skrini (HERUFI KUBWA, maneno 2-6)"}],"caption_lines":["..."]}
6. segments ziwe 8: hook, fact1...fact5, twist, outro. Kila script iwe sentensi 1-2 tu (maneno 12-28). screen iwe fupi sana.
7. Maneno yote ya namba yanayotamkwa yandikwe kwa maneno (mfano "milioni tano"), sio tarakimu."""

def ask(key):
    url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key={key}'
    body = {'contents':[{'parts':[{'text':PROMPT}]}], 'generationConfig':{'temperature':1.0,'maxOutputTokens':2048}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    d = json.loads(urllib.request.urlopen(req, timeout=120).read())
    return d['candidates'][0]['content']['parts'][0]['text']

drafts = []
for i in range(3):
    for a in range(4):
        try:
            t = ask(keys[(i*3+a) % len(keys)])
            s = t[t.find('{'): t.rfind('}')+1]
            o = json.loads(s)
            drafts.append(o); print('draft', i, 'ok', len(o.get('segments',[])))
            break
        except Exception as e:
            print('retry', i, a, str(e)[:80]); time.sleep(3)
pathlib.Path('shorts/sw-siri-tz/siri-5-v2/script_drafts.json').write_text(json.dumps(drafts, ensure_ascii=False, indent=1), encoding='utf-8')
print('drafts saved', len(drafts))
