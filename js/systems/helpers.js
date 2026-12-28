// Rabbits find their own work.
// ---- helpers find their own work -------------------------------------------
const makeRabbit = (h, x = h.home.x, y = h.home.y) => ({...h, x, y, dir: 'down', anim: IDLE, t: h.home.y * 7, job: null, rest: 0, play: null, bored: 2, rests: 0});
let crew = [];                       // the rabbits on screen; filled by startFarm
const helper = id => crew.find(h => h.id === id);
function addRabbit(id, x, y) {       // fresh from the egg
  farm.rabbits.push(id); crew.push(makeRabbit(HELPERS.find(h => h.id === id), x, y));
  helperPanel(); hatPanel(); changed();
}
const taken = i => act?.plot === i || crew.some(o => o.job?.plot === i);
const emptyPlot = () => PLOTS.some((_, i) => farm.land[i] && !farm.plots[i] && !taken(i));
function findJob(h) {
  const pack = farm.helpers[h.id];
  if (pack.role === 'fish') return fishJob(h);
  let best = null, score = Infinity;
  PLOTS.forEach((p, i) => {
    const name = needs(i);
    if (name !== pack.role || taken(i) || name === 'plant' && !pack.seed.n || name === 'pull' && pack.load.length >= h.carry) return;
    // seconds until it would be done, nearest first
    const s = Math.hypot(p.x - h.x, p.y - h.y) / h.walk + h[name] / 1000;
    if (s < score) { score = s; best = {plot: i, name, kind: farm.plots[i]?.kind || pack.seed.kind, t: 0, side: h.x > p.x ? 1 : -1}; }
  });
  return best;
}
function walkTo(h, x, y, dt, speed = h.walk) {      // true once there
  const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy), step = speed * dt;
  if (d <= step) { h.x = x; h.y = y; return true; }
  h.x += dx / d * step; h.y += dy / d * step; pushOut(h, 2);
  h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  if (h.anim !== WALK) { h.anim = WALK; h.t = 100; }
  h.t += dt * 1000 * Math.max(.45, speed / 40);      // slow feet for slow rabbits
  return false;
}
function rest(h, dt) { if (h.anim !== IDLE) { h.anim = IDLE; h.t = 0; } h.t += dt * 1000; }
// at the box: put the harvest in, bring back seeds that have nowhere to go, take new ones
function boxKind() {               // the kind of seed there is most of, or null
  const [n, kind] = KINDS.map(k => [count(farm.box, 'seed:' + k), k]).sort((a, b) => b[0] - a[0])[0];
  return n ? kind : null;
}
function boxTrip(h) {
  const {load, seed, role} = farm.helpers[h.id];
  if (load.length >= h.carry || load.length && role !== 'pull' && role !== 'fish' || seed.n && role !== 'plant') return true;
  if (findJob(h)) return false;
  return load.length > 0 || role === 'plant' && (seed.n ? !emptyPlot() : emptyPlot() && !!boxKind());
}
function swapAtBox(h) {
  const pack = farm.helpers[h.id];
  if (pack.role === 'fish') h.rests = FISH_REST;
  pack.load = pack.load.filter(l => {      // keeps whatever does not fit
    if (l.seeds && give(farm.box, 'seed:' + l.kind, l.seeds)) l.seeds = 0;
    return l.seeds || !give(farm.box, (l.type || 'veg') + ':' + l.kind, 1);
  });
  if (pack.seed.n && (pack.role !== 'plant' || !emptyPlot()) && give(farm.box, 'seed:' + pack.seed.kind, pack.seed.n)) pack.seed.n = 0;
  const kind = boxKind();
  if (pack.role === 'plant' && !pack.seed.n && kind && emptyPlot()) pack.seed = {kind, n: take(farm.box, 'seed:' + kind, h.carry)};
  changed();
}
const SLEEP = [[30, 1100], [29, 300], [28, 500], [29, 300]];
function helperUpdate(h, dt) {
  const pack = farm.helpers[h.id], before = moodOf(h.id);
  pack.mood = Math.max(0, pack.mood - dt * 100 / (MOOD_MINUTES * 60));
  if (moodOf(h.id) !== before) changed();
  if (talkTo === h.id) h.meal = null;
  else if (mealUpdate(h, dt / Math.min(before.slow, 3.5))) return;
  if (asleep(h.id)) { h.job = h.play = null; h.dir = 'down'; if (h.anim !== SLEEP) { h.anim = SLEEP; h.t = 0; } h.t += dt * 1000; return; }
  if (talkTo === h.id) { h.dir = 'down'; h.play = null; if (h.job) h.job.there = false; return rest(h, dt); }   // stops to listen
  h.rests = before.slow > 1 ? 0 : h.rests - dt;
  dt /= before.slow;                  // sad rabbits do everything more slowly
  // someone else got there first
  if (h.job && !h.job.box && h.job.name !== 'fish' && (needs(h.job.plot) !== h.job.name || act?.plot === h.job.plot)) { h.job = null; h.rest = .6; }
  if (!h.job) {
    if ((h.rest -= dt) > 0) return rest(h, dt);
    h.job = boxTrip(h) ? {box: true, t: 0} : findJob(h);
    if (!h.job) {
      if (before.slow > 1) h.play = null;        // too sad to play
      if (h.play) return playUpdate(h, dt);
      if (walkTo(h, h.home.x, h.home.y, dt)) { h.dir = 'down'; rest(h, dt); if ((h.bored -= dt) < 0 && before.slow === 1) startPlay(h); }
      return;
    }
    h.play = null; h.bored = 2;
  }
  if (h.job.name === 'fish') return fishWork(h, dt);
  const j = h.job, p = PLOTS[j.plot];
  if (j.box) {
    if (!j.there) { j.there = walkTo(h, BOX.x - 18 + crew.indexOf(h) * 12, BOX.y + 7, dt); return; }
    h.dir = 'up'; j.t += dt * 1000;
    if (j.t > 900) { swapAtBox(h); h.job = null; h.rest = .3; }
    return;
  }
  if (!j.there) { j.there = walkTo(h, p.x + j.side * 13, p.y + 4, dt); return; }
  h.dir = j.side < 0 ? 'right' : 'left';
  j.t += dt * 1000;
  if (j.name === 'water' && j.t > 300 && j.t < h.water - 300) pour(p);
  if (j.t >= h[j.name]) { finish(j, pack); h.job = null; h.rest = .5; }
}
function helperColumn(h) {
  const j = h.job;
  if (h.meal?.there) return column([[10, 160], [11, 160], [12, 200], [11, 160]], h.meal.t * 1000);
  if (!j?.there) return column(h.anim, h.t);
  if (j.box) return j.t < 450 ? 10 : 11;
  if (j.name === 'fish') return h.fish - j.t < 600 ? 15 : Math.floor(j.t / 900) % 5 === 4 ? 0 : 10;
  if (j.name === 'plant') return column([[10, 700], [11, 400], [12, 900], [13, 400]], j.t);
  if (j.name === 'water') return j.t < 300 ? 6 : j.t > h.water - 300 ? 9 : 7 + Math.floor(j.t / 200) % 2;
  return column([[14, 420], [15, 160]], j.t);
}
