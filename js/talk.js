// Mood, jobs and the dialogue box. Everything the rabbits say is written in js/lines.js.
const MOOD_MINUTES = 20;           // from full to empty while the game is open
const MOODS = [                    // from the best down: lowest mood, how many times longer everything takes
  {name: 'Happy', from: 60, slow: 1, colour: '#6fb57c', light: '#b7dc9c'},
  {name: 'Sad', from: 35, slow: 1.6, colour: '#e8c95a', light: '#fff0a8'},
  {name: 'Very sad', from: 10, slow: 3.5, colour: '#ef8f4c', light: '#ffc490'},
  {name: 'Asleep from hunger', from: -1, slow: Infinity, colour: '#dd5b6d', light: '#f7a3ab'},
];
const moodOf = id => MOODS.find(m => farm.helpers[id].mood > m.from);
const asleep = id => moodOf(id).slow === Infinity;
const ROLES = {plant: 'Sow seeds', water: 'Water', pull: 'Harvest', fish: 'Go fishing'};      // fishing only for rabbits with a fish time
const JOB_OF = {plant: 'sowing seeds', water: 'watering', pull: 'harvesting', fish: 'fishing'};

const pick = a => a[Math.floor(Math.random() * a.length)];
const helper = id => crew.find(h => h.id === id);
let talkTo = null, page = null;      // page = {text, shown, options: [[label, action]], at}

function setRole(id, role) {
  const pack = farm.helpers[id], h = helper(id);
  if (pack.role === role) return `I am already ${JOB_OF[role]}!`;
  pack.role = role;
  if (h) h.job = null;             // drops what it was doing; anything it carries goes to the box first
  changed();
  return h.best === role ? `${ROLES[role]}? That is what I do best. On my way!` : `Okay, I will switch to ${JOB_OF[role]}.`;
}
function mealMood(h, item) {         // how much a rabbit likes it
  const {type, kind} = split(item);
  return Math.round((type === 'food' ? FOODS[kind].mood : RAW_MOOD) * (type === 'food' && h.fav === kind ? 1.5 : 1));
}
function eat(h, item) {
  const pack = farm.helpers[h.id];
  pack.mood = Math.min(100, pack.mood + mealMood(h, item));
  burst(h.x, h.y - 20, ['#ee9aa8', '#fbc3c6', '#fffdf0'], 8, 25);
}
function skills(h) {               // [label, 0 to 5]
  const speed = ms => Math.max(1, Math.min(5, Math.round(8 - ms / 1000)));
  return [['Walking', h.walk > 20 ? 4 : 2], ['Sowing', speed(h.plant)], ['Watering', speed(h.water)], ['Harvesting', speed(h.pull)], ['Fishing', h.fish ? (h.fish < 15000 ? 5 : 2) : 0], ['Fish luck', h.fish ? (h.luck > CATCH ? 5 : 2) : 0], ['Carrying', h.carry > 5 ? 5 : 3]];
}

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
  page = {text, options, shown: 0, at: 0, wait: 0};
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
  if (id) { openStore(false); skillsOn = false; held.length = 0; if (!isGuest(id)) farm.chosen = id; }
  talkTo = id; $('talk').hidden = !id;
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
  $('carry').innerHTML = Array.from({length: Math.max(h.carry, things.length)}, () => `<span class="slot small">${slotHtml}</span>`).join('');
  [...$('carry').children].forEach((b, i) => things[i] && icon(b.firstChild.getContext('2d'), things[i]));
  paintMoods();
}
function paintMoods() {            // bars in the side panel and the dialogue box
  const set = (el, id) => { const m = moodOf(id); el.style.setProperty('--w', Math.max(4, farm.helpers[id].mood) + '%'); el.style.setProperty('--m', m.colour); el.style.setProperty('--l', m.light); el.title = m.name; };
  for (const b of $('helper').children) set(b.querySelector('.mood'), b.dataset.v);
  if (talkTo && !isGuest(talkTo)) set($('talk-mood'), talkTo);
}
