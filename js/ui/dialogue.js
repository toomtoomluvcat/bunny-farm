// Talking: a hello, a choice, a goodbye.
let talkTo = null, page = null;      // page = {text, shown, options: [[label, action]], at}
// ---- the conversation: a hello, a choice of job, a goodbye --------------------
const lastHello = {};
function hello(id) {
  const line = asleep(id) ? ASLEEP : lastHello[id] = pick(VOICE[id].hello.filter(l => l !== lastHello[id]));
  show(line, [...Object.keys(ROLES).filter(r => helper(id)[r]).map(r => [ROLES[r] + (r === farm.helpers[id].role ? ' (now)' : ''), () => goodbye(asleep(id) ? (setRole(id, r), 'Zzz... okay... zzz') : `${setRole(id, r)} ${VOICE[id].bye}`)]),
    ['Never mind', () => openTalk(null)]]);
}
function goodbye(text) {         // closes by itself, or at once with any key or click
  show(text, []);
  $('card').hidden = $('deal').hidden = true;
}
function show(text, options) {
  $('card').hidden = isGuest(talkTo) || !skillsOn; $('show-skills').hidden = isGuest(talkTo) || !options.length; $('deal').hidden = !isGuest(talkTo);
  text = words(text); page = {text, options, shown: 0, at: 0, wait: 0};
  $('options').innerHTML = options.map(([label]) => `<button type="button"><span>${label}</span></button>`).join('');
  [...$('options').children].forEach((b, i) => {
    b.onclick = () => { if (page.shown < page.text.length) finishLine(); else { page.at = i; confirmOption(); } };
    b.onpointerenter = () => { page.at = i; paintPage(); };
  });
  $('line-full').textContent = text;
  paintPage();
}
function paintPage() {
  const done = page.shown >= page.text.length;
  $('line').firstChild.textContent = page.text.slice(0, page.shown); $('line').lastChild.textContent = page.text.slice(page.shown);
  $('options').classList.toggle('wait', !done);
  [...$('options').children].forEach((b, i) => b.classList.toggle('on', done && i === page.at));
}
function finishLine() { page.shown = page.text.length; paintPage(); }
function confirmOption() { if (page.options.length) page.options[page.at][1](); else openTalk(null); }
setInterval(() => {                  // letters appear one by one
  if (!talkTo) return;
  if (page.shown < page.text.length) { page.shown++; paintPage(); }
  else if (!page.options.length && ++page.wait > 80) openTalk(null);
}, 22);
let skillsOn = false;                // the skill card, S while talking to a rabbit of yours
function toggleSkills() { if (isGuest(talkTo) || !page.options.length) return; skillsOn = !skillsOn; $('card').hidden = !skillsOn; }
function talkKey(e) {                // returns true when the key was for the dialogue
  if (!talkTo) return false;
  const n = page.options.length, digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  const step = {ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1}[e.code];
  const go = ['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(e.code);
  e.preventDefault();
  if (e.code === 'Escape') openTalk(null);
  else if (e.code === 'KeyS') { if (!e.repeat) toggleSkills(); }
  else if (e.repeat && !step) return true;
  else if (page.shown < page.text.length) { if (go || step || digit) finishLine(); }
  else if (go || !n) confirmOption();
  else if (digit && digit[1] <= n) { page.at = digit[1] - 1; confirmOption(); }
  else if (step) { const to = page.at + step; page.at = (to + n) % n; paintPage(); }
  return true;
}
function openTalk(id) {
  if (id) { openStore(false); skillsOn = false; letGo(); if (!isGuest(id)) farm.chosen = id; }
  talkTo = id; $('talk').hidden = !id; paintBusy();
  if (id) { changed(); document.activeElement?.blur(); if (isGuest(id)) guestPage(); else hello(id); }
}
function talkPanel() {
  $('show-skills').onclick = () => { toggleSkills(); $('show-skills').blur(); };
  $('words').onclick = () => { if (page.shown < page.text.length) finishLine(); else if (!page.options.length) openTalk(null); };
}
function paintTalk() {
  if (!talkTo) return;
  $('talk-mood').hidden = isGuest(talkTo);
  if (isGuest(talkTo)) {
    const q = $('face').firstChild.getContext('2d');
    q.clearRect(0, 0, 26, 26); rabbit(q, guestNow().who, 0, 'down', -3, 0); $('who').textContent = guestNow().label;
    return;
  }
  const h = helper(talkTo), pack = farm.helpers[talkTo];
  $('who').textContent = h.label;
  preview($('face'), h.id, pack.hat);
  $('skills').innerHTML = skills(h).map(([l, n]) => `<li><span>${l}</span><i role="img" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map(k => `<u class="${k <= n ? 'on' : ''}"></u>`).join('')}</i></li>`).join('');
  const things = [...Array(pack.seed.n).fill('seed:' + pack.seed.kind), ...pack.load.map(l => (l.type || 'veg') + ':' + l.kind)];
  $('carry-count').textContent = `${things.length} of ${h.carry}`;      // one slot for each thing, also when they are the same
  $('carry').innerHTML = Array.from({length: Math.max(h.carry, things.length)}, () => `<span class="slot small">${slotHtml}</span>`).join('');
  [...$('carry').children].forEach((b, i) => things[i] && icon(b.firstChild.getContext('2d'), things[i]));
  paintMoods();
}
function guestPage(text) {
  const v = guestNow(), {quest} = v.data, who = VISITORS[v.who], pay = payFor(quest);
  const opening = {calm: `I am ${who.label} from ${who.town}. ${quest.story}`, bored: 'Yawn... I have been waiting for a while.', angry: 'Finally! I was about to go home!'}[feels(v.data).name];
  show(text || `${opening} Could I have ${quest.ask.map(a => many(a.id, a.n)).join(' and ')}? I will give you ${giftName(quest.gift)}.`, [
    ['Trade', () => {
      const missing = quest.ask.filter(a => stock(a.id) < a.n);      // counted now: rabbits may have just delivered
      if (missing.length) return guestPage(`You still need ${missing.map(a => many(a.id, a.n - stock(a.id))).join(' and ')}. Please hurry a little!`);
      for (const a of quest.ask) take(farm.box, a.id, a.n - take(farm.bag, a.id, a.n));
      closeDeal(v);
    }],
    ...(quest.gift.type === 'money' ? [] : [[`Pay ${pay} coins instead`, () => {
      if (farm.money < pay) return guestPage(`That is ${pay} coins, and you have ${farm.money}. Please hurry a little!`);
      farm.money -= pay; closeDeal(v);
    }]]),
    ['Not yet', () => openTalk(null)],
    ['No, thank you', () => { const cross = feels(v.data).name === 'angry'; leave(v); goodbye(cross ? 'Hmph! I waited all this time for nothing!' : 'Oh well. Maybe next time. Goodbye!'); changed(); }],
  ]);
  const slot = (id, label) => `<span class="deal-item"><canvas width="16" height="16" data-i="${id}"></canvas>${label}</span>`;
  $('deal').innerHTML = `<h2>Wants</h2>${quest.ask.map(a => slot(a.id, `${Math.min(stock(a.id), a.n)} / ${a.n}`)).join('')}<h2>Gives</h2>${slot(giftIcon(quest.gift), quest.gift.n ? 'x' + quest.gift.n : {bag: `+${BAG_ADDS} slots`, recipe: 'recipe', egg: 'new rabbit', hat: 'hat'}[quest.gift.type])}`;
  for (const c of $('deal').querySelectorAll('canvas')) icon(c.getContext('2d'), c.dataset.i);
}
