// Goods, dishes and what things are worth. The order of FOODS and GOODS is the order of their pictures.
const BAG = 8, STORE = 24;
const FOODS = {      // recipe order and slot do not matter
  soup: {label: 'Carrot soup', mood: 35, recipe: ['carrot', 'carrot']},
  salad: {label: 'Daikon salad', mood: 40, recipe: ['daikon', 'daikon']},
  stew: {label: 'Veggie stew', mood: 45, recipe: ['carrot', 'daikon']},
  curry: {label: 'Pumpkin curry', mood: 50, recipe: ['carrot', 'pumpkin']},
  pie: {label: 'Pumpkin pie', mood: 60, recipe: ['pumpkin', 'pumpkin']},
  feast: {label: 'Farm feast', mood: 100, recipe: ['carrot', 'daikon', 'pumpkin']},
  grill: {label: 'Grilled fish', mood: 35, recipe: ['fish']},          // any kind of fish
  sushi: {label: 'Sushi', mood: 55, recipe: ['fish', 'fish']},
  fishsoup: {label: 'Fish soup', mood: 50, recipe: ['daikon', 'fish']},
  fishpie: {label: 'Fish pie', mood: 65, recipe: ['fish', 'pumpkin']},
  shortcake: {label: 'Strawberry cake', mood: 60, recipe: ['strawberry', 'strawberry']},
  popcorn: {label: 'Popcorn', mood: 45, recipe: ['corn', 'corn']},
  chowder: {label: 'Corn chowder', mood: 60, recipe: ['corn', 'fish']},
  riceball: {label: 'Rice ball', mood: 45, recipe: ['rice', 'rice']},
  friedrice: {label: 'Fried rice', mood: 65, recipe: ['rice', 'henegg']},
  omelette: {label: 'Omelette', mood: 60, recipe: ['tomato', 'henegg']},
  bread: {label: 'Bread', mood: 45, recipe: ['wheat', 'wheat']},
  pancakes: {label: 'Pancakes', mood: 100, recipe: ['wheat', 'henegg', 'milk']},
  tomatosoup: {label: 'Tomato soup', mood: 65, recipe: ['tomato', 'milk']},
};
const RAW_MOOD = 10;        // a raw vegetable or fish is only a snack
const GOODS = {coin: 'Coins', hoe: 'Hoe', bag: 'Bag', egg: 'Rabbit egg', axe: 'Axe', wood: 'Wood', fire: 'Campfire', henegg: 'Egg', milk: 'Milk', trough: 'Food trough', water: 'Water trough', fence: 'Fence'};
const WORTH = {fish: 4, wood: 2, henegg: 4, milk: 9, ...Object.fromEntries([CROPS, FISH].flatMap(set => Object.entries(set).map(([k, v]) => [k, v.worth])))};      // in coins; 'fish' = any fish in a recipe
