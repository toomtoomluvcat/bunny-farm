// What the owner is doing.
const me = {anim: IDLE, t: 0};
let act = null;          // {name, t, plot, done, kind} of the owner
const ACTS = {
  water: {seq: [[6, 220], [7, 160], [8, 160], [7, 160], [8, 160], [7, 160], [9, 160]], at: 700},
  plant: {seq: [[10, 200], [11, 200], [12, 200], [13, 120], [12, 160], [13, 120]], at: 420},
  pull: {seq: [[14, 220], [15, 110], [14, 160], [15, 110], [14, 200], [15, 80]], at: 860},
  milk: {seq: [[14, 260], [15, 200], [14, 260], [15, 200], [14, 260], [15, 200], [14, 120]], at: 1380},
  chop: {seq: [[10, 200], [12, 180], [10, 80]], at: 210},
  dig: {seq: [[10, 200], [11, 90], [12, 180], [10, 200], [11, 90], [12, 260]], at: 800},
};
const nearBox = () => Math.abs(farm.x - BOX.x) < 26 && Math.abs(farm.y - BOX.y) < 22 && (farm.dir === 'up' ? farm.y > BOX.y : farm.dir === 'down' ? farm.y < BOX.y : farm.dir === 'left' ? farm.x > BOX.x : farm.x < BOX.x);
function nearRabbit() {
  const near = [...crew, ...waiting()].map(h => [Math.hypot(h.x - farm.x, h.y - farm.y), h]).sort((a, b) => a[0] - b[0])[0];
  return near && near[0] < 30 ? near[1] : null;
}
function choose(i) {
  if (i === farm.slot) return;
  farm.slot = i; changed();
  tell(farm.bag[i] ? itemName(farm.bag[i].id) : '');
}
function drawTool() {                // the axe or hoe while it swings
  const [dx] = VEC[farm.dir], up = column(ACTS[act.name].seq, act.t) === 10, x = Math.round(farm.x), y = Math.round(farm.y);
  g.save(); g.translate(x + (dx || 1) * (up ? 7 : 11), y - (up ? 18 : 10)); if (dx < 0) g.scale(-1, 1); if (!up) g.rotate(Math.PI / 2);
  icon(g, act.name === 'chop' ? 'tool:axe' : 'tool:hoe', -8, -8); g.restore();
}
