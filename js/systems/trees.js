// Trees grow, get chopped and sprout again.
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
