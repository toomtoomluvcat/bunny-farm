// Pictures, animations and drawing helpers.
// ---- drawing ---------------------------------------------------------------
const art = {}, hatSheets = {};
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// ---- animations: [column, ms] ----------------------------------------------
// a bounce that never stops: 8 frames in columns 16-23; the same with closed eyes is 8 columns further on
const IDLE = [];
for (let loop = 0; loop < 5; loop++) for (let i = 0; i < 8; i++) IDLE.push([16 + i + (loop === 2 && (i === 2 || i === 3) || loop === 4 && (i === 0 || i === 2) ? 8 : 0), 100]);
const EAR_POSE = [2, 2, 3, 3, 4, 5, 0, 0];   // which ears a hat shows on each bounce frame
const WALK = [[0, 100], [1, 120], [2, 100], [3, 120]];
const length = seq => seq.reduce((n, f) => n + f[1], 0);
function column(seq, t) { t %= length(seq); for (const [c, ms] of seq) { if (t < ms) return c; t -= ms; } }
const wears = id => farm.helpers[id] || VISITORS[id] || KEEPER;
const colours = (id, n) => wears(id).colours[n] || HATS[n].colours;
function hatSheet(id, n) {   // down, up, right, left for each ear pose
  const [a, b] = colours(id, n), key = [id, n, a, b].join();
  if (hatSheets[key]) return hatSheets[key];
  const pal = {...FURS[id], 1: TONES[a][0], 2: TONES[a][1], 3: TONES[a][2], 4: TONES[b][0], 5: TONES[b][1]};
  const c = document.createElement('canvas'), q = c.getContext('2d');
  c.width = CELL * HATS[n].views.length; c.height = 16;
  HATS[n].views.forEach((v, i) => v.forEach((row, y) => [...row].forEach((k, x) => { if (k !== '.') { q.fillStyle = pal[k]; q.fillRect(i * CELL + x, y, 1, 1); } })));
  return hatSheets[key] = c;
}
function rabbit(q, id, col, dir, x, y) {
  const row = ROW[dir] * CELL, body = art['rabbit_' + id], hat = wears(id).hat;
  if (!hat) return q.drawImage(body, col * CELL, row, CELL, CELL, x, y, CELL, CELL);
  // the hat sheet brings its own ears, so skip the ones on the head
  const top = 12 + DIP[col], pose = col === 5 ? 1 : col >= 16 ? EAR_POSE[(col - 16) % 8] : 0;
  q.drawImage(body, col * CELL, row + top, CELL, CELL - top, x, y + top, CELL, CELL - top);
  q.drawImage(hatSheet(id, hat), (ROW[dir] + pose * 4) * CELL, 0, CELL, 16, x, y + DIP[col], CELL, 16);
}
const crop = (q, kind, st, x, y) => q.drawImage(art.crops, st * 16, CROPS[kind].row * 16, 16, 16, x, y, 16, 16);
function icon(q, id, x = 0, y = 0) {
  const {type, kind} = split(id);
  if (type === 'food') q.drawImage(art.food, Object.keys(FOODS).indexOf(kind) * 16, 0, 16, 16, x, y, 16, 16);
  else if (type === 'hat') q.drawImage(hatIcon(id), x, y);
  else if (GOODS[kind]) q.drawImage(art.goods, Object.keys(GOODS).indexOf(kind) * 16, 0, 16, 16, x, y, 16, 16);
  else if (type === 'fish') q.drawImage(art.fish, Object.keys(FISH).indexOf(kind) * 16, 0, 16, 16, x, y, 16, 16);
  else crop(q, kind, type === 'seed' ? 6 : 5, x, y);
}
// 3x5 pixel digits
const DIGITS = {0: 'eaaae', 1: '4c444', 2: 'e2e8e', 3: 'e262e', 4: 'aae22', 5: 'e8e2e', 6: 'e8eae', 7: 'e2244', 8: 'eaeae', 9: 'eae2e', ':': '04040', '+': '04e40'};
function digits(s, x, y, c) {
  g.fillStyle = c;
  for (const ch of String(s)) {
    [...DIGITS[ch]].forEach((h, j) => { const v = parseInt(h, 16); for (let i = 0; i < 3; i++) if (v & (8 >> i)) g.fillRect(x + i, y + j, 1, 1); });
    x += 4;
  }
}
function bar(f, x, y, main, light) {      // 16 pixels wide, a notch every quarter
  const w = Math.floor(14 * f);
  box(INK, x - 8, y, 16, 1); box(INK, x - 8, y + 4, 16, 1); box(INK, x - 9, y + 1, 1, 3); box(INK, x + 8, y + 1, 1, 3);
  box('#f6f3cb', x - 8, y + 1, 16, 3); box('#dcd3df', x - 7, y + 3, 14, 1);
  box(main, x - 7, y + 1, w, 3); box(light, x - 7, y + 1, w, 1);
  for (let i = -4; i < 6; i += 4) box('rgba(92,79,145,.35)', x + i, y + 1, 1, 3);
}
function bubble(id, x, y, c = INK, tall = 19) {      // a card with an icon and a little tail; y is its top
  box(c, x - 10, y, 20, tall); box('#fffdf0', x - 9, y + 1, 18, tall - 2); box(c, x - 1, y + tall, 3, 1); icon(g, id, x - 8, y + 1);
}
