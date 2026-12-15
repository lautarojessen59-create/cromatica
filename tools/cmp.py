import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelart import Canvas, preview, sheet
from PIL import Image
import lab_nima as L

frames = []
for p in L.IDLE:
    frames.append(L.nima(p))
for p in L.RUN:
    frames.append(L.nima(p))
for f in frames:
    f.outline("k")
ref = Image.open("assets/kenney/pixel-platformer/chars.png").convert("RGBA")
k0 = ref.crop((9 * 25, 0, 9 * 25 + 24, 24))
k1 = ref.crop((10 * 25, 0, 10 * 25 + 24, 24))
preview([k0, k1] + frames, "assets/generated/_preview_compare.png", scale=9, cols=8)
print("ok")
