from rembg import remove, new_session
from pathlib import Path
import numpy as np
from PIL import Image

src_dir = Path(r'<SRC_DIR>'); dst = Path(r'<SRC_DIR>/work/bg_cut')
dst.mkdir(parents=True, exist_ok=True)
files = sorted([p for p in src_dir.glob('*.jpg')] + [p for p in src_dir.glob('*.png')])
print('inputs', len(files))
sess = new_session('isnet-general-use')
for p in files:
    out = dst / (p.stem + '_cut.png')
    data = remove(Image.open(p), session=sess, alpha_matting=True,
                  alpha_matting_foreground_threshold=240,
                  alpha_matting_background_threshold=15,
                  alpha_matting_erode_size=6)
    if not isinstance(data, Image.Image):
        data = Image.open(__import__('io').BytesIO(data))
    a = np.array(data.getchannel('A'))
    out_rel = dst / (p.stem + '_cut.png')
    data.save(out_rel)
    print(p.name, '->', out_rel.name, 'alpha cover', round(float((a > 40).mean()), 3), 'bytes', out_rel.stat().st_size // 1024, 'KB')
