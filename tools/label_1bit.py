from PIL import Image, ImageDraw
sheet = Image.open(r'assets/generated/1bit18.png').convert('RGBA')
TW = TH = 18; SP = 1
cols = (sheet.width + SP) // (TW + SP)
rows = (sheet.height + SP) // (TH + SP)
print('1bit cols', cols, 'rows', rows, 'size', sheet.size)
S = 3
CW, CH = TW * S + 6, TH * S + 18
out = Image.new('RGBA', (CW * cols, CH * rows), (60, 60, 70, 255))
d = ImageDraw.Draw(out)
for ti in range(cols * rows):
    c, r = ti % cols, ti // cols
    x, y = c * (TW + SP), r * (TH + SP)
    t = sheet.crop((x, y, x + TW, y + TH)).resize((TW * S, TH * S), Image.NEAREST)
    out.alpha_composite(t, (c * CW + 3, r * CH + 15))
    d.text((c * CW + 3, r * CH + 2), str(ti), fill=(255, 228, 129, 255))
out.save(r'docs/1bit_labeled.png')
print('saved', out.size)
