// Olive's shop: buying, selling and the stall itself.
const inShop = (x, y, m = 0) => Math.abs(x - SHOP.x) < 38 + m && y > SHOP.y - 46 && y < SHOP.y + 4;
const nearShop = () => Math.abs(farm.x - SHOP.x) < 38 && farm.y > SHOP.y && farm.y < SHOP.y + 26;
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
function sell(id, all) {
  const n = all ? stock(id) : Math.min(1, stock(id)), coins = n * sellPrice(id);
  if (!n) return;
  take(farm.box, id, n - take(farm.bag, id, n)); farm.money += coins;
  shopLine = `${many(id, n)}? That makes ${coins} coin${coins === 1 ? '' : 's'}. Thank you!`; changed();
}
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
