"""Generates Cromatica's hand-authored pixel art (player, NPCs, bosses, props)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelart import Canvas, sheet, preview, PAL
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "generated")
os.makedirs(OUT, exist_ok=True)

W, H = 24, 24

# ---------------------------------------------------------------- NIMA
from nima import all_frames as nima_all, ORDER as NIMA_ORDER, nima


def build_nima():
    frames = nima_all()
    sheet(frames, 8, W, H, os.path.join(OUT, 'nima.png'))
    preview(frames, os.path.join(OUT, '_preview_nima.png'), scale=6, cols=8)
    print('NIMA_FRAMES =', NIMA_ORDER)
# ---------------------------------------------------------------- NPCs
def npc_tilo(bob=0, blink=False):
    """Tilo: old mole lamplighter. 24x24."""
    c = Canvas(W, H)
    y = 4 + bob
    # body - round, grey-brown
    c.ellipse(12, y + 10, 6, 7, "7")
    c.ellipse(12, y + 10, 5, 6, "8")
    # belly
    c.ellipse(12, y + 12, 3, 4, "o")
    # head
    c.ellipse(12, y + 3, 4, 3, "7")
    c.ellipse(12, y + 3, 3, 2, "8")
    # snout
    c.ellipse(12, y + 5, 2, 2, "o")
    c.p(12, y + 5, "B")
    # eyes
    if blink:
        c.hline(10, 11, y + 2, "e")
        c.hline(13, 14, y + 2, "e")
    else:
        c.p(10, y + 2, "e")
        c.p(13, y + 2, "e")
    # mole claws
    c.rect(6, y + 12, 2, 3, "8")
    c.rect(16, y + 12, 2, 3, "8")
    # feet
    c.rect(9, y + 16, 2, 2, "7")
    c.rect(13, y + 16, 2, 2, "7")
    # tiny lantern on a stick
    c.rect(18, y + 4, 1, 8, "d")
    c.rect(17, y + 2, 3, 2, "g")
    c.p(18, y + 2, "d")
    return c


def npc_ocre(bob=0, blink=False):
    """Maese Ocre: blind painter, tall, beige coat, cane."""
    c = Canvas(W, H)
    y = 1 + bob
    # coat
    c.rect(7, y + 11, 10, 10, "o")
    c.rect(7, y + 11, 2, 10, "b")
    c.rect(14, y + 11, 3, 10, "b")
    c.rect(11, y + 12, 1, 8, "b")
    # head
    c.rect(8, y + 4, 8, 8, "s")
    c.rect(14, y + 5, 1, 7, "S")
    # white blind eyes
    c.rect(9, y + 6, 2, 2, "8")
    c.rect(13, y + 6, 2, 2, "8")
    c.rect(9, y + 6, 2, 1, "7")
    c.rect(13, y + 6, 2, 1, "7")
    # beard
    c.rect(8, y + 10, 8, 3, "8")
    c.rect(9, y + 12, 6, 2, "7")
    # beret
    c.rect(7, y + 1, 10, 3, "v")
    c.rect(7, y + 3, 10, 1, "V")
    c.p(16, y + 2, "v")
    # cane
    c.rect(19, y + 10, 1, 12, "d")
    # arm
    c.rect(16, y + 12, 3, 2, "o")
    return c


def npc_custodia(bob=0):
    """Custodia: mute automaton, stone + one lit eye."""
    c = Canvas(W, H)
    y = 2 + bob
    c.rect(7, y + 7, 10, 11, "7")
    c.rect(7, y + 7, 10, 2, "8")
    c.rect(7, y + 16, 10, 2, "K")
    # head
    c.rect(8, y, 8, 7, "8")
    c.rect(8, y, 8, 1, "7")
    # eye
    c.rect(10, y + 3, 4, 2, "k")
    c.rect(11, y + 3, 2, 2, "g")
    # seam
    c.vline(12, y + 7, y + 16, "7")
    c.p(12, y + 11, "g")
    # arms
    c.rect(5, y + 8, 2, 7, "7")
    c.rect(17, y + 8, 2, 7, "7")
    return c


def npc_iris(glow=False):
    """Iris: the sister. Soft, glowing, taller than Nima."""
    c = Canvas(W, H)
    y = 1
    body = "6" if glow else "h"
    body2 = "w" if glow else "H"
    # long coat
    c.poly([(7, y + 12), (16, y + 12), (18, y + 23), (5, y + 23)], body)
    c.poly([(7, y + 12), (9, y + 12), (8, y + 23), (5, y + 23)], body2)
    # head
    c.rect(8, y + 4, 8, 8, "s")
    c.rect(14, y + 5, 1, 7, "S")
    c.rect(9, y + 7, 1, 2, "e")
    c.rect(12, y + 7, 1, 2, "e")
    # hair
    c.rect(7, y + 2, 10, 4, "d")
    c.rect(7, y + 2, 10, 1, "B")
    c.rect(6, y + 5, 2, 9, "d")
    c.rect(17, y + 5, 2, 9, "d")
    # scarf
    c.rect(7, y + 11, 10, 2, "c")
    # held shard
    c.rect(17, y + 14, 2, 3, "u")
    c.p(18, y + 14, "w")
    return c


def build_npcs():
    frames, names = [], []
    for i in range(2):
        f = npc_tilo(bob=i, blink=(i == 1)); f.outline("k"); frames.append(f); names.append("tilo%d" % i)
    for i in range(2):
        f = npc_ocre(bob=i); f.outline("k"); frames.append(f); names.append("ocre%d" % i)
    for i in range(2):
        f = npc_custodia(bob=i); f.outline("k"); frames.append(f); names.append("custodia%d" % i)
    for i in range(2):
        f = npc_iris(glow=False); f.outline("k"); frames.append(f); names.append("iris%d" % i)
    sheet(frames, 4, W, H, os.path.join(OUT, "npcs.png"))
    preview(frames, os.path.join(OUT, "_preview_npcs.png"), scale=6, cols=4)
    print("NPC_FRAMES =", names)


# ---------------------------------------------------------------- BOSSES
def boss_raiz(t):
    """Guardian Raiz: 48x48 walking tree stump. t 0..2 animation index."""
    c = Canvas(48, 48)
    sway = [0, 1, 0][t]
    # root legs
    c.rect(10, 36, 9, 12, "d")
    c.rect(29, 36, 9, 12, "d")
    c.rect(7, 44, 14, 4, "B")
    c.rect(28, 44, 14, 4, "B")
    c.p(24, 40, "B")
    # trunk
    c.poly([(13, 14), (35, 14), (34, 40), (14, 40)], "b")
    c.poly([(13, 14), (18, 14), (17, 40), (14, 40)], "B")
    c.rect(30, 16, 4, 22, "S")
    # bark lines
    c.vline(20, 18, 38, "d")
    c.vline(28, 20, 36, "d")
    c.p(35, 24, "d")
    # hollow face
    c.rect(19, 20, 12, 8, "k")
    c.rect(20, 21, 10, 6, "d")
    # eyes: embers
    c.rect(21, 22, 3, 3, "g")
    c.rect(27, 22, 3, 3, "g")
    c.rect(22, 23, 1, 1, "k")
    c.rect(28, 23, 1, 1, "k")
    # mouth crack
    c.rect(23, 30, 6, 2, "k")
    c.p(22, 29, "1")
    c.p(28, 31, "3")
    # canopy: sits on the shoulders, does not hide the face
    for dx, dy, rx, ry, col in [(-11, 4, 10, 8, "3"), (10, 4, 10, 8, "3"),
                                (0, 0, 16, 9, "1"), (-2, -4, 13, 8, "2"),
                                (6, -2, 9, 7, "2")]:
        c.ellipse(24 + dx + sway, 11 + dy, rx, ry, col)
    c.ellipse(24 + sway, 6, 9, 5, "1")
    # arms of vine
    c.rect(6, 26, 8, 3, "3")
    c.rect(2, 23, 5, 4, "3")
    c.rect(34, 26, 8, 3, "3")
    c.rect(41, 23, 5, 4, "3")
    c.rect(2, 20, 3, 4, "1")
    c.rect(43, 20, 3, 4, "1")
    return c


def boss_wasp(t):
    """Avispa Reina: 48x44 winged queen wasp."""
    c = Canvas(48, 44)
    flap = [-3, 0, 2, 0][t]
    c.ellipse(24, 26, 13, 10, "t")
    c.ellipse(24, 28, 11, 8, "T")
    # stripes
    for i, yy in enumerate([22, 27, 32]):
        c.rect(12 + i, yy, 24 - i * 2, 2, "k")
    # wings
    for side in (-1, 1):
        c.ellipse(24 + side * 16, 16 + flap, 11, 6, "6")
        c.ellipse(24 + side * 16, 16 + flap, 9, 4, "d")
    # head
    c.ellipse(24, 12, 8, 7, "K")
    c.ellipse(24, 12, 6, 5, "k")
    c.rect(20, 9, 3, 4, "r")
    c.rect(25, 9, 3, 4, "r")
    # antennae
    c.vline(20, 2, 6, "K")
    c.vline(28, 2, 6, "K")
    c.p(19, 1, "t"); c.p(29, 1, "t")
    # stinger
    c.poly([(24, 36), (28, 36), (26, 43)], "8")
    c.p(25, 41, "7")
    # legs
    for i in range(3):
        c.vline(14 + i * 3, 32, 36, "K")
        c.vline(34 - i * 3, 32, 36, "K")
    return c


def boss_ceniza(t):
    """Custodio de Ceniza: 48x48 furnace golem."""
    c = Canvas(48, 48)
    y = 0
    # legs
    c.rect(12, 36, 9, 10, "K")
    c.rect(27, 36, 9, 10, "K")
    c.rect(10, 44, 12, 4, "7")
    c.rect(26, 44, 12, 4, "7")
    # body block
    c.rect(10, 14, 28, 24, "K")
    c.rect(13, 17, 22, 18, "7")
    c.rect(13, 17, 22, 2, "8")
    # furnace core
    c.rect(19, 22, 10, 10, "k")
    glow = ["0", "t", "g"][t % 3]
    c.rect(21, 24, 6, 6, glow)
    c.rect(22, 25, 4, 4, "g")
    # head / chimney
    c.rect(16, 4, 16, 10, "K")
    c.rect(18, 6, 12, 6, "7")
    c.rect(20, 8, 3, 3, "0")
    c.rect(26, 8, 3, 3, "0")
    c.rect(22, 12, 6, 2, "8")
    # smoke
    c.ellipse(24, 1, 3, 2, "7")
    # arms (heavy gauntlets)
    c.rect(2, 20, 8, 12, "K")
    c.rect(4, 22, 5, 8, "7")
    c.rect(38, 20, 8, 12, "K")
    c.rect(39, 22, 5, 8, "7")
    # rivets
    for i in range(3):
        c.p(15 + i * 8, 18, "8")
    return c


def boss_vacio(t):
    """El Vacio: 56x56 void mass with one eye."""
    c = Canvas(56, 56)
    wob = [0, 1, 2, 1][t % 4]
    c.ellipse(28, 30, 20 + wob, 19 + wob, "k")
    c.ellipse(28, 30, 17 + wob, 16 + wob, "P")
    c.ellipse(28, 31, 14, 13, "v")
    c.ellipse(28, 32, 11, 10, "V")
    # eye
    c.ellipse(28, 26, 8, 7, "8")
    c.ellipse(28, 26, 5, 5, "G")
    c.ellipse(28 + wob, 26, 3, 3, "k")
    c.p(27 + wob, 25, "w")
    # tendrils
    for i, ang in enumerate([200, 230, 260, 280, 310, 340]):
        a = math.radians(ang)
        for s in range(10, 26, 3):
            c.rect(28 + math.cos(a) * s, 30 + abs(math.sin(a)) * s * .9, 2, 2, "V")
    # cracks
    c.rect(16, 38, 3, 2, "u")
    c.rect(36, 20, 2, 3, "u")
    return c


def boss_silencio(t):
    """El Silencio: static-shaped figure wearing Nima's silhouette."""
    c = Canvas(48, 56)
    jit = [0, 1, 0, -1][t % 4]
    # long body of static
    c.poly([(14, 22), (34, 22), (38, 56), (10, 56)], "k")
    c.poly([(16, 22), (32, 22), (35, 55), (13, 55)], "P")
    # static noise
    import random
    random.seed(t * 7 + 3)
    for _ in range(90):
        x = random.randint(13, 35)
        y = random.randint(22, 54)
        c.p(x, y, random.choice(["7", "8", "K", "V"]))
    # head
    c.rect(15 + jit, 6, 18, 16, "k")
    c.rect(17 + jit, 8, 14, 12, "K")
    c.rect(19 + jit, 11, 4, 4, "G")
    c.rect(27 + jit, 11, 4, 4, "G")
    c.rect(20 + jit, 12, 2, 2, "k")
    c.rect(28 + jit, 12, 2, 2, "k")
    # hood
    c.poly([(13, 8), (24, 0), (35, 8), (33, 10), (24, 3), (15, 10)], "K")
    # torn scarf
    c.rect(14, 20, 20, 3, "V")
    c.rect(8 + jit, 21, 7, 2, "V")
    c.rect(33, 21, 7, 2, "V")
    return c


def build_bosses():
    sets = [
        ("boss_raiz", boss_raiz, 48, 48, 3),
        ("boss_wasp", boss_wasp, 48, 44, 4),
        ("boss_ceniza", boss_ceniza, 48, 48, 3),
        ("boss_vacio", boss_vacio, 56, 56, 4),
        ("boss_silencio", boss_silencio, 48, 56, 4),
    ]
    for name, fn, w, h, n in sets:
        frames = []
        for i in range(n):
            f = fn(i)
            f.outline("k")
            frames.append(f)
        sheet(frames, n, w, h, os.path.join(OUT, name + ".png"))
        preview(frames, os.path.join(OUT, "_preview_" + name + ".png"), scale=4, cols=n)
    print("bosses ok")


# ---------------------------------------------------------------- PROPS
def prop_lantern(on=True):
    c = Canvas(16, 24)
    # post
    c.rect(7, 8, 2, 15, "K")
    c.rect(6, 21, 4, 3, "K")
    # arm
    c.rect(8, 6, 4, 1, "K")
    c.rect(6, 7, 2, 1, "K")
    # lantern
    c.rect(8, 8, 7, 8, "K")
    if on:
        c.rect(10, 10, 3, 4, "g")
        c.rect(11, 11, 1, 2, "G")
    else:
        c.rect(10, 10, 3, 4, "K")
        c.rect(11, 10, 1, 1, "7")
    c.rect(8, 15, 7, 1, "K")
    c.rect(10, 4, 3, 2, "K")
    return c


def prop_shard(t=0):
    c = Canvas(16, 16)
    w = [0, 1, 0, -1][t % 4]
    pts = [(8, 1), (13 + w, 6), (10 + w, 14), (6 - w, 14), (3 + w, 6)]
    c.poly(pts, "u")
    c.poly([(8, 1), (11 + w, 6), (10 + w, 14), (8, 14)], "G")
    c.poly([(8, 1), (5 + w, 6), (6 - w, 14), (8, 14)], "v")
    return c


def prop_scroll():
    c = Canvas(16, 16)
    c.rect(2, 4, 12, 8, "o")
    c.rect(2, 4, 12, 2, "b")
    c.rect(2, 10, 12, 2, "b")
    c.rect(4, 7, 8, 1, "d")
    c.rect(4, 8, 5, 1, "d")
    return c


def prop_heart(full=True):
    c = Canvas(16, 16)
    col = "c" if full else "K"
    for y, row in enumerate([".##..##.", "########", "########", ".######.", "..####..", "...##..."]):
        for x, ch in enumerate(row):
            if ch == "#":
                c.p(x + 4, y + 5, col)
    return c


def prop_door(open_=False):
    c = Canvas(24, 32)
    c.rect(1, 1, 22, 30, "K")
    c.rect(3, 3, 18, 28, "d" if not open_ else "g")
    if not open_:
        c.rect(3, 3, 3, 28, "B")
        c.rect(3, 12, 18, 2, "B")
        c.p(17, 9, "t")
        c.p(17, 17, "t")
        c.rect(10, 0, 4, 3, "d")
    else:
        c.rect(6, 6, 12, 22, "G")
    return c


def prop_coin(t=0):
    c = Canvas(10, 10)
    w = [4, 3, 2, 3][t % 4]
    c.ellipse(5, 5, w // 2 + 1, 4, "t")
    c.ellipse(5, 5, max(1, w // 2), 3, "g")
    return c


def build_props():
    frames = []
    frames += [prop_lantern(False), prop_lantern(True)]
    frames += [prop_shard(i) for i in range(4)]
    frames += [prop_scroll(), prop_heart(True), prop_heart(False)]
    frames += [prop_door(False), prop_door(True)]
    frames += [prop_coin(i) for i in range(4)]
    # pad all to 32x32
    padded = []
    for f in frames:
        c = Canvas(32, 32)
        c.copy_from(f, (32 - f.w) // 2, 32 - f.h)
        padded.append(c)
    sheet(padded, 8, 32, 32, os.path.join(OUT, "props.png"))
    preview(padded, os.path.join(OUT, "_preview_props.png"), scale=5, cols=8)
    print("PROPS =", len(padded))


# ---------------------------------------------------------------- CRYSTAL ENEMY + SPORE
def enemy_cristal(t=0):
    c = Canvas(20, 24)
    sh = [0, 1, 0, -1][t % 4]
    c.poly([(10, 1), (16, 8), (14, 22), (6, 22), (4, 8)], "v")
    c.poly([(10, 1), (13, 8), (12, 22), (10, 22)], "u")
    c.poly([(4, 8), (8, 6), (10, 1)], "V")
    c.rect(8, 10, 4, 4, "k")
    c.rect(9, 11, 2, 2, "G")
    c.rect(5, 15, 3, 3, "V")
    c.rect(12, 15, 3, 3, "V")
    return c


def enemy_eco():
    """Silhouette based on Nima, all dark with glowing eyes."""
    base = nima(dict(bob=0, legs=[(0, 0), (0, 0)], lantern=0))
    c = Canvas(W, H)
    px = base.im.load()
    for y in range(H):
        for x in range(W):
            if px[x, y][3]:
                c.p(x, y, "V")
    c.outline("k")
    c.rect(9, 8, 1, 2, "u")
    c.rect(12, 8, 1, 2, "u")
    return c


def build_extra():
    f1 = [enemy_cristal(i) for i in range(4)]
    for f in f1:
        f.outline("k")
    e = enemy_eco()
    frames = []
    for f in f1:
        c = Canvas(24, 24)
        c.copy_from(f, 2, 0)
        frames.append(c)
    frames.append(e)
    frames.append(e)
    sheet(frames, 6, 24, 24, os.path.join(OUT, "enemies_extra.png"))
    preview(frames, os.path.join(OUT, "_preview_extra.png"), scale=6, cols=6)
    print("extra ok")


# ---------------------------------------------------------------- LOGO
def build_logo():
    """Wordmark: CROMATICA with a prism + light beam."""
    from PIL import ImageDraw, ImageFont
    Wd, Hd = 300, 96
    c = Canvas(Wd, Hd)
    # prism
    c.poly([(24, 74), (48, 22), (72, 74)], "6")
    c.poly([(24, 74), (48, 22), (52, 74)], "8")
    c.poly([(48, 22), (72, 74), (52, 74)], "7")
    # beam
    for i, col in enumerate(["c", "t", "2", "4", "u"]):
        y = 30 + i * 8
        for x in range(74, 120):
            c.p(x, y + (x - 74) // 12, col)
            c.p(x, y + 1 + (x - 74) // 12, col)
    # text
    im = c.im
    d = ImageDraw.Draw(im)
    try:
        f = ImageFont.truetype("assets/fonts/KenneyMiniSquare.ttf", 34)
    except Exception:
        f = ImageFont.load_default()
    d.text((10, 62), "CROMATICA", font=f, fill=(255, 255, 255))
    c.save(os.path.join(OUT, "logo.png"))
    # icons
    for s in (192, 512):
        icon = Image.new("RGBA", (s, s), (26, 24, 46, 255))
        big = c.im.resize((s, int(s * Hd / Wd)), Image.NEAREST)
        icon.alpha_composite(big, (0, (s - big.height) // 2))
        icon.convert("RGB").save(os.path.join(os.path.dirname(OUT), "..", "assets", "icons", "icon-%d.png" % s))
    print("logo ok")


if __name__ == "__main__":
    os.makedirs(os.path.join(os.path.dirname(OUT), "icons"), exist_ok=True)
    build_nima()
    build_npcs()
    build_bosses()
    build_props()
    build_extra()
    build_logo()
