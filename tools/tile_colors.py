from PIL import Image
sheet = Image.open(r'assets/kenney/pixel-platformer/tiles.png').convert('RGBA')
TW = TH = 18; SP = 1
cols = (sheet.width + SP) // (TW + SP)
rows = (sheet.height + SP) // (TH + SP)
print('cols', cols, 'rows', rows)

def tile(i):
    c, r = i % cols, i // cols
    x, y = c * (TW + SP), r * (TH + SP)
    return sheet.crop((x, y, x + TW, y + TH))

for i in range(cols * rows):
    t = tile(i)
    px = list(t.getdata())
    op = [p for p in px if p[3] > 200]
    if not op:
        print(f'{i:3d} EMPTY')
        continue
    ar = sum(p[0] for p in op) / len(op)
    ag = sum(p[1] for p in op) / len(op)
    ab = sum(p[2] for p in op) / len(op)
    cov = len(op) / len(px)
    print(f'{i:3d} rgb=({ar:3.0f},{ag:3.0f},{ab:3.0f}) cover={cov:.2f}')
