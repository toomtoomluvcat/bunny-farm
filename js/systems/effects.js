// Flying bits, rising notes, sleepy bubbles and signs at the edge of the screen.
let bits = [];           // little flying pixels
let notes = [];          // rising text
function burst(x, y, colours, n, up) {
  for (let i = 0; i < n; i++) bits.push({x: x + (i % 5 - 2) * 2, y, vx: (i % 5 - 2) * 11 + Math.random() * 8 - 4, vy: -up - Math.random() * 25, life: .5, c: colours[i % colours.length]});
}
const pour = ({x, y}) => { for (let i = 0; i < 2; i++) bits.push({x: x - 6 + Math.random() * 12, y: y - 12, vx: 0, vy: 30, life: .22, c: i ? '#7fb6e6' : '#cbe8f8'}); };
function snooze(x, y, now) {        // snot bubble and rising Zs
  const k = now % 2400 / 2400, r = k < .75 ? 1 + k * 5 : Math.max(1, 4.7 - (k - .75) * 15);
  const cx = x + 1 + r, cy = y - 5;
  for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {
    const d = Math.hypot(a, b);
    if (d <= r) box(d > r - 1 ? '#7d9fd6' : '#d8f0fb', Math.round(cx) + a, Math.round(cy) + b, 1, 1);
  }
  if (r > 2) box('#ffffff', Math.round(cx - r / 2), Math.round(cy - r / 2), 1, 1);
  zzz(x, y, now);
}
function zzz(x, y, now) {
  for (let i = 0; i < 3; i++) {
    const t = (now / 2700 + i / 3) % 1, s = 3 + Math.floor(t * 3), X = Math.round(x + 9 + t * 7 + Math.sin(t * 9)), Y = Math.round(y - 20 - t * 16);
    if (t > .92) continue;
    for (const [c, o] of [['#fffdf0', 1], [INK, 0]]) {
      box(c, X + o, Y + o, s, 1); box(c, X + o, Y + o + s - 1, s, 1);
      for (let j = 1; j < s - 1; j++) box(c, X + o + s - 1 - j, Y + o + j, 1, 1);
    }
  }
}
function edgeMark(tx, ty, paint, c = '#ee6f5a') {      // a small sign at the edge of the screen for something out of sight
  const x = tx - cam.x, y = ty - cam.y;
  if (x > -50 && x < W + 50 && y > -50 && y < H + 50) return;
  const X = Math.round(Math.max(16, Math.min(W - 16, x))), Y = Math.round(Math.max(32, Math.min(H - 44, y)));
  box(INK, X - 10, Y - 9, 20, 17); box('#fffdf0', X - 9, Y - 8, 18, 15); paint(X, Y);
  const a = Math.atan2(y - Y, x - X), ax = Math.round(X + Math.cos(a) * 13), ay = Math.round(Y + Math.sin(a) * 12);
  box(INK, ax - 2, ay - 2, 5, 5); box(c, ax - 1, ay - 1, 3, 3);
}
function drawEdges() {               // the way home, and to animals that have wandered off
  edgeMark(BOX.x, BOX.y - 10, (X, Y) => g.drawImage(art.box, 0, 0, 28, 22, X - 7, Y - 7, 14, 11));
  for (const a of farm.animals) if (strayed(a)) edgeMark(a.x, a.y - 8, (X, Y) => a.kind === 'cow' ? g.drawImage(art.animals, 0, 48, 32, 24, X - 8, Y - 7, 16, 12) : g.drawImage(art.animals, 8, 7, 16, 16, X - 7, Y - 8, 14, 14), '#e8c95a');
}
