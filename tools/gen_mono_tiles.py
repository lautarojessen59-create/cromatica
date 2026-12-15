"""Generate a 1-bit terrain tileset (8 tiles of 18px) matching the mono world.

The Kenney 1-Bit Platformer Pack ships 16px outline tiles (UI + edges); our grid
is 18px, so the terrain for "El Mundo sin Color" is drawn here in the same
language: one-pixel white lines, transparent body, sparse speckles.
"""
from PIL import Image

T = 18
TILES = 8
img = Image.new('RGBA', (T * TILES, T), (0, 0, 0, 0))
px = img.load()

W = (255, 255, 255, 255)


def on(x, y, x0=0):
    if 0 <= x < T and 0 <= y < T:
        px[x0 + x, y] = W


def hline(y, x0, x1, ox):
    for x in range(x0, x1 + 1):
        on(x, y, ox)


def dashes(y, ox, pattern=(5, 3, 5, 3)):
    x = 0
    i = 0
    while x < T:
        n = pattern[i % len(pattern)]
        for k in range(n):
            on(x + k, y, ox)
        x += n + 1
        i += 1


def dots(pairs, ox):
    for x, y in pairs:
        on(x, y, ox)


# 0 - ground top: double white lip, dashed shadow, speckled body
ox = 0
hline(0, 0, T - 1, ox)
hline(1, 0, T - 1, ox)
dashes(4, ox)
dots([(3, 8), (11, 9), (16, 12), (6, 14), (13, 16)], ox)

# 1 - fill A
ox = T
dots([(2, 3), (9, 6), (14, 10), (5, 13), (11, 16), (16, 2)], ox)

# 2 - fill B
ox = T * 2
dots([(4, 2), (12, 4), (7, 9), (16, 12), (3, 15), (9, 17)], ox)

# 3 - one-way platform: two white lines with a hanging dashed edge
ox = T * 3
hline(0, 0, T - 1, ox)
hline(1, 0, T - 1, ox)
dashes(4, ox, (4, 2, 4, 2))
for x in (0, T - 1):
    on(x, 2, ox)
    on(x, 3, ox)

# 4 - grass tuft decoration
ox = T * 4
blades = [(2, 5), (3, 4), (5, 6), (7, 3), (8, 2), (9, 3), (11, 5), (13, 4), (14, 6)]
for x, h in blades:
    for y in range(T - 1, T - 1 - h, -1):
        on(x, y, ox)

# 5 - little tree decoration
ox = T * 5
for y in range(9, T):
    on(8, y, ox)
    on(9, y, ox)
for y, (a, b) in [(3, (4, 13)), (4, (3, 14)), (5, (3, 14)), (6, (2, 15)), (7, (4, 13)), (8, (6, 11))]:
    hline(y, a, b, ox)
hline(2, 6, 11, ox)

# 6 - solid block top (with side walls, for the small floating blocks)
ox = T * 6
hline(0, 0, T - 1, ox)
hline(1, 0, T - 1, ox)
dashes(4, ox)
dots([(4, 8), (12, 10), (8, 14)], ox)
for y in range(0, T):
    on(0, y, ox)
    on(T - 1, y, ox)

# 7 - water surface for the mono oasis
ox = T * 7
wave = [0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, -1]
for x, dy in enumerate(wave):
    on(x, 2 + dy, ox)
dashes(6, ox, (2, 2, 2, 2))
dashes(10, ox, (3, 2, 3, 2))
dots([(4, 14), (11, 15), (16, 13)], ox)

img.save(r'assets/generated/mono18.png')
print('wrote assets/generated/mono18.png', img.size)
