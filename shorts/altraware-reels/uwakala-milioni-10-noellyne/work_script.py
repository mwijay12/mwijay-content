from pathlib import Path
p = Path('script.txt')
L = p.read_text(encoding='utf-8').splitlines()
L[5] = 'Lakini kumi milioni zote zimefungwa. Akitaka mzigo, anakwenda benki. Akibiwa, ameumia.'
L[11] = 'Kwenye dirisha moja, anatumia pesa za wateja kulipia mzigo, bila kufika benki.'
p.write_text('\n'.join(L) + '\n', encoding='utf-8')
print(L[5]); print(L[11])