// Hats are items: 'hat:straw:butter:berry' is a straw hat with its two colours. You put them on a rabbit in the inventory.
const hatId = (hat, [a, b]) => `hat:${hat}:${a}:${b}`;
const readHat = id => { const [, hat, a, b] = id.split(':'); return {hat, tones: [a, b]}; };
const randomHat = () => { const tones = Object.keys(TONES), a = pick(tones); return hatId(pick(Object.keys(HATS)), [a, pick(tones.filter(t => t !== a))]); };
const worn = id => { const h = farm.helpers[id].hat; return h ? hatId(h, colours(id, h)) : null; };
const owned = () => HELPERS.filter(h => farm.rabbits.includes(h.id)).map(h => h.id);

const hatIcons = {};
function hatIcon(id) {               // the hat alone, squeezed into 16x16
  if (hatIcons[id]) return hatIcons[id];
  const {hat, tones: [a, b]} = readHat(id), rows = HATS[hat].views[0], pal = {o: INK, 1: TONES[a][0], 2: TONES[a][1], 3: TONES[a][2], 4: TONES[b][0], 5: TONES[b][1]};
  const cloth = (x, y) => '12345'.includes(rows[y]?.[x] || '.'), px = [];
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (cloth(x, y) || k === 'o' && (cloth(x - 1, y) || cloth(x + 1, y) || cloth(x, y - 1) || cloth(x, y + 1))) px.push([x, y, pal[k]]); }));
  const x0 = Math.min(...px.map(p => p[0])), y0 = Math.min(...px.map(p => p[1])), w = Math.max(...px.map(p => p[0])) - x0 + 1, h = Math.max(...px.map(p => p[1])) - y0 + 1;
  const c = document.createElement('canvas'), q = c.getContext('2d'), n = Math.min(16, w), at = {};
  c.width = c.height = 16;
  for (const [x, y, k] of px) at[(x - x0) + ',' + (y - y0)] = k;
  for (let y = 0; y < h; y++) for (let x = 0; x < n; x++) {
    const k = at[(n === w ? x : Math.round(x * (w - 1) / (n - 1))) + ',' + y];      // wide hats lose a few middle columns, never the edge
    if (k) { q.fillStyle = k; q.fillRect(x + (16 - n >> 1), y + (16 - h >> 1), 1, 1); }
  }
  return hatIcons[id] = c;
}
function wear(rabbitId, item) {      // returns the hat it had on before
  const before = worn(rabbitId), pack = farm.helpers[rabbitId];
  if (item) { const {hat, tones} = readHat(item); pack.hat = hat; pack.colours[hat] = tones; } else pack.hat = '';
  return before;
}
function hatClick(i, across) {
  const id = owned()[i], hand = farm.hand, on = worn(id);
  farm.chosen = id;
  if (across && on) { if (give(farm.bag, on, 1)) wear(id, null); }
  else if (!hand) { if (on) farm.hand = {id: wear(id, null), n: 1}; }
  else if (split(hand.id).type !== 'hat') tell('Only hats fit here');
  else if (!on) { wear(id, hand.id); if (!--hand.n) farm.hand = null; }
  else if (hand.n === 1) farm.hand = {id: wear(id, hand.id), n: 1};
  changed();
}
function hatPanel() {
  $('hats-slots').innerHTML = owned().map(() => `<button type="button" class="slot">${slotHtml}</button>`).join('');
  [...$('hats-slots').children].forEach((b, i) => {
    b.onclick = e => { hatClick(i, e.shiftKey); if (e.detail) b.blur(); };
    b.oncontextmenu = e => { e.preventDefault(); hatClick(i, false); };
  });
}
function paintHats() {
  owned().forEach((id, i) => { const b = $('hats-slots').children[i], on = worn(id); if (!b) return; paintSlot(b, on && {id: on, n: ''}); b.setAttribute('aria-label', `${helper(id)?.label}: ${on ? itemName(on) : 'no hat'}`); });
}
