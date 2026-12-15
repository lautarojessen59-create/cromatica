from PIL import Image, ImageDraw
sheet = Image.open(r'assets/kenney/pixel-platformer/tiles.png').convert('RGBA')
TW = TH = 18; SP = 1
cols = (sheet.width + SP) // (TW + SP)
idxs = [0,1,4,5,6,24,26,47,84,110,120,122,127,133,140,168,170,171,172]
S = 8
CW, CH = TW*S+6, TH*S+22
out = Image.new('RGBA', (CW*len(idxs), CH), (24,22,36,255))
d = ImageDraw.Draw(out)
for i, ti in enumerate(idxs):
    c, r = ti % cols, ti // cols
    x, y = c*(TW+SP), r*(TH+SP)
    t = sheet.crop((x, y, x+TW, y+TH)).resize((TW*S, TH*S), Image.NEAREST)
    out.alpha_composite(t, (i*CW+3, 18))
    d.text((i*CW+3, 3), f'{ti}', fill=(255,228,129,255))
out.save(r'docs/tile_zoom.png')
print(out.size)
