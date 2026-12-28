#!/usr/bin/env python3
"""The farm owner: white clothes and a straw hat, same columns and rows as the rabbits.
Writes assets/owner.png"""
from PIL import Image
import build_rabbit as R
from build_rabbit import N, OUT, DIRS, BOUNCE, grid, outlined, CAN, CAN_FRONT, CAN_POUR, CAN_TILT
import build_farm as B

PAL = {**R.PAL, "f": "#f8dcbc", "F": "#e3b59c", "h": "#a87a6c", "H": "#855a5a", "w": "#ffffff", "W": "#d9d3ee", "n": "#b98a72",
       "1": "#f2dc84", "2": "#cfae62", "3": "#fff3bd", "4": "#8fc4b0", "5": "#669a92"}
PAW = "ff fF"
FACE = "HHHHHHHHHHHH hhffffffffhh hffeffffeffh fbbffffffbbf .FffffffffF."
SHUT = FACE.replace("hffeffffeffh", "heeffffffeeh")
BACK = "HHHHHHHHHHHH hhhhhhhhhhhh hhhhhhhhhhhh hhHhhhhhhHhh .HHhhhhhhHH."
S_FACE = "HHHHHHHHH hhhhffff. hhhffeff. hhFfffbff .FFfffff."
S_SHUT = S_FACE.replace("hhhffeff.", "hhhfeeff.")
TORSO = {"stand": "..wwwffwww.. .wwwwWWwwww. wWwwwwwwwwWw fWwwwwwwwwWf ..wwwWWwww..",
         "narrow": "..wwwffwww.. .wwwwWWwwww. .WwwwwwwwwW. .fwwwwwwwwf. ..wwwWWwww..",
         "wide": "..wwwffwww.. wwwwwWWwwwww wWwwwwwwwwWw fWwwwwwwwwWf",
         "step": "..wwwffwww.. .wwwwWWwwww. wWwwwwwwwwWf fWwwwwwwwwW."}
LEGS, STEP = "..Www..wwW.. ..nnn..nnn..", "..nnn..wwW.. .......nnn.."
S_TORSO = {"stand": "..wwwww.. .wwwwwww. .WwWWwww. .WwffWww. .wwwwwww.",
           "back": "..wwwww.. .wwwwwww. .WWWwwww. ffWwwwww.", "fore": "..wwwww.. .wwwwwww. .WwwwWWw. .WwwwwWff",
           "busy": "..wwwww.. .wwwwwww. .WwwwwWW. .Wwwwwww. .wwwwwww."}
S_LEGS = {"stand": "..wwWww.. ..nnnnn..", "spread": ".wWW.www. nnn...nnn", "pass": "...www... ...nnn..."}
HAT = B.HATS["straw"][1]


def hat(side, dy):
    out = {}
    for r, y in HAT:
        if side and len(r) > 6: r = r[:len(r) // 2 - 1] + r[len(r) // 2 + 1:]
        out.update(grid(r, 16 - len(r) // 2, y - 3 + dy))
    return outlined(out)


def person(d, torso="stand", legs="stand", dip=0, shut=False, flip=False, lag=0, tool=None, paws=()):
    side, up = d == "side", d == "up"
    x = 12 if side else 10
    p = outlined(grid(*tool)) if tool and up else {}
    rows = (S_TORSO if side else TORSO)[torso].split()[:5 - dip]
    leg = S_LEGS[legs] if side else STEP if legs == "step" else LEGS
    body = {**grid(" ".join(rows), x, 16 + dip, flip), **grid(leg, x, 21, flip)}
    if up: body = {q: "w" if c == "f" and q[1] == 16 + dip else c for q, c in body.items()}
    face = (S_SHUT if shut else S_FACE) if side else BACK if up else SHUT if shut else FACE
    p.update(outlined(body)); p.update(outlined(grid(face, x, 11 + dip))); p.update(hat(side, dip + lag))
    if tool and not up: p.update(outlined(grid(*tool)))
    for q in paws: p.update(outlined(grid(PAW, *q)))
    return p


def frames(d):
    f = lambda **k: person(d, **k)
    if d == "side":
        walk = [f(), f(torso="back", legs="spread", dip=1), f(legs="pass"), f(torso="fore", legs="spread", dip=1)]
        g = lambda **k: f(torso="busy", **k)
        acts = [g(paws=[(20, 17)], tool=(CAN, 22, 13)), g(dip=1, paws=[(20, 18)], tool=(CAN_TILT, 22, 14)),
                g(dip=1, paws=[(20, 18)], tool=(CAN_TILT, 22, 15)), g(paws=[(20, 17)], tool=(CAN, 22, 13)),
                g(paws=[(20, 15)]), g(dip=1, paws=[(22, 17)]), g(dip=2, paws=[(21, 21)]), g(dip=1, paws=[(21, 19)]),
                g(dip=2, paws=[(21, 20)]), g(shut=True, paws=[(20, 17)])]
    else:
        walk = [f(), f(torso="step", legs="step", dip=1), f(), f(torso="step", legs="step", dip=1, flip=True)]
        two = lambda y: [(11, y), (19, y)]
        if d == "up":
            acts = [f(tool=(CAN, 21, 14)), f(dip=1, tool=(CAN_TILT, 21, 13)), f(dip=1, tool=(CAN_TILT, 21, 14)), f(tool=(CAN, 21, 14)),
                    f(paws=[(22, 15)]), f(dip=1, paws=[(22, 13)]), f(dip=2), f(dip=1), f(dip=2), f()]
        else:
            acts = [f(tool=(CAN_FRONT, 13, 17), paws=two(18)), f(dip=1, shut=True, tool=(CAN_POUR, 13, 19), paws=two(19)),
                    f(dip=1, tool=(CAN_POUR, 13, 19), paws=two(19)), f(tool=(CAN_FRONT, 13, 17), paws=two(18)),
                    f(paws=[(20, 16)]), f(dip=1, paws=[(17, 19)]), f(dip=2, paws=[(15, 21)]), f(dip=1, paws=[(15, 20)]),
                    f(dip=2, paws=[(13, 20), (17, 20)]), f(shut=True, paws=[(13, 18), (17, 18)])]
    idle = []
    for shut in (False, True):
        for i, (_, shape, dip) in enumerate(BOUNCE):
            t = {"narrow": "narrow", "round": "stand", "wide": "wide"}[shape] if d != "side" else "stand"
            idle.append(f(torso=t, dip=dip, shut=shut, lag=-1 if i in (2, 3, 4) else 0))   # the hat bounces a little late
    return walk + [f(shut=True), f()] + acts + idle


def main():
    sheet = Image.new("RGBA", (N * 32, N * 4))
    for r, d in enumerate(DIRS):
        for c, p in enumerate(frames("side" if d in ("right", "left") else d)):
            for (x, y), k in p.items():
                sheet.putpixel((c * N + (N - 1 - x if d == "left" else x), r * N + y), tuple(bytes.fromhex(PAL[k][1:])) + (255,))
    sheet.save(OUT / "owner.png")


if __name__ == "__main__":
    main()
