// Everything the owner can do with the Use button, first match wins. The same table makes the hint and the label on touch screens.
const ACTIONS = [                    // find: what it would act on, or nothing
  {label: 'Open', find: nearBox, hint: () => 'Press E to open the storage box', run: () => openStore('box')},
  {label: 'Shop', find: () => nearShop() && farm.dir === 'up', hint: () => 'Press E to visit the shop', run: () => openShop()},
  {label: 'Talk', find: () => facedGuest(), hint: v => `Press T to talk to ${v.label}`, run: v => openTalk(v.id)},
  {label: 'Milk', find: facedCow, hint: () => 'Press E to milk the cow', run: milk},
  {label: b => holds('tool:axe') ? 'Take' : {fence: b.open ? 'Close' : 'Open', water: 'Fill', trough: 'Put in'}[b.kind], find: facedBuild, hint: buildHint, run: useBuild},
  {label: () => holds('good:wood') ? 'Add wood' : holds('tool:axe') ? 'Take' : 'Cook', find: facedFire, run: useFire,
    hint: f => holds('good:wood') ? 'Press E to add wood' : holds('tool:axe') ? 'Press E to pick up the campfire' : f.fuel > 0 ? 'Press E to cook' : 'The fire is out. Hold wood and press E'},
  {label: 'Chop', find: facedTree, hint: t => holds('tool:axe') ? `Press E to chop the ${TREES[treeStage(t)].label}` : 'Hold the axe to chop this down',
    run: tree => { if (holds('tool:axe')) act = {name: 'chop', t: 0, tree}; else tell('Hold the axe to chop this down'); }},
  {label: 'Build', find: () => holds('tool:fire'), hint: () => fireSpot() ? 'Press E to build the campfire here' : 'There is no room for a campfire here', run: placeFire},
  {label: 'Build', find: () => isBuild(inHand()) && inHand(), hint: id => buildSpot(split(id).kind).ok ? `Press E to put the ${plainName(id).toLowerCase()} here` : 'It does not fit here', run: placeBuild},
  {label: 'Fish', find: facesPond, hint: () => 'Press E to fish', run: castLine},
  {label: p => ({dig: 'Dig', plant: 'Plant', water: 'Water', pull: 'Pick'}[plotJob(p.i)] || 'Use'), find: () => { const i = facing(); return i >= 0 && {i}; }, hint: p => plotHint(p.i), run: p => workPlot(p.i)},
];
function action() {                  // [entry, what it acts on] or null
  for (const a of ACTIONS) { const target = a.find(); if (target) return [a, target]; }
  return null;
}
function use() {
  if (act?.name === 'fish') return reel();
  if (act) return;
  if (!$('store').hidden) return openStore(false);
  const now = action();
  if (now) now[0].run(now[1]);
}
const DOING = {plant: 'Planting', water: 'Watering', pull: 'Pulling', dig: 'Digging', chop: 'Chopping', milk: 'Milking'};
function hint(now = action()) {
  if (act?.name === 'fish') return act.kind ? 'Got one!' : biting() ? 'Press E now!' : 'Wait for the float to dip...';
  if (act) return DOING[act.name];
  if (talkTo) return isGuest(talkTo) && page.options.length ? 'Arrow keys, then Enter. Esc to leave' : page.options.length ? 'Choose a job: arrow keys, then Enter. S shows skills, Esc to leave' : 'Goodbye!';
  if (!$('store').hidden) return {shop: 'Arrow keys to choose, Enter to buy or sell, E to close', craft: 'Arrow keys to choose, Enter to make it, E to close'}[storeMode] || 'Arrow keys to move, Enter to pick up or put down, E to close';
  const lying = farm.ground.find(s => s.away && Math.hypot(farm.x - s.x, farm.y - s.y) <= REACH);
  if (lying) return lying.t > 0 ? `Picking up ${plainName(lying.id).toLowerCase()}` : 'Your bag is full';
  const near = nearRabbit();
  return now ? now[0].hint(now[1]) : near ? `Press T to talk to ${near.label}` : '';
}
function paintHint() {
  const now = action(), text = touch && (talkTo || !$('store').hidden) ? '' : words(hint(now));
  if ($('hint').textContent !== text) $('hint').textContent = text;
  paintUse(act?.name === 'fish' ? 'Pull' : !now ? 'Use' : typeof now[0].label === 'function' ? now[0].label(now[1]) : now[0].label);
}
