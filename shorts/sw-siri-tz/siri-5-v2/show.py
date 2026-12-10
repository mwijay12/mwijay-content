import json, pathlib
d = json.loads(pathlib.Path('shorts/sw-siri-tz/siri-5-v2/script_drafts.json').read_text(encoding='utf-8'))
for i, o in enumerate(d):
    print('='*10, 'DRAFT', i, o.get('title'))
    for s in o['segments']:
        print(f"  [{s['id']}] {s['script']}")
        print(f"      SCREEN: {s['screen']}")
