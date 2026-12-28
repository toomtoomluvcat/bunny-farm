// How rabbits feel, and eating.
const moodOf = id => MOODS.find(m => farm.helpers[id].mood > m.from);
const asleep = id => moodOf(id).slow === Infinity;
function mealMood(h, item) {         // how much a rabbit likes it
  const {type, kind} = split(item);
  return Math.round((type === 'food' ? FOODS[kind].mood : RAW_MOOD) * (type === 'food' && h.fav === kind ? 1.5 : 1));
}
function eat(h, item) {
  const pack = farm.helpers[h.id];
  pack.mood = Math.min(100, pack.mood + mealMood(h, item));
  burst(h.x, h.y - 20, ['#ee9aa8', '#fbc3c6', '#fffdf0'], 8, 25);
}
function setRole(id, role) {
  const pack = farm.helpers[id], h = helper(id);
  if (pack.role === role) return `I am already ${JOB_OF[role]}!`;
  pack.role = role;
  if (h) h.job = null;             // drops what it was doing; anything it carries goes to the box first
  changed();
  return h.best === role ? `${ROLES[role]}? That is what I do best. On my way!` : `Okay, I will switch to ${JOB_OF[role]}.`;
}
function skills(h) {               // [label, 0 to 5]
  const speed = ms => Math.max(1, Math.min(5, Math.round(8 - ms / 1000)));
  return [['Walking', h.walk > 20 ? 4 : 2], ['Sowing', speed(h.plant)], ['Watering', speed(h.water)], ['Harvesting', speed(h.pull)], ['Fishing', h.fish ? (h.fish < 15000 ? 5 : 2) : 0], ['Fish luck', h.fish ? (h.luck > CATCH ? 5 : 2) : 0], ['Carrying', h.carry > 5 ? 5 : 3]];
}
