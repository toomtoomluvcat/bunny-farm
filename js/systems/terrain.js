// The land: ponds, the road, scenery and where one can walk.
const inYard = (x, y) => x > YARD.x0 && x < YARD.x1 && y > YARD.y0 && y < YARD.y1;
const onRoad = (x, y) => x < 40 && Math.abs(y - ROAD) < 16;
const clampX = (x, m = 8) => Math.max(WORLD.x0 + m, Math.min(WORLD.x1 - m, x)), clampY = (y, m = 8) => Math.max(WORLD.y0 + 26, Math.min(WORLD.y1 - m, y));
const pondAt = (x, y, m, p) => Math.hypot((x - p.x) / (POND.rx + m), (y - p.y) / (POND.ry + m));
const inPond = (x, y, m = 0) => PONDS.some(p => pondAt(x, y, m, p) < 1);
function pushOut(o, m = 4) {        // slides something to the bank
  for (const p of PONDS) {
    const k = pondAt(o.x, o.y, m, p);
    if (k >= 1) continue;
    if (k < .01) { o.x = p.x - POND.rx - m; continue; }
    o.x = p.x + (o.x - p.x) / k; o.y = p.y + (o.y - p.y) / k;
  }
  return o;
}
// ---- scenery: the same every time
function scenery() {
  let s = 20261228;
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const out = [], radius = [5, 0, 7, 0, 6, 0];          // mushroom, leaf, bush, flowers, stone, tall grass
  while (out.length < 420) {
    const x = Math.round(WORLD.x0 + 10 + rnd() * (WORLD.x1 - WORLD.x0 - 20)), y = Math.round(WORLD.y0 + 20 + rnd() * (WORLD.y1 - WORLD.y0 - 30)), c = [0, 1, 1, 2, 3, 3, 3, 4, 5, 5][Math.floor(rnd() * 10)];
    if (!inYard(x, y) && !onRoad(x, y) && !inPond(x, y, 12)) out.push([c, x, y, radius[c]]);
  }
  return out;
}
// ---- game ------------------------------------------------------------------
// [cell in props.png, x and y of its base, solid half width (0 = walk through)]
const PROPS = [[0, 30, 32, 5], [0, 122, 28, 5], [2, 296, 34, 7], [1, 74, 28, 0], [1, 214, 28, 0],
  [1, 12, 54, 0], [1, 40, 148, 0], [0, 298, 150, 5], [1, 250, 150, 0], ...scenery()];
const blocked = (x, y) => x < WORLD.x0 + 8 || x > WORLD.x1 - 8 || y < WORLD.y0 + 26 || y > WORLD.y1 - 8 || inPond(x, y, 3) || inShop(x, y) || solidAt(x, y) || Math.abs(x - BOX.x) < 18 && y > BOX.y - 14 && y < BOX.y + 3 ||
  PROPS.some(([, px, py, r]) => r && Math.abs(x - px) < r + 5 && Math.abs(y - py) < 5) || farm.fires.some(f => Math.abs(x - f.x) < 14 && Math.abs(y - f.y) < 7) ||
  farm.trees.some(t => Math.abs(x - t.x) < 14 && Math.abs(y - t.y) < 6 && treeRadius(t) && Math.abs(x - t.x) < treeRadius(t) + 5);
const ahead = (d = 14) => { const [dx, dy] = VEC[farm.dir]; return {x: farm.x + dx * d, y: farm.y - 2 + dy * (d - 2)}; };
function drawLand() {
  for (let x = Math.floor(cam.x / 320) * 320; x < cam.x + W; x += 320) for (let y = Math.floor(cam.y / 192) * 192; y < cam.y + H; y += 192) g.drawImage(art.meadow, x, y);
  for (let x = Math.max(WORLD.x0, Math.floor(cam.x / 8) * 8); x < Math.min(20, cam.x + W); x += 8) {      // the road
    const n = Math.abs(x / 8 * 7919) % 5, w = x > -10 ? 5 : 9;
    box('#cbbf74', x, ROAD - w + n % 2, 8, w * 2 + n % 3); box('#dccf8c', x, ROAD - w + 2 + n % 2, 8, w * 2 - 4);
    if (n === 2) box('#c2b368', x + 3, ROAD - 2, 3, 1);
  }
  box('#7ba884', WORLD.x0 - 400, WORLD.y1, WORLD.x1 - WORLD.x0 + 800, 60);
}
