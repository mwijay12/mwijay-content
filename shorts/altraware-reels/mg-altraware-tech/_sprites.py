from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
src = Image.open(r'work/flow/cand2b.jpg').convert('RGB')
W, H = src.size
out = Path('work/sprites'); out.mkdir(parents=True, exist_ok=True)
def poly_cut(name, pts, feather=3, grow=0):
    mask = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.polygon(pts, fill=255)
    if grow: mask = mask.filter(ImageFilter.MaxFilter(grow*2+1))
    mask = mask.filter(ImageFilter.GaussianBlur(feather))
    im = src.copy(); im.putalpha(mask)
    bbox = mask.getbbox()
    crop = im.crop(bbox)
    crop.save(out / (name + '.png'))
    print(name, crop.size)
poly_cut('s_papers', [(6,468),(150,452),(255,486),(268,556),(240,650),(120,680),(20,660),(4,580)])
poly_cut('s_calc', [(196,378),(300,354),(336,470),(340,600),(300,664),(214,640),(196,520)])
poly_cut('s_pencil', [(206,578),(222,600),(210,700),(198,704),(196,640)])
poly_cut('s_book', [(74,96),(204,80),(240,168),(236,306),(210,356),(96,350),(72,248)])