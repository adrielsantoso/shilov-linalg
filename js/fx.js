/* The desk's texture: a transformed grid, drawn on #fx behind the home page (other pages hide it, and it stops drawing). The plane's own grid stays put across the
   page. Under the home page's side panels, centred on them and fading out before it reaches them or any text, the same grid after a matrix A acts
   on it, in azure, with A's columns Ae₁ (coral) and Ae₂ (azure) drawn from the origin. A eases slowly through a gentle
   shear, a small rotation with a stretch, two general maps and back to the identity, holding each. Below 960px wide,
   where the page is one column with no empty corner, only the plain grid is drawn. It runs at 30 frames a second,
   stops while the tab is hidden, and draws one still frame when the reader asks for less motion. */
(function () {
  'use strict';
  const cv = document.getElementById('fx');
  if (!cv || !cv.getContext) return;
  const cx = cv.getContext('2d');
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHITE = '254,253,254', AZURE = '99,166,219', CORAL = '253,97,75';
  const MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  const ink = (rgb, a) => 'rgba(' + rgb + ',' + a + ')';
  const r = d => d * Math.PI / 180;
  const MAPS = [[1, 0, 0, 1], [1, 0.6, 0, 1], [1.15 * Math.cos(r(20)), -1.15 * Math.sin(r(20)), 1.15 * Math.sin(r(20)), 1.15 * Math.cos(r(20))],
    [1.3, 0.3, 0.25, 0.9], [0.9, -0.35, 0.2, 1.15]];   // [a b; c d], read by rows
  const MOVE = 9, HOLD = 7;
  let W = 0, H = 0, phone = false, raf = 0, last = 0;

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; phone = W < 620;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function line(x1, y1, x2, y2, style, w) {
    cx.strokeStyle = style; cx.lineWidth = w || 1; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke();
  }
  function arrow(x1, y1, x2, y2, style, w) {
    line(x1, y1, x2, y2, style, w);
    const a = Math.atan2(y2 - y1, x2 - x1), k = 6 + 3 * (w || 1);
    cx.fillStyle = style; cx.beginPath(); cx.moveTo(x2, y2);
    cx.lineTo(x2 - k * Math.cos(a - 0.4), y2 - k * Math.sin(a - 0.4)); cx.lineTo(x2 - k * Math.cos(a + 0.4), y2 - k * Math.sin(a + 0.4)); cx.fill();
  }
  function matrix(t) {
    const span = MOVE + HOLD, n = MAPS.length, k = Math.floor(t / span) % n, f = (t % span) / MOVE;
    const e = f >= 1 ? 1 : (1 - Math.cos(Math.PI * f)) / 2, A = MAPS[k], B = MAPS[(k + 1) % n];
    return A.map((v, i) => v + (B[i] - v) * e);
  }

  // The plane's own grid across the whole page, through the origin: a line every u/4, heavier every u.
  function plain(ox, oy, u) {
    const g = u / 4;
    for (let i = Math.floor(-ox / g); ox + i * g < W; i++) line(ox + i * g, 0, ox + i * g, H, ink(WHITE, i % 4 ? 0.055 : 0.12), 1);
    for (let i = Math.floor(-oy / g); oy + i * g < H; i++) line(0, oy + i * g, W, oy + i * g, ink(WHITE, i % 4 ? 0.055 : 0.12), 1);
  }

  function frame(t) {
    const [a, b, c, d] = matrix(t), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    // The origin sits in the empty space under the home page's side panels, centred on their width, and the
    // moving grid fades out around it before it reaches them: radius R. With no panels, the lower-right corner.
    const u = phone ? 40 : 84, side = !phone && W >= 960 && shown() && document.querySelector('#app .side');
    let ox, oy, R, room = true;
    if (side) {
      const b = side.getBoundingClientRect(), top = b.bottom + 16;
      room = H - top >= 1.7 * u;   // too little room below the panels: leave the plain grid only
      ox = Math.round(b.left + b.width / 2) + 0.5;
      oy = Math.round(clamp((top + H) / 2 + 0.4 * u, top + 1.4 * u, H - 60)) + 0.5;
      R = clamp(Math.min(oy - b.bottom + 70, b.width / 2 + 90), 150, 320);
    } else {
      ox = Math.round(phone ? W * 0.72 : W - clamp(W * 0.2, 200, 300)) + 0.5; oy = Math.round(phone ? H - 90 : H - clamp(H * 0.24, 170, 240)) + 0.5;
      R = phone ? W * 0.45 : clamp(Math.min(W, H) * 0.34, 200, 320);
    }
    cx.globalCompositeOperation = 'source-over';
    cx.clearRect(0, 0, W, H);
    if (W < 960 || !room) { plain(ox, oy, u); return; }   // below 960px the page is one column with no empty space
    // The grid after A: lines k·Ae₁ + s·Ae₂ and k·Ae₂ + s·Ae₁. Screen y points down, so y is flipped.
    const e1 = [a * u, -c * u], e2 = [b * u, -d * u], N = 14, L = 20;
    for (let k = -N; k <= N; k++) {
      const st = k ? ink(AZURE, k % 5 ? 0.31 : 0.45) : ink(AZURE, 0.62), w = k ? 1 : 1.4;
      line(ox + k * e1[0] - L * e2[0], oy + k * e1[1] - L * e2[1], ox + k * e1[0] + L * e2[0], oy + k * e1[1] + L * e2[1], st, w);
      line(ox + k * e2[0] - L * e1[0], oy + k * e2[1] - L * e1[1], ox + k * e2[0] + L * e1[0], oy + k * e2[1] + L * e1[1], st, w);
    }
    // The image of the unit square, and A's columns.
    cx.fillStyle = ink(CORAL, 0.1); cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(ox + e1[0], oy + e1[1]);
    cx.lineTo(ox + e1[0] + e2[0], oy + e1[1] + e2[1]); cx.lineTo(ox + e2[0], oy + e2[1]); cx.closePath(); cx.fill();
    arrow(ox, oy, ox + e1[0], oy + e1[1], ink(CORAL, 0.9), 3); arrow(ox, oy, ox + e2[0], oy + e2[1], ink(AZURE, 0.95), 3);
    // Fade everything drawn so far out towards R.
    const fade = cx.createRadialGradient(ox, oy, 0, ox, oy, R);
    fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.45, 'rgba(0,0,0,0.88)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    cx.globalCompositeOperation = 'destination-in'; cx.fillStyle = fade; cx.fillRect(0, 0, W, H);
    // Behind it, the plane's own grid.
    cx.globalCompositeOperation = 'destination-over';
    plain(ox, oy, u);
    cx.globalCompositeOperation = 'source-over';
    cx.font = '13px ' + MONO; cx.textBaseline = 'middle'; cx.textAlign = 'left';
    cx.fillStyle = ink(CORAL, 0.85); cx.fillText('Ae₁', ox + e1[0] + 12, oy + e1[1] + 6);
    cx.fillStyle = ink(AZURE, 0.9); cx.fillText('Ae₂', ox + e2[0] + 12, oy + e2[1] - 8);
    cx.textAlign = 'right'; cx.fillStyle = ink(WHITE, 0.4);
    const rx = side ? Math.round(side.getBoundingClientRect().right) : W - 24;
    const f = v => (v < 0 ? '−' : ' ') + Math.abs(v).toFixed(2);
    cx.fillText('A = [' + f(a) + ' ' + f(b) + ' ]', rx, H - 56);
    cx.fillText('    [' + f(c) + ' ' + f(d) + ' ]', rx, H - 40);
    cx.fillStyle = ink(WHITE, 0.28); cx.fillText('det A = ' + (a * d - b * c).toFixed(2), rx, H - 22);
  }

  const app = document.getElementById('app'), shown = () => !app || !app.dataset.view || app.dataset.view === 'home';
  function loop(ms) { raf = requestAnimationFrame(loop); if (ms - last < 33 || !shown()) return; last = ms; frame(ms / 1000); }
  function start() { if (!still && !raf && !document.hidden) raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  size(); frame(still ? 3 * (MOVE + HOLD) + MOVE : 0);
  // The panels move when the page scrolls; a still frame has to follow them.
  document.addEventListener('scroll', () => { if (still || !raf) frame(still ? 3 * (MOVE + HOLD) + MOVE : last / 1000); }, { capture: true, passive: true });
  addEventListener('resize', () => { size(); frame(still ? 3 * (MOVE + HOLD) + MOVE : last / 1000); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
})();
