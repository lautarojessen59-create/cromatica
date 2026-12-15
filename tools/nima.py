"""Nima: the player sprite. Authored at 24x24 on the Kenney Pixel Platformer palette."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelart import Canvas

W = H = 24


def nima(pose):
    """pose keys: bob legs lean arm_back arm_fwd lantern tail blink mouth"""
    c = Canvas(W, H)
    bob = pose.get("bob", 0)
    blink = pose.get("blink", False)
    mouth = pose.get("mouth", 0)
    legs = pose.get("legs", [(0, 0), (0, 0)])
    lean = pose.get("lean", 0)
    arm_back = pose.get("arm_back", 0)
    arm_fwd = pose.get("arm_fwd", 0)
    lantern = pose.get("lantern", 0)
    tail = pose.get("tail", 0)
    y = bob

    # ------------------------------------------------ scarf tail (behind)
    # it droops and waves, never a straight bar
    tailpts = [(7, 11), (6, 12), (5, 12), (4, 13), (3, 14), (3, 15)]
    for i, (tx, ty) in enumerate(tailpts):
        wave = 0 if (i + tail) % 3 else 1
        c.p(tx, ty + y + wave, "c")
        c.p(tx, ty + y + wave + 1, "C")

    # ------------------------------------------------ legs  (y 18..23)
    for i, (dx, lift) in enumerate(legs):
        hx = 9 + i * 3 + dx
        top = 18 + y
        foot = 22 - lift
        c.rect(hx, top, 3, foot - top + 1, "p")
        c.vline(hx, top, foot, "P")
        c.rect(hx, foot, 3, 1, "d")     # boot
        c.p(hx + 2, foot, "B")

    # ------------------------------------------------ torso (y 11..17)
    ty = 11 + y
    c.rect(8 + lean, ty, 8, 7, "t")
    c.rect(8 + lean, ty, 2, 7, "T")
    c.hline(8 + lean, 15 + lean, ty + 5, "B")
    c.hline(9 + lean, 14 + lean, ty + 6, "T")
    c.p(12 + lean, ty + 2, "T")
    c.p(12 + lean, ty + 3, "B")
    c.p(9 + lean, ty + 3, "T")

    # ------------------------------------------------ back arm
    c.rect(7 + lean, ty + 1 - arm_back, 2, 4, "T")
    c.p(7 + lean, ty + 3 - arm_back, "b")

    # ------------------------------------------------ scarf collar
    c.rect(7 + lean, ty - 1, 10, 2, "c")
    c.hline(7 + lean, 16 + lean, ty, "C")
    c.p(7 + lean, ty - 1, "c")

    # ------------------------------------------------ head  (y 4..10)
    hy = 4 + y
    c.rect(8 + lean, hy, 8, 7, "s")
    c.rect(15 + lean, hy + 1, 1, 6, "S")
    c.p(8 + lean, hy + 4, "S")
    c.hline(9 + lean, 14 + lean, hy + 6, "S")
    # eyes
    if blink:
        c.hline(9 + lean, 10 + lean, hy + 3, "e")
        c.hline(12 + lean, 13 + lean, hy + 3, "e")
    else:
        c.rect(9 + lean, hy + 2, 1, 2, "e")
        c.rect(12 + lean, hy + 2, 1, 2, "e")
        c.p(9 + lean, hy + 2, "G")
    # nose / mouth
    c.p(11 + lean, hy + 4, "S")
    if mouth:
        c.hline(10 + lean, 11 + lean, hy + 5, "C")
    else:
        c.p(11 + lean, hy + 5, "S")

    # ------------------------------------------------ hood (y 1..4)
    c.rect(7 + lean, hy - 2, 10, 3, "h")
    c.hline(7 + lean, 16 + lean, hy - 2, "H")
    c.rect(7 + lean, hy + 1, 1, 2, "H")
    c.rect(16 + lean, hy + 1, 1, 1, "H")
    c.rect(10 + lean, hy - 3, 4, 1, "h")
    c.hline(10 + lean, 13 + lean, hy - 4, "H")
    c.p(7 + lean, hy - 1, "h")
    # hair under the hood
    c.p(9 + lean, hy + 1, "b")
    c.p(13 + lean, hy + 1, "b")

    # ------------------------------------------------ front arm + lantern
    ax = 15 + lean
    ay = ty + 1 - arm_fwd
    c.rect(ax, ay, 2, 4, "s")
    c.p(ax, ay + 3, "S")
    hx = 17
    ly = max(13, min(18, ay + 4 + lantern))
    c.p(hx, ly - 1, "d")
    c.p(hx + 1, ly - 1, "d")
    c.rect(hx - 1, ly, 4, 1, "d")
    c.rect(hx - 1, ly + 1, 1, 3, "d")
    c.rect(hx + 2, ly + 1, 1, 3, "d")
    c.rect(hx, ly + 1, 2, 3, "g")
    c.rect(hx - 1, ly + 4, 4, 1, "d")
    c.p(hx, ly + 2, "G")
    return c


IDLE = [
    dict(bob=0, lantern=0),
    dict(bob=0, lantern=1),
    dict(bob=1, lantern=0),
    dict(bob=0, lantern=0, blink=True),
]

RUN = [
    dict(bob=0, legs=[(1, 0), (-2, 3)], arm_fwd=1, arm_back=1, tail=0, lantern=0),
    dict(bob=1, legs=[(1, 1), (-1, 2)], arm_fwd=0, arm_back=0, tail=1, lantern=1),
    dict(bob=0, legs=[(0, 2), (0, 1)], arm_fwd=-1, arm_back=-1, tail=2, lantern=0),
    dict(bob=0, legs=[(-1, 3), (1, 0)], arm_fwd=-1, arm_back=-1, tail=2, lantern=0),
    dict(bob=1, legs=[(-2, 2), (1, 1)], arm_fwd=0, arm_back=0, tail=1, lantern=1),
    dict(bob=0, legs=[(0, 1), (0, 0)], arm_fwd=1, arm_back=1, tail=0, lantern=0),
]

EXTRA = {
    "jump": dict(bob=1, legs=[(-1, 3), (2, 4)], arm_fwd=2, arm_back=2, tail=1, lantern=-1),
    "fall": dict(bob=0, legs=[(-1, 1), (2, 2)], arm_fwd=-1, arm_back=-1, tail=2, lantern=1),
    "djump": dict(bob=1, legs=[(0, 4), (2, 3)], arm_fwd=2, arm_back=2, tail=1, lantern=-1, mouth=1),
    "dash0": dict(bob=0, legs=[(-3, 2), (-1, 3)], arm_fwd=1, arm_back=3, tail=2, lantern=0, lean=1),
    "dash1": dict(bob=0, legs=[(-4, 2), (-2, 2)], arm_fwd=1, arm_back=3, tail=2, lantern=1, lean=1),
    "atk0": dict(bob=1, legs=[(0, 0), (1, 0)], arm_fwd=-2, arm_back=1, tail=0, lantern=-2),
    "atk1": dict(bob=0, legs=[(1, 0), (2, 0)], arm_fwd=1, arm_back=2, tail=0, lantern=0, lean=1),
    "atk2": dict(bob=0, legs=[(1, 0), (2, 0)], arm_fwd=1, arm_back=1, tail=1, lantern=2, lean=1),
    "hurt": dict(bob=1, legs=[(-1, 2), (2, 2)], arm_fwd=-2, arm_back=-2, tail=3, lantern=1,
                 mouth=1, blink=True),
}

ORDER = (
    ["idle%d" % i for i in range(4)]
    + ["run%d" % i for i in range(6)]
    + ["jump", "fall", "djump", "dash0", "dash1", "atk0", "atk1", "atk2", "hurt"]
    + ["dead%d" % i for i in range(4)]
)


def pose_for(name):
    if name.startswith("idle"):
        return IDLE[int(name[-1])]
    if name.startswith("run"):
        return RUN[int(name[-1])]
    if name.startswith("dead"):
        return dict(bob=0, legs=[(-1, 0), (2, 0)], arm_fwd=-1, arm_back=-1, tail=0, lantern=1,
                    blink=(int(name[-1]) > 1), mouth=(int(name[-1]) > 0))
    return EXTRA[name]


def all_frames():
    out = []
    for name in ORDER:
        f = nima(pose_for(name))
        if name.startswith("dead"):
            k = int(name[-1])
            px = f.im.load()
            for yy in range(f.h):
                for xx in range(f.w):
                    r, g, b, a = px[xx, yy]
                    if a:
                        m = max(0.35, 1.0 - k * 0.2)
                        px[xx, yy] = (int(r * m), int(g * m), int(b * m), 255)
            g2 = Canvas(W, H)
            g2.copy_from(f, 0, k)
            f = g2
        f.outline("k")
        out.append(f)
    return out


FRAME_SEQ = {n: i for i, n in enumerate(ORDER)}
