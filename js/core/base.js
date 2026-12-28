// Names used everywhere: the canvas, directions, colours and small helpers.
const $ = id => document.getElementById(id);
const canvas = $('game'), g = canvas.getContext('2d');
let W = 320, H = 192;      // what the camera sees; follows the window
const CELL = 32, FEET = {x: 16, y: 24};
const ROW = {down: 0, up: 1, right: 2, left: 3};
const VEC = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
const INK = '#5c4f91';
// ---- crops: real minutes from watering to ripe -----------------------------
// open index.html?speed=60 to test 60 times faster (that farm is saved separately)
const SPEED = Math.max(1, Number(new URLSearchParams(location.search).get('speed')) || 1);
const pick = a => a[Math.floor(Math.random() * a.length)];
const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
