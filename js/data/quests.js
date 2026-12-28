// How a farm starts and what visitors ask and give.
const START = {seeds: 3, rabbits: ['mochi'], crops: ['carrot'], recipes: ['soup', 'grill'], land: i => i % 10 >= 3 && i % 10 <= 6 && (i / 10 | 0) >= 1 && (i / 10 | 0) <= 2};
const BAG_MAX = 12, BAG_ADDS = 2, HOE_DIGS = 5, HATCH = 45;             // HATCH in seconds
const FIRST_GUEST = 15, NEXT_GUEST = [90, 210];                         // seconds between visitors
const GATE = {x: -650, y: 48}, LINE = i => ({x: 110 - i * 26, y: 48}), LINE_MAX = 4;      // they queue up from the box
const PRICE = {seeds: 9, hat: 14, money: 13, hoe: 16, recipe: 18, crop: 22, bag: 26, egg: 34};      // how much each reward asks for
const FIRST = [                                                         // a new farm starts with these
  {ask: [{id: 'veg:carrot', n: 2}], gift: {type: 'seeds', kind: 'carrot', n: 5}},
  {ask: [{id: 'good:wood', n: 3}], gift: {type: 'hat', kind: 'hat:straw:butter:berry'}},
  {ask: [{id: 'veg:carrot', n: 4}], gift: {type: 'crop', kind: 'daikon', n: 3}},
  {ask: [{id: 'food:soup', n: 2}], gift: {type: 'egg', kind: 'latte'}},
  {ask: [{id: 'fish:minnow', n: 1}, {id: 'veg:daikon', n: 2}], gift: {type: 'hoe', n: HOE_DIGS}},
];
const STORIES = {
  veg: ['Our market is all out of vegetables.', 'My grandmother misses fresh food.', 'We are having a harvest party.'],
  fish: ['Our river has gone very quiet.', 'My little brother has never seen a fish.', 'The harbour cook sent me.'],
  good: ['Our nights are getting cold.', 'We are building a new bridge.'],
  henegg: ['We want to bake a big cake.', 'Our hens are on holiday.'],
  milk: ['The little ones are thirsty.', 'We are learning to make cheese.'],
  food: ['Everyone talks about your cooking.', 'It was a long, hungry walk.', 'We have a birthday tomorrow.'],
};
const THANKS = {hat: 'Press I to put it on a rabbit.', hoe: 'Hold the hoe and press E on the grass beside your soil.', bag: 'Your bar is longer now.', egg: 'Keep it on the grass. It will hatch soon!', recipe: 'Press C to see it.', crop: 'Grow them well!', seeds: 'Grow them well!', money: 'Spend it on the next visitor.'};
const SEED_PACK = 3, NEW_CROP = 12, WOOD_PRICE = 1, HAT_PRICE = 6;
