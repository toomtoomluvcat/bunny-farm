// Starts the game and runs it.
const PICTURES = ['meadow', 'props', 'owner', 'crops', 'soil', 'box', 'food', 'ball', 'nap', 'fish', 'pond', 'goods', 'trees', 'fire', 'animals', 'shop', ...[KEEPER.id, ...HELPERS.map(h => h.id), ...Object.keys(VISITORS)].map(n => 'rabbit_' + n)];
const loadPicture = name => new Promise((ok, no) => { const i = art[name] = new Image; i.onload = ok; i.onerror = () => no(name); i.src = `assets/${name}.png`; });
function update(dt) {
  bits = bits.filter(b => (b.life -= dt) > 0);
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 160 * dt; }
  notes = notes.filter(n => (n.t += dt) < 1.6);
  for (const h of crew) helperUpdate(h, dt);
  groundUpdate(dt); guestUpdate(dt); worldUpdate(dt);
  for (const a of farm.animals) animalUpdate(a, dt);
  if (act?.name === 'fish') return fishUpdate(dt);
  if (act) {
    const a = ACTS[act.name];
    act.t += dt * 1000;
    if (act.name === 'water' && act.t > 220 && act.t < 1000) pour(act.at || PLOTS[act.plot]);
    if (!act.done && act.t >= a.at) { act.done = true; if (act.tree) chopHit(act.tree); else if (act.then) { act.then(); changed(); } else finish(act); }
    if (act.t >= length(a.seq)) { act = null; me.anim = IDLE; me.t = 0; }
    return;
  }
  const {dx, dy, dir, run} = walking(), anim = dir ? WALK : IDLE;
  if (anim !== me.anim) { me.anim = anim; me.t = dir ? 100 : 0; }
  me.t += dt * 1000 * (run ? 1.6 : 1);
  if (!dir) return;
  farm.dir = dir;
  const step = (run ? OWNER.run : OWNER.walk) * dt / Math.hypot(dx, dy);
  if (!blocked(farm.x + dx * step, farm.y)) farm.x += dx * step;
  if (!blocked(farm.x, farm.y + dy * step)) farm.y += dy * step;
}
let last = 0, tick = 0;
function loop(now) {
  if (now - tick > 1000) { tick = now; paintMoods(); save(); if (storeMode) paintStore(); }
  update(Math.min(.05, (now - last) / 1000)); last = now; draw(now); requestAnimationFrame(loop);
}
startFarm(); touchPanel();
addEventListener('resize', fit); fit();
addEventListener('pagehide', save);
Promise.all(PICTURES.map(loadPicture)).then(() => { panel(); requestAnimationFrame(loop); }, name => $('hint').textContent = `Could not load assets/${name}.png`);
