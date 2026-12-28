// Rabbits from other towns queue up, ask for things and trade.
const feels = d => PATIENCE.find(p => d.wait < p.until) || PATIENCE[2];
const guests = [];                   // the visitors on screen; farm.guests = [{who, quest, wait}] is the queue that gets saved
const isGuest = id => String(id).startsWith('guest:');
const waiting = () => guests.filter(v => !v.leaving);
const guestNow = () => guests.find(v => v.id === talkTo);
function gifts() {                   // what this farm can still use, and nobody in the queue offers yet
  const offered = (type, kind) => farm.guests.filter(d => d.quest.gift.type === type && (!kind || d.quest.gift.kind === kind)).length;
  const list = [{type: 'seeds', kind: pick(farm.crops), n: between(4, 7)}, {type: 'money', n: between(14, 22)}];
  const crops = KINDS.filter(k => !farm.crops.includes(k) && !offered('crop', k)), rabbits = HELPERS.filter(h => !farm.rabbits.includes(h.id) && !farm.eggs.some(e => e.id === h.id) && !offered('egg', h.id));
  const recipes = Object.keys(FOODS).filter(f => !farm.recipes.includes(f) && !offered('recipe', f) && FOODS[f].recipe.every(k => k === 'fish' || farm.crops.includes(k) || owns(PRODUCE[k])));
  if (farm.land.filter(l => !l).length > stock('tool:hoe') + offered('hoe') * HOE_DIGS) list.push({type: 'hoe', n: HOE_DIGS});
  if (farm.bag.length + offered('bag') * BAG_ADDS < BAG_MAX) list.push({type: 'bag'});
  const hat = randomHat();
  if (!count(farm.bag, hat)) list.push({type: 'hat', kind: hat});
  if (crops.length) list.push({type: 'crop', kind: crops[0], n: 3});
  if (recipes.length) list.push({type: 'recipe', kind: pick(recipes)});
  if (rabbits.length) list.push({type: 'egg', kind: rabbits[0].id});
  return list;
}
function makeQuest() {
  const list = gifts(), first = FIRST[farm.trades + farm.guests.length];
  if (first && farm.fresh && first.ask.every(a => split(a.id).type !== 'veg' || farm.crops.includes(split(a.id).kind)) && (['seeds', 'hat'].includes(first.gift.type) || list.some(x => x.type === first.gift.type && (!first.gift.kind || x.kind === first.gift.kind)))) return structuredClone(first);
  const useful = list.filter(x => x.type !== farm.lastGift), gift = pick(useful);
  const pool = [...farm.crops.map(k => 'veg:' + k), ...['minnow', 'bluegill', 'carp', 'trout', 'catfish'].map(k => 'fish:' + k), ...farm.recipes.map(f => 'food:' + f), 'good:wood', ...Object.keys(PRODUCE).filter(k => owns(PRODUCE[k])).map(k => 'good:' + k)];
  const ids = pool.sort(() => Math.random() - .5).slice(0, between(1, 2));
  return {gift, ask: ids.map(id => ({id, n: Math.max(1, Math.min(['veg', 'good'].includes(split(id).type) ? 9 : 3, Math.round(PRICE[gift.type] / ids.length / worth(id))))}))};
}
const giftName = ({type, kind, n}) => ({seeds: () => many('seed:' + kind, 2).replace('2', n).replace('seedss', 'seeds'), money: () => `${n} coins`, hoe: () => `a hoe that digs ${n} new plots`, bag: () => `a bag with ${BAG_ADDS} more slots`,
  hat: () => `a ${plainName(kind).toLowerCase()} for one of your rabbits`, crop: () => `${n} seeds of something new: ${CROPS[kind].label.toLowerCase()}`, recipe: () => `my recipe for ${FOODS[kind].label.toLowerCase()}`, egg: () => 'a rabbit egg'})[type]();
const giftIcon = ({type, kind}) => ({seeds: 'seed:' + kind, crop: 'seed:' + kind, money: 'good:coin', hoe: 'tool:hoe', hat: kind, bag: 'good:bag', recipe: 'food:' + kind, egg: 'good:egg'})[type];
const payFor = quest => Math.round(PRICE[quest.gift.type] * 1.4);
function receive({type, kind, n}) {
  if (type === 'seeds') collect('seed:' + kind, n);
  if (type === 'money') farm.money += n;
  if (type === 'hoe') collect('tool:hoe', n);
  if (type === 'hat') collect(kind, 1);
  if (type === 'bag') { farm.bag.push(...Array(BAG_ADDS).fill(null)); barPanel(); storePanel(); }
  if (type === 'crop') { learn(kind); collect('seed:' + kind, n); }
  if (type === 'recipe') { farm.recipes.push(kind); recipeList(); }
  if (type === 'egg') farm.eggs.push({id: kind, x: 34 - farm.eggs.length * 14, y: 62, t: 0});
}
function learn(kind) { if (!farm.crops.includes(kind)) farm.crops.push(kind); }
function closeDeal(v) {
  const {quest} = v.data;
  farm.trades++; farm.lastGift = quest.gift.type; leave(v); receive(quest.gift);
  goodbye(`Thank you so much! ${THANKS[quest.gift.type]} Goodbye!`); changed();
}
function leave(v) { v.leaving = true; farm.guests.splice(farm.guests.indexOf(v.data), 1); }
function addGuest(data, at) { guests.push({id: 'guest:' + data.who, who: data.who, data, label: VISITORS[data.who].label, x: at.x, y: at.y, dir: 'right', anim: IDLE, t: 0, walk: 48, leaving: false}); }
function guestUpdate(dt) {
  for (const e of [...farm.eggs]) if ((e.t += dt) > HATCH) {
    farm.eggs.splice(farm.eggs.indexOf(e), 1); addRabbit(e.id, e.x, e.y);
    burst(e.x, e.y - 6, ['#fff3e4', '#f6f3cb', '#eab4b0'], 12, 40); tell(`${helper(e.id).label} hatched!`);
  }
  farm.guests.forEach((d, i) => { if (!guests.some(v => v.data === d)) addGuest(d, LINE(i)); });       // were waiting when the page closed
  if (farm.guests.length < LINE_MAX && (farm.nextGuest -= dt) < 0) {
    farm.nextGuest = between(...NEXT_GUEST);
    const free = Object.keys(VISITORS).filter(w => !guests.some(v => v.who === w));
    if (free.length) {
      const quest = makeQuest(), who = pick(free.filter(w => w !== farm.lastGuest).concat(free.length === 1 ? free : []));
      quest.story = pick(STORIES[split(quest.ask[0].id).kind] || STORIES[split(quest.ask[0].id).type]);
      const data = {who, quest, wait: 0};
      farm.guests.push(data); farm.lastGuest = who; addGuest(data, GATE); changed();
    }
  }
  for (const v of [...guests]) {
    if (talkTo === v.id) { v.dir = 'down'; rest(v, dt); continue; }
    if (v.leaving) { if (walkTo(v, GATE.x, GATE.y, dt)) guests.splice(guests.indexOf(v), 1); continue; }
    v.data.wait += dt;
    if (v.data.wait > PATIENCE[2].until) { leave(v); tell(`${v.label} got tired of waiting and left`); changed(); continue; }
    const to = LINE(farm.guests.indexOf(v.data));
    if (walkTo(v, to.x, to.y, dt)) { v.dir = 'down'; rest(v, dt * (feels(v.data).name === 'angry' ? 1.8 : 1)); }
  }
}
function drawGuest(v, now) {
  const mood = feels(v.data).name, angry = mood === 'angry' && !v.leaving, x = Math.round(v.x) + (angry && now % 1600 < 300 ? Math.floor(now / 50) % 2 : 0), y = Math.round(v.y);
  rabbit(g, v.who, mood === 'bored' && now % 3000 < 1400 && v.anim === IDLE ? 4 : column(v.anim, v.t), v.dir, x - FEET.x, y - FEET.y);
  if (v.leaving || talkTo || nearRabbit() === v) return;
  // what it came for, one thing at a time, over a bar of its patience
  const {ask} = v.data.quest, Y = y - 47 - Math.floor(now / 500) % 2, p = feels(v.data), left = Math.max(1, Math.round(14 * (1 - v.data.wait / PATIENCE[2].until)));
  bubble(ask[Math.floor(now / 1300) % ask.length].id, x, Y, angry ? '#b94560' : INK, 22);
  box('#dcd3df', x - 7, Y + 18, 14, 2); box(p.colour, x - 7, Y + 18, left, 2); box(p.light, x - 7, Y + 18, left, 1);
  if (mood === 'bored') for (let i = 0; i <= Math.floor(now / 500) % 3; i++) { box('#fffdf0', x + 10 + i * 4, y - 17, 3, 3); box(INK, x + 11 + i * 4, y - 16, 2, 2); }      // ...
  if (angry) for (const [a, b, w, h] of [[0, 2, 3, 1], [2, 0, 1, 3], [5, 0, 1, 3], [5, 2, 3, 1], [0, 5, 3, 1], [2, 5, 1, 3], [5, 5, 3, 1], [5, 5, 1, 3]]) box('#dd5b6d', x + 9 + a, y - 24 + b, w, h);      // cross mark
}
function drawEgg(e, now) {
  const near = e.t > HATCH - 10, wob = Math.sin(now / (near ? 70 : 260)) > (near ? 0 : .8) ? 1 : 0;
  box('rgba(92,79,145,.2)', e.x - 6, e.y - 1, 12, 2); icon(g, 'good:egg', e.x - 8 + wob, e.y - 15);
}
const facedGuest = () => waiting().map(v => [Math.hypot(v.x - farm.x, v.y - farm.y), v]).filter(([d, v]) => d < 26 && (v.x - farm.x) * VEC[farm.dir][0] + (v.y - farm.y) * VEC[farm.dir][1] > 4).sort((a, b) => a[0] - b[0])[0]?.[1];
