// Olive's shop: seeds and animals for sale, and coins for whatever the farm makes.
const SHOP = {x: 236, y: 18};        // middle of the counter's base
const KEEPER = {id: 'olive', label: 'Olive', hat: '', colours: {}};
const SEED_PACK = 3, NEW_CROP = 12, WOOD_PRICE = 1, HAT_PRICE = 6;
const inShop = (x, y, m = 0) => Math.abs(x - SHOP.x) < 38 + m && y > SHOP.y - 46 && y < SHOP.y + 4;
const nearShop = () => Math.abs(farm.x - SHOP.x) < 38 && farm.y > SHOP.y && farm.y < SHOP.y + 26;
const HELLO = ['Welcome! Everything here is fresh.', 'Hello! Let me find my glasses... oh, I am wearing them.', 'Good day! Chickens love company, you know.', 'Take your time. I count the coins twice.'];
let shopLine = HELLO[0];

const packPrice = kind => WORTH[kind] * SEED_PACK + (farm.crops.includes(kind) ? 0 : NEW_CROP);
const sellPrice = id => id === 'good:wood' ? WOOD_PRICE : split(id).type === 'hat' ? HAT_PRICE : Math.floor(worth(id));
const wares = () => [
  ...Object.keys(ANIMALS).map(kind => ({id: 'animal:' + kind, name: ANIMALS[kind].label, note: `Gives ${{chicken: 'eggs', cow: 'milk'}[kind]}`, price: ANIMALS[kind].price})),
  ...KINDS.map(kind => ({id: 'seed:' + kind, name: `${SEED_PACK} ${plainName('seed:' + kind).toLowerCase()}`, note: farm.crops.includes(kind) ? `${CROPS[kind].minutes} min to grow` : 'New for your farm!', price: packPrice(kind)}))];
const sellable = id => ['veg', 'fish', 'food', 'hat'].includes(split(id).type) || ['good:wood', 'good:henegg', 'good:milk'].includes(id);
const pile = () => [...new Set([...farm.bag, ...farm.box].filter(s => s && sellable(s.id)).map(s => s.id))];

function buy(i) {
  const w = wares()[i], {type, kind} = split(w.id);
  if (farm.money < w.price) { shopLine = `That is ${w.price} coins, and you have ${farm.money}. Sell me something first!`; return paintStore(); }
  if (type === 'animal' && farm.animals.length >= ANIMAL_MAX) { shopLine = 'Your farm is full of animals already!'; return paintStore(); }
  farm.money -= w.price;
  if (type === 'animal') { addAnimal(kind); shopLine = `The ${kind} is outside. Hold a vegetable and it will follow you. It needs food, water and a fence!`; }
  else { learn(kind); collect(w.id, SEED_PACK); shopLine = `${w.name}, here you are. Grow them well!`; }
  changed();
}
function learn(kind) { if (!farm.crops.includes(kind)) farm.crops.push(kind); }
function sell(id, all) {
  const n = all ? stock(id) : Math.min(1, stock(id)), coins = n * sellPrice(id);
  if (!n) return;
  take(farm.box, id, n - take(farm.bag, id, n)); farm.money += coins;
  shopLine = `${many(id, n)}? That makes ${coins} coin${coins === 1 ? '' : 's'}. Thank you!`; changed();
}
function wareIcon(q, id) {
  const {type, kind} = split(id);
  if (type === 'animal') q.drawImage(art.animals, kind === 'cow' ? 2 : 8, ANIMALS[kind].row * 24 + (kind === 'cow' ? 0 : 7), kind === 'cow' ? 30 : 16, kind === 'cow' ? 24 : 16, 0, kind === 'cow' ? 2 : 0, 16, kind === 'cow' ? 13 : 16);
  else icon(q, id);
}
const lists = {};
function shopList(name, items, click) {      // only rebuilt when something in it is different
  const html = items.map(w => `<button type="button" class="recipe${w.ready ? ' ready' : ''}" aria-disabled="${!w.ready}"><canvas width="16" height="16" data-i="${w.id}"></canvas><span class="what">${w.name}<small>${w.note}</small></span><span class="needs"><span><canvas width="16" height="16" data-i="good:coin"></canvas><b class="${w.ready ? '' : 'short'}">${w.price}</b></span></span></button>`).join('');
  if (lists[name] === html) return;
  lists[name] = html; $(name).innerHTML = html;
  for (const c of $(name).querySelectorAll('canvas')) wareIcon(c.getContext('2d'), c.dataset.i);
  [...$(name).children].forEach((b, i) => b.onclick = e => { click(i, e.shiftKey); if (e.detail) document.activeElement?.blur(); });
}
function paintShop() {
  if (storeMode !== 'shop') return;
  shopList('buy', wares().map(w => ({...w, ready: farm.money >= w.price})), i => buy(i));
  const ids = pile();
  shopList('sell', ids.map(id => ({id, name: plainName(id), note: `You have ${stock(id)}`, price: sellPrice(id), ready: true})), (i, all) => sell(pile()[i], all));
  $('sell-none').hidden = ids.length > 0;
  $('shop-line').textContent = shopLine; $('shop-money').textContent = farm.money;
  const q = $('shop-face').getContext('2d'); q.clearRect(0, 0, 26, 26); rabbit(q, 'olive', 0, 'down', -3, 0); glasses(q, -3, 0, 0);
  paintCursor();
}
function openShop() { shopLine = pick(HELLO); openStore('shop'); }

// ---- drawing
function glasses(q, x, y, col) {     // two round lenses over the eyes, moving with the head
  const Y = y + 15 + DIP[col];
  q.fillStyle = '#4a4070';
  for (const X of [x + 10, x + 17]) { q.fillRect(X + 1, Y - 1, 3, 1); q.fillRect(X + 1, Y + 3, 3, 1); q.fillRect(X, Y, 1, 3); q.fillRect(X + 4, Y, 1, 3); }
  q.fillRect(x + 15, Y, 2, 1);
  q.fillStyle = 'rgba(203,232,248,.55)'; for (const X of [x + 11, x + 18]) q.fillRect(X, Y, 3, 3);
  q.fillStyle = '#ffffff'; for (const X of [x + 11, x + 18]) q.fillRect(X, Y, 1, 1);
}
function drawShop(now) {
  const x = SHOP.x - 40, y = SHOP.y - 66, col = column(IDLE, now + 700);
  box('rgba(92,79,145,.18)', x + 2, SHOP.y - 1, 76, 4);
  g.drawImage(art.shop, 0, 0, 80, 68, x, y, 80, 68);
  rabbit(g, 'olive', col, 'down', SHOP.x - 16, y + 25); glasses(g, SHOP.x - 16, y + 25, col);
  g.drawImage(art.shop, 80, 0, 80, 68, x, y, 80, 68);
}
