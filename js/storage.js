// Items, slots and cooking. A slot is null or {id, n}; an id is 'seed:carrot', 'veg:carrot' or 'food:soup'.
const FOODS = {      // recipe order and slot do not matter
  soup: {label: 'Carrot soup', mood: 35, recipe: ['carrot', 'carrot']},
  salad: {label: 'Daikon salad', mood: 40, recipe: ['daikon', 'daikon']},
  stew: {label: 'Veggie stew', mood: 45, recipe: ['carrot', 'daikon']},
  curry: {label: 'Pumpkin curry', mood: 50, recipe: ['carrot', 'pumpkin']},
  pie: {label: 'Pumpkin pie', mood: 60, recipe: ['pumpkin', 'pumpkin']},
  feast: {label: 'Farm feast', mood: 100, recipe: ['carrot', 'daikon', 'pumpkin']},
  grill: {label: 'Grilled fish', mood: 35, recipe: ['fish']},          // any kind of fish
  sushi: {label: 'Sushi', mood: 55, recipe: ['fish', 'fish']},
  fishsoup: {label: 'Fish soup', mood: 50, recipe: ['daikon', 'fish']},
  fishpie: {label: 'Fish pie', mood: 65, recipe: ['fish', 'pumpkin']},
  shortcake: {label: 'Strawberry cake', mood: 60, recipe: ['strawberry', 'strawberry']},
  popcorn: {label: 'Popcorn', mood: 45, recipe: ['corn', 'corn']},
  chowder: {label: 'Corn chowder', mood: 60, recipe: ['corn', 'fish']},
  riceball: {label: 'Rice ball', mood: 45, recipe: ['rice', 'rice']},
  friedrice: {label: 'Fried rice', mood: 65, recipe: ['rice', 'henegg']},
  omelette: {label: 'Omelette', mood: 60, recipe: ['tomato', 'henegg']},
  bread: {label: 'Bread', mood: 45, recipe: ['wheat', 'wheat']},
  pancakes: {label: 'Pancakes', mood: 100, recipe: ['wheat', 'henegg', 'milk']},
  tomatosoup: {label: 'Tomato soup', mood: 65, recipe: ['tomato', 'milk']},
};
const RAW_MOOD = 10;        // a raw vegetable or fish is only a snack
const BAG = 8, STORE = 24;

const split = id => { const [type, kind] = (id || ':').split(':'); return {type, kind}; };
const GOODS = {coin: 'Coins', hoe: 'Hoe', bag: 'Bag', egg: 'Rabbit egg', axe: 'Axe', wood: 'Wood', fire: 'Campfire', henegg: 'Egg', milk: 'Milk', trough: 'Food trough', water: 'Water trough', fence: 'Fence'};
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
function icon(q, id, x = 0, y = 0) {
  const {type, kind} = split(id);
  if (type === 'food') q.drawImage(art.food, Object.keys(FOODS).indexOf(kind) * 16, 0, 16, 16, x, y, 16, 16);
  else if (type === 'hat') q.drawImage(hatIcon(id), x, y);
  else if (GOODS[kind]) q.drawImage(art.goods, Object.keys(GOODS).indexOf(kind) * 16, 0, 16, 16, x, y, 16, 16);
  else if (type === 'fish') q.drawImage(art.fish, Object.keys(FISH).indexOf(kind) * 16, 0, 16, 16, x, y, 16, 16);
  else crop(q, kind, type === 'seed' ? 6 : 5, x, y);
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

// Left button: takes the whole stack, or puts all of it down. Right button splits: takes half, or puts down one.
// Shift-click sends a stack across.
function slotClick(name, i, right, across) {
  const slots = farm[name], s = slots[i], hand = farm.hand;
  if (across && s && name === 'bag' && storeMode === 'bag' && split(s.id).type === 'hat') {      // onto the first bare head
    const id = owned().find(o => !farm.helpers[o].hat);
    if (id) { wear(id, s.id); farm.chosen = id; if (!--s.n) slots[i] = null; }
  } else if (across && s && name === 'bag' && storeMode !== 'box') {
    return;                          // nowhere to send it
  } else if (across && s) { if (give(name === 'bag' ? farm.box : farm.bag, s.id, s.n)) slots[i] = null; }
  else if (!hand) {
    if (!s) return;
    const n = right ? Math.ceil(s.n / 2) : s.n;
    farm.hand = {id: s.id, n}; s.n -= n; if (!s.n) slots[i] = null;
  } else if (!s || s.id === hand.id) {
    const n = right ? 1 : hand.n;
    slots[i] = {id: hand.id, n: (s?.n || 0) + n}; hand.n -= n; if (!hand.n) farm.hand = null;
  } else if (!right) { slots[i] = hand; farm.hand = s; }
  changed();
}
function slotButton(b, name, i, idle) {      // idle: what a click does while no window is open
  b.onclick = e => {
    if (idle && $('store').hidden) idle(i); else slotClick(name, i, false, e.shiftKey);
    if (e.detail) b.blur();
  };
  b.oncontextmenu = e => { e.preventDefault(); if (!$('store').hidden) slotClick(name, i, true, false); };
}
function putBack() { if (farm.hand) { const s = farm.hand; farm.hand = null; collect(s.id, s.n); } }
let storeMode = null;                // 'box' at the storage box, 'bag' for your rabbits and slots, 'craft' for recipes, both anywhere
function openStore(mode) {
  if (mode) { openTalk(null); held.length = 0; }
  if (!$('store').hidden) { putBack(); changed(); }
  storeMode = mode || null;
  $('store').hidden = !mode;
  for (const part of ['box', 'bag', 'craft', 'shop']) $(part + '-part').hidden = mode !== part;
  $('store').setAttribute('aria-label', {box: 'Storage box', bag: 'Inventory and rabbits', craft: 'Crafting and cooking', shop: 'Shop'}[mode] || '');
  $('store').dataset.mode = mode || '';
  cursor.row = cursor.col = 0; if (mode) paintStore(); paintCursor();
}
// ---- arrow keys: the rows of the open window, then the bag
const cursor = {row: 0, col: 0, on: false};
const pairs = (id, name) => Array.from({length: Math.ceil($(id).children.length / 2)}, (_, r) => ({name, from: r * 2, els: [...$(id).children].slice(r * 2, r * 2 + 2)}));      // two buttons to a row
const cursorRows = () => [...(storeMode === 'box' ? [0, 8, 16].map(from => ({name: 'box', from, els: [...$('box-slots').children].slice(from, from + 8)})) : storeMode === 'craft' ? pairs('recipes', 'recipe') : storeMode === 'shop' ? [...pairs('buy', 'buy'), ...pairs('sell', 'sell')]
  : [{name: 'hats', from: 0, els: [...$('hats-slots').children]}]),
  {name: 'bag', from: 0, els: [...$('bar').children]}];
function paintCursor() {
  if (!$('bar').children.length) return;
  const rows = cursorRows(), on = !$('store').hidden && cursor.on;
  $('store').querySelectorAll('.cursor').forEach(b => b.classList.remove('cursor')); rows.flatMap(r => r.els).forEach(b => b.classList.remove('cursor'));
  if (!on) return;
  cursor.row = Math.min(cursor.row, rows.length - 1); cursor.col = Math.min(cursor.col, rows[cursor.row].els.length - 1);
  const b = rows[cursor.row].els[cursor.col], r = b.getBoundingClientRect();
  b.classList.add('cursor');
  $('hand').style.left = r.left + r.width / 2 + 10 + 'px'; $('hand').style.top = r.top + r.height / 2 - 12 + 'px';
}
function storeKey(e) {               // returns true when the key was for the open box
  if ($('store').hidden) return false;
  const dir = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}[e.code];
  const go = ['Enter', 'NumpadEnter', 'Space'].includes(e.code), one = e.code === 'KeyF';
  if (!dir && !go && !one || go && e.target.closest?.('button')) return false;
  e.preventDefault();
  const rows = cursorRows();
  if (dir) {
    if (cursor.on) {
      cursor.row = (cursor.row + dir[0] + rows.length) % rows.length;
      const n = rows[cursor.row].els.length;
      cursor.col = dir[1] ? (cursor.col + dir[1] + n) % n : Math.min(cursor.col, n - 1);
    }
    cursor.on = true; paintCursor(); $('store').querySelector('.cursor')?.scrollIntoView({block: 'nearest'});
  } else if (cursor.on && !e.repeat) {
    const {name, from} = rows[cursor.row], col = cursor.col;
    if (name === 'buy') { if (go) buy(from + col); }
    else if (name === 'sell') { if (go) sell(pile()[from + col], e.shiftKey); }
    else if (name === 'recipe') { if (go) make(from + col, e.shiftKey); }
    else if (name === 'hats') hatClick(col, e.shiftKey);
    else slotClick(name, from + col, one, go && e.shiftKey);
  }
  paintCursor();
  return true;
}

const slotHtml = '<canvas width="16" height="16"></canvas><b></b>';
function paintSlot(b, s) {
  const q = b.querySelector('canvas').getContext('2d');
  q.clearRect(0, 0, 16, 16);
  if (s) icon(q, s.id);
  b.querySelector('b').textContent = s ? s.n : '';
  b.title = s ? itemName(s.id) : '';
  b.setAttribute('aria-label', s ? `${itemName(s.id)}, ${s.n}` : 'Empty slot');
}
function storePanel() {
  $('locks').hidden = farm.bag.length >= BAG_MAX;
  for (const [name, n] of [['box', STORE]]) {
    $(name + '-slots').innerHTML = Array.from({length: n}, () => `<button type="button" class="slot">${slotHtml}</button>`).join('');
    [...$(name + '-slots').children].forEach((b, i) => slotButton(b, name, i));
  }
  $('extra-slots').innerHTML = Array.from({length: BAG_MAX - farm.bag.length}, () => '<span class="slot locked" role="img" aria-label="Locked slot" title="Trade with a visitor for a bag to open these"><canvas width="16" height="16"></canvas></span>').join('');
  for (const c of $('extra-slots').querySelectorAll('canvas')) {
    const q = c.getContext('2d');
    for (const [k, ...r] of [['#7d5342', 5, 2, 6, 1], ['#7d5342', 4, 3, 2, 4], ['#7d5342', 10, 3, 2, 4], ['#7d5342', 3, 7, 10, 7], ['#cfae62', 4, 8, 8, 5], ['#f2dc84', 4, 8, 8, 1], ['#7d5342', 7, 9, 2, 3]]) { q.fillStyle = k; q.fillRect(...r); }
  }
  $('store-close').onclick = () => openStore(false);
  recipeList(); hatPanel();
  $('hand').innerHTML = slotHtml;
}
function paintStore() {
  for (const name of ['box']) [...$(name + '-slots').children].forEach((b, i) => paintSlot(b, farm[name][i]));
  paintHats();
  paintRecipes(); paintShop();
  paintSlot($('hand'), farm.hand); $('hand').hidden = !farm.hand;
}
addEventListener('pointermove', e => { if (cursor.on) { cursor.on = false; paintCursor(); } $('hand').style.left = e.clientX + 'px'; $('hand').style.top = e.clientY + 'px'; });
