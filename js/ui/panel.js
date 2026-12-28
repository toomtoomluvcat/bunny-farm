// The slot bar, messages, and the rabbits window.
function tell(text) {
  const tag = $('name');
  tag.getAnimations().forEach(a => a.cancel());
  if (!text) return;
  tag.textContent = words(text);
  tag.animate([{opacity: 1}, {opacity: 1, offset: .4}, {opacity: 0}], 2200);   // stays a moment, then fades slowly
}
// ---- side panel ------------------------------------------------------------
let shift = false;
function buttons(id, items, click) {
  $(id).innerHTML = items.map(([v, html, attr = '']) => `<button type="button" id="${id}-${v || 'none'}" data-v="${v}" ${attr}>${html}</button>`).join('');
  for (const b of $(id).children) b.onclick = e => { shift = e.shiftKey; click(b.dataset.v); if (e.detail) b.blur(); };   // give Space back to the game
}
const mine = () => farm.helpers[farm.chosen];      // the rabbit being dressed
function preview(b, id, hat) {
  const q = b.firstChild.getContext('2d'), own = farm.helpers[id].hat;
  q.clearRect(0, 0, 26, 26);
  farm.helpers[id].hat = hat; rabbit(q, id, asleep(id) ? 30 : 0, 'down', -3, 0); farm.helpers[id].hat = own;
}
function barPanel() {
  $('bar').innerHTML = farm.bag.map((_, i) => `<button type="button" id="slot-${i + 1}"><i>${i + 1}</i>${slotHtml}</button>`).join('');
  [...$('bar').children].forEach((b, i) => slotButton(b, 'bag', i, choose));      // while a window is open the bar is part of it
}
function helperPanel() {
  buttons('helper', HELPERS.filter(h => farm.rabbits.includes(h.id)).map(h => [h.id, `<canvas width="26" height="26" style="width:52px"></canvas>${h.label}<span class="mood"></span>`]), v => { farm.chosen = v; changed(); });
}
function hatPanel() {
  $('hats-slots').innerHTML = owned().map(() => `<button type="button" class="slot">${slotHtml}</button>`).join('');
  [...$('hats-slots').children].forEach((b, i) => {
    b.onclick = e => { hatClick(i, across(e)); if (e.detail) b.blur(); };
    b.oncontextmenu = e => { e.preventDefault(); hatClick(i, false); };
  });
}
function paintHats() {
  owned().forEach((id, i) => { const b = $('hats-slots').children[i], on = worn(id); if (!b) return; paintSlot(b, on && {id: on, n: ''}); b.setAttribute('aria-label', `${helper(id)?.label}: ${on ? itemName(on) : 'no hat'}`); });
}
function panel() {
  if (!farm.fresh && !farm.asked) {    // a farm from before visitors: offer the new beginning once
    $('begin').hidden = false;
    $('begin-new').onclick = startOver;
    $('begin-keep').onclick = () => { farm.asked = true; $('begin').hidden = true; changed(); };
  }
  barPanel(); storePanel(); talkPanel(); helperPanel();
  for (const mode of ['bag', 'craft']) $('open-' + mode).onclick = () => { openStore(storeMode === mode ? null : mode); $('open-' + mode).blur(); };
  $('new-farm').onclick = () => {      // asks once more before starting over
    const b = $('new-farm');
    if (b.dataset.sure) return startOver();
    b.dataset.sure = 1; b.textContent = 'Start over? Click again'; b.blur();
    setTimeout(() => { delete b.dataset.sure; b.textContent = 'New farm'; }, 4000);
  };

  const dots = Object.keys(TONES).map(t => [t, '', `class="dot" style="--c:${TONES[t][0]};--d:${TONES[t][1]}" title="${t}" aria-label="${t}"`]);
  const tint = i => v => { const c = [...colours(farm.chosen, mine().hat)]; c[i] = v; mine().colours[mine().hat] = c; changed(); };
  buttons('tone', dots, tint(0)); buttons('pattern', dots, tint(1));
  changed();
}
function changed() {
  save();
  const press = (id, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === v); };
  press('helper', farm.chosen);
  const h = HELPERS.find(h => h.id === farm.chosen);
  $('trait').textContent = `${h.trait}${h.skill ? ', ' + h.skill : ''}. Job: ${ROLES[mine().role].toLowerCase()}.`;

  paintStore(); paintTalk(); paintMoods();
  const c = mine().hat ? colours(farm.chosen, mine().hat) : [];
  press('tone', c[0]); press('pattern', c[1]);
  for (const id of ['tone', 'pattern']) { $(id).classList.toggle('off', !mine().hat); for (const b of $(id).children) b.disabled = !mine().hat; }
  [...$('bar').children].forEach((b, i) => { paintSlot(b, farm.bag[i]); b.setAttribute('aria-pressed', i === farm.slot); });

  for (const b of $('helper').children) preview(b, b.dataset.v, farm.helpers[b.dataset.v].hat);
}
function paintMoods() {            // bars in the side panel and the dialogue box
  const set = (el, id) => { const m = moodOf(id); el.style.setProperty('--w', Math.max(4, farm.helpers[id].mood) + '%'); el.style.setProperty('--m', m.colour); el.style.setProperty('--l', m.light); el.title = m.name; };
  for (const b of $('helper').children) set(b.querySelector('.mood'), b.dataset.v);
  if (talkTo && !isGuest(talkTo)) set($('talk-mood'), talkTo);
}
canvas.onclick = e => {               // click a rabbit to talk to it
  const r = canvas.getBoundingClientRect(), b = canvas.clientLeft, x = (e.clientX - r.left - b) / canvas.clientWidth * W + cam.x, y = (e.clientY - r.top - b) / canvas.clientHeight * H + cam.y;
  const h = [...crew, ...waiting()].find(h => Math.abs(h.x - x) < 10 && y > h.y - 24 && y < h.y + 3);
  if (h) openTalk(h.id); else if (Math.abs(x - SHOP.x) < 38 && y > SHOP.y - 66 && y < SHOP.y) openShop();
};
