"""Packs 1-bit creature frames (already upscaled to the 18px grid) into an
actor sheet used by the grey world: spider, bat, round, horned."""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "generated", "1bit18.png")
DST = os.path.join(ROOT, "assets", "generated", "1bit_actors.png")

T, GAP = 18, 1
COLS = 20
ROWS = [
    [360, 361, 362, 363],   # spider
    [260, 261, 262, 263],   # bat
    [340, 341, 342, 343],   # round critter
    [300, 301, 302, 303],   # horned critter
]


def tile(src, idx):
    c, r = idx % COLS, idx // COLS
    return src.crop((c * (T + GAP), r * (T + GAP), c * (T + GAP) + T, r * (T + GAP) + T))


def main():
    src = Image.open(SRC).convert("RGBA")
    out = Image.new("RGBA", (4 * T, len(ROWS) * T), (0, 0, 0, 0))
    for y, row in enumerate(ROWS):
        for x, idx in enumerate(row):
            out.alpha_composite(tile(src, idx), (x * T, y * T))
    out.save(DST)
    print("wrote", DST, out.size)


if __name__ == "__main__":
    main()
