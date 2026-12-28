#!/usr/bin/env python3
"""Vegetables, soil and hats.
assets/crops.png  one row per crop in the order of CROPS in js/data/crops.js; columns: seeds, sprout, young, big, ready, picked, seed bag
assets/soil.png   dry, wet (20x18 each, tiles without a gap)
assets/food.png   the dishes, in the order of FOODS in js/data/items.js
assets/fish.png   the fish, in the order of FISH in js/data/fish.js
assets/pond.png   the pond
assets/goods.png  in the order of GOODS in js/data/items.js
assets/trees.png  four stages across, three kinds down, 64x72 each
assets/fire.png   burning x4, low x4, out; 24x28 each
assets/animals.png  see beast()
assets/shop.png   see shop()
assets/hats.js    hats as colour-keyed pixels, so the page can tint them (1 main, 2 shade, 3 light, 4-5 pattern)
"""
import json
import math
from PIL import Image
import build_rabbit as R
from build_rabbit import DOCS, OUT, N, grid, outlined, POSES, S_POSES

PAL = {**R.PAL, "a": "#f4a56a", "A": "#d97f55", "h": "#ffcf9a", "q": "#ffffff", "Q": "#dcd3e6", "k": "#f0a04f", "K": "#cf7440",
       "j": "#ffc97a", "r": "#c99a78", "x": "#a97a62", "v": "#dcb48f", "i": "#8f6f78", "I": "#715566", "V": "#a88689", "z": "#fbeec0", "E": "#e8616f", "F": "#b94560", "H": "#ffb0b0"}
rgb = lambda c: tuple(bytes.fromhex(PAL[c][1:])) + (255,)

SEEDS = "z...z... ......z. ..z..... z....z.."
SPROUT = ".ll.ll. lLlLlLl ...L... ...L..."
CROPS = {
    "carrot": ["...l.l... .l.lLl.l. .lLlLlLl. ..lLLLl.. ...LLL...",
               ".l..l..l. .lLlLlLl. l.lLLLl.l .lLlLlLl. ..lLLLl.. ...LLL...",
               ".l..l..l. .lLlLlLl. l.lLLLl.l .lLlLlLl. ..lLLLl.. ..hhaaA.. ..haaAA..",
               ".l.l.l. ..lLl.. .lLLLl. ...L... .hhaaA. hhaaaaA haAaaaA .haaaA. .haaAA. ..haA.. ..aaA.. ...A..."],
    "daikon": ["..ll.ll.. .lLl.lLl. .lLLlLLl. ..lLLLl..",
               ".ll...ll. llLl.lLll .lLLlLLl. ..lLlLl.. ...LLL...",
               ".ll...ll. llLl.lLll .lLLlLLl. ..lLlLl.. ..lllLL.. ..qqqqQ.. ..qqqQQ..",
               ".ll.ll. lLlLlLl .lLLLl. ..lLL.. .qqqqQ. qqqqqqQ qqqqqqQ qqQqqqQ .qqqqQ. .qqqQQ. ..qqQ.. ...Q..."],
    "pumpkin": ["..lll..... .lLLLl.ll. lLLlLLlLLl .lL..LLLl. ....L.....",
                "..lll..... .lLLLl.ll. lLLlLLlLLl .lLjkLLLl. ..jkkK.... ...KK.....",
                "....LL.... ..l.L..ll. .lLlLllLLl .jjkKkkKk. jjkkKkkkKk jkkkKkkkKK jkkkKkkkKK kkkKKkkKKK .KKKKKKKK.",
                "....LL..... .....L..... ..jjkKkkk.. .jjkkKkkKk. jjkkkKkkkKk jkkkkKkkkKK jkkkkKkkkKK jkkkKKkkkKK kkkkKkkkKKK .KKKKKKKKK."],
    "strawberry": ["..ll.ll.. .lLLlLLl. lLLlLlLLl ..lLLLl..",
                   "...qq.... .llLLLll. lLLqLLLLl lLLLLLqLl .lLLLLLl.",
                   "..ll.ll... .lLLLLLl.. lLLELLLLl. lEEFLLELLl .EELLEEFl. ..F..LFL..",
                   "..l.L.l.. .lLlLlLl. .HEELEEE. HEEEEEEEF EEzEEEzEF EEEEzEEEF .EzEEEzF. ..EEEEF.. ...EFF... ....F...."],
    "corn": ["...l.... .l.L.l.. .lLLl.l. ..lLLl.. ...LL...",
             "....l.... .l..L..l. .lL.L.Ll. ..lLLLl.. .l.LLl.l. .lLLLLLl. ..lLLL... ...LL....",
             "...zz.... ....L..l. .l..LlLl. .lLLLLl.. ..lLyjl.. .ljyLyjL. .lLjLjLl. ..LLLLL.. ...LLL...",
             "....yy.... ...yjyj... ..yjyjyj.. ..jyjyjy.. ..yjyjyj.. .ljyjyjyl. .lLjyjyLl. .lLLyjLLl. ..lLLLLl.. ...lLLl... ....LL...."],
    "rice": ["..l.l.l.. .l.lLl.l. .lLlLlLl. ..LlLlL.. ...LLL...",
             ".l..l..l. .lL.l.Ll. l.LlLlL.l lLLlLlLLl .lLlLlLl. ..LlLlL.. ...LLL...",
             ".zz..z..zz. zjlz.z.zljz j.lLzLzLl.j zl.lLlLl.lz jL.LlLlL.Lj .lLLlLlLLl. ..LlLlLlL.. ...LLLLL...",
             ".zz..z..zz. zqjzqjqzjqz .zjqzjzqjz. ..jzjzjzj.. ...jljlj... ....EEE.... ...jljlj... ..jljljlj.. ..l.j.l.j.."],
    "wheat": ["..l...l.. ..l.l.l.. .Ll.l.lL. ..LlLlL.. ...LLL...",
              ".l..l..l. .y..y..y. .yl.y.ly. .Ll.l.lL. ..LlLlL.. ..LlLlL.. ...LLL...",
              ".j...j...j. jyj.jyj.jyj jyj.jyj.jyj kjk.kjk.kjk .j.j.j.j.j. ..jljjjlj.. ..ljljljl.. ...lLLLl...",
              ".j..j..j. jyjjyjjyj jyjjyjjyj kjkkjkkjk .jkjjjkj. ..jkjkj.. ..EEEEE.. ..jkjkj.. .jkj.jkj. .j..j..j."],
    "tomato": ["..ll.ll.. .lLLlLLl. lLLlLlLLl ..lLLLl..",
               "...ll.... .llLyLll. lLyLLLLLl lLLLLyLLl .lLLLLLl. ..lLLLl..",
               "...ll..... .llLLLll.. lLEELLLLl. lLEFLLEEl. .lLLEEFLLl .LLLEFLLl. ..LLLLLL..",
               "....L..... ..L.L.L... .EELLLEE.. EHHELEEEF. EHEEEEEEF. EEEEEEEEF. EEEEEEEFF. .EEEEEFF.. ..FFFFF..."],
}


BAG = "..vv..vv.. ...xxxx... ..vvvvvv.. .vvvLLvvv. {} .vvvvvvrr."
BAG_COLOURS = {"carrot": "zv", "daikon": "td", "pumpkin": "Qm", "strawberry": "bp", "corn": "Ll", "rice": "uU", "wheat": "jk", "tomato": "lL"}
EMBLEMS = {"carrot": "vvvaaaavvr vvvaaAavvr vvvvaAvvvr vvvvaAvvrr", "daikon": "vvvqqqQvvr vvvqqqQvvr vvvvqQvvvr vvvvqQvvrr",
           "pumpkin": "vvkkKkkvvr vvkkKkKvvr vvkkKkKvvr vvvkKKvvrr",
           "strawberry": "vvvlLLlvvr vvvEEEFvvr vvvEEEFvvr vvvvEFvvrr", "corn": "vvvvyjvvvr vvvyjyjvvr vvvjyjyvvr vvvDDDDvrr",
           "rice": "vvvqzqvvvr vvqzqzqvvr vvzqzqzvvr vvvDDDvvrr", "wheat": "vvvyvyvvvr vvyKyKyvvr vvKyKyKvvr vvvKKKvvrr", "tomato": "vvvlLlvvvr vvEHEEFvvr vvEEEEFvvr vvvEFFvvrr"}


def bowl(top, main, shade):
    return top + f" {main * 12} {shade}{main * 10}{shade} .{shade}{main * 8}{shade}. ..{shade * 8}.."


FOOD = [
    bowl("..ahaaLaah.. .ahaLaahaaa.", "u", "U"),
    bowl("...lqqLqq... .qqlqqlqqLq. lqLqqqqlqqql", "t", "d"),
    bowl("..kqqLkkqq.. .kkqqkkLqqk.", "x", "i"),
    bowl("..jjkjajjk.. .jkajjjLjaj.", "q", "Q"),
    "...jkkjkk... ..jkkjkkjkk. .jkkjkkjkkjk vrvrvrvrvrvr .vvvvvvvvvr. ..rrrrrrrr..",
    "..L......L.. .aaL.LL..kk. .aaa.qq.kkkk aaaaqqqqkkkK qqqqqqqqqqqq .QQQQQQQQQQ. ...QQQQQQ...",
    "x....xxx.... xx.kkkkkkk.. xxkKkKkKkek. .xkkKkKkKkkk xx.jjjjjjj.. x....xx..... qqqqqqqqqqqq .QQQQQQQQQQ.",
    ".aaa....aaa. aahaa..aahaa aaaaa..aaaaa qqoqq..qqoqq qqoqq..qqoqq xxxxxxxxxxxx .i........i.",
    bowl("..uqu.laL... .uuuqLlaauL.", "j", "k"),
    "...jjjjjj... ..jkuukukkj. .jkuuuuukkkj vrvrvrvrvrvr .vvvvvvvvvr. ..rrrrrrrr..",
    "......EE.... ...qqEFqq... ..qqqqqqqqQ. .qqqqqqqqqQ. .jjjjjjjjjk. .qEqqEqqEqQ. .jjjjjjjjjk. xxxxxxxxxxxx",
    "..qq.zqq.q.. .qzqqqqzqqq. .qqqzqqqqzq. ..EqqEqqEqq. ..EqEqEqEq.. ..EqEqEqEq.. ..FQFQFQFQ.. ...QFQFQF...",
    bowl("..yjylaL.... .yjyyjluuyj.", "h", "a"),
    "....qqqq.... ...qqqqqq... ..qqqqqqqQ.. ..qqqqqqqQ.. .qqqooooqqQ. .qqqooooqqQ. .QQQooooQQQ.",
    bowl("..zjqEzjq... .zqjzLzqjEz.", "E", "F"),
    "....jjjj.... ..jjyyyyjj.. .jyyEEyyyyj. .jyyyEEyyyk. ..kkkkkkkk.. qqqqqqqqqqqq .QQQQQQQQQQ.",
    "...vvvvvv... .vvrvvrvvrv. vvrvvrvvrvvr vvvvvvvvvvrr xrrrrrrrrrrx .xxxxxxxxxx.",
    ".....jj..... ....jjjj.... .kkkkkkkkkk. .vvvvvvvvvv. .kkkkkkkkkk. .vvvvvvvvvv. qqqqqqqqqqqq .QQQQQQQQQQ.",
    bowl("..EEEqEEE... .EEqqEEEELE.", "q", "Q"),
]
GOODS = [
    "..jjjj.. .jyyyyk. jyjjjjyk jyjkkjyk jyjkkjyk jykkkkyk .kyyyyk. ..kkkk..",
    ".QuuuuQ... QUUUUUUxv. .....UUxv. ......xv.. .....xv... ....xv.... ...xv..... ..xv...... .xv....... xv........",
    "...rrrr... ..r....r.. .AAAAAAAA. AaaaaaaaAA AahaaaahaA AAAAjjAAAA AaaajjaaaA AaAAAAAAaA AaAaaaaAaA .AAAAAAAA.",
    "...cccc... ..cccccc.. .ccwccccc. .cwcppccc. cccppcccsc cccccctccs cctccttccs ccttcccccs .ccccccss. ..ssssss..",
    "....rx.... .QQ.xr.... QuuQrx.... QuuuUrx... QuuUUxr... QuU..rx... .U...xr... .....rx... .....xr... .....rx... .....xr...",
    "......xxxr. ...xxxxrzzr xxxxxxxzrzr xvxxxxxzzzr xxxxvxxxrr. xxxxxxx.... .xxx.......",
    "....k..... ...kkk.... ..kkjk.k.. ..kjyjkk.. .kjyyyjk.. .kjywyjk.. .rkjyjkkr. xxrkkkrrxx ..xxrrxx.. xxxx..xxxx",
    "...qq... ..qqqq.. .qqqqqz. .qqqqqz. qqqqqqzz qqqqqqzz .qqqqzz. ..zzzz..",
    "..uuuu.. ..uuuu.. ...qq... ..qqqq.. .qqqqqQ. .qqqqqQ. .quuuuQ. .qqqqqQ. .qqqqqQ. .QQQQQQ.",
    "..L..L..kk.. .aa.aaL.kkK. rrrrrrrrrrrr vrrrrrrrrrrx .xxxxxxxxxx. ..x......x..",
    ".uuuuuuuuuu. .uqquuuquuU. rrrrrrrrrrrr vrrrrrrrrrrx .xxxxxxxxxx. ..x......x..",
    ".v..v..v. .r..r..r. vvvvvvvvv rrrrrrrrr .r..r..r. vvvvvvvvv rrrrrrrrr .r..r..r. .x..x..x.",
]


def tree(stage, tones):
    """Clumps of leaves on a trunk, lit from the top left. The foot stands at (32, 70)."""
    im = Image.new("RGBA", (64, 72))
    edge, dark, mid, light, dot = tones
    p = {}
    trunk, clumps = [((1, 7), [(28, 61, 3), (36, 60, 3), (32, 57, 3)]), ((2, 13), [(32, 50, 7), (27, 54, 5), (37, 54, 5)]),
                     ((3, 20), [(32, 34, 10), (23, 42, 8), (41, 42, 8), (32, 44, 9)]),
                     ((5, 28), [(32, 17, 12), (20, 26, 11), (44, 26, 11), (13, 37, 9), (51, 37, 9), (32, 34, 13), (24, 41, 9), (41, 41, 9)])][stage]
    w, h = trunk
    for y in range(70 - h, 70):
        spread = max(0, y - 66) if stage > 1 else 0
        for x in range(32 - w - spread, 32 + w + spread): p[(x, y)] = "#c99a78" if x < 32 - w // 3 else "#a97a62" if x < 32 + w - 1 else "#8f6a5c"
    if stage > 1:
        for y in range(70 - h + 8, 66, 5): p[(32, y)] = p[(33, y)] = "#8f6a5c"
    wood = set(p)
    for cx, cy, rad in clumps:
        for x in range(cx - rad, cx + rad + 1):
            for y in range(cy - rad, cy + rad + 1):
                d = math.hypot(x - cx, y - cy)
                if d > rad + .3: continue
                v = (cx - x + (cy - y) * 1.4) / rad + (.35 if (x * 7 + y * 5) % 11 == 0 else 0)
                p[(x, y)] = light if v > .75 else mid if v > -.65 else dark
    if stage > 1:
        for i, (cx, cy, rad) in enumerate(clumps):
            for a in range(3):
                q = (round(cx + math.cos(i * 2 + a * 2.1) * rad * .55), round(cy + math.sin(i * 2 + a * 2.1) * rad * .55))
                if q in p: p[q] = dot; p[(q[0] + 1, q[1])] = dot
    for (x, y), c in list(p.items()):
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in p: im.putpixel((x + a, y + b), tuple(bytes.fromhex((PAL["o"] if (x, y) in wood and y > 60 and stage else edge)[1:])) + (255,))
        im.putpixel((x, y), tuple(bytes.fromhex(c[1:])) + (255,))
    return im


def fire(i):
    """0-3 burning, 4-7 low, 8 out."""
    im = Image.new("RGBA", (24, 28))
    def px(x, y, c):
        if 0 <= x < 24 and 0 <= y < 28: im.putpixel((x, y), tuple(bytes.fromhex(c[1:])) + (255,))
    if i < 8:
        tall = 15 if i < 4 else 8
        for part, c in ((1, "#e8735a"), (.74, "#f0a04f"), (.46, "#ffe08a"), (.22, "#fffdf0")):
            hh = tall * part + (i % 2) * part
            for y in range(int(hh) + 1):
                k = y / hh
                w = 6.2 * part * math.sin(min(1, (1 - k) * 1.15 + .12) * math.pi * .62) * (1 if i < 4 else .75)
                sway = math.sin(k * 3 + i * 1.57) * 1.6 * k
                for x in range(-7, 8):
                    if abs(x - sway) <= w: px(12 + x, 21 - y, c)
    logs = {}
    a, b = ("#a97a62", "#c99a78") if i < 8 else ("#6f6690", "#8f86a8")
    for k in range(17):
        for t in range(3):
            logs[(4 + k, 20 + k // 6 + t)] = b if t == 0 else a
    for k in range(17):
        for t in range(3): logs[(20 - k, 20 + k // 6 + t)] = b if t == 0 else a
    for sx, sy in ((1, 22), (5, 25), (11, 26), (17, 25), (21, 22)):
        for x in range(3):
            for y in range(2): logs[(sx + x - (sx > 19), sy + y - (sy > 25))] = "#a9b3cc" if y == 0 else "#828db0"
    for (x, y) in logs:
        for u, v in ((1, 0), (-1, 0), (0, 1)):
            if (x + u, y + v) not in logs: px(x + u, y + v, PAL["o"])
    for (x, y), c in logs.items(): px(x, y, c)
    return im

# fish: 1 body, 2 shade, 3 belly, 4 fins, 5 patches
SLIM = "4....444.... 44.1111111.. 441111111e1. .42222222221 44.3333333.. 4....44....."
ROUND = "....4444.... 4..111111... 44.1111111.. .411111111e1 .41111111111 44.2222222.. 4..333333... ....44......"
CAT = "....44...... 4..1111111.. 441111111e1. .41111111111 44.22222222o 4..333333.o. ........o..."
PUFF = "...4..4..4.. ..411111114. .41111111e1. 441111111111 .41333333331 .43333333334 ..433333334. ...4..4..4.."
KOI = "4....444.... 44.1155111.. 441155511e1. .41115511551 44.3333355.. 4....44....."
FISH = [
    (SLIM, "#c5d3e6 #9fb2cf #eef4fb #9fb2cf"), (ROUND, "#7fa8dc #5f86c0 #f2c46a #5f86c0"), (ROUND, "#c9a15f #a67e48 #f0dcae #a5714a"),
    (SLIM, "#9dbb8f #e79a94 #f2ecd6 #7c9a78"), (CAT, "#8f86a8 #6f6690 #d8d2e4 #6f6690"), (ROUND, "#f5a05a #e07f45 #ffd9a0 #f7b77a"),
    (PUFF, "#f2d878 #cfae62 #fff8dc #cfa24f"), (KOI, "#fff3e4 #e8d3c0 #fffaf2 #f0a9a0 #ee6f5a"),
]


def pond():
    """76x96, drawn at (266, 48) for the pond by the farm. The middle and radii match POND in js/data/world.js."""
    im = Image.new("RGBA", (76, 96))
    for x in range(76):
        for y in range(96):
            u, v = x + 266 - 304, y + 48 - 96
            a = math.atan2(v / 40, u / 30)
            d = math.hypot(u / 30, v / 40) * 34 + math.sin(a * 5) * .8 + math.sin(a * 9 + 1) * .5      # about pixels from the middle
            if d > 37: continue
            c = "#8f7a55" if d > 36 else "#e3cf98" if d > 34.6 else "#cdb277" if d > 33.4 else "#5f86c0" if d > 32.2 else "#a9d6f0" if d > 30 else "#8fc3e8" if d > 21 else "#7bb0df"
            im.putpixel((x, y), tuple(bytes.fromhex(c[1:])) + (255,))
    def art(rows, x, y, colours):
        for (a, b), c in grid(rows, x, y).items(): im.putpixel((a, b), tuple(bytes.fromhex(colours[c][1:])) + (255,))
    pad = dict(d="#5f8a7c", l="#8fbf92", L="#b7dc9c", p="#f0a9b4", P="#d98a9b", w="#fff3e4")
    art("..dddd.. .dLLlld. dLlll..d dlllld.. .dllllld ..ddddd.", 36, 20, pad)
    art("..ddd... .dLLld.. dLll..d. dllldd.. .dddd...", 21, 70, pad)
    art(".ddddd. dLllld. dlld..d dlllld. .dddd..", 41, 76, pad)
    art("..p.. .pwp. pPwPp .ppp.", 38, 18, pad)
    reed = dict(g="#6ba793", b="#a5714a", B="#7d5342")
    art("b...... B..b... B..B..g g..B.g. g.gg.g. .ggggg.", 6, 14, reed)
    art("...b... .b.B... .B.B..g .g.g.g. .ggggg.", 9, 80, reed)
    return im


# --- animals: 32x24 cells, feet at (16, 22); rows: chicken right, left, cow right, left; columns: stand, step, step, eating, blink ---
BEAST = dict(o="#5c4f91", w="#fffaf0", s="#dcd0e0", y="#f2b84f", r="#e8616f", b="#b58a78", B="#94695f", p="#f0a9b4", P="#d98a9b", h="#e8d9a8", e="#5c4f91", c="#8f6a5c")
HEN = {"body": "w......... ww..wwww.. wwwwwwwwww wsswwwwwww .wsssswww. ..wwwwww..", "head": ".rr.. wwww. wwew. wwwwy wwwr. .www.", "shut": ".rr.. wwww. wwww. wweey wwwr. .www.",
       "legs": ["..y..y", ".y....y", "...yy."]}
COW = {"body": ".wwbbbbwwwwwwwwww. wwbbbbbbwwwwwwwwww wbbbbbbbwwwwbbwwww wwbbbbbwwwwbbbbwww wwwbbbwwwwwbbbbwww wwwwwwwwwwwwbbwwww wwwwwwwwwwwwwwwwww swwwwwwwwwwwwwwwws .ssssppppsssssssss.",
       "head": ".h.....h. .hh...hh. bbwwwwwbb .bwwwwwb. .wwewwew. .wwwwwww. .ppppppp. .pPpppPp. ..ppppp..", "legs": [".ww.ww......ww.ww .ww.ww......ww.ww .cc.cc......cc.cc", "ww...ww....ww...ww ww...ww....ww...ww cc...cc....cc...cc", "..wwww.......wwww ..wwww.......wwww ..cccc.......cccc"]}


def beast(kind, col):
    legs = [0, 1, 2, 0, 0][col]
    p = {}
    if kind == "hen":
        p.update(grid(HEN["legs"][legs] + " " + HEN["legs"][legs], 13, 21)); p.update(grid(HEN["body"], 10, 15))
        p.update(grid(HEN["shut" if col == 4 else "head"], *((18, 16) if col == 3 else (16, 10 - (col in (1, 2))))))
    else:
        p.update(grid(COW["legs"][legs], 6, 20)); p.update(grid(COW["body"], 5, 11))
        p.update(grid(COW["head"].replace("wwewwew", "wwwwwww") if col == 4 else COW["head"], *((20, 12) if col == 3 else (18, 5 + (col in (1, 2))))))
    im = Image.new("RGBA", (32, 24))
    edge = outlined(p)
    for (x, y), c in edge.items():
        if 0 <= x < 32 and 0 <= y < 24: im.putpixel((x, y), tuple(bytes.fromhex((BEAST[c] if (x, y) in p else BEAST["o"])[1:])) + (255,))
    return im


def shop():
    """Two 80x68 layers: what is behind the shopkeeper, and what is in front."""
    im = Image.new("RGBA", (160, 68))
    def rect(layer, c, x, y, w, h):
        for a in range(x, x + w):
            for b in range(y, y + h): im.putpixel((layer * 80 + a, b), rgb(c))
    rect(0, "o", 5, 20, 70, 46); rect(0, "I", 6, 21, 68, 44)
    for x in range(12, 74, 10): rect(0, "i", x, 21, 1, 44)
    for x in (8, 54):                                             # shelves with jars
        rect(0, "x", x, 42, 18, 2)
        for i, c in enumerate("EjLu"[(x > 9) * 1:][:3]): rect(0, "o", x + 1 + i * 6, 35, 5, 7); rect(0, c, x + 2 + i * 6, 37, 3, 4); rect(0, "q", x + 2 + i * 6, 36, 3, 1)
    rect(1, "o", 3, 48, 74, 19); rect(1, "v", 4, 49, 72, 3); rect(1, "r", 4, 52, 72, 14); rect(1, "x", 4, 52, 72, 1); rect(1, "x", 4, 64, 72, 2)      # counter
    for x in range(12, 74, 9): rect(1, "x", x, 53, 1, 11)
    for x in (4, 73): rect(1, "o", x - 1, 20, 5, 28); rect(1, "r", x, 20, 3, 28); rect(1, "v", x, 20, 1, 28)
    for i in range(8):                                            # striped awning with a scalloped edge
        x, c, d = 1 + i * 10 - (i > 0), "Eq"[i % 2], "FQ"[i % 2]
        x, w = i * 10, 10
        rect(1, "o", x, 9, w, 19); rect(1, c, x, 10, w, 15); rect(1, d, x, 23, w, 2); rect(1, c, x + 1, 25, w - 2, 2); rect(1, "o", x + 2, 27, w - 4, 1)
        if c == "E": rect(1, "H", x, 10, w, 2)
    rect(1, "o", 0, 9, 1, 17); rect(1, "o", 79, 9, 1, 17)
    rect(1, "o", 25, 0, 30, 14); rect(1, "v", 26, 1, 28, 12); rect(1, "z", 26, 1, 28, 2)                       # sign
    for (x, y), c in outlined(grid("l.l...... .L....... aaa..yyy. aaa.yjjjy .a..yjkjy .A...yyy.", 34, 4)).items(): im.putpixel((80 + x, y), rgb(c))
    for x, c in ((10, "a"), (17, "k"), (60, "E"), (66, "l")):       # goods on the counter
        rect(1, "o", x - 1, 43, 6, 6); rect(1, c, x, 44, 4, 4); rect(1, "L", x + 1, 43, 2, 1)
    return im


def cell(im, art, col, row, base=15, edge="o"):
    g = grid(art, 0, 0)
    w, h = max(x for x, _ in g) + 1, max(y for _, y in g) + 1
    g = {(x + (16 - w) // 2, y + base - h): c for (x, y), c in g.items()}
    for (x, y), c in (outlined(g) if edge else g).items():
        assert 0 <= x < 16 and 0 <= y < 16, (art, x, y)
        im.putpixel((col * 16 + x, row * 16 + y), rgb(edge if c == "o" and (x, y) not in g else c))


# --- hats ---------------------------------------------------------------------------------------
def dome(rows, y): return [(r, y + i) for i, r in enumerate(rows.split())]


def gingham(widths, y):
    out = []
    for j, w in enumerate(widths):
        off = 9 - w // 2
        out.append(("".join({0: "3", 1: "1", 2: "4"}[((off + i) // 2 % 2) + (j // 2 % 2)] for i in range(w)), y + j))
    return out


def dotted(widths, y):
    dots = {(x + a, d + b) for x, d in ((11, 9), (17, 8), (21, 11), (14, 11), (8, 11)) for a in (0, 1) for b in (0, 1)}
    out = []
    for j, w in enumerate(widths):
        x0 = 16 - w // 2
        out.append(("".join("4" if (x, y + j) in dots else "3" if x - x0 < 3 and j < 4 else "2" if x - x0 >= w - 1 else "1"
                            for x in range(x0, x0 + w)), y + j))
    return out


HATS = {  # name: (label, rows centred on the head, top of the ears, default colours)
    "straw": ("Straw", dome("33311111 3331131111 331311131112 444444444445 333331111311111122 .2222222222222222.", 8), 4, ("butter", "berry")),
    "beanie": ("Beanie", dome("4444 4445 33111111 4444444445 331111111112 444444444445 331111111112 33333111111122", 6), 4, ("berry", "snow")),
    "mushroom": ("Mushroom", dotted([8, 12, 14, 16, 18, 18], 7) + dome("2" * 18, 13), 2, ("lavender", "snow")),
    "bucket": ("Bucket", gingham([10, 10, 12, 12, 12], 8) + dome("3333311111111122 22222222222222", 13), 4, ("mint", "snow")),
    "wizard": ("Wizard", dome("11 3112 3112 331112 314112 33444112 3331411122 331111111122 444444444445 333331111111111122 .2222222222222222.", 3), 4, ("sky", "butter")),
}
TONES = {  # main, shade, light
    "berry": ("#ee9aa8", "#c96f8a", "#fbc3c6"), "peach": ("#f5b78c", "#d58a6c", "#ffd9b4"),
    "butter": ("#f2dc84", "#cfae62", "#fff3bd"), "mint": ("#9fd4b4", "#6ba793", "#cdeed2"),
    "sky": ("#9cc8ea", "#6d97cc", "#cbe8f8"), "lavender": ("#b7a4e0", "#8873bd", "#dccff5"),
    "cocoa": ("#b58a78", "#87605f", "#d9b49c"), "snow": ("#f7f2ea", "#cdc3da", "#ffffff"),
}


def hat_view(rows, ear_top, view, pose):
    """Ears are lifted so they stick out of the hat, then the hat goes over them."""
    if view == "side":
        ears, dx, dy = S_POSES[pose]; ex = 12
        rows = [(r if len(r) <= 6 else r[:len(r) // 2 - 1] + r[len(r) // 2 + 1:], y) for r, y in rows]
    else:
        ears, dx, dy = POSES[pose]; ex = 10
        if view == "up": ears = ears.replace("p", "c")
    ears = ears.split(); ears = ears + [ears[-1]] * 3
    p = outlined(grid(" ".join(ears), ex + dx, ear_top - dy))
    p = {q: c for q, c in p.items() if q[1] < 12}
    hat = {}
    for r, y in rows: hat.update(grid(r, 16 - len(r) // 2, y))
    return {**p, **outlined(hat)}


def main():
    crops = Image.new("RGBA", (16 * 7, 16 * len(CROPS)))
    for r, (name, stages) in enumerate(CROPS.items()):
        cloth, fold = BAG_COLOURS[name]
        cell(crops, BAG.format(EMBLEMS[name]).replace("r", fold).replace("v", cloth), 6, r, 14)
        cell(crops, SEEDS, 0, r, 11, None); cell(crops, SPROUT, 1, r, 12, "d")
        for c, art in enumerate(stages): cell(crops, art, c + 2, r, 13 if c < 3 else 15, "d" if c == 0 or (c == 1 and r < 2) else "o")
    crops.save(OUT / "crops.png")

    soil = Image.new("RGBA", (40, 18))
    for i, (m, d, l) in enumerate((("r", "x", "v"), ("i", "I", "V"))):
        for x in range(20):
            for y in range(18):
                row = 2 <= x <= 17
                c = d if x == 0 or y == 0 else l if y in (6, 11, 16) and row else d if y in (7, 12) and row else m
                soil.putpixel((i * 20 + x, y), rgb(c))
    soil.save(OUT / "soil.png")

    # shared storage box, closed and open: 28x22 each
    box = Image.new("RGBA", (56, 22))
    for i in (0, 1):
        def rect(c, x, y, w, h):
            for a in range(x, x + w):
                for b in range(y, y + h): box.putpixel((i * 28 + a, b), rgb(c))
        rect("o", 1, 8, 26, 14); rect("r", 2, 9, 24, 12); rect("v", 2, 9, 24, 1); rect("x", 2, 20, 24, 1)
        rect("x", 2, 14, 24, 1); rect("v", 2, 15, 24, 1)
        for x in (6, 20): rect("x", x, 9, 2, 12)
        if i:
            rect("o", 1, 1, 26, 8); rect("I", 2, 5, 24, 4); rect("v", 2, 2, 24, 2); rect("x", 2, 4, 24, 1)
        else:
            rect("o", 1, 4, 26, 6); rect("v", 2, 5, 24, 2); rect("r", 2, 7, 24, 2)
            for x in (6, 20): rect("x", x, 5, 2, 4)
            rect("o", 12, 8, 4, 5); rect("j", 13, 9, 2, 3)
    box.save(OUT / "box.png")

    food = Image.new("RGBA", (16 * len(FOOD), 16))
    for i, art in enumerate(FOOD): cell(food, art, i, 0, 14)
    food.save(OUT / "food.png")
    fish = Image.new("RGBA", (16 * len(FISH), 16))
    for i, (art, colours) in enumerate(FISH):
        for k, c in enumerate(colours.split()): PAL[str(k + 1)] = c
        cell(fish, art, i, 0, 13)
    fish.save(OUT / "fish.png")
    goods = Image.new("RGBA", (16 * len(GOODS), 16))
    for i, art in enumerate(GOODS): cell(goods, art, i, 0, 14)
    goods.save(OUT / "goods.png")
    trees = Image.new("RGBA", (64 * 4, 72 * 3))
    for k, tones in enumerate((("#4f7d6b", "#7fb082", "#9ccf93", "#c6e8a8", "#e2f3b8"), ("#4a7a7a", "#6fae9c", "#92cdb6", "#bfe8d3", "#f2dc84"), ("#9c5a7c", "#dc8fa4", "#f2b0ba", "#fbd3d3", "#fffdf0"))):
        for i in range(4): trees.paste(tree(i, tones), (i * 64, k * 72))
    trees.save(OUT / "trees.png")
    fires = Image.new("RGBA", (24 * 9, 28))
    for i in range(9): fires.paste(fire(i), (i * 24, 0))
    fires.save(OUT / "fire.png")
    beasts = Image.new("RGBA", (32 * 5, 24 * 4))
    for r, kind in enumerate(("hen", "cow")):
        for c in range(5):
            b = beast(kind, c)
            beasts.paste(b, (c * 32, r * 48)); beasts.paste(b.transpose(Image.FLIP_LEFT_RIGHT), (c * 32, r * 48 + 24))
    beasts.save(OUT / "animals.png")
    shop().save(OUT / "shop.png")
    icon = Image.new("RGBA", (32, 32), "#bfd36f")               # the app icon: Mochi in a straw hat colour field
    icon.alpha_composite(Image.open(OUT / "rabbit_mochi.png").crop((4, 2, 28, 26)), (4, 4))
    icon.convert("RGB").resize((512, 512), 0).save(OUT / "icon.png")
    pond().save(OUT / "pond.png")

    data = {}
    for n, (label, rows, ear, colours) in HATS.items():
        views = []
        for pose in POSES:
            for v in ("down", "up", "right", "left"):
                p = hat_view(rows, ear, "side" if v in ("right", "left") else v, pose)
                if v == "left": p = {(N - 1 - x, y): c for (x, y), c in p.items()}
                assert all(0 <= x < N and 0 <= y < N for x, y in p), n
                views.append(["".join(p.get((x, y), ".") for x in range(N)) for y in range(16)])
        top = min(y for v in views for y, row in enumerate(v) if row.strip("."))
        data[n] = {"label": label, "colours": colours, "top": top, "views": views}
    fixed = {k: PAL[k] for k in "ocps"}
    furs = {n: {"o": PAL["o"], **{k: f[k] for k in "cps"}} for n, f in R.FURS.items()}
    (OUT / "hats.js").write_text("// made by tools/build_farm.py\nconst HATS = " + json.dumps(data) + ";\nconst TONES = " + json.dumps(TONES)
                                 + ";\nconst FURS = " + json.dumps(furs) + ";\nconst DIP = " + json.dumps(R.DIP) + ";\n")

    # overview of every hat and vegetable
    k = 6; b = R.meadow(N * 8, N * 5 + 84)
    rab = Image.open(OUT / "rabbit_mochi.png")
    for r, (n, h) in enumerate(data.items()):
        t = {str(i + 1): c for i, c in enumerate((*TONES[h["colours"][0]], *TONES[h["colours"][1]][:2]))}
        for i in range(8):
            row, col = i % 4, [0, 0, 0, 0, 1, 0, 7, 12][i]
            b.alpha_composite(rab.crop((col * N, row * N, col * N + N, row * N + N)), (i * N, r * N))
            for y, line in enumerate(h["views"][i if i < 4 else i % 4 + 4 * (i == 5)]):
                for x, c in enumerate(line):
                    if c != ".": b.putpixel((i * N + x, r * N + y + R.DIP[col]), tuple(bytes.fromhex(({**fixed, **t})[c][1:])) + (255,))
    b.alpha_composite(soil, (0, N * 5 + 4)); 
    b.alpha_composite(crops, (60, N * 5 + 2))
    b.convert("RGB").resize((b.width * k, b.height * k), 0).save(DOCS / "farm_preview.png")


if __name__ == "__main__":
    main()
