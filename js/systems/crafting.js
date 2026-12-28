// Recipes are made from what is in your bag, then the storage box.
const recipes = () => [{id: 'tool:fire', needs: {wood: FIRE_WOOD}, note: 'For cooking'}, {id: 'tool:fence', needs: {wood: 1}, n: 2, note: 'Makes 2, opens like a gate'}, {id: 'tool:trough', needs: {wood: 4}, note: 'Food for animals'}, {id: 'tool:water', needs: {wood: 4}, note: 'Water for animals'}, ...farm.recipes.map(f => ({id: 'food:' + f, needs: FOODS[f].recipe.reduce((n, k) => ({...n, [k]: (n[k] || 0) + 1}), {})}))];
// 'fish' means any fish, the common ones first
const sources = k => GOODS[k] ? ['good:' + k] : k === 'fish' ? Object.keys(FISH).map(f => 'fish:' + f) : ['veg:' + k];
const have = k => sources(k).reduce((n, id) => n + stock(id), 0);
const enough = r => Object.entries(r.needs).every(([k, n]) => have(k) >= n);
const tooCold = r => split(r.id).type === 'food' && !nearFire();      // food needs a burning campfire
function useUp(k, n) { for (const id of sources(k)) for (const slots of [farm.bag, farm.box]) n -= take(slots, id, n); }
function make(i, all) {
  const r = recipes()[i];
  if (!enough(r)) return tell('You need ' + Object.entries(r.needs).filter(([k, n]) => have(k) < n).map(([k, n]) => k === 'fish' ? `${n - have(k)} more fish` : many(sources(k)[0], n - have(k)).replace(/^(\d+)/, '$1 more')).join(' and '));
  if (tooCold(r)) return tell('Stand beside a burning campfire to cook');
  let n = 0;
  do { for (const [k, need] of Object.entries(r.needs)) useUp(k, need); collect(r.id, r.n || 1); n += r.n || 1; } while (all && enough(r));
  tell(`Made ${many(r.id, n)}`); changed();
}
