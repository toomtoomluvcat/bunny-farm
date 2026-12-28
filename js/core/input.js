// Input. Keys and touch buttons both end up in COMMANDS and walking(), so the game never needs to know which was used.
const COMMANDS = {
  use: () => use(),
  talk: () => nearShop() && !nearRabbit() ? openShop() : openTalk(nearRabbit()?.id || farm.chosen),      // the closest rabbit, or the one chosen in the panel
  drop: all => dropKey(all),
  bag: () => openStore(storeMode === 'bag' ? null : 'bag'),
  craft: () => openStore(storeMode === 'craft' ? null : 'craft'),
};
const WALK_KEYS = {KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right'};      // physical keys, so a Thai layout works too
const held = [], stick = {x: 0, y: 0};      // keys that are down; how far the touch stick is pushed, up to 1
let fast = false;
const letGo = () => { held.length = 0; stick.x = stick.y = 0; fast = false; };
const moving = () => held.length > 0 || !!(stick.x || stick.y);
function walking() {                 // {dx, dy, dir, run}; no dir when standing still
  if (stick.x || stick.y) return {dx: stick.x, dy: stick.y, dir: Math.abs(stick.x) > Math.abs(stick.y) ? (stick.x > 0 ? 'right' : 'left') : stick.y > 0 ? 'down' : 'up', run: Math.hypot(stick.x, stick.y) > .85};
  let dx = 0, dy = 0;
  for (const d of new Set(held.map(k => WALK_KEYS[k]))) { dx += VEC[d][0]; dy += VEC[d][1]; }
  if (!dx && !dy) return {dx, dy, dir: null, run: false};
  return {dx, dy, dir: held.map(k => WALK_KEYS[k]).filter(d => VEC[d][0] * dx + VEC[d][1] * dy > 0).pop() || farm.dir, run: fast};      // the newest key decides
}
const shut = () => { openStore(false); openTalk(null); };
addEventListener('keydown', e => {
  fast = e.shiftKey;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (talkKey(e)) return;
  const once = (name, ...args) => { e.preventDefault(); if (!e.repeat) COMMANDS[name](...args); };
  if (e.code === 'KeyQ') return once('drop', e.shiftKey);
  if (e.code === 'KeyI') return once('bag');
  if (e.code === 'KeyC') return once('craft');
  if (storeKey(e)) return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); return choose((farm.slot + (e.code === 'ArrowLeft' ? farm.bag.length - 1 : 1)) % farm.bag.length); }
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown') return e.preventDefault();
  if (e.code === 'Escape') return shut();
  if (WALK_KEYS[e.code]) { shut(); e.preventDefault(); if (!held.includes(e.code)) held.push(e.code); return; }
  if (e.code === 'Space' && e.target.closest?.('button')) return;     // let a focused button have it
  if (e.code === 'KeyE' || e.code === 'Space') return once('use');
  if (e.code === 'KeyT') return once('talk');
  const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
  if (n) { e.preventDefault(); if (!e.repeat) choose(n[1] - 1); }
});
addEventListener('keyup', e => { fast = e.shiftKey; const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); });
addEventListener('blur', letGo);
