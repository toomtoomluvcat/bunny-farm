// The pond, its fish, and fishing for the owner and the rabbits.
const FISH = {       // weight: how common it is
  minnow: {label: 'Minnow', weight: 26},
  bluegill: {label: 'Bluegill', weight: 20},
  carp: {label: 'Carp', weight: 17},
  trout: {label: 'Trout', weight: 13},
  catfish: {label: 'Catfish', weight: 10},
  goldfish: {label: 'Goldfish', weight: 7},
  puffer: {label: 'Pufferfish', weight: 5},
  koi: {label: 'Koi', weight: 2},
};
const POND = {x: 304, y: 96, rx: 30, ry: 40};             // also in tools/build_farm.py
const SPOTS = [{x: 271, y: 76}, {x: 270, y: 119}, {x: 266, y: 97}];      // where rabbits stand
const CATCH = 0.2;                                        // chance that a try lands a fish; a rabbit's own luck replaces it
const BITE = [4000, 10000], HOOK = 1100, LAND = 550;       // ms: wait for a bite, time to press E, pulling it out
const FISH_REST = 20;                                     // seconds a rabbit takes off after each delivery

const PONDS = [POND, {x: -360, y: -190}, {x: 640, y: -230}, {x: 730, y: 370}, {x: -330, y: 390}, {x: 180, y: 430}, {x: 160, y: -290}];      // all the same shape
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
function pickFish() {
  let n = Math.random() * Object.values(FISH).reduce((a, f) => a + f.weight, 0);
  for (const k in FISH) if ((n -= FISH[k].weight) < 0) return k;
  return 'minnow';
}

// ---- the owner --------------------------------------------------------------
const facesPond = () => { const [dx, dy] = VEC[farm.dir]; return inPond(farm.x + dx * 14, farm.y - 2 + dy * 12); };
function castLine() {
  const [dx, dy] = VEC[farm.dir];
  act = {name: 'fish', t: 0, bite: BITE[0] + Math.random() * (BITE[1] - BITE[0]), x: farm.x + dx * 26, y: farm.y - 2 + dy * 20};
}
const biting = () => act?.name === 'fish' && !act.kind && act.t >= act.bite;
function reel() {
  if (act.kind) return;
  if (!biting()) { act = null; return tell('Too early!'); }
  if (Math.random() >= CATCH) { burst(act.x, act.y, ['#cbe8f8', '#7fb6e6'], 5, 20); act = null; return tell('It slipped off the hook!'); }
  act.kind = pickFish(); act.t = 0; burst(act.x, act.y, ['#cbe8f8', '#ffffff', '#7fb6e6'], 8, 35);
}
function fishUpdate(dt) {
  if (!act.kind && (held.length || talkTo || !$('store').hidden)) { act = null; return; }      // walking away reels in
  act.t += dt * 1000;
  if (act.kind) {
    if (act.t < LAND) return;
    const {kind} = act;
    act = null; me.anim = IDLE; me.t = 0;
    collect('fish:' + kind, 1); notes.push({x: farm.x, y: farm.y - 26, t: 0, id: 'fish:' + kind});
    tell(`You caught a ${FISH[kind].label.toLowerCase()}!`); changed();
  } else if (act.t > act.bite + HOOK) { act = null; tell('It got away...'); }
}

// ---- rabbits ----------------------------------------------------------------
function fishJob(h) {
  if (!h.fish || h.rests > 0 || farm.helpers[h.id].load.length >= h.carry) return null;
  const spot = SPOTS.find(s => !crew.some(o => o !== h && o.job?.spot === s));
  return spot ? {name: 'fish', spot, t: 0} : null;
}
function fishWork(h, dt) {
  const j = h.job, pack = farm.helpers[h.id];
  if (!j.there) { j.there = walkTo(h, j.spot.x, j.spot.y, dt); return; }
  h.dir = 'right'; j.t += dt * 1000;
  if (j.t < h.fish) return;
  h.job = null; h.rest = .8;
  if (Math.random() >= (h.luck || CATCH)) return burst(h.x + 24, h.y - 2, ['#cbe8f8', '#7fb6e6'], 4, 15);      // nothing this time
  const kind = pickFish();
  pack.load.push({type: 'fish', kind, seeds: 0});
  burst(h.x + 24, h.y - 2, ['#cbe8f8', '#ffffff', '#7fb6e6'], 6, 30);
  notes.push({x: h.x, y: h.y - 26, t: 0, id: 'fish:' + kind});
  changed();
}

// ---- drawing ----------------------------------------------------------------
function drawPond(now, p) {
  g.save(); g.translate(p.x - POND.x, p.y - POND.y);
  g.drawImage(art.pond, 266, 48);
  for (let i = 0; i < 5; i++) {      // shadows under the water
    const a = now / (3800 + i * 700) * (i % 2 ? 1 : -1) + i * 1.7, k = .35 + i * .09;
    const x = Math.round(POND.x - 2 + Math.cos(a) * POND.rx * k), y = Math.round(POND.y + Math.sin(a) * POND.ry * k * 1.1), right = Math.sin(a) * (i % 2 ? 1 : -1) < 0;
    const s = right ? 1 : -1;
    g.fillStyle = 'rgba(62,92,160,.4)';
    g.fillRect(x - 3, y, 6, 2); g.fillRect(x - 2, y - 1, 4, 1); g.fillRect(x - 4 * s - (s < 0 ? 0 : 1), y - 1, 1, 1); g.fillRect(x - 4 * s - (s < 0 ? 0 : 1), y + 2, 1, 1); g.fillRect(x - 3 * s - (s < 0 ? 0 : 1), y, 1, 2);
  }
  [[292, 74], [306, 88], [285, 101], [303, 121], [298, 106]].forEach(([x, y], i) => {      // glints
    const t = (now / 2600 + i * .23) % 1;
    if (t < .5) { const w = t < .1 || t > .4 ? 3 : 6; box('#d8f0fb', x - (w >> 1), y, w, 1); }
  });
  g.restore();
}
function drawLine(x, y, dir, bx, by, {bite, land = 0, kind} = {}, now = 0) {      // rod, line and float
  const [dx, dy] = VEC[dir], X = Math.round(x), Y = Math.round(y), hx = X + dx * 7 + (dx ? 0 : 6), hy = Y - 7, tx = hx + dx * 9 + (dx ? 0 : 3), ty = hy - 11 + dy * 3;
  const line = (c, x0, y0, x1, y1, sag = 0) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) box(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * Math.PI) * sag), 1, 1); };
  line('#7d5342', hx - dx * 2, hy + 2, tx, ty); line('#c99a78', hx, hy, hx + dx, hy - 1);
  let fx = Math.round(bx), fy = Math.round(by);
  if (kind) { fx = Math.round(bx + (x - bx) * land); fy = Math.round(by + (y - 14 - by) * land - Math.sin(land * Math.PI) * 14); }
  line('rgba(255,253,240,.9)', tx, ty, fx, fy - 3, kind ? 0 : 3);
  if (kind) return icon(g, 'fish:' + kind, fx - 8, fy - 8);
  const dip = bite ? 1 + Math.floor(now / 90) % 2 : Math.floor(now / 500) % 2 ? 0 : -1, r = bite ? 5 : 3 + Math.floor(now / 400) % 3;
  box('#d8f0fb', fx - r, fy + 1, 2, 1); box('#d8f0fb', fx + r - 1, fy + 1, 2, 1); box('#d8f0fb', fx - 1, fy + 2, 3, 1);
  box(INK, fx - 1, fy - 3 + dip, 3, 4); box('#ee6f5a', fx, fy - 2 + dip, 1, 1); box('#fffdf0', fx, fy - 1 + dip, 1, 1);
}
function drawBite(x, y) {            // the "!" bubble
  const X = Math.round(x), Y = Math.round(y) - 41;
  box(INK, X - 4, Y, 9, 12); box('#fffdf0', X - 3, Y + 1, 7, 10); box(INK, X - 1, Y + 12, 3, 1); box(INK, X, Y + 13, 1, 1);
  box('#dd5b6d', X - 1, Y + 2, 3, 5); box('#dd5b6d', X - 1, Y + 8, 3, 2);
}
