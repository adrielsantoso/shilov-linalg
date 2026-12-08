/* The desk's texture: two planes in space. Two subspaces of ℝ³ drawn as grids in perspective, on #fx behind every page: U, the floor (snowy white), and
   V, a plane tilted through the same origin (azure). They meet in a line, U ∩ V, in coral. The view slowly turns
   and V slowly tilts, so the planes stay planes and the line stays their meeting. Phones get the planes without the
   labels. It runs at 30 frames a second, stops while the tab is hidden, and draws one still frame when the reader asks
   for less motion. */
(function () {
  'use strict';
  const cv = document.getElementById('fx');
  if (!cv || !cv.getContext) return;
  const cx = cv.getContext('2d');
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHITE = '254,253,254', AZURE = '99,166,219', CORAL = '253,97,75';
  const MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  const ink = (rgb, a) => 'rgba(' + rgb + ',' + a + ')';
  const N = 6, D = 16, PITCH = 0.42;
  let W = 0, H = 0, phone = false, raf = 0, last = 0;

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; phone = W < 620;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(t) {
    const yaw = 0.55 + 0.35 * Math.sin(t * 0.045), tilt = 1.05 + 0.3 * Math.sin(t * 0.07 + 1);
    const f = Math.min(W * (phone ? 0.9 : 0.5), H * 0.9), ox = W * (phone ? 0.5 : 0.68), oy = H * (phone ? 0.82 : 0.7);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    // World x right, y away, z up → screen, through a camera that looks down at PITCH from distance D.
    const P = (x, y, z) => {
      const X = x * cy - y * sy, Y = x * sy + y * cy;
      const up = Y * sp + z * cp, depth = Y * cp - z * sp + D;   // camera at (0, −D cos PITCH, D sin PITCH), looking at O
      return [ox + f * X / depth, oy - f * up / depth];
    };
    const seg = (a, b, style, w) => {
      const p = P(...a), q = P(...b);
      cx.strokeStyle = style; cx.lineWidth = w; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke();
    };
    cx.clearRect(0, 0, W, H);
    // U: the floor z = 0.
    for (let k = -N; k <= N; k++) {
      const st = ink(WHITE, k % 3 ? 0.13 : 0.26);
      seg([k, -N, 0], [k, N, 0], st, 1); seg([-N, k, 0], [N, k, 0], st, 1);
    }
    // V: spanned by e₁ and w = (0, cos tilt, sin tilt).
    const wv = [0, Math.cos(tilt), Math.sin(tilt)], V = (s, r) => [s, r * wv[1], r * wv[2]];
    for (let k = -N; k <= N; k++) {
      const st = ink(AZURE, k % 3 ? 0.22 : 0.42);
      seg(V(k, -N), V(k, N), st, 1); seg(V(-N, k), V(N, k), st, 1);
    }
    // U ∩ V: the line along e₁, and the two spanning vectors at the origin.
    seg([-N - 1.5, 0, 0], [N + 1.5, 0, 0], ink(CORAL, 0.85), 2);
    seg([0, 0, 0], [0, 2, 0], ink(WHITE, 0.6), 1.8); seg([0, 0, 0], V(0, 2), ink(AZURE, 0.85), 1.8);
    if (phone) return;
    const [lx, ly] = P(N + 1.5, 0, 0);
    cx.font = '12px ' + MONO; cx.textBaseline = 'middle'; cx.textAlign = 'left';
    cx.fillStyle = ink(CORAL, 0.9); cx.fillText('U ∩ V', lx + 8, ly);
    const [ux, uy] = P(-N, N, 0), [vx, vy] = P(-N, N * wv[1], N * wv[2]);
    cx.fillStyle = ink(WHITE, 0.5); cx.fillText('U', ux - 18, uy);
    cx.fillStyle = ink(AZURE, 0.8); cx.fillText('V', vx - 18, vy);
    cx.textAlign = 'right'; cx.fillStyle = ink(WHITE, 0.45);
    cx.fillText('dim U + dim V − dim (U ∩ V) = 2 + 2 − 1 = 3', W - 24, H - 40);
    cx.fillStyle = ink(WHITE, 0.3); cx.fillText('U + V = ℝ³', W - 24, H - 22);
  }

  function loop(ms) { raf = requestAnimationFrame(loop); if (ms - last < 33) return; last = ms; frame(ms / 1000); }
  function start() { if (!still && !raf && !document.hidden) raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  size(); frame(0);
  addEventListener('resize', () => { size(); frame(still ? 0 : last / 1000); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
})();
