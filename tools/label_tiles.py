from PIL import Image, ImageDraw

sheet = Image.open(r'assets/kenney/pixel-platformer/tiles.png').convert('RGBA')
TW, TH, SP = 18, 18, 1
cols = (sheet.width + SP) // (TW + SP)
rows = (sheet.height + SP) // (TH + SP)

S = 3
CW, CH = TW * S + 6, TH * S + 20
out = Image.new('RGBA', (CW * cols, CH * rows), (18, 16, 28, 255))
d = ImageDraw.Draw(out)
for ti in range(cols * rows):
    c, r = ti % cols, ti // cols
    x = c * (TW + SP)
    y = r * (TH + SP)
    tile = sheet.crop((x, y, x + TW, y + TH))
    # checker so transparent tiles are visible
    px, py = c * CW + 3, r * CH + 14
    for cy in range(TH):
        for cx in range(TW):
            if (cx // 4 + cy // 4) % 2 == 0:
                out.putpixel((px + cx * S, py + cy * S), (34, 30, 50, 255))
    tile = tile.resize((TW * S, TH * S), Image.NEAREST)
    out.alpha_composite(tile, (px, py))
    d.text((c * CW + 3, r * CH + 1), str(ti), fill=(255, 228, 129, 255))
out.save(r'docs/tiles_labeled.png')
print('saved', out.size)
