"""Converts the 1-Bit pack (16px tiles, 1px spacing) to an 18px grid so the whole
game can share TILE=18 and the grey world stays seamless.
Also generates the patterned tile variants we need that the packs don't ship.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "kenney", "1bit", "tiles.png")
DST = os.path.join(ROOT, "assets", "generated", "1bit18.png")

COLS, ROWS = 20, 20
SRC_T, GAP, DST_T = 16, 1, 18


def main():
    src = Image.open(SRC).convert("RGBA")
    out = Image.new("RGBA", (COLS * (DST_T + 1), ROWS * (DST_T + 1)), (0, 0, 0, 0))
    for r in range(ROWS):
        for c in range(COLS):
            t = src.crop((c * (SRC_T + GAP), r * (SRC_T + GAP),
                          c * (SRC_T + GAP) + SRC_T, r * (SRC_T + GAP) + SRC_T))
            t = t.resize((DST_T, DST_T), Image.NEAREST)
            out.alpha_composite(t, (c * (DST_T + 1), r * (DST_T + 1)))
    out.save(DST)
    print("wrote", DST, out.size)


if __name__ == "__main__":
    main()
