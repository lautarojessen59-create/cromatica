"""Tiny pixel-art toolkit: draw sprites in code with an explicit palette.

Everything is authored at the same resolution / palette as the Kenney
Pixel Platformer pack (24x24 characters, 16-18px tiles).
"""
from PIL import Image
import math

# ---------------------------------------------------------------- palette
# Sampled directly from assets/kenney/pixel-platformer/*.png
PAL = {
    "k": (43, 43, 63, 255),        # near-black outline
    "K": (67, 74, 95, 255),        # Kenney outline
    "d": (111, 62, 67, 255),       # deep brown
    "b": (203, 129, 94, 255),      # brown / mid skin
    "B": (126, 49, 37, 255),       # dark brown
    "s": (244, 204, 161, 255),     # skin
    "S": (203, 129, 94, 255),      # skin shade
    "h": (43, 138, 131, 255),      # teal cloth
    "H": (25, 96, 92, 255),        # teal shade
    "t": (244, 180, 27, 255),      # gold tunic
    "T": (204, 140, 16, 255),      # gold shade
    "c": (221, 68, 44, 255),       # coral scarf
    "C": (158, 42, 30, 255),       # coral shade
    "p": (66, 94, 127, 255),       # denim
    "P": (43, 60, 84, 255),        # denim shade
    "g": (254, 228, 129, 255),     # warm light
    "G": (255, 255, 255, 255),     # white
    "e": (43, 43, 63, 255),        # eye
    "w": (255, 255, 255, 255),
    "1": (46, 176, 130, 255),      # green
    "2": (54, 227, 119, 255),      # bright green
    "3": (52, 101, 71, 255),       # dark green
    "4": (44, 197, 246, 255),      # cyan
    "5": (20, 144, 195, 255),      # cyan shade
    "6": (190, 222, 241, 255),     # ice
    "7": (149, 154, 177, 255),     # grey
    "8": (220, 225, 231, 255),     # light grey
    "9": (149, 58, 69, 255),       # maroon
    "0": (252, 104, 59, 255),      # orange
    "r": (255, 154, 186, 255),     # pink
    "o": (252, 199, 130, 255),     # sand
    "n": (111, 62, 67, 255),
    "v": (126, 82, 190, 255),      # violet
    "V": (80, 48, 133, 255),       # violet shade
    "u": (176, 140, 255, 255),     # violet light
    "x": (0, 0, 0, 0),             # transparent
}


class Canvas:
    def __init__(self, w, h, fill="x"):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        self.px = self.im.load()
        if fill != "x":
            self.rect(0, 0, w, h, fill)

    # ---------------------------------------------------------------- prims
    def p(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[int(x), int(y)] = PAL.get(c, c)

    def rect(self, x, y, w, h, c):
        for j in range(int(h)):
            for i in range(int(w)):
                self.p(x + i, y + j, c)

    def hline(self, x0, x1, y, c):
        for x in range(int(x0), int(x1) + 1):
            self.p(x, y, c)

    def vline(self, x, y0, y1, c):
        for y in range(int(y0), int(y1) + 1):
            self.p(x, y, c)

    def ellipse(self, cx, cy, rx, ry, c):
        for y in range(int(cy - ry), int(cy + ry + 1)):
            for x in range(int(cx - rx), int(cx + rx + 1)):
                dx = (x - cx) / max(rx, .001)
                dy = (y - cy) / max(ry, .001)
                if dx * dx + dy * dy <= 1.02:
                    self.p(x, y, c)

    def poly(self, pts, c):
        """Scanline fill of a simple polygon."""
        ys = [pt[1] for pt in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            n = len(pts)
            for i in range(n):
                x0, y0 = pts[i]
                x1, y1 = pts[(i + 1) % n]
                if y0 == y1:
                    continue
                if min(y0, y1) <= y < max(y0, y1):
                    t = (y - y0) / (y1 - y0)
                    xs.append(x0 + t * (x1 - x0))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(int(round(xs[i])), int(round(xs[i + 1])) + 1):
                    self.p(x, y, c)

    def copy_from(self, other, ox=0, oy=0):
        for y in range(other.h):
            for x in range(other.w):
                v = other.px[x, y]
                if v[3]:
                    self.p(x + ox, y + oy, v)

    def flip_h(self):
        c = Canvas(self.w, self.h)
        c.im = self.im.transpose(Image.FLIP_LEFT_RIGHT)
        c.px = c.im.load()
        return c

    def outline(self, c="k", diag=False):
        """Add a 1px outline around every opaque blob."""
        src = self.im.copy().load()
        offs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
        if diag:
            offs += [(-1, -1), (1, -1), (-1, 1), (1, 1)]
        for y in range(self.h):
            for x in range(self.w):
                if src[x, y][3]:
                    continue
                for dx, dy in offs:
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < self.w and 0 <= ny < self.h and src[nx, ny][3]:
                        self.p(x, y, c)
                        break

    def shade_bottom(self, c, frac=0.5):
        """Darken the bottom pixels of each column that are opaque."""
        src = self.im.copy().load()
        for x in range(self.w):
            col = [y for y in range(self.h) if src[x, y][3]]
            if not col:
                continue
            cut = col[0] + (col[-1] - col[0]) * frac
            for y in col:
                if y >= cut:
                    self.p(x, y, c)

    def save(self, path):
        self.im.save(path)


def _im(f):
    if isinstance(f, Image.Image):
        return f
    return f.im


def sheet(frames, cols, fw, fh, path, pad=0):
    rows = (len(frames) + cols - 1) // cols
    out = Image.new("RGBA", (cols * (fw + pad), rows * (fh + pad)), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        cx = (i % cols) * (fw + pad)
        cy = (i // cols) * (fh + pad)
        out.alpha_composite(_im(f), (cx, cy))
    out.save(path)
    return rows


def preview(frames, path, scale=8, bg=(30, 32, 46, 255), cols=None):
    cols = cols or len(frames)
    fw, fh = _im(frames[0]).size
    rows = (len(frames) + cols - 1) // cols
    out = Image.new("RGBA", (cols * fw * scale, rows * fh * scale), bg)
    for i, f in enumerate(frames):
        big = _im(f).resize((fw * scale, fh * scale), Image.NEAREST)
        out.alpha_composite(big, ((i % cols) * fw * scale, (i // cols) * fh * scale))
    out.save(path)
