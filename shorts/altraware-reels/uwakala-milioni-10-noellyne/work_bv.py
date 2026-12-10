from pathlib import Path
p = Path('build_voice.py'); s = p.read_text(encoding='utf-8')
s = s.replace('''SEGS = ["L01","L02","L03","L04","L05","L06","L07","L08","L09","L10","L11","L12",
        ("SILENT", 3.90), "L14","L15","L16"]''', 'SEGS = [f"L{i:02d}" for i in range(1, 17)]')
s = s.replace('GAPS = [2.2,2.2,2.4,2.1,2.3,2.1,2.3,2.4,2.3,2.3,2.2,1.2,2.1,2.6,2.2]',
              'GAPS = [2.3,2.3,2.4,2.2,2.3,2.2,2.4,2.4,2.3,2.3,2.3,2.4,2.2,2.6,2.2]')
p.write_text(s, encoding='utf-8')
print('ok')