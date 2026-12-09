import sys, pathlib
from PIL import Image
from rembg import new_session, remove

BASE = pathlib.Path(r"C:\\Users\\MWIJAY TECH\\Desktop\\AltrawareVoice\\video generation\\shorts\\altraware-reels\\mg-altraware-tech")
SRC = BASE / "work" / "flow"
OUT = BASE / "work" / "bg_cut"
OUT.mkdir(parents=True, exist_ok=True)

session = new_session("isnet-general-use")

jobs = [("plate_55887.jpg", "phone_cut.png", 1200), ("obj_card.jpg", "card_cut.png", 1200)]

for src, dst, width in jobs:
    im = Image.open(SRC / src).convert("RGB")
    h = int(im.height * width / im.width)
    im = im.resize((width, h), Image.LANCZOS)
    cut = remove(im, session=session, alpha_matting=True,
                 alpha_matting_foreground_threshold=240,
                 alpha_matting_background_threshold=12,
                 alpha_matting_erode_size=6)
    cut.save(OUT / dst)
    bbox = cut.getchannel("A").getbbox()
    print(dst, cut.size, "bbox", bbox, flush=True)
