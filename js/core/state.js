// The farm: everything that is saved.
// ---- saved farm ------------------------------------------------------------
const SAVE = 'bunny-farm' + (SPEED > 1 ? '-fast' : '');
const newFarm = () => ({
  plots: PLOTS.map(() => null),               // {kind, watered: time in ms or 0}
  bag: [{id: 'seed:carrot', n: START.seeds}, {id: 'tool:axe', n: 1}, ...Array(BAG - 2).fill(null)], axe: true,
  trees: null, fires: [], built: [], animals: [], nextTree: 20,
  land: PLOTS.map((_, i) => START.land(i)),    // which plots are dug
  rabbits: [...START.rabbits], crops: [...START.crops], recipes: [...START.recipes],
  money: 0, trades: 0, fresh: true, nextGuest: FIRST_GUEST, guests: [], eggs: [],
  box: Array(STORE).fill(null), craft: [], hand: null, ground: [],
  slot: 0, x: 150, y: 150, dir: 'down',
  helpers: Object.fromEntries(HELPERS.map(h => [h.id, {hat: '', colours: {}}])), chosen: 'mochi',
});
let farm = newFarm();
let resetting = false;
const save = () => { if (!resetting) try { localStorage.setItem(SAVE, JSON.stringify(farm)); } catch {} };
function startOver() {               // the old farm is kept beside the new one
  try { localStorage.setItem(SAVE + '-before', JSON.stringify(farm)); localStorage.removeItem(SAVE); } catch {}
  resetting = true; location.reload();
}
function startFarm() {              // reads the saved farm, brings older ones up to date and wakes everyone up
  try {
    const old = JSON.parse(localStorage.getItem(SAVE));
    if (old && old.plots) {
      if (!old.helpers && old.colours) farm.helpers.mochi = {hat: old.hat, colours: old.colours};   // the first rabbit keeps your old hat
      farm = {...farm, ...old, helpers: {...farm.helpers, ...old.helpers}, plots: PLOTS.map((_, i) => old.plots[i] || null)};                   // the old farm had 12 plots
    }
    if (old?.plots && !old.rabbits) {           // farms from before visitors keep all they had
      farm.rabbits = HELPERS.map(h => h.id); farm.crops = ['carrot', 'daikon', 'pumpkin']; farm.land = PLOTS.map(() => true); farm.fresh = false;
      farm.recipes = ['soup', 'salad', 'stew', 'curry', 'pie', 'feast', 'grill', 'sushi', 'fishsoup', 'fishpie'];
    }
    if (old?.plots && !old.axe) farm.axe = false;                                   // gets its axe below
    if (farm.guest) farm.guests = [{who: farm.guest.id, quest: farm.guest.quest, wait: 0}];      // one visitor at a time, before there was a queue
    if (farm.egg) farm.eggs = [farm.egg];
    delete farm.guest; delete farm.egg;
    if (old?.plots && !old.bag) {               // farms from before slots: move everything over
      farm.bag = Array(BAG).fill(null); farm.box = Array(STORE).fill(null);
      for (const [slots, from] of [[farm.bag, old], [farm.box, old.box || {}]])
        for (const k of KINDS) { give(slots, 'seed:' + k, from.seeds?.[k] || 0); give(slots, 'veg:' + k, from.basket?.[k] || 0); }
      delete farm.seeds; delete farm.basket; delete farm.slots;
    }
  } catch {}
  for (const h of HELPERS) farm.helpers[h.id] = {seed: {kind: null, n: 0}, load: [], role: h.best, mood: 100, ...farm.helpers[h.id], ...(farm.rabbits.includes(h.id) ? {} : {hat: ''})};   // what it carries, its job and its mood
  putBack();
  for (const c of farm.craft) if (c && !give(farm.bag, c.id, c.n) && !give(farm.box, c.id, c.n)) farm.ground.push({...c, x: farm.x, y: farm.y, t: 0, away: true});      // crafting had slots once
  farm.craft = [];
  delete farm.hat; delete farm.colours; delete farm.kind;
  farm.x = clampX(farm.x); farm.y = clampY(farm.y);
  pushOut(farm); farm.ground.forEach(s => pushOut(s));      // the pond is newer than some farms
  retile();
  for (const o of [farm, ...farm.fires, ...farm.ground, ...farm.animals]) if (inShop(o.x, o.y, 12) || Math.abs(o.x - SHOP.x) < 40 && Math.abs(o.y - SHOP.y) < 8) o.y = SHOP.y + 18;      // the shop is newer than some farms
  if (inShop(farm.x, farm.y, 12) || farm.fires.some(f => Math.abs(farm.x - f.x) < 14 && Math.abs(farm.y - f.y) < 7)) { farm.x = 200; farm.y = 46; }
  if (!farm.trees) { farm.trees = []; for (let i = 0; i < TREE_START; i++) sprout(Math.random() * 55); }
  if (!farm.axe) { farm.axe = true; if (!give(farm.bag, 'tool:axe', 1) && !give(farm.box, 'tool:axe', 1)) farm.ground.push({id: 'tool:axe', n: 1, x: 150, y: 160, t: 0, away: true}); }
  crew = HELPERS.filter(h => farm.rabbits.includes(h.id)).map(h => makeRabbit(h));
}
