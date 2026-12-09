import pathlib
from PIL import Image

BASE = pathlib.Path(r"C:\\Users\\MWIJAY TECH\\Desktop\\AltrawareVoice\\video generation\\shorts\\altraware-reels\\mg-altraware-tech")
SRC = BASE / "work" / "bg_cut"
DST = BASE / "web" / "assets" / "img"
DST.mkdir(parents=True, exist_ok=True)

for name, out in [("phone_cut.png", "phone.png"), ("card_cut.png", "card.png")]:
    im = Image.open(SRC / name).convert("RGBA")
    box = im.getchannel("A").getbbox()
    pad = int(max(box[2]-box[0], box[3]-box[1]) * 0.06)
    box = (max(0, box[0]-pad), max(0, box[1]-pad), min(im.width, box[2]+pad), min(im.height, box[3]+pad))
    im.crop(box).save(DST / out)
    print(out, im.crop(box).size, flush=True)
