// Where everything is and how big it is, in pixels.
// The farm keeps its place at 0-320, 0-192; the world reaches far out on every side.
const WORLD = {x0: -640, y0: -400, x1: 960, y1: 592};
const YARD = {x0: -60, y0: -34, x1: 372, y1: 216};      // nothing wild grows here
const ROAD = 46;                                        // y of the road visitors come along, from the west
const PLOTS = [], COLS = 10, ROWS = 5, TILE = {w: 20, h: 18};
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) PLOTS.push({x: 70 + c * TILE.w, y: 62 + r * TILE.h});   // centres
const BOX = {x: 160, y: 43};                 // middle of its base
const SHOP = {x: 236, y: 18};        // middle of the counter's base
const POND = {x: 304, y: 96, rx: 30, ry: 40};             // also in tools/build_farm.py
const PONDS = [POND, {x: -360, y: -190}, {x: 640, y: -230}, {x: 730, y: 370}, {x: -330, y: 390}, {x: 180, y: 430}, {x: 160, y: -290}];      // all the same shape
const SPOTS = [{x: 271, y: 76}, {x: 270, y: 119}, {x: 266, y: 97}];      // where rabbits stand
const GRID = 16;
const BUILDS = {fence: {w: 1}, trough: {w: 2, holds: 12}, water: {w: 2, holds: 10}};      // holds = vegetables, or drinks
// ---- trees --------------------------------------------------------------------
const TREES = [                      // minutes until the next stage; swings to fell; wood it gives
  {label: 'sapling', until: 6, hits: 1, wood: 1, r: 0, w: 5, h: 12},
  {label: 'young tree', until: 15, hits: 2, wood: 2, r: 4, w: 9, h: 28},
  {label: 'tree', until: 35, hits: 4, wood: 4, r: 5, w: 16, h: 46},
  {label: 'big tree', until: Infinity, hits: 6, wood: 8, r: 8, w: 25, h: 66},
];
const TREE_START = 230, TREE_MAX = 280, TREE_EVERY = [15, 45];      // seconds between new saplings
// ---- campfires ----------------------------------------------------------------
const FIRE_WOOD = 3, FIRE_START = 120, FIRE_LOG = 60, FIRE_MAX = 300, WARM = 46;      // wood to build one; seconds of burning; how near you must be to cook
