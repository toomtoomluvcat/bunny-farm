// Phones and tablets: a stick to walk, buttons for the commands, and a choice of what a tap does in the windows.
const touch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');      // ?touch tries it with a mouse
const HOLD = 450;                    // ms: holding Use or Drop does it for the whole stack

// every text is written for the keyboard; this names the buttons instead
const WORDS = [[/Press E to put one in, Shift\+E for all/, 'Tap Use to put one in, hold it for all'], [/Press E/g, 'Tap Use'], [/press E/g, 'tap Use'], [/Press T/g, 'Tap Talk'], [/Press I/g, 'Tap Rabbits'], [/Press C/g, 'Tap Craft'], [/with keys 1 to 8 /, '']];
const words = text => touch && text ? WORDS.reduce((t, [a, b]) => t.replace(a, b), text) : text;

// ---- what a tap does: a mouse has Shift and a right button for this
let tap = 'all';                     // 'all', 'half' or 'across'
const across = e => e.shiftKey || tap === 'across';
const TAPS = {box: [['all', 'Whole stack'], ['half', 'Half or one'], ['across', 'Send across']], bag: [['all', 'Whole stack'], ['half', 'Half or one'], ['across', 'Hat on a rabbit']], craft: [['all', 'Make one'], ['across', 'Make all']], shop: [['all', 'One'], ['across', 'Sell all']]};
function paintTap() {
  if (!touch || !storeMode) return;
  const html = TAPS[storeMode].map(([v, label]) => `<button type="button" data-v="${v}" aria-pressed="${v === tap}">${label}</button>`).join('');
  if ($('tap').innerHTML === html) return;
  $('tap').innerHTML = html;
  for (const b of $('tap').children) b.onclick = () => { tap = b.dataset.v; paintTap(); };
}
const paintBusy = () => document.body.classList.toggle('busy', !!talkTo || !!storeMode);      // hides the controls under a window
function paintUse(label) { if (touch && $('touch-use').textContent !== label) $('touch-use').textContent = label; }

function touchPanel() {
  if (!touch) return;
  document.documentElement.classList.add('touch');
  const area = $('stick'), knob = area.firstElementChild;
  let finger = null;
  const push = e => {
    const r = area.getBoundingClientRect(), R = r.width / 2, x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R, d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1;
    stick.x = d < .2 ? 0 : x * k; stick.y = d < .2 ? 0 : y * k;
    knob.style.transform = `translate(${x * k * R * .6}px,${y * k * R * .6}px)`;
    area.classList.toggle('run', d > .85);
  };
  const free = e => { if (e.pointerId !== finger) return; finger = null; stick.x = stick.y = 0; knob.style.transform = ''; area.classList.remove('run'); };
  area.onpointerdown = e => { e.preventDefault(); if (finger !== null) return; finger = e.pointerId; try { area.setPointerCapture(finger); } catch {} push(e); };
  area.onpointermove = e => { if (e.pointerId === finger) push(e); };
  area.onpointerup = area.onpointercancel = area.onlostpointercapture = free;
  for (const b of $('pad').children) {
    let timer = 0;
    const run = all => { if (b.dataset.do !== 'use') return COMMANDS[b.dataset.do](all); fast = all; use(); fast = false; };
    b.onpointerdown = e => { e.preventDefault(); b.classList.add('down'); run(false); if (b.dataset.do !== 'talk') timer = setTimeout(() => { if (!document.body.classList.contains('busy') && !act) run(true); }, HOLD); };
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => { clearTimeout(timer); b.classList.remove('down'); };
    b.onclick = e => { if (!e.detail) run(false); };      // from a keyboard or a screen reader
  }
  addEventListener('contextmenu', e => e.preventDefault());
  const full = $('open-full'), root = document.documentElement;
  full.hidden = !root.requestFullscreen;            // iPhones cannot; there the home screen icon does it
  full.onclick = async () => { try { if (document.fullscreenElement) return await document.exitFullscreen(); await root.requestFullscreen({navigationUI: 'hide'}); await screen.orientation?.lock?.('landscape'); } catch {} };
}
