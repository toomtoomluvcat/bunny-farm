// Plots: digging, planting, watering, growing and harvesting.
const growMs = p => CROPS[p.kind].minutes * 60000 / SPEED;
const progress = p => p.watered ? Math.max(0, Math.min(1, (Date.now() - p.watered) / growMs(p))) : 0;
const stage = f => f >= 1 ? 4 : f >= .65 ? 3 : f >= .3 ? 2 : f >= .06 ? 1 : 0;
function clock(p) {
  const s = Math.ceil((growMs(p) - (Date.now() - p.watered)) / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
// 1.4 means one seed for sure and a 40% chance of a second
function dropSeeds([low, high]) {
  const n = low + Math.random() * (high - low);
  return Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
}
const holdsHoe = () => holds('tool:hoe');
function facing() {      // the plot in front of the rabbit
  const [dx, dy] = VEC[farm.dir], x = farm.x + dx * 14, y = farm.y - 3 + dy * 13;
  const i = PLOTS.findIndex(p => x >= p.x - TILE.w / 2 && x < p.x + TILE.w / 2 && y >= p.y - TILE.h / 2 && y < p.y + TILE.h / 2);
  return farm.land[i] || holdsHoe() ? i : -1;
}
function needs(i) {      // what plot i needs right now
  const p = farm.plots[i];
  return !farm.land[i] ? null : !p ? 'plant' : !p.watered ? 'water' : progress(p) >= 1 ? 'pull' : null;
}
function finish({name, plot, kind}, pack) {      // the moment the work takes effect; pack = what a rabbit carries
  const {x, y} = PLOTS[plot];
  if (name === 'dig') { farm.land[plot] = true; take(farm.bag, 'tool:hoe', 1); burst(x, y, ['#c99a78', '#a97a62', '#a9c463'], 10, 40); }
  if (name === 'plant') { if (pack) pack.seed.n--; else take(farm.bag, 'seed:' + kind, 1); farm.plots[plot] = {kind, watered: 0}; burst(x, y, ['#c99a78', '#dcb48f'], 5, 20); }
  if (name === 'water') farm.plots[plot].watered = Date.now();
  if (name === 'pull') {
    farm.plots[plot] = null; burst(x, y, ['#c99a78', '#a97a62', '#8fbf92'], 10, 40);
    let n = dropSeeds(pack ? RABBIT_SEED_DROP : SEED_DROP);
    // never leave the farm stuck without a kind of vegetable
    if (!n && !allSeeds(kind) && !farm.plots.some(p => p?.kind === kind)) n = 1;
    if (pack) pack.load.push({kind, seeds: n}); else { collect('veg:' + kind, 1); collect('seed:' + kind, n); }
    notes.push({x, y: y - 8, t: 0, n, kind});
  }
  changed();
}
function timeBar(p, x, y) {
  const f = progress(p);
  bar(f, x, y, ...(f < .35 ? ['#f0a04f', '#ffcf9a'] : f < .75 ? ['#e8c95a', '#fff0a8'] : ['#6fb57c', '#b7dc9c']));
}
// what the owner would do on plot i: dig, plant, water, pull or nothing
function plotJob(i) {
  const p = farm.plots[i];
  return !farm.land[i] ? 'dig' : !p ? heldSeed() && 'plant' : !p.watered ? 'water' : progress(p) >= 1 ? 'pull' : null;
}
function workPlot(plot) { const name = plotJob(plot); if (name) act = {name, t: 0, plot, kind: farm.plots[plot]?.kind || heldSeed()}; }
function plotHint(i) {
  const job = plotJob(i), kind = farm.plots[i]?.kind || heldSeed();
  if (job === 'dig') return 'Press E to dig a new plot';
  if (!kind) return 'Choose some seeds with keys 1 to 8 to plant here';
  const name = CROPS[kind].label.toLowerCase();
  return {plant: `Press E to plant a ${name}`, water: `Press E to water the ${name}`, pull: `Press E to harvest the ${name}`}[job] || `The ${name} is growing`;
}
