# Bunny farm

A cozy pixel farm for the browser. Grow vegetables with your rabbits, trade with visitors, cook by the campfire, and keep chickens and cows. No build step and no libraries: open `index.html`, or play it online.

**Play:** https://toomtoomluvcat.github.io/bunny-farm/

![The farm](docs/screenshot.png)

## Controls

| | Keyboard | Phone (landscape) |
|---|---|---|
| Walk, run | WASD, Shift | stick, pushed all the way to run |
| Use what is in front of you | E | Use (hold for the whole stack) |
| Talk | T | Talk |
| Drop | Q (Shift+Q for all) | Drop (hold for all) |
| Rabbits and hats, crafting | I, C | buttons at the top |
| Choose a slot | arrows or 1 to 8 | tap it |

Add `?speed=60` to test with crops growing 60 times faster (saved as a separate farm), or `?touch` to see the phone controls on a computer.

## Where things are

```
index.html        the page, and the order the scripts load in
css/style.css
js/data/          what exists: crops, dishes, animals, rabbits, the map, prices
js/core/          the saved farm, items and slots, input, camera, sprites, the action table
js/systems/       how each part of the game works, one file each
js/ui/            windows, dialogue, touch controls and drawing a frame
js/main.js        starts everything and runs the loop
assets/           pictures, all made by the scripts in tools/
tools/            Python + Pillow sprite generators
```

The scripts are plain scripts rather than modules so that the game also runs straight from a file. They share one scope: a file may use anything from another file inside a function, but at the top level only from files loaded before it.

## Adding things

- **A crop:** a line in `js/data/crops.js`, and its pictures in `CROPS`, `BAG_COLOURS` and `EMBLEMS` in `tools/build_farm.py`, in the same order.
- **A dish:** a line at the end of `FOODS` in `js/data/items.js`, and its picture at the end of `FOOD` in `tools/build_farm.py`.
- **Something to do with the Use button:** an entry in `ACTIONS` in `js/core/actions.js`. It gives the key, the hint and the phone button at once.
- **A command:** `COMMANDS` in `js/core/input.js`, used by both keys and touch buttons.

Run `python3 tools/build_rabbit.py && python3 tools/build_farm.py` after changing pictures (needs Pillow).
