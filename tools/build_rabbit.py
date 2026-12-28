#!/usr/bin/env python3
"""Soft meadow rabbit, 32x32 cells. Needs Pillow.
assets/rabbit_<name>.png, one per helper: rows down, up, right, left; columns 0-3 walk, 4 blink, 5 ear twitch,
6-9 water, 10-13 plant, 14-15 pull,
16-23 idle bounce, 24-31 the same bounce with closed eyes.
assets/nap.png: sleeping, see nap().
assets/ball.png: rolling, see ball().
Also writes walk.gif, idle.gif and preview.png."""
import math
from pathlib import Path
from PIL import Image, ImageDraw
OUT = Path(__file__).resolve().parent.parent / "assets"
DOCS = OUT.parent / "docs"      # pictures for people, not used by the game
N = 32
PAL = dict(o="#5c4f91", c="#f6f3cb", s="#dcd3df", p="#eab4b0", b="#f3d3c4", P="#d98a9b", e="#5c4f91",
           t="#8fc4b0", d="#669a92", y="#f2dc74", w="#ffffff",
           g="#bfd36f", G="#a9c463", l="#b7dc9c", L="#8fbf92", D="#5f8a7c", m="#a67ab2", M="#815496", n="#f0d5cd", u="#a9bdea", U="#7d8fcb")

EARS = ".cc......cc. cppc....cppc cppc....cppc cppc....cppc"
TWITCH = ".cc........cc cppc.....cppcc cppc.....cppc cppc....cppc"
FACE = "ccccsssscccc ccccsssscccc cccccccccccc cceccccccecc cbbccPPccbbc"
FACE_SHUT = FACE.replace("ccecccccce", "cccccccccc")
BACK = "ccccsssscccc cccccccccccc cccccccccccc cccccccccccc sccccccccccs"
BODY = ".dttttttttd. sccdttttdccs sccccyyccccs .cccccccccc."
BODY_BACK = ".dttttttttd. scdttttttdcs sccccccccccs .cccccccccc."
PAW = "cc cs"
CAN_FRONT = "..ww.. .uuuu. uuuuuu uuuuuu .UUUU."
CAN_POUR = ".uuuu. uuuuuu uuuuuu .wuwu. .uwuw."
CAN = "..ww.... .w..w..u uuuuu.uu uwuuuuu. uuuuu... UUUUU..."
CAN_TILT = "..uu.... .wuuuu.. w.uuuuu. .wUuuuuu ...UU.uu ......uu"
STAND, STEP = ".cccs..sccc.", "......scccc."
S_EARS = "..cc..... .cppcss.. .cppcsss. .cppcsss."
S_TWITCH = "......... cccc.ss.. cpppcsss. .cppcsss."
S_FACE = ".ccccccc. cccccccc. ccccccccc ccccccecc sccccbbcP"
S_BODY = ".dtttttt. .sdttttt. .scccccc. .sccccc.."
S_LEGS = [".sccccc..", "ccc..sss.", "...ccc...", "sss..ccc."]

# idle bounce: ears trail behind the head. Each pose is (rows, x offset, rows above the usual ear top)
POSES = {
    "normal": (EARS, 0, 0), "twitch": (TWITCH, 0, 0),
    "out": ("ccc........ccc cppc......cppc cppcc....ccppc .cppc....cppc.", -1, 0),
    "tall": (".cc......cc. cppc....cppc cppc....cppc cppc....cppc cppc....cppc", 0, 1),
    "in_tall": ("..cc....cc.. .cppc..cppc. cppc....cppc cppc....cppc cppc....cppc", 0, 1),
    "in": ("..cc....cc.. cppc....cppc cppc....cppc cppc....cppc", 0, 0),
}
S_POSES = {
    "normal": (S_EARS, 0, 0), "twitch": (S_TWITCH, 0, 0),
    "out": ("ccc....... cppc.ss... cppccsss.. .cppccsss.", -1, 0),
    "tall": ("..cc..... .cppcss.. .cppcsss. .cppcsss. .cppcsss.", 0, 1),
    "in_tall": ("...cc.... ..cppcss. .cppcsss. .cppcsss. .cppcsss.", 0, 1),
    "in": ("...cc.... ..cppcss. .cppcsss. .cppcsss.", 0, 0),
}
NARROW = "..dttttttttd.. ..scdttttdcs.. ..scccyycccs.. ..cccccccccc.. ...ccs..scc..."
ROUND = "..dttttttttd.. .sccdttttdccs. .sccccyyccccs. ..cccs..sccc.."
WIDE = "..dttttttttd.. sccddttttddccs scccccyycccccs .ccccs..scccc."
S_NARROW = ".dtttttt.. ..dttttt.. ..sccccc.. ..sccccc.. ...cccc..."
S_ROUND = ".dtttttt.. .sdttttt.. .scccccc.. ..scccc..."
S_WIDE = ".dtttttt.. sdtttttt.. scccccccc. .scccccc.."
# ear pose, body, head dip
BOUNCE = [("out", "narrow", 0), ("out", "narrow", 0), ("tall", "narrow", 0), ("tall", "narrow", 0),
          ("in_tall", "round", 1), ("in", "round", 1), ("normal", "wide", 1), ("normal", "wide", 1)]


def grid(rows, x, y, flip=False):
    return {(x + (len(r) - 1 - i if flip else i), y + j): c
            for j, r in enumerate(rows.split()) for i, c in enumerate(r) if c != "."}


def outlined(l):
    return {**{(x + a, y + b): "o" for x, y in l for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))}, **l}


def front(step=0, up=False, shut=False, twitch=False, dip=None, paws=(), tool=None, happy=False):
    """step: 0 stand, 1 or 2 = one foot tucked. The head dips on each step."""
    if dip is None: dip = 1 if step else 0
    rows = (BODY_BACK if up else BODY).split()
    rows = rows[:4 - dip]  # the lower the head sits, the more the belly squashes
    body = grid(" ".join(rows), 10, 18 + dip)
    body.update(grid(STEP if step else STAND, 10, 22, step == 2))
    if step:  # weight moves over the planted foot
        body = {(x + (1 if step == 1 else -1) * (y > 19), y): c for (x, y), c in body.items()}
    ears = TWITCH if twitch else EARS
    head = grid((ears.replace("p", "c") if up else ears) + " " + (BACK if up else FACE_SHUT if shut else FACE), 10, 9 + dip)
    p = {}
    if up and tool: p.update(outlined(grid(*tool)))
    p.update(outlined(head))
    p.update({q: c for q, c in outlined(body).items() if q not in head})  # scarf joins straight onto the chin
    if up:
        k = (1 if step == 1 else -1) if step else 0
        p.update(outlined(grid(".ww. wwww swws", 14 + k, 20)))
    if shut and not up:
        for x in (12, 19): p[(x, 16 + dip)] = "o"; p[(x + (-1 if x < 15 else 1), 16 + dip)] = "o"
    if tool and not up: p.update(outlined(grid(*tool)))
    for x, y in paws: p.update(outlined(grid(PAW, x, y)))
    return p


def bounce(i, d, shut=False):
    pose, shape, dip = BOUNCE[i]
    if d == "side":
        ears, dx, dy = S_POSES[pose]
        head = {**grid(ears, 12 + dx, 9 + dip - dy), **grid(S_FACE, 12, 13 + dip)}
        body = grid({"narrow": S_NARROW, "round": S_ROUND, "wide": S_WIDE}[shape], 12, 18 + dip)
        p = {**outlined(grid("ww ws", 11 - (shape == "wide"), 19 + dip)), **outlined(head)}
        p.update({q: c for q, c in outlined(body).items() if q not in head})
        if shut: p[(18, 16 + dip)] = p[(19, 16 + dip)] = "o"
        return p
    up = d == "up"
    ears, dx, dy = POSES[pose]
    rows = {"narrow": NARROW, "round": ROUND, "wide": WIDE}[shape]
    if up: ears, rows = ears.replace("p", "c"), rows.replace("y", "c").replace("cdttttdc", "dttttttd")
    head = {**grid(ears, 10 + dx, 9 + dip - dy), **grid(BACK if up else FACE_SHUT if shut else FACE, 10, 13 + dip)}
    p = outlined(head)
    p.update({q: c for q, c in outlined(grid(rows, 9, 18 + dip)).items() if q not in head})
    if up: p.update(outlined(grid(".ww. wwww swws", 14, 19 + dip)))
    elif shut:
        for x in (11, 12, 19, 20): p[(x, 16 + dip)] = "o"
    return p


BALL = """
......cccc......
...cccccccccc...
..ccppcccppccc..
.cccpppccpppccc.
.ccccpppcpppccc.
.cccccccccccccc.
cccccccccccccccc
cccooccccccooccc
ccccccccPccccccc
ccbbccccccccbbcc
cttccccccccccttc
.ttttttttttttttt
.cddttttttttddc.
..ccwwcccccwwc..
...cwwcccccww...
......cccc......"""


LOAF = """
....cccccc....
..cccccccccc..
.cccccccccccc.
cccccccccccccc
cccccccccccttc
ccssscccccttcc
csccccscccttcc
sccccccscdttcc
sccccccscddtcc"""
LOAF_EARS = ".cccccc.. cppppccc. .ccccpppc ....ccccc"


def nap(breath, ears=True):
    """Asleep like a real rabbit: tucked into a loaf, nose on the ground, ears back. The back rises as it breathes in."""
    rows = LOAF.split()
    if breath: rows = rows[:3] + [rows[3]] + rows[3:]
    body = grid(" ".join(rows), 4, 24 - len(rows))
    head = grid(S_FACE, 17, 19)
    p = outlined(grid("ww ws", 2, 19))
    p.update(outlined(body)); p.update(outlined(grid("wwww", 6, 23)))
    p.update(outlined(grid("www", 21, 23)))
    p.update(outlined(head))
    if ears: p.update(outlined(grid(LOAF_EARS, 11, 16)))
    for q in ((22, 22), (23, 22), (24, 22)): p[q] = "o"       # closed eye
    return p


def ball(k):
    """k eighths of a turn. The outline and the shaded underside stay put while the rabbit turns inside."""
    art, a, p = BALL.split(), k * math.pi / 4, {}
    for x in range(-9, 10):
        for y in range(-9, 10):
            d = math.hypot(x, y)
            if d > 8.4: continue
            u, v = x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a)
            i, j = min(15, max(0, round(u + 7.5 - .01))), min(15, max(0, round(v + 7.5 - .01)))
            c = art[j][i] if art[j][i] != "." else "c"
            if c == "c" and x + y > 6.5: c = "s"
            if d > 7.4: c = "o"
            if 0 <= x + 9 < 18 and 0 <= y + 9 < 18: p[(x + 9, y + 9)] = c
    return p


def side(leg=0, shut=False, twitch=False, dip=None, paws=(), tool=None):
    if dip is None: dip = 1 if leg in (1, 3) else 0
    p = outlined(grid("ww ws", 10, 20))
    body = {**grid(S_LEGS[leg], 12, 22), **grid(" ".join(S_BODY.split()[:4 - dip]), 12, 18 + dip)}
    head = grid((S_TWITCH if twitch else S_EARS) + " " + S_FACE, 12, 9 + dip)
    p.update(outlined(head))
    p.update({q: c for q, c in outlined(body).items() if q not in head})
    if shut: p[(18, 16 + dip)] = "o"; p[(19, 16 + dip)] = "o"
    if tool: p.update(outlined(grid(*tool)))
    for x, y in paws: p.update(outlined(grid(PAW, x, y)))
    return p


def actions(d):
    """Columns 6-15. Head dips: see DIP."""
    if d == "side":
        return [side(paws=[(20, 18)], tool=(CAN, 22, 14)), side(dip=1, shut=True, paws=[(20, 18)], tool=(CAN_TILT, 22, 14)),
                side(dip=1, paws=[(20, 18)], tool=(CAN_TILT, 22, 15)), side(paws=[(20, 18)], tool=(CAN, 22, 14)),
                side(paws=[(20, 16)]), side(dip=1, paws=[(22, 18)]), side(dip=2, paws=[(21, 21)]), side(dip=1, paws=[(21, 20)]),
                side(dip=2, paws=[(21, 20)]), side(paws=[(20, 18)], shut=True)]
    if d == "up":
        f = lambda **k: front(up=True, **k)
        return [f(tool=(CAN, 21, 14)), f(dip=1, tool=(CAN_TILT, 21, 13)), f(dip=1, tool=(CAN_TILT, 21, 14)), f(tool=(CAN, 21, 14)),
                f(paws=[(22, 15)]), f(dip=1, paws=[(22, 13)]), f(dip=2), f(dip=1), f(dip=2), f()]
    two = lambda y: [(11, y), (19, y)]
    return [front(tool=(CAN_FRONT, 13, 18), paws=two(19)), front(dip=1, shut=True, tool=(CAN_POUR, 13, 20), paws=two(20)),
            front(dip=1, tool=(CAN_POUR, 13, 20), paws=two(20)), front(tool=(CAN_FRONT, 13, 18), paws=two(19)),
            front(paws=[(20, 17)]), front(dip=1, paws=[(17, 20)]), front(dip=2, paws=[(15, 22)]), front(dip=1, paws=[(15, 21)]),
            front(dip=2, paws=[(13, 21), (17, 21)]), front(shut=True, paws=[(13, 19), (17, 19)])]


DIP = [0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 2, 1, 2, 0] + [b[2] for b in BOUNCE] * 2


def image(p, flip=False):
    im = Image.new("RGBA", (N, N))
    for (x, y), c in p.items(): im.putpixel((N - 1 - x if flip else x, y), tuple(bytes.fromhex(PAL[c][1:])) + (255,))
    return im


def frames(d):
    if d in ("right", "left"):
        return [image(q, d == "left") for q in (side(), side(1), side(2), side(3), side(shut=True), side(twitch=True), *actions("side"), *(bounce(i, "side", s) for s in (False, True) for i in range(8)))]
    u = d == "up"
    return [image(q) for q in (front(up=u), front(1, u), front(up=u), front(2, u), front(up=u, shut=True), front(up=u, twitch=True), *actions(d), *(bounce(i, d, s) for s in (False, True) for i in range(8)))]


FURS = {  # fur, fur shade, inner ear, scarf, scarf shade
    "mochi": dict(c="#f6f3cb", s="#dcd3df", p="#eab4b0", t="#8fc4b0", d="#669a92"),
    "latte": dict(c="#ecc9a0", s="#cfa58c", p="#e79a94", t="#9cc0e6", d="#6f8fc6"),
    "cocoa": dict(c="#c9a592", s="#a98279", p="#efb0a8", t="#f2dc84", d="#cfae62"),
    "misty": dict(c="#d3d2ea", s="#aeabd2", p="#e3a9bd", t="#f0a9b4", d="#c97f98"),
    # visitors from other towns
    "hazel": dict(c="#d9b088", s="#b98a6e", p="#eaa79c", t="#e8857f", d="#bd5f6a"),
    "snowy": dict(c="#fbf8f4", s="#d5d3e6", p="#f3b9c0", t="#b7a4e0", d="#8873bd"),
    "slate": dict(c="#a9b3cc", s="#828db0", p="#dda9b4", t="#f2dc84", d="#cfae62"),
    "honey": dict(c="#f3d383", s="#d3a860", p="#f0a78f", t="#9fd4b4", d="#6ba793"),
    # the shopkeeper
    "olive": dict(c="#e6d8c8", s="#c2aeb0", p="#eaa79c", t="#ee9aa8", d="#c96f8a"),
}
DIRS = ["down", "up", "right", "left"]
DECO = {"shroom": "..mmmm.. .mnmmmm. mmmmmnmm MMMMMMMM ...nn... ...nn...", "leaf": "ll...ll lLl.lLl .lLLLl. ..LLL..",
        "bush": "..l..l..l. .lLllLllL. lLLlLLlLLl LLLLLLLLLL .LLLLLLLL.",
        "flowers": ".w...... wyw..p.. .w..pyp. .L.w.p.. .Lwyw.L. ..Lw..L.", "stone": "...uuu... ..uwwuuu. .uwuuuuU. uuuuuUuUU UuuUUUUUU",
        "grass": "l..l...l. .l.L.l.L. .L.L.L.L. ..LLLLL.."}


def meadow(w, h, deco=()):
    b = Image.new("RGBA", (w, h), PAL["g"])
    for i in range(w * h // 260):
        x, y = (i * 53 + 7) % (w - 4) , (i * 37 + 11) % (h - 3)
        for a, c in ((0, 0), (2, 0), (1, 1)): b.putpixel((x + a, y + c), tuple(bytes.fromhex(PAL["G"][1:])) + (255,))
    for n, x, y in deco:
        g = grid(DECO[n], x, y); edge = "M" if n == "shroom" else "D"
        for q in outlined(g):
            if q not in g: b.putpixel(q, tuple(bytes.fromhex(PAL[edge][1:])) + (255,))
        for q, c in g.items(): b.putpixel(q, tuple(bytes.fromhex(PAL[c][1:])) + (255,))
    return b


def main():
    base = dict(PAL)
    for name, fur in reversed(FURS.items()):       # the first one is left active for the previews below
        PAL.update(base); PAL.update(fur)
        F = {d: frames(d) for d in DIRS}
        sheet = Image.new("RGBA", (N * 32, N * 4))
        for r, d in enumerate(DIRS):
            for c, im in enumerate(F[d]): sheet.paste(im, (c * N, r * N))
        sheet.save(OUT / f"rabbit_{name}.png")

    naps = Image.new("RGBA", (N * 4, N * len(FURS)))       # two breaths, then the same without ears for wearing a hat
    for r, fur in enumerate(FURS.values()):
        PAL.update(fur)
        for i in range(4): naps.paste(image(nap(i % 2, i < 2)), (i * N, r * N))
    naps.save(OUT / "nap.png")

    # curled up into a ball: one row per helper, eight turns of 45 degrees clockwise, 18x18 cells
    balls = Image.new("RGBA", (18 * 8, 18 * len(FURS)))
    for r, fur in enumerate(FURS.values()):
        PAL.update(fur)
        for k in range(8):
            for q, c in ball(k).items(): balls.putpixel((k * 18 + q[0], r * 18 + q[1]), tuple(bytes.fromhex(PAL[c][1:])) + (255,))
    balls.save(OUT / "ball.png")
    PAL.update(base); PAL.update(FURS["mochi"])

    # props for the game: one 16x16 cell each, standing on the bottom edge
    props = Image.new("RGBA", (16 * len(DECO), 16))
    for i, (n, art) in enumerate(DECO.items()):
        g = grid(art, 0, 0); w, h = max(x for x, _ in g) + 1, max(y for _, y in g) + 1
        g = {(x + i * 16 + (16 - w) // 2, y + 15 - h): c for (x, y), c in g.items()}
        for q, c in outlined(g).items():
            c = c if q in g else "M" if n == "shroom" else "D"
            props.putpixel(q, tuple(bytes.fromhex(PAL[c][1:])) + (255,))
    props.save(OUT / "props.png")
    meadow(320, 192).convert("RGB").save(OUT / "meadow.png")

    b = meadow(168, 168, [("shroom", 14, 14), ("leaf", 38, 8), ("bush", 142, 12), ("leaf", 122, 30), ("shroom", 146, 140),
                          ("shroom", 132, 150), ("leaf", 14, 120), ("bush", 12, 146), ("leaf", 40, 136), ("leaf", 118, 116)])
    for i, c in enumerate((0, 1, 3)):
        b.alpha_composite(F["up"][c], (68, 44 - i * 21)); b.alpha_composite(F["down"][c], (68, 88 + i * 21))
    for i, c in enumerate((0, 1, 2)):
        b.alpha_composite(F["right"][c], (94 + i * 21, 66)); b.alpha_composite(F["left"][c], (42 - i * 21, 66))
    b.convert("RGB").resize((168 * 6,) * 2, 0).save(DOCS / "preview.png")

    def gif(name, seq):
        out = []
        for c, _ in seq:
            g = meadow(N * 4, N)
            for i, d in enumerate(DIRS): g.alpha_composite(F[d][c], (i * N, 0))
            out.append(g.convert("RGB").resize((N * 32, N * 8), 0))
        out[0].save(DOCS / name, save_all=True, append_images=out[1:], duration=[t for _, t in seq], loop=0)
    gif("walk.gif", [(0, 120), (1, 150), (2, 120), (3, 150)])
    gif("idle.gif", [(16 + i + (8 if l == 2 and i in (2, 3) else 0), 100) for l in range(4) for i in range(8)])
    big = meadow(N * 32, N * 4); big.alpha_composite(sheet)
    big.convert("RGB").resize((N * 32 * 4, N * 16), 0).save(DOCS / "sheet_preview.png")


if __name__ == "__main__":
    main()
