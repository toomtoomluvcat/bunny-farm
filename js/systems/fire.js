// Campfires burn wood and cook food.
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
