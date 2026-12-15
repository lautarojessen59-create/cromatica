from PIL import Image, ImageDraw
import sys

sheet = Image.open(r'assets/kenney/pixel-platformer/tiles.png').convert('RGBA')
print('sheet size', sheet.size)
TW, TH, SP = 18, 18, 1
cols = (sheet.width + SP) // (TW + SP)
print('cols', cols, 'rows', (sheet.height + SP) // (TH + SP))

idxs = [0, 4, 5, 6, 24, 25, 26, 44, 45, 46, 64, 65, 66, 110, 166, 168, 85, 88, 67, 170]
SCALE = 6
PAD = 8
cell_w = TW * SCALE + PAD
cell_h = TH * SCALE + PAD + 14
out = Image.new('RGBA', (cell_w * len(idxs), cell_h), (20, 18, 32, 255))
d = ImageDraw.Draw(out)
for i, ti in enumerate(idxs):
    cx = (ti % cols) * (TW + SP)
    cy = (ti // cols) * (TH + SP)
    tile = sheet.crop((cx, cy, cx + TW, cy + TH)).resize((TW * SCALE, TH * SCALE), Image.NEAREST)
    out.alpha_composite(tile, (i * cell_w, 14))
    d.text((i * cell_w + 4, 1), str(ti), fill=(255, 228, 129, 255))
out.save(r'docs/check_tiles.png')
print('saved docs/check_tiles.png')
