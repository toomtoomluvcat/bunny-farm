// The part of the world on screen.
const cam = {x: 0, y: 0};
function moveCamera() {              // keeps the owner in the middle, but never shows past the edge
  const at = (p, size, lo, hi) => hi - lo <= size ? (lo + hi - size) / 2 : Math.max(lo, Math.min(hi - size, p - size / 2));
  cam.x = Math.round(at(farm.x, W, WORLD.x0, WORLD.x1)); cam.y = Math.round(at(farm.y - 8, H, WORLD.y0, WORLD.y1 + 40));
}
const seen = (x, y, m = 40) => x > cam.x - m && x < cam.x + W + m && y > cam.y - m && y < cam.y + H + m * 2;
let notch = 0;                       // pixels a phone's camera cut-out takes on the right
function fit() {                     // fills the window with whole pixels, about 210 of them from top to bottom
  const d = devicePixelRatio || 1, k = Math.max(1, Math.floor(innerHeight * d / 210));
  W = canvas.width = Math.ceil(innerWidth * d / k); H = canvas.height = Math.ceil(innerHeight * d / k);
  notch = touch ? Math.ceil(Math.max(0, parseFloat(getComputedStyle($('pad')).right) - 14) * d / k) || 0 : 0;
  canvas.style.width = W * k / d + 'px'; canvas.style.height = H * k / d + 'px';
}
