// Things built from wood that stand on a 16-pixel grid: fences (any piece opens as a gate), food troughs and water troughs.
const GRID = 16;
const BUILDS = {fence: {w: 1}, trough: {w: 2, holds: 12}, water: {w: 2, holds: 10}};      // holds = vegetables, or drinks
const isBuild = id => split(id).type === 'tool' && !!BUILDS[split(id).kind];
let tiles = new Map();               // 'c,r' -> what stands there
function retile() { tiles = new Map(farm.built.flatMap(b => Array.from({length: BUILDS[b.kind].w}, (_, i) => [`${b.c + i},${b.r}`, b]))); }
const builtAt = (x, y) => tiles.get(`${Math.floor(x / GRID)},${Math.floor(y / GRID)}`);
const solidAt = (x, y) => { const b = builtAt(x, y); return !!b && !b.open; };
const middle = b => ({x: (b.c + BUILDS[b.kind].w / 2) * GRID, y: (b.r + .5) * GRID});
const facedBuild = () => { const p = ahead(12); return builtAt(p.x, p.y); };
const overlaps = (c, r, w, x, y, dx = 0, dy = 0) => x > c * GRID - dx && x < (c + w) * GRID + dx && y > r * GRID - dy && y < (r + 1) * GRID + dy;

function buildSpot(kind) {           // the squares in front of the owner: {c, r, w, ok}
  const [dx, dy] = VEC[farm.dir], {w} = BUILDS[kind], c = Math.floor(farm.x / GRID) + (dx < 0 ? -w : dx), r = Math.floor(farm.y / GRID) + dy;
  const hits = (x, y, dx, dy) => overlaps(c, r, w, x, y, dx, dy);
  const x0 = c * GRID, x1 = (c + w) * GRID, y0 = r * GRID, y1 = y0 + GRID;
  const bad = x0 < WORLD.x0 + 8 || x1 > WORLD.x1 - 8 || y0 < WORLD.y0 + 26 || y1 > WORLD.y1 - 8 || x1 > 57 && x0 < 273 && y1 > 45 && y0 < 154
    || x0 < 40 && y1 > ROAD - 12 && y0 < ROAD + 12 || Math.abs((x0 + x1) / 2 - SHOP.x) < 42 + w * 8 && y0 < SHOP.y + 16 && y1 > SHOP.y - 40
    || hits(BOX.x, BOX.y - 6, 18, 12) || hits(farm.x, farm.y) || farm.animals.some(a => hits(a.x, a.y, 5, 3)) || farm.trees.some(t => hits(t.x, t.y, 5, 3)) || farm.fires.some(f => hits(f.x, f.y, 10, 5))
    || PROPS.some(([, x, y, s]) => s && hits(x, y, s, 3)) || Array.from({length: w}, (_, i) => i).some(i => tiles.has(`${c + i},${r}`) || inPond((c + i + .5) * GRID, (r + .5) * GRID, 7));
  return {c, r, w, ok: !bad};
}
function placeBuild(id) {
  const {kind} = split(id), s = buildSpot(kind);
  if (!s.ok) return tell(`There is no room for a ${plainName(id).toLowerCase()} here`);
  take(farm.bag, id, 1); farm.built.push({kind, c: s.c, r: s.r, ...(kind === 'trough' ? {items: []} : kind === 'water' ? {level: 0} : {})});
  retile(); burst((s.c + s.w / 2) * GRID, (s.r + .7) * GRID, ['#c99a78', '#dcb48f'], 6, 20); changed();
}
function useBuild(b) {
  const {holds: room} = BUILDS[b.kind], at = middle(b);
  if (holds('tool:axe')) {           // take it back, with whatever was inside
    farm.built.splice(farm.built.indexOf(b), 1); retile(); collect('tool:' + b.kind, 1);
    for (const id of b.items || []) collect(id, 1);
    burst(at.x, at.y, ['#c99a78', '#dcb48f'], 8, 30); return changed();
  }
  if (b.kind === 'fence') {
    if (b.open && [farm, ...farm.animals].some(o => overlaps(b.c, b.r, 1, o.x, o.y, 5))) return tell('Something is standing in the gate');
    b.open = !b.open; return changed();
  }
  if (b.kind === 'water') {
    if (b.level >= room) return tell('It is full of water');
    act = {name: 'water', t: 0, at, then: () => { b.level = room; }}; return;
  }
  const s = farm.bag[farm.slot];
  if (split(s?.id).type !== 'veg') return tell('Hold a vegetable, rice or wheat to put it in');
  const n = Math.min(fast ? s.n : 1, room - b.items.length);
  if (!n) return tell('The trough is full');
  b.items.push(...Array(n).fill(s.id)); take(farm.bag, s.id, n); changed();
}
function buildHint(b) {
  if (holds('tool:axe')) return `Press E to pick up the ${plainName('tool:' + b.kind).toLowerCase()}`;
  if (b.kind === 'fence') return b.open ? 'Press E to close the gate' : 'Press E to open it like a gate';
  if (b.kind === 'water') return b.level < BUILDS.water.holds ? 'Press E to fill it with water' : 'It is full of water';
  return b.items.length >= BUILDS.trough.holds ? 'The trough is full' : split(farm.bag[farm.slot]?.id).type === 'veg' ? 'Press E to put one in, Shift+E for all' : 'Hold a vegetable to put it in';
}

// ---- drawing
const FEED = {carrot: '#f4a56a', daikon: '#ffffff', pumpkin: '#f0a04f', strawberry: '#e8616f', corn: '#f2dc74', rice: '#fbeec0', wheat: '#ffc97a', tomato: '#e8616f'};
function drawBuild(b) {
  const x = b.c * GRID, y = b.r * GRID;
  if (b.kind !== 'fence') {
    box('rgba(92,79,145,.18)', x + 1, y + 13, 30, 3);
    box(INK, x + 1, y + 2, 30, 12); box('#dcb48f', x + 2, y + 3, 28, 1); box('#7d5342', x + 3, y + 4, 26, 4); box('#c99a78', x + 2, y + 8, 28, 5); box('#a97a62', x + 2, y + 12, 28, 1);
    box(INK, x + 4, y + 14, 3, 2); box(INK, x + 25, y + 14, 3, 2);
    if (b.kind === 'water') { if (b.level > 0) { const d = Math.ceil(b.level / BUILDS.water.holds * 4); box('#8fc3e8', x + 3, y + 8 - d, 26, d); box('#d8f0fb', x + 6, y + 8 - d, 7, 1); box('#d8f0fb', x + 18, y + 8 - d, 4, 1); } }
    else b.items.forEach((id, i) => { const X = x + 4 + i % 6 * 4, Y = y + 5 - Math.floor(i / 6) * 3; box(FEED[split(id).kind], X, Y, 3, 3); box('rgba(92,79,145,.3)', X, Y + 2, 3, 1); if (i % 2) box('#8fbf92', X + 1, Y - 1, 1, 1); });
    const at = middle(b), n = b.kind === 'water' ? b.level : b.items.length;
    if (Math.hypot(at.x - farm.x, at.y - farm.y) < 34) bar(n / BUILDS[b.kind].holds, at.x, y - 7, ...(b.kind === 'water' ? ['#7fb6e6', '#cbe8f8'] : ['#f0a04f', '#ffcf9a']));
    return;
  }
  const fence = (dc, dr) => { const o = tiles.get(`${b.c + dc},${b.r + dr}`); return o?.kind === 'fence' && !o.open; };
  const post = (X, Y = y) => { box(INK, X - 1, Y - 5, 5, 18); box('#c99a78', X, Y - 4, 3, 16); box('#dcb48f', X, Y - 4, 1, 16); box('#fbeec0', X, Y - 4, 3, 1); };
  const rail = (X, w) => { for (const Y of [y - 1, y + 5]) { box(INK, X, Y - 1, w, 4); box('#dcb48f', X, Y, w, 1); box('#a97a62', X, Y + 1, w, 1); } };
  if (b.open) { post(x + 1); post(x + 12); return; }
  const l = fence(-1, 0), r = fence(1, 0), u = fence(0, -1), d = fence(0, 1), alone = !l && !r && !u && !d;
  if (d) { box(INK, x + 6, y + 8, 4, 10); box('#c99a78', x + 7, y + 8, 2, 10); }
  if (l || alone) rail(x, 8);
  if (r || alone) rail(x + 8, 8);
  post(x + 6);
}
function drawSpot(id, now) {         // where the thing in your hand would go
  const s = buildSpot(split(id).kind), c = s.ok ? '#fffdf0' : '#dd5b6d', x = s.c * GRID, y = s.r * GRID, w = s.w * GRID;
  g.globalAlpha = .6 + Math.sin(now / 250) * .25;
  box(c, x, y, w, 1); box(c, x, y + GRID - 1, w, 1); box(c, x, y, 1, GRID); box(c, x + w - 1, y, 1, GRID); g.globalAlpha = 1;
}
