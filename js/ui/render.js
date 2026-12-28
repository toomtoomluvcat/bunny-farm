// One frame, in layers: land, then everything that stands on it from back to front, then marks, then the screen itself.
const shadow = (x, y) => { box('rgba(92,79,145,.2)', x - 7, y - 1, 14, 2); box('rgba(92,79,145,.2)', x - 5, y + 1, 10, 1); };

// Each of these adds [depth, paint] pairs; a bigger depth is painted later.
function addPlots(list, aim) {
  PLOTS.forEach(({x, y}, i) => { if (farm.land[i]) box('#8f6a5c', x - 11, y - 10, 22, 21); });      // rim around the bed
  PLOTS.forEach(({x, y}, i) => {
    const p = farm.plots[i];
    if (farm.land[i]) g.drawImage(art.soil, p?.watered ? 20 : 0, 0, 20, 18, x - 10, y - 9, 20, 18);
    if (i === aim) list.push([1, () => { for (const [a, b] of [[-10, -9], [9, -9], [-10, 8], [9, 8]]) {
      const sx = a < 0 ? 0 : -3, sy = b < 0 ? 0 : -3;
      box('#fffdf0', x + a + sx, y + b, 4, 1); box('#fffdf0', x + a, y + b + sy, 1, 4);
    } }]);
    if (!p) return;
    const st = stage(progress(p)), who = act?.plot === i ? act : crew.map(h => h.job).find(j => j?.there && j.plot === i);
    const pulling = who?.name === 'pull';
    const wob = pulling ? Math.round(Math.sin(who.t / 35)) : 0, lift = pulling && (who === act ? column(ACTS.pull.seq, act.t) : column([[14, 420], [15, 160]], who.t)) === 15 ? 2 : 0;
    list.push([st ? y + 5 : 1, () => crop(g, p.kind, st, x - 8 + wob, y - 7 - lift)]);
  });
}
function addScenery(list, now) {
  PROPS.forEach(([c, px, py, r]) => seen(px, py, 16) && list.push([r ? py : 0, () => g.drawImage(art.props, c * 16, 0, 16, 16, px - 8, py - 15, 16, 16)]));
  list.push([BOX.y, () => g.drawImage(art.box, storeMode === 'box' || crew.some(h => h.job?.box && h.job.there) ? 28 : 0, 0, 28, 22, BOX.x - 14, BOX.y - 21, 28, 22)]);
  if (seen(SHOP.x, SHOP.y, 70)) list.push([SHOP.y, () => drawShop(now)]);
  for (const b of farm.built) if (seen(b.c * GRID, b.r * GRID)) list.push([b.r * GRID + 9, () => drawBuild(b)]);
  for (const a of farm.animals) if (seen(a.x, a.y)) { list.push([a.y, () => drawAnimal(a, now)]); list.push([1e6, () => drawNeed(a, now)]); }
  if (!act && isBuild(farm.bag[farm.slot]?.id)) list.push([1, () => drawSpot(farm.bag[farm.slot].id, now)]);
  for (const t of farm.trees) if (seen(t.x, t.y, 36)) list.push([t.y, () => drawTree(t, treeStage(t), now)]);
  for (const t of falling) list.push([t.y, () => drawTree(t, t.stage, now)]);
  for (const f of farm.fires) if (seen(f.x, f.y)) list.push([f.y, () => drawFire(f, now)]);
  if (act?.name === 'chop' || act?.name === 'dig') list.push([farm.y + .1, drawTool]);
}
function addPeople(list, now) {
  const x = Math.round(farm.x), y = Math.round(farm.y);
  list.push([farm.y, () => {
    shadow(x, y);
    g.drawImage(art.owner, (act?.name === 'fish' ? (act.kind ? 15 : 10) : act ? column(ACTS[act.name].seq, act.t) : column(me.anim, me.t)) * CELL, ROW[farm.dir] * CELL, CELL, CELL, x - FEET.x, y - FEET.y, CELL, CELL);
    if (act?.name === 'fish') drawLine(farm.x, farm.y, farm.dir, act.x, act.y, {bite: biting(), kind: act.kind, land: Math.min(1, act.t / LAND)}, now);
  }]);
  if (biting()) list.push([1e6, () => drawBite(farm.x, farm.y)]);
  for (const h of crew) list.push([h.y, () => {
    const X = Math.round(h.x), Y = Math.round(h.y);
    shadow(X, Y);
    if (playing(h)) playBody(h, X, Y); else rabbit(g, h.id, helperColumn(h), h.dir, X - FEET.x, Y - FEET.y);
    if (h.job?.name === 'fish' && h.job.there) drawLine(h.x, h.y, 'right', h.x + 25, h.y - 1, {bite: h.fish - h.job.t < 600}, now);
  }]);
  for (const v of guests) list.push([v.y, () => { shadow(Math.round(v.x), Math.round(v.y)); drawGuest(v, now); }]);
}
function addLoose(list, now) {           // eggs and things on the grass
  for (const e of farm.eggs) list.push([e.y, () => drawEgg(e, now)]);
  for (const s of farm.ground) {
    list.push([s.y - (s.t > 0 ? REACH + 1 : 0), () => drawGround(s)]);
    if (s.t > 0) list.push([1e6, () => bar(s.t / PICK_UP, Math.round(farm.x), Math.round(farm.y) - 31, '#6fb57c', '#b7dc9c')]);      // picking it up
  }
}

// ---- marks over the world
function drawSeeds() {
  const x = Math.round(farm.x), y = Math.round(farm.y);
  if (act?.name === 'plant' && act.t > 200 && act.t < 420) {           // seeds in the air
    const k = (act.t - 200) / 220, t = PLOTS[act.plot];
    for (let i = 0; i < 4; i++) box('#fbeec0', Math.round(x + (t.x - 5 + i * 3 - x) * k), Math.round(y - 8 + (t.y - y + 8) * k - Math.sin(k * Math.PI) * (7 + i % 2 * 3)), 1, 2);
  }
}
function drawPlotMarks(aim, now) {       // thirsty, growing or ripe
  PLOTS.forEach(({x, y}, i) => {
    const p = farm.plots[i];
    if (!p || act?.plot === i && act.name !== 'plant' || crew.some(h => h.job?.there && h.job.plot === i)) return;
    const f = progress(p), bob = Math.floor(now / 400 + i) % 2;
    if (!p.watered) {                                                   // thirsty: water drop
      const X = x, Y = y - 9 - bob;
      box(INK, X - 1, Y, 2, 1); box(INK, X - 2, Y + 1, 4, 1); box(INK, X - 3, Y + 2, 6, 4); box(INK, X - 2, Y + 6, 4, 1);
      box('#7fb6e6', X - 1, Y + 1, 2, 1); box('#7fb6e6', X - 2, Y + 2, 4, 4); box('#cbe8f8', X - 1, Y + 3, 1, 2);
    } else if (f < 1) timeBar(p, x, y - 8);
    else if (bob) { box('#fffdf0', x + 7, y - 11, 1, 3); box('#fffdf0', x + 6, y - 10, 3, 1); }
    else { box('#fffdf0', x - 9, y - 8, 1, 3); box('#fffdf0', x - 10, y - 7, 3, 1); }
  });
  const p = farm.plots[aim];
  if (p?.watered && progress(p) < 1) {                                  // exact time left on the plot you face
    const s = clock(p), t = PLOTS[aim], w = s.length * 4 + 3, X = t.x - (w >> 1), Y = t.y - 19;
    box(INK, X, Y, w, 9); box('#fffdf0', X + 1, Y + 1, w - 2, 7); digits(s, X + 2, Y + 2, INK);
  }
}
function drawRabbitMarks(now) {          // mood, work and what they carry
  for (const h of crew) {
    const X = Math.round(h.x), Y = Math.round(h.y), m = moodOf(h.id), up = Y - 23 - (farm.helpers[h.id].hat ? 4 : 0), w = Math.max(1, Math.round(farm.helpers[h.id].mood / 100 * 12));
    if (!playing(h)) { box(INK, X - 7, up, 14, 4); box('#fffdf0', X - 6, up + 1, 12, 2); box(m.colour, X - 6, up + 1, w, 2); box(m.light, X - 6, up + 1, w, 1); }   // mood
    if (playing(h)) playExtras(h, X, Y, now);
    if (asleep(h.id) && !h.meal) snooze(X, Y, now + h.home.y * 90);
    else if (m.slow > 2 && h.dir === 'down' && now % 1400 < 900) box('#7fb6e6', X + 4, Y - 7 + Math.floor(now % 1400 / 300), 1, 2);           // tear
  }
  for (const h of crew) if (h.job?.there && !h.job.box)                 // how far along a rabbit is
    bar(h.job.t / h[h.job.name], Math.round(h.x), Math.round(h.y) - 29 - (farm.helpers[h.id].hat ? 4 : 0), ...(h.job.name === 'water' || h.job.name === 'fish' ? ['#7fb6e6', '#cbe8f8'] : h.job.name === 'plant' ? ['#e8c95a', '#fff0a8'] : ['#ee9aa8', '#fbc3c6']));
  for (const h of crew) {                                              // what it carries: orange = vegetables, yellow = seeds
    const pack = farm.helpers[h.id], tags = [[pack.load.length, '#f0a04f'], [pack.seed.n, '#e8c95a']].filter(t => t[0]);
    let X = Math.round(h.x) - tags.reduce((n, t) => n + String(t[0]).length * 4 + 7, 0) / 2 | 0;
    for (const [n, c] of tags) {
      const w = String(n).length * 4 + 6, Y = Math.round(h.y) + 3;
      box(INK, X, Y, w, 7); box('#fffdf0', X + 1, Y + 1, w - 2, 5); box(c, X + 1, Y + 1, 3, 5); digits(n, X + 5, Y + 1, INK); X += w + 1;
    }
  }
  const near = !act && !talkTo && $('store').hidden && nearRabbit();
  if (near) {                                                          // T key bubble over the rabbit you can talk to
    const X = Math.round(near.x), Y = Math.round(near.y) - 42 - Math.floor(now / 500) % 2;
    box(INK, X - 5, Y, 11, 10); box('#fffdf0', X - 4, Y + 1, 9, 8); box(INK, X - 1, Y + 10, 3, 1); box(INK, X, Y + 11, 1, 1);
    box(INK, X - 2, Y + 2, 5, 1); box(INK, X, Y + 3, 1, 5);
  }
}
function drawNotes() {
  for (const n of notes) {                                              // vegetable pops out, seeds counted beside it
    const Y = Math.max(cam.y + 8, Math.round(n.y - Math.min(n.t * 40, 12) - n.t * 4)), X = Math.round(n.x);
    if (n.id) { icon(g, n.id, X - 8, Y - 8); if (n.n) { box('#fffdf0', X + 7, Y - 3, 9, 7); digits('+' + n.n, X + 8, Y - 2, INK); } continue; }      // fish or wood
    crop(g, n.kind, 5, X - 17, Y - 5);
    box(INK, X, Y, 21, 9); box('#fffdf0', X + 1, Y + 1, 19, 7); digits('+' + n.n, X + 3, Y + 2, INK);
    for (const [a, b] of [[13, 2], [16, 3], [14, 5]]) box('#cfae62', X + a, Y + b, 1, 2);
  }
}
function drawPurse() {
  { const s = String(farm.money), w = 19 + s.length * 4, X = W - 4 - w - notch; box(INK, X, 4, w, 13); box('#fffdf0', X + 1, 5, w - 2, 11); icon(g, 'good:coin', X + 1, 1); digits(s, X + 16, 8, INK); }      // purse
}

function draw(now) {
  g.imageSmoothingEnabled = false;
  moveCamera();
  g.setTransform(1, 0, 0, 1, -cam.x, -cam.y);
  drawLand();
  for (const p of PONDS) if (seen(p.x, p.y, 60)) drawPond(now, p);
  const aim = act ? act.plot : facing(), list = [];
  addPlots(list, aim); addScenery(list, now); addPeople(list, now); addLoose(list, now);
  list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  for (const b of bits) box(b.c, Math.round(b.x), Math.round(b.y), 1, 2);
  drawSeeds(); drawPlotMarks(aim, now); drawRabbitMarks(now); drawNotes();
  g.setTransform(1, 0, 0, 1, 0, 0);
  drawEdges(); drawPurse(); paintHint();
}
