// The owner, the helpers, the visitors and the shopkeeper.
// ---- rabbit helpers: slow, each a little better at one thing, none as fast as the owner
const OWNER = {walk: 55, run: 95};           // the owner waters in 1.2 s and harvests in 0.9 s
const HELPERS = [                            // walk in pixels a second; water, pull and plant in ms; carry = things at once; only rabbits with a fish time can fish, luck is their catch chance
  {id: 'mochi', label: 'Mochi', trait: 'Quick feet', walk: 26, water: 6000, pull: 6000, plant: 4000, best: 'plant', fav: 'soup', hobby: 'run', carry: 5, home: {x: 18, y: 72}},
  {id: 'latte', label: 'Latte', trait: 'Good at watering', walk: 14, water: 3000, pull: 7000, plant: 6000, fish: 24000, luck: 0.45, skill: 'lucky fisher', best: 'water', fav: 'stew', hobby: 'nap', carry: 5, home: {x: 34, y: 92}},
  {id: 'misty', label: 'Misty', trait: 'Strong puller', walk: 14, water: 6000, pull: 3000, plant: 7000, best: 'pull', fav: 'salad', hobby: 'roll', carry: 5, home: {x: 18, y: 112}},
  {id: 'cocoa', label: 'Cocoa', trait: 'Big pockets', walk: 14, water: 7000, pull: 5000, plant: 6000, fish: 14000, skill: 'fast fisher', best: 'fish', fav: 'pie', hobby: 'chase', carry: 10, home: {x: 34, y: 132}},
];
const VISITORS = {
  hazel: {label: 'Hazel', town: 'Cloverton', hat: 'straw', colours: {straw: ['mint', 'snow']}},
  snowy: {label: 'Snowy', town: 'Frostbury', hat: 'beanie', colours: {beanie: ['sky', 'snow']}},
  slate: {label: 'Slate', town: 'Pebble Bay', hat: 'bucket', colours: {bucket: ['butter', 'snow']}},
  honey: {label: 'Honey', town: 'Beeswick', hat: 'mushroom', colours: {mushroom: ['peach', 'snow']}},
};
const KEEPER = {id: 'olive', label: 'Olive', hat: '', colours: {}};
const ROLES = {plant: 'Sow seeds', water: 'Water', pull: 'Harvest', fish: 'Go fishing'};      // fishing only for rabbits with a fish time
const JOB_OF = {plant: 'sowing seeds', water: 'watering', pull: 'harvesting', fish: 'fishing'};
const MOOD_MINUTES = 20;           // from full to empty while the game is open
const MOODS = [                    // from the best down: lowest mood, how many times longer everything takes
  {name: 'Happy', from: 60, slow: 1, colour: '#6fb57c', light: '#b7dc9c'},
  {name: 'Sad', from: 35, slow: 1.6, colour: '#e8c95a', light: '#fff0a8'},
  {name: 'Very sad', from: 10, slow: 3.5, colour: '#ef8f4c', light: '#ffc490'},
  {name: 'Asleep from hunger', from: -1, slow: Infinity, colour: '#dd5b6d', light: '#f7a3ab'},
];
const PATIENCE = [                    // seconds of waiting while the game is open
  {name: 'calm', until: 240, colour: '#6fb57c', light: '#b7dc9c'},
  {name: 'bored', until: 480, colour: '#e8c95a', light: '#fff0a8'},
  {name: 'angry', until: 720, colour: '#dd5b6d', light: '#f7a3ab'},      // then they leave
];
const HUNGRY = 85, SMELL = 45;       // a rabbit goes for food below this mood; a sleeping one only smells food this close
