// Things lying on the grass: Q drops them, standing on them for a second picks them up, hungry rabbits eat them.
const PICK_UP = 1, REACH = 12;       // seconds, pixels
const HUNGRY = 85, SMELL = 45;       // a rabbit goes for food below this mood; a sleeping one only smells food this close

function dropItem(id, n, dist = 17) {
  const [dx, dy] = VEC[farm.dir];
  let x = clampX(farm.x + dx * dist, 10), y = clampY(farm.y + dy * dist);
  ({x, y} = pushOut({x, y}));                      // never into the water
  const same = farm.ground.find(s => s.id === id && Math.hypot(s.x - x, s.y - y) < 9);
  if (same) { same.n += n; same.t = 0; }
  else farm.ground.push({id, n, x, y, t: 0, away: Math.hypot(farm.x - x, farm.y - y) > REACH});
  return true;
}
function dropFrom(slots, i, all) {
  const s = slots[i];
  if (!s) return;
  const n = all ? s.n : 1;
  s.n -= n; if (!s.n) slots[i] = null;
  dropItem(s.id, n); changed();
}
function dropKey(all) {              // the selected slot, or whatever the open window points at
  if ($('store').hidden) return dropFrom(farm.bag, farm.slot, all);
  if (farm.hand) { const s = farm.hand, n = all ? s.n : 1; s.n -= n; if (!s.n) farm.hand = null; dropItem(s.id, n); return changed(); }
  for (const {name, els, from} of cursorRows()) els.forEach((b, i) => { if (farm[name] && (cursor.on ? b.matches('.cursor') : b.matches(':hover'))) dropFrom(farm[name], from + i, all); });
}
function groundUpdate(dt) {
  for (const s of [...farm.ground]) {
    const on = Math.hypot(farm.x - s.x, farm.y - s.y) <= REACH;
    if (!on) { s.away = true; s.t = 0; continue; }
    if (!s.away || !farm.bag.some(b => !b || b.id === s.id)) { s.t = 0; continue; }      // just dropped here, or no room
    if ((s.t += dt) < PICK_UP) continue;
    give(farm.bag, s.id, s.n); farm.ground.splice(farm.ground.indexOf(s), 1);
    burst(s.x, s.y - 6, ['#fffdf0', '#f2dc84'], 6, 25); changed();
  }
}

// ---- rabbits eating ---------------------------------------------------------
function findMeal(h) {
  const mood = farm.helpers[h.id].mood, far = asleep(h.id) ? SMELL : Infinity;
  if (mood >= HUNGRY) return null;
  return farm.ground.filter(s => ['veg', 'fish', 'food'].includes(split(s.id).type) && crew.filter(o => o !== h && o.meal?.item === s).length < s.n && Math.hypot(s.x - h.x, s.y - h.y) < far)
    .sort((a, b) => mealMood(h, b.id) - mealMood(h, a.id) || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] || null;
}
function mealUpdate(h, dt) {         // true while the rabbit is busy with food
  if (h.job) return false;
  if (h.meal && !farm.ground.includes(h.meal.item)) h.meal = null;      // someone took it
  if (!h.meal) {
    const item = findMeal(h);
    if (!item) return false;
    h.meal = {item, t: 0, side: h.x > item.x ? 1 : -1}; h.play = null;
  }
  const m = h.meal, s = m.item;
  if (!m.there) { const to = pushOut({x: clampX(s.x + m.side * 11), y: s.y}); m.there = walkTo(h, to.x, to.y, dt); return true; }
  h.dir = h.x > s.x ? 'left' : 'right';
  m.t += dt;
  if (Math.random() < dt * 8) bits.push({x: s.x - 3 + Math.random() * 6, y: s.y - 6, vx: Math.random() * 30 - 15, vy: -25, life: .35, c: '#f0c98a'});
  if (m.t > 1.8) {
    if (!--s.n) farm.ground.splice(farm.ground.indexOf(s), 1);
    h.meal = null; h.rest = .5; eat(h, s.id); changed();
  }
  return true;
}
function drawGround(s) {
  const x = Math.round(s.x), y = Math.round(s.y), eaten = crew.some(h => h.meal?.there && h.meal.item === s);
  box('rgba(92,79,145,.2)', x - 6, y - 1, 12, 2);
  icon(g, s.id, x - 8 + (eaten ? Math.round(Math.sin(performance.now() / 60)) : 0), y - 14);
  if (s.n > 1) { const w = String(s.n).length * 4 + 1; box('#fffdf0', x + 5, y - 5, w, 7); digits(s.n, x + 6, y - 4, INK); }
}
