// Items and slots. A slot is null or {id, n}; an id is 'seed:carrot', 'veg:carrot', 'food:soup', 'tool:axe'...
const split = id => { const [type, kind] = (id || ':').split(':'); return {type, kind}; };
function plainName(id) {
  const {type, kind} = split(id);
  if (GOODS[kind]) return GOODS[kind];
  if (type === 'hat') return HATS[kind].label + (/Beanie/.test(HATS[kind].label) ? '' : ' hat');
  return type === 'seed' ? CROPS[kind].label + ' seeds' : (type === 'food' ? FOODS : type === 'fish' ? FISH : CROPS)[kind].label;
}
function itemName(id) {
  const {type, kind} = split(id);
  return plainName(id) + (type === 'seed' ? ` (${CROPS[kind].minutes} min)` : type === 'food' ? ` (mood +${FOODS[kind].mood})` : '');
}
const count = (slots, id) => slots.reduce((n, s) => n + (s?.id === id ? s.n : 0), 0);
function give(slots, id, n) {      // onto a matching stack, else into the first empty slot; false when full
  if (n <= 0) return true;
  const same = slots.find(s => s?.id === id), free = slots.indexOf(null);
  if (same) same.n += n; else if (free >= 0) slots[free] = {id, n}; else return false;
  return true;
}
function take(slots, id, n) {      // returns how many were really taken
  let left = n;
  slots.forEach((s, i) => { if (s?.id !== id || !left) return; const k = Math.min(left, s.n); s.n -= k; left -= k; if (!s.n) slots[i] = null; });
  return n - left;
}
const collect = (id, n) => give(farm.bag, id, n) || storeMode === 'box' && give(farm.box, id, n) || dropItem(id, n);      // no room: it lands on the grass
const stock = id => count(farm.bag, id) + count(farm.box, id);
const worth = id => { const {type, kind} = split(id); return type === 'food' ? FOODS[kind].recipe.reduce((n, k) => n + WORTH[k], 0) * 1.3 : WORTH[kind]; };
const many = (id, n) => { const name = plainName(id).toLowerCase(); return n === 1 ? `1 ${name}` : `${n} ${/fish$|sushi|wood$|milk$|bread$|pancakes$|rice$|wheat$|popcorn|corn$|daikon$|carp$|trout$/.test(name) ? name : name.endsWith('tomato') ? name + 'es' : name.endsWith('y') ? name.slice(0, -1) + 'ies' : name + 's'}`; };
// ---- inventory bar (slots and items are in js/storage.js)
const heldSeed = () => { const {type, kind} = split(farm.bag[farm.slot]?.id); return type === 'seed' ? kind : null; };
const holds = id => farm.bag[farm.slot]?.id === id;
// every seed of a kind, wherever it is
const allSeeds = kind => [farm.bag, farm.box, farm.craft, farm.ground, [farm.hand]].reduce((n, slots) => n + count(slots, 'seed:' + kind), 0)
  + Object.values(farm.helpers).reduce((n, h) => n + (h.seed.kind === kind ? h.seed.n : 0) + h.load.reduce((m, l) => m + (l.kind === kind ? l.seeds : 0), 0), 0);
const inHand = () => farm.bag[farm.slot]?.id;
