// Chickens and cows. They wander off unless fenced in, live from the troughs, and follow you while you hold a vegetable.
const ANIMALS = {                    // walk in pixels a second; make, eats, drinks in seconds of play; bite = what one vegetable fills
  chicken: {label: 'Chicken', price: 40, walk: 16, make: 120, gives: 'good:henegg', eats: 420, drinks: 420, bite: 40, r: 3, row: 0, tall: 16},
  cow: {label: 'Cow', price: 120, walk: 11, make: 240, gives: 'good:milk', eats: 300, drinks: 300, bite: 30, r: 5, row: 2, tall: 20},
};
const PRODUCE = {henegg: 'chicken', milk: 'cow'};      // who gives what
const ANIMAL_MAX = 16, LURE = 60, TROUGH_NEAR = 170, SIP = 50;
const owns = kind => farm.animals.some(a => a.kind === kind);
const starving = a => a.food <= 0 ? 'trough' : a.water <= 0 ? 'water' : null;
function addAnimal(kind) {
  const x = SHOP.x - 30 + farm.animals.length % 5 * 15;
  farm.animals.push({id: farm.nextAnimal = (farm.nextAnimal || 0) + 1, kind, x, y: SHOP.y + 13, food: 80, water: 80, made: 0, ready: false, left: false, rest: 2, t: 0, eat: 0, go: null, stuck: 0});
}
function animalBlocked(x, y, r) {
  return x < WORLD.x0 + 12 || x > WORLD.x1 - 12 || y < WORLD.y0 + 30 || y > WORLD.y1 - 10 || inPond(x, y, 5) || solidAt(x - r, y) || solidAt(x + r, y) || inShop(x, y, r) || Math.abs(x - BOX.x) < 16 + r && y > BOX.y - 14 && y < BOX.y + 3
    || farm.fires.some(f => Math.abs(x - f.x) < 12 + r && Math.abs(y - f.y) < 7) || farm.trees.some(t => Math.abs(x - t.x) < 14 && Math.abs(y - t.y) < 5 && treeRadius(t) && Math.abs(x - t.x) < treeRadius(t) + r);
}
function troughFor(a) {              // where to eat or drink next, or null
  const kind = a.water < a.food ? 'water' : 'trough', {r} = ANIMALS[a.kind];
  if (Math.min(a.food, a.water) > 65) return null;
  let best = null;
  for (const b of farm.built) {
    if (b.kind !== kind || !(kind === 'water' ? b.level : b.items.length)) continue;
    const m = middle(b), slide = Math.max(-10, Math.min(10, a.x - m.x));
    for (const [x, y] of [[m.x + slide, m.y - 11], [m.x + slide, m.y + 13], [m.x - 18 - r, m.y], [m.x + 18 + r, m.y]]) {
      const d = Math.hypot(x - a.x, y - a.y);
      if (d < TROUGH_NEAR && (!best || d < best.d) && !animalBlocked(x, y, r)) best = {x, y, d, tile: `${b.c},${b.r}`, wait: 14};
    }
  }
  return best;
}
function animalStep(a, x, y, dt, speed) {      // true once there
  const k = ANIMALS[a.kind], dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), step = speed * dt;
  if (d <= step) return true;
  if (Math.abs(dx) > 1) a.left = dx < 0;
  const free = animalBlocked(a.x, a.y, k.r), nx = a.x + dx / d * step, ny = a.y + dy / d * step, ox = a.x, oy = a.y;      // something was put on top of it: let it out
  if (free || !animalBlocked(nx, a.y, k.r)) a.x = nx;
  if (free || !animalBlocked(a.x, ny, k.r)) a.y = ny;
  a.stuck = Math.hypot(a.x - ox, a.y - oy) < step * .3 ? a.stuck + dt : 0;
  a.t += dt * 1000 * speed / 14; a.walks = true;
  return false;
}
function layEgg(a) {
  const same = farm.ground.find(s => s.id === 'good:henegg' && Math.hypot(s.x - a.x, s.y - a.y) < 22);      // into the nest that is already there
  if (same) same.n++; else farm.ground.push({id: 'good:henegg', n: 1, x: a.x + (a.left ? 5 : -5), y: a.y + 1, t: 0, away: true});
  burst(a.x, a.y - 8, ['#fffaf0', '#f2dc84'], 6, 25);
}
function animalUpdate(a, dt) {
  const k = ANIMALS[a.kind];
  a.food = Math.max(0, a.food - dt * 100 / k.eats); a.water = Math.max(0, a.water - dt * 100 / k.drinks);
  a.walks = false; a.blink = (a.blink || 0) + dt;
  if (!starving(a) && !a.ready && (a.made += dt) >= k.make) { a.made = 0; if (a.kind === 'cow') a.ready = true; else layEgg(a); }
  if (act?.animal === a) return;
  if (a.eat > 0) { a.eat -= dt; return; }
  const near = Math.hypot(farm.x - a.x, farm.y - a.y);
  if (near < LURE && split(farm.bag[farm.slot]?.id).type === 'veg') {      // follows the vegetable
    a.go = null; a.rest = 1.5; a.left = farm.x < a.x;
    if (near > 20) animalStep(a, farm.x, farm.y, dt, k.walk * 2.6);
    return;
  }
  if (!a.go) {
    if ((a.rest -= dt) > 0) return;
    const angle = Math.random() * Math.PI * 2, far = 20 + Math.random() * 45;
    a.go = troughFor(a) || {x: a.x + Math.cos(angle) * far, y: a.y + Math.sin(angle) * far * .8, wait: 8}; a.stuck = 0;
  }
  const there = animalStep(a, a.go.x, a.go.y, dt, k.walk * (a.go.tile ? 1.5 : 1));
  if (!there && a.stuck < .6 && (a.go.wait -= dt) > 0) return;
  const b = there && a.go.tile && tiles.get(a.go.tile);
  a.go = null; a.rest = 1.5 + Math.random() * 4;
  if (!b) return;
  if (b.kind === 'water' && b.level > 0) { b.level--; a.water = Math.min(100, a.water + SIP); a.eat = 1.8; }
  if (b.kind === 'trough' && b.items.length) { b.items.shift(); a.food = Math.min(100, a.food + k.bite); a.eat = 1.8; }
  if (a.eat > 0) { a.left = middle(b).x < a.x; a.rest = .8; }
}
const facedCow = () => { const p = ahead(10); return farm.animals.filter(a => a.ready && Math.abs(a.x - p.x) < 16 && Math.abs(a.y - p.y) < 13).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; };
function milk(a) {
  act = {name: 'milk', t: 0, animal: a, then: () => { a.ready = false; a.made = 0; collect('good:milk', 1); notes.push({x: a.x, y: a.y - 18, t: 0, id: 'good:milk', n: 1}); }};
}

// ---- drawing
function drawAnimal(a, now) {
  const k = ANIMALS[a.kind], x = Math.round(a.x), y = Math.round(a.y), w = a.kind === 'cow' ? 22 : 10;
  box('rgba(92,79,145,.18)', x - w / 2, y - 1, w, 3);
  const col = a.eat > 0 ? (Math.floor(a.eat * 3.5) % 2 ? 3 : 0) : a.walks ? 1 + Math.floor(a.t / 170) % 2 : a.blink % 3.4 < .15 ? 4 : 0;
  g.drawImage(art.animals, col * 32, (k.row + (a.left ? 1 : 0)) * 24, 32, 24, x - 16, y - 22, 32, 24);
}
function drawNeed(a, now) {          // a bubble over an animal that wants something
  const id = a.ready ? 'good:milk' : starving(a) && 'tool:' + starving(a);
  if (!id) return;
  const x = Math.round(a.x), y = Math.round(a.y) - ANIMALS[a.kind].tall - 24 - Math.floor(now / 500) % 2, c = a.ready ? INK : '#b94560';
  box(c, x - 10, y, 20, 19); box('#fffdf0', x - 9, y + 1, 18, 17); box(c, x - 1, y + 19, 3, 1); icon(g, id, x - 8, y + 1);
}
const strayed = a => !farm.built.some(b => b.kind !== 'fence' && Math.hypot(middle(b).x - a.x, middle(b).y - a.y) < TROUGH_NEAR);
