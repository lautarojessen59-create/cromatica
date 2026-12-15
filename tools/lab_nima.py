import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelart import Canvas, preview, sheet
from PIL import Image
import nima as N

frames = N.all_frames()
print(len(frames), N.ORDER)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "generated")
sheet(frames, 8, 24, 24, os.path.join(OUT, "nima.png"))
preview(frames, os.path.join(OUT, "_preview_nima.png"), scale=7, cols=8)

ref = Image.open(os.path.join("assets", "kenney", "pixel-platformer", "chars.png")).convert("RGBA")
k = []
for idx in (9, 10):
    r, cc = divmod(idx, 9)
    k.append(ref.crop((cc * 25, r * 25, cc * 25 + 24, r * 25 + 24)))
preview([k[0], k[1]] + frames[:5], os.path.join(OUT, "_preview_compare.png"), scale=9, cols=7)
print("ok")
