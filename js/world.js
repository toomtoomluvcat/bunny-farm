// The land around the farm: size, camera, scenery, trees, wood and campfires.
// The farm keeps its place at 0-320, 0-192; the world reaches far out on every side.
const WORLD = {x0: -640, y0: -400, x1: 960, y1: 592};
const YARD = {x0: -60, y0: -34, x1: 372, y1: 216};      // nothing wild grows here
const ROAD = 46;                                        // y of the road visitors come along, from the west
const inYard = (x, y) => x > YARD.x0 && x < YARD.x1 && y > YARD.y0 && y < YARD.y1;
const onRoad = (x, y) => x < 40 && Math.abs(y - ROAD) < 16;
const clampX = (x, m = 8) => Math.max(WORLD.x0 + m, Math.min(WORLD.x1 - m, x)), clampY = (y, m = 8) => Math.max(WORLD.y0 + 26, Math.min(WORLD.y1 - m, y));

const cam = {x: 0, y: 0};
function moveCamera() {              // keeps the owner in the middle, but never shows past the edge
  const at = (p, size, lo, hi) => hi - lo <= size ? (lo + hi - size) / 2 : Math.max(lo, Math.min(hi - size, p - size / 2));
  cam.x = Math.round(at(farm.x, W, WORLD.x0, WORLD.x1)); cam.y = Math.round(at(farm.y - 8, H, WORLD.y0, WORLD.y1 + 40));
}
const seen = (x, y, m = 40) => x > cam.x - m && x < cam.x + W + m && y > cam.y - m && y < cam.y + H + m * 2;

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
function drawLand() {
  for (let x = Math.floor(cam.x / 320) * 320; x < cam.x + W; x += 320) for (let y = Math.floor(cam.y / 192) * 192; y < cam.y + H; y += 192) g.drawImage(art.meadow, x, y);
  for (let x = Math.max(WORLD.x0, Math.floor(cam.x / 8) * 8); x < Math.min(20, cam.x + W); x += 8) {      // the road
    const n = Math.abs(x / 8 * 7919) % 5, w = x > -10 ? 5 : 9;
    box('#cbbf74', x, ROAD - w + n % 2, 8, w * 2 + n % 3); box('#dccf8c', x, ROAD - w + 2 + n % 2, 8, w * 2 - 4);
    if (n === 2) box('#c2b368', x + 3, ROAD - 2, 3, 1);
  }
  box('#7ba884', WORLD.x0 - 400, WORLD.y1, WORLD.x1 - WORLD.x0 + 800, 60);
}

// ---- trees --------------------------------------------------------------------
const TREES = [                      // minutes until the next stage; swings to fell; wood it gives
  {label: 'sapling', until: 6, hits: 1, wood: 1, r: 0, w: 5, h: 12},
  {label: 'young tree', until: 15, hits: 2, wood: 2, r: 4, w: 9, h: 28},
  {label: 'tree', until: 35, hits: 4, wood: 4, r: 5, w: 16, h: 46},
  {label: 'big tree', until: Infinity, hits: 6, wood: 8, r: 8, w: 25, h: 66},
];
const TREE_START = 230, TREE_MAX = 280, TREE_EVERY = [15, 45];      // seconds between new saplings
const treeStage = t => TREES.findIndex(s => (Date.now() - t.at) * SPEED / 60000 < s.until);
const treeRadius = t => TREES[treeStage(t)].r;
function sprout(age = 0) {           // one new tree somewhere free
  for (let tries = 0; tries < 60; tries++) {
    const x = Math.round(WORLD.x0 + 20 + Math.random() * (WORLD.x1 - WORLD.x0 - 40)), y = Math.round(WORLD.y0 + 60 + Math.random() * (WORLD.y1 - WORLD.y0 - 80));
    if (inYard(x, y) || onRoad(x, y) || inPond(x, y, 14) || builtAt(x, y) || builtAt(x - 8, y - 6) || builtAt(x + 8, y - 6) || farm.trees.some(t => Math.abs(t.x - x) < 22 && Math.abs(t.y - y) < 16) || farm.fires.some(f => Math.hypot(f.x - x, f.y - y) < 40)
      || Math.hypot(farm.x - x, farm.y - y) < 24 || PROPS.some(([, px, py, r]) => r && Math.hypot(px - x, py - y) < 14)) continue;
    farm.trees.push({x, y, kind: Math.floor(Math.random() * 3), at: Date.now() - age * 60000 / SPEED, hits: 0});
    return true;
  }
}
const ahead = (d = 14) => { const [dx, dy] = VEC[farm.dir]; return {x: farm.x + dx * d, y: farm.y - 2 + dy * (d - 2)}; };
const holds = id => farm.bag[farm.slot]?.id === id;
function facedTree() {
  const p = ahead();
  return farm.trees.map(t => [Math.hypot(t.x - p.x, t.y - 2 - p.y), t]).filter(([d, t]) => d < 9 + treeRadius(t)).sort((a, b) => a[0] - b[0])[0]?.[1];
}
let falling = [];
function chopHit(t) {
  const s = TREES[treeStage(t)], leaves = [['#b7dc9c', '#8fbf92'], ['#b9e3d2', '#7fb9a4'], ['#fbc3c6', '#ee9aa8']][t.kind];
  t.hits++; t.shake = .25; burst(t.x, t.y - s.h * .6, leaves, 6, 5); burst(t.x, t.y - 6, ['#c99a78', '#f3dcb4'], 4, 25);
  if (t.hits < s.hits) return;
  farm.trees.splice(farm.trees.indexOf(t), 1); falling.push({...t, stage: TREES.indexOf(s), t: 0});
  burst(t.x, t.y - s.h * .5, leaves, 16, 30);
  collect('good:wood', s.wood); notes.push({x: t.x, y: t.y - 10, t: 0, id: 'good:wood', n: s.wood}); changed();
}

// ---- campfires ----------------------------------------------------------------
const FIRE_WOOD = 3, FIRE_START = 120, FIRE_LOG = 60, FIRE_MAX = 300, WARM = 46;      // wood to build one; seconds of burning; how near you must be to cook
const nearFire = () => farm.fires.find(f => f.fuel > 0 && Math.hypot(f.x - farm.x, f.y - farm.y) < WARM);
function facedFire() { const p = ahead(); return farm.fires.find(f => Math.hypot(f.x - p.x, f.y - 2 - p.y) < 13); }
function fireSpot() {                // where a new campfire would go, or null
  const p = ahead(20), x = Math.round(p.x), y = Math.round(p.y + 2);
  const bad = x < WORLD.x0 + 14 || x > WORLD.x1 - 14 || y < WORLD.y0 + 30 || y > WORLD.y1 - 12 || inPond(x, y, 12) || x > 48 && x < 272 && y > 44 && y < 154 || Math.hypot(x - BOX.x, y - BOX.y) < 26 || onRoad(x, y) || inShop(x, y, 14) || Math.abs(x - SHOP.x) < 40 && Math.abs(y - SHOP.y) < 18 || [[-10, -4], [10, -4], [-10, 5], [10, 5], [0, 0]].some(([a, b]) => builtAt(x + a, y + b))
    || farm.trees.some(t => Math.hypot(t.x - x, t.y - y) < 14) || farm.fires.some(f => Math.hypot(f.x - x, f.y - y) < 24) || PROPS.some(([, px, py, r]) => r && Math.hypot(px - x, py - y) < 13);
  return bad ? null : {x, y};
}
function useFire(f) {
  if (holds('good:wood')) {
    if (f.fuel > FIRE_MAX - FIRE_LOG / 2) return tell('It has plenty of wood');
    take(farm.bag, 'good:wood', 1); if (f.fuel <= 0) tell('The fire is burning again'); f.fuel = Math.min(FIRE_MAX, Math.max(0, f.fuel) + FIRE_LOG);
    burst(f.x, f.y - 8, ['#ffcf9a', '#f0a04f', '#f2dc84'], 8, 30); return changed();
  }
  if (holds('tool:axe')) { farm.fires.splice(farm.fires.indexOf(f), 1); collect('tool:fire', 1); return changed(); }
  openStore('craft');
}
function placeFire() {
  const p = fireSpot();
  if (!p) return tell('There is no room for a campfire here');
  take(farm.bag, 'tool:fire', 1); farm.fires.push({...p, fuel: FIRE_START}); burst(p.x, p.y - 6, ['#ffcf9a', '#f0a04f'], 8, 30); changed();
}
function worldUpdate(dt) {
  if ((farm.nextTree -= dt) < 0) { farm.nextTree = between(...TREE_EVERY); if (farm.trees.length < TREE_MAX) sprout(); }
  for (const t of farm.trees) if (t.shake > 0) t.shake -= dt;
  falling = falling.filter(t => (t.t += dt) < .7);
  for (const f of farm.fires) if (f.fuel > 0 && (f.fuel -= dt) <= 0) { f.fuel = 0; tell('A campfire went out'); burst(f.x, f.y - 8, ['#b9b3c4', '#dcd3df'], 8, 20); changed(); }
}

// ---- drawing ------------------------------------------------------------------
function drawTree(t, stage, now) {
  const wob = t.shake > 0 ? Math.round(Math.sin(now / 20) * 1.5) : 0, s = TREES[stage];
  const behind = farm.y < t.y - 2 && farm.y > t.y - s.h - 2 && Math.abs(farm.x - t.x) < s.w + 4 && stage > 1;      // you can see yourself behind it
  if (stage) { box('rgba(92,79,145,.18)', t.x - s.w * .7, t.y - 2, s.w * 1.4, 4); box('rgba(92,79,145,.18)', t.x - s.w * .5, t.y + 2, s.w, 1); }
  g.globalAlpha = t.t !== undefined ? 1 - t.t / .7 : behind ? .5 : 1;
  g.drawImage(art.trees, stage * 64, t.kind * 72, 64, 72, t.x - 32 + wob, t.y - 70 + (t.t ? Math.round(t.t * 14) : 0), 64, 72);
  g.globalAlpha = 1;
}
function drawFire(f, now) {
  const lit = f.fuel > 0, low = f.fuel < 40;
  if (lit) for (const [r, a] of [[34, .10], [24, .12], [14, .14]]) {      // glow on the ground
    const R = r + Math.round(Math.sin(now / 160 + r) * 1.2) - (low ? 6 : 0); g.fillStyle = `rgba(255,190,90,${a})`;
    for (let y = -R; y <= R; y += 2) { const w = Math.round(Math.sqrt(Math.max(0, R * R - y * y))); g.fillRect(f.x - w, f.y - 3 + Math.round(y * .6), w * 2, 1); g.fillRect(f.x - w, f.y - 2 + Math.round(y * .6), w * 2, 1); }
  }
  g.drawImage(art.fire, (lit ? (low ? 4 : 0) + Math.floor(now / 130) % 4 : 8) * 24, 0, 24, 28, f.x - 12, f.y - 25, 24, 28);
  if (!lit && now % 2400 < 1500) for (let i = 0; i < 2; i++) box('rgba(240,238,245,.7)', f.x - 1 + Math.round(Math.sin(now / 300 + i * 2) * 2), f.y - 12 - Math.floor(now % 1500 / 100) - i * 4, 2, 2);
  if (Math.hypot(f.x - farm.x, f.y - farm.y) < 60) bar(f.fuel / FIRE_MAX, f.x, f.y - 33, ...(low ? ['#dd5b6d', '#f7a3ab'] : ['#f0a04f', '#ffcf9a']));
}
function drawTool() {                // the axe or hoe while it swings
  const [dx] = VEC[farm.dir], up = column(ACTS[act.name].seq, act.t) === 10, x = Math.round(farm.x), y = Math.round(farm.y);
  g.save(); g.translate(x + (dx || 1) * (up ? 7 : 11), y - (up ? 18 : 10)); if (dx < 0) g.scale(-1, 1); if (!up) g.rotate(Math.PI / 2);
  icon(g, act.name === 'chop' ? 'tool:axe' : 'tool:hoe', -8, -8); g.restore();
}
function edgeMark(tx, ty, paint, c = '#ee6f5a') {      // a small sign at the edge of the screen for something out of sight
  const x = tx - cam.x, y = ty - cam.y;
  if (x > -50 && x < W + 50 && y > -50 && y < H + 50) return;
  const X = Math.round(Math.max(16, Math.min(W - 16, x))), Y = Math.round(Math.max(32, Math.min(H - 44, y)));
  box(INK, X - 10, Y - 9, 20, 17); box('#fffdf0', X - 9, Y - 8, 18, 15); paint(X, Y);
  const a = Math.atan2(y - Y, x - X), ax = Math.round(X + Math.cos(a) * 13), ay = Math.round(Y + Math.sin(a) * 12);
  box(INK, ax - 2, ay - 2, 5, 5); box(c, ax - 1, ay - 1, 3, 3);
}
function drawEdges() {               // the way home, and to animals that have wandered off
  edgeMark(BOX.x, BOX.y - 10, (X, Y) => g.drawImage(art.box, 0, 0, 28, 22, X - 7, Y - 7, 14, 11));
  for (const a of farm.animals) if (strayed(a)) edgeMark(a.x, a.y - 8, (X, Y) => a.kind === 'cow' ? g.drawImage(art.animals, 0, 48, 32, 24, X - 8, Y - 7, 16, 12) : g.drawImage(art.animals, 8, 7, 16, 16, X - 7, Y - 8, 14, 14), '#e8c95a');
}
