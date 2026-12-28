// What a happy rabbit does when there is no work. Each has a favourite and sometimes tries another.
const PLAYS = {
  run: {label: 'running laps', secs: 17},
  nap: {label: 'napping in the grass', secs: 16},
  roll: {label: 'rolling around', secs: 11},
  chase: {label: 'chasing butterflies', secs: 15},
  dance: {label: 'dancing', secs: 10},
};
const LAP = [[48, 50], [266, 50], [266, 148], [48, 148]];      // around the soil
const DANCE = ['down', 'right', 'down', 'left', 'down', 'up'];
const butterfly = p => ({x: 34 + Math.sin(p.t * .9) * 15, y: p.y - 6 + Math.sin(p.t * .55) * 14 + Math.sin(p.t * 5) * 2});

function startPlay(h, name) {
  name ||= Math.random() < .6 ? h.hobby : pick(Object.keys(PLAYS));
  h.play = {name, t: 0, y: h.home.y, lift: 0, turn: 0, ready: false, next: 0};
  if (name === 'run') h.play.next = LAP.map(([x, y], i) => [Math.hypot(x - h.x, y - h.y), i]).sort((a, b) => a[0] - b[0])[0][1];
}
function playUpdate(h, dt) {
  const p = h.play;
  if (!p.ready) {                                   // stroll to the spot first
    p.ready = p.name === 'run' || walkTo(h, p.name === 'roll' ? 16 : h.home.x, p.y, dt);
    return;
  }
  p.t += dt;
  if (p.name === 'run') {
    if (walkTo(h, ...LAP[p.next], dt, 45)) p.next = (p.next + 1) % 4;       // still slower than the owner
    p.lift = Math.abs(Math.sin(p.t * 11)) * 3;
    if (Math.random() < dt * 9) bits.push({x: h.x - VEC[h.dir][0] * 6, y: h.y, vx: 0, vy: -14, life: .3, c: '#eef0c0'});
  } else if (p.name === 'nap') {
    h.dir = 'right';
  } else if (p.name === 'roll') {
    const x = 33 - Math.cos(p.t * 1.15) * 17;
    h.dir = 'down'; h.x = x; p.turn = Math.floor((x - 16) / 6) % 8;      // eighths, as far as it travels
  } else if (p.name === 'chase') {
    const b = butterfly(p), side = b.x > h.x ? -7 : 7;
    if (walkTo(h, b.x + side, Math.max(40, b.y + 15), dt, 20)) h.dir = side < 0 ? 'right' : 'left';
    p.lift = Math.max(0, Math.sin(p.t * 4)) * 5;
  } else {
    const beat = p.t / .45;
    h.dir = DANCE[Math.floor(beat / 2) % DANCE.length]; p.lift = Math.abs(Math.sin(beat * Math.PI)) * 4;
    h.x = h.home.x + Math.round(Math.sin(beat * Math.PI / 2) * 3);
  }
  if (p.t > PLAYS[p.name].secs) { h.play = null; h.bored = 2 + Math.random() * 4; }
}
function playColumn(h) {
  const {name, t} = h.play;
  if (name === 'roll') return 30;                   // crouches just before and after
  if (name === 'dance') return 16 + Math.floor(t / .45 * 4) % 8;
  return column(WALK, h.t);
}
const playing = (h, name) => h.play?.ready && (!name || h.play.name === name);
function playBody(h, x, y) {       // the rabbit itself, in the air or on its side
  const p = h.play, up = Math.round(p.lift);
  if (p.name === 'roll' && p.t > .25 && p.t < PLAYS.roll.secs - .25)      // a round ball, hat tucked away
    return g.drawImage(art.ball, p.turn * 18, Object.keys(FURS).indexOf(h.id) * 18, 18, 18, x - 9, y - 16, 18, 18);
  if (p.name === 'nap') {            // nose on the ground, breathing slowly
    const hat = farm.helpers[h.id].hat, breath = Math.floor(p.t / 1.1) % 2;
    g.drawImage(art.nap, (breath + (hat ? 2 : 0)) * CELL, Object.keys(FURS).indexOf(h.id) * CELL, CELL, CELL, x - FEET.x, y - FEET.y, CELL, CELL);
    if (hat) g.drawImage(hatSheet(h.id, hat), (ROW.right + 2 * 4) * CELL, 0, CELL, 16, x - FEET.x + 5, y - FEET.y + 6, CELL, 16);      // ears back
    return;
  }
  rabbit(g, h.id, playColumn(h), h.dir, x - FEET.x, y - FEET.y - up);
}
function playExtras(h, x, y, now) {
  const p = h.play;
  if (p.name === 'nap') zzz(x + 2, y + 4, now);
  if (p.name === 'chase') {
    const b = butterfly(p), X = Math.round(b.x), Y = Math.round(b.y), open = Math.floor(p.t * 7) % 2;
    for (const s of [-1, 1]) {
      if (open) { box(INK, X + (s < 0 ? -4 : 1), Y - 3, 4, 6); box('#f0a9b4', X + (s < 0 ? -3 : 2), Y - 2, 2, 2); box('#f2dc84', X + (s < 0 ? -3 : 2), Y + 1, 2, 1); }
      else { box(INK, X + (s < 0 ? -2 : 1), Y - 3, 2, 5); box('#f0a9b4', X + (s < 0 ? -2 : 1), Y - 2, 1, 3); }
    }
    box(INK, X, Y - 2, 1, 5);
  }
  if (p.name === 'dance') for (let i = 0; i < 2; i++) {
    const t = (p.t / 1.8 + i / 2) % 1, X = Math.round(x + (i ? 10 : -13) + Math.sin(t * 8) * 2), Y = Math.round(y - 16 - t * 14);
    if (t > .9) continue;
    box(INK, X + 2, Y, 1, 6); box(INK, X + 3, Y, 2, 2); box(i ? '#dd5b6d' : '#815496', X, Y + 4, 3, 2);
  }
}
