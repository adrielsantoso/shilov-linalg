/* The desk's texture: a field of points rising in slow waves, drawn on #fx behind every page.
   Snowy white points, azure where they fall away into the distance, coral red on the highest crests.
   Points are batched by colour and brightness, so a frame is a few dozen fills. It runs at 30 frames a second,
   stops while the tab is hidden, and draws one still frame when the reader asks for less motion. */
(function () {
  'use strict';
  const cv = document.getElementById('fx');
  if (!cv || !cv.getContext) return;
  const cx = cv.getContext('2d');
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS = ['254,253,254', '99,166,219', '253,97,75'];   // snowy white, azure, coral red
  const STEPS = 8;                                              // brightness buckets per colour
  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, dust = [], raf = 0, last = 0;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(36, Math.min(170, Math.round(W / 9)));
    rows = W < 620 ? 48 : 64;
    dust = [];
    const n = Math.round(W * H / 14000);
    for (let i = 0; i < n; i++) dust.push([Math.random() * W, Math.random() * H * 0.55, Math.random() * 6.28, 0.6 + Math.random() * 0.9]);
  }

  function wave(x, z, t) {
    return 0.2 * Math.sin(1.9 * x + 0.45 * t) + 0.13 * Math.sin(1.4 * z - 0.33 * t + 0.7 * x) + 0.05 * Math.sin(3.7 * x - 2.3 * z + 0.8 * t);
  }

  function frame(t) {
    cx.clearRect(0, 0, W, H);
    const paths = [];
    for (let i = 0; i < COLS.length * STEPS; i++) paths.push(new Path2D());
    const f = H * 0.55, hor = H * 0.56, cam = 0.9, zn = 1, zf = 9;
    for (let j = 0; j < rows; j++) {
      const z = zn + (zf - zn) * Math.pow(j / (rows - 1), 1.35);
      const span = (W / 2) * z / f * 1.08, s = Math.max(0.7, 2.4 / z);
      const far = (z - zn) / (zf - zn), shift = ((j * 0.618034) % 1) - 0.5;   // a different offset per row, so far rows never line up into streaks
      for (let i = 0; i < cols; i++) {
        const x = ((i + shift) / (cols - 1) * 2 - 1) * span;
        const y = wave(x, z, t);
        const sy = hor + (cam - y) * f / z;
        if (sy > H + 4) continue;
        const sx = W / 2 + x * f / z;
        const crest = (y + 0.38) / 0.76;                         // 0 in a trough, 1 on the highest crest
        const a = Math.max(0.04, Math.min(0.7, Math.pow(1 - far, 1.6) * (0.3 + 0.7 * crest)));
        const c = crest > 0.9 && far < 0.7 ? 2 : far > 0.55 ? 1 : 0;
        paths[c * STEPS + Math.min(STEPS - 1, Math.floor(a * STEPS))].rect(sx - s / 2, sy - s / 2, s, s);
      }
    }
    for (let c = 0; c < COLS.length; c++) for (let k = 0; k < STEPS; k++) {
      cx.fillStyle = 'rgba(' + COLS[c] + ',' + ((k + 0.5) / STEPS).toFixed(3) + ')';
      cx.fill(paths[c * STEPS + k]);
    }
    for (const [x, y, p, r] of dust) {
      cx.fillStyle = 'rgba(' + COLS[0] + ',' + (0.12 + 0.12 * Math.sin(p + t * 0.8)).toFixed(3) + ')';
      cx.fillRect(x, y, r, r);
    }
  }

  function loop(ms) {
    raf = requestAnimationFrame(loop);
    if (ms - last < 33) return;
    last = ms;
    frame(ms / 1000);
  }

  function start() { if (!still && !raf && !document.hidden) raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  size();
  frame(12);
  addEventListener('resize', () => { size(); frame(still ? 12 : last / 1000); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
})();
