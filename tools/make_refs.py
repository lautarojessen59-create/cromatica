"""Build labeled contact sheets from Kenney tilesheets so we can pick tile indices visually."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

def sheet(src, out, tw, th, gap, cols, rows, scale=4, labels=True):
    img = Image.open(src).convert("RGBA")
    cw = cols * (tw + gap) * scale
    # top label area
    lab = 18 if labels else 0
    ch = rows * (th + gap + lab) * scale
    canvas = Image.new("RGBA", (cw, ch), (30, 30, 46, 255))
    d = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 12 * max(1, scale // 3))
    except Exception:
        font = ImageFont.load_default()
    for r in range(rows):
        for c in range(cols):
            idx = r * cols + c
            x = c * (tw + gap) * scale
            y = r * (th + gap + lab) * scale
            tile = img.crop((c * (tw + gap), r * (th + gap), c * (tw + gap) + tw, r * (th + gap) + th))
            tile = tile.resize((tw * scale, th * scale), Image.NEAREST)
            # checker background
            bg = Image.new("RGBA", (tw * scale, th * scale), (60, 60, 80, 255))
            bg.alpha_composite(tile)
            canvas.paste(bg, (x, y + lab * scale))
            d.text((x + 2, y), str(idx), fill=(255, 220, 100, 255), font=font)
    canvas.save(out)
    print(out, canvas.size)

def strip(src, out, tw, th, gap, count, scale=4, cols=1, label=""):
    sheet(src, out, tw, th, gap, cols, count, scale)

if __name__ == "__main__":
    base = "packs/pixel-platformer/Tilemap/"
    sheet(base + "tilemap.png", "docs/ref_tiles.png", 18, 18, 1, 20, 9, scale=5)
    sheet(base + "tilemap-characters.png", "docs/ref_chars.png", 24, 24, 1, 9, 3, scale=7)
    sheet(base + "tilemap-backgrounds.png", "docs/ref_bg.png", 24, 24, 1, 8, 3, scale=6)
    b = "packs/1-bit-platformer-pack/Tilemap/"
    for f in os.listdir(b):
        print(f)
