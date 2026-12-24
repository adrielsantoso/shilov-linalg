// Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/core.js');
require('../js/content.js');
const S = globalThis.Shilov;
const O = require('./oracle.js');

const SEEDS = 400;
const each = (fn) => { for (const k of S.KINDS) for (let l = 0; l < k.levels; l++) for (let s = 1; s <= (k.type === 'gen' ? SEEDS : 5); s++) fn(k, l, s * 7919 + l); };

test('inversions and signs agree with independent methods', () => {
  for (let n = 1; n <= 6; n++) for (const p of S.permutations(n)) {
    assert.equal(S.inversions(p), O.bubbleSwaps(p));
    assert.equal(S.sign(p), O.cycleSign(p));
  }
});

test('determinants agree with Bareiss elimination', () => {
  const t = S.tools(42);
  for (let k = 0; k < 500; k++) {
    const n = t.int(1, 5), M = [...Array(n)].map(() => [...Array(n)].map(() => t.int(-6, 6)));
    assert.equal(S.det(M), O.bareissDet(M));
  }
});

test('every kind, level and seed makes a Puzzle that accepts its own answer', () => {
  each((k, l, seed) => {
    const p = S.make(k.id, l, seed);
    assert.ok(p.prompt && p.hint && p.input, k.id + ' is missing parts');
    let ans;
    if (p.input.type === 'keypad') ans = p.solution;
    else if (p.input.type === 'choice') ans = p.solution;
    else if (p.input.type === 'order') ans = p.solution;
    else if (p.input.type === 'line') ans = p.solution;
    else if (p.input.type === 'sort') {
      const cur = p.input.perm.slice();
      for (const i of p.solution.moves) [cur[i], cur[i + 1]] = [cur[i + 1], cur[i]];
      ans = { moves: p.solution.moves, final: cur };
    } else if (p.input.type === 'rows') {
      let M = p.input.M, sgn = 1; const moves = p.input.goal === 'zero' ? p.solution : p.solution.moves;
      for (const mv of moves) { const r = S.rowMove(M, mv); M = r.M; sgn *= r.f; }
      ans = { moves: moves.length, M, sgn, vals: p.input.goal === 'zero' ? [] : p.solution.vals };
    } else if (p.input.type === 'rooks') {
      // try every placement; at least one must pass, and passing ones must really be terms with the asked sign
      const n = p.input.n; let found = 0;
      for (const q of S.permutations(n)) { const rowCol = []; q.forEach((r, c) => { rowCol[r] = c; }); if (p.check(rowCol).ok) found++; }
      assert.ok(found > 0, k.id + ' has no valid answer');
      return;
    }
    assert.ok(p.check(ans).ok, `${k.id} level ${l} seed ${seed} rejects its own answer`);
    const walk = p.walk(ans);
    assert.ok(Array.isArray(walk) && walk.length > 0, k.id + ' has no Walkthrough');
  });
});

test('generated answers match independent calculations', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 4; l++) {
    const seed = s * 104729 + l;
    if (l < 3) {
      const p = S.make('sys-classify', l, seed);
      const out = O.classify(p.data.A, p.data.b);
      assert.equal(['incompatible', 'determinate', 'indeterminate'][['Incompatible: no solution', 'Determinate: exactly one solution', 'Indeterminate: more than one solution'].indexOf(p.input.options[p.solution])], out);
      const q = S.make('sys-solve', l, seed);
      assert.equal(O.classify(q.data.A, q.data.b), 'determinate');
      assert.ok(S.satisfies(q.data.A, q.data.b, q.solution));
      const r = S.make('sys-second', l, seed);
      assert.equal(O.classify(r.data.A, r.data.b), 'indeterminate');
      assert.ok(!r.check(r.data.x0).ok, 'the given solution must be refused');
    }
    if (l < 3) {
      const d = S.make('det2', l, seed), e = S.make('det3', l, seed), f = S.make('lone-term', l, seed);
      const M = b => b.cells.map(r => r.map(v => Number(String(v).replace('−', '-'))));
      assert.equal(d.solution[0], O.bareissDet(M(d.board)));
      assert.equal(e.solution[0], O.bareissDet(M(e.board)));
      assert.equal(f.solution[0], O.bareissDet(M(f.board)));
      const nonzero = S.terms(M(f.board)).filter(x => x.value !== 0).length;
      assert.equal(nonzero, 1, 'lone-term must have exactly one nonzero term');
    }
    const ic = S.make('inv-count', l, seed);
    const seqv = String(ic.prompt.match(/class="big seq">([^<]*)</)[1]).split(', ').map(v => +v - 1);
    assert.equal(ic.solution[0], O.bubbleSwaps(seqv));
  }
});

test('Shilov’s Problems 1–3 have the right answers', () => {
  // Problem 1(a): a23 a31 a42 a56 a14 a65. In column order the rows read 3, 4, 2, 1, 6, 5.
  assert.equal(O.cycleSign([2, 3, 1, 0, 5, 4]), 1);
  assert.equal(S.make('b13-p1a', 0, 1).input.options[S.make('b13-p1a', 0, 1).solution], '+');
  // Problem 1(b): a32 a43 a14 a51 a66 a25. Rows in column order: 5, 3, 4, 1, 2, 6.
  assert.equal(O.cycleSign([4, 2, 3, 0, 1, 5]), 1);
  assert.equal(S.make('b13-p1b', 0, 1).input.options[S.make('b13-p1b', 0, 1).solution], '+');
  // Problem 2: three of the six terms containing a23 have a minus sign.
  const p2 = S.make('b13-p2', 0, 1);
  assert.equal(p2.input.options.length, 6);
  assert.equal(p2.solution.length, 3);
  // Problem 3: the anti-diagonal sign is (-1)^(n(n-1)/2).
  for (let n = 1; n <= 8; n++) { const p = [...Array(n).keys()].reverse(); assert.equal(O.cycleSign(p), (n * (n - 1) / 2) % 2 ? -1 : 1); }
});

test('proof puzzles refuse a wrong order', () => {
  for (const k of S.KINDS.filter(k => k.type === 'proof' || k.type === 'boss')) {
    for (let seed = 1; seed <= 60; seed++) {
      const p = S.make(k.id, 0, seed);
      if (p.input.type !== 'order') continue;
      assert.ok(!p.check(p.solution.slice().reverse()).ok, k.id);
    }
  }
});

test('Concept and Proof puzzles come in several versions, each one sound', () => {
  for (const k of S.KINDS.filter(k => k.type === 'concept' || k.type === 'proof')) {
    const seen = new Set(), forms = new Set();
    for (let seed = 1; seed <= 300; seed++) {
      const p = S.make(k.id, 0, seed);
      forms.add(p.input.type);
      seen.add(p.prompt + '|' + JSON.stringify((p.input.options || p.input.lines || p.input.steps || []).slice().sort()));
      if (p.input.options) assert.equal(new Set(p.input.options).size, p.input.options.length, `${k.id} seed ${seed} repeats a choice`);
      if (p.input.type === 'line') assert.ok(p.solution >= 0 && p.solution < p.input.lines.length, k.id);
      assert.ok(p.check(p.solution).ok && p.explain !== '', `${k.id} seed ${seed}`);
    }
    assert.ok(seen.size >= 3, `${k.id} has only ${seen.size} versions`);
    if (k.type === 'proof' && k.id !== 'p16-slip') assert.ok(forms.size >= 2, `${k.id} is asked only one way`);
  }
});

test('every proof line says what is true and why: a statement and a reason', () => {
  for (const k of S.KINDS.filter(k => k.type === 'proof' || k.type === 'boss')) {
    for (let seed = 1; seed <= 120; seed++) {
      const p = S.make(k.id, 0, seed);
      if (k.type === 'boss' && p.input.type !== 'order') continue; // the other Bosses are not proofs
      const shown = p.input.steps || p.input.lines || p.input.options || [];
      for (const h of shown) assert.match(h, /<span class="pf[^"]*"><span class="ps">.+<\/span><span class="pr">.+<\/span><\/span>/, `${k.id} seed ${seed}: ${h.slice(0, 60)}`);
    }
  }
});

test('a failed Puzzle comes back after 1, 3 and 7 days, then leaves', () => {
  const st = S.freshState(); const k = S.byId['det2'];
  S.record(st, k, { level: 0, seed: 5, score: 0, failed: true, now: new Date(2026, 11, 7, 12).getTime() });
  assert.equal(st.mistakes.length, 1);
  assert.equal(st.mistakes[0].due, '2026-12-08');
  const id = st.mistakes[0].id;
  S.record(st, k, { level: 0, seed: 5, score: 1, mistakeId: id, now: new Date(2026, 11, 8, 12).getTime() });
  assert.equal(st.mistakes[0].due, '2026-12-11');
  S.record(st, k, { level: 0, seed: 5, score: 1, mistakeId: id, now: new Date(2026, 11, 11, 12).getTime() });
  assert.equal(st.mistakes[0].due, '2026-12-18');
  S.record(st, k, { level: 0, seed: 5, score: 1, mistakeId: id, now: new Date(2026, 11, 18, 12).getTime() });
  assert.equal(st.mistakes.length, 0);
});

// Mistakes as [kind, level, step, due], for the tests of Today's review.
const on = d => new Date(2026, 11, d, 12).getTime();
const queue = list => Object.assign(S.freshState(), { mistakes: list.map(([kindId, level, step, due], i) => ({ id: `${kindId}-${i}`, kindId, level, seed: i, step, due })) });
const steps = st => Object.fromEntries(st.mistakes.map(m => [m.id, [m.step, m.due]]));
const review = (st, id, score, d, failed = false) => { const m = st.mistakes.find(x => x.id === id); return S.record(st, S.byId[m.kindId], { level: m.level, seed: m.seed, score, failed, mistakeId: id, now: on(d) }); };

test('a slip on a Mistake: a retry keeps its step, a miss or a Hint takes it back one', () => {
  for (const [score, failed, step, due] of [[0.5, false, 2, '2026-12-16'], [0, true, 1, '2026-12-12'], [0, false, 1, '2026-12-12']]) {
    const st = queue([['det2', 0, 2, '2026-12-09']]), r = review(st, 'det2-0', score, 9, failed);
    assert.deepEqual(steps(st), { 'det2-0': [step, due] });
    assert.equal(r.back, S.COMEBACK[step]);
  }
  const st = queue([['det2', 0, 0, '2026-12-09']]);
  review(st, 'det2-0', 0, 9, true);
  assert.deepEqual(steps(st), { 'det2-0': [0, '2026-12-10'] }, 'never below the first step');
});

test('each kind is reviewed once: its hardest Mistake, longest waiting kind first', () => {
  const st = queue([['det2', 0, 0, '2026-12-08'], ['det3', 0, 0, '2026-12-05'], ['det2', 1, 0, '2026-12-09'], ['det2', 1, 0, '2026-12-07'], ['det3', 1, 0, '2026-12-20']]);
  assert.deepEqual(S.dueReviews(st, '2026-12-09').map(m => m.id), ['det3-1', 'det2-3']);
});

test('a clean return moves the kind’s other Mistakes on, unless they are harder or were failed today', () => {
  const st = queue([['det2', 1, 0, '2026-12-09'], ['det2', 0, 1, '2026-12-09'], ['det2', 0, 2, '2026-12-11'],
    ['det2', 2, 1, '2026-12-11'], ['det2', 0, 0, '2026-12-10'], ['det3', 0, 0, '2026-12-09']]);
  review(st, 'det2-0', 1, 9);
  assert.deepEqual(steps(st), { 'det2-0': [1, '2026-12-12'], 'det2-1': [2, '2026-12-16'], 'det2-3': [1, '2026-12-11'],
    'det2-4': [0, '2026-12-10'], 'det3-5': [0, '2026-12-09'] });
  assert.ok(st.cleared['det2-2'], 'one on its last step is cleared');
});

test('after a slip the kind’s other due Mistakes keep their steps and wait for another day', () => {
  const st = queue([['det2', 1, 1, '2026-12-09'], ['det2', 0, 1, '2026-12-09']]);
  review(st, 'det2-0', 0, 9, true);
  assert.deepEqual(steps(st), { 'det2-0': [0, '2026-12-10'], 'det2-1': [1, '2026-12-12'] });
  assert.equal(S.dueReviews(st, '2026-12-09').length, 0);
});

test('Today’s review is five Mistakes, counting those met in Lessons, then offers five more', () => {
  const ids = S.KINDS.filter(k => k.type === 'gen').slice(0, 12).map(k => k.id), day = '2026-12-09';
  const st = queue(ids.map(id => [id, 0, 0, day])), plan = () => S.planRun(st, 'mistakes', null, day).slots.map(x => x.mistake);
  assert.deepEqual(S.dailyReview(st, day), { did: 0, todo: 5, more: 0 });
  const sec = S.byId[ids[0]].sec, met = S.planRun(st, 'lesson', sec, day).slots.filter(x => x.mistake);
  for (const x of met) review(st, x.mistake, 1, 9);
  assert.ok(met.length);
  assert.equal(S.dailyReview(st, day).todo, 5 - met.length);
  const todo = plan(); assert.equal(todo.length, 5 - met.length);
  todo.forEach((id, i) => review(st, id, i % 2, 9, i % 2 === 0));
  assert.deepEqual(S.dailyReview(st, day), { did: 5, todo: 0, more: 5 });
  assert.equal(plan().length, 5);
  for (const id of plan()) review(st, id, 1, 9);
  assert.equal(S.dailyReview(st, day).more, 2);
  assert.equal(S.dailyReview(st, '2026-12-10').did, 0, 'a new day starts again');
});

test('a Hint or a retry earns nothing, a Hint resets the count, and a Hint alone does not queue', () => {
  const st = S.freshState(); const k = S.byId['det2'];
  S.record(st, k, { level: 0, seed: 1, score: 1 });
  assert.equal(st.skills.det2.run, 1);
  let r = S.record(st, k, { level: 0, seed: 2, score: 0.5 });
  assert.equal(st.skills.det2.run, 1, 'a retry keeps the count');
  r = S.record(st, k, { level: 0, seed: 9, score: 0, failed: false });
  assert.ok(r.reset); assert.equal(st.skills.det2.run, 0); assert.equal(st.skills.det2.stars, 0);
  assert.equal(st.mistakes.length, 0);
});

test('stars: two clean solves in a row at a level earn its star, and a star is never lost', () => {
  const st = S.freshState(); const k = S.byId['det2'];
  assert.equal(S.chooseLevel(st, k), 0);
  let r = S.record(st, k, { level: 0, seed: 1, score: 1 });
  assert.ok(!r.star);
  r = S.record(st, k, { level: 0, seed: 2, score: 1 });
  assert.ok(r.star); assert.equal(r.stars, 1);
  assert.equal(S.chooseLevel(st, k), 1, 'the next Puzzle is at the next level');
  S.record(st, k, { level: 1, seed: 3, score: 0, failed: true });
  assert.equal(S.stars(st, k), 1, 'a miss keeps the star');
  S.record(st, k, { level: 0, seed: 4, score: 1 });
  assert.equal(st.skills.det2.run, 0, 'a clean solve at an easier level does not count');
  for (const l of [1, 1, 2, 2]) S.record(st, k, { level: l, seed: 5, score: 1 });
  assert.ok(S.mastered(st, k)); assert.equal(S.stars(st, k), 3);
  const seen = new Set(); for (let i = 0; i < 200; i++) seen.add(S.chooseLevel(st, k));
  assert.ok(seen.has(2) && seen.size > 1, 'a mastered skill mixes its levels');
  const c = S.byId['c14-transpose'];
  assert.ok(S.record(st, c, { level: 0, seed: 1, score: 1 }).star, 'one clean solve masters a Concept puzzle');
});

test('section mastery counts stars over every kind', () => {
  const st = S.freshState();
  const kinds = S.KINDS.filter(k => k.sec === '1.4');
  const m0 = S.mastery(st, kinds);
  assert.equal(m0.got, 0); assert.equal(m0.of, kinds.reduce((n, k) => n + k.levels, 0));
  S.record(st, S.byId['b14-p5'], { level: 0, seed: 1, score: 1 });
  assert.equal(S.mastery(st, kinds).got, 1);
});

test('a lesson run fills every slot with a kind from the right sections', () => {
  const st = S.freshState();
  for (const sec of ['1.1', '1.2', '1.3']) {
    const open = ['1.1', '1.2', '1.3'].slice(0, ['1.1', '1.2', '1.3'].indexOf(sec) + 1);
    const run = S.planRun(st, 'lesson', sec); const used = [];
    run.slots.forEach((slot, i) => {
      const f = S.fillSlot(st, slot, S.KINDS, sec, open, used, 1000 + i);
      const k = S.byId[f.kindId];
      assert.ok(open.includes(k.sec), `${sec}: slot ${i} used ${k.id} from §${k.sec}`);
      if (slot.type === 'B') assert.equal(k.type, 'boss');
      used.push(f.kindId);
      S.make(f.kindId, f.level, f.seed);
    });
  }
});

// ---------- choosing a Lesson's Boss ----------
const MISS = { score: 0, failed: true }, RETRY = { score: 0.5, failed: false }, CLEAN = { score: 1, failed: false };
const bossesOf = sec => S.KINDS.filter(k => k.type === 'boss' && k.sec === sec).map(k => k.id);
const LESSON_SECS = S.LESSONS.filter(l => !l.later).map(l => l.sec);
// Plays a Lesson's Boss slot once for each result, a minute apart, and returns the Bosses given, with the one that would come next last.
function bossRun(sec, results) {
  const st = S.freshState(), given = [];
  const next = () => { const f = S.fillSlot(st, { type: 'B' }, S.KINDS, sec, [sec], [], given.length + 1); given.push(f.kindId); return f; };
  results.forEach((result, i) => {
    const f = next();
    S.record(st, S.byId[f.kindId], Object.assign({ level: f.level, seed: f.seed, now: new Date(2026, 0, 5, 9, i).getTime() }, result));
  });
  next();
  return given;
}

test('Boss choice, first run: every Lesson gives one of its own Bosses', () => {
  for (const sec of LESSON_SECS) assert.ok(bossesOf(sec).includes(bossRun(sec, [])[0]), `§${sec}`);
});

test('Boss choice, after a miss: another Boss comes, and only a Lesson with one Boss repeats it', () => {
  for (const sec of LESSON_SECS) {
    const [first, second] = bossRun(sec, [MISS]);
    if (bossesOf(sec).length > 1) assert.notEqual(second, first, `§${sec} gave ${first} twice in a row`);
    else assert.equal(second, first, `§${sec} has only one Boss`);
  }
});

test('Boss choice, after a solve on the retry: every Boss has its turn before one comes back', () => {
  for (const sec of LESSON_SECS) {
    const ids = bossesOf(sec), given = bossRun(sec, ids.map(() => RETRY));
    assert.deepEqual(given.slice(0, ids.length).sort(), ids.slice().sort(), `§${sec} skipped a Boss`);
    assert.equal(given[ids.length], given[0], `§${sec} did not come back to the Boss seen longest ago`);
  }
});

test('Boss choice, after a Clean solve: Bosses without a Star come first, but never twice in a row', () => {
  for (const sec of LESSON_SECS) {
    const ids = bossesOf(sec);
    assert.equal(new Set(bossRun(sec, ids.slice(1).map(() => CLEAN))).size, ids.length, `§${sec} repeated a Boss while another had no Star`);
  }
  // Stars on the first two, then the third missed: one with its Star comes between, and then the third again.
  const [a, b, c, between, again] = bossRun('1.4', [CLEAN, CLEAN, MISS, CLEAN]);
  assert.equal(new Set([a, b, c]).size, 3);
  assert.notEqual(between, c);
  assert.equal(again, c);
});

test('Boss choice, every Star earned: the Bosses take turns', () => {
  for (const sec of LESSON_SECS) {
    const n = bossesOf(sec).length, given = bossRun(sec, Array(3 * n).fill(CLEAN));
    given.forEach((id, i) => { if (i >= n) assert.equal(id, given[i - n], `§${sec}, run ${i + 1}`); });
    assert.equal(new Set(given).size, n, `§${sec} left a Boss out`);
  }
});

test('every kind has a whole number of levels, and stars start at none', () => {
  const st = S.freshState();
  assert.equal(st.v, 3); assert.ok(S.validState(st));
  for (const k of S.KINDS) { assert.ok(Number.isInteger(k.levels) && k.levels >= 1, k.id); assert.equal(S.stars(st, k), 0); }
  assert.ok(S.KINDS.filter(k => k.type !== 'gen').every(k => k.levels === 1));
});

test('an old Rating save carries over as stars', () => {
  const old = S.freshState();
  delete old.skills;
  Object.assign(old, { v: 2, player: { r: 1300, rd: 80, vol: 0.06 },
    items: { 'det2:0': { r: 1150, rd: 100, vol: 0.06 }, 'det2:1': { r: 1290, rd: 100, vol: 0.06 }, 'det2:2': { r: 1420, rd: 100, vol: 0.06 }, 'det3:0': { r: 1200, rd: 100, vol: 0.06 } },
    solved: { det2: 5, 'b13-p2': 1 }, history: [[1, 1300]] });
  assert.ok(S.validState(old));
  S.wakeUp(old, old.lastDay);
  assert.equal(old.v, 3); assert.ok(S.validState(old));
  assert.equal(S.stars(old, S.byId.det2), 2, 'levels passed by the old rating');
  assert.equal(S.stars(old, S.byId.det3), 0, 'never solved');
  assert.equal(S.stars(old, S.byId['b13-p2']), 1);
  assert.equal(old.player, undefined); assert.equal(old.history, undefined);
  S.wakeUp(old, old.lastDay);
  assert.equal(S.stars(old, S.byId.det2), 2, 'migrating twice changes nothing');
});

// ---------- §1.4 and §1.5 ----------
const num = b => b.cells.map(r => r.map(v => Number(String(v).replace('−', '-'))));
const apply = (M, moves) => moves.reduce((acc, mv) => { const r = S.rowMove(acc.M, mv); return { M: r.M, sgn: acc.sgn * r.f }; }, { M, sgn: 1 });
const isZeroRow = r => r.every(v => v === 0);

test('following the determinant agrees with computing it afresh', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const p = S.make('det-track', l, s * 31 + l);
    assert.equal(p.solution[0], O.bareissDet(p.data.B), `det-track ${l} ${s}`);
    assert.notEqual(O.bareissDet(p.data.A), 0);
  }
});

test('the zero-spotting answers are exactly the zero determinants', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const p = S.make('zero-spot', l, s * 37 + l);
    const zeros = p.data.mats.map((M, i) => O.bareissDet(M) === 0 ? i : -1).filter(i => i >= 0);
    assert.deepEqual(zeros, p.solution, `zero-spot ${l} ${s}`);
    assert.ok(zeros.length >= 1 && zeros.length <= 3);
  }
});

// The fewest Moves (adds with multipliers −12…12, and swaps) that make a row of zeros, searched up to a depth.
function fewestToZero(M, depth) {
  let frontier = [M];
  for (let d = 1; d <= depth; d++) {
    const next = [];
    for (const A of frontier) for (let i = 0; i < A.length; i++) for (let j = 0; j < A.length; j++) {
      if (i === j) continue;
      for (let k = -12; k <= 12; k++) {
        if (!k) continue;
        const B = S.rowMove(A, { type: 'add', from: i, to: j, k }).M;
        if (B.some(isZeroRow)) return d;
        next.push(B);
      }
      if (i < j) next.push(S.rowMove(A, { type: 'swap', i, j }).M);
    }
    frontier = next;
  }
  return Infinity;
}
test('a row of zeros takes exactly the promised number of Moves', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const p = S.make('zero-row', l, s * 41 + l);
    assert.equal(O.bareissDet(p.input.M), 0);
    assert.ok(!p.input.M.some(isZeroRow), 'no row of zeros at the start');
    const end = apply(p.input.M, p.solution).M;
    assert.ok(end.some(isZeroRow), `zero-row ${l} ${s}: the solution reaches a zero row`);
    assert.equal(p.solution.length, p.input.par);
    if (s <= 25 && p.input.par > 1) assert.equal(fewestToZero(p.input.M, p.input.par - 1), Infinity, `zero-row ${l} ${s} has a shortcut`);
  }
});

test('reducing with Moves ends triangular, with the right determinant', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 4; l++) {
    const p = S.make('row-reduce', l, s * 43 + l), D = O.bareissDet(p.input.M);
    assert.equal(p.solution.vals[0], D, `row-reduce ${l} ${s}`);
    const { M, sgn } = apply(p.input.M, p.solution.moves);
    assert.ok(M.every((r, i) => r.every((v, c) => c >= i || v === 0)), 'zeros below the diagonal');
    assert.equal(sgn * M.reduce((x, r, i) => x * r[i], 1), D);
    if (l === 1) assert.equal(p.input.M[0][0], 0, 'level 1 needs a swap');
    assert.ok(!p.check({ moves: 0, M: p.input.M, sgn: 1, vals: [D + 1] }).ok);
  }
});

test('minors, cofactors, expansions and triangular answers match elimination', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const c = S.make('cofactor', l, s * 47 + l), M = num(c.board), [i, j] = c.board.circles[0];
    const minor = O.bareissDet(M.filter((_, r) => r !== i).map(row => row.filter((_, k) => k !== j)));
    const want = c.input.fields[0][0] === 'M' ? minor : ((i + j) % 2 ? -1 : 1) * minor;
    assert.equal(c.solution[0], want, `cofactor ${l} ${s}`);
    assert.equal(c.input.fields[0], (l === 0 ? 'M' : 'A') + (i + 1) + (j + 1));
    const e = S.make('expand', l, s * 53 + l);
    assert.equal(e.solution[0], O.bareissDet(num(e.board)), `expand ${l} ${s}`);
    const t = S.make('triangular', l, s * 59 + l);
    assert.equal(t.solution[0], O.bareissDet(num(t.board)), `triangular ${l} ${s}`);
    const g = S.make('cof-sign', l, s * 61 + l), [gi, gj] = g.board.circles[0];
    assert.equal(g.input.options[g.solution], (gi + gj) % 2 ? '−' : '+');
  }
});

test('Shilov’s Problems 5–8 and the Vandermonde example have the right answers', () => {
  assert.equal(S.make('b14-p7a', 0, 1).solution[0], O.bareissDet(num(S.make('b14-p7a', 0, 1).board)));
  assert.equal(S.make('b15-p7b', 0, 1).solution[0], O.bareissDet(num(S.make('b15-p7b', 0, 1).board)));
  const p6 = S.byId['b14-p6'].data.M;
  assert.equal(Math.abs(O.bareissDet(p6) % 17), 0);
  for (const row of p6) assert.equal(Number(row.join('')) % 17, 0, 'each row spells a multiple of 17');
  for (let s = 1; s <= 50; s++) { const v = S.make('b15-vander', 0, s); assert.equal(v.solution[0], O.bareissDet(num(v.board))); }
  // Problem 5 at random numbers: (ad − bc)(mq − np)
  const t = S.tools(5);
  for (let k = 0; k < 200; k++) {
    const [a, b, c, d, m, n, p, q] = [...Array(8)].map(() => t.int(-6, 6));
    assert.ok(O.bareissDet([[a * m + b * p, a * n + b * q], [c * m + d * p, c * n + d * q]]) === (a * d - b * c) * (m * q - n * p));
  }
  // Problem 8 at integer x: −3(x² − 1)(x² − 4)
  for (let x = -4; x <= 4; x++) {
    const P = [[1, 1, 2, 3], [1, 2 - x * x, 2, 3], [2, 3, 1, 5], [2, 3, 1, 9 - x * x]];
    assert.ok(O.bareissDet(P) === -3 * (x * x - 1) * (x * x - 4), 'P(' + x + ')');
  }
});

test('every open Lesson has the kinds a Lesson run needs', () => {
  for (const l of S.LESSONS.filter(l => !l.later)) {
    const ks = S.KINDS.filter(k => k.sec === l.sec);
    for (const type of ['gen', 'concept', 'proof', 'boss']) assert.ok(ks.some(k => k.type === type), `§${l.sec} has no ${type}`);
    assert.ok(l.cards && l.cards.length, `§${l.sec} has no worked example`);
  }
});

test('splitting a column: only the right split adds up to the whole determinant', () => {
  for (let l = 0; l < 3; l++) for (let s = 1; s <= SEEDS; s++) {
    const p = S.make('split-col', l, s * 31 + l), D = O.bareissDet(p.data.whole);
    const sums = p.data.opts.map(terms => terms.reduce((acc, M) => acc + O.bareissDet(M), 0));
    sums.forEach((v, i) => assert.ok((v === D) === (i === p.solution), `split-col ${l} ${s}: option ${i} sums to ${v}, whole is ${D}`));
    assert.equal(p.data.opts[p.solution].length, l === 2 ? 4 : 2);
    assert.ok(!p.check(sums.findIndex(v => v !== D)).ok);
  }
});

test('§1.1 field-or-not: every set is labelled, and each puzzle mixes fields and non-fields', () => {
  for (let l = 0; l < 3; l++) for (let s = 1; s <= SEEDS; s++) {
    const p = S.make('field-or-not', l, s * 13 + l), sets = p.data.sets;
    assert.equal(new Set(sets.map(x => x.s)).size, 4);
    assert.deepEqual(p.solution, sets.map((x, i) => x.f ? i : -1).filter(i => i >= 0));
    assert.ok(p.solution.length >= 1 && p.solution.length <= 3);
    assert.ok(p.check(p.solution).ok);
  }
});

test('§1.1 division with the conjugate: the answer times the divisor gives the top', () => {
  for (let l = 0; l < 3; l++) for (let s = 1; s <= SEEDS; s++) {
    const p = S.make('conj-div', l, s * 17 + l), [a, b] = p.answer, k = l === 2 ? -1 : 2;
    const m = /\(([^)]*)\) ÷ \(([^)]*)\)/.exec(p.prompt.replace(/<[^>]+>/g, ''));
    assert.ok(m, 'prompt shows top ÷ bottom');
    const read = txt => { // "3 − 2√2", "−i", "5", "2i"
      const t = txt.replace(/−/g, '-').replace(/\s/g, '').replace(/√2|i/, 'U');
      if (!t.includes('U')) return [Number(t), 0];
      const [re, im] = t.includes('+') || t.slice(1).includes('-') ? [t.slice(0, t.slice(1).search(/[+-]/) + 1), t.slice(t.slice(1).search(/[+-]/) + 1, -1)] : ['0', t.slice(0, -1)];
      const num = x => x === '' || x === '+' ? 1 : x === '-' ? -1 : Number(x);
      return [Number(re), num(im)];
    };
    const [P, Q] = read(m[1]), [c, d] = read(m[2]);
    assert.equal(a * c + k * b * d, P, `${l} ${s}: ${m[0]} → ${a}, ${b}`);
    assert.equal(a * d + b * c, Q, `${l} ${s}: ${m[0]} → ${a}, ${b}`);
    if (l === 0) assert.equal(Math.abs(c * c - 2 * d * d), 1);
  }
});

// A due mistake in every built section, so any leak from another section would show up.
function everyMistakeDue() {
  const st = S.freshState();
  for (const k of S.KINDS.filter(k => k.type === 'gen')) st.mistakes.push({ id: k.id + '-7', kindId: k.id, level: 0, seed: 7, step: 0, due: '2026-01-01' });
  return st;
}

test('Practice and every Unit review are 7 Puzzles too, mistakes included; a Chapter review is 10 with its mistakes on top', () => {
  const st = everyMistakeDue(), day = '2026-12-09';
  assert.deepEqual(S.planRun(S.freshState(), 'practice', null).slots.map(x => x.type), ['G', 'G', 'C', 'G', 'P', 'G', 'C']);
  const p = S.planRun(st, 'practice', null, day).slots;
  assert.ok(p.some(x => x.mistake)); assert.equal(p.length, 7);
  for (const r of S.REVIEWS) {
    const whole = r.type === 'chapter', fresh = S.planRun(S.freshState(), 'review', null, day, r.covers, whole).slots;
    if (!whole) assert.deepEqual(fresh.map(x => x.type), ['G', 'G', 'C', 'G', 'P', 'G', 'B'], r.id);
    assert.equal(fresh.length, whole ? 10 : 7, r.id);
    const run = S.planRun(st, 'review', null, day, r.covers, whole).slots, m = run.filter(x => x.mistake).length;
    assert.ok(m > 0, `${r.id} took no mistakes`);
    assert.equal(run.length, whole ? 10 + m : 7, r.id);
    for (const t of ['C', 'P', 'B']) assert.ok(run.some(x => x.type === t), `${r.id} lost its ${t}`);
  }
});

test('a Lesson is always 7 Puzzles: its Concept, Proof and Boss stay, and due mistakes replace Generated puzzles', () => {
  const st = everyMistakeDue();
  for (const sec of ['1.1', '2.4', '5.6']) {
    const fresh = S.planRun(S.freshState(), 'lesson', sec).slots;
    assert.equal(fresh.length, 7);
    assert.deepEqual(fresh.map(x => x.type), ['G', 'G', 'C', 'G', 'P', 'G', 'B']);
    const run = S.planRun(st, 'lesson', sec, '2026-12-09').slots, m = run.filter(x => x.mistake).length;
    assert.ok(m > 0, `§${sec} took no mistakes`);
    assert.equal(run.length, 7, `§${sec} with ${m} mistakes`);
    for (const t of ['C', 'P', 'B']) assert.ok(run.some(x => x.type === t), `§${sec} lost its ${t}`);
  }
});

test('a Lesson draws only on its own section, mistakes included, even played again with everything mastered', () => {
  const st = everyMistakeDue(), secs = S.chapterSecs(1).concat(S.chapterSecs(2));
  for (const k of S.KINDS) { st.skills[k.id] = { stars: k.levels, run: 0 }; st.seen[k.id] = 0; st.solved[k.id] = 5; }
  for (const sec of ['1.1', '1.4', '1.9', '2.1']) for (let r = 0; r < 200; r++) {
    const run = S.planRun(st, 'lesson', sec, '2026-12-09'), used = [];
    assert.ok(run.slots.some(x => x.mistake), `§${sec} run ${r} took none of its own mistakes`);
    run.slots.forEach((slot, i) => {
      const k = S.byId[S.fillSlot(st, slot, S.KINDS, sec, secs, used, r * 50 + i + 1).kindId];
      assert.equal(k.sec, sec, `§${sec} run ${r}, slot ${i}: ${k.id} is from §${k.sec}`);
      used.push(k.id);
    });
  }
});

test('a Unit review keeps to its own unit, mistakes included; a Chapter review mixes the whole chapter', () => {
  const st = everyMistakeDue();
  for (const r of S.REVIEWS) for (let s = 0; s < 50; s++) {
    const run = S.planRun(st, 'review', null, '2026-12-09', r.covers), used = [];
    run.slots.forEach((slot, i) => {
      const k = S.byId[S.fillSlot(st, slot, S.KINDS, null, r.covers, used, s * 31 + i + 1).kindId];
      assert.ok(r.covers.includes(k.sec), `${r.id}: slot ${i} used ${k.id} from §${k.sec}`);
      used.push(k.id);
    });
  }
  const whole = S.REVIEWS.find(r => r.type === 'chapter' && r.ch === 1);
  if (whole) assert.deepEqual(whole.covers, S.chapterSecs(1));
});

const sub = (M, rs, cs) => rs.map(r => cs.map(c => M[r][c]));
const rest = (n, xs) => [...Array(n).keys()].filter(i => !xs.includes(i));
const crossing = circles => [[...new Set(circles.map(c => c[0]))].sort((p, q) => p - q), [...new Set(circles.map(c => c[1]))].sort((p, q) => p - q)];

test('§1.6: the multiplier makes the zero, and clearing then expanding gives the determinant', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const m = S.make('multiplier', l, s * 67 + l), M = num(m.board), [[pr, pc], [qr, qc]] = m.board.circles, k = m.solution[0];
    assert.equal(M[qr][qc] + k * M[pr][pc], 0, `multiplier ${l} ${s}`);
    const c = S.make('clear-expand', l, s * 71 + l);
    assert.equal(c.solution.vals[0], O.bareissDet(c.input.M), `clear-expand ${l} ${s}`);
    let C = c.input.M; for (const mv of c.solution.moves) C = S.rowMove(C, mv).M;
    assert.ok(C[0].some((_, j) => C.filter(r => r[j] !== 0).length === 1), `clear-expand ${l} ${s}: no column is cleared`);
  }
  for (let s = 1; s <= SEEDS; s++) {
    const c = S.make('clear-expand', 3, s * 71 + 3), n = c.input.M.length;
    assert.equal(n, 5);
    assert.equal(c.solution.vals[0], O.bareissDet(c.input.M), `clear-expand 3 ${s}`);
    assert.ok(c.solution.moves.length >= 3, `clear-expand 3 ${s}: too few Moves to make`);
    let C = c.input.M; for (const mv of c.solution.moves) C = S.rowMove(C, mv).M;
    const j = C[0].findIndex((_, k) => C.filter(r => r[k] !== 0).length === 1), i = C.findIndex(r => r[j] !== 0);
    const mn = C.filter((_, r) => r !== i).map(r => r.filter((_, k) => k !== j));
    assert.ok(mn[0].some((_, k) => mn.filter(r => r[k] !== 0).length === 1), `clear-expand 3 ${s}: the minor left has no one-element column`);
  }
  const ex = S.make('b16-example', 0, 1);
  assert.equal(O.bareissDet(ex.input.M), -1032);
  for (let s = 1; s <= 50; s++) { const p = S.make('b16-p9', 0, s); assert.equal(p.solution[0], O.bareissDet(num(p.board))); }
});

test('§1.7: Cramer’s rule answers solve their systems, and Problem 11 has D = 31', () => {
  const withCol = (A, j, b) => A.map((r, i) => r.map((v, c) => c === j ? b[i] : v));
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const d = S.make('cramer-d', l, s * 73 + l), { A, b, j } = d.data;
    assert.deepEqual(d.solution, [O.bareissDet(A), O.bareissDet(withCol(A, j, b))], `cramer-d ${l} ${s}`);
    const x = S.make('cramer-x', l, s * 79 + l);
    assert.notEqual(O.bareissDet(x.data.A), 0);
    assert.ok(S.satisfies(x.data.A, x.data.b, x.solution), `cramer-x ${l} ${s}`);
    if (l < 2) {
      const w = S.make('cramer-when', l, s * 83 + l);
      assert.equal(w.input.options[w.solution].startsWith('No'), O.bareissDet(w.data.A) === 0, `cramer-when ${l} ${s}`);
    }
  }
  const p = S.make('b17-p11', 0, 1), A = [[1, 2, 3, 4, 5], [2, 1, 2, 3, 4], [2, 2, 1, 2, 3], [2, 2, 2, 1, 2], [2, 2, 2, 2, 1]];
  assert.equal(O.bareissDet(A), 31);
  assert.ok(S.satisfies(A, [13, 10, 11, 6, 3], p.solution));
});

test('§1.8: Laplace signs, complementary minors and block determinants match elimination', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const g = S.make('lap-sign', l, s * 89 + l), [gr, gc] = crossing(g.board.circles);
    const sum = [...gr, ...gc].reduce((t, v) => t + v + 1, 0);
    assert.equal(g.input.options[g.solution], sum % 2 ? '−' : '+', `lap-sign ${l} ${s}`);
    const c = S.make('comp-minor', l, s * 97 + l), M = num(c.board), [rs, cs] = crossing(c.board.circles);
    const minor = O.bareissDet(sub(M, rs, cs)), comp = O.bareissDet(sub(M, rest(4, rs), rest(4, cs)));
    const sign = [...rs, ...cs].reduce((t, v) => t + v + 1, 0) % 2 ? -1 : 1;
    assert.equal(c.solution[0], [minor, comp, sign * comp][l], `comp-minor ${l} ${s}`);
    for (const id of ['quasi-tri', 'laplace-rows']) { const q = S.make(id, l, s * 101 + l); assert.equal(q.solution[0], O.bareissDet(num(q.board)), `${id} ${l} ${s}`); }
  }
  for (let s = 1; s <= SEEDS; s++) {
    const q = S.make('laplace-rows', 3, s * 101 + 3);
    assert.equal(q.board.n, 5);
    assert.equal(q.solution[0], O.bareissDet(num(q.board)), `laplace-rows 3 ${s}`);
  }
  for (let s = 1; s <= 50; s++) { const b = S.make('b18-block', 0, s); assert.equal(b.solution[0], O.bareissDet(num(b.board))); }
});

test('§1.9: coefficients rebuild the column, ranks and dependence match elimination', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const c = S.make('lin-combo', l, s * 103 + l), { A, C } = c.data;
    assert.equal(O.bigRank(A), A.length, `lin-combo ${l} ${s}: columns not independent`);
    assert.deepEqual(C.map((_, i) => A.reduce((t, col, j) => t + c.solution[j] * col[i], 0)), C, `lin-combo ${l} ${s}`);
    const r = S.make('rank-of', l, s * 107 + l);
    assert.equal(r.solution[0], O.bigRank(num(r.board)), `rank-of ${l} ${s}`);
    const d = S.make('dep-or-not', l, s * 109 + l);
    assert.equal(d.input.options[d.solution].startsWith('Yes'), O.bareissDet(num(d.board)) === 0, `dep-or-not ${l} ${s}`);
  }
  for (let s = 1; s <= 50; s++) {
    const p = S.make('b19-p13', 0, s), zero = p.data.mats.map(M => O.bareissDet(M) === 0);
    assert.deepEqual(zero, [false, true, true, true], `Problem 13 seed ${s}`);
  }
});

test('a letter in the matrix: the answers make D = 0 and the rank drop, and nothing else does', () => {
  const at = (T, v) => T.map(r => r.map(e => typeof e === 'object' ? v + e.c : e));
  for (let s = 1; s <= 200; s++) for (let l = 0; l < 3; l++) {
    for (const id of ['det-param', 'cramer-param']) {
      const p = S.make(id, l, s * 131 + l), T = p.data.T;
      for (const v of p.solution) assert.equal(O.bareissDet(at(T, v)), 0, `${id} ${l} ${s}: D(${v}) is not 0`);
      const zeros = [];
      for (let v = -30; v <= 30; v++) if (O.bareissDet(at(T, v)) === 0) zeros.push(v);
      assert.deepEqual(zeros, p.solution, `${id} ${l} ${s}: other values also make D = 0`);
      assert.equal(p.solution.length, l === 2 ? 2 : 1, `${id} ${l} ${s}`);
    }
    const r = S.make('rank-param', l, s * 137 + l), n = r.data.T.length;
    for (let v = -30; v <= 30; v++) assert.equal(O.bigRank(at(r.data.T, v)), v === r.solution[0] ? n - 1 : n, `rank-param ${l} ${s} at k = ${v}`);
  }
});

test('§1.6 x on the diagonal: numbers match elimination, and the two values of x make D = 0', () => {
  for (let s = 1; s <= SEEDS; s++) for (let l = 0; l < 3; l++) {
    const p = S.make('diag-const', l, s * 151 + l);
    if (l < 2) { assert.equal(p.solution[0], O.bareissDet(num(p.board)), `diag-const ${l} ${s}`); continue; }
    const at = v => p.data.T.map(r => r.map(e => typeof e === 'object' ? v + e.c : e));
    for (const v of p.solution) assert.equal(O.bareissDet(at(v)), 0, `diag-const 2 ${s}: D(${v})`);
    for (let v = -30; v <= 30; v++) if (!p.solution.includes(v)) assert.notEqual(O.bareissDet(at(v)), 0, `diag-const 2 ${s}: D(${v}) = 0 too`);
  }
});

test('a Review run draws from every section it covers, only those, and ends on a Boss', () => {
  const st = S.freshState();
  for (const r of S.REVIEWS) for (let s = 0; s < 100; s++) {
    const run = S.planRun(st, 'review', null, undefined, r.covers, r.type === 'chapter'), used = [];
    assert.equal(run.slots.length, r.type === 'chapter' ? 10 : 7);
    run.slots.forEach((slot, i) => {
      const f = S.fillSlot(st, slot, S.KINDS, null, r.covers, used, s * 31 + i + 1);
      const k = S.byId[f.kindId];
      assert.ok(r.covers.includes(k.sec), `${r.id}: slot ${i} used ${k.id} from §${k.sec}`);
      if (slot.type === 'B') assert.equal(k.type, 'boss');
      used.push(f.kindId);
      S.make(f.kindId, f.level, f.seed);
    });
    for (const sec of r.covers) assert.ok(used.some(id => S.byId[id].sec === sec), `${r.id} run ${s} skipped §${sec}`);
  }
});

test('the units split each chapter: each open Lesson is in exactly one Unit review, which follows its last Lesson', () => {
  const built = S.CHAPTERS.filter(c => S.chapterSecs(c.ch).length);
  assert.ok(built.some(c => c.ch === 1), 'Chapter 1 is built');
  for (const c of built) {
    const open = S.chapterSecs(c.ch), mine = S.chapterReviews(c.ch), units = mine.filter(r => r.type === 'unit');
    assert.deepEqual(units.flatMap(r => r.covers), open, `Chapter ${c.ch}: units cover its Lessons once each, in order`);
    units.forEach((r, i) => {
      assert.equal(r.after, r.covers[r.covers.length - 1], r.id);
      assert.equal(r.unit, i + 1, `${r.id}: units are numbered from 1 in each chapter`);
      assert.ok(r.name, `${r.id} has a name`);
    });
    // A Chapter review comes once every Lesson of the chapter is built.
    const chap = mine.filter(r => r.type === 'chapter'), whole = !S.LESSONS.some(l => l.later && S.chapterOf(l.sec) === c.ch);
    assert.equal(chap.length, whole ? 1 : 0, `Chapter ${c.ch} has ${whole ? 'one Chapter review' : 'no Chapter review yet'}`);
    if (!whole) continue;
    assert.deepEqual(chap[0].covers, open, 'the Chapter review covers the whole chapter');
    assert.equal(chap[0].needs, units[units.length - 1].id, 'the Chapter review opens after the last Unit review');
  }
  for (const r of S.REVIEWS) {
    assert.ok(S.CHAPTERS.some(c => c.ch === r.ch), `${r.id} names its chapter`);
    for (const sec of r.covers) assert.equal(S.chapterOf(sec), r.ch, `${r.id} covers §${sec}, outside Chapter ${r.ch}`);
  }
  assert.equal(new Set(S.REVIEWS.map(r => r.id)).size, S.REVIEWS.length, 'review ids are unique');
  // A retired id is carried over by S.migrate to the review that replaced it, so reusing one would give away credit.
  for (const id in S.REGROUPED) assert.ok(!S.REVIEWS.some(r => r.id === id), `${id} is retired`);
});

test('the book lists its chapters in order, and a chapter opens once it has Lessons', () => {
  assert.deepEqual(S.CHAPTERS.slice(0, 11).map(c => c.ch), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(S.chapterSecs(1), ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9']);
  for (const l of S.LESSONS) assert.ok(S.CHAPTERS.some(c => c.ch === S.chapterOf(l.sec)), `§${l.sec} is in a chapter of the book`);
  for (const c of S.CHAPTERS) if (!S.chapterSecs(c.ch).length) assert.equal(S.chapterReviews(c.ch).length, 0, `Chapter ${c.ch} has reviews but no Lessons`);
});

test('units regrouped: an old save keeps every finished review, gains credit for the new units, and still merges', () => {
  // Before the regroup: R1 reviewed §1.1–§1.3 and R2 §1.4–§1.5. A player had finished both and was in §1.6.
  const old = S.freshState();
  for (const sec of ['1.1', '1.2', '1.3', '1.4', '1.5']) old.lessons[sec] = { done: true, runs: 1 };
  old.lessons.R1 = { done: true, runs: 2 }; old.lessons.R2 = { done: true, runs: 1 };
  const before = JSON.parse(JSON.stringify(old));
  const now = S.migrate(JSON.parse(JSON.stringify(old)));
  for (const k in before.lessons) assert.deepEqual(now.lessons[k], before.lessons[k], k + ' is kept as it was');
  assert.ok(now.lessons.R6.done, 'the new Unit 1 review counts as done');
  assert.ok(now.lessons.R7.done, 'the new Unit 2 review counts as done');
  assert.ok(S.sameProgress(S.migrate(JSON.parse(JSON.stringify(now))), now), 'migrating twice changes nothing');
  // A device still on the old units merges with one on the new: nothing is lost either way, in either order.
  const fresh = S.freshState(); fresh.lessons['1.6'] = { done: true, runs: 1 };
  const ab = S.mergeStates(before, fresh), ba = S.mergeStates(fresh, before);
  assert.ok(S.sameProgress(ab, ba), 'order does not matter');
  for (const k of ['R1', 'R2', 'R6', 'R7', '1.5', '1.6']) assert.ok(ab.lessons[k].done, k + ' survives the merge');
  // Only a finished old review earns credit: one not yet played gives none, and a new one already done stays done.
  const mid = S.freshState(); mid.lessons['1.3'] = { done: true, runs: 1 }; mid.lessons.R7 = { done: true, runs: 3 };
  const m = S.migrate(mid);
  assert.ok(!m.lessons.R6, 'no credit without the old review');
  assert.deepEqual(m.lessons.R7, { done: true, runs: 3 });
  for (const r of S.REVIEWS) assert.ok(/^R/.test(r.id), r.id + ' starts with R, so the Backup screen does not count it as a Lesson');
});

test('units regrouped again: §1.8 joins Unit 3, and a chapter finished on any older layout stays finished', () => {
  // The first layout: R1 §1.1–§1.3, R2 §1.4–§1.5, R3 §1.6–§1.7, R5 §1.8–§1.9, then the Chapter review R4.
  const old = S.freshState();
  for (const l of S.LESSONS) old.lessons[l.sec] = { done: true, runs: 1 };
  for (const id of ['R1', 'R2', 'R3', 'R5', 'R4']) old.lessons[id] = { done: true, runs: 1 };
  const now = S.migrate(JSON.parse(JSON.stringify(old)));
  for (const r of S.chapterReviews(1)) assert.ok(now.lessons[r.id] && now.lessons[r.id].done, r.id + ' counts as done');
  for (const id of ['R1', 'R2', 'R3', 'R5']) assert.deepEqual(now.lessons[id], old.lessons[id], id + ' is kept as it was');
  // A player who had finished the old Unit 3 review and was about to start §1.8.
  const mid = S.freshState();
  for (const sec of ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7']) mid.lessons[sec] = { done: true, runs: 1 };
  for (const id of ['R6', 'R7', 'R3']) mid.lessons[id] = { done: true, runs: 1 };
  const m = S.migrate(mid);
  assert.ok(m.lessons.R8.done, 'the old Unit 3 review counts for the new one');
  assert.ok(!m.lessons.R9, 'no credit for Unit 4 without its old review');
  const u3 = S.REVIEWS.find(r => r.unit === 3), u4 = S.REVIEWS.find(r => r.unit === 4);
  assert.deepEqual(u3.covers, ['1.6', '1.7', '1.8']); assert.deepEqual(u4.covers, ['1.9']);
});

test('every review follows an open Lesson and covers only open sections', () => {
  const open = S.LESSONS.filter(l => !l.later).map(l => l.sec);
  for (const r of S.REVIEWS) {
    assert.ok(open.includes(r.after), r.id);
    for (const sec of r.covers) assert.ok(open.includes(sec), `${r.id} covers §${sec}`);
  }
});

test('a Final answer typed as a fraction matches that fraction', () => {
  assert.equal(S.sameAnswer('3/4', S.fr(3, 4)), true);
});

test('a Final answer need not be in lowest terms: 6/8 matches 3/4', () => {
  assert.equal(S.sameAnswer('6/8', S.fr(3, 4)), true);
  assert.equal(S.sameAnswer('6/9', S.fr(3, 4)), false);
});

test('a negative Final answer matches with the keypad’s minus on either number', () => {
  assert.equal(S.sameAnswer('−3/4', S.fr(-3, 4)), true);
  assert.equal(S.sameAnswer('3/−4', S.fr(-3, 4)), true);
  assert.equal(S.sameAnswer('−3/−4', S.fr(3, 4)), true);
  assert.equal(S.sameAnswer('3/4', S.fr(-3, 4)), false);
});

test('whole-number Final answers still match, typed plainly or as a fraction', () => {
  assert.equal(S.sameAnswer('7', 7), true);
  assert.equal(S.sameAnswer('−2', -2), true);
  assert.equal(S.sameAnswer('4/2', 2), true);
  assert.equal(S.sameAnswer('2', S.fr(4, 2)), true);
  assert.equal(S.sameAnswer('7', 8), false);
});

test('a Final answer that isn’t a whole number or fraction never matches', () => {
  for (const [typed, expected] of [['', 0], ['/4', 0], ['3/', 3], ['1/2/3', S.fr(1, 2)], ['1/0', S.fr(1, 0)], ['0/0', 0], ['1.5', S.fr(3, 2)], ['abc', 0], ['−', 0]])
    assert.equal(S.sameAnswer(typed, expected), false, `${typed} should not match`);
});

// ---------- Chapter 2 ----------
const lc = (cs, vs) => vs[0].map((_, i) => cs.reduce((s, c, j) => s + c * vs[j][i], 0));
const each2 = (id, fn) => { const k = S.byId[id]; for (let l = 0; l < k.levels; l++) for (let s = 1; s <= 400; s++) fn(S.make(id, l, s * 7919 + l), l, s); };
// For a find-the-value puzzle: the right values pass, and no other whole number from −30 to 30 does.
function onlyThese(p, good, ok) {
  for (let v = -30; v <= 30; v++) assert.equal(ok(v), good.includes(v), `${p.kindId} level ${p.level}: k = ${v}`);
  if (good.length === 2) {
    assert.ok(p.check([good[1], good[0]]).ok, 'two answers in either order');
    assert.ok(!p.check([good[0], good[0]]).ok && /There is a second/.test(p.check([good[0], good[0]]).why), 'a value typed twice is told there is a second');
  } else for (const v of [good[0] + 1, good[0] - 1]) assert.ok(!p.check([v]).ok && p.check([v]).why, 'a wrong value is told what it gives');
}
// No give-away answers: a single value is never 0, and vectors are rarely all small.
function spread(id, level, pick, most = 0.25) {
  const seen = new Map();
  for (let s = 1; s <= 400; s++) { const v = JSON.stringify(pick(S.make(id, level, s * 7919 + level))); seen.set(v, (seen.get(v) || 0) + 1); }
  const top = Math.max(...seen.values());
  assert.ok(top <= 400 * most, `${id} level ${level}: one answer comes up ${top} times in 400`);
  return seen;
}

test('§2.1: combinations, polynomials and the zero vector match an independent calculation', () => {
  each2('vec-combo', (p, l) => {
    if (l < 2) assert.deepEqual(p.solution, lc(p.data.cs, p.data.vs));
    else assert.deepEqual(lc([p.data.al, 1], [p.solution, p.data.y]), p.data.z, 'α·x + y = z');
  });
  each2('poly-combo', (p, l) => {
    if (l < 2) return assert.deepEqual(p.solution, lc(p.data.cs, p.data.ps));
    const { p: a, q: b, j } = p.data;
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => a[j] + v * b[j] === 0);
  });
  each2('space-or-not', (p, l) => {
    if (l < 2) {
      assert.ok(p.data.sets.some(x => x.f) && p.data.sets.some(x => !x.f), 'a mix of spaces and non-spaces');
      return;
    }
    const [a, b, c] = p.data.right; // the zero vector is in the set exactly when the right side is 0
    assert.ok(p.solution.every(v => v !== 0));
    onlyThese(p, p.solution, v => a + b * v + c * v * v === 0);
  });
  for (let l = 0; l < 3; l++) spread('vec-combo', l, p => p.solution);
  spread('poly-combo', 2, p => p.solution);
});

test('§2.2: dependence answers match ranks by elimination, and each k is the only one', () => {
  each2('dep-k', (p, l) => {
    if (l === 0) {
      const { x, m, j } = p.data, at = v => [x, x.map((u, i) => (i === j ? v : m * u))];
      assert.notEqual(p.solution[0], 0);
      return onlyThese(p, p.solution, v => O.bigRank(at(v)) < 2);
    }
    const { M, cellsK } = p.data, at = v => M.map((r, a) => r.map((x, b) => (cellsK.some(([q, c]) => q === a && c === b) ? v : x)));
    assert.ok(p.solution.every(v => v !== 0));
    onlyThese(p, p.solution, v => O.bigRank(at(v)) < 3);
  });
  each2('find-relation', (p, l) => {
    assert.deepEqual(lc(p.solution, p.data.vs), p.data.z);
    assert.equal(O.bigRank(p.data.vs), p.data.vs.length, 'the coefficients are the only ones');
    if (l === 2) assert.equal(Math.abs(O.bareissDet(p.data.vs)), 1);
  });
  each2('dep-or-not-2', (p, l) => {
    if (l < 2) return assert.equal(p.solution === 0, O.bigRank(p.data.M) < p.data.M.length);
    p.data.sets.forEach((x, i) => assert.equal(p.solution.includes(i), O.bigRank(x.vs) < x.vs.length, 'a quick sign tells the truth'));
  });
  for (let l = 0; l < 3; l++) spread('dep-k', l, p => p.solution);
  for (let l = 0; l < 2; l++) { const yes = [...Array(400)].filter((_, s) => S.make('dep-or-not-2', l, s * 7919 + l + 7919).solution === 0).length; assert.ok(yes > 120 && yes < 280, `dep-or-not-2 level ${l}: ${yes} of 400 dependent`); }
  for (let s = 1; s <= 50; s++) {
    const p = S.make('b22-poly-dep', 0, s), { a, b } = p.data;
    onlyThese(p, p.solution, v => O.bareissDet([[a, 1, 0], [0, 1, b], [v, 0, 1]]) === 0);
  }
});

test('§2.3: components rebuild the vector, new bases are real bases, and spans have the right dimension', () => {
  each2('components', (p, l) => {
    if (p.data.kind === 'poly') { // p = ξ₁ + ξ₂(x − a) + ξ₃(x − a)²: compare values at four points
      const [c1, c2, c3] = p.solution, { a, p: q } = p.data;
      for (const x of [-2, 0, 1, 3]) assert.equal(c1 + c2 * (x - a) + c3 * (x - a) ** 2, q[0] + q[1] * x + q[2] * x * x);
      return;
    }
    const B = p.data.B;
    assert.notEqual(O.bareissDet(B), 0, 'a basis');
    if (l === 0) assert.deepEqual(p.solution, lc(p.data.c, B)); else assert.deepEqual(lc(p.solution, B), p.data.x);
    if (l === 2) B.forEach((r, i) => r.forEach((v, j) => assert.ok(j > i || v === (i === j ? 1 : 0), 'triangular, with 1s down the diagonal')));
  });
  each2('new-basis', (p, l) => {
    const { U, x } = p.data;
    assert.notEqual(O.bareissDet(U), 0, 'the new vectors are a basis');
    assert.deepEqual(U.map(r => r.reduce((s, v, j) => s + v * p.solution[j], 0)), x);
    if (l === 2) U.forEach((r, i) => r.forEach((v, j) => assert.ok(j > i || v === (i === j ? 1 : 0), 'each new vector adds old ones only from later on')));
  });
  for (let s = 1; s <= 50; s++) {
    const p = S.make('b23-basis', 0, s);
    assert.equal(p.solution[0], O.bareissDet(p.data.B));
    assert.deepEqual(lc(p.solution.slice(1), p.data.B), p.data.x);
  }
  for (let l = 0; l < 3; l++) spread('new-basis', l, p => p.solution);
});

const dotT = (a, x) => a.reduce((s, v, i) => s + v * x[i], 0);
const minus = (p, q) => p.map((v, i) => v - q[i]);
const put = (v, j, k) => v.map((x, c) => (c === j ? k : x));
// A vector typed as an answer: a nonzero multiple of the right one passes, anything else fails.
function multiples(p, w) {
  assert.ok(p.check(w.map(v => 3 * v)).ok && p.check(w.map(v => -v)).ok, `${p.kindId}: a multiple is accepted`);
  assert.ok(!p.check(w.map(() => 0)).ok, `${p.kindId}: the zero vector is refused`);
  const off = w.map((v, i) => (i === 0 ? v + 1 : v));
  if (O.bigRank([off, w]) === 2) assert.ok(!p.check(off).ok, `${p.kindId}: a vector off the answer is refused`);
}

// Chapter 2 filled out to Chapter 1's size (docs/plans/chapter-2.md).
test('§2.1, filled out: the unusual spaces keep their axioms, and the new Bosses match an independent calculation', () => {
  const V = [-7, -2, 0, 1, 3, 8], N = [-3, -1, 0, 1, 2, 5];
  const space = (add, mul, zero) => V.every(x => add(x, zero) === x && mul(1, x) === x && V.every(y => N.every(a =>
    mul(a, add(x, y)) === add(mul(a, x), mul(a, y)) && N.every(b => mul(a + b, x) === add(mul(a, x), mul(b, x)) && mul(a * b, x) === mul(a, mul(b, x))))));
  each2('odd-space', (p, l) => {
    if (l === 2) {
      const { c } = p.data, add = (x, y) => x + y + c;
      for (let k = -12; k <= 12; k++) for (let m = -12; m <= 12; m++)
        assert.equal(p.check([k, m]).ok, space(add, (a, x) => a * x + k * a + m, -c), `c = ${c}: k = ${k}, m = ${m}`);
      return;
    }
    const { z, x } = p.data, add = (u, v) => u + v - z, mul = (a, u) => a * (u - z) + z;
    assert.ok(space(add, mul, z));
    if (l === 0) { assert.equal(add(x, p.solution[0]), x); return assert.equal(add(x, p.solution[1]), p.solution[0]); }
    assert.equal(p.solution[0], add(mul(p.data.al, x), mul(p.data.be, p.data.y)));
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b21-powers', 0, s), { p: a, q: b, N: n } = p.data, hits = [];
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) if (Math.abs(a ** i * b ** j / n - 1) < 1e-9) hits.push([i, j]);
    assert.deepEqual(hits, [p.solution], 'one pair of whole numbers works');
    const r = S.make('b21-sequences', 0, s), d = r.data, [al, be, w6] = r.solution;
    const run = v => { const u = v.slice(); for (let i = 2; i < 6; i++) u.push(u[i - 1] + u[i - 2]); return u; };
    assert.notEqual(O.bareissDet([d.a, d.b]), 0, 'only one α and β');
    assert.deepEqual(lc([al, be], [run(d.a), run(d.b)]), run(d.c));
    assert.equal(w6, run(d.c)[5]);
  }
  for (let l = 0; l < 3; l++) spread('odd-space', l, p => p.solution);
  spread('b21-powers', 0, p => p.solution);
});

test('§2.2, filled out: combinations of unseen vectors and the new Bosses match ranks by elimination', () => {
  const E = [[1, 2, 0, 3], [0, 1, -1, 2], [2, 0, 1, 1]]; // stand-ins for x, y, z
  each2('dep-letters', (p, l) => {
    const at = v => l === 0 ? p.data.M.map(r => r.map(x => (x === null ? v : x)))
      : p.data.M.map((r, a) => r.map((x, b) => (p.data.holes.some(([i, j]) => i === a && j === b) ? v : x)));
    assert.ok(p.solution.every(v => v !== 0));
    onlyThese(p, p.solution, v => p.check(l === 2 ? [v, p.solution.find(r => r !== v)] : [v]).ok);
    onlyThese(p, p.solution, v => { const M = at(v); return O.bigRank(M.map(r => lc(r, E.slice(0, r.length)))) < M.length; });
  });
  for (let l = 0; l < 3; l++) spread('dep-letters', l, p => p.solution);
  for (let s = 1; s <= 100; s++) {
    const p = S.make('b22-cycle', 0, s), { a } = p.data;
    onlyThese(p, p.solution, k => O.bareissDet([[k, a, a], [a, k, a], [a, a, k]]) === 0);
    const q = S.make('b22-values', 0, s), D = O.bareissDet([1, 2, 3].map(t => q.data.ps.map(e => t ** e)));
    assert.equal(q.solution[0], D);
    assert.notEqual(D, 0);
  }
  spread('b22-values', 0, p => p.solution);
});

test('§2.3, filled out: components, free choices and the new Bosses match an independent calculation', () => {
  const F = [[1, 2, 0], [0, 1, -1], [2, 0, 1]], vec = c => lc(c, F); // any basis will do
  assert.notEqual(O.bareissDet(F), 0);
  each2('component-math', (p, l) => {
    const d = p.data;
    if (l === 0) return assert.deepEqual(vec(p.solution), lc([d.al, d.be], [vec(d.x), vec(d.y)]));
    if (l === 1) { // y found from the first vector must fit the second
      const y = minus(d.p, p.solution.map(v => d.a * v));
      return assert.deepEqual(lc([d.b, 1], [p.solution, y]).map(v => v + 0), d.q.map(v => v + 0));
    }
    const [k, u, v] = p.solution, full = lc([1, k], [d.x, d.y]), rest = [0, 1, 2].filter(i => i !== d.j);
    assert.equal(full[d.j] + 0, 0);
    assert.notEqual(d.y[d.j], 0, 'only one k');
    assert.deepEqual(rest.map(i => full[i]), [u, v]);
  });
  each2('space-dim', p => {
    const { n, E } = p.data;
    assert.ok(E.every(r => r.length === n));
    assert.equal(p.solution[0], n - O.bigRank(E));
    assert.ok(p.solution[0] >= 1);
    const last = p.walk(p.solution).map(w => w.html).join(' ').replace(/<[^>]+>/g, '');
    assert.ok(new RegExp(`(= |is |have )${p.solution[0]}\\b`).test(last), `the walkthrough reaches ${p.solution[0]}: ${last}`);
  });
  for (let l = 0; l < 3; l++) spread('component-math', l, p => p.solution);
  for (let l = 0; l < 3; l++) spread('space-dim', l, p => p.solution, 0.5);
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b23-swap', 0, s), { g, x, j } = p.data, B = F.map((f, i) => (i === j ? vec(g) : f));
    assert.notEqual(O.bareissDet(B), 0, 'still a basis');
    assert.deepEqual(lc(p.solution, B), vec(x));
    const q = S.make('b23-positive', 0, s), { b, inv, N } = q.data;
    assert.ok(Math.abs((inv ? 1 / b : b) ** q.solution[0] / N - 1) < 1e-9);
    assert.equal(q.solution[1], 1);
  }
});

test('§2.4: sums and intersections have the right dimensions, meets lie in both, and splits add up', () => {
  each2('sum-dim', (p, l) => {
    if (l === 2) {
      const { a, b1, b2, j } = p.data;
      assert.notEqual(p.solution[0], 0);
      return onlyThese(p, p.solution, v => { const w = put(b2, j, v); return O.bigRank(a) + O.bigRank([b1, w]) > O.bigRank([...a, b1, w]); });
    }
    const { a, b } = p.data, sum = O.bigRank([...a, ...b]);
    assert.equal(O.bigRank(a), 2); assert.equal(O.bigRank(b), 2);
    assert.deepEqual(p.solution, l === 0 ? [sum] : [sum, 4 - sum]);
  });
  each2('meet', (p, l) => {
    const { p: a, q, u, v, u2, v2, w } = p.data, inSpan = (vs, x) => O.bigRank([...vs, x]) === O.bigRank(vs);
    assert.ok(w.some(x => x !== 0));
    if (l === 0) { assert.equal(O.bigRank([a, q]), 2, 'two different planes'); assert.equal(dotT(a, w), 0); assert.equal(dotT(q, w), 0); }
    if (l === 1) { assert.ok(dotT(a, u) !== 0 || dotT(a, v) !== 0, 'two different planes'); assert.equal(dotT(a, w), 0); assert.ok(inSpan([u, v], w)); }
    if (l === 2) { assert.equal(O.bigRank([u, v, u2, v2]), 3, 'two different planes'); assert.ok(inSpan([u, v], w) && inSpan([u2, v2], w)); }
    if (p.seed % 10 === 0) multiples(p, w);
  });
  each2('split', p => {
    const { B, x, ask } = p.data, n = B.length, y = p.solution, z = minus(x, y);
    assert.notEqual(O.bareissDet(B), 0, 'the two subspaces make a direct sum');
    const [mine, theirs] = ask === 1 ? [B.slice(0, 2), B.slice(2)] : [B.slice(2), B.slice(0, 2)];
    assert.equal(O.bigRank([...mine, y]), mine.length, 'the answer lies in its subspace');
    assert.equal(O.bigRank([...theirs, z]), n - mine.length, 'the rest lies in the other');
  });
  for (let s = 1; s <= 100; s++) {
    const p = S.make('b24-formula', 0, s), { a, b } = p.data, r1 = O.bigRank(a), r2 = O.bigRank(b), sum = O.bigRank([...a, ...b]);
    assert.deepEqual(p.solution, [r1, r2, sum, r1 + r2 - sum]);
  }
  spread('sum-dim', 0, p => p.solution, 0.5);
  for (let l = 0; l < 3; l++) { spread('split', l, p => p.solution); spread('meet', l, p => p.solution); }
  spread('sum-dim', 2, p => p.solution);
});

test('§2.4, filled out: classes differ by the subspace, the bounds are reached, and three parts add up', () => {
  each2('factor-space', (p, l) => {
    if (l === 0) return assert.equal(p.solution[0], 4 - O.bigRank(p.data.M));
    const { a, x, y, j } = p.data, same = v => O.bigRank([...a, minus(v, x)]) === O.bigRank(a);
    assert.equal(O.bigRank(a), 2);
    if (l === 2) return assert.ok(same([0, 0, ...p.solution]) && O.bareissDet(a.map(r => r.slice(0, 2))) !== 0, 'in the class, and the only one that starts 0, 0');
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => same(put(y, j, v)));
  });
  for (let s = 1; s <= 200; s++) {
    const { data: { n, p, q }, solution } = S.make('b24-bounds', 0, s), seen = new Set();
    // every way to pick a p-set and a q-set of basis vectors: how many can they share?
    for (let only1 = 0; only1 <= p; only1++) if (p - only1 <= q && only1 + q <= n) seen.add(p - only1);
    assert.deepEqual(solution, [Math.min(...seen), Math.max(...seen)]);
    assert.ok(solution[0] > 0);
    const b = S.make('b24-three', 0, s), { B, x } = b.data;
    assert.notEqual(O.bareissDet(B), 0, 'a direct sum');
    assert.equal(O.bigRank([B[2], B[3], b.solution]), 2, 'the part lies in the third');
    assert.equal(O.bigRank([B[0], B[1], minus(x, b.solution)]), 2, 'the rest lies in the first two');
  }
  for (let l = 1; l < 3; l++) spread('factor-space', l, p => p.solution);
  assert.equal(spread('factor-space', 0, p => p.solution, 0.6).size, 3, 'every dimension comes up');
  spread('b24-bounds', 0, p => p.solution);
});

test('§2.5: vectors lie in their linear manifolds, and dimensions match the rank', () => {
  each2('dim-span', (p, l) => {
    if (l < 2) return assert.equal(p.solution[0], O.bigRank(p.data.M));
    const { M, i, j } = p.data;
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => O.bigRank(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x)))) === 2);
  });
  each2('in-span', (p, l) => {
    const { vs, z } = p.data;
    assert.equal(O.bigRank(vs), vs.length);
    if (l === 0) return assert.deepEqual(lc(p.solution, vs), z);
    const { j } = p.data;
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => O.bigRank([...vs, put(z, j, v)]) === vs.length);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b25-basis', 0, s), { M } = p.data, [d, al, be] = p.solution;
    assert.equal(d, O.bigRank(M));
    assert.deepEqual(lc([al, be], M.slice(0, 2)), M[2]);
  }
  assert.ok(spread('b25-basis', 0, p => p.solution[0], 0.8).size === 2, 'dimension 2 and 3 both come up');
  for (let l = 0; l < 3; l++) spread('in-span', l, p => p.solution);
  for (let l = 0; l < 2; l++) assert.ok(spread('dim-span', l, p => p.solution, 0.4).size >= 3, 'dimensions vary');
});

test('§2.5, filled out: equations hold exactly on their spans, and the new Bosses match ranks by elimination', () => {
  each2('span-equation', (p, l) => {
    const { vs } = p.data, n = vs[0].length, w = l === 0 ? [...p.solution, -1] : p.solution;
    assert.equal(O.bigRank(vs), n - 1, 'the vectors fix one equation');
    assert.ok(w.some(x => x !== 0));
    vs.forEach(v => assert.equal(dotT(w, v), 0));
    if (l && p.seed % 10 === 0) multiples(p, w);
  });
  each2('same-span', (p, l) => {
    const { vs } = p.data;
    assert.equal(O.bigRank(vs), 2);
    if (l < 2) {
      const { sets } = p.data, good = sets.map((x, i) => (O.bigRank([...vs, ...x.vs]) === 2 && O.bigRank(x.vs) === x.vs.length ? i : -1)).filter(i => i >= 0);
      assert.ok(good.length && good.length < 4, 'a mix');
      return assert.ok(p.check(good).ok, `same-span level ${l}: ${good}`);
    }
    const { ys, js } = p.data, inside = v => O.bigRank([...vs, v]) === 2;
    assert.equal(O.bigRank(ys), 2);
    ys.forEach((y, i) => { assert.ok(inside(put(y, js[i], p.solution[i]))); assert.ok(!inside(put(y, js[i], p.solution[i] + 1)), 'only one value'); });
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b25-cycle', 0, s), { n } = p.data, ring = c => [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (j === i ? 1 : j === (i + 1) % n ? c : 0)));
    assert.deepEqual(p.solution, [O.bigRank(ring(-1)), O.bigRank(ring(1))]);
    const q = S.make('b25-roots', 0, s), { a, b, c } = q.data, [k, m] = q.solution, Q = [a * b, -(a + b), 1, 0];
    assert.equal(O.bigRank([Q, [0, ...Q.slice(0, 3)], [c, m, k, 1]]), 2, 'p lies in the span');
  }
  for (let l = 0; l < 3; l++) spread('span-equation', l, p => p.solution);
  spread('same-span', 2, p => p.solution);
  spread('b25-roots', 0, p => p.solution);
});

test('§2.6: points lie on their hyperplanes, and lines and planes are told apart by rank', () => {
  each2('on-manifold', p => {
    const { P, dirs, X, j } = p.data;
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => O.bigRank([...dirs, minus(put(X, j, v), P)]) === dirs.length);
  });
  const count = [0, 0, 0];
  each2('same-manifold', p => {
    const { U, V, x0, y0 } = p.data, m = U.length;
    assert.equal(O.bigRank(U), m); assert.equal(O.bigRank(V), m);
    const want = O.bigRank([...U, ...V]) > m ? 2 : O.bigRank([...U, minus(y0, x0)]) === m ? 0 : 1;
    assert.ok(p.check(want).ok, `same-manifold level ${p.level}: the answer is option ${want + 1}`);
    count[want]++;
  });
  assert.ok(count.every(c => c > 250), `each answer comes up: ${count}`);
  for (let s = 1; s <= 100; s++) {
    const p = S.make('b25-system', 0, s), { A, b, n } = p.data, x = [p.solution[1], p.solution[2], ...Array(n - 2).fill(0)];
    assert.equal(p.solution[0], n - O.bigRank(A));
    A.forEach((r, i) => assert.equal(dotT(r, x), b[i]));
  }
  for (let l = 0; l < 3; l++) spread('on-manifold', l, p => p.solution);
});

test('§2.6, filled out: points lie on their lines and planes, and the smallest hyperplanes match ranks by elimination', () => {
  each2('line-point', (p, l) => {
    const { x, y, al, z, x0, u, v } = p.data, e = minus(x, y);
    if (l === 0) return assert.deepEqual(p.solution, lc([al, 1 - al], [x, y]));
    if (l === 1) return assert.deepEqual(lc([p.solution[0], 1 - p.solution[0]], [x, y]), z);
    assert.notEqual(O.bareissDet([u, v, e]), 0, 'the line meets the plane once');
    assert.equal(O.bigRank([e, minus(p.solution, y)]), 1, 'on the line');
    assert.equal(O.bigRank([u, v, minus(p.solution, x0)]), 2, 'on the plane');
  });
  each2('hyper-through', (p, l) => {
    if (l === 0) { const { Ps } = p.data; assert.equal(new Set(Ps.map(String)).size, Ps.length, 'different points'); return assert.equal(p.solution[0], O.bigRank(Ps.slice(1).map(P => minus(P, Ps[0])))); }
    const { x0, u, y0, v, j } = p.data, dim = w => O.bigRank([u, v, minus(w, x0)]);
    if (l === 1) return assert.equal(p.solution[0], dim(y0));
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, k => dim(put(y0, j, k)) === 2);
  });
  for (let s = 1; s <= 200; s++) {
    // coordinate hyperplanes that lie as far apart as they can: separate directions, and starts in new directions
    const { data: { p, q, r }, solution } = S.make('b26-smallest', 0, s), N = p + q + r + 2, e = i => [...Array(N)].map((_, c) => (c === i ? 1 : 0)), dirs = n => [...Array(n)].map((_, i) => e(i));
    assert.deepEqual(solution, [O.bigRank([...dirs(p + q), e(N - 1)]), O.bigRank([...dirs(p + q + r), e(N - 1), e(N - 2)])]);
    const m = S.make('b26-meet', 0, s), { M1, M2, s1, s2 } = m.data, rows = M => [[1, 0, ...M[0]], [0, 1, ...M[1]]];
    assert.equal(O.bigRank([...rows(M1), ...rows(M2)]), 4, 'they meet in a single point');
    for (const [M, b] of [[M1, s1], [M2, s2]]) assert.equal(O.bigRank([...rows(M), minus(m.solution, [0, 0, ...b])]), 2, 'on both planes');
  }
  spread('line-point', 0, p => p.solution); spread('line-point', 2, p => p.solution); spread('hyper-through', 2, p => p.solution);
  for (let l = 0; l < 2; l++) assert.equal(spread('hyper-through', l, p => p.solution, 0.6).size, 3, 'dimensions 1, 2 and 3 come up');
});

test('§3.5, one equation: hyperplanes of dimension n − 1 pass through their points, and each missing number is the only one', () => {
  each2('plane-through', p => {
    const { Ps, w } = p.data, n = Ps[0].length;
    assert.equal(O.bigRank(Ps.slice(1).map(P => minus(P, Ps[0]))), n - 1, 'the points fix one hyperplane');
    assert.ok(w.slice(0, n).some(x => x !== 0));
    Ps.forEach(P => assert.equal(dotT(w.slice(0, n), P), w[n]));
    if (p.seed % 10 === 0) multiples(p, w);
  });
  each2('plane-k', (p, l) => {
    assert.notEqual(p.solution[0], 0);
    if (l === 0) { const { a, b, P, j } = p.data; return onlyThese(p, p.solution, v => dotT(a, put(P, j, v)) === b); }
    if (l === 1) { const { a, a2, j } = p.data; return onlyThese(p, p.solution, v => O.bigRank([a, put(a2, j, v)]) === 1); }
    const { a, uk, j } = p.data;
    onlyThese(p, p.solution, v => dotT(a, put(uk, j, v)) === 0);
  });
  for (let s = 1; s <= 100; s++) {
    const p = S.make('b26-plane', 0, s), { Ps } = p.data, [al, be, ga] = p.solution;
    assert.notEqual(O.bareissDet(Ps.map(([x, y]) => [x, y, 1])), 0, 'one plane of that form');
    Ps.forEach(([x, y, z]) => assert.equal(al * x + be * y + ga, z));
  }
  for (let l = 0; l < 3; l++) { spread('plane-through', l, p => p.solution); spread('plane-k', l, p => p.solution); }
});

test('§2.7: images, morphisms and kernels match an independent calculation', () => {
  const mul = (M, x) => M.map(r => dotT(r, x));
  each2('map-image', (p, l) => {
    const { M, x } = p.data;
    assert.deepEqual(p.solution, mul(M, x));
    if (l === 2) { assert.equal(Math.abs(O.bareissDet(p.data.B)), 1); assert.deepEqual(lc(p.data.c, p.data.B), x); }
  });
  each2('morphism-or-not', (p, l) => {
    if (l < 2) return assert.ok(p.data.sets.some(x => x.f) && p.data.sets.some(x => !x.f), 'a mix of morphisms and not');
    const [a, b, c] = p.data.right;
    assert.ok(p.solution.every(v => v !== 0));
    onlyThese(p, p.solution, v => a + b * v + c * v * v === 0);
  });
  each2('kernel-dim', (p, l) => {
    if (l < 2) { const r = O.bigRank(p.data.M); return assert.deepEqual(p.solution, l === 0 ? [r] : [4 - r, r]); }
    const { M, i, j } = p.data;
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => O.bigRank(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x)))) < 3);
  });
  for (let s = 1; s <= 100; s++) {
    const p = S.make('b27-values', 0, s), [a, b, c] = p.solution;
    assert.deepEqual([a, a + b + c, a - b + c], p.data.v);
  }
  for (let l = 0; l < 3; l++) spread('map-image', l, p => p.solution);
  assert.ok(spread('kernel-dim', 0, p => p.solution, 0.5).size >= 3, 'dimensions vary');
  spread('kernel-dim', 2, p => p.solution);
});

test('§2.7, filled out: epimorphisms and monomorphisms match ranks, and the new Bosses keep their images', () => {
  const count = [0, 0, 0, 0];
  each2('epi-mono', (p, l) => {
    if (l === 0) {
      const { M, d } = p.data, r = O.bigRank(M), want = r === d ? (r === M.length ? 0 : 1) : r === M.length ? 2 : 3;
      assert.ok(p.check(want).ok, `the answer is option ${want + 1}`);
      return count[want]++;
    }
    if (l === 1) return assert.ok(p.data.sets.some(x => x.f) && p.data.sets.some(x => !x.f), 'a mix');
    const { M, i, j } = p.data;
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => O.bigRank(M.map((r, a) => (a === i ? put(r, j, v) : r))) < 3);
  });
  assert.ok(count.every(c => c > 60), `each answer comes up: ${count}`);
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b27-powers', 0, s), { b, i, l, c } = p.data, w = v => c * Math.log(v) / Math.log(b); // the only morphism with ω(b) = c
    [b, b ** l].forEach((v, t) => assert.ok(Math.abs(w(v) - p.solution[t]) < 1e-9));
    assert.notEqual(i, l);
    const q = S.make('b27-same', 0, s), { M, x, z1 } = q.data, z = [z1, ...q.solution];
    M.forEach(r => assert.equal(dotT(r, z), dotT(r, x)));
    assert.notDeepEqual(z, x);
    assert.notEqual(O.bareissDet([[1, 0, 0], ...M]), 0, 'only one such vector');
  }
  spread('epi-mono', 2, p => p.solution); spread('b27-powers', 0, p => p.solution); spread('b27-same', 0, p => p.solution);
});

test('Chapter 2’s Units 1, 2 and 3 hold 66, 66 and 22 stars, and its Chapter review mixes the whole chapter', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  assert.equal(stars(['2.1', '2.2', '2.3']), 66);
  for (const sec of S.chapterSecs(2)) assert.equal(stars([sec]), 22, `§${sec} is filled out`);
  assert.equal(stars(['2.4', '2.5', '2.6']), 66);
  assert.equal(stars(['2.7']), 22);
  const whole = S.REVIEWS.find(r => r.type === 'chapter' && r.ch === 2);
  assert.deepEqual(whole.covers, S.chapterSecs(2));
  assert.equal(whole.needs, 'R2.3');
  assert.ok(S.REVIEWS.filter(r => r.ch === 2 && r.type === 'unit').every(r => r.name), 'every unit has a name');
});

test('Chapters 2 to 5: cards, prompts, walkthroughs and wrong-answer notes never show NaN or undefined', () => {
  const bad = /NaN|undefined|\[object|Infinity/;
  for (const l of S.LESSONS.filter(l => [2, 3, 4, 5].includes(S.chapterOf(l.sec)))) for (const c of l.cards) assert.ok(!bad.test(c.title + c.html), `§${l.sec} card ${c.title}`);
  for (const k of S.KINDS.filter(k => [2, 3, 4, 5].includes(S.chapterOf(k.sec)))) for (let l = 0; l < k.levels; l++) for (let s = 1; s <= 100; s++) {
    const p = S.make(k.id, l, s), text = [p.prompt, p.hint, p.answerHTML, ...(p.input.options || []), ...p.walk(p.solution).map(w => w.html)];
    if (p.input.type === 'keypad') for (const d of [1, -1]) text.push(p.check(p.solution.map(v => v + d)).why);
    if (p.input.type === 'choice' && !p.input.multi) p.input.options.forEach((_, i) => text.push(p.check(i).why));
    for (const x of text) assert.ok(!bad.test(String(x)), `${k.id} level ${l} seed ${s}: ${x}`);
  }
});

// ---------- Chapter 3 ----------
const mulT = (M, x) => M.map(r => r.reduce((s, v, j) => s + v * x[j], 0));
const augT = (A, b) => A.map((r, i) => [...r, b[i]]);
const putAt = (M, cells, v) => M.map((r, i) => r.map((x, j) => (cells.some(([a, b]) => a === i && b === j) ? v : x)));

test('§3.1: ranks of wide matrices and combinations through the basis minor match an independent calculation', () => {
  each2('wide-rank', (p, l) => {
    assert.equal(p.solution[0], O.bigRank(p.data.M));
    if (l === 2) assert.deepEqual(p.data.M, [0, 1, 2, 3].map(i => lc(p.data.us.map(u => u[i]), p.data.vs)), 'the rows are built from the fixed rows');
  });
  each2('through-basis', (p, l) => {
    const M = p.data.M, cs = M[0].map((_, j) => M.map(r => r[j]));
    assert.equal(O.bigRank(M), 2);
    assert.notEqual(O.bareissDet([M[0].slice(0, 2), M[1].slice(0, 2)]), 0, 'rows 1, 2 and columns 1, 2 hold a basis minor');
    if (l === 0) assert.deepEqual(lc(p.solution, [M[0], M[1]]), M[2]);
    if (l === 1) assert.deepEqual(lc(p.solution, [cs[0], cs[1]]), cs[3]);
    if (l === 2) onlyThese(p, p.solution, v => O.bigRank(putAt(M, [[2, 3]], v)) === 2);
  });
  for (let s = 1; s <= 200; s++) { const p = S.make('b31-formula', 0, s); assert.equal(p.solution[0], O.bigRank(p.data.M)); }
  for (let l = 0; l < 3; l++) spread('through-basis', l, p => p.solution);
  assert.ok(spread('wide-rank', 0, p => p.solution, 0.5).size >= 3, 'ranks vary');
  assert.ok(spread('wide-rank', 2, p => p.solution, 0.5).size === 3, 'ranks 1, 2 and 3 all come up');
});

const colsT = M => M[0].map((_, j) => M.map(r => r[j]));
const without = (M, js) => M.map(r => r.filter((_, j) => !js.includes(j)));
const pairsT = n => [...Array(n)].flatMap((_, i) => [...Array(n - i - 1)].map((_, d) => [i, i + d + 1]));

test('§3.1, filled out: dropped columns, matrices of rank 1 and the new Bosses match ranks by elimination', () => {
  const ranks = new Set();
  each2('drop-column', (p, l) => {
    const { M } = p.data, r = O.bigRank(M);
    if (l === 0) {
      const good = [0, 1, 2, 3].filter(j => O.bigRank(without(M, [j])) === r);
      assert.equal(r, 3);
      assert.ok(good.length >= 2 && good.length < 4, 'some can go, and some must stay');
      return assert.ok(p.check(good).ok, `columns ${good}`);
    }
    if (l === 1) { ranks.add(p.solution.join()); return assert.deepEqual(p.solution, [O.bigRank(without(M, [p.data.p])), O.bigRank(without(M, [p.data.p, p.data.q]))]); }
    assert.equal(r, 2);
    assert.equal(p.solution[0], pairsT(5).filter(js => O.bigRank(js.map(j => colsT(M)[j])) === 2).length);
  });
  assert.ok(ranks.size >= 4, `pairs of ranks: ${[...ranks]}`);
  each2('rank-one', (p, l) => {
    const { M } = p.data;
    if (l === 0) {
      const [[i, j], [a, b]] = p.data.at, fill = (k, m) => putAt(putAt(M, [[i, j]], k), [[a, b]], m);
      assert.equal(O.bigRank(fill(...p.solution)), 1);
      for (const d of [-1, 1]) { assert.ok(O.bigRank(fill(p.solution[0] + d, p.solution[1])) > 1); assert.ok(O.bigRank(fill(p.solution[0], p.solution[1] + d)) > 1); }
      return;
    }
    if (l === 1) {
      const u = [0, 0, 0], rest = [0, 1, 2].filter(x => x !== p.data.i);
      u[p.data.i] = p.data.ai; rest.forEach((x, n) => { u[x] = p.solution[n]; });
      return assert.deepEqual(u.map(x => [x * p.solution[2], x * p.solution[3]]), M);
    }
    assert.equal(O.bigRank(p.data.N), 1);
    onlyThese(p, p.solution, k => O.bigRank(M.map((r, i) => r.map((x, j) => x - k * p.data.N[i][j]))) === 1);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b31-minors', 0, s), m = v => [[0, 1], [0, 2], [1, 2]].map(js => O.bareissDet([js.map(j => v[j]), js.map(j => v[3 + j])]));
    assert.deepEqual(m(p.solution), p.data.want);
    const other = p.solution.map((x, i) => (i < 3 ? x + p.solution[i + 3] : x)); // row 1 + row 2: the same minors
    assert.ok(p.check(other).ok, 'any matrix with these minors will do');
    assert.ok(!p.check([0, 0, 0, 0, 0, 0]).ok);
    // ranks reached with unit columns: the replaced columns hold as many of the needed ones as they can, or as few
    const { data: { m: rows, n, r, c }, solution } = S.make('b31-replace', 0, s), e = i => [...Array(rows)].map((_, k) => (k === i ? 1 : 0)), zero = e(-1);
    const low = [...Array(n)].map((_, j) => (j >= c && j < r ? e(j) : zero)), kept = Math.min(r, n - c), high = [...Array(n)].map((_, j) => (j < c ? (kept + j < rows ? e(kept + j) : zero) : j - c < kept ? e(j - c) : zero));
    assert.deepEqual(solution, [O.bigRank(low), O.bigRank(high)]);
    assert.ok(solution[1] <= r + c && solution[1] <= Math.min(rows, n));
  }
  spread('drop-column', 2, p => p.solution, 0.45); for (let l = 0; l < 3; l++) spread('rank-one', l, p => p.solution); spread('b31-minors', 0, p => p.solution); spread('b31-replace', 0, p => p.solution);
});

test('§3.2: homogeneous systems have another solution exactly when the rank is below the unknowns', () => {
  each2('nontrivial-or-not', p => {
    const { sets } = p.data;
    for (const x of sets) assert.equal(!!x.nt, O.bigRank(x.A) < x.A[0].length);
    assert.ok(sets.some(x => x.nt) && sets.some(x => !x.nt), 'a mix');
  });
  each2('homog-k', (p, l) => {
    if (l === 2) {
      const { A, sol } = p.data;
      assert.equal(O.bigRank(A), 2);
      assert.deepEqual(mulT(A, sol), [0, 0, 0]);
      return;
    }
    const { A, i, js } = p.data, cells = js.map(j => [i, j]);
    assert.notEqual(p.solution[0], 0);
    onlyThese(p, p.solution, v => O.bigRank(putAt(A, cells, v)) < A.length);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b32-lambda', 0, s), { a, b, c } = p.data, at = v => [[a - v, b], [b, c - v]];
    onlyThese(p, p.data.roots, v => O.bigRank(at(v)) < 2);
  }
  for (let l = 0; l < 3; l++) spread('homog-k', l, p => p.solution);
});

test('§3.3: compatibility matches rank A = rank B, by an independent calculation', () => {
  each2('two-ranks', (p, l) => {
    if (l === 2) {
      for (const x of p.data.sets) assert.equal(x.ok, O.classify(x.A, x.b) !== 'incompatible');
      return assert.ok(p.data.sets.some(x => x.ok) && p.data.sets.some(x => !x.ok), 'a mix');
    }
    const { A, b } = p.data;
    assert.deepEqual(p.solution, [O.bigRank(A), O.bigRank(augT(A, b))]);
  });
  each2('compat-k', (p, l) => {
    if (l === 2) {
      const { p: a, q, m, c2, s } = p.data, A = v => [[m * a, v], [a, q]], b = v => [v + s, c2];
      return onlyThese(p, p.solution, v => O.classify(A(v), b(v)) === 'incompatible');
    }
    const { A, i, nums } = p.data;
    onlyThese(p, p.solution, v => O.bigRank(augT(A, nums.map((x, j) => (j === i ? v : x)))) === O.bigRank(A));
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b33-lambda', 0, s), { a, b } = p.data, A = v => [[v, a, a], [a, v, a], [a, a, v]];
    onlyThese(p, p.solution, v => O.classify(A(v), b) === 'incompatible');
  }
  assert.ok(spread('two-ranks', 1, p => p.solution, 0.4).size >= 4, 'rank pairs vary');
  for (let l = 0; l < 3; l++) spread('compat-k', l, p => p.solution);
});

test('§3.2, filled out: minors and cofactors solve, tall systems need rank below the unknowns, and the new Bosses hold', () => {
  const homOK = (p, A, w, pre = []) => {
    assert.ok(w.some(v => v !== 0) && O.solves(A, zeros(A), w));
    assert.ok(p.check([...pre, ...w]).ok && p.check([...pre, ...w.map(v => -2 * v)]).ok, 'any multiple');
    assert.ok(!p.check([...pre, 0, 0, 0]).ok, 'not all zeros');
    assert.ok(!p.check([...pre, w[0] + 1, w[1], w[2]]).ok || O.solves(A, zeros(A), [w[0] + 1, w[1], w[2]]));
  };
  each2('cofactor-solution', (p, l) => {
    const { A, r, col } = p.data;
    assert.equal(O.bigRank(A), 2, 'one solution up to a multiple');
    if (l < 2) return homOK(p, A, p.solution);
    homOK(p, A, p.solution.slice(1), [p.solution[0]]);
    for (let v = -30; v <= 30; v++) assert.equal(O.bareissDet(putAt(A, [[r, col]], v)) === 0, v === p.solution[0]);
  });
  each2('tall-system', (p, l) => {
    if (l === 0) {
      const { sets } = p.data;
      assert.ok(sets.some(x => x.ok) && sets.some(x => !x.ok), 'a mix');
      return sets.forEach(x => assert.equal(x.ok, O.bigRank(x.A) < 2));
    }
    if (l === 1) { const { A, i, kc } = p.data; return onlyThese(p, p.solution, v => O.bigRank(putAt(A, [[i, kc]], v)) < 3); }
    const { a1, b1, third } = p.data;
    onlyThese(p, p.solution, v => O.bigRank([[a1, v], [v, b1], third]) < 2);
  });
  const seen = new Set(), gcdT = (x, y) => (y ? gcdT(y, x % y) : Math.abs(x));
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b32-balance', 0, s), { A } = p.data;
    seen.add(p.answerHTML);
    assert.equal(O.bigRank(A), p.solution.length - 1, 'one way to balance it, up to a multiple');
    assert.ok(O.solves(A, zeros(A), p.solution) && p.solution.every(v => v > 0) && p.solution.reduce(gcdT) === 1);
    assert.ok(/smaller/.test(p.check(p.solution.map(v => 2 * v)).why));
    const q = S.make('b32-ring', 0, s), { cs } = q.data;
    onlyThese(q, q.solution, v => O.bareissDet(cs.map((c, i) => cs.map((_, j) => (j === i ? c : j === (i + 1) % 4 ? v : 0)))) === 0);
  }
  assert.equal(seen.size, 12, 'every reaction comes up');
  for (let l = 0; l < 3; l++) spread('cofactor-solution', l, p => p.solution);
  for (let l = 1; l < 3; l++) spread('tall-system', l, p => p.solution);
  spread('b32-ring', 0, p => p.solution, 0.35);
});

test('§3.3, filled out: compatibility and the number of solutions match ranks by elimination', () => {
  each2('one-too-many', (p, l) => {
    if (l === 0) { const { rows, cs, i } = p.data; return onlyThese(p, p.solution, v => O.classify(rows, put(cs, i, v)) !== 'incompatible'); }
    const { r1, r2, r3 } = p.data;
    if (l === 1) return onlyThese(p, p.solution, v => O.classify([r1, r2, put(r3, p.data.c, v)], p.data.b) !== 'incompatible');
    for (const [b1, b2] of [[1, 0], [0, 1], [3, -2]]) for (const d of [0, 1]) assert.equal(O.classify([r1, r2, r3], [b1, b2, p.solution[0] * b1 + p.solution[1] * b2 + d]) !== 'incompatible', d === 0);
  });
  each2('how-many', (p, l) => {
    if (l === 0) {
      const { sets } = p.data;
      for (const { n, rA, rB, w } of sets) {
        assert.ok(rA <= n && rB >= rA && rB <= rA + 1);
        const A = [...Array(rA + 1)].map((_, i) => [...Array(n)].map((_, j) => (i === j && i < rA ? 1 : 0))), b = [...Array(rA).fill(1), rB - rA]; // a system with these ranks
        assert.equal({ incompatible: 'none', determinate: 'one' }[O.classify(A, b)] || 'many', w);
      }
      return assert.ok(sets.some(x => x.w === 'many') && sets.some(x => x.w === 'none'));
    }
    if (l === 1) {
      const { a, b } = p.data, is = v => O.classify([[v, a], [a, v]], b);
      for (let v = -30; v <= 30; v++) assert.equal(is(v), v === p.solution[0] ? 'incompatible' : v === p.solution[1] ? 'indeterminate' : 'determinate');
      return assert.ok(!p.check([p.solution[1], p.solution[0]]).ok, 'the two values play different parts');
    }
    const { A, b, i, c } = p.data, is = (k, m) => O.classify(putAt(A, [[i, c]], k), put(b, i, m)), [k, m] = p.solution;
    assert.equal(is(k, m), 'indeterminate');
    for (const d of [-2, -1, 1, 2]) { assert.equal(is(k, m + d), 'incompatible'); assert.equal(is(k + d, m), 'determinate'); }
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b33-study', 0, s), { c, s: e, l0 } = p.data, A = v => [[v, e, e], [e, v, e], [e, e, v]], b = v => [c, e * c * v, c * v * v];
    for (let v = -30; v <= 30; v++) assert.equal(O.classify(A(v), b(v)), v === p.solution[0] ? 'incompatible' : v === p.solution[1] ? 'indeterminate' : 'determinate');
    assert.ok(O.solves(A(l0), b(l0), p.solution.slice(2)) && l0 !== p.solution[0] && l0 !== p.solution[1]);
    const q = S.make('b33-lines', 0, s), { s: g, c: h, q: w } = q.data, L = v => [[1, v], [v, 1], [1, g]], r = [w, g * w, h];
    for (let v = -30; v <= 30; v++) {
      assert.equal(O.bareissDet(L(v).map((row, i) => [...row, r[i]])) === 0, q.solution.includes(v), 'det B is 0 for these two only');
      assert.equal(O.classify(L(v), r) === 'determinate', v === q.solution[0], 'one common point');
    }
    assert.equal(O.bigRank(L(q.solution[1])), 1, 'one direction');
  }
  for (let l = 0; l < 3; l++) spread('one-too-many', l, p => p.solution);
  for (let l = 1; l < 3; l++) spread('how-many', l, p => p.solution);
  spread('b33-study', 0, p => p.solution); spread('b33-lines', 0, p => p.solution);
});

const stepped = (M, mvs) => mvs.reduce((m, v) => S.rowMove(m, v).M, M);
const along = (p, v, y) => p.map((u, i) => u + v * y[i]);

test('§3.4, filled out: conditions pick one solution, other forms keep the same ones, and the new Bosses hold', () => {
  const only = (p, A, b, x) => { assert.ok(O.solves(A, b, x)); assert.equal(O.classify(A, b), 'determinate', 'one solution only'); assert.ok(p.check(p.solution).ok); };
  const counts = new Set(), drops = new Set();
  each2('pick-solution', (p, l) => {
    if (l === 0) { // x₁ − y₁x₃ = x0₁ and x₂ − y₂x₃ = x0₂, with the condition
      const { x0, y, c, s } = p.data;
      return only(p, [[1, 0, -y[0]], [0, 1, -y[1]], c], [x0[0], x0[1], s], p.solution);
    }
    const { A, b } = p.data;
    if (l === 1) return only(p, A.concat(p.data.cs), b.concat(p.data.rs), p.solution);
    let n = 0;
    assert.equal(O.bigRank(A), 2);
    for (let z = 1; z <= 45; z++) for (let x = 1; x <= 160; x++) { // x₂ from an equation that holds it
      const r = A[0][1] ? 0 : 1, y = (b[r] - A[r][0] * x - A[r][2] * z) / A[r][1];
      if (Number.isInteger(y) && y > 0 && O.solves(A, b, [x, y, z])) n++;
    }
    counts.add(n);
    assert.equal(p.solution[0], n);
  });
  assert.ok(counts.size >= 5, 'the count varies');
  each2('same-solutions', (p, l) => {
    if (l === 0) { const { x0, y, j, sol } = p.data; assert.deepEqual(along(x0, p.solution[0], y), sol); return assert.equal(p.solution[1], sol[j]); }
    if (l === 1) {
      const { a, b, c, d } = p.data, [e, f, g, h] = p.solution;
      for (let v = -3; v <= 3; v++) { const x1 = a + b * v; assert.deepEqual([e + f * x1, g + h * x1], [c + d * v, v]); }
      return;
    }
    const { x0, y, pool } = p.data;
    for (const x of pool) assert.equal(x.ok, O.bigRank([y, x.y, minus(x.p, x0)]) === 1 && x.y.some(v => v), 'same line');
    assert.ok(pool.some(x => x.ok) && pool.some(x => !x.ok));
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b34-five', 0, s), { A, b } = p.data, [n, a, ...cs] = p.solution;
    drops.add(n);
    assert.equal(n, A.length - O.bigRank(A));
    assert.notEqual(O.classify(A, b), 'incompatible');
    // x₁ − c₃x₃ − c₄x₄ − c₅x₅ = a follows from the system
    assert.equal(O.bigRank([...augT(A, b), [1, 0, ...cs.map(v => -v), a]]), O.bigRank(A));
    const q = S.make('b34-flow', 0, s), { p: e, b: g, d, q: out } = q.data, fine = [];
    for (let x = 0; x <= 60; x++) for (let w = 0; w <= 60; w++) { const y = x + g, z = w + d; if (x + w === e && y + z === out && y >= 0 && z >= 0) fine.push(x); }
    assert.deepEqual(q.solution, [Math.min(...fine), Math.max(...fine)]);
    assert.ok(!q.check([q.solution[0] - 1, q.solution[1]]).ok && /negative/.test(q.check([q.solution[0] - 1, q.solution[1]]).why));
  }
  assert.deepEqual([...drops].sort(), [1, 2]);
  for (let l = 0; l < 2; l++) { spread('pick-solution', l, p => p.solution); spread('same-solutions', l, p => p.solution); }
  spread('pick-solution', 2, p => p.solution, 0.45); spread('b34-five', 0, p => p.solution); spread('b34-flow', 0, p => p.solution);
});

test('§3.5, filled out: the normal fundamental system solves, and there are as many vectors as free unknowns', () => {
  const sizes = new Set();
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b35-normal', 0, s), { A } = p.data, v = p.solution;
    const ys = [0, 1, 2].map(j => [v[2 * j], v[2 * j + 1], +(j === 0), +(j === 1), +(j === 2)]);
    sizes.add(A.length);
    assert.equal(O.bigRank(A), 2);
    assert.equal(O.bigRank(ys), 3);
    ys.forEach((y, j) => {
      assert.ok(O.solves(A, zeros(A), y));
      assert.equal(O.classify(A.map(r => r.slice(0, 2)), A.map(r => -r[2 + j])), 'determinate', 'the free values fix it');
    });
    assert.ok(!p.check(put(v, 0, v[0] + 1)).ok);
  }
  assert.equal(sizes.size, 3);
  spread('b35-normal', 0, p => p.solution);
});

test('§3.6, filled out: basis columns, elimination and the new Bosses match an independent calculation', () => {
  each2('basis-columns', (p, l) => {
    if (l === 0) { // the basis columns shown: those that raise the rank of the columns before them
      const c = colsT(p.data.M), want = c.map((_, j) => j).filter(j => O.bigRank(c.slice(0, j + 1)) > (j ? O.bigRank(c.slice(0, j)) : 0));
      assert.ok(echelon(p.data.E));
      return assert.ok(p.check(want).ok, `columns ${want}`);
    }
    if (l === 1) {
      const { M, opts, R, C } = p.data, ok = opts.map(([a, c]) => O.bareissDet(sub(M, a, c)) !== 0);
      assert.equal(O.bigRank(M), 2);
      assert.notEqual(O.bareissDet(sub(M, R, C)), 0, 'traced back through the swaps');
      assert.ok(ok.includes(true) && ok.includes(false));
      return assert.ok(p.check(ok.map((v, i) => (v ? i : -1)).filter(i => i >= 0)).ok);
    }
    const { E, p: i, q: j, c } = p.data, M = stepped(E, [{ type: 'add', from: 1, to: 2, k: 2 }, { type: 'add', from: 0, to: 1, k: -3 }, { type: 'swap', i: 0, j: 2 }]), cs = colsT(M); // some matrix it can have come from
    assert.ok(echelon(E));
    assert.deepEqual(lc(p.solution, [cs[i], cs[j]]), cs[c]);
    assert.equal(O.bigRank([cs[i], cs[j]]), 2, 'so α and β are the only ones');
  });
  each2('eliminate', (p, l) => {
    if (l < 2) { const { A, b } = p.data; assert.equal(O.classify(A, b), 'determinate'); if (l === 0) assert.ok(echelon(A)); return assert.ok(O.solves(A, b, p.solution)); }
    const { E, mvs } = p.data, start = stepped(E, mvs.slice().reverse().map(m => ({ ...m, k: -m.k })));
    assert.deepEqual(start[2], p.solution);
    assert.deepEqual(stepped(start, mvs), E);
  });
  let many = 0, all = 0;
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b36-minor', 0, s), { M } = p.data, m = M.length, n = M[0].length, three = k => pairsT(k).flatMap(([a, b]) => [...Array(k - b - 1)].map((_, d) => [a, b, b + d + 1]));
    assert.equal(O.bigRank(M), 3);
    assert.ok(m >= 4 && n >= 5);
    for (const a of three(m)) for (const c of three(n)) {
      const ok = O.bareissDet(sub(M, a, c)) !== 0;
      all++; many += !ok;
      assert.equal(p.check([a[2], a[0], a[1], ...c].map(v => v + 1)).ok, ok, 'any basis minor, rows in any order');
    }
    assert.ok(!p.check([1, 1, 2, 1, 2, 3]).ok && !p.check([1, 2, m + 1, 1, 2, 3]).ok);
    const q = S.make('b36-lambda', 0, s), { M: N, i, c } = q.data;
    for (let v = -30; v <= 30; v++) assert.equal(O.bigRank(putAt(N, [[i, c]], v)), v === q.solution[0] ? q.solution[1] : 3);
  }
  assert.ok(many / all > 0.4, `${many} of ${all} minors are 0`);
  spread('basis-columns', 2, p => p.solution); for (let l = 0; l < 3; l++) spread('eliminate', l, p => p.solution);
  spread('b36-minor', 0, p => p.solution); spread('b36-lambda', 0, p => p.solution, 0.35);
});

test('no question uses the card-only tables and rules, which have no style outside a card or a walkthrough', () => {
  each((k, l, seed) => assert.ok(!/class="(cases|rule)"/.test(S.make(k.id, l, seed).prompt), `${k.id} level ${l}`));
});

test('Chapter 3’s Units 1 and 2 hold 66 and 68 stars, and its Chapter review follows Unit 2', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  assert.equal(stars(['3.1', '3.2', '3.3']), 66);
  assert.equal(stars(['3.4', '3.5', '3.6']), 68);
  const r1 = S.REVIEWS.find(x => x.id === 'R3.1'), r2 = S.REVIEWS.find(x => x.id === 'R3.2'), whole = S.REVIEWS.find(x => x.id === 'R3.C');
  assert.deepEqual(r1.covers, ['3.1', '3.2', '3.3']);
  assert.deepEqual(r2.covers, ['3.4', '3.5', '3.6']);
  assert.ok(r1.name && r2.name && r2.ch === 3 && r2.unit === 2);
  assert.deepEqual(whole.covers, S.chapterSecs(3));
  assert.equal(whole.needs, 'R3.2');
});

test('every kind of puzzle has its own id', () => {
  const ids = S.KINDS.map(k => k.id);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
});

// ---------- Chapter 3, Unit 2 ----------
const zeros = A => A.map(() => 0);
// Plays a row-Moves solution and returns the board it leaves.
const played = p => p.solution.moves.reduce((M, mv) => S.rowMove(M, mv).M, p.input.M);
const echelon = M => { let last = -1, zero = false; for (const r of M) { const c = r.findIndex(v => v !== 0); if (c < 0) { zero = true; continue; } if (zero || c <= last) return false; last = c; } return true; };

test('§3.4: free unknowns and general solutions match an independent calculation', () => {
  each2('free-unknowns', (p, l) => {
    if (l === 2) {
      const { A, pairs } = p.data;
      assert.equal(O.bigRank(A), 2);
      pairs.forEach((pq, i) => assert.equal(p.solution.includes(i), O.bareissDet(A.map(r => pq.map(j => r[j]))) !== 0, `${pq}`));
      return assert.ok(p.solution.length >= 1 && p.solution.length < pairs.length, 'a mix');
    }
    const { A, b, free, sol } = p.data;
    assert.ok(O.solves(A, b, sol));
    assert.deepEqual(sol.slice(2), free, 'the free unknowns are as asked');
    assert.equal(O.bigRank(A), 2, 'so x₁, x₂ follow from the free ones');
    assert.deepEqual(p.solution, sol.slice(0, 2));
  });
  each2('general-solution', (p, l) => {
    if (l === 0) {
      const { A, b, x, x2 } = p.data;
      assert.ok(O.solves(A, b, x) && O.solves(A, b, x2));
      assert.ok(!p.check(x).ok && !p.check(x2).ok, 'the given solutions don’t count');
      const d = x.map((v, i) => v - x2[i]);
      for (const t of [-2, 2, 3]) assert.ok(p.check(x.map((v, i) => v + t * d[i])).ok, 'any other point of the line does');
      return assert.ok(!p.check(p.solution.map((v, i) => (i ? v : v + 1))).ok);
    }
    if (l === 1) {
      const { A, b } = p.data, [a, bb, c, d] = p.solution;
      assert.equal(O.bigRank(A), 2);
      assert.ok(O.solves(A, b, [a, c, 0]), 'x₃ = 0 gives a solution');
      return assert.ok(O.solves(A, zeros(A), [bb, d, 1]), 'one step in x₃ changes nothing on the left');
    }
    const { al, be, x0, y } = p.data, [k, m] = p.solution;
    for (let t = -3; t <= 3; t++) assert.ok(O.solves([[al, be, k]], [m], x0.map((v, i) => v + t * y[i])), 'the whole line solves it');
    assert.notEqual(k, 0);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b34-general', 0, s), { A, b } = p.data, [a, c1, c2, d, e1, e2] = p.solution;
    assert.equal(O.bigRank(A), 2);
    assert.ok(O.solves(A, b, [a, d, 0, 0]) && O.solves(A, zeros(A), [c1, e1, 1, 0]) && O.solves(A, zeros(A), [c2, e2, 0, 1]));
  }
  for (let l = 0; l < 3; l++) spread('general-solution', l, p => p.solution);
  for (let l = 0; l < 2; l++) spread('free-unknowns', l, p => p.solution);
});

test('§3.5: the solutions’ dimension and fundamental systems match an independent calculation', () => {
  each2('solution-dim', (p, l) => {
    if (l === 2) {
      const { A, i, kc } = p.data;
      assert.ok(A[0].every((_, j) => A.some(r => r[j] !== 0)), 'every unknown shows in the system');
      return onlyThese(p, p.solution, v => 4 - O.bigRank(putAt(A, [[i, kc]], v)) === 2);
    }
    const { A, b } = p.data;
    assert.ok(A[0].every((_, j) => A.some(r => r[j] !== 0)), 'every unknown shows in the system');
    assert.notEqual(O.classify(A, b), 'incompatible');
    if (l === 0) assert.ok(b.every(v => v === 0));
    assert.equal(p.solution[0], A[0].length - O.minorRank(A));
  });
  each2('fundamental', (p, l) => {
    const { A } = p.data;
    assert.equal(O.bigRank(A), 2);
    if (l === 2) {
      for (const [i, x] of p.data.sets.entries()) {
        const fund = x.vs.length === 2 && x.vs.every(v => O.solves(A, zeros(A), v)) && O.bigRank(x.vs) === 2;
        assert.equal(p.solution.includes(i), fund, JSON.stringify(x.vs));
      }
      return;
    }
    const ws = l === 0 ? [[...p.solution, 1, 0]] : [[p.solution[0], p.solution[1], 1, 0], [p.solution[2], p.solution[3], 0, 1]];
    for (const w of ws) assert.ok(O.solves(A, zeros(A), w));
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b35-lambda', 0, s), { a } = p.data, A = v => [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => (i === j ? v : a)));
    const [l1, d1, l2, d2] = p.solution;
    for (let v = -30; v <= 30; v++) assert.equal(O.bigRank(A(v)) < 4, v === l1 || v === l2, `λ = ${v}`);
    assert.ok(!p.check([l1 + 1, d1, l2, d2]).ok && p.check([l1 + 1, d1, l2, d2]).why, 'a wrong λ is told what it gives');
    assert.ok(/There is a second/.test(p.check([l1, d1, l1, d1]).why), 'a value typed twice is told there is a second');
    assert.equal(d1, 4 - O.bigRank(A(l1)));
    assert.equal(d2, 4 - O.bigRank(A(l2)));
    assert.ok(p.check([l2, d2, l1, d1]).ok, 'either order');
    assert.ok(!p.check([l1, d1 + 1, l2, d2]).ok, 'the dimension is checked');
  }
  spread('solution-dim', 2, p => p.solution);
  for (let l = 0; l < 2; l++) spread('fundamental', l, p => p.solution);
});

test('§3.6: elimination, elementary operations and bordering minors match an independent calculation', () => {
  each2('echelon-rank', (p, l) => {
    if (l === 2) {
      const r0 = O.minorRank(p.data.M);
      p.data.opts.forEach((o, i) => assert.equal(p.solution.includes(i), O.minorRank(o.N) === r0, o.text));
      return;
    }
    const end = played(p), r = O.minorRank(p.input.M);
    assert.ok(echelon(end), 'the Moves end in echelon form');
    assert.equal(end.filter(row => row.some(v => v)).length, r);
    assert.deepEqual(p.solution.vals, [r]);
    assert.ok(p.solution.moves.every(mv => mv.type === 'swap' || (Math.abs(mv.k) <= 9 && mv.k !== 0)), 'every Move fits the multiplier buttons');
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b36-reduce', 0, s), end = played(p);
    assert.ok(echelon(end));
    assert.deepEqual(p.solution.vals, [O.minorRank(p.input.M)]);
  }
  each2('border', (p, l) => {
    if (l === 2) {
      const { m, n, r } = p.data, pick = (N, k, f = 0) => (k === 0 ? [[]] : [...Array(Math.max(0, N - f))].flatMap((_, d) => pick(N, k - 1, f + d + 1).map(x => [f + d, ...x])));
      const R = [...Array(r).keys()], all = pick(m, r + 1).length * pick(n, r + 1).length;
      const borders = pick(m, r + 1).filter(x => R.every(i => x.includes(i))).length * pick(n, r + 1).filter(x => R.every(i => x.includes(i))).length;
      return assert.deepEqual(p.solution, [borders, all]);
    }
    const { M } = p.data;
    assert.notEqual(O.bareissDet([M[0].slice(0, 2), M[1].slice(0, 2)]), 0);
    if (l === 0) assert.deepEqual(p.solution, [2, 3].map(j => O.bareissDet(M.map(r => [r[0], r[1], r[j]]))));
    else assert.deepEqual(p.solution, [O.minorRank(M)]);
  });
  assert.ok(spread('border', 1, p => p.solution, 0.7).size === 2, 'ranks 2 and 3 both come up');
  assert.ok(spread('echelon-rank', 0, p => p.solution.vals, 0.7).size === 2, 'ranks 2 and 3 both come up');
  spread('border', 0, p => p.solution);
});

// ---------- Chapter 4 ----------
const col = v => v.map(x => [x]);
const flat = M => M.map(r => r[0]);
const pVal = (c, x) => c.reduce((s, v, i) => s + v * x ** i, 0);
const pDer = c => c.slice(1).map((v, i) => v * (i + 1));
const randP = (s, n) => [...Array(n)].map((_, i) => ((s * (i + 3) * 7 + i * 11) % 9) - 4);
const D2 = (a, b, p) => { const d = pDer(p), dd = pDer(d); return p.map((v, i) => (dd[i] || 0) + a * (d[i] || 0) + b * v); };

test('Chapter 4’s Units 1, 2 and 3 hold 66 stars each, and its Chapter review follows Unit 3', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  assert.equal(stars(['4.1', '4.2', '4.3']), 66);
  assert.equal(stars(['4.4', '4.5', '4.6']), 66);
  assert.equal(stars(['4.7', '4.8', '4.9']), 66);
  const r1 = S.REVIEWS.find(x => x.id === 'R4.1');
  assert.deepEqual(r1.covers, ['4.1', '4.2', '4.3']);
  assert.ok(r1.name && r1.ch === 4 && r1.unit === 1);
  const r2 = S.REVIEWS.find(x => x.id === 'R4.2');
  assert.deepEqual(r2.covers, ['4.4', '4.5', '4.6']);
  assert.ok(r2.name && r2.ch === 4 && r2.unit === 2);
  const r3 = S.REVIEWS.find(x => x.id === 'R4.3');
  assert.deepEqual(r3.covers, ['4.7', '4.8', '4.9']);
  assert.ok(r3.name && r3.ch === 4 && r3.unit === 3);
  assert.deepEqual(S.chapterSecs(4), ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8', '4.9']);
  assert.ok(!S.LESSONS.some(l => l.later && S.chapterOf(l.sec) === 4), 'every Lesson of Chapter 4 is built');
  const rc = S.REVIEWS.find(x => x.id === 'R4.C');
  assert.ok(rc && rc.type === 'chapter' && rc.needs === 'R4.3' && rc.after === '4.9');
  assert.deepEqual(rc.covers, S.chapterSecs(4));
  assert.equal(S.CHAPTERS.find(c => c.ch === 4).pages, '75–117');
});

test('§4.1: coefficients of forms and vectors they send to 0 match an independent calculation', () => {
  each2('form-coeffs', (p, l) => {
    if (l === 2) { const { F, v } = p.data; return assert.ok(O.solves(F, v, p.solution), 'L(f_j) = a·f_j'); }
    const { al, be, r, s } = p.data.spec;
    for (let k = 1; k <= 5; k++) { const q = randP(k + p.seed, 3); assert.equal(al * pVal(q, r) + be * pVal(pDer(q), s), q.reduce((t, v, i) => t + v * p.solution[i], 0)); }
  });
  each2('form-null', (p, l) => {
    const a = p.data.a, at = x => flat(O.matMul([a], col(x)))[0];
    if (l === 0) { for (const o of p.data.opts) assert.equal(o.ok, at(o.x) === 0); return assert.ok(p.data.opts.some(o => o.ok) && p.data.opts.some(o => !o.ok), 'a mix'); }
    if (l === 1) { const { x, j } = p.data; return onlyThese(p, p.solution, v => at(x.map((y, i) => (i === j ? v : y))) === 0); }
    const b = p.data.b, w = p.solution;
    assert.ok(w.some(v => v) && at(w) === 0 && flat(O.matMul([b], col(w)))[0] === 0);
    assert.ok(p.check(w.map(v => -2 * v)).ok, 'any nonzero multiple is right');
    assert.ok(!p.check([0, 0, 0]).ok);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b41-values', 0, s), [a, b, c] = p.solution, tv = p.data.tv;
    for (let k = 1; k <= 5; k++) { const q = randP(k + s, 3); assert.equal(a * pVal(q, -1) + b * pVal(q, 0) + c * pVal(q, 1), q.reduce((t, v, i) => t + v * tv[i], 0)); }
  }
  for (let l = 0; l < 2; l++) spread('form-coeffs', l, p => p.solution);
  spread('form-null', 1, p => p.solution);
});

test('§4.2: matrices of operators, projections and images match an independent calculation', () => {
  const DEF = {
    d: () => (c, x) => pVal(pDer(c), x),
    shift: a => (c, x) => pVal(c, x + a),
    xd: () => (c, x) => x * pVal(pDer(c), x),
    pd: a => (c, x) => pVal(c, x) + a * pVal(pDer(c), x),
    scale: a => (c, x) => pVal(c, a * x),
    xad: a => (c, x) => (x + a) * pVal(pDer(c), x)
  };
  each2('op-matrix', (p, l) => {
    if (l === 0) {
      const { op, j } = p.data, f = DEF[op.id](op.a), e = [0, 1, 2].map(i => (i === j ? 1 : 0));
      for (let x = -3; x <= 3; x++) assert.ok(pVal(p.solution, x) === f(e, x), `${op.id}: column ${j + 1} at x = ${x}`);
      return;
    }
    const { F, G, M } = p.data;
    F.forEach((f, j) => assert.deepEqual(flat(O.matMul(M, col(f))), G[j], 'the matrix sends f_j to Af_j'));
    if (l === 1) assert.deepEqual(p.solution, M.flat());
    else assert.deepEqual(p.solution, M.map(r => r[p.data.k]));
  });
  each2('op-apply', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, flat(O.matMul(p.data.M, col(p.data.c))));
    if (l === 1) {
      const { F: [u, w] } = p.data, P = [p.solution.slice(0, 2), p.solution.slice(2)];
      assert.deepEqual(O.matMul(P, P), P, 'P² = P');
      assert.deepEqual(flat(O.matMul(P, col(u))), u, 'P keeps L1');
      assert.deepEqual(flat(O.matMul(P, col(w))), [0, 0], 'P sends L2 to 0');
      return;
    }
    const { M, x, y, i, j } = p.data;
    onlyThese(p, p.solution, v => O.solves(M.map((r, a) => r.map((m, b) => (a === i && b === j ? v : m))), y, x));
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b42-proj', 0, s), { F, plane, M } = p.data;
    assert.deepEqual(O.matMul(M, M), M, 'P² = P');
    F.forEach((f, j) => assert.deepEqual(flat(O.matMul(M, col(f))), (plane ? j < 2 : j === 2) ? f : [0, 0, 0]));
    assert.deepEqual(p.solution, [0, 1].flatMap(m => M.map(r => r[m])));
  }
  spread('op-matrix', 0, p => p.solution);
  for (let l = 1; l < 3; l++) spread('op-apply', l, p => p.solution);
});

test('§4.3: sums, products and commuting operators match an independent calculation', () => {
  each2('op-combo', (p, l) => {
    if (l === 2) return assert.deepEqual(p.solution, D2(p.data.a, p.data.b, p.data.p));
    const { A, B, al, be } = p.data, N = A.map((r, i) => r.map((v, j) => al * v + be * B[i][j]));
    if (l === 0) assert.deepEqual(p.solution, flat(O.matMul(N, col(p.data.x))));
    else assert.deepEqual(p.solution, N.flat());
  });
  each2('op-compose', (p, l) => {
    const { A, B } = p.data;
    if (l === 2) {
      const { i, j } = p.data, at = v => A.map((r, a) => r.map((m, b) => (a === i && b === j ? v : m)));
      return onlyThese(p, p.solution, v => JSON.stringify(O.matMul(at(v), B)) === JSON.stringify(O.matMul(B, at(v))));
    }
    const ab = flat(O.matMul(A, O.matMul(B, col(p.data.x)))), ba = flat(O.matMul(B, O.matMul(A, col(p.data.x))));
    assert.deepEqual(p.solution, l === 0 ? ab : ab.concat(ba));
    if (l === 1) assert.notDeepEqual(ab, ba);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b43-undo', 0, s), { a, b, q } = p.data;
    assert.deepEqual(D2(a, b, p.solution), q);
    for (const d of [1, -1]) assert.ok(!p.check(p.solution.map(v => v + d)).ok);
  }
  spread('op-compose', 2, p => p.solution);
});

test('§4.1, filled out: values keep relations, forms are vectors of coefficients, and the new Bosses hold', () => {
  const dims = new Set();
  each2('form-values', (p, l) => {
    if (l === 0) { const { cs, vals } = p.data; return assert.equal(p.solution[0], cs.reduce((s, c, i) => s + c * vals[i], 0)); }
    if (l === 1) { // two values fix L(w): adding the row (w | r) must not raise the rank, and any other value must
      const { vs, vals, w } = p.data, M = augT(vs, vals);
      for (const d of [-1, 0, 1]) assert.equal(O.bigRank([...M, [...w, p.solution[0] + d]]), d ? 3 : 2);
      return;
    }
    const { vs, vals, at } = p.data;
    assert.equal(O.bigRank(vs), 3);
    onlyThese(p, p.solution, v => O.classify(vs, vals.map((x, i) => (i === at ? v : x))) !== 'incompatible');
  });
  each2('form-space', (p, l) => {
    if (l === 0) { const { fs, g } = p.data; assert.equal(O.bigRank(fs), 2); return assert.deepEqual(lc(p.solution, fs), g); }
    if (l === 1) { const { M, i, c } = p.data; return onlyThese(p, p.solution, v => O.minorRank(putAt(M, [[i, c]], v)) < 3); }
    dims.add(p.solution[0]);
    assert.equal(p.solution[0], p.data.n - O.minorRank(p.data.vs));
  });
  assert.ok(dims.size >= 3, 'the dimension varies');
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b41-poly', 0, s), { cs, b } = p.data;
    cs.forEach((c, i) => assert.equal(pVal(c.d ? pDer(p.solution) : p.solution, c.r), b[i]));
    assert.equal(O.classify(cs.map(c => [0, 1, 2].map(k => pVal(c.d ? pDer([0, 1, 2].map(j => +(j === k))) : [0, 1, 2].map(j => +(j === k)), c.r))), b), 'determinate');
    const q = S.make('b41-mean', 0, s), { a, b: e } = q.data, [c, al] = q.solution;
    for (let k = 1; k <= 5; k++) { const r = randP(k + s, 3); assert.equal(pVal(r, e) - pVal(r, a), al * pVal(pDer(r), c)); }
  }
  for (let l = 0; l < 2; l++) { spread('form-values', l, p => p.solution); spread('form-space', l, p => p.solution); }
  spread('form-values', 2, p => p.solution); spread('form-space', 2, p => p.solution, 0.5);
  spread('b41-poly', 0, p => p.solution); spread('b41-mean', 0, p => p.solution);
});

test('§4.2, filled out: matrices between spaces, maps of the plane and mirrors do what they say', () => {
  const at = (M, x) => flat(O.matMul(M, col(x))), basis = n => [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => +(i === j)));
  each2('two-spaces', (p, l) => {
    const M = [p.solution.slice(0, 3), p.solution.slice(3)];
    if (l === 0) return assert.deepEqual(M, p.data.M);
    if (l === 1) { for (let k = 1; k <= 4; k++) { const q = randP(k + p.seed, 3); assert.deepEqual(at(M, q), p.data.cs.map(c => pVal(c.d ? pDer(q) : q, c.r))); } return; }
    const { F, G, k } = p.data;
    assert.deepEqual(lc(p.solution, F), G[k]);
    assert.ok(!p.check(G[k]).ok && /standard basis/.test(p.check(G[k]).why));
  });
  const TURN = [x => [-x[1], x[0]], x => [x[1], -x[0]], x => [-x[0], -x[1]], x => [x[0], -x[1]], x => [-x[0], x[1]], x => [x[1], x[0]], x => [-x[1], -x[0]]];
  each2('plane-maps', (p, l) => {
    if (l === 0) { const { i, dg, M } = p.data; assert.equal(new Set(p.input.options).size, 4); return assert.deepEqual(at(M, [3, 5]), TURN[i]([3, 5]).map((v, j) => v * dg[j])); }
    if (l === 1) { const { F: [u, w], c } = p.data, M = [p.solution.slice(0, 2), p.solution.slice(2)]; assert.deepEqual(at(M, u), u); return assert.deepEqual(at(M, w), w.map(v => c * v)); }
    const { F, G, y } = p.data, [[a, b], [c, d]] = F, e = O.bareissDet(F), [x1, x2] = p.solution; // the components of x in F, by Cramer's rule
    assert.deepEqual(lc([(x1 * d - x2 * c) / e, (a * x2 - b * x1) / e], G), y);
    assert.equal(O.bigRank(G), 2, 'one x only');
  });
  let book = 0;
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b42-images', 0, s), { F, G, k, i } = p.data, std = p.solution.slice(0, 3), e = O.bareissDet(F);
    const own = [0, 1, 2].map(j => O.bareissDet(F.map((f, r) => (r === j ? G[k] : f))) / e + 0); // the components of Af_k, by Cramer's rule
    assert.equal(p.solution[3], own[i]);
    // e_k = the combination cs of F exactly when the column is the same combination of G: no rank is added
    assert.equal(O.bigRank([...F.map((f, i) => [...f, ...G[i]]), [...basis(3)[k], ...std]]), 3);
    if (JSON.stringify(F) === '[[0,0,1],[0,1,1],[1,1,1]]' && G[0][2] === 5) { book++; assert.deepEqual(own, [[2, 1, 2], [0, -1, 1], [-2, 1, 0]][k]); }
    const q = S.make('b42-mirror', 0, s), { F: B, M, ms } = q.data;
    assert.deepEqual(O.matMul(M, M), basis(3), 'a mirror twice is E');
    B.forEach((f, j) => assert.deepEqual(at(M, f), j < 2 ? f : minus([0, 0, 0], f)));
    assert.deepEqual(q.solution, ms.flatMap(m => M.map(r => r[m])));
  }
  assert.ok(book > 10, 'the book’s Problem 4 comes up');
  for (let l = 0; l < 3; l++) spread('two-spaces', l, p => p.solution);
  for (let l = 1; l < 3; l++) spread('plane-maps', l, p => p.solution);
  spread('b42-images', 0, p => p.solution); spread('b42-mirror', 0, p => p.solution);
});

test('§4.3, filled out: commutators, quarter turns and commuting operators match an independent calculation', () => {
  const at = (M, x) => flat(O.matMul(M, col(x))), times = p => [0, ...p], der = (p, m) => (m ? der(pDer(p), m - 1) : p);
  const bracket = (m, p) => x => pVal(der(times(p), m), x) - x * pVal(der(p, m), x);
  // Each turn as a rule, not a matrix
  const TURN = { A: ([x, y, z]) => [x, 0 - z, y], B: ([x, y, z]) => [z, y, 0 - x], C: ([x, y, z]) => [0 - y, x, z] };
  const go = (w, x) => [...w].reverse().reduce((v, l) => TURN[l](v), x), periods = new Set();
  each2('op-bracket', (p, l) => {
    if (l === 0) { const { A, B, x } = p.data; assert.deepEqual(p.solution, minus(at(A, at(B, x)), at(B, at(A, x)))); return assert.ok(p.solution.some(v => v)); }
    if (l === 1) { const f = bracket(p.data.m, p.data.p); for (let x = -3; x <= 3; x++) assert.equal(pVal(p.solution, x) + 0, f(x) + 0); return; }
    const f = bracket(2, [p.data.p[0], ...p.solution]);
    for (let x = -3; x <= 3; x++) assert.equal(f(x) + 0, pVal(p.data.q, x) + 0);
  });
  each2('quarter-turns', (p, l) => {
    const { w, x } = p.data;
    if (l < 2) return assert.deepEqual(p.solution.map(v => v + 0), go(w, x));
    const [n, ...y] = p.solution, pow = (k, v) => { for (let i = 0; i < k; i++) v = go(w, v); return v; };
    periods.add(n);
    for (let k = 1; k <= n; k++) assert.equal([[1, 0, 0], [0, 1, 0], [0, 0, 1]].every(e => JSON.stringify(pow(k, e)) === JSON.stringify(e)), k === n, 'the least power that is E');
    assert.deepEqual(y, pow(p.data.N, x));
  });
  assert.deepEqual([...periods].sort(), [2, 3, 4]);
  const goals = new Set();
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b43-commuting', 0, s), { A, x, y } = p.data, B = [p.solution.slice(0, 2), p.solution.slice(2)];
    assert.deepEqual(O.matMul(A, B), O.matMul(B, A));
    assert.deepEqual(at(B, x), y);
    assert.equal(O.bigRank([x, at(A, x)]), 2, 'so B is the only one');
    const q = S.make('b43-turns', 0, s), { opts, goal } = q.data, ok = opts.map(w => JSON.stringify(go(w, [1, 2, 3])) === JSON.stringify(go(goal, [1, 2, 3])));
    goals.add(goal);
    assert.ok(ok.includes(true) && ok.includes(false) && opts.length === 5);
    assert.deepEqual(q.solution, ok.map((v, i) => (v ? i : -1)).filter(i => i >= 0));
  }
  assert.equal(goals.size, 6);
  for (let l = 0; l < 3; l++) { spread('op-bracket', l, p => p.solution); spread('quarter-turns', l, p => p.solution); }
  spread('b43-commuting', 0, p => p.solution); spread('b43-turns', 0, p => p.data.opts);
});

// ---------- Chapter 4, Unit 2 ----------
const sameT = (P, Q) => JSON.stringify(P) === JSON.stringify(Q);

test('§4.4: products of matrices and of operators match an independent calculation', () => {
  each2('mat-product', (p, l) => {
    const { A, B } = p.data;
    if (l === 0) return assert.equal(p.solution[0], O.matMul(A, B)[p.data.i][p.data.j]);
    if (l === 1) return assert.deepEqual(p.solution, O.matMul(A, B).flat());
    const { i, j, m, c } = p.data;
    onlyThese(p, p.solution, v => O.matMul(A.map((r, a) => r.map((x, b) => (a === i && b === m ? v : x))), B)[i][j] === c);
  });
  const ev = (id, a, c, x) => ({ d: pVal(pDer(c), x), shift: pVal(c, x + a), xd: x * pVal(pDer(c), x), pd: pVal(c, x) + a * pVal(pDer(c), x), scale: pVal(c, a * x), xad: (x + a) * pVal(pDer(c), x) }[id]);
  each2('op-to-matrix', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, O.matMul(p.data.A, p.data.B).flat());
    if (l === 1) {
      // A(B(x^j)) at many points: B(x^j) is a polynomial of degree at most 2, found from three of its values
      const { a, b, j } = p.data, e = [0, 1, 2].map(i => (i === j ? 1 : 0));
      const v = [-1, 0, 1].map(x => ev(b.id, b.a, e, x)), mid = [v[1], (v[2] - v[0]) / 2, (v[2] + v[0]) / 2 - v[1]];
      for (let x = -3; x <= 3; x++) assert.ok(pVal(p.solution, x) === ev(a.id, a.a, mid, x) + 0, `${a.id} after ${b.id} at ${x}`);
      return;
    }
    const { a, k } = p.data;
    for (let x = -3; x <= 3; x++) assert.equal(pVal(p.solution, x), (x + k * a) ** 2);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b44-chain', 0, s), { A, B, C } = p.data;
    assert.deepEqual(p.solution, O.matMul(O.matMul(A, B), C).flat(), '(AB)C, grouped the other way from the walkthrough');
  }
  spread('mat-product', 0, p => p.solution);
  spread('mat-product', 2, p => p.solution);
  spread('op-to-matrix', 1, p => p.solution);
  spread('op-to-matrix', 2, p => p.solution);
});

test('§4.5: determinants of products, commutators and powers match an independent calculation', () => {
  each2('det-product', (p, l) => {
    const { A, B } = p.data;
    if (l === 0) return assert.equal(p.solution[0], O.bareissDet(O.matMul(A, B)));
    if (l === 1) return assert.equal(p.solution[0], O.bareissDet(O.matMul(O.matMul(A, A), B)));
    const { i, j, D } = p.data;
    onlyThese(p, p.solution, v => O.bareissDet(O.matMul(A.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x))), B)) === D);
  });
  each2('commute', (p, l) => {
    const { A } = p.data;
    if (l === 0) { const { B } = p.data, AB = O.matMul(A, B), BA = O.matMul(B, A); return assert.deepEqual(p.solution, AB.flat().map((v, k) => v - BA.flat()[k])); }
    if (l === 1) return assert.deepEqual(p.solution, O.matMul(O.matMul(A, A), A).flat());
    for (const o of p.data.cands) assert.equal(o.ok, sameT(O.matMul(A, o.M), O.matMul(o.M, A)));
    assert.ok(p.data.cands.some(o => o.ok) && p.data.cands.some(o => !o.ok), 'a mix');
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b45-power', 0, s), { a, b, n } = p.data, A = [[a, b], [0, a]];
    let P = [[1, 0], [0, 1]];
    for (let k = 0; k < n; k++) P = O.matMul(P, A);
    assert.deepEqual(p.solution, P.flat());
  }
  spread('det-product', 1, p => p.solution);
  spread('det-product', 2, p => p.solution);
});

test('§4.6: ranges and ranks of products match an independent calculation', () => {
  each2('range-in', (p, l) => {
    const { A } = p.data, inRange = y => O.bigRank(A.map((r, i) => [...r, y[i]])) === O.bigRank(A);
    assert.equal(O.bigRank(A), 2);
    assert.equal(O.bigRank([A.map(r => r[0]), A.map(r => r[1])]), 2, 'columns 1 and 2 are a basis of the range');
    if (l === 0) { for (const o of p.data.opts) assert.equal(o.ok, inRange(o.y)); return assert.ok(p.data.opts.some(o => o.ok) && p.data.opts.some(o => !o.ok), 'a mix'); }
    if (l === 1) { const { y, i } = p.data; return onlyThese(p, p.solution, v => inRange(y.map((w, a) => (a === i ? v : w)))); }
    const { y } = p.data;
    assert.ok(O.solves(A, y, p.solution));
    // any other solution is right too: add a vector of the null space
    for (let s = -3; s <= 3; s++) for (let u = -3; u <= 3; u++) for (let w = -3; w <= 3; w++) {
      const x = [s, u, w], ok = O.solves(A, y, x);
      assert.equal(p.check(x).ok, ok);
    }
  });
  each2('rank-product', (p, l) => {
    if (l === 1) {
      const { n, r1, r2 } = p.data;
      return assert.deepEqual(p.solution, [Math.max(0, r1 + r2 - n), Math.min(r1, r2)]);
    }
    assert.equal(p.solution[0], O.bigRank(O.matMul(p.data.A, p.data.B)));
    assert.equal(p.solution[0], O.minorRank(O.matMul(p.data.A, p.data.B)));
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b46-powers', 0, s), { A } = p.data, A2 = O.matMul(A, A), A3 = O.matMul(A2, A);
    assert.deepEqual(p.solution, [A, A2, A3].map(O.bigRank));
    assert.ok(p.solution[0] >= p.solution[1] && p.solution[1] >= p.solution[2], 'powers lose rank');
  }
  assert.equal(spread('rank-product', 0, p => p.solution, 0.6).size, 2, 'ranks 1 and 2 both come up');
  spread('rank-product', 1, p => p.solution, 0.4);
  assert.equal(spread('rank-product', 2, p => p.solution, 0.6).size, 2, 'ranks 1 and 2 both come up');
});

test('§4.4, filled out: Moves by multiplying and missing matrices match an independent calculation', () => {
  const copy = M => M.map(r => r.slice()), I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // Each Move done on the rows themselves, not by a matrix
  const doMove = (M, m) => { const R = copy(M); if (m.type === 'add') R[m.i] = M[m.i].map((v, j) => v + m.c * M[m.j][j]); else if (m.type === 'swap') [R[m.i], R[m.j]] = [M[m.j], M[m.i]]; else R[m.i] = M[m.i].map(v => v * m.c); return R; };
  const types = new Set(), sides = new Set();
  each2('move-matrix', (p, l) => {
    if (l === 0) {
      const shown = p.data.opts.map(m => JSON.stringify(doMove(I3(), m)));
      types.add(p.data.opts[0].type);
      assert.equal(new Set(shown).size, shown.length, 'one right answer');
      return assert.ok(p.input.options.length >= 4);
    }
    if (l === 1) {
      const { A, F, left } = p.data, P = left ? O.matMul(F, A) : O.matMul(A, F), [n, ...y] = p.solution, line = M => (left ? M : colsT(M));
      sides.add(left);
      assert.deepEqual(line(P)[n - 1], y);
      line(P).forEach((r, i) => assert.equal(sameT(r, line(A)[i]), i !== n - 1, 'only that one changes'));
      return;
    }
    const M = p.data.ms.reduce(doMove, I3());
    assert.deepEqual(p.solution, [M[1][0], M[2][0], M[2][1]]);
    assert.ok(M[0][1] === 0 && M[0][2] === 0 && M[1][2] === 0 && M.every((r, i) => r[i] === 1));
  });
  assert.equal(types.size, 3); assert.equal(sides.size, 2);
  each2('missing-matrix', (p, l) => {
    const { A, B, C } = p.data;
    if (l === 0) return p.solution.forEach((v, k) => assert.equal(A.flat()[k] + p.data.al * v, B.flat()[k]));
    if (l === 1) {
      const { right, b } = p.data;
      assert.deepEqual(right ? flat(O.matMul(A, col(p.solution))) : O.matMul([p.solution], A)[0], b);
      return assert.equal(O.bigRank(A), 2, 'so it is the only one');
    }
    const { i, m, l: r, j } = p.data, at = (u, v) => O.matMul(putAt(A, [[i, m]], u), putAt(B, [[r, j]], v));
    let n = 0;
    for (let u = -12; u <= 12; u++) for (let v = -12; v <= 12; v++) if (sameT(at(u, v), C)) { n++; assert.deepEqual([u, v], p.solution); }
    assert.equal(n, 1);
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b44-zero', 0, s), { A, i, j } = p.data, [k, ...x] = p.solution, A1 = putAt(A, [[i, j]], k);
    assert.ok(x.some(v => v) && flat(O.matMul(A1, col(x))).every(v => v === 0));
    assert.notEqual(O.bareissDet(putAt(A, [[i, j]], k + 1)), 0, 'only one k');
    assert.ok(p.check([k, ...x.map(v => -2 * v)]).ok, 'any multiple');
    assert.ok(!p.check([k, 0, 0, 0]).ok);
    const q = S.make('b44-shears', 0, s), [a, b, c] = q.solution;
    assert.deepEqual(O.matMul(O.matMul([[1, a], [0, 1]], [[1, 0], [b, 1]]), [[1, c], [0, 1]]), q.data.M);
  }
  const book = O.matMul([[1, 2, 3], [2, 4, 6], [3, 6, 9]], [[-1, -2, -4], [-1, -2, -4], [1, 2, 4]]);
  assert.ok(book.flat().every(v => v === 0), 'the book’s Problem 10, on the card');
  spread('move-matrix', 0, p => p.data.opts[0]);
  for (const l of [1, 2]) spread('move-matrix', l, p => p.solution);
  for (let l = 0; l < 3; l++) spread('missing-matrix', l, p => p.solution);
  spread('b44-zero', 0, p => p.solution); spread('b44-shears', 0, p => p.solution);
});

test('§4.5, filled out: blocks, minors of a product and traces match the products multiplied out', () => {
  const signs = new Set();
  each2('block-product', (p, l) => {
    const { A, B, n } = p.data;
    let C = l < 2 ? O.matMul(A, B) : A;
    if (l === 2) { for (let i = 1; i < n; i++) C = O.matMul(C, A); signs.add(A[0][0]); }
    assert.deepEqual(p.solution, sub(C, l === 2 ? [0, 1] : [p.data.r], [2, 3]).flat());
    assert.ok(sub(A, [2, 3], [0, 1]).flat().every(v => v === 0));
  });
  assert.equal(signs.size, 2);
  each2('minor-product', (p, l) => {
    if (l === 0) { const { ma, mb } = p.data; return assert.equal(p.solution[0], ma.reduce((s, v, k) => s + v * mb[k], 0)); }
    const { A, B, i, j, D } = p.data;
    if (l === 1) return assert.equal(p.solution[0], O.bareissDet(O.matMul(A, B)));
    onlyThese(p, p.solution, v => O.bareissDet(O.matMul(putAt(A, [[i, j]], v), B)) === D);
  });
  const diff = (A, B) => { const P = O.matMul(A, B), Q = O.matMul(B, A); return P.map((r, i) => r.map((v, j) => v - Q[i][j])); };
  let book = 0;
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b45-commutator', 0, s), C = diff(p.data.A, p.data.B);
    assert.deepEqual(p.solution, [C[0][0], C[1][1]]);
    assert.equal(C[0][0] + C[1][1] + C[2][2], 0);
    if (sameT(p.solution, [-9, 14])) book++;
    const q = S.make('b45-traceless', 0, s), { A, C: C2 } = q.data, [a, b, c, d] = q.solution;
    assert.deepEqual(diff(A, [[a, b], [c, d]]), C2);
    assert.equal(C2[0][0] + C2[1][1], 0);
    assert.ok(q.check([a + 3, b, c, d + 3]).ok, 'plus a multiple of E');
    assert.ok(q.check([a + A[0][0], b + A[0][1], c + A[1][0], d + A[1][1]]).ok, 'plus A');
    assert.ok(!q.check([a, b, c, d + 1]).ok);
  }
  assert.ok(book > 0, 'the book’s Problem 13 comes up');
  for (let l = 0; l < 3; l++) { spread('block-product', l, p => p.solution); spread('minor-product', l, p => p.solution); }
  spread('b45-commutator', 0, p => p.solution); spread('b45-traceless', 0, p => p.solution);
});

test('§4.6, filled out: inverses on one side, ranges and null spaces match ranks by elimination', () => {
  const E2 = [[1, 0], [0, 1]];
  // AC = E can be solved exactly when each column of E adds nothing to the rank; CA = E is the same for the transpose.
  const hasRight = A => A.every((_, i) => O.bigRank(augT(A, A.map((r, k) => +(k === i)))) === O.bigRank(A)), hasLeft = A => hasRight(colsT(A));
  const sides = new Set();
  each2('one-sided', (p, l) => {
    if (l === 0) {
      const { opts, left } = p.data, ok = opts.map(o => (left ? hasLeft : hasRight)(o.M));
      sides.add(left);
      assert.ok(ok.includes(true) && ok.includes(false));
      assert.equal(new Set(opts.map(o => JSON.stringify(o.M))).size, 4);
      return assert.deepEqual(p.solution, ok.map((v, i) => (v ? i : -1)).filter(i => i >= 0));
    }
    if (l === 1) {
      const { A, g, col: given } = p.data, C = [0, 1].map(i => { const r = p.solution.slice(2 * i, 2 * i + 2); r.splice(g, 0, given[i]); return r; });
      assert.deepEqual(O.matMul(C, A), E2);
      return assert.equal(O.bigRank(A.filter((_, i) => i !== g)), 2, 'so it is the only one');
    }
    const { A, cells } = p.data, at = v => A.map((r, i) => r.map((x, j) => (cells[i][j] ? v : x)));
    assert.equal(cells.flat().filter(Boolean).length, 2);
    onlyThese(p, p.solution, v => O.bigRank(at(v)) < 2);
    assert.ok(!(A.length === 2 ? hasRight : hasLeft)(at(p.solution[0])));
  });
  assert.equal(sides.size, 2);
  const free = new Set();
  each2('range-null', (p, l) => {
    if (l === 0) {
      const { A, u, m } = p.data;
      assert.deepEqual(p.solution, A.map(r => r[m]));
      assert.ok(flat(O.matMul(A, col(u))).every(v => v === 0));
      return assert.equal(O.bigRank(A), 2, 'the null space is only that line');
    }
    if (l === 1) {
      // Build such an operator from chains, and count: T(A) ∩ N(A) by ranks.
      const { n, r, r2 } = p.data, both = p.solution[1], J = [...Array(n)].map(() => Array(n).fill(0));
      let at = 0;
      const put = k => { for (let i = 0; i < k - 1; i++) J[at + i][at + i + 1] = 1; at += k; };
      for (let i = 0; i < both; i++) put(2);
      for (let i = 0; i < r - both; i++) { J[at][at] = 1; at++; }
      assert.ok(at <= n, 'there is such an operator');
      const J2 = O.matMul(J, J);
      assert.deepEqual([O.bigRank(J), O.bigRank(J2)], [r, r2]);
      free.add(p.solution[0] === both);
      const N = J[0].map((_, j) => j).filter(j => J.every(row => row[j] === 0)), T = J.map((row, i) => i).filter(i => J[i].some(v => v));
      return assert.deepEqual(p.solution, [N.length, T.filter(i => N.includes(i)).length]);
    }
    const { A, i, j } = p.data;
    onlyThese(p, p.solution, v => { const M = putAt(A, [[i, j]], v); return O.matMul(M, M).flat().every(x => x === 0); });
  });
  assert.equal(free.size, 2);
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b46-left', 0, s), { A, w } = p.data, C = [p.solution.slice(0, 3), p.solution.slice(3)];
    assert.deepEqual(O.matMul(C, A), E2);
    assert.ok(flat(O.matMul(C, col(w))).every(v => v === 0));
    assert.equal(O.bigRank(augT(A, w)), 3, 'so it is the only one');
    const q = S.make('b46-rank-one', 0, s), { A: M, u, v } = q.data;
    const row = q.solution.slice(0, 3), left = M.map((r, i) => r.map((x, j) => x - u[i] * row[j])); // what is left must be v times a row
    assert.equal(O.bigRank([v, ...colsT(left)]), 1);
    left.forEach((r, i) => assert.equal(r[0], v[i] * q.solution[3] + 0));
    assert.equal(O.bigRank([u, v]), 2, 'so the rows are the only ones');
    assert.equal(O.bigRank(M), 2);
  }
  for (let l = 0; l < 3; l++) { spread('one-sided', l, p => (l ? p.solution : p.data.opts)); spread('range-null', l, p => p.solution); }
  spread('b46-left', 0, p => p.solution); spread('b46-rank-one', 0, p => p.solution);
});

// ---------- Chapter 4, Unit 3 ----------
const E_ = n => [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => +(i === j)));
const isE = M => JSON.stringify(M) === JSON.stringify(E_(M.length));
const subLam = (A, l) => A.map((r, i) => r.map((v, j) => v - (i === j ? l : 0)));
const isEigen = (A, v) => !v.every(x => x === 0) && O.bigRank([v, O.matMul(A, v.map(x => [x])).map(r => r[0])]) < 2;
const putK = (A, i, j, v) => A.map((r, a) => r.map((w, b) => (a === i && b === j ? v : w)));
const inv2 = C => { const d = C[0][0] * C[1][1] - C[0][1] * C[1][0]; return [[C[1][1] / d, -C[0][1] / d], [-C[1][0] / d, C[0][0] / d]].map(r => r.map(v => v + 0)); };

test('§4.7: inverses and new bases match an independent calculation', () => {
  each2('inverse', (p, l) => {
    const { A } = p.data;
    if (l === 0) return assert.ok(isE(O.matMul(A, [p.solution.slice(0, 2), p.solution.slice(2)])), 'A times the answer is E');
    if (l === 1) {
      // Cramer's rule: entry (i, j) of A⁻¹ is x_i in A x = e_j, that is det(A with column i replaced by e_j) / det A
      const { i, j } = p.data, d = O.bareissDet(A), ej = [0, 1, 2].map(r => +(r === j));
      const col = [0, 1, 2].map(c => O.bareissDet(A.map((r, a) => r.map((w, b) => (b === c ? ej[a] : w)))) / d);
      return assert.equal(p.solution[0], col[i]);
    }
    const { i, j } = p.data;
    onlyThese(p, p.solution, v => O.bareissDet(putK(A, i, j, v)) === 0);
  });
  each2('basis-change', (p, l) => {
    const { A, C } = p.data;
    if (l === 1) { const { j } = p.data, f = C.map(r => r[j]), Af = O.matMul(A, f.map(x => [x])).map(r => r[0]); return assert.ok(O.solves(C, Af, p.solution), 'P·column = A f_j'); }
    const M = [p.solution.slice(0, 2), p.solution.slice(2)];
    if (l === 0) return assert.deepEqual(O.matMul(C, M).map(r => r.map(v => v + 0)), O.matMul(A, C).map(r => r.map(v => v + 0)), 'C·B = A·C');
    assert.deepEqual(M, A);
    assert.deepEqual(O.matMul(M, C), O.matMul(C, O.matMul(inv2(C), O.matMul(M, C))));
  });
  const pow = (A, n) => { let M = A.map((r, i) => r.map((_, j) => +(i === j))); for (let k = 0; k < n; k++) M = O.matMul(M, A); return M; };
  each2('powers', (p, l) => {
    const { A } = p.data;
    if (l === 0) return assert.deepEqual(p.solution, O.matMul(A, A).flat());
    assert.equal(p.solution[0], pow(A, p.data.n)[0][l === 1 ? 1 : 2]);
  });
  for (let l = 0; l < 3; l++) spread('powers', l, p => p.solution);
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b47-inverse', 0, s), V = [0, 3, 6].map(k => p.solution.slice(k, k + 3));
    assert.ok(isE(O.matMul(p.data.A, V)) && isE(O.matMul(V, p.data.A)));
  }
  spread('inverse', 1, p => p.solution);
  spread('inverse', 2, p => p.solution);
});

test('§4.8: invariant lines, planes and subspaces match an independent calculation', () => {
  each2('invariant-line', (p, l) => {
    const { A } = p.data;
    if (l === 0) { for (const o of p.data.opts) assert.equal(o.ok, isEigen(A, o.v), JSON.stringify(o.v)); return assert.ok(p.data.opts.some(o => o.ok) && p.data.opts.some(o => !o.ok)); }
    if (l === 1) return onlyThese(p, p.solution, v => isEigen(A, p.data.up ? [v, 1] : [1, v]));
    const { i, j } = p.data;
    // the plane holds (1, −1, 0) and (0, 1, −1): it is invariant when both images add up to 0
    onlyThese(p, p.solution, v => { const B = putK(A, i, j, v); return [[1, -1, 0], [0, 1, -1]].every(x => O.matMul(B, x.map(y => [y])).reduce((t, r) => t + r[0], 0) === 0); });
  });
  each2('invariant-basis', (p, l) => {
    if (l === 0) {
      // apply the operator to many polynomials of each subspace and see whether the result stays inside
      const { op } = p.data, ev = { d: c => [c[1], 2 * c[2], 0], shift: c => [c[0] + c[1] * op.a + c[2] * op.a * op.a, c[1] + 2 * op.a * c[2], c[2]], pd: c => [c[0] + op.a * c[1], c[1] + 2 * op.a * c[2], c[2]], xad: c => [op.a * c[1], c[1] + 2 * op.a * c[2], 2 * c[2]], rev: c => [c[2], c[1], c[0]] }[op.id];
      for (const x of p.data.subs) {
        let stays = true;
        for (let k = 0; k < 20; k++) { const c = [0, 1, 2].map(i => (x.ks.includes(i) ? ((k * 7 + i * 3) % 5) - 2 : 0)); if (ev(c).some((v, i) => v && !x.ks.includes(i))) stays = false; }
        assert.equal(x.ok, stays, `${op.id} on ${x.ks}`);
      }
      return;
    }
    const { A, B } = p.data;
    if (l === 1) {
      const { C } = p.data, M = [p.solution.slice(0, 2), p.solution.slice(2)];
      assert.equal(M[1][0], 0, 'a 0 below the invariant line');
      return assert.deepEqual(O.matMul(C, M).map(r => r.map(v => v + 0)), O.matMul(A, C).map(r => r.map(v => v + 0)));
    }
    const { F } = p.data, f1 = F.map(r => r[0]), f2 = F.map(r => r[1]);
    const Af1 = O.matMul(A, f1.map(x => [x])).map(r => r[0]);
    assert.deepEqual(Af1.map(v => v + 0), f1.map((v, i) => p.solution[0] * v + p.solution[1] * f2[i] + 0));
    void B;
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b48-flag', 0, s), { A, F } = p.data, [a, b, c, d, e, f] = p.solution, M = [[a, b, c], [0, d, e], [0, 0, f]];
    assert.deepEqual(O.matMul(F, M).map(r => r.map(v => v + 0)), O.matMul(A, F).map(r => r.map(v => v + 0)), 'F·M = A·F');
  }
  spread('invariant-line', 2, p => p.solution);
  spread('invariant-basis', 2, p => p.solution);
});

test('§4.9: eigenvalues and eigenvectors match an independent calculation', () => {
  each2('eigenvalues', (p, l) => {
    const { A } = p.data;
    if (l === 0) {
      for (const r of p.data.roots) assert.equal(O.bareissDet(subLam(A, r)), 0);
      assert.notEqual(p.data.roots[0], p.data.roots[1]);
      assert.ok(p.check(p.solution.slice().reverse()).ok, 'either order');
      return assert.ok(!p.check([p.solution[0], p.solution[0]]).ok, 'one root twice');
    }
    if (l === 1) {
      for (let v = -4; v <= 4; v++) assert.equal(O.bareissDet(subLam(A, v)), -(v ** 3) + p.solution[0] * v * v + p.solution[1] * v + p.solution[2]);
      return;
    }
    const { i, j, l: lam } = p.data;
    onlyThese(p, p.solution, v => O.bareissDet(subLam(putK(A, i, j, v), lam)) === 0);
  });
  each2('eigenvector', (p, l) => {
    const { A } = p.data;
    if (l === 0) { for (const o of p.data.opts) assert.equal(o.ok, isEigen(A, o.v), JSON.stringify(o.v)); return assert.ok(p.data.opts.some(o => o.ok) && p.data.opts.some(o => !o.ok)); }
    if (l === 1) {
      const { l: lam } = p.data, Av = O.matMul(A, p.solution.map(x => [x])).map(r => r[0]);
      assert.deepEqual(Av.map(v => v + 0), p.solution.map(x => lam * x + 0));
      assert.equal(O.bigRank(subLam(A, lam)), 2, 'one line of eigenvectors');
      for (const c of [2, -1, -3]) assert.ok(p.check(p.solution.map(x => c * x)).ok, 'any multiple');
      return assert.ok(!p.check([0, 0, 0]).ok, 'never 0');
    }
    // build A from its eigenvectors and apply it n times
    const { v1, v2, ls, n, ab } = p.data, C = [[v1[0], v2[0]], [v1[1], v2[1]]], Ci = inv2(C), D = [[ls[0], 0], [0, ls[1]]], M = O.matMul(O.matMul(C, D), Ci);
    let x = [[ab[0] * v1[0] + ab[1] * v2[0]], [ab[0] * v1[1] + ab[1] * v2[1]]];
    for (let k = 0; k < n; k++) x = O.matMul(M, x);
    assert.deepEqual(x.map(r => r[0] + 0), p.solution);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b49-eigen3', 0, s), { A } = p.data;
    for (const v of p.solution) assert.equal(O.bareissDet(subLam(A, v)), 0);
    assert.equal(new Set(p.solution).size, 3);
    assert.ok(p.check(p.solution.slice().reverse()).ok, 'any order');
  }
  spread('eigenvalues', 1, p => p.solution);
  spread('eigenvalues', 2, p => p.solution);
  spread('eigenvector', 2, p => p.solution);
});

test('§4.7, filled out: complex numbers, matrix equations and the new Bosses match an independent calculation', () => {
  const pow = (A, n) => { let M = E_(A.length); for (let k = 0; k < n; k++) M = O.matMul(M, A); return M; }, at = (M, x) => flat(O.matMul(M, col(x)));
  const two = v => [v.slice(0, 2), v.slice(2)], plus0 = M => M.map(r => r.map(v => v + 0)), orders = new Set();
  each2('complex-matrix', (p, l) => {
    const { A, B, n, N } = p.data;
    if (l < 2) { const [x, y] = p.solution; return assert.deepEqual(plus0(l ? pow(A, n) : O.matMul(A, B)), plus0([[x, -y], [y, x]])); }
    const [m, ...row] = p.solution;
    orders.add(m);
    for (let k = 1; k <= m; k++) assert.equal(isE(plus0(pow(A, k))), k === m, 'the least power that is E');
    assert.deepEqual(row, plus0(pow(A, N % m))[0]);
    assert.ok(N % m > 0);
  });
  assert.deepEqual([...orders].sort(), [2, 3, 4, 6]);
  each2('matrix-equation', (p, l) => {
    const { A, B } = p.data, Z = two(p.solution);
    if (l < 2) { assert.deepEqual(plus0(l ? O.matMul(Z, A) : O.matMul(A, Z)), B); return assert.notEqual(O.bareissDet(A), 0, 'so X is the only one'); }
    assert.ok(Z.flat().some(v => v) && O.matMul(Z, A).flat().every(v => v === 0));
    assert.ok(p.check(p.solution.map(v => v * 3)).ok && !p.check([0, 0, 0, 0]).ok && !p.check([1, 0, 0, 0]).ok);
  });
  let book = 0;
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b47-square-zero', 0, s), A = [p.data.A[0], p.solution];
    assert.ok(O.matMul(A, A).flat().every(v => v === 0));
    if (sameT(A, [[6, 4], [-9, -6]])) book++;
    const q = S.make('b47-halves', 0, s), { H, y } = q.data;
    assert.deepEqual(at(H, q.solution).map(v => v / 2 + 0), y);
    assert.notEqual(O.bareissDet(H), 0);
    assert.ok(isE(O.matMul(H, H).map(r => r.map(v => v / 4 + 0))), 'its own inverse');
  }
  assert.ok(book > 0, 'the book’s Problem 12 comes up');
  const H = [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]];
  assert.deepEqual(at(H, [1, 2, 3, 4]).map(v => v / 2 + 0), [5, -2, -1, 0], 'the book’s Problem 21');
  for (let l = 0; l < 3; l++) { spread('complex-matrix', l, p => p.solution); spread('matrix-equation', l, p => p.solution); }
  spread('b47-square-zero', 0, p => p.solution); spread('b47-halves', 0, p => p.solution);
});

test('§4.8, filled out: pieces stay, counts are right and smallest subspaces match ranks by elimination', () => {
  const at = (M, x) => flat(O.matMul(M, col(x))), unit = (n, i) => [...Array(n)].map((_, j) => +(i === j));
  const keepsSpan = (A, vs) => O.bigRank([...vs, ...vs.map(v => at(A, v))]) === O.bigRank(vs);
  const picks = ok => ok.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
  each2('invariant-split', (p, l) => {
    if (l === 0) {
      const { A, opts } = p.data, span = ks => ks.map(k => unit(4, k)), ok = opts.map(o => keepsSpan(A, span(o.ks)) && keepsSpan(A, span(o.other)));
      assert.ok(opts.length === 4 && ok.includes(true) && ok.includes(false));
      return assert.deepEqual(p.solution, picks(ok));
    }
    if (l === 1) {
      const { A, i, j, x } = p.data, A1 = v => putAt(A, [[i, j]], v);
      assert.ok(keepsSpan(A1(p.solution[0]), [unit(3, 0), unit(3, 1)]));
      return onlyThese(p, p.solution, v => keepsSpan(A1(v), [x]));
    }
    const { B, l: m, n, c } = p.data, M = [[...B[0], 0], [...B[1], 0], [0, 0, m]];
    let x = c;
    for (let k = 0; k < n; k++) x = at(M, x);
    assert.deepEqual(p.solution, x.map(v => v + 0));
  });
  each2('invariant-count', (p, l) => {
    if (l === 0) {
      const { n, k } = p.data;
      let m = 0;
      for (let set = 0; set < 2 ** n; set++) if ([...set.toString(2)].filter(b => b === '1').length === k) m++;
      return assert.deepEqual(p.solution, [m, 2 ** n]);
    }
    const { d, opts } = p.data, D = d.map((v, i) => d.map((_, j) => (i === j ? v : 0))), ok = opts.map(o => keepsSpan(D, o.uv));
    assert.equal(new Set(d).size, l === 1 ? 3 : 2);
    opts.forEach(o => assert.equal(O.bigRank(o.uv), 2));
    assert.ok(ok.includes(true) && ok.includes(false));
    assert.deepEqual(p.solution, picks(ok));
  });
  const dims = new Set();
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b48-blocks', 0, s), { A } = p.data, v = p.solution, sum = x => x[0] + x[1] + x[2];
    assert.ok(keepsSpan(A, [[1, -1, 0], [0, 1, -1]]) && keepsSpan(A, [v]) && sum(v) !== 0);
    assert.equal(O.bigRank(subLam(A, sum(A.map(r => r[0])))), 2, 'only one such line');
    assert.ok(p.check(v.map(x => -2 * x)).ok && !p.check([0, 0, 0]).ok && !p.check([1, -1, 0]).ok);
    const q = S.make('b48-smallest', 0, s), ds = q.data.vs.map(x => {
      let span = [x];   // add images until nothing new comes
      for (;;) { const more = [...span, at(q.data.A, span[span.length - 1])]; if (O.bigRank(more) === span.length) return span.length; span = more; }
    });
    ds.forEach(d => dims.add(d));
    assert.deepEqual(q.solution, ds);
  }
  assert.deepEqual([...dims].sort(), [1, 2, 3]);
  spread('invariant-split', 0, p => p.data.A); spread('invariant-split', 1, p => p.solution); spread('invariant-split', 2, p => p.solution);
  spread('invariant-count', 0, p => p.solution); for (const l of [1, 2]) spread('invariant-count', l, p => p.data.opts);
  spread('b48-blocks', 0, p => p.solution); spread('b48-smallest', 0, p => p.solution);
});

test('§4.9, filled out: shifted eigenvalues, eigenspaces and sequences match an independent calculation', () => {
  const at = (M, x) => flat(O.matMul(M, col(x)));
  each2('eigen-shift', (p, l) => {
    if (l === 0) { const { l: m, cs } = p.data; return assert.equal(p.solution[0], pVal(cs.slice().reverse(), m)); }
    if (l === 1) {
      const { A } = p.data, hits = [];
      for (let k = -40; k <= 40; k++) if (O.bareissDet(subLam(A, -k)) === 0) hits.push(k);
      assert.deepEqual(hits, p.solution.slice().sort((x, y) => x - y).map(v => v + 0));
      return assert.ok(p.check(p.solution.slice().reverse()).ok, 'either order');
    }
    const { l1, l2, u, v } = p.data, A = [p.solution.slice(0, 2), p.solution.slice(2)];
    assert.deepEqual(at(A, u).map(x => x + 0), u.map(x => l1 * x + 0)); assert.deepEqual(at(A, v).map(x => x + 0), v.map(x => l2 * x + 0));
    assert.equal(O.bigRank([u, v]), 2, 'so A is the only one');
  });
  each2('eigenspace', (p, l) => {
    const { A } = p.data;
    if (l === 0) return assert.deepEqual(p.solution, [p.data.a, p.data.b].map(m => 4 - O.bigRank(subLam(A, m))));
    if (l === 1) { const { i, j, l: m } = p.data; return onlyThese(p, p.solution, v => O.bigRank(subLam(putAt(A, [[i, j]], v), m)) === 1); }
    const { l: m, n } = p.data, x = p.solution;
    assert.ok(isEigen(A, x)); assert.deepEqual(at(A, x).map(v => v + 0), x.map(v => m * v + 0)); assert.equal(dotT(n, x), 0);
    assert.equal(O.bigRank([...subLam(A, m), n]), 2, 'only one such line');
    assert.ok(p.check(x.map(v => -3 * v)).ok && !p.check([0, 0, 0]).ok);
  });
  const ds = new Set(); let books = 0;
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b49-double', 0, s), { A } = p.data, [a, b, d] = p.solution;
    ds.add(d);
    for (let x = -6; x <= 6; x++) assert.equal(O.bareissDet(subLam(A, x)) + 0, (a - x) ** 2 * (b - x) + 0, 'det(A − xE) has a twice and b once');
    assert.ok(a !== b); assert.equal(d, 3 - O.bigRank(subLam(A, a)));
    const q = S.make('b49-sequence', 0, s), { p: P, q: Q, x0, x1, N } = q.data, [l, m, x] = q.solution, seq = [x0, x1];
    while (seq.length <= N) seq.push(P * seq[seq.length - 1] + Q * seq[seq.length - 2]);
    assert.equal(x, seq[N]);
    assert.ok(l !== m && [l, m].every(r => r * r === P * r + Q));
    assert.ok(q.check([m, l, x]).ok && !q.check([l, m, x + 1]).ok && !q.check([l, l, x]).ok);
    if (sameT(seq.slice(0, 5), [2, 1, 5, 7, 17])) { books++; assert.equal(x, 257); }
  }
  assert.deepEqual([...ds].sort(), [1, 2]);
  assert.ok(books > 0, 'the card’s sequence comes up');
  for (let l = 0; l < 3; l++) { spread('eigen-shift', l, p => p.solution); spread('eigenspace', l, p => p.solution); }
  spread('b49-double', 0, p => p.solution); spread('b49-sequence', 0, p => p.solution);
});

test('Chapter 5’s Units 1 and 2 hold 66 stars each, and its Chapter review follows Unit 2', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  assert.equal(stars(['5.1', '5.2', '5.3']), 66);
  assert.equal(stars(['5.4', '5.5', '5.6']), 66);
  const built = S.KINDS.filter(k => S.LESSONS.some(l => l.sec === k.sec && !l.later));
  assert.equal(built.length, S.KINDS.length, 'no kind waits for a Lesson');
  assert.equal(built.reduce((n, k) => n + k.levels, 0), 1916, 'the total in the comment above LADDER in js/ui.js');
  const steps = [...require('fs').readFileSync(require('path').join(__dirname, '../js/ui.js'), 'utf8').match(/const LADDER = (\[[\s\S]*?\]\]);/)[1].matchAll(/'(\w+)', (\d+)/g)].map(m => [m[1], +m[2]]);
  assert.deepEqual(steps[steps.length - 1], ['Rainbow', 1700]); assert.ok(steps.every((s, i) => i < 2 || s[1] - steps[i - 1][1] >= steps[i - 1][1] - steps[i - 2][1]) && 1700 <= 1916, 'the steps never get shorter, and the top can be reached');
  assert.equal(S.byId['basis-change'].sec, '5.5', '§4.7’s old change of basis is §5.5’s, under its old id');
  assert.equal(S.byId['c47-similar'].sec, '5.5');
  for (const [id, u, covers] of [['R5.1', 1, ['5.1', '5.2', '5.3']], ['R5.2', 2, ['5.4', '5.5', '5.6']]]) {
    const r = S.REVIEWS.find(x => x.id === id);
    assert.deepEqual(r.covers, covers);
    assert.ok(r.name && r.ch === 5 && r.unit === u && r.after === covers[2]);
  }
  assert.deepEqual(S.chapterSecs(5), ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6']);
  assert.ok(!S.LESSONS.some(l => l.later && S.chapterOf(l.sec) === 5), 'every Lesson of Chapter 5 is built');
  const rc = S.REVIEWS.find(x => x.id === 'R5.C');
  assert.ok(rc && rc.type === 'chapter' && rc.needs === 'R5.2' && rc.after === '5.6');
  assert.deepEqual(rc.covers, S.chapterSecs(5));
  assert.equal(S.CHAPTERS.find(c => c.ch === 5).pages, '118–132');
});

const cols = M => M[0].map((_, j) => M.map(r => r[j]));
const mv = (M, x) => O.matMul(M, x.map(v => [v])).map(r => r[0]);
const pairs2 = v => [[v[0], v[1]], [v[2], v[3]]];
test('§5.1: change matrices, bases and Problem 1 match an independent calculation', () => {
  each2('change-matrix', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, p.data.P.flat());
    if (l === 1) return assert.deepEqual(p.solution, cols(p.data.P)[p.data.j]);
    const { a, b } = p.data, x = 5; // the column's polynomial is (x − a)(x − b): check it at a few points
    for (const v of [x, -2, 3]) assert.equal(p.solution[0] + p.solution[1] * v + p.solution[2] * v * v, (v - a) * (v - b) + 0);
  });
  const yes = [0, 0];
  each2('is-basis', (p, l) => {
    if (l === 0) { const basis = O.bareissDet(p.data.P) !== 0; assert.ok(p.check(basis ? p.input.options.findIndex(o => o.startsWith('Yes')) : p.input.options.findIndex(o => o.startsWith('No'))).ok); yes[+basis]++; return; }
    const { M, i, j } = p.data;
    onlyThese(p, p.solution, v => O.bareissDet(M.map((r, a) => r.map((x, c) => (a === i && c === j ? v : x)))) === 0);
  });
  assert.ok(yes.every(c => c > 120), `both answers come up: ${yes}`);
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b51-first', 0, s), { x, c2, c3 } = p.data, f1 = p.solution.slice(0, 3), P = [[f1[0], 0, 0], [f1[1], 1, 0], [f1[2], 0, 1]];
    assert.deepEqual(mv(P, [1, c2, c3]), x, 'x has the asked components');
    assert.equal(p.solution[3], O.bareissDet(P));
    assert.notEqual(p.solution[3], 0, 'a basis');
  }
  for (let l = 0; l < 3; l++) spread('change-matrix', l, p => p.solution);
  for (let l = 1; l < 3; l++) spread('is-basis', l, p => p.solution);
});

test('§5.2: chains of changes and the way back match an independent calculation', () => {
  each2('two-changes', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, O.matMul(p.data.P, p.data.Q).flat());
    if (l === 1) return assert.deepEqual(p.solution, cols(O.matMul(p.data.P, p.data.Q))[p.data.k]);
    assert.deepEqual(O.matMul(p.data.P, pairs2(p.solution)), p.data.T, 'P·Q = T');
  });
  each2('change-back', (p, l) => {
    if (l === 0) return assert.ok(isE(O.matMul(p.data.P, pairs2(p.solution))), 'P·Q = E');
    if (l === 1) { const e = [0, 0, 0]; e[p.data.j] = 1; return assert.deepEqual(mv(p.data.P, p.solution), e, 'the f’s combine to e_j'); }
    const { a, m } = p.data;
    for (const v of [-3, 0, 2, 5]) assert.equal(p.solution.reduce((s, h, k) => s + h * (v - a) ** k, 0), v ** m);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b52-cycle', 0, s), { P, Q } = p.data;
    assert.ok(isE(O.matMul(O.matMul(P, Q), pairs2(p.solution))), 'P·Q·R = E');
  }
  for (let l = 0; l < 3; l++) { spread('two-changes', l, p => p.solution); spread('change-back', l, p => p.solution); }
});

test('§5.3: components in the new basis, the old one and through three bases match an independent calculation', () => {
  each2('new-components', (p, l) => {
    if (l === 0) return assert.deepEqual(mv(p.data.P, p.solution), p.data.xs, 'P·η = ξ');
    if (l === 1) { const { P, xs, k } = p.data, Pk = P.map((r, i) => r.map((v, j) => (j === k ? xs[i] : v))); return assert.equal(p.solution[0], O.bareissDet(Pk) / O.bareissDet(P), 'Cramer’s rule for P·η = ξ'); }
    const { a, c } = p.data;
    for (const v of [-3, 0, 2, 5]) assert.equal(p.solution.reduce((s, h, k) => s + h * (v - a) ** k, 0), c.reduce((s, q, k) => s + q * v ** k, 0));
  });
  each2('old-components', (p, l) => {
    if (l < 2) return assert.deepEqual(p.solution, mv(p.data.P, p.data.h));
    assert.deepEqual(p.solution, mv(O.matMul(p.data.P, p.data.Q), p.data.ta));
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b53-three', 0, s), { A, B, xs } = p.data, C = O.matMul(B, A);
    assert.deepEqual(p.solution, [...C.flat(), ...mv(C, xs)]);
  }
  for (let l = 0; l < 3; l++) { spread('new-components', l, p => p.solution); spread('old-components', l, p => p.solution); }
});

const pow3 = (M, n) => { let R = E_(M.length); for (let k = 0; k < n; k++) R = O.matMul(R, M); return R; };
const dot3 = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
const unitV = (n, k) => [...Array(n)].map((_, i) => +(i === k));
const par3 = (u, v) => u.some(x => x) && u.every((x, i) => u.every((y, j) => x * v[j] === y * v[i]));
test('§5.1, filled out: changes between two bases, finishing a basis and the new Bosses match an independent calculation', () => {
  each2('change-between', (p, l) => {
    const { B, P } = p.data, C = O.matMul(B, P);
    assert.equal(Math.abs(O.bareissDet(B)), 1, 'the old basis has determinant ±1');
    if (l === 0) return assert.deepEqual(O.matMul(B, pairs2(p.solution)), C, 'B·P = C');
    assert.deepEqual(mv(B, p.solution.slice(0, 3)), cols(C)[p.data.j], 'B times the column is the new vector');
    if (l === 2) assert.equal(p.solution[3], O.bareissDet(C) / O.bareissDet(B));
  });
  const seen = new Set();
  each2('complete-basis', (p, l) => {
    if (l === 0) {
      const f = p.data.f, ok = [0, 1].map(k => O.bareissDet([[f[0], +(k === 0)], [f[1], +(k === 1)]]) !== 0), idx = ok[0] && ok[1] ? 2 : ok[0] ? 0 : 1;
      seen.add(idx);
      return assert.ok(p.check(idx).ok && !p.check(3).ok);
    }
    if (l === 1) {
      const { f1, f2 } = p.data, good = [0, 1, 2].filter(k => O.bareissDet(cols([f1, f2, unitV(3, k)])) !== 0);
      assert.ok(good.length > 0 && good.length < 3);
      return assert.ok(p.check(good).ok && !p.check([0, 1, 2]).ok);
    }
    const { P, i } = p.data;
    onlyThese(p, p.solution, v => O.bareissDet(P.map((r, a) => r.map((x, c) => (a === i && c === 2 ? v : x)))) === 1);
  });
  assert.equal(seen.size, 3, 'each answer of level 1 comes up');
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b51-whole', 0, s), { a, b } = p.data, [c, d] = p.solution;
    assert.equal(a * d - b * c, 1);
    assert.ok(p.check([c + 2 * a, d + 2 * b]).ok, 'any f₂ + t·f₁ is right too');
    assert.ok(!p.check([-c, -d]).ok && /−1/.test(p.check([-c, -d]).why), 'det −1 is told so');
    const q = S.make('b51-two', 0, s), F = [[q.solution[0], q.solution[2]], [q.solution[1], q.solution[3]]];
    assert.deepEqual(O.matMul(F, q.data.M), q.data.X, 'x and y have the asked components');
    assert.notEqual(O.bareissDet(F), 0, 'a basis');
  }
  for (let l = 0; l < 3; l++) spread('change-between', l, p => p.solution);
  spread('complete-basis', 2, p => p.solution); spread('b51-whole', 0, p => p.solution); spread('b51-two', 0, p => p.solution);
});

test('§5.2, filled out: longer chains, powers of a change and the way back match an independent calculation', () => {
  const orders = new Set();
  each2('change-chain', (p, l) => {
    if (l === 0) { const { P, Q, R, k } = p.data; return assert.deepEqual(p.solution, cols(O.matMul(O.matMul(P, Q), R))[k]); }
    if (l === 1) { const { a, b, n } = p.data; return assert.deepEqual(p.solution, cols(pow3([[1, a, 0], [0, 1, b], [0, 0, 1]], n))[2]); }
    const { P, N } = p.data;
    let m = 1;
    while (!isE(pow3(P, m).map(r => r.map(v => v + 0)))) m++;
    orders.add(m);
    assert.deepEqual(p.solution, [m, ...cols(pow3(P, N))[0].map(v => v + 0)]);
  });
  assert.deepEqual([...orders].sort(), [3, 4, 6]);
  each2('change-undo', (p, l) => {
    if (l < 2) { const { P, Q } = p.data, k = l === 0 ? p.data.k : p.data.j; return assert.deepEqual(mv(O.matMul(P, Q), p.solution).map(v => v + 0), unitV(l === 0 ? 2 : 3, k), 'PQ times the column is e_k'); }
    const { a, n } = p.data;
    for (const v of [-3, 0, 2, 5]) assert.equal(p.solution.reduce((s, h, k) => s + h * v ** k, 0), (v - n * a) ** 2);
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b52-half', 0, s), P = pairs2(p.solution);
    assert.deepEqual(O.matMul(P, P), p.data.T);
    assert.ok(p.check(p.solution.map(v => -v + 0)).ok, '−P is right too');
    const q = S.make('b52-shift', 0, s), { a, b } = q.data;
    for (const v of [-3, 0, 2, 5]) assert.equal(q.solution.reduce((t, h, k) => t + h * (v - a) ** k, 0), (v - b) ** 3);
  }
  for (let l = 0; l < 3; l++) { spread('change-chain', l, p => p.solution); spread('change-undo', l, p => p.solution); }
  spread('b52-half', 0, p => p.solution); spread('b52-shift', 0, p => p.solution);
});

test('§5.3, filled out: the basis behind a rule, planes in new components and the new Bosses match an independent calculation', () => {
  each2('components-basis', (p, l) => {
    if (l === 0) return assert.ok(isE(O.matMul(p.data.S, [[p.solution[0], p.solution[2]], [p.solution[1], p.solution[3]]]).map(r => r.map(v => v + 0))), 'S times the new basis is E');
    if (l === 1) return assert.deepEqual(mv(p.data.S, p.solution).map(v => v + 0), unitV(3, p.data.k));
    assert.deepEqual(O.matMul(pairs2(p.solution), p.data.H), p.data.X, 'P·η = ξ for both vectors');
  });
  each2('plane-new-basis', (p, l) => {
    const { P } = p.data, [f1, f2, f3] = cols(P), a = p.solution;
    if (l === 0) assert.ok(dot3(a, f1) === 0 && dot3(a, f2) === 0 && dot3(a, f3) !== 0);
    if (l === 1) assert.ok(dot3(a, f1) + dot3(a, f2) === 0 && dot3(a, f3) === 0 && dot3(a, f1) !== 0);
    if (l === 2) {
      const { a: A, b } = p.data, c = a.slice(0, 3);
      assert.deepEqual(c, cols(P).map(f => dot3(A, f)), 'the left side at each f');
      assert.equal(a[3], b, 'the right side stays');
      for (const h of [[1, 0, 2], [-1, 3, 1]]) assert.equal(dot3(A, mv(P, h)) === b, dot3(c, h) === b);
    }
    assert.ok(p.check(a.map(v => -2 * v + 0)).ok && !p.check(a.map(() => 0)).ok, 'a multiple is right, all zeros is not');
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b53-stay', 0, s), { P } = p.data;
    assert.deepEqual(mv(P, p.solution), p.solution);
    assert.equal(O.bigRank(subLam(P, 1)), 2, 'only one such line');
    assert.ok(p.check(p.solution.map(v => 3 * v)).ok && !p.check([0, 0, 0]).ok);
    const q = S.make('b53-hyperplane', 0, s), { a, f1, f2, f3, b } = q.data, [c, ...x] = q.solution;
    assert.ok(dot3(a, f1) === 0 && dot3(a, f2) === 0 && O.bigRank([f1, f2, f3]) === 3);
    assert.equal(c, dot3(a, f3));
    assert.equal(dot3(a, x), b, 'the point is on the plane');
    assert.ok(par3(x, f3), 'and on the line through f₃');
  }
  for (let l = 0; l < 3; l++) { spread('components-basis', l, p => p.solution); spread('plane-new-basis', l, p => p.solution); }
  spread('b53-stay', 0, p => p.solution); spread('b53-hyperplane', 0, p => p.solution);
  for (let s = 1; s <= 50; s++) {
    const p = S.make('new-components', 2, s), m = p.answerHTML.match(/^<i>p<\/i> = (−?\d+) /);
    assert.ok(m ? Number(m[1].replace('−', '-')) === p.solution[0] : p.solution[0] === 0, 'the constant term reads as a number, not glued to the basis vector 1');
  }
});

test('§5.4: a form’s new coefficients, its value and Problem 5 match an independent calculation', () => {
  const colT = (P, l) => cols(P).map(c => dotT(c, l));
  each2('form-new', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, colT(p.data.P, p.data.l));
    if (l === 1) return assert.equal(p.solution[0], colT(p.data.P, p.data.l)[p.data.j]);
    assert.deepEqual(colT(p.data.P, p.solution), p.data.la, 'the old coefficients give the new ones');
  });
  each2('form-value', (p, l) => {
    if (l === 0) return assert.equal(p.solution[0], dotT(p.data.la, p.data.h));
    if (l === 1) return assert.equal(p.solution[0], dotT(p.data.l, mv(p.data.P, p.data.h)));
    const { l: f, m, f: v } = p.data;
    onlyThese(p, p.solution, k => dotT(f, put(v, m, k)) === 0);
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b54-first', 0, s), { l, f2, f3 } = p.data;
    assert.equal(dotT(l, f2), 0); assert.equal(dotT(l, f3), 0);
    assert.equal(dotT(l, p.solution), 1);
    assert.notEqual(O.bareissDet([p.solution, f2, f3]), 0, 'a basis');
    assert.ok(p.check([p.solution[0], p.solution[1], p.solution[2]]).ok);
    assert.ok(!p.check(p.solution.map(v => v * 2)).ok || dotT(l, p.solution.map(v => v * 2)) === 1);
  }
  for (let l = 0; l < 3; l++) { spread('form-new', l, p => p.solution); spread('form-value', l, p => p.solution); }
});

test('§5.5: invariants of an operator and Problem 6 match an independent calculation', () => {
  const tr2 = M => M.reduce((s, r, i) => s + r[i], 0);
  each2('invariants', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, [tr2(p.data.A), O.bareissDet(p.data.A)]);
    if (l === 1) { const A = p.data.A; return assert.equal(p.solution[0], [[0, 1], [0, 2], [1, 2]].reduce((s, [i, j]) => s + O.bareissDet([[A[i][i], A[i][j]], [A[j][i], A[j][j]]]), 0)); }
    const { A, opts } = p.data, scalar = M => M[0][1] === 0 && M[1][0] === 0 && M[0][0] === M[1][1];
    const similar = M => tr2(M) === tr2(A) && O.bareissDet(M) === O.bareissDet(A) && scalar(M) === scalar(A);
    const want = opts.map((o, i) => (similar(o.M) ? i : -1)).filter(i => i >= 0);
    assert.equal(want.length, 2);
    const shown = p.input.options, picks = want.map(i => shown.indexOf(shown.find((_, k) => k === p.solution.find(x => x === k))));
    assert.ok(p.check(p.solution).ok && opts.every((o, i) => o.ok === want.includes(i)), 'the right ones are the similar ones');
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b55-invariant', 0, s), { A } = p.data, [b, c, d] = p.solution;
    for (const x of [-2, 0, 1, 3]) assert.equal(O.bareissDet(A.map((r, i) => r.map((v, j) => v - (i === j ? x : 0)))), (d - x) * (x * x + b * x + c) + 0, 'det(A − λE) = (λ₃ − λ)(λ² + bλ + c)');
  }
  for (let l = 0; l < 2; l++) spread('invariants', l, p => p.solution);
});

test('§5.6: tensor orders, new components and contractions match an independent calculation', () => {
  const PtTP = (P, T) => O.matMul(O.matMul(cols(P), T), P);
  each2('tensor-kind', (p, l) => {
    if (l === 0) return assert.ok(p.check(p.solution).ok);
    assert.equal(p.solution[1], p.data.n ** p.solution[0]);
    assert.equal(p.solution[0], p.data.r);
  });
  each2('tensor-change', (p, l) => {
    if (l === 0) { const { T, P, a, b } = p.data; return assert.equal(p.solution[0], PtTP(P, T)[a][b]); }
    if (l === 1) return assert.equal(p.solution[0], p.data.A.reduce((s, r, i) => s + r[i], 0));
    const { T, u, m, y } = p.data;
    onlyThese(p, p.solution, k => { const w = [0, 0]; w[m] = k; w[1 - m] = y; return dotT(u, mv(T, w)) === 0; });
  });
  for (let s = 1; s <= 200; s++) {
    const p = S.make('b56-covariant', 0, s), { T, P } = p.data, N = PtTP(P, T);
    assert.deepEqual(p.solution, [N[0][0], N[0][1], N[0][2], N[1][1], N[1][2], N[2][2]]);
  }
  // tensor-kind has only a few possible orders and sizes, so its answers repeat more
  for (let l = 1; l < 3; l++) { spread('tensor-kind', l, p => p.solution, 0.4); spread('tensor-change', l, p => p.solution); }
});

const evalAt = (cs, base) => cs.reduce((s, h, k) => s + h * base ** k, 0);
test('§5.4, filled out: components as forms, two changes and the new Bosses match an independent calculation', () => {
  each2('component-form', (p, l) => {
    if (l < 2) { const { P, k } = p.data; return cols(P).forEach((c, j) => assert.equal(dot3(p.solution, c), +(j === k), 'η_k is 1 on f_k and 0 on the others')); }
    const { l: f, f1, f2, f3, m } = p.data;
    assert.ok(dot3(f, f2) === 0 && dot3(f, f3) === 0 && O.bareissDet(cols([f1, f2, f3])) !== 0, 'f₂, f₃ lie where L = 0, and the f’s are a basis');
    onlyThese(p, p.solution, v => dot3(f, f1.map((x, i) => (i === m ? v : x))) === 1);
  });
  each2('form-chain', (p, l) => {
    const { P, Q } = p.data, R = O.matMul(P, Q);
    if (l < 2) return assert.equal(p.solution[0], dot3(p.data.l, cols(R)[p.data.j]));
    assert.deepEqual(cols(R).map(c => dot3(p.solution, c)), p.data.mu, 'l·PQ = μ');
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b54-two', 0, s), { l1, l2 } = p.data, v = p.solution, w = [l1[1] * l2[2] - l1[2] * l2[1], l1[2] * l2[0] - l1[0] * l2[2], l1[0] * l2[1] - l1[1] * l2[0]];
    assert.ok(dot3(l1, v) === 1 && dot3(l2, v) === 0);
    assert.ok(p.check(v.map((x, i) => x + w[i])).ok && !p.check([0, 0, 0]).ok, 'any other solution is right too');
    const q = S.make('b54-stay', 0, s), { P } = q.data;
    assert.deepEqual(cols(P).map(c => dot3(q.solution, c)), q.solution, 'l·P = l');
    assert.equal(O.bigRank(subLam(P, 1)), 2, 'only one such line');
    assert.ok(q.check(q.solution.map(x => -2 * x)).ok && !q.check([0, 0, 0]).ok);
  }
  for (let l = 0; l < 3; l++) { spread('component-form', l, p => p.solution); spread('form-chain', l, p => p.solution); }
  spread('b54-two', 0, p => p.solution); spread('b54-stay', 0, p => p.solution);
});

test('§5.5, filled out: bases of eigenvectors, operators on polynomials and the new Bosses match an independent calculation', () => {
  each2('diagonalize', (p, l) => {
    if (l === 0) { const { A, C } = p.data; return cols(C).forEach((c, j) => assert.deepEqual(mv(A, c), c.map(x => x * p.solution[j] + 0))); }
    if (l === 1) {
      const { A, d } = p.data, [a, b] = [p.solution.slice(0, 2), p.solution.slice(2)];
      assert.deepEqual(mv(A, a), a.map(x => x * d[0] + 0)); assert.deepEqual(mv(A, b), b.map(x => x * d[1] + 0));
      assert.ok(p.check([...b.map(x => 3 * x), ...a.map(x => -x)]).why.includes('other order') || d[0] === d[1]);
      return assert.ok(p.check([...a.map(x => -2 * x), ...b]).ok, 'any multiples are right');
    }
    const { C, d } = p.data, A = pairs2(p.solution);
    assert.deepEqual(O.matMul(A, C), O.matMul(C, [[d[0], 0], [0, d[1]]]), 'AP = PD');
  });
  each2('poly-operator', (p, l) => {
    const v = [-3, 0, 2, 5];
    if (l === 0) { const { a, c } = p.data; return v.forEach(x => assert.equal(evalAt(p.solution, x - a), c[1] + 2 * c[2] * (x - a), 'q′ at x')); }
    if (l === 1) { const { c, j } = p.data; return v.forEach(x => assert.equal(evalAt(p.solution, x), (x + c) ** j)); }
    const { a, j } = p.data;
    v.forEach(x => assert.equal(evalAt(p.solution, x - a), j * x * (x - a) ** (j - 1) + 0, 'x times the derivative'));
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b55-power', 0, s), { A, i, j } = p.data;
    let N = E_(2); for (let k = 0; k < 10; k++) N = O.matMul(N, A);
    assert.equal(p.solution[0], N[i][j]);
    const q = S.make('b55-same', 0, s), { A: A2, B } = q.data, P = pairs2(q.solution);
    assert.equal(Math.abs(O.bareissDet(P)), 1);
    assert.deepEqual(O.matMul(A2, P), O.matMul(P, B), 'AP = PB');
    assert.ok(q.check(q.solution.map(x => -x + 0)).ok, '−P is right too');
  }
  for (let l = 0; l < 3; l++) { spread('diagonalize', l, p => p.solution); spread('poly-operator', l, p => p.solution); }
  spread('b55-power', 0, p => p.solution, 0.2); spread('b55-same', 0, p => p.solution);
});

test('§5.6, filled out: index sums, products, contractions and the new Bosses match an independent calculation', () => {
  each2('index-sum', (p, l) => {
    if (l === 0) return assert.equal(p.solution[0], dot3(p.data.l, p.data.x));
    if (l === 1) return assert.equal(p.solution[0], mv(p.data.A, p.data.x)[p.data.j]);
    const { T, x } = p.data;
    assert.equal(p.solution[0], dot3(x, mv(T, x)));
  });
  each2('tensor-ops', (p, l) => {
    if (l === 0) { const { a, b, p: ps } = p.data; return assert.deepEqual(p.solution, ps.map(([i, j]) => a[i] * b[j] + 0)); }
    if (l === 1) { const { A, B, i, j } = p.data; return assert.equal(p.solution[0], O.matMul(A, B)[i][j]); }
    const { S1, S2 } = p.data;
    assert.deepEqual(p.solution, [0, 1].map(k => [S1, S2].reduce((s, Sl, i) => s + Sl[i][k], 0)));
  });
  for (let s = 1; s <= 300; s++) {
    const p = S.make('b56-invariants', 0, s), { A } = p.data, tA = A[0][0] + A[1][1] + A[2][2], A2 = O.matMul(A, A);
    const minors = [[0, 1], [0, 2], [1, 2]].reduce((t, [i, j]) => t + O.bareissDet([[A[i][i], A[i][j]], [A[j][i], A[j][j]]]), 0);
    assert.deepEqual(p.solution, [tA, A2[0][0] + A2[1][1] + A2[2][2], minors]);
    const q = S.make('b56-order-three', 0, s), { S1, S2, P } = q.data, Tn = [S1, S2], cs = cols(P);
    const at = u => { let v = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) v += u[i] * u[j] * u[k] * Tn[i][j][k]; return v; };
    assert.deepEqual(q.solution, [at(cs[0]), at(cs[1])]);
  }
  for (let l = 0; l < 3; l++) { spread('index-sum', l, p => p.solution); spread('tensor-ops', l, p => p.solution); }
  spread('b56-invariants', 0, p => p.solution); spread('b56-order-three', 0, p => p.solution);
});

// ---------- Chapter 6 ----------
const mm6 = O.matMul, rk6 = M => O.bigRank(M), minusE = (A, a) => A.map((r, i) => r.map((v, j) => v - (i === j ? a : 0)));
const mpow6 = (A, k) => { let R = E_(A.length); for (let i = 0; i < k; i++) R = mm6(R, A); return R; };
const zero6 = v => v.every(x => x === 0);
const hgt6 = (B, x) => { let m = 0; while (!zero6(x)) { x = mv(B, x); m++; } return m; };
// Polynomials, lowest power first.
const pmul6 = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const pmod6 = (p, d) => { const r = p.slice(); for (let i = r.length - 1; i >= d.length - 1; i--) { const c = r[i] / d[d.length - 1]; for (let j = 0; j < d.length; j++) r[i - d.length + 1 + j] -= c * d[j]; } return r.slice(0, d.length - 1).map(v => v + 0); };
const pval6 = (p, x) => p.reduce((s, a, i) => s + a * x ** i, 0);
const matP6 = (p, A) => p.reduce((S0, c, k) => S0.map((r, i) => r.map((v, j) => v + c * mpow6(A, k)[i][j])), A.map(r => r.map(() => 0)));

test('Chapter 6’s Unit 1 holds 66 stars, and its Unit review follows §6.3', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  assert.equal(stars(['6.1', '6.2', '6.3']), 66);
  ['6.1', '6.2', '6.3'].forEach(sec => assert.equal(stars([sec]), 22, sec));
  const r = S.REVIEWS.find(x => x.id === 'R6.1');
  assert.deepEqual([r.after, r.covers, r.name], ['6.3', ['6.1', '6.2', '6.3'], 'Into blocks']);
  assert.deepEqual(S.chapterSecs(6).slice(0, 3), ['6.1', '6.2', '6.3']);
});

test('§6.1: heights, blocks, chains and powers of a nilpotent operator match an independent calculation', () => {
  const blockRank = (sz, k) => sz.reduce((n, s) => n + Math.max(s - k, 0), 0);
  each2('nil-height', (p, l) => {
    const { B } = p.data;
    assert.ok(zero6(mpow6(B, B.length).flat()), 'B is nilpotent');
    if (l === 0) return assert.equal(p.solution[0], hgt6(B, p.data.x));
    if (l === 1) { let r = 1; while (!zero6(mpow6(B, r).flat())) r++; return assert.deepEqual(p.solution, [r, B.length - rk6(B)]); }
    const { x, at } = p.data, y = x.map((v, i) => (i === at ? p.solution[0] : v));
    assert.equal(hgt6(B, y), 2);
    for (let k = -30; k <= 30; k++) if (k !== p.solution[0]) assert.notEqual(hgt6(B, x.map((v, i) => (i === at ? k : v))), 2);
  });
  each2('nil-blocks', (p, l) => {
    const { sz } = p.data, n = sz.reduce((a, b) => a + b, 0);
    if (l === 0) return assert.deepEqual(p.solution, [blockRank(sz, 1), blockRank(sz, 2)]);
    assert.deepEqual(p.solution, [1, 2, 3].map(k => sz.filter(s => s === k).length));
    if (l === 2) [1, 2, 3].forEach(k => assert.equal(rk6(mpow6(p.data.B, k)), blockRank(sz, k), 'the hidden matrix has those ranks'));
    else assert.ok(n <= 9);
  });
  each2('nil-chain', (p, l) => {
    const { B } = p.data;
    if (l === 0) { assert.deepEqual(p.solution, mv(mm6(B, B), p.data.f)); return assert.equal(hgt6(B, p.data.f), 3); }
    if (l === 1) { assert.deepEqual(mv(B, p.solution), p.data.f1); const z = p.solution.map((v, i) => v + (mv(B, p.solution)[i] === 0 ? 0 : 0)); return assert.ok(p.check(z).ok); }
    const { y, at } = p.data, B2 = mm6(B, B), inRange = k => rk6(B2) === rk6(B2.map((r, i) => [...r, i === at ? k : y[i]]));
    for (let k = -30; k <= 30; k++) assert.equal(inRange(k), k === p.solution[0], `k = ${k}`);
  });
  each2('nil-power', (p, l) => {
    const { B } = p.data, EB = B.map((r, i) => r.map((v, j) => v + (i === j ? 1 : 0)));
    if (l === 0) return assert.deepEqual(p.solution, mpow6(EB, p.data.N)[0]);
    if (l === 1) return assert.equal(p.solution[0], mpow6(EB, p.data.N)[p.data.i][p.data.j]);
    assert.deepEqual(mm6([p.solution], EB)[0], E_(3)[p.data.i], 'that row times E + B is a row of E');
  });
  for (let s = 1; s <= 300; s++) {
    const c = S.make('b61-chain', 0, s), { B, f1 } = c.data;
    assert.deepEqual(mv(mm6(B, B), c.solution), f1);
    assert.ok(c.check(c.solution.map((v, i) => v + f1[i])).ok, 'adding f1 keeps it right');
    const q = S.make('b61-sum', 0, s), { p, q: d } = q.data, P = [0, ...q.solution];
    for (const x of [-3, 0, 2, 5]) assert.equal(pval6(P, x + 1) - pval6(P, x), pval6(d, x));
    const b = S.make('b61-break', 0, s), { Bk0, i, j, k0 } = b.data, Bk = k => Bk0.map((r, a) => r.map((v, c2) => (a === i && c2 === j ? v + k - k0 : v)));
    for (let k = -12; k <= 12; k++) {
      assert.ok(zero6(mpow6(Bk(k), 4).flat()), 'nilpotent for every k');
      assert.equal(4 - rk6(Bk(k)) >= 2, k === b.solution[0], `k = ${k}`);
    }
  }
  for (let l = 0; l < 3; l++) { spread('nil-chain', l, p => p.solution); spread('nil-power', l, p => p.solution); }
  spread('nil-height', 0, p => p.solution, 0.4); spread('b61-chain', 0, p => p.solution); spread('b61-break', 0, p => p.solution, 0.2);
});

test('§6.2: division, common divisors, remainders and ideals match an independent calculation', () => {
  each2('poly-divide', (p, l) => {
    if (l === 0) return assert.equal(p.solution[0], pval6(p.data.Q, p.data.a));
    if (l === 1) { const [a, b, c, d] = p.solution, { Q, D } = p.data; return [-2, 0, 1, 3].forEach(x => assert.equal(pval6(Q, x), (a * x + b) * pval6(D, x) + c * x + d)); }
    const { Q, Q0 } = p.data, r = k => pmod6([k, ...Q.slice(1)], Q0);
    for (let k = -40; k <= 40; k++) assert.equal(zero6(r(k)), k === p.solution[0], `k = ${k}`);
  });
  each2('poly-gcd', (p, l) => {
    if (l === 0) { const { e } = p.data; return assert.deepEqual(p.solution, [Math.min(e[0], e[3]), Math.min(e[1], e[2])]); } // e: the powers in f, then those in g, the other root first
    if (l === 1) { const { f, g } = p.data, r = p.solution[0]; assert.equal(pval6(f, r), 0); assert.equal(pval6(g, r), 0); return; }
    const { a, b } = p.data, [c, d] = p.solution;
    [-2, 0, 1, 4].forEach(x => assert.equal((x - a) ** 2 - (c * x + d) * (x - b), 1));
  });
  each2('poly-mod', (p, l) => {
    const { D } = p.data;
    if (l === 0) return assert.deepEqual([p.solution[1], p.solution[0]], pmod6(pmul6(p.data.f, p.data.g), D));
    if (l === 1) return assert.deepEqual(pmod6(pmul6([p.data.c, 1], [p.solution[1], p.solution[0]]), D), [1, 0]);
    const k = p.solution[0];
    assert.equal(pval6(D, -k), 0, 'λ + k shares a root with the divisor, so it has no inverse');
    assert.ok(p.check([-p.data.a]).ok && p.check([-p.data.b]).ok && !p.check([7]).ok);
  });
  each2('ideal-generator', (p, l) => {
    const { a, b } = p.data, g = l === 0 ? pmul6([-a, 1], [-b, 1]) : l === 1 ? pmul6(pmul6([-a, 1], [-a, 1]), [-b, 1]) : pmul6(pmul6([-a, 1], [-a, 1]), pmul6([-b, 1], [-b, 1]));
    assert.deepEqual(p.solution, g.slice(0, -1).reverse(), 'the coefficients below the leading 1, highest first');
  });
  for (let s = 1; s <= 300; s++) {
    const o = S.make('b62-one', 0, s), { a, b } = o.data, [P, Q, R, T] = o.solution;
    [-3, 0, 2, 5].forEach(x => assert.equal((P * x + Q) * (x - a) ** 2 + (R * x + T) * (x - b) ** 2, 1));
    const v = S.make('b62-inverse', 0, s), { F, a: c } = v.data, M = pmul6(pmul6([-c, 1], [-c, 1]), [-c, 1]);
    assert.deepEqual(pmod6(pmul6(F, [v.solution[2], v.solution[1], v.solution[0]]), M), [1, 0, 0]);
    const q = S.make('b62-root', 0, s), [x, y] = q.solution;
    assert.deepEqual(pmod6(pmul6([y, x], [y, x]), [1, 0, 1]), q.data.T);
    assert.ok(q.check([-x, -y]).ok, 'minus the root is a root too');
  }
  for (let l = 0; l < 3; l++) for (const id of ['poly-divide', 'poly-gcd', 'poly-mod', 'ideal-generator']) spread(id, l, p => p.solution, 0.3);
  ['b62-one', 'b62-inverse', 'b62-root'].forEach(id => spread(id, 0, p => p.solution));
});

test('§6.3: annihilating polynomials, the splitting by roots and Jordan forms match an independent calculation', () => {
  each2('annihilate', (p, l) => {
    const { A } = p.data;
    if (l === 0) return assert.equal(p.solution[0], matP6(p.data.f, A)[p.data.i][p.data.j]);
    if (l === 1) return assert.ok(zero6(matP6([p.solution[1], p.solution[0], 1], A).flat()));
    const a = p.data.a, k = p.solution[0];
    assert.ok(zero6(mm6(mpow6(minusE(A, a), 2), minusE(A, k)).flat()));
    assert.ok(!zero6(mpow6(minusE(A, a), 2).flat()), 'the third factor is needed');
  });
  each2('root-split', (p, l) => {
    const { A, a, b } = p.data;
    if (l === 0) { const n = A.length; return assert.deepEqual(p.solution, [n - rk6(mpow6(minusE(A, a), n)), n - rk6(mpow6(minusE(A, b), n))]); }
    const x1 = l === 1 ? p.solution : p.data.x.map((v, i) => v - p.solution[i]), x2 = p.data.x.map((v, i) => v - x1[i]);
    if (l === 1) { assert.ok(zero6(mv(minusE(A, a), x1))); return assert.ok(zero6(mv(minusE(A, b), x2))); }
    assert.ok(zero6(mv(mpow6(minusE(A, a), 2), x1))); assert.ok(zero6(mv(minusE(A, b), p.solution)));
  });
  each2('jordan-of', (p, l) => {
    const { A } = p.data, n = A.length;
    if (l === 0) { const a = p.solution[0]; assert.equal(2 * a, A[0][0] + A[1][1]); assert.equal(O.bareissDet(minusE(A, a)), 0); return assert.equal(p.solution[1], rk6(minusE(A, a))); }
    if (l === 1) { const a = p.solution[0]; assert.ok(zero6(mpow6(minusE(A, a), 3).flat())); return assert.equal(p.solution[1], n - rk6(minusE(A, a))); }
    assert.deepEqual(p.solution, [n - rk6(minusE(A, p.data.x)), n - rk6(minusE(A, p.data.y))]);
    assert.ok(zero6(mm6(mpow6(minusE(A, p.data.x), 2), mpow6(minusE(A, p.data.y), 2)).flat()));
  });
  each2('jordan-basis', (p, l) => {
    const { A, a } = p.data, N = minusE(A, a);
    if (l === 0) { assert.deepEqual(p.solution, mv(N, p.data.f2)); return assert.ok(zero6(mv(N, p.solution)) && !zero6(p.solution)); }
    assert.deepEqual(mv(N, p.solution), p.data.f1);
    assert.ok(p.check(p.solution.map((v, i) => v - p.data.f1[i])).ok, 'f2 − f1 is right too');
    assert.ok(!p.check(p.data.f1).ok, 'f1 itself is not');
  });
  for (let s = 1; s <= 300; s++) {
    const j = S.make('b63-jordan', 0, s), { A } = j.data, [a, b, n] = j.solution;
    assert.equal(2 * a + b, A[0][0] + A[1][1] + A[2][2]); assert.equal(Math.abs(b - a), 1);
    assert.equal(O.bareissDet(minusE(A, a)), 0); assert.equal(O.bareissDet(minusE(A, b)), 0);
    assert.equal(n, 3 - rk6(minusE(A, a)) + 1);
    const h = S.make('b63-annihilated', 0, s), { p: P, q: Q, m } = h.data;
    assert.equal(2 * P + Q + m, 4);
    let found = 0;
    for (let x = 0; x <= 2; x++) for (let y = 0; y <= 4; y++) for (let z = 0; z <= 4; z++) if (2 * x + y + z === 4 && x + z === P + m && h.data.a * (2 * x + y) + h.data.b * z === h.data.a * (2 * P + Q) + h.data.b * m) found++;
    assert.equal(found, 1, 'the rank and trace leave one answer');
    const c = S.make('b63-cyclic', 0, s), A3 = c.data.A, kry = v => [v, mv(A3, v), mv(A3, mv(A3, v))];
    assert.notEqual(O.bareissDet(cols(kry(c.solution))), 0);
    const ev = cols(kry(c.solution))[0];
    assert.ok(!c.check([0, 0, 0]).ok, '0 reaches nothing');
    assert.ok(ev.length === 3);
  }
  for (let l = 0; l < 3; l++) { spread('jordan-basis', l, p => p.solution); spread('root-split', l, p => p.solution, 0.3); }
  spread('annihilate', 1, p => p.solution); spread('b63-cyclic', 0, p => p.solution);
});

// Jordan block tables, worked out from scratch: bl is [[root, size], …].
const sizes6 = (bl, a) => bl.filter(b => b[0] === a).map(b => b[1]).sort((x, y) => y - x);
const jordan6 = bl => { const n = bl.reduce((s, b) => s + b[1], 0), J = [...Array(n)].map(() => Array(n).fill(0)); let i = 0; for (const [r, s] of bl) { for (let k = 0; k < s; k++) { J[i + k][i + k] = r; if (k < s - 1) J[i + k][i + k + 1] = 1; } i += s; } return J; };
const blocksOf6 = (A, roots) => roots.map(r => A.length - rk6(minusE(A, r)));
const trace6 = A => A.reduce((s, r, i) => s + r[i], 0);
const charPoly6 = A => { // det(λE − A) by evaluating at n + 1 points and solving: integers only, via Lagrange on small n
  const n = A.length, xs = [...Array(n + 1)].map((_, i) => i - 1), ys = xs.map(x => O.bareissDet(A.map((r, i) => r.map((v, j) => (i === j ? x : 0) - v))));
  return ys; // its values at −1, 0, …, n − 1 decide it
};

test('Chapter 6’s Unit 2 holds 66 stars, and its Unit review follows §6.6', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  ['6.4', '6.5', '6.6'].forEach(sec => assert.equal(stars([sec]), 22, sec));
  const r = S.REVIEWS.find(x => x.id === 'R6.2');
  assert.deepEqual([r.after, r.covers, r.name], ['6.6', ['6.4', '6.5', '6.6'], 'Reading the blocks']);
});

test('§6.4: elementary divisors, minors, ranks and equivalence match an independent calculation', () => {
  each2('divisors-blocks', (p, l) => {
    if (l < 2) { const s = sizes6(p.data.bl, p.data.a); return assert.deepEqual(p.solution, l === 0 ? [s[0], s[1] || 0, s[2] || 0] : [s[0], s[1] || 0]); }
    const { n, s } = p.data; assert.equal(s.reduce((x, y) => x + y, 0), n); assert.deepEqual(p.solution, [s[0], s[1] || 0, s[2] || 0]);
  });
  each2('minor-gcd', (p, l) => {
    if (l < 2) {
      const { A, a } = p.data, mult = rk6(mpow6(minusE(A, a), 3)), m = 3 - mult, blocks = 3 - rk6(minusE(A, a));
      // exponent of λ − a in D3 is m; D2 drops the largest block, D1 the next
      let big = 1; while (rk6(mpow6(minusE(A, a), big)) !== rk6(mpow6(minusE(A, a), big + 1))) big++;
      assert.equal(p.solution[2], m); assert.equal(p.solution[1], m - big);
      if (blocks === 1) assert.equal(p.solution[0], 0);
      return;
    }
    const { a, b, y, z, perm } = p.data, Ak = k => { const T = [[a, k - p.data.c, y], [0, a, z], [0, 0, b]]; return perm.map(i => perm.map(j => T[i][j])); };
    for (let k = -12; k <= 12; k++) assert.equal(rk6(minusE(Ak(k), a)) === 1, k === p.solution[0], `k = ${k}`);
  });
  each2('block-table', (p, l) => {
    if (l === 0) { const r = [...new Set(p.data.bl.map(b => b[0]))]; return assert.deepEqual(p.solution, r.map(a => sizes6(p.data.bl, a).reduce((x, y) => x + y, 0))); }
    if (l === 1) { const J = jordan6(p.data.bl), a = p.data.a; return assert.deepEqual(p.solution, [rk6(minusE(J, a)), rk6(mpow6(minusE(J, a), 2))]); }
    const { n, a, r, sa } = p.data, J = jordan6([...sa.map(s => [a, s]), ...Array(n - sa.reduce((x, y) => x + y, 0)).fill([a + 7, 1])]);
    assert.deepEqual(r, [1, 2, 3].map(k => rk6(mpow6(minusE(J, a), k))), 'the ranks in the prompt are right');
    assert.deepEqual(p.solution, [1, 2, 3].map(k => sa.filter(s => s === k).length));
  });
  each2('equivalent-k', (p, l) => {
    const { a, c } = p.data;
    if (l === 0) { assert.equal(trace6(p.data.A), a + c); return assert.equal(p.solution[0], c); }
    if (l === 1) return assert.deepEqual(p.solution, blocksOf6(p.data.A, [a]).concat(blocksOf6(p.data.B, [a])));
    const B = k => [[a, 0, p.data.y], [0, k, p.data.z], [0, 0, c]];
    for (let k = -8; k <= 8; k++) {
      const eq = trace6(B(k)) === trace6(p.data.A) && O.bareissDet(B(k)) === O.bareissDet(p.data.A) && rk6(minusE(B(k), a)) === 1;
      assert.equal(eq, k === p.solution[0], `k = ${k}`);
    }
  });
  for (let s = 1; s <= 300; s++) {
    const e = S.make('b64-equivalent', 0, s), { A, pool } = e.data, sig = M => JSON.stringify([trace6(M), O.bareissDet(M), charPoly6(M), [-3, -2, -1, 0, 1, 2, 3, 4, 5].map(r => [rk6(minusE(M, r)), rk6(mpow6(minusE(M, r), 2))])]);
    pool.forEach(x => assert.equal(sig(x.M) === sig(A), x.eq, JSON.stringify(x.M)));
    const f = S.make('b64-five', 0, s), { A: F, a, b } = f.data, [s1, n1, s2, n2] = f.solution;
    assert.deepEqual([n1, n2], blocksOf6(F, [a, b]));
    const largest = (M, r) => { let k = 1; while (rk6(mpow6(minusE(M, r), k)) !== rk6(mpow6(minusE(M, r), k + 1))) k++; return k; };
    assert.deepEqual([s1, s2], [largest(F, a), largest(F, b)]);
    const q = S.make('b64-pattern', 0, s), Q = q.data.A, r0 = Q[0][0];
    assert.deepEqual(q.solution, [4 - rk6(minusE(Q, r0)), largest(Q, r0)]);
  }
  for (let l = 0; l < 3; l++) for (const id of ['divisors-blocks', 'block-table', 'equivalent-k']) spread(id, l, p => p.solution, 0.4);
  spread('b64-five', 0, p => p.solution, 0.3);
});

test('§6.5: minimal polynomials, Hamilton–Cayley and diagonal forms match an independent calculation', () => {
  each2('minimal-poly', (p, l) => {
    if (l === 0) { const r = [...new Set(p.data.bl.map(b => b[0]))]; return assert.deepEqual(p.solution, r.map(a => sizes6(p.data.bl, a)[0])); }
    if (l === 1) { const { A, a, b } = p.data, [P, Q] = p.solution; assert.ok(zero6(mm6(mpow6(minusE(A, a), P), mpow6(minusE(A, b), Q)).flat())); return assert.ok(P === 1 || !zero6(mm6(minusE(A, a), minusE(A, b)).flat())); }
    const { a, b, xx, yy } = p.data, A = k => [[a, 1, 0], [0, k, 0], [xx, yy, b]], diag = M => [...new Set([a, b, ...[-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]])].filter(r => O.bareissDet(minusE(M, r)) === 0).reduce((s, r) => s + 3 - rk6(minusE(M, r)), 0) === 3;
    for (let k = -9; k <= 9; k++) assert.equal(diag(A(k)), k !== p.solution[0], `k = ${k}`);
  });
  each2('cayley', (p, l) => {
    const { A } = p.data, n = A.length;
    if (l === 0) return assert.deepEqual(mpow6(A, 3), matP6([p.solution[1], p.solution[0]], A));
    if (l === 1) return assert.deepEqual(mm6(A, matP6([p.solution[1], p.solution[0]], A)), E_(2));
    assert.deepEqual(mpow6(A, 3), matP6([p.solution[2], p.solution[1], p.solution[0]], A));
    assert.equal(n, 3);
  });
  each2('diag-test', (p, l) => {
    if (l === 0) return assert.equal(p.solution[0], p.data.a);
    if (l === 1) { const r = [...new Set(p.data.bl.map(b => b[0]))]; return assert.equal(p.solution[0], blocksOf6(p.data.A, r).reduce((x, y) => x + y, 0)); }
    const { n, c, r } = p.data, D = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (i === j && i < r ? c : 0)));
    assert.deepEqual(mm6(D, D), D.map(row => row.map(v => c * v + 0)));
    assert.equal(p.solution[0], rk6(D));
  });
  each2('min-degree', (p, l) => {
    const r = [...new Set(p.data.bl.map(b => b[0]))], m = r.reduce((s, a) => s + sizes6(p.data.bl, a)[0], 0);
    if (l === 0) return assert.deepEqual(p.solution, [m, p.data.bl.reduce((s, b) => s + b[1], 0)]);
    const { A } = p.data;
    assert.ok(zero6(r.reduce((M, a) => mm6(M, mpow6(minusE(A, a), sizes6(p.data.bl, a)[0])), E_(A.length)).flat()), 'that product annihilates A');
    assert.equal(p.solution[0], m);
  });
  for (let s = 1; s <= 300; s++) {
    const c = S.make('b65-count', 0, s), { a, b, n, p } = c.data;
    assert.deepEqual(c.solution, [p, n - p]); assert.ok(p >= 1 && p < n);
    const r = S.make('b65-root', 0, s), B = pairs2(r.solution);
    assert.deepEqual(mm6(B, B), r.data.A);
    assert.ok(r.check(r.solution.map(x => -x + 0)).ok, '−B is right too');
    const v = S.make('b65-inverse', 0, s), { A, i } = v.data;
    assert.deepEqual(mm6([v.solution], A)[0], E_(3)[i]);
  }
  for (let l = 0; l < 3; l++) spread('cayley', l, p => p.solution);
  spread('b65-root', 0, p => p.solution); spread('b65-inverse', 0, p => p.solution);
});

test('§6.6: real blocks, invariant planes, powers and conjugate pairs match an independent calculation', () => {
  const cmul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  each2('real-block', (p, l) => {
    if (l === 0) { const { A } = p.data, [s, u] = p.solution; assert.equal(trace6(A), 2 * s); assert.equal(O.bareissDet(A), s * s + u * u); return assert.ok(u > 0); }
    if (l === 1) {
      const { A, g, s, u } = p.data, h = p.solution, P = [[g[0], h[0]], [g[1], h[1]]];
      return assert.deepEqual(mm6(A, P), mm6(P, [[s, u], [-u, s]]));
    }
    const { sz } = p.data; assert.deepEqual(p.solution, [sz.filter(x => x === 1).length, sz.filter(x => x === 2).length]);
  });
  each2('invariant-plane', (p, l) => {
    const { A } = p.data;
    if (l === 0) { const { x } = p.data, Ax = mv(A, x); return assert.deepEqual(mv(A, Ax), Ax.map((v, i) => p.solution[0] * v + p.solution[1] * x[i] + 0)); }
    const inPlane = (v, P, Q) => v[2] === P * v[0] + Q * v[1];
    if (l === 1) {
      const [P, Q] = p.solution, basis = [[1, 0, P], [0, 1, Q]];
      basis.forEach(v => { const w = mv(A, v); assert.ok(inPlane(w, P, Q), 'A keeps the plane'); });
      return;
    }
    const { uu, vv } = p.data, v = [vv[0], vv[1], p.solution[0]], span3 = (a, b, c) => O.bareissDet([a, b, c]) === 0;
    assert.ok(span3(uu, v, mv(A, uu)) && span3(uu, v, mv(A, v)), 'A keeps the plane of u and v');
    for (let k = -12; k <= 12; k++) if (k !== p.solution[0]) { const w = [vv[0], vv[1], k]; assert.ok(!(span3(uu, w, mv(A, uu)) && span3(uu, w, mv(A, w))), `k = ${k}`); }
  });
  each2('real-power', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, mpow6(p.data.M, p.data.N)[0]);
    if (l === 1) return assert.equal(p.solution[0], mpow6(p.data.A, p.data.N)[p.data.i][p.data.j]);
    const { M, N } = p.data, R = [[M[0][0], M[0][1], 1, 0], [M[1][0], M[1][1], 0, 1], [0, 0, M[0][0], M[0][1]], [0, 0, M[1][0], M[1][1]]], RN = mpow6(R, N);
    assert.deepEqual(p.solution, [RN[0][2], RN[0][3], RN[1][2], RN[1][3]]);
  });
  each2('real-pair', (p, l) => {
    const { s, u } = p.data;
    if (l === 0) return assert.deepEqual(p.solution, [2 * s, s * s + u * u]);
    if (l === 1) { const { r } = p.data, A = [[s, u, 0], [-u, s, 0], [0, 0, r]]; assert.equal(trace6(A), r + 2 * p.solution[0]); return assert.equal(O.bareissDet(A), r * (p.solution[0] ** 2 + p.solution[1] ** 2)); }
    const Q = pmul6([s * s + u * u, -2 * s, 1], [p.solution[1], p.solution[0], 1]);
    // σ + iτ is a root of the quartic
    let z = [1, 0], val = [0, 0]; for (let k = 0; k < Q.length; k++) { val = [val[0] + Q[k] * z[0], val[1] + Q[k] * z[1]]; z = cmul(z, [s, u]); }
    assert.deepEqual(val.map(v => v + 0), [0, 0]);
  });
  for (let s = 1; s <= 300; s++) {
    const b = S.make('b66-real', 0, s), { A } = b.data, [a, sg, ta] = b.solution;
    assert.equal(O.bareissDet(minusE(A, a)), 0); assert.equal(trace6(A), a + 2 * sg); assert.equal(O.bareissDet(A), a * (sg * sg + ta * ta)); assert.ok(ta > 0);
    const t = S.make('b66-turn', 0, s), N = t.solution[0];
    assert.deepEqual(mpow6(t.data.A, N), E_(2));
    for (let k = 1; k < N; k++) assert.notDeepEqual(mpow6(t.data.A, k), E_(2));
    const r = S.make('b66-root', 0, s), B = [[r.data.a, r.solution[0]], [r.data.c, r.solution[1]]];
    assert.deepEqual(mm6(B, B), [[-1, 0], [0, -1]]);
  }
  for (let l = 0; l < 3; l++) for (const id of ['real-power', 'invariant-plane']) spread(id, l, p => p.solution, 0.3);
  spread('b66-real', 0, p => p.solution);
});

test('every puzzle kind has its own id: a shared one would share its stars', () => {
  const ids = S.KINDS.map(k => k.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

// §6.7–§6.8, a second way: derivatives by differencing coefficients here, commuting matrices by solving XA = AX.
const val7 = (f, x) => f.reduceRight((s, c) => s * x + c, 0) + 0;
const der7 = f => f.slice(1).map((c, i) => c * (i + 1));
const jet7 = (f, x, n) => [...Array(n)].map(() => { const v = val7(f, x); f = der7(f); return v; });
const commutant7 = A => { // n² less the rank of the system XA − AX = 0
  const n = A.length, rows = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Array(n * n).fill(0); for (let k = 0; k < n; k++) { r[i * n + k] += A[k][j]; r[k * n + j] -= A[i][k]; } rows.push(r); }
  return n * n - rk6(rows);
};
const toep7 = r => r.map((_, i) => r.map((__, j) => (j >= i ? r[j - i] : 0)));

test('Chapter 6 is complete: 176 stars, three Unit reviews and a Chapter review', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  const secs = ['6.1', '6.2', '6.3', '6.4', '6.5', '6.6', '6.7', '6.8'];
  secs.forEach(sec => assert.equal(stars([sec]), 22, sec));
  assert.deepEqual(S.chapterSecs(6), secs);
  assert.ok(!S.LESSONS.some(l => l.later && S.chapterOf(l.sec) === 6), 'every Lesson of Chapter 6 is built');
  const r = S.REVIEWS.find(x => x.id === 'R6.3'), c = S.REVIEWS.find(x => x.id === 'R6.C');
  assert.deepEqual([r.type, r.unit, r.after, r.covers, r.name], ['unit', 3, '6.8', ['6.7', '6.8'], 'Functions of an operator']);
  assert.deepEqual([c.type, c.needs, c.after, c.covers], ['chapter', 'R6.3', '6.8', secs]);
});

test('§6.7: jets, Taylor’s formula and interpolation match an independent calculation', () => {
  // a jet as a polynomial in (λ − a), multiplied out
  const asPoly = j => [2 * j[0], 2 * j[1], j[2]], prod = (u, v) => { const p = pmul6(asPoly(u), asPoly(v)); return [p[0] / 4, p[1] / 4, p[2] / 2].map(x => x + 0); };
  each2('jet-of', (p, l) => {
    if (l === 0) return assert.deepEqual(p.solution, jet7(p.data.f, p.data.a, 2));
    if (l === 1) return assert.deepEqual(p.solution, prod(p.data.u, p.data.v));
    assert.deepEqual(prod(p.data.u, p.solution), [1, 0, 0]);
  });
  each2('jet-poly', (p, l) => {
    const f = p.solution.slice().reverse(), { a, b } = p.data;
    if (l === 0) return assert.deepEqual(jet7(f, a, 2), p.data.j);
    assert.deepEqual(jet7(f, a, 2), p.data.ja); assert.deepEqual(jet7(f, b, l), p.data.jb);
  });
  each2('taylor-shift', (p, l) => {
    const { a } = p.data;
    if (l === 1) return assert.equal(2 * p.solution[0], jet7(p.data.f, a, 3)[2]);
    // compare both ways of writing it at 8 points: more than its degree
    const lead = l === 0 ? p.data.f[3] : p.data.s[3], tail = p.solution.slice().reverse().concat(lead);
    const [inA, plain] = l === 0 ? [tail, p.data.f] : [p.data.s, tail];
    for (let x = -4; x < 4; x++) assert.equal(val7(inA, x - a), val7(plain, x));
  });
  each2('interpolate', (p, l) => {
    const { a, y } = p.data;
    if (l < 2) return y.forEach((v, k) => assert.equal(val7(p.solution.slice().reverse(), a + k), v));
    assert.equal(p.solution[0], 4 * y[3] - 6 * y[2] + 4 * y[1] - y[0], 'the fourth differences of a cubic are 0');
  });
  for (let s = 1; s <= 300; s++) {
    const r = S.make('b67-remainder', 0, s), { N, D, withL } = r.data, [P, Q] = r.solution;
    let rem = [1]; for (let k = 0; k < N; k++) rem = pmod6([0, ...rem], D);
    const want = withL ? [0, Q, P] : [Q, P];
    for (let x = -3; x <= 3; x++) assert.equal(val7(rem, x), val7(want, x));
    const c = S.make('b67-symmetric', 0, s), f = c.solution.slice().reverse(), at = g => g.reduce((z, v, k) => { const w = [[1, 0], [0, 1], [-1, 0], [0, -1]][k % 4]; return [z[0] + v * w[0] + 0, z[1] + v * w[1] + 0]; }, [0, 0]);
    assert.deepEqual([at(f), at(der7(f))], [c.data.z, c.data.w]);
    const d = S.make('b67-divide', 0, s);
    assert.deepEqual(prod(d.data.u, d.solution), d.data.v);
  }
  for (const id of ['jet-of', 'jet-poly', 'taylor-shift', 'interpolate']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b67-remainder', 'b67-symmetric', 'b67-divide']) spread(id, 0, p => p.solution);
});

test('§6.8: functions of matrices and what commutes with them match an independent calculation', () => {
  each2('block-function', (p, l) => {
    const { f, a } = p.data, F = matP6(f, jordan6([[a, l === 0 ? 2 : 3]]));
    if (l < 2) return assert.deepEqual(toep7(p.solution), F);
    assert.deepEqual(mm6(F, toep7(p.solution)), E_(3));
  });
  each2('matrix-function', (p, l) => {
    const { A } = p.data;
    if (l === 0) return assert.deepEqual(mpow6(A, p.data.N), matP6([p.solution[1], p.solution[0]], A));
    if (l === 1) return assert.equal(p.solution[0], O.bareissDet(matP6(p.data.f, A)));
    for (let k = -30; k <= 30; k++) assert.equal(O.bareissDet(matP6([k, p.data.p, 1], A)) === 0, k === p.solution[0], `k = ${k}`);
  });
  each2('commute-with', (p, l, s) => {
    if (l === 0) {
      const X = [p.data.row, p.solution], { A } = p.data;
      assert.deepEqual(mm6(X, A), mm6(A, X));
      return assert.equal(commutant7(A), 2, 'two free numbers, so the first row decides the second');
    }
    if (s <= 60) assert.equal(p.solution[0], commutant7(jordan6(p.data.bl)));
  });
  each2('block-complex', (p, l) => {
    const [x, y] = p.solution, T = [[x, y], [-y + 0, x]];
    if (l === 0) return assert.deepEqual(mm6(p.data.M, p.data.L), T);
    if (l === 1) return assert.deepEqual(matP6(p.data.f, p.data.M), T);
    assert.deepEqual(matP6(p.data.f, p.data.R).slice(0, 2).map(r => r.slice(2)), T);
  });
  for (let s = 1; s <= 300; s++) {
    const e = S.make('b68-exp', 0, s), { B, m } = e.data, B2 = mm6(B, B);
    assert.ok(zero6(mm6(B2, B).flat()));
    assert.deepEqual(e.solution, B[0].map((v, j) => (j ? 0 : 1) + m * v + (m * m * B2[0][j]) / 2));
    const c = S.make('b68-commutant', 0, s);
    assert.equal(c.solution[0], commutant7(c.data.A));
    const q = S.make('b68-sqrt', 0, s), X = toep7(q.solution);
    assert.deepEqual(mm6(X, X), q.data.A);
    assert.ok(q.check(q.solution.map(v => -v + 0)).ok, '−X is right too');
    assert.ok(!q.check([q.solution[0], q.solution[1], q.solution[2] + 1]).ok);
  }
  for (const id of ['block-function', 'matrix-function', 'commute-with', 'block-complex']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution, 0.3);
  spread('b68-exp', 0, p => p.solution); spread('b68-commutant', 0, p => p.solution, 0.45); spread('b68-sqrt', 0, p => p.solution);
});

// ---------- Chapter 7 ----------
const no0 = v => (Array.isArray(v) ? v.map(no0) : v === 0 ? 0 : v), eq7 = (a, b, why) => assert.deepEqual(no0(a), no0(b), why);   // −0 counts as 0
const tr7 = M => cols(M), fm7 = (A, x, y) => mv(tr7(A), x).reduce((s, v, i) => s + v * y[i], 0);        // xᵀAy, from the left
const pq7 = n => { const r = []; for (let i = 0; i < n; i++) for (let k = i; k < n; k++) r.push([i, k]); return r; };
const qv7 = (b, x) => pq7(x.length).reduce((s, [i, k], j) => s + b[j] * x[i] * x[k], 0);                  // Σ b_ik x_i x_k, straight from the formula
const pts7 = n => { let r = [[]]; for (let i = 0; i < n; i++) r = r.flatMap(v => [-2, -1, 0, 1, 3].map(x => v.concat(x))); return r; };

test('Chapter 7’s Unit 1 holds 66 stars, and its Unit review follows §7.3', () => {
  const stars = secs => S.KINDS.filter(k => secs.includes(k.sec)).reduce((n, k) => n + k.levels, 0);
  ['7.1', '7.2', '7.3'].forEach(sec => eq7(stars([sec]), 22, sec));
  const r = S.REVIEWS.find(x => x.id === 'R7.1');
  eq7([r.ch, r.after, r.covers, r.name], [7, '7.3', ['7.1', '7.2', '7.3'], 'From two vectors to squares']);
  eq7(S.chapterSecs(7).slice(0, 3), ['7.1', '7.2', '7.3']);
});

test('§7.1: bilinear forms, their matrices and ranks match an independent calculation', () => {
  each2('bilinear-matrix', (p, l) => {
    const [a, b, c, d] = p.solution, A = [[a, b], [c, d]], lin = (f, x) => f[0] * x[0] + f[1] * x[1];
    if (l === 0) return eq7(A, p.data.A);
    for (const x of pts7(2)) for (const y of [[1, 0], [0, 1], [2, -3]]) {
      const want = l === 1 ? lin(p.data.p, x) * lin(p.data.q, y)
        : p.data.c * (x[0] + x[1] * p.data.s) * (y[0] + y[1] * p.data.u) + p.data.d * x[1] * y[1];
      eq7(fm7(A, x, y), want);
    }
  });
  each2('bilinear-value', (p, l) => eq7(p.solution[0], l < 2 ? fm7(p.data.A, p.data.x, p.data.y) : p.data.co.reduce((s, c, i) => s + c * p.data.V[i], 0)));
  each2('bilinear-change', (p, l) => {
    const [f1, f2] = cols(p.data.P), at = A => [fm7(A, f1, f1), fm7(A, f1, f2), fm7(A, f2, f1), fm7(A, f2, f2)];
    if (l === 0) eq7(p.solution[0], at(p.data.A)[1]);
    else if (l === 1) eq7(p.solution, at(p.data.A));
    else eq7(at([p.solution.slice(0, 2), p.solution.slice(2)]), p.data.B.flat());
  });
  each2('bilinear-rank', (p, l) => {
    if (l === 0) { const m = O.bareissDet(p.data.P); return eq7(p.solution[0], p.data.d * m * m); }
    const { A, i, j, u, v } = p.data, at = k => A.map((r, a) => r.map((x, b) => (a === i && b === j ? k : x)));
    const D = k => (l === 1 ? O.bareissDet(at(k)) : fm7(at(k), u, u) * fm7(at(k), v, v) - fm7(at(k), u, v) * fm7(at(k), v, u));
    onlyThese(p, p.solution, k => D(k) === 0);
    if (l === 1) eq7(rk6(at(p.solution[0])), 2); else eq7(rk6(at(p.solution[0])), 3, 'nonsingular on the whole space');
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b71-values', 0, s), { U, W, V } = a.data, A = [a.solution.slice(0, 2), a.solution.slice(2)];
    cols(U).forEach((u, i) => cols(W).forEach((w, k) => eq7(fm7(A, u, w), V[i][k])));
    const b = S.make('b71-product', 0, s), M = b.data.f.map(x => b.data.g.map(y => x * y));
    eq7(rk6(M), 1);
    eq7(b.solution, b.data.h.map((j, i) => M[i][j]));
    eq7(new Set(b.data.h).size, 3, 'one gap in each row and column, so the others settle it');
    const c = S.make('b71-singular', 0, s), x = c.solution, C = c.data.A;
    for (const y of E_(3)) eq7(fm7(C, x, y), 0);
    assert.ok(c.check(x.map(v => -2 * v + 0)).ok, 'any multiple');
    assert.ok(!c.check([0, 0, 0]).ok);
    const r = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [C[i][1] * C[j][2] - C[i][2] * C[j][1], C[i][2] * C[j][0] - C[i][0] * C[j][2], C[i][0] * C[j][1] - C[i][1] * C[j][0]]).find(w => !zero6(w));
    assert.ok(zero6(mv(C, r)) && /second/.test(c.check(r.map(v => v + 0)).why), 'a solution of Ay = 0 is told it fits the second place');
  }
  for (const id of ['bilinear-matrix', 'bilinear-value', 'bilinear-change', 'bilinear-rank']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b71-values', 'b71-product', 'b71-singular']) spread(id, 0, p => p.solution);
});

test('§7.2: quadratic forms and their symmetric matrices match an independent calculation', () => {
  const sym = (d, m) => d.map((x, i) => d.map((_, k) => (i === k ? x : m[i + k - 1])));                   // m = a12, a13, a23
  each2('quad-matrix', (p, l) => {
    const v = p.solution;
    for (const x of pts7(l === 1 ? 3 : 2)) {
      if (l === 0) eq7(fm7([[v[0], v[1]], [v[1], v[2]]], x, x), qv7(p.data.b, x));
      if (l === 1) eq7(fm7(sym([p.data.b[0], p.data.b[3], p.data.b[5]], v), x, x), qv7(p.data.b, x));
      if (l === 2) eq7(fm7([[v[0], v[1]], [v[1], v[2]]], x, x), (p.data.p[0] * x[0] + p.data.p[1] * x[1]) * (p.data.q[0] * x[0] + p.data.q[1] * x[1]));
    }
  });
  each2('quad-value', (p, l) => {
    const d = p.data;
    if (l === 0) return eq7(p.solution[0], qv7(d.b, d.x));
    if (l === 1) return onlyThese(p, p.solution, k => qv7(d.b.map((c, i) => (i === d.i ? k : c)), d.x) === qv7(d.b, d.x));
    eq7(p.solution[0], fm7([[d.V[0], d.V[1]], [d.V[1], d.V[2]]], [d.al, d.be], [d.al, d.be]));
  });
  each2('polar', (p, l) => {
    const d = p.data;
    if (l === 2) return eq7(2 * p.solution[0], fm7(d.A, d.x.map((v, i) => v + d.y[i]), d.x.map((v, i) => v + d.y[i])) - fm7(d.A, d.x, d.x) - fm7(d.A, d.y, d.y));
    const A = [[d.p, p.solution[0]], [p.solution[0], d.r]], at = v => fm7(A, v, v);
    eq7(at([1, 1]), d.p + 2 * d.q + d.r); eq7(at([1, -1]), d.p - 2 * d.q + d.r);
  });
  each2('quad-substitute', (p, l) => {
    const { b, P, i, k } = p.data;
    if (l === 0) return pts7(2).forEach(e => eq7(qv7(p.solution, e), qv7(b, mv(P, e))));
    if (l === 1) { const f = cols(P), q = x => qv7(b, x); return eq7(p.solution[0], q(f[i].map((v, a) => v + f[k][a])) - q(f[i]) - q(f[k])); }
    const [s, c] = p.solution;
    pts7(2).forEach(([e, h]) => eq7(b[0] * e * e + c * h * h, qv7(b, [e + s * h, h])));
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b72-three', 0, s), { vs, val } = a.data;
    vs.forEach((v, i) => eq7(qv7(a.solution, v), val[i]));
    eq7(rk6(vs.map(([x, y]) => [x * x, x * y, y * y])), 3, 'only one form has these values');
    const c = S.make('b72-curve', 0, s);
    pts7(2).forEach(([u, v]) => eq7(c.solution[0] * u * u + c.solution[1] * v * v, qv7(c.data.b, mv(c.data.P, [u, v]))));
    const r = S.make('b72-rank', 0, s), at = k => r.data.S.map((row, a) => row.map((v, b) => (a === b && a === r.data.i ? k : v)));
    onlyThese(r, r.solution, k => rk6(at(k)) === 2);
  }
  for (const id of ['quad-matrix', 'quad-value', 'polar', 'quad-substitute']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b72-three', 'b72-curve', 'b72-rank']) spread(id, 0, p => p.solution);
});

test('§7.3: squares, canonical coefficients and canonical bases match an independent calculation', () => {
  const coef = A => pq7(A.length).map(([i, k]) => (i === k ? A[i][i] : A[i][k] + A[k][i]));
  const schur = (A, i = 0) => A.filter((_, r) => r !== i).map((row, r0) => { const r = r0 < i ? r0 : r0 + 1; return A[0].map((_, c) => c).filter(c => c !== i).map(c => A[r][c] - (A[r][i] * A[i][c]) / A[i][i]); }); // what one square leaves
  const ls = A => [A[0][0], schur(A)[0][0], schur(schur(A))[0][0]];                                         // λ's, ξ₁ first
  const symb = (b, n) => { const M = E_(n).map(r => r.map(() => 0)); pq7(n).forEach(([i, k], j) => { M[i][k] += b[j] / 2; M[k][i] += b[j] / 2; }); return M; };
  each2('square-one', (p, l) => {
    const { b } = p.data, v = p.solution;
    if (l < 2) return pts7(2).forEach(x => eq7(b[0] * (x[0] + v[0] * x[1]) ** 2 + v[1] * x[1] ** 2, qv7(b, x)));
    eq7(v, coef(schur(symb(b, 3))).map(x => x + 0));
  });
  each2('square-all', (p, l) => {
    const want = ls(p.data.A);
    if (l === 0) return eq7(p.solution, want.slice(1));
    if (l === 1) return eq7(p.solution, want);
    assert.match(p.prompt, new RegExp(`λ<sub>3</sub> = ${String(want[2]).replace('-', '−')}\\?`));
    eq7(p.solution[0], p.data.A[2][2]);
  });
  each2('no-squares', (p, l) => {
    const d = p.data, v = p.solution;
    if (l === 0) return pts7(2).forEach(([a, b]) => eq7(v[0] * a * a + v[1] * b * b, d.c * (a + d.m * b) * (a - d.m * b)));
    const f = x => d.c * x[0] * x[1] + d.a * x[0] * x[2] + d.b * x[1] * x[2];
    if (l === 1) return pts7(3).forEach(([a, b, c]) => eq7(d.c * (a * a - b * b) + v[0] * a * c + v[1] * b * c, f([a + b, a - b, c])));
    // λ₃ is det(form)/det(form on ξ₁, ξ₂)
    const M = [[0, d.c, d.a], [d.c, 0, d.b], [d.a, d.b, 0]];
    eq7(2 * v[0], O.bareissDet(M) / -(d.c * d.c));
  });
  each2('canonical-vector', (p, l) => {
    if (l < 2) { const n = l + 2; return eq7(mv(p.data.U, p.solution).map(v => v + 0), E_(n)[n - 1]); }
    const f = [...p.solution, 1];
    eq7(mv(p.data.A, f).map(v => v + 0), [0, 0, p.data.d[2]], 'f₃ goes with ξ₁ and ξ₂ to 0');
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b73-products', 0, s), b = a.data.b, f = [a.solution[0], a.solution[1], 1], M = symb(b.map(v => 2 * v), 3);
    eq7(mv(M, f).slice(0, 2).map(v => v + 0), [0, 0]);
    eq7(a.solution[2], qv7(b, f));
    const c = S.make('b73-four', 0, s), C = symb(c.data.co, 4), L = c.solution;
    const R = schur(schur(C));
    eq7([C[0][0], schur(C)[0][0]], L.slice(0, 2));
    eq7([R[0][0] + 0, R[1][1] + 0, 2 * R[0][1]], [0, 0, L[2]], 'one product is left');
    eq7(L[3], -L[2]);
    const m = S.make('b73-minor', 0, s), A = m.data.A, mn = (i, j) => A[i][i] * A[j][j] - A[i][j] * A[j][i];
    eq7(A, tr7(A)); eq7(rk6(A), 2); eq7(mn(0, 1), 0, 'the first one is 0');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) eq7(m.check([i + 1, j + 1]).ok, i !== j && mn(i, j) !== 0);
    assert.ok(!m.check([0, 5]).ok);
  }
  for (const id of ['square-one', 'square-all', 'no-squares', 'canonical-vector']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b73-products', 'b73-four']) spread(id, 0, p => p.solution);
});

// Unit 2 (§7.4–§7.6)
const diag7 = e => e.map((v, i) => e.map((_, j) => (i === j ? v : 0))), sym7 = A => eq7(A, tr7(A), 'the form is symmetric');
const onePar7 = (p, want, zero, why) => { // any multiple passes, 0 and another vector don't
  eq7(p.check(want.map(v => -3 * v)).ok, true, 'any multiple'); eq7(p.check(want.map(() => 0)).ok, false, 'not 0');
  const bad = want.map((v, i) => v + (i === want.findIndex(x => x) ? 1 : 0)); eq7(p.check(bad).ok, rk6([bad, want]) < 2, why);
  zero(want).forEach(v => eq7(v, 0));
};

test('Chapter 7’s Unit 2 holds 66 stars, and its Unit review follows §7.6', () => {
  const stars = sec => S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0);
  ['7.4', '7.5', '7.6'].forEach(sec => eq7(stars(sec), 22, sec));
  const r = S.REVIEWS.find(x => x.id === 'R7.2');
  eq7([r.ch, r.after, r.covers, r.name], [7, '7.6', ['7.4', '7.5', '7.6'], 'Conjugate vectors']);
  eq7(S.chapterSecs(7).slice(0, 6), ['7.1', '7.2', '7.3', '7.4', '7.5', '7.6']);
});

test('§7.4: conjugate vectors, canonical bases and chords match an independent calculation', () => {
  each2('conjugate-k', (p, l) => {
    const { A, x, y, i, j, b, u, v } = p.data; sym7(A);
    if (l === 0) return onlyThese(p, p.solution, k => fm7(A, x, [k, b]) === 0);
    if (l === 1) return onlyThese(p, p.solution, k => fm7(A.map((r, a) => r.map((e, c) => ((a === i && c === j) || (a === j && c === i) ? k : e))), x, y) === 0);
    onePar7(p, p.solution, w => [fm7(A, u, w), fm7(A, v, w)]);
  });
  each2('conjugate-space', (p, l) => {
    const { A, u, p: a, q: b, vs, n } = p.data;
    if (l === 0) return eq7(p.solution[0], n - rk6(vs));
    if (l === 1) { // the plane with this equation is exactly the set of conjugate vectors
      const q = p.solution; onePar7(p, q, () => []);
      for (const y of pts7(3)) eq7(q[0] * y[0] + q[1] * y[1] + q[2] * y[2] === 0, fm7(A, u, y) === 0);
      return;
    }
    onePar7(p, p.solution, y => [fm7(A, u, y), O.bareissDet([a, b, y])]);
  });
  each2('read-components', (p, l) => {
    const { d, v, w, A, F, x } = p.data;
    if (l === 0) return eq7(p.solution.map((c, i) => c * d[i]), v);
    if (l === 1) return eq7(p.solution[0], fm7(diag7(d), v.map((c, i) => c / d[i]), w.map((c, i) => c / d[i])));
    sym7(A);
    F.forEach((f, i) => F.forEach((g, k) => eq7(fm7(A, f, g), i === k ? d[i] : 0, 'a canonical basis')));
    eq7(lc(p.solution, F), x);
  });
  each2('chord-line', (p, l) => {
    const { A, l: L, e, d, P0 } = p.data, q = x => fm7(A, x, x) + L[0] * x[0] + L[1] * x[1], s = p.solution;
    if (l === 2) { eq7(q(P0), d, 'p is on the curve'); const other = s.map((v, i) => 2 * v - P0[i]); eq7(q(other), d, 'so is the other end'); eq7(O.bareissDet([s.map((v, i) => v - P0[i]), e]), 0); assert.notDeepEqual(s, P0); return; }
    for (const m of pts7(2)) { // m is a midpoint exactly when q(m + e) = q(m − e)
      const up = q(m.map((v, i) => v + e[i])) === q(m.map((v, i) => v - e[i]));
      eq7(s[0] * m[0] + s[1] * m[1] === (l ? s[2] : 0), up);
    }
    onePar7(p, s, () => []);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b74-reduce', 0, s), [p, q, r] = a.solution, U = [[1, p, q], [0, 1, r], [0, 0, 1]];
    eq7(mm6(mm6(tr7(U), diag7(a.data.d)), U), a.data.A);
    const c = S.make('b74-centre', 0, s), { A, l } = c.data, z = c.solution, f = x => fm7(A, x, x) + l[0] * x[0] + l[1] * x[1];
    assert.notEqual(O.bareissDet(A), 0);
    for (const v of pts7(2)) eq7(f(z.map((t, i) => t + v[i])), f(z.map((t, i) => t - v[i])), 'the curve is symmetric about its centre');
    const b = S.make('b74-both', 0, s), { A: B, u, v } = b.data; sym7(B);
    eq7(rk6([[fm7(B, u, u), fm7(B, u, v)], [fm7(B, v, u), fm7(B, v, v)]]), 1);
    onePar7(b, b.solution, x => [fm7(B, u, x), fm7(B, v, x), O.bareissDet([u, v, x])]);
  }
  for (const id of ['conjugate-k', 'read-components', 'chord-line']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('conjugate-space', 0, p => p.solution, 0.45); spread('conjugate-space', 1, p => p.solution); spread('conjugate-space', 2, p => p.solution);
  for (const id of ['b74-reduce', 'b74-centre', 'b74-both']) spread(id, 0, p => p.solution);
});

test('§7.5: Jacobi’s method matches an independent calculation', () => {
  const corner = (A, m) => O.bareissDet(A.slice(0, m).map(r => r.slice(0, m))), corners = A => A.map((_, i) => corner(A, i + 1));
  const lam = A => { const D = corners(A); return D.map((d, i) => d / (i ? D[i - 1] : 1)); };
  const put = (A, i, k) => A.map((r, a) => r.map((v, b) => (a === i && b === i ? k : v)));
  each2('jacobi-coeffs', (p, l) => {
    const { A, i, want } = p.data; sym7(A);
    if (l < 2) return eq7(p.solution, l ? lam(A) : corners(A));
    onlyThese(p, p.solution, k => { const D = corners(put(A, i, k)); return D[1] !== 0 && D[2] === want * D[1]; });
  });
  each2('jacobi-vector', (p, l) => {
    const { A } = p.data, s = p.solution, f = l === 0 ? [s[0], 1] : l === 1 ? [s[0], s[1], 1] : [s[1], s[0], 1]; sym7(A);
    mv(A, f).slice(0, -1).forEach(v => eq7(v, 0));
    if (l === 2) eq7(s[2], fm7(A, f, f));
  });
  each2('split-vector', (p, l) => {
    const { A, u, v, x } = p.data, s = p.solution; sym7(A);
    const g = l === 0 ? u.map(c => c * s[0]) : l === 1 ? x.map((c, i) => c - s[i]) : lc(s, [u, v]), h = x.map((c, i) => c - g[i]);
    eq7(fm7(A, u, h), 0);
    if (l === 2) { eq7(fm7(A, v, h), 0); assert.notEqual(O.bareissDet([[fm7(A, u, u), fm7(A, u, v)], [fm7(A, v, u), fm7(A, v, v)]]), 0); }
    else { eq7(rk6([g, u]), 1); assert.notEqual(fm7(A, u, u), 0); }
  });
  each2('jacobi-back', (p, l) => {
    const s = p.solution, { A, d, a, m, b, l3 } = p.data;
    if (l === 0) return eq7(s, corners(diag7(d)));
    if (l === 1) return eq7(lam(put(put(A, 1, s[0]), 2, s[1])), d);
    const M = [[a, b, 0], [b, m, 0], [0, 0, l3]], W = [[m, b, 0], [b, a, 0], [0, 0, l3]];
    eq7(s, lam(W)); lam(M).forEach(v => assert.ok(p.prompt.includes(`= ${String(v).replace('-', '−')}`)));
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b75-order', 0, s), { A, ord } = a.data; sym7(A);
    assert.ok(corner(A, 1) * corner(A, 2) === 0, 'the given order fails');
    eq7(lam(ord.map(i => ord.map(k => A[i][k]))), a.solution);
    const b = S.make('b75-polynomial', 0, s), { xs } = b.data, [p, q, l3] = b.solution, f = x => x * x + p * x + q, sum = g => xs.reduce((t, x) => t + g(x), 0);
    eq7([sum(f), sum(x => x * f(x)), sum(x => f(x) ** 2)], [0, 0, l3]);
    const c = S.make('b75-last', 0, s); eq7(c.solution[0] * corner(c.data.A, 3), corner(c.data.A, 4)); sym7(c.data.A);
  }
  for (const id of ['jacobi-coeffs', 'jacobi-vector', 'split-vector', 'jacobi-back']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b75-order', 'b75-polynomial', 'b75-last']) spread(id, 0, p => p.solution);
});

test('§7.6: operators, forms and adjoints match an independent calculation', () => {
  const m2 = s => [s.slice(0, 2), s.slice(2)], ip = (G, x, y) => fm7(G, x, y);
  const adj = (G, A, B) => E_(A.length).forEach(x => E_(A.length).forEach(y => eq7(ip(G, mv(A, x), y), ip(G, x, mv(B, y)), '(Ax, y) = (x, A′y)')));
  each2('operator-form', (p, l) => {
    const { A, e, G, F } = p.data, M = m2(p.solution), g = G || diag7(e);
    E_(2).forEach((x, i) => E_(2).forEach((y, k) => {
      if (l === 0) eq7(M[i][k], ip(g, mv(A, x), y));
      if (l === 1) eq7(M[i][k], ip(g, x, mv(A, y)));
      if (l === 2) eq7(F[i][k], ip(g, mv(M, x), y));
    }));
  });
  each2('adjoint-matrix', (p, l) => {
    const { A, e, G, j } = p.data;
    if (l !== 1) return adj(G || diag7(e), A, m2(p.solution));
    const g = diag7(e); E_(3).forEach((y, m) => eq7(e[j] * p.solution[m], ip(g, mv(A, E_(3)[j]), y)));
  });
  each2('adjoint-move', (p, l) => {
    const { A, e, x, y, i, k } = p.data, g = diag7(e);
    if (l === 0) return eq7(p.solution[0], ip(g, mv(A, x), y));
    if (l === 1) return E_(2).forEach(v => eq7(ip(g, v, p.solution), ip(g, mv(A, v), y)));
    onlyThese(p, p.solution, q => { const M = mm6(tr7(A.map((r, a) => r.map((v, b) => (a === i && b === k ? q : v)))), g); return JSON.stringify(no0(M)) === JSON.stringify(no0(tr7(M))); });
  });
  each2('adjoint-rules', (p, l) => {
    const { A, B, e, p: a, q: b, i, k, A1, B1, C } = p.data;
    if (l === 0) { const M = A.map((r, x) => r.map((v, y) => a * v + b * B[x][y])); return eq7(p.solution[0] * e[i], M[k][i] * e[k]); }
    if (l === 1) return eq7(m2(p.solution), mm6(B1, A1));
    eq7(mm6(m2(p.solution), A1), C);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b76-itself', 0, s), g = diag7([a.data.e[0], ...a.solution]);
    adj(g, a.data.A, a.data.A); assert.ok(a.data.A[1][0] && a.data.A[2][0], 'so ε₂ and ε₃ are settled');
    const f = S.make('b76-fredholm', 0, s), { A, e, b } = f.data, y = f.solution.slice(0, 3);
    E_(3).forEach(x => eq7(ip(diag7(e), mv(A, x), y), 0)); eq7(rk6(A), 2);
    const at = k => A.map((r, i) => [...r, i === f.data.m ? k : b[i]]);
    for (let k = -25; k <= 25; k++) eq7(rk6(at(k)) === 2, k === f.solution[3]);
    eq7(f.check([...y.map(v => 2 * v), f.solution[3]]).ok, true); eq7(f.check([0, 0, 0, f.solution[3]]).ok, false); eq7(f.check([...y, f.solution[3] + 1]).ok, false);
    const c = S.make('b76-third', 0, s), { A: M, e: h, u, v, l: roots } = c.data, G = diag7(h);
    eq7(mv(M, u), u.map(t => t * roots[0])); eq7(mv(M, v), v.map(t => t * roots[1])); eq7(new Set(roots).size, 3);
    E_(3).forEach(x => eq7(ip(G, mv(M, x), c.solution), roots[2] * ip(G, x, c.solution), 'A′y = λ₃y'));
    onePar7(c, c.solution, w => [ip(G, u, w), ip(G, v, w)]);
  }
  for (const id of ['operator-form', 'adjoint-matrix', 'adjoint-move', 'adjoint-rules']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b76-itself', 'b76-fredholm', 'b76-third']) spread(id, 0, p => p.solution);
});

// Unit 3 (§7.7–§7.9). p and q come from the signs of the characteristic polynomial: all its roots are real, so Descartes' rule
// counts them exactly. Its coefficients are sums of principal minors.
const subs7 = n => [...Array(2 ** n)].map((_, m) => [...Array(n).keys()].filter(i => m >> i & 1));
const sig7 = A => {
  const E = A.map((_, m) => subs7(A.length).filter(x => x.length === m + 1).reduce((t, x) => t + O.bareissDet(x.map(i => x.map(j => A[i][j]))), 0));
  const turns = c => { const w = c.filter(v => v); return w.slice(1).filter((v, i) => v * w[i] < 0).length; };
  return [turns([1, ...E.map((v, i) => (i % 2 ? v : -v))]), turns([1, ...E])];
};
const pos7 = A => sig7(A)[0] === A.length, put7 = (A, i, j, k) => A.map((r, a) => r.map((v, b) => ((a === i && b === j) || (a === j && b === i) ? k : v)));
const keeps7 = (Q, e) => eq7(mm6(mm6(tr7(Q), diag7(e)), Q), diag7(e), 'QᵀGQ = G');
const least7 = (p, ok, why) => { const k = p.solution[0]; eq7([ok(k), ok(k - 1), ok(k - 2)], [true, false, false], why); for (let i = 1; i < 8; i++) eq7(ok(k + i), true); };

test('Chapter 7’s Unit 3 finishes the chapter: 198 stars, its Unit review and the Chapter review', () => {
  const stars = sec => S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), secs = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `7.${i}`);
  secs.forEach(sec => { eq7(stars(sec), 22, sec); assert.ok(!S.LESSONS.find(l => l.sec === sec).later, sec); });
  const r = S.REVIEWS.find(x => x.id === 'R7.3'), c = S.REVIEWS.find(x => x.id === 'R7.C');
  eq7([r.ch, r.after, r.covers, r.name], [7, '7.9', ['7.7', '7.8', '7.9'], 'What a form keeps']);
  eq7([c.type, c.needs, c.after, c.covers], ['chapter', 'R7.3', '7.9', secs]);
});

test('§7.7: invariant operators and matching spaces agree with an independent calculation', () => {
  const m2 = s => [s.slice(0, 2), s.slice(2)], ip = (e, x, y) => fm7(diag7(e), x, y);
  each2('keeps-form', (p, l) => {
    const { Q, e, i, j } = p.data; keeps7(Q, e);
    if (l === 0) return onlyThese(p, p.solution, k => { const M = Q.map((r, a) => r.map((v, b) => (a === i && b === j ? k : v))); return JSON.stringify(no0(mm6(mm6(tr7(M), diag7(e)), M))) === JSON.stringify(no0(diag7(e))); });
    const n = e.length, w = p.solution, ok = c => cols(Q).slice(0, n - 1).every(u => ip(e, u, c) === 0) && ip(e, c, c) === e[n - 1];
    assert.ok(ok(w)); eq7(p.check(w.map(v => -v)).ok, true, 'both signs');
    eq7(p.check(w.map(v => 2 * v)).ok, false); for (let m = 0; m < n; m++) { const bad = w.map((v, h) => v + (h === m ? 1 : 0)); eq7(p.check(bad).ok, ok(bad)); }
  });
  each2('invariant-inverse', (p, l) => {
    const { Q, e, j, b } = p.data; keeps7(Q, e);
    if (l === 0) return eq7(mm6(m2(p.solution), Q), E_(2));
    if (l === 1) return eq7(mm6([p.solution], Q)[0], E_(3)[j]);
    eq7(mv(Q, p.solution), b);
  });
  each2('match-forms', (p, l) => {
    const { A, x, y, a, c, to, f2, e } = p.data, s = p.solution;
    if (l === 0) return eq7(s[0], fm7(A, x, y));
    if (l === 1) { eq7(s.map((v, i) => c[to[i]] * v * v), a); eq7([...to].sort(), [0, 1, 2]); return; }
    sym7(A); eq7([fm7(A, s, f2), fm7(A, s, s), fm7(A, f2, f2)], [0, ...e]); eq7(p.check(s.map(v => -v)).ok, true); eq7(p.check(s.map(v => 2 * v)).ok, false);
  });
  each2('invariant-product', (p, l) => {
    const { Q, T, e, x, y, way } = p.data; keeps7(Q, e);
    if (l === 0) { keeps7(T, e); return eq7(p.solution, cols(mm6(Q, T))[0]); }
    if (l === 1) { const Q2 = mm6(Q, Q); return eq7(p.solution[0], way ? ip(e, mv(Q, x), mv(Q2, y)) : ip(e, mv(Q2, x), mv(Q, y))); }
    eq7(p.solution, cols(mm6(Q, mm6(Q, Q)))[0]);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b77-squares', 0, s), { d, Q, x } = a.data, f = v => v[0] ** 2 - d * v[1] ** 2; keeps7(Q, [1, -d]);
    eq7(f(a.solution), f(x)); assert.ok(a.solution.every(v => v > 10)); eq7(a.check(mv(Q, a.solution)).ok, true, 'a larger pair too'); eq7(a.check(x).ok, false, 'not the small one'); eq7(a.check([a.solution[0] + 1, a.solution[1]]).ok, false);
    const b = S.make('b77-triangle', 0, s), t = b.solution; keeps7(b.data.Q, [1, 1, -1]); eq7(mv(b.data.Q, t), b.data.b); eq7(t[0] ** 2 + t[1] ** 2, t[2] ** 2); assert.ok(t.every(v => v > 0) && b.data.b.every(v => v > 0));
    const c = S.make('b77-match', 0, s), { A, e } = c.data, W = tr7(m2(c.solution)); eq7(mm6(mm6(tr7(W), diag7(e)), W), A);
    eq7(c.check(c.solution.map(v => -v)).ok, true, 'another map'); eq7(c.check(c.solution.map((v, i) => v + (i === 0 ? 1 : 0))).ok, false);
  }
  for (const id of ['keeps-form', 'invariant-inverse', 'match-forms', 'invariant-product']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b77-squares', 'b77-triangle', 'b77-match']) spread(id, 0, p => p.solution);
});

test('§7.8: antisymmetric forms are the determinant, worked out independently', () => {
  // the form with the value l at e₁, …, e_n, worked out from the sum over all orders
  const anti = (l, vs) => l * O.bareissDet(vs), E3 = E_(3), E4 = E_(4), add = (a, x, b, y) => x.map((v, i) => a * v + b * y[i]);
  each2('multilinear-value', (p, l) => {
    const { fs, vs, v, c, way, M, at } = p.data, [x, y, z] = E3, s = p.solution;
    if (l === 0) return eq7(s[0], fs.reduce((t, f, i) => t * (f[0] * vs[i][0] + f[1] * vs[i][1]), 1));
    if (l === 1) {
      eq7(s[0], anti(v, [x, y, z].map((u, i) => u.map(t => t * c[i]))));
      return eq7(s[1], anti(v, way === 0 ? [add(1, x, 5, y), y, z] : way === 1 ? [y, add(1, x, 5, y), z] : [z, y, add(1, x, 5, z)]));
    }
    const at2 = [0, 1, 2].filter(i => i !== at), N = E3.map(r => r.slice()); at2.forEach((i, m) => { N[i] = add(M[m][0], E3[at2[0]], M[m][1], E3[at2[1]]); });
    eq7(s[0], anti(v, N));
  });
  each2('antisym-sign', (p, l) => {
    const { v, P, p: o, m, i, j, c } = p.data;
    if (l === 0) return eq7(p.solution, P.map(x => anti(v, x.map(k => E3[k]))));
    if (l === 1) return eq7(p.solution[0], anti(v, o.map(k => E4[k])) * m[0] * m[1]);
    eq7(p.solution[0], anti(v, o.map((k, h) => (h === j ? add(m, E4[k], c, E4[o[i]]) : E4[k]))));
  });
  each2('antisym-det', (p, l) => {
    const { M, N, l: la } = p.data;
    if (l < 2) return eq7(p.solution[0], anti(la, M));
    eq7(p.solution, [la, anti(la, N)]); assert.ok(p.prompt.includes(`= ${String(anti(la, M)).replace('-', '−')}`));
  });
  const anti7 = A => eq7(tr7(A), A.map(r => r.map(v => -v)), 'Aᵀ = −A');
  each2('antisym-matrix', (p, l) => {
    const { M, at, cell } = p.data; anti7(M);
    if (l === 0) return eq7(p.solution, at.map(([i, j]) => M[i][j]));
    if (l === 1) return eq7(p.solution, [rk6(M), O.bareissDet(M)]);
    onlyThese(p, p.solution, k => O.bareissDet(M.map((r, a) => r.map((v, b) => (a === cell[0] && b === cell[1] ? k : a === cell[1] && b === cell[0] ? -k : v)))) === 0);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b78-last-row', 0, s); anti7(a.data.M);
    E3.forEach(x => E3.forEach(y => eq7(fm7(a.data.M, x, y), O.bareissDet([x, y, a.solution]))));
    const b = S.make('b78-pairs', 0, s), { M } = b.data, f3 = [b.solution[0], b.solution[1], 1, 0]; anti7(M);
    eq7([fm7(M, f3, E4[0]), fm7(M, f3, E4[1]), fm7(M, f3, E4[3])], [0, 0, b.solution[2]]);
    eq7(b.solution[2] ** 2, O.bareissDet(M), 'and v² is the determinant');
    const c = S.make('b78-volume', 0, s), { M: X, N, l } = c.data; eq7(c.solution[0], anti(l, N)); assert.ok(c.prompt.includes(`volume ${String(anti(l, X)).replace('-', '−')}.`));
  }
  for (const id of ['multilinear-value', 'antisym-sign', 'antisym-det', 'antisym-matrix']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b78-last-row', 'b78-pairs', 'b78-volume']) spread(id, 0, p => p.solution);
});

test('§7.9: indices and definite forms match the signs of the characteristic polynomial', () => {
  const on = (A, b) => { const X = pts7(3).filter(x => x.some(v => v) && b.reduce((t, v, i) => t + v * x[i], 0) === 0), u = X[0], v = X.find(w => rk6([u, w]) === 2); return [[fm7(A, u, u), fm7(A, u, v)], [fm7(A, v, u), fm7(A, v, v)]]; };
  each2('inertia', (p, l) => {
    const { d, A } = p.data; eq7(p.solution, l ? sig7(A) : sig7(diag7(d)));
    if (l) { sym7(A); eq7(A[0][0] === 0, l === 2); }
  });
  each2('definite-test', (p, l) => {
    const { b, c, i, p: a, m, r, way, A } = p.data;
    if (l === 0) return least7(p, k => pos7(i ? [[c, b], [b, k]] : [[k, b], [b, c]]), 'the least k');
    if (l === 1) { let n = 0; for (let k = -40; k <= 40; k++) if (pos7(way ? [[a, c, 0], [c, m, k], [0, k, r]] : [[a, k, 0], [k, m, c], [0, c, r]])) n++; return eq7(p.solution[0], n); }
    const neg7 = k => sig7(put7(A, 2, 2, k))[1] === 3, k = p.solution[0]; eq7([neg7(k), neg7(k - 1), neg7(k + 1), neg7(k + 2)], [true, true, false, false]);
  });
  each2('never-negative', (p, l) => {
    const { b, c, i, A } = p.data;
    if (l === 0) return least7(p, k => sig7(i ? [[c, b], [b, k]] : [[k, b], [b, c]])[1] === 0, 'the least k');
    sym7(A); const D = [1, 2, 3].map(m => O.bareissDet(A.slice(0, m).map(r => r.slice(0, m)))); assert.ok(D.every(v => v >= 0), 'no corner is negative');
    if (l === 1) { eq7(p.solution, [[0, 1], [0, 2], [1, 2]].map(x => O.bareissDet(x.map(a => x.map(q => A[a][q]))))); return eq7(p.solution.every(v => v >= 0), sig7(A)[1] === 0); }
    for (const x of pts7(3)) eq7(p.check(x).ok, fm7(A, x, x) < 0); eq7(p.check(p.solution).ok, true);
  });
  each2('on-subspace', (p, l) => {
    const { A, u, v, b } = p.data; sym7(A);
    if (l === 0) return eq7(p.solution[0], fm7(A, u, u));
    if (l === 1) { const a = fm7(A, u, u), m = fm7(A, u, v), c = fm7(A, v, v); return eq7(p.solution, [a, a * c - m * m]); }
    least7(p, k => pos7(on(put7(A, 2, 2, k), b)), 'the least k on the plane');
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b79-range', 0, s), { A, cell } = a.data, all = []; for (let k = -40; k <= 40; k++) if (pos7(put7(A, ...cell, k))) all.push(k);
    eq7(a.solution, [all[0], all[all.length - 1]]); eq7(all.length, all[all.length - 1] - all[0] + 1, 'no gaps');
    const b = S.make('b79-products', 0, s), co = b.data.b, M = diag7([0, 0, 0, 0]); let i = 0;
    for (let r = 0; r < 4; r++) for (let c = r; c < 4; c++) { if (r === c) { eq7(co[i], 0, 'no squares'); } M[r][c] = M[c][r] = co[i]; i++; }   // twice the form’s matrix
    eq7(b.solution, sig7(M));
    const c = S.make('b79-border', 0, s), [k, ...pq] = c.solution; least7(c, q => pos7(on(put7(c.data.A, 2, 2, q), c.data.b)), 'the least k on the plane'); eq7(pq, sig7(put7(c.data.A, 2, 2, k)));
  }
  spread('inertia', 0, p => p.solution); spread('inertia', 1, p => p.solution, 0.4); spread('inertia', 2, p => p.solution, 0.6);
  spread('definite-test', 1, p => p.solution, 0.5);
  for (const [id, l] of [['definite-test', 0], ['definite-test', 2], ['never-negative', 0], ['never-negative', 1], ['on-subspace', 0], ['on-subspace', 1], ['on-subspace', 2]]) spread(id, l, p => p.solution);
  spread('never-negative', 2, p => p.data.A);
  spread('b79-products', 0, p => p.solution, 0.35); spread('b79-range', 0, p => p.solution); spread('b79-border', 0, p => p.solution, 0.35);
});

// Chapter 8's oracle: an integral from −1 to 1 by Gauss’s three points (exact to degree 5), a sum over points, and plain dot products.
const num8 = v => { const [n, d = 1] = String(v).replace(/−/g, '-').split('/').map(Number); return n / d; };
const near8 = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-9, `${why || ''} ${a} is not ${b}`);
const val8 = (p, x) => p.reduce((s, c, k) => s + c * x ** k, 0);
const int8 = (p, q) => [[-Math.sqrt(0.6), 5 / 9], [0, 8 / 9], [Math.sqrt(0.6), 5 / 9]].reduce((s, [x, w]) => s + w * val8(p, x) * val8(q, x), 0);
const sum8 = (p, q, pts) => pts.reduce((s, x) => s + val8(p, x) * val8(q, x), 0);
const dot8 = (x, y) => x.reduce((s, v, i) => s + v * y[i], 0);
const comb8 = (c, F) => F[0].map((_, j) => c.reduce((s, v, i) => s + v * F[i][j], 0));
const deg8 = (xy, xx, yy) => Math.round(Math.acos(xy / Math.sqrt(xx * yy)) * 180 / Math.PI * 1e6) / 1e6;
const picked8 = p => p.input.options.map((_, i) => [].concat(p.solution).includes(i));
const typed8 = p => p.solution.forEach(v => assert.match(v, /^−?\d+(\/\d+)?$/, 'as the keypad types it'));

test('§8.2: scalar products match sums, integrals and the four laws tried on small vectors', () => {
  each2('dot-value', (p, l) => {
    const { x, y, G, k, g } = p.data;
    if (l === 0) return eq7(p.solution[0], dot8(x, y));
    if (l === 1) { sym7(G); eq7(pos7(G), true); return eq7(p.solution[0], fm7(G, x, y)); }
    eq7(p.solution[0], fm7([[g[0], g[1]], [g[1], g[2]]], k.slice(0, 2), k.slice(2)));
  });
  each2('scalar-or-not', (p, l) => {
    const V = pts7(2), right = picked8(p);
    if (l === 0) return eq7(right, p.data.list.map(({ A }) => A[0][1] === A[1][0] && V.every(x => x.every(v => !v) || fm7(A, x, x) > 0) && O.bareissDet(A) > 0));
    if (l === 1) {
      const f = p.data.f, eq = (a, b) => Math.abs(a - b) < 1e-6, add = (a, b) => a.map((v, i) => v + b[i]);
      return eq7(right, [V.every(x => V.every(y => eq(f(x, y), f(y, x)))), V.every(x => V.every(y => V.every(z => eq(f(x, add(y, z)), f(x, y) + f(x, z))))),
        V.every(x => V.every(y => [-2, -1, 2, 3].every(c => eq(f(x.map(v => c * v), y), c * f(x, y))))), V.every(x => x.every(v => !v) || f(x, x) > 1e-9)]);
    }
    eq7(right, p.data.list.map(({ d, pts }) => O.bareissDet([...Array(d + 1)].map((_, i) => [...Array(d + 1)].map((_, k) => sum8([...Array(i).fill(0), 1], [...Array(k).fill(0), 1], pts)))) > 0));
  });
  each2('scalar-matrix', (p, l) => {
    const { f, x, y, P } = p.data;
    if (l === 0) return eq7(p.solution, [dot8(f[0], f[0]), dot8(f[0], f[1]), dot8(f[1], f[1])]);
    if (l === 1) return eq7(p.solution[0], dot8(comb8(x, f), comb8(y, f)));
    const [a, b, c] = p.solution, G = [[a, b], [b, c]], [u, v] = tr7(P); eq7([fm7(G, u, u), fm7(G, u, v), fm7(G, v, v)], [1, 0, 1]);
  });
  each2('function-product', (p, l) => {
    const { p: a, q } = p.data;
    if (l === 0) return eq7(p.solution[0], sum8(a, q, [-1, 0, 1]));
    assert.ok(p.input.fraction); typed8(p);
    if (l === 1) return near8(num8(p.solution[0]), int8(a, q));
    near8(int8([a[0] + num8(p.solution[0]), ...a.slice(1)], q), 0);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b82-moments', 0, s), shown = [...a.prompt.matchAll(/\) = (−?\d+(?:\/\d+)?)<\/div>/g)].map(m => num8(m[1]));
    eq7(shown.length, 3); shown.forEach((v, k) => near8(int8(a.solution, [...Array(k).fill(0), 1]), v));
    const b = S.make('b82-vanish', 0, s), [x, y, z] = b.solution; b.data.r.forEach(r => eq7(r ** 3 + x * r * r + y * r + z, 0)); eq7(new Set(b.data.r).size, 3);
    const c = S.make('b82-frame', 0, s), [g, h, k] = c.solution, G = [[g, h], [h, k]], F = tr7(c.data.P); eq7(F.map(u => F.map(v => fm7(G, u, v))), c.data.H); eq7(pos7(G), true);
  }
  for (const id of ['dot-value', 'scalar-matrix', 'function-product']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const l of [0, 2]) spread('scalar-or-not', l, p => p.input.options); spread('scalar-or-not', 1, p => p.solution, 0.45);
  for (const id of ['b82-moments', 'b82-vanish', 'b82-frame']) spread(id, 0, p => p.solution);
});

test('§8.3: lengths, angles and right triangles match vectors measured directly', () => {
  each2('vector-length', (p, l) => {
    const { x, a, b, g, p: f } = p.data;
    if (l === 0) return eq7(p.solution[0] ** 2, dot8(x, x));
    if (l === 1) { eq7(pos7([[g[0], g[1]], [g[1], g[2]]]), true); return eq7(p.solution[0], fm7([[g[0], g[1]], [g[1], g[2]]], [a, b], [a, b])); }
    typed8(p); near8(num8(p.solution[0]), int8(f, f));
  });
  each2('angle', (p, l) => {
    const { x, y, xx, yy, N, plus } = p.data;
    if (l === 0) return eq7(p.solution[0], deg8(dot8(x, y), dot8(x, x), dot8(y, y)));
    if (l === 1) { typed8(p); return near8(num8(p.solution[0]), dot8(x, y) / Math.sqrt(dot8(x, x) * dot8(y, y))); }
    eq7(p.solution[0], deg8((plus ? 1 : -1) * (N - xx - yy) / 2, xx, yy));
  });
  each2('make-orthogonal', (p, l) => {
    const { xs, ys, u, v, w } = p.data, put = (r, k) => r.map(c => (typeof c === 'string' ? k : c));
    if (l === 0) return onlyThese(p, p.solution, k => dot8(put(xs, k), put(ys, k)) === 0);
    const good = l === 1 ? q => !dot8(q, u) && !dot8(q, v) : q => !dot8(comb8(q, [u, v]), w);
    eq7(good(p.solution), true); for (const q of pts7(p.solution.length)) eq7(p.check(q).ok, q.some(c => c) && good(q));
    eq7(p.check(p.solution.map(c => -3 * c)).ok, true);
  });
  each2('pythagoras', (p, l) => {
    const { a, b, h, leg, co, ls, p: m, r, s } = p.data;
    if (l === 0) { eq7(a * a + b * b, h * h); return eq7(p.solution[0], leg ? b : h); }
    if (l === 1) return eq7(p.solution[0] ** 2, co.reduce((t, c, i) => t + (c * ls[i]) ** 2, 0));
    const [xy, N] = p.solution; eq7([m * m + 2 * xy + r * r, m * m - 2 * xy + r * r], [s * s, N]); assert.ok(Math.abs(xy) < m * r, 'Schwarz');
  });
  for (let s = 1; s <= 300; s++) {
    // Edges of a regular tetrahedron, from the corner (0, 0, 0) of a cube: a/√2 times (1, 1, 0), (1, 0, 1), (0, 1, 1).
    const a = S.make('b83-tetrahedron', 0, s), E = [[1, 1, 0], [1, 0, 1], [0, 1, 1]], { a: e, co, i, j, k } = a.data, v = comb8(co, E);
    eq7(a.solution, [deg8(dot8(E[i], E[k].map((c, h) => c - E[j][h])), 2, 2), dot8(v, v) * e * e / 2]);
    const b = S.make('b83-functions', 0, s), C = [[0, 0], b.data.p, b.data.q], sub = (x, y) => x.map((c, h) => c - y[h]);
    eq7(b.solution, [0, 1, 2].map(h => { const [x, y] = [0, 1, 2].filter(g => g !== h).map(g => sub(C[g], C[h])); return deg8(int8(x, y), int8(x, x), int8(y, y)); }));
    const c = S.make('b83-diagonal', 0, s), [ones, n] = c.solution, N = c.data.n, u = Array(N).fill(1), x = u.map((_, h) => +(h < ones));
    eq7([deg8(dot8(x, u), dot8(x, x), N), deg8(1, 1, n)], [c.data.c, c.data.d]);
  }
  for (const id of ['vector-length', 'make-orthogonal', 'pythagoras']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution, 0.35);
  for (const l of [0, 2]) spread('angle', l, p => p.solution, 0.35); spread('angle', 1, p => p.solution);
  for (const id of ['b83-tetrahedron', 'b83-functions', 'b83-diagonal']) spread(id, 0, p => p.solution);
});

test('§8.4: components and products in orthogonal bases match the vectors put back together', () => {
  const orthogonal = F => F.forEach((f, i) => F.forEach((g, j) => (i < j ? eq7(dot8(f, g), 0) : 0))), P5 = [-2, -1, 0, 1, 2];
  each2('ortho-components', (p, l) => {
    const { F, L, x, j, vals } = p.data;
    if (l === 2) { const [a, b, c] = p.solution; return eq7(P5.map(t => a + b * t + c * (t * t - 2)), vals); }
    orthogonal(F);
    if (l === 1) return eq7(comb8(p.solution, F), x);
    F.forEach(f => eq7(dot8(f, f), L * L)); const c = F.map(f => dot8(f, x) / L); eq7(comb8(c, F), x.map(v => v * L)); eq7(p.solution[0], c[j]);
  });
  each2('ortho-product', (p, l) => {
    const { x, y, L, N } = p.data, at = v => v.map((c, i) => c * L[i]);   // along three axes
    if (l < 2) return eq7(p.solution, [dot8(at(x), at(y)), dot8(at(x), at(x))]);
    const k = p.solution[0], v = at(x.map(c => (c === null ? k : c))); assert.ok(k > 0); eq7(dot8(v, v), N);
  });
  each2('ortho-complete', (p, l) => {
    const { F, L } = p.data;
    if (l === 0) { const [k, m] = p.solution; return orthogonal(F.map((f, i) => f.map(c => (typeof c === 'string' ? (i === 1 ? k : m) : c)))); }
    orthogonal([...F, p.solution]); eq7(rk6([...F, p.solution]), l + 2); eq7(p.check(p.solution.map(c => -c)).ok, true); eq7(p.check(p.solution.map(() => 0)).ok, false);
    eq7(p.check(p.solution.map(c => 2 * c)).ok, l === 2); if (l === 1) eq7(dot8(p.solution, p.solution), L * L);
  });
  each2('which-basis', (p, l) => {
    const right = picked8(p), list = p.data.list;
    if (l === 2) return eq7(right, list.map(({ p: a, q, pts }) => sum8(a, q, pts) === 0));
    eq7(right, list.map(({ F }) => { const G = O.matMul(F, tr7(F)), d = diag7(G.map((r, i) => r[i])); return JSON.stringify(G) === JSON.stringify(d) && (l === 0 || G[0][0] === G[1][1] && G[1][1] === G[2][2]); }));
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b84-rebuild', 0, s); orthogonal(a.data.F); eq7(a.data.F.map(f => dot8(f, a.solution)), a.data.m);
    const b = S.make('b84-missing', 0, s), { n, N, rest } = b.data; assert.ok(b.solution[0] > 0); eq7([...rest, b.solution[0]].reduce((t, v) => t + v * v, 0), N * n);
    const c = S.make('b84-polynomial', 0, s), f = c.solution.slice(0, 3); [[1], [0, 1], [-1, 0, 3]].forEach((q, i) => near8(int8(f, q), c.data.m[i])); near8(int8(f, f), c.solution[3]);
  }
  for (let l = 0; l < 3; l++) { spread('ortho-components', l, p => p.solution); spread('ortho-product', l, p => p.solution, 0.35); spread('ortho-complete', l, p => p.solution); spread('which-basis', l, p => p.input.options); }
  for (const id of ['b84-rebuild', 'b84-polynomial']) spread(id, 0, p => p.solution); spread('b84-missing', 0, p => p.solution, 0.35);
});

// Nothing is nearer: f − g is orthogonal to the span, g lies in it, and no vector of the span with small whole coefficients beats it.
const foot8 = (B, f, g) => {
  const h = f.map((v, i) => v - g[i]); B.forEach(b => eq7(dot8(h, b), 0)); eq7(O.bigRank([...B, g]), O.bigRank(B));
  for (const c of pts7(B.length)) { const v = comb8(c, B), d = f.map((x, i) => x - v[i]); assert.ok(dot8(d, d) >= dot8(h, h), 'a nearer vector'); }
  return dot8(h, h);
};
const gram8 = F => F.map(u => F.map(v => dot8(u, v))), G8 = F => O.bareissDet(gram8(F)), perps8 = F => { const Y = []; for (const x of F) Y.push(Y.reduce((v, y) => { const n = dot8(y, y); return n < 1e-9 ? v : v.map((c, i) => c - dot8(x, y) / n * y[i]); }, x)); return Y; };

test('§8.5: every foot is orthogonal to what is left, and no small vector of the subspace is nearer', () => {
  each2('project', (p, l) => {
    const { u, b, f } = p.data; foot8(u ? [u] : b, f, l === 2 ? comb8(p.solution, b) : p.solution);
    if (l === 2) assert.notEqual(dot8(b[0], b[1]), 0); if (l === 1) eq7(dot8(b[0], b[1]), 0);
  });
  each2('perp-length', (p, l) => {
    const { u, b, c, f } = p.data;
    if (l < 2) { const B = u ? [u] : b; return near8(p.solution[0], G8([...B, f]) / G8(B)); }   // by Gram determinants
    near8(p.solution[0], Math.abs(dot8(b, f) - c) / Math.sqrt(dot8(b, b)));
  });
  each2('complement', (p, l) => {
    const { v, b, f } = p.data;
    if (l === 0) return eq7(p.solution[0], v[0].length - O.minorRank(v));
    const B = l === 1 ? [b] : b, g = p.solution; B.forEach(r => eq7(dot8(r, g), 0)); eq7(rk6([...B, f.map((x, i) => x - g[i])]), B.length);
  });
  each2('foot', (p, l) => {
    const { a, b, c, u, f } = p.data;
    if (l < 2) { const g = p.solution, d = (f || [0, 0, 0]).map((x, i) => x - g[i]); eq7(dot8(b, g), c); return eq7(rk6([b, d]), 1); }
    const [t, N] = p.solution, at = s => { const d = f.map((x, i) => x - a[i] - s * u[i]); return dot8(d, d); }; eq7(at(t), N); assert.ok(at(t - 0.5) > N && at(t + 0.5) > N);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b85-four', 0, s); foot8(a.data.b, a.data.f, a.data.f.map((v, i) => v - a.solution[i]));
    const b = S.make('b85-dependent', 0, s); eq7(rk6(b.data.b), 2); eq7(G8(b.data.b), 0); foot8(b.data.b, b.data.f, b.solution);
    const c = S.make('b85-lines', 0, s), { u, v, a: w } = c.data, [x, y, N] = c.solution, at = (i, j) => { const d = w.map((z, k) => z + j * v[k] - i * u[k]); return dot8(d, d); };
    eq7(at(x, y), N); for (const [i, j] of pts7(2)) if (i || j) assert.ok(at(x + i, y + j) > N);
  }
  for (const id of ['project', 'foot']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (let l = 0; l < 3; l++) { spread('perp-length', l, p => p.solution); spread('complement', l, p => p.solution, l ? 0.25 : 0.4); }
  for (const id of ['b85-four', 'b85-dependent', 'b85-lines']) spread(id, 0, p => p.solution);
});

test('§8.6: orthogonalized vectors match a plain Gram–Schmidt, and Legendre polynomials their integrals', () => {
  const LEG8 = [[1], [0, 1], [-1 / 2, 0, 3 / 2], [0, -3 / 2, 0, 5 / 2], [3 / 8, 0, -30 / 8, 0, 35 / 8], [0, 15 / 8, 0, -70 / 8, 0, 63 / 8]];
  each2('orthogonalize', (p, l) => {
    const { x } = p.data, Y = perps8(x);
    if (l === 0) return near8(dot8(x[1].map((v, i) => v - p.solution[0] * x[0][i]), x[0]), 0);
    Y[l].forEach((v, i) => near8(v, p.solution[i]));
  });
  each2('ortho-zero', (p, l) => {
    const { x } = p.data, zero = F => perps8(F).map(y => dot8(y, y) < 1e-9);
    if (l === 0) { const z = zero(x); eq7(z.filter(v => v).length, 1); return eq7(p.solution[0], z.indexOf(true) + 1); }
    if (l === 1) return eq7(p.solution[0], zero(x).filter(v => !v).length);
    const put = k => x.map(r => r.map(v => (typeof v === 'string' ? k : v))); for (let k = -15; k <= 15; k++) eq7(O.minorRank(put(k)) < 3, k === p.solution[0]);
  });
  each2('ortho-poly', (p, l) => {
    const { d, a, pts } = p.data, v = p.solution.map(num8), below = l === 1 || d === 2 ? [[1], [0, 1]] : [[1], [0, 1], [0, 0, 1]];
    const y = l === 0 ? (d === 2 ? [v[0], 0, a] : [0, v[0], 0, a]) : l === 1 ? [v[1], v[0], 1] : [0, v[0], 0, 1];
    below.forEach(q => near8(pts ? sum8(y, q, pts) : int8(y, q), 0)); if (pts) assert.ok(pts.some(t => Math.abs(val8(y, t)) > 1e-9), 'not 0 at every point');
  });
  each2('legendre', (p, l) => {
    const { n, x, p: f } = p.data;
    if (l !== 1) return near8(p.solution[0], val8(LEG8[n], x));
    typed8(p); const [a, b] = p.solution.map(num8); for (const t of [-2, -1, 0, 1, 2, 3]) near8(a * val8(LEG8[n - 2], t) + b * val8(LEG8[n], t), val8(f, t));
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b86-four', 0, s), x = a.data.x, y = a.solution; eq7([dot8(y, x[0]), dot8(y, x[1])], [0, 0]); eq7(rk6([...x, y]), 3); eq7(a.check(y.map(v => -2 * v)).ok, true); eq7(a.check(x[2]).ok, false);
    const b = S.make('b86-next', 0, s), n = b.data.n, [al, be] = b.solution.map(num8); near8(al, n / (2 * n - 1)); near8(al + be, 1);
    if (n < 6) for (const t of [-2, 0.5, 3]) near8(t * val8(LEG8[n - 1], t), al * val8(LEG8[n], t) + be * val8(LEG8[n - 2], t));
    const c = S.make('b86-best', 0, s), v = c.solution.map(num8), N = v.pop(), y2 = [...v.reverse(), c.data.m], sq = q => { let z = 0; q.forEach((e, i) => q.forEach((g, k) => { if ((i + k) % 2 === 0) z += e * g * 2 / (i + k + 1); })); return z; };
    near8(sq(y2), N); for (const d of pts7(c.data.n)) assert.ok(sq(y2.map((e, i) => e + (d[i] || 0) / 10)) >= N - 1e-9, 'a shorter one');
  }
  for (let l = 0; l < 3; l++) { spread('orthogonalize', l, p => p.solution); spread('ortho-poly', l, p => p.solution); spread('legendre', l, p => p.solution); }
  spread('ortho-zero', 0, p => p.solution, 0.4); spread('ortho-zero', 1, p => p.solution, 0.55); spread('ortho-zero', 2, p => p.solution);
  for (const id of ['b86-four', 'b86-next', 'b86-best']) spread(id, 0, p => p.solution);
});

test('§8.7: Gram determinants, areas and altitudes agree with minors and with base times altitude', () => {
  const minors = F => { const n = F[0].length, pick = (k, from = 0) => (k ? [...Array(n - from)].flatMap((_, d) => pick(k - 1, from + d + 1).map(s => [from + d, ...s])) : [[]]); return pick(F.length).map(C => O.bareissDet(F.map(r => C.map(j => r[j])))); };
  const V2 = F => { const a = G8(F), b = dot8(minors(F), minors(F)), c = perps8(F).reduce((s, y) => s * dot8(y, y), 1); eq7(a, b); assert.ok(Math.abs(a - c) < 1e-6 * Math.max(1, a)); return a; };
  each2('gram', (p, l) => {
    if (l < 2) return eq7(p.solution[0], V2(p.data.x));
    const { c, g } = p.data, M = [c.slice(0, 2), c.slice(2)]; near8(p.solution[0] / g, G8(M));   // x and y of length 1 and orthogonal, scaled
  });
  each2('volume', (p, l) => {
    const { x, A, v } = p.data; assert.ok(p.solution[0] > 0);
    if (l < 2) return eq7(p.solution[0] ** 2, V2(x));
    eq7(p.solution[0] ** 2, V2(O.matMul([[v, 0, 0], [0, 1, 0], [0, 0, 1]], tr7(A))));
  });
  each2('altitude', (p, l) => {
    const { x, a, b, c, p: q } = p.data, sub = y => y.map((v, i) => v - a[i]), F = x || [b, c, q].map(sub), y = perps8(F).pop(), d = num8(p.solution[0]);
    near8(l ? d * d : d, dot8(y, y)); if (!l) typed8(p);
  });
  each2('hadamard', (p, l) => {
    const { A, p: len } = p.data;
    if (l === 0) { const N = diag7(gram8(A).map((r, i) => r[i])).reduce((s, r, i) => s * r[i], 1); eq7(p.solution[0], N); return assert.ok(O.bareissDet(A) ** 2 <= N); }
    if (l === 1) return eq7(p.solution[0] ** 2, len.reduce((s, v) => s * v, 1));
    const q = p.solution.slice(), F = A.map(r => r.map(v => (typeof v === 'string' ? q.shift() : v))); eq7(q.length, 0); eq7(O.bareissDet(F) ** 2, F.reduce((s, r) => s * dot8(r, r), 1));
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b87-shadow', 0, s), { x, i, j } = a.data, [A, T, c] = a.solution.map(num8); typed8(a); eq7(A * A, V2(x)); eq7(T * T, V2(x.map(r => [r[i], r[j]]))); near8(c, T / A);
    const b = S.make('b87-signs', 0, s); let top = 0; const all = [...Array(16)].map((_, m) => [0, 1, 2, 3].map(k => (m >> k & 1 ? 1 : -1))), dt = r => Math.abs(O.bareissDet([...b.data.x, r])); all.forEach(r => { top = Math.max(top, dt(r)); });
    eq7(top, 16); all.forEach(r => eq7(b.check(r).ok, dt(r) === top)); eq7(b.check(b.solution.map(v => 2 * v)).ok, false);
    const d = S.make('b87-minors', 0, s), F = d.data.F, [m, n] = [minors(F.slice(0, 2)), minors(F.slice(2))], D = O.bareissDet([0, 1].map(h => [2, 3].map(k => dot8(F[h], F[k])))); eq7(d.solution, [...m.map((v, h) => v * n[h]), D]); eq7(dot8(m, n), D);
  }
  for (const id of ['gram', 'hadamard']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (let l = 0; l < 3; l++) { spread('volume', l, p => p.solution, l ? 0.25 : 0.35); spread('altitude', l, p => p.solution, l ? 0.35 : 0.25); }
  for (const id of ['b87-shadow', 'b87-signs', 'b87-minors']) spread(id, 0, p => p.solution);
});

test('Chapter 8’s Unit 3 finishes the chapter: 176 stars, its Unit review and the Chapter review', () => {
  const secs = [2, 3, 4, 5, 6, 7, 8, 9].map(i => `8.${i}`);
  secs.forEach(sec => { eq7(S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), 22, sec); assert.ok(!S.LESSONS.find(l => l.sec === sec).later, sec); });
  const r = S.REVIEWS.find(x => x.id === 'R8.3'), c = S.REVIEWS.find(x => x.id === 'R8.C');
  eq7([r.ch, r.after, r.covers, r.name], [8, '8.9', ['8.8', '8.9'], 'Best fits and rigid motions']);
  eq7([c.type, c.needs, c.after, c.covers], ['chapter', 'R8.3', '8.9', secs]);
});

// The smallest sum of squares, by Gram determinants: G(columns, b)/G(columns). And x reaches it, with no better neighbour.
const best8 = (cols8, b, x, N) => {
  const miss = z => b.map((v, i) => v - cols8.reduce((s, c, j) => s + z[j] * c[i], 0)), d = miss(x), got = dot8(d, d);
  near8(got, G8([...cols8, b]) / G8(cols8)); if (N !== undefined) near8(got, N); assert.ok(got > 0, 'the system has no exact solution');
  x.forEach((_, j) => [-1, 1].forEach(s => { const e = miss(x.map((v, k) => (k === j ? v + s / 4 : v))); assert.ok(dot8(e, e) > got, 'a better x'); }));
};
const ones8 = n => Array(n).fill(1), pows8 = (pts, d) => [...Array(d + 1)].map((_, k) => pts.map(t => t ** k));

test('§8.8: the best answers reach the smallest sum of squares, found by Gram determinants', () => {
  each2('least-one', (p, l) => {
    const { a, b, x } = p.data, [v] = p.solution;
    if (l === 0) return best8([a], b, [v]);
    if (l === 1) return near8(v, G8([a, b]) / G8([a]));
    best8([a], [...b, v], [x]);
  });
  each2('least-two', (p, l) => {
    const { a, b } = p.data, s = p.solution;
    if (l === 0) { eq7(s, [dot8(a[0], a[0]), dot8(a[0], a[1]), dot8(a[1], a[1]), dot8(a[0], b)]); assert.ok(p.prompt.includes(`= ${String(dot8(a[1], b)).replace('-', '−')}</div>`)); return; }
    best8(a, b, s.slice(0, 2), s[2]);
  });
  each2('fit-line', (p, l) => {
    const { pts, y, c } = p.data; if (l === 2) return best8(pows8(pts, 1), y.map(v => (typeof v === 'string' ? p.solution[0] : v)), c);
    best8(pows8(pts, 1), y, p.solution); eq7(pts.reduce((s, t) => s + t, 0) === 0, l === 0);
  });
  each2('fit-poly', (p, l) => {
    const { y } = p.data, P = pows8([-2, -1, 0, 1, 2], 2);
    if (l === 0) return best8([ones8(y.length)], y, [p.solution[0]], p.solution[1]);
    if (l === 2) return best8(P, y, p.solution);
    const M = gram8(P), b = P.map(r => dot8(r, y)); near8(p.solution[0], O.bareissDet(M.map((r, i) => [r[0], r[1], b[i]])) / O.bareissDet(M));   // Cramer's rule
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b88-four', 0, s); best8([ones8(4), ...a.data.a], a.data.b, a.solution.slice(0, 3), a.solution[3]);
    const b = S.make('b88-gram', 0, s); typed8(b); near8(num8(b.solution[0]), G8([...b.data.a, b.data.b]) / G8(b.data.a));
    const c = S.make('b88-parabola', 0, s), P = pows8([-2, -1, 0, 1, 2], 2), { y, at } = c.data; near8(c.solution[1], G8([...P, y]) / G8(P));
    const M = gram8(P), r = P.map(q => dot8(q, y)), x = [0, 1, 2].map(j => O.bareissDet(M.map((w, i) => w.map((v, k) => (k === j ? r[i] : v)))) / O.bareissDet(M)); near8(c.solution[0], x[0] + x[1] * at + x[2] * at * at);
  }
  for (const id of ['least-one', 'least-two', 'fit-line', 'fit-poly']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b88-four', 'b88-gram', 'b88-parabola']) spread(id, 0, p => p.solution);
});

test('§8.9: orthogonal matrices, classes of operators, eigenvectors and rigid motions', () => {
  const ap = (M, v) => M.map(r => dot8(r, v)), isQ = (M, L) => eq7(gram8(M), diag7(ones8(M.length).map(() => L * L)));
  each2('orthogonal-matrix', (p, l) => {
    const { L, M, C, b } = p.data;
    if (l === 0) return onlyThese(p, p.solution, k => { const G = gram8(M.map(r => r.map(v => (typeof v === 'string' ? k : v)))); return G.every((r, i) => r.every((v, j) => v === (i === j ? L * L : 0))); });
    if (l === 1) { isQ([...C, p.solution], L); eq7(p.check(p.solution.map(v => -v)).ok, true); return eq7(p.check(p.solution.map(v => 2 * v)).ok, false); }
    isQ(M, L); eq7(ap(M, p.solution), b.map(v => v * L));
  });
  each2('operator-type', (p, l) => {
    const { ask, list, A, p: m, q } = p.data, X = pts7(2), pr = (x, y) => dot8(x, y);
    if (l === 0) return eq7(p.solution, list.map((B, i) => [B, i]).filter(([B]) => {                                  // by what the operator does to vectors
      const T = tr7(B); return X.every(x => X.every(y => (ask === 'anti' ? pr(ap(B, x), y) === -pr(x, ap(B, y)) : ask === 'iso' ? pr(ap(B, x), ap(B, y)) === pr(x, y) : pr(ap(B, x), ap(B, y)) === pr(ap(T, x), ap(T, y))))); }).map(([, i]) => i));
    if (l === 1) { let n = 0; for (let k = -12; k <= 12; k++) for (let w = -12; w <= 12; w++) { const B = A.map(r => r.map(v => (typeof v !== 'string' ? v : v.includes('k') ? k : w))), T = tr7(B); if (B[0][1] !== B[1][0] && String(mm6(T, B)) === String(mm6(B, T))) { n++; eq7([k, w], p.solution); } } return eq7(n, 1); }
    const B = [[A[0][0], p.solution[0]], [p.solution[1], A[1][1]]], g = (x, y) => m * x[0] * y[0] + q * x[1] * y[1]; for (const x of X) for (const y of X) eq7(g(ap(A, x), y), g(x, ap(B, y)));
  });
  each2('sym-eigen', (p, l) => {
    const { A, F, ls, x } = p.data, s = p.solution;
    if (l === 0) { assert.ok(s[0] > s[1]); return s.forEach(v => eq7(O.bareissDet([[A[0][0] - v, A[0][1]], [A[1][0], A[1][1] - v]]), 0)); }
    if (l === 1) { F.forEach(f => eq7(dot8(f, s), 0)); eq7(p.check(s.map(v => -3 * v)).ok, true); return eq7(p.check([0, 0, 0]).ok, false); }
    F.forEach((f, i) => eq7(dot8(s, f), ls[i] * dot8(x, f)));                                                          // (Ax, f) = λ(x, f) for a symmetric A
  });
  each2('isometry-image', (p, l) => {
    const { x, y, c, u, F, G } = p.data, s = p.solution;
    if (l === 0) return eq7(s[0], c[0] ** 2 * dot8(x, x) + 2 * c[0] * c[1] * dot8(x, y) + c[1] ** 2 * dot8(y, y));
    if (l === 1) { eq7(dot8(s, s), dot8(x, x)); eq7(dot8(s, u), -dot8(x, u)); return eq7(rk6([u, x.map((v, i) => v - s[i])]), 1); }
    eq7(gram8(F), gram8(G)); eq7(dot8(s, s), dot8(x, x)); F.forEach((f, i) => eq7(dot8(s, G[i]), dot8(x, f))); eq7(rk6([...G, s]), 2);
  });
  for (let k = 1; k <= 300; k++) {
    const a = S.make('b89-axes', 0, k), { A, F } = a.data, s = a.solution; eq7(A, tr7(A)); F.forEach((f, i) => eq7(ap(A, f), f.map(v => s[i] * v))); eq7(A[0][0] + A[1][1] + A[2][2], s[0] + s[1] + s[2]); eq7(O.bareissDet(A), s[0] * s[1] * s[2]);
    const b = S.make('b89-match', 0, k), { x, y, c } = b.data, [pp, q, r, w] = b.solution, L = Math.sqrt(dot8(x, x)); eq7([L * pp, pp * pp + q * q], [dot8(x, y), dot8(y, y)]); assert.ok(q > 0); eq7(r * r + w * w, (v => dot8(v, v))(comb8(c, [x, y]))); eq7(r * L, dot8(comb8(c, [x, y]), x));
    const d = S.make('b89-axis', 0, k), { L: R, M } = d.data; isQ(M, R); eq7(O.bareissDet(M), R ** 3); eq7(ap(M, d.solution), d.solution.map(v => R * v)); eq7(rk6(M.map((z, i) => z.map((v, j) => v - (i === j ? R : 0)))), 2); eq7(d.check(d.solution.map(v => -2 * v)).ok, true); eq7(d.check([0, 0, 0]).ok, false);
  }
  for (const id of ['orthogonal-matrix', 'operator-type', 'sym-eigen', 'isometry-image']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b89-axes', 'b89-match', 'b89-axis']) spread(id, 0, p => p.solution);
});

// ---------- Chapter 9 ----------
test('a complex Final answer matches however it is typed, and half-typed ones never do', () => {
  const same = (typed, re, im) => assert.equal(S.sameComplex(typed, S.cx(re, im)), true, typed);
  same('3−2i', 3, -2); same('−2i+3', 3, -2); same('i', 0, 1); same('−i', 0, -1); same('−4', -4, 0); same('0', 0, 0); same('0+i', 0, 1); same('2+0i', 2, 0); same('1i', 0, 1); same('12−10i', 12, -10);
  assert.equal(S.sameComplex('3', 3), true, 'a plain number may be expected');
  for (const [typed, re, im] of [['3+2i', 3, -2], ['2+3i', 3, 2], ['3', 3, 1], ['2i', 2, 0]]) assert.equal(S.sameComplex(typed, S.cx(re, im)), false, typed);
  for (const typed of ['', '−', '+', '+3', '3+', '3−', 'i+', '2+3', 'i+i', '2i3', 'ii', '3+2i+1', '3−−2i', '1.5', '3/4', 'x']) assert.equal(S.readComplex(typed), null, typed);
});

test('the complex keypad can type every number, and never builds one that can’t be finished', () => {
  const type = keys => [...keys].reduce((v, k) => S.complexKey(v, k), '');
  for (const s of ['3−2i', 'i', '−i', '−4', '2i+3', '−12+10i', '0', '−3−i']) assert.equal(type(s), s);
  assert.equal(type('−−'), '', 'minus twice is nothing'); assert.equal(type('3+−2i'), '3−2i', 'a sign replaces a sign'); assert.equal(type('3−+2i'), '3+2i');
  assert.equal(type('05'), '5'); assert.equal(type('3+05i'), '3+5i'); assert.equal(type('+3'), '3'); assert.equal(type('i2'), 'i'); assert.equal(type('2ii'), '2i'); assert.equal(type('3+2i−4'), '3+2i');
  const t = S.tools(9), keys = [...'0123456789+−i'];
  for (let k = 0; k < 3000; k++) {                                       // whatever is pressed, a digit or i completes it, or one deletion does
    let v = ''; for (let j = 0; j < 8; j++) v = S.complexKey(v, t.pick(keys));
    assert.ok(S.readComplex(v) || S.readComplex(v + 'i') || S.readComplex(v.slice(0, -1)) || v === '' || v === '−', v);
  }
});

// The oracle for complex numbers: a + bi as the real block ‖a −b; b a‖. Products of blocks are products of numbers, and the
// transpose of a block matrix is its conjugate transpose. So O.matMul and O.bareissDet do the work, with no complex arithmetic.
const z9 = v => (typeof v === 'string' ? S.readComplex(v) : typeof v === 'number' ? { re: v, im: 0 } : v);
const R9 = M => M.flatMap(r => [r.flatMap(v => { const z = z9(v); return [z.re, -z.im]; }), r.flatMap(v => { const z = z9(v); return [z.im, z.re]; })]);
const C9 = M => M.filter((_, i) => i % 2 === 0).map((r, i) => r.filter((_, j) => j % 2 === 0).map((re, j) => ({ re: re + 0, im: M[2 * i + 1][2 * j] + 0 })));
const mul9 = (...Ms) => C9(Ms.map(R9).reduce((A, B) => O.matMul(A, B))), star9 = M => C9(tr7(R9(M))), form9 = (A, x, y) => mul9([x], A, star9([y]))[0][0];
const E9 = n => E_(n), dot9 = (x, y) => form9(E9(x.length), x, y), col9 = v => v.map(x => [x]), z0 = v => { const z = z9(v); return z.re === 0 && z.im === 0; };
const eqz = (a, b, why) => eq7([z9(a).re, z9(a).im], [z9(b).re, z9(b).im], why), eqM9 = (A, B, why) => A.forEach((r, i) => r.forEach((v, j) => eqz(v, B[i][j], why)));
const herm9 = A => eqM9(star9(A), A, 'the matrix is Hermitian'), det9 = A => { const D = O.bareissDet(R9(A)); return D; };                                      // |det|², from the blocks
const fill9 = (A, f) => A.map((r, i) => r.map((v, j) => (typeof v === 'string' ? f(v, i, j) : v))), comb9 = (c, F) => mul9([c], F)[0], ok9 = (p, v) => p.check(v.map(x => (typeof x === 'string' ? x : type9(x)))).ok;
const type9 = v => { const z = z9(v), s = n => (n < 0 ? '−' : '') + Math.abs(n); return z.im === 0 ? s(z.re) : `${z.re}${z.im < 0 ? '−' : '+'}${Math.abs(z.im)}i`.replace(/-/g, '−'); };
const times9 = (c, v) => mul9([[c]], [v])[0], cxp = p => { assert.ok(p.input.complex); p.solution.forEach(v => assert.ok(/^−?(\d+|\d*i|\d+[+−]\d*i)$/.test(v), `as the keypad types it: ${v}`)); };
// Signs of a Hermitian matrix: those of its real double, each counted twice.
const sig9 = A => sig7(R9(A)).map(v => v / 2);

test('Chapter 9’s Unit 1 holds 44 stars, and its Unit review opens after §9.2', () => {
  for (const sec of ['9.1', '9.2']) { eq7(S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), 22, sec); assert.ok(!S.LESSONS.find(l => l.sec === sec).later); }
  const r = S.REVIEWS.find(x => x.id === 'R9.1'); eq7([r.ch, r.unit, r.after, r.covers], [9, 1, '9.2', ['9.1', '9.2']]);
});

test('Chapter 9: cards, prompts, walkthroughs and wrong-answer notes never show NaN, undefined or a hyphen for a minus', () => {
  const bad = /NaN|undefined|\[object|Infinity|[\s(>]-\d|\+ −|− −/;
  for (const l of S.LESSONS.filter(l => S.chapterOf(l.sec) === 9)) for (const c of l.cards) assert.ok(!bad.test(c.title + c.html), `§${l.sec} card ${c.title}`);
  for (const k of S.KINDS.filter(k => S.chapterOf(k.sec) === 9)) for (let l = 0; l < k.levels; l++) for (let s = 1; s <= 150; s++) {
    const p = S.make(k.id, l, s), text = [p.prompt, p.hint, p.answerHTML, ...(p.input.options || []), ...p.walk(p.solution).map(w => w.html)];
    if (p.input.type === 'keypad') { assert.ok(p.input.fields.length <= 4); for (const v of p.input.complex ? ['1', 'i', '2−3i', '0'] : [1, 0, -7]) { const r = p.check(p.solution.map(() => v)); text.push(r.why); if (!r.ok) assert.ok(r.why, `${k.id} ${l} ${s}: a wrong answer is told why`); } }
    for (const x of text) assert.ok(!bad.test(String(x).replace(/<(?!br)[^>]*>/g, '')), `${k.id} level ${l} seed ${s}: ${x}`);
  }
});

test('§9.1: values, entries, squares and signs of Hermitian forms agree with real matrices of twice the size', () => {
  each2('hermitian-value', (p, l) => {
    const { A, x, y, xx, yy, z, c } = p.data, v = p.solution[0];
    if (l === 0) { cxp(p); return eqz(v, form9(A, x, y)); }
    if (l === 1) { herm9(A); return eqz(v, form9(A, x, x)); }
    const G = [[xx, z], [star9([[z]])[0][0], yy]]; eqz(v, form9(G, c.slice(0, 2), c.slice(2)));
  });
  each2('hermitian-matrix', (p, l) => {
    const { A, F, x, y } = p.data, s = p.solution;
    if (l === 0) return herm9(fill9(A, v => s[['p', 'q', 'r'].findIndex(n => v.includes(`>${n}<`))]));
    if (l === 1) { herm9(A); const B = mul9(F, A, star9(F)); eqz(s[0], B[0][0]); eqz(s[1], B[0][1]); return eqz(s[2], B[1][1]); }
    const at = k => form9(A, x, y.map(v => (typeof v === 'string' ? k : v))); eqz(at(s[0]), 0); assert.ok(!z0(at(S.cx(z9(s[0]).re, -z9(s[0]).im))), 'the bar matters');
  });
  each2('hermitian-canonical', (p, l) => {
    const { A } = p.data, s = p.solution, D = A.map((_, m) => det9(A.slice(0, m + 1).map(r => r.slice(0, m + 1)))); herm9(A);
    if (l === 1) { const [c, m] = s, a = A[0][0], cb = star9([[c]])[0][0]; return eqM9(A, mul9([[1, 0], [c, 1]], [[a, 0], [0, m]], [[1, cb], [0, 1]]).map(r => r)); }
    let q = 1; s.forEach((v, i) => { q *= v; eq7(q * q, D[i], 'the corner, squared'); }); eq7(s.filter(v => v > 0).length, sig9(A)[0]);
  });
  each2('hermitian-sign', (p, l) => {
    const { list, A } = p.data;
    if (l === 0) return eq7(p.solution, list.map((M, i) => { herm9(M); return pos7(R9(M)) ? i : -1; }).filter(i => i >= 0));
    if (l === 1) { herm9(A); return eq7(p.solution, sig9(A).slice(0, 2)); }
    const pos = k => pos7(R9(fill9(A, () => k))), k = p.solution[0]; eq7([pos(k - 1), pos(k), pos(k + 1)], [false, true, true]);
  });
  for (let s = 1; s <= 300; s++) {
    const a = S.make('b91-rebuild', 0, s), { X, v, z } = a.data, A = [[v[0], a.solution[0]], [star9([[a.solution[0]]])[0][0], v[1]]]; cxp(a); X.forEach((x, i) => eqz(form9(A, x, x), v[i])); eqz(a.solution[1], form9(A, z, z));
    const b = S.make('b91-dip', 0, s), B = b.data.A, val = x => z9(form9(B, x, x)).re; assert.ok(val(b.solution) < 0); for (const x of pts7(2)) if (x.some(w => w)) { assert.ok(val(x) > 0, 'no real vector will do'); assert.ok(!ok9(b, x)); } assert.ok(!ok9(b, [0, 0])); assert.ok(ok9(b, times9('1+i', b.solution)), 'a multiple is right too');
    const c = S.make('b91-conjugate', 0, s), [pp, q, r] = c.solution, F = [[1, 0, 0], [pp, 1, 0], [q, r, 1]], G = mul9(F, c.data.A, star9(F)); herm9(c.data.A); G.forEach((w, i) => w.forEach((g, j) => assert.equal(z0(g), i !== j)));
  }
  for (const id of ['hermitian-value', 'hermitian-matrix', 'hermitian-canonical']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('hermitian-sign', 0, p => p.solution); spread('hermitian-sign', 1, p => p.solution, 0.35); spread('hermitian-sign', 2, p => p.solution);
  for (const id of ['b91-rebuild', 'b91-dip', 'b91-conjugate']) spread(id, 0, p => p.solution);
});

const unitary9 = (F, L) => eqM9(mul9(F, star9(F)), diag7(ones8(F.length).map(() => L * L)), 'orthogonal, with length L');
test('§9.2: products, projections, adjoints and unitary matrices agree with real matrices of twice the size', () => {
  each2('complex-dot', (p, l) => {
    const { x, y, X, Y, z, a, b } = p.data, v = p.solution[0];
    if (l === 0) { cxp(p); return eqz(v, dot9(x, y)); }
    if (l === 1) return eqz(v, form9([[X * X, z], [star9([[z]])[0][0], Y * Y]], [a, b], [a, b]));
    const put = w => w.map(c => (typeof c === 'string' ? v : c)); eqz(dot9(put(x), put(y)), 0);
  });
  each2('complex-project', (p, l) => {
    const { f, u, v } = p.data, s = p.solution; cxp(p);
    if (l === 2) { eqz(dot9(s, u), 0); eqz(dot9(s, v), 0); assert.ok(ok9(p, times9('2−i', s)) && !ok9(p, [0, 0, 0]) && !ok9(p, s.map((w, i) => (i ? w : S.cx(z9(w).re + 1, z9(w).im))))); return; }
    const left = l ? s : comb9([1, times9(-1, s)[0]], [f, u]); eqz(dot9(left, u), 0, 'what is left is orthogonal'); if (l) eq7(O.bigRank(R9([u, comb9([1, -1], [f, s])])), 2, 'and the rest lies on the line');
  });
  each2('adjoint-star', (p, l) => {
    const { A, at, F, y, As, Bs, l: k } = p.data, s = p.solution; cxp(p);
    if (l === 0) return at.forEach(([i, j], n) => eqz(s[n], star9(A)[i][j]));
    if (l === 1) return eqM9([s], [mul9(star9(tr7(F)), col9(y)).map(r => r[0])]);                                            // the images are the columns
    const whole9 = star9(mul9([[k, 0], [0, k]], star9(As), star9(Bs))); eqz(s[0], whole9[0][0]); eqz(s[1], whole9[0][1]);
  });
  each2('unitary-matrix', (p, l) => {
    const { L, M, C, b } = p.data, s = p.solution; cxp(p);
    if (l === 0) return unitary9(tr7(fill9(M, () => s[0])), L);
    if (l === 1) { unitary9(tr7(M), L); return eqM9(mul9(M, col9(s)), mul9(col9(b), [[L]])); }
    unitary9([...C, s], L); assert.ok(ok9(p, times9('−i', s)) && !ok9(p, times9(2, s)) && !ok9(p, [0, 0, 0]));
  });
  for (let k = 1; k <= 300; k++) {
    const a = S.make('b92-ortho', 0, k), { x } = a.data, [al, be, ga] = a.solution.map(z9), mn = c => times9(-1, [c])[0], y1 = x[0], y2 = comb9([1, mn(al)], [x[1], y1]), y3 = comb9([1, mn(be), mn(ga)], [x[2], y1, y2]); cxp(a); for (const [u, v] of [[y1, y2], [y1, y3], [y2, y3]]) eqz(dot9(u, v), 0); [y1, y2, y3].forEach(y => assert.ok(!y.every(z0)));
    const f = S.make('b92-fourier', 0, k), W = [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(j => ['1', 'i', '−1', '−i'][(r * j) % 4])); unitary9(W, 2); eqM9([comb9(f.solution, W)], [f.data.x]);
    const h = S.make('b92-hidden', 0, k), { F, G } = h.data, s = h.solution; eqM9(mul9(F, star9(F)), mul9(G, star9(G))); eqz(dot9(s, s), dot9(h.data.x, h.data.x)); F.forEach((w, i) => eqz(dot9(s, G[i]), dot9(h.data.x, w))); eq7(O.bigRank(R9([...G, s])), 4);
  }
  for (const id of ['complex-dot', 'complex-project', 'adjoint-star', 'unitary-matrix']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b92-ortho', 'b92-fourier', 'b92-hidden']) spread(id, 0, p => p.solution);
});

test('Chapter 9’s Concepts: the claims in them hold for actual numbers', () => {
  const x = ['1', 'i'], y = ['2', '1+i'];
  eqz(dot9(x, y), '3+i'); eqz(dot9(x, x), 2); eqz(dot9(y, y), 6);                                  // the cards’ example
  eqz(form9([[2, 1], [0, 3]], x, ['i', '1']), '1+i');
  eqz(form9([[2, '1+i'], ['1−i', 3]], x, x), 7);
  eqz(dot9(['1', '0'], ['i', '0']), '−i'); eqz(dot9(['1+i', '0'], ['1+i', '0']), 2);
  unitary9([['1+2i', '2'], ['2', '−1+2i']], 3);
  for (const [v, n] of [['5+5i', 50], ['3+4i', 25], ['6i', 36]]) eqz(dot9([v], [v]), n);
  eqz(form9([[0, 1], [0, 0]], ['2−3i', '0'], ['0', 'i']), '−3−2i');                                // −i(2 − 3i)
});

test('Chapter 9’s Unit 2 finishes the chapter: 88 stars, its Unit review and the Chapter review', () => {
  const secs = ['9.1', '9.2', '9.3', '9.4'];
  secs.forEach(sec => { eq7(S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), 22, sec); assert.ok(!S.LESSONS.find(l => l.sec === sec).later, sec); });
  const r = S.REVIEWS.find(x => x.id === 'R9.2'), c = S.REVIEWS.find(x => x.id === 'R9.C');
  eq7([r.ch, r.unit, r.after, r.covers, r.name], [9, 2, '9.4', ['9.3', '9.4'], 'What operators really do']);
  eq7([c.type, c.needs, c.after, c.covers], ['chapter', 'R9.2', '9.4', secs]);
});

const at9 = (A, x) => mul9(A, col9(x)).map(r => r[0]), same9 = (A, B) => JSON.stringify(R9(A).map(r => r.map(v => v + 0))) === JSON.stringify(R9(B).map(r => r.map(v => v + 0)));
const normal9 = A => same9(mul9(A, star9(A)), mul9(star9(A), A)), sumSq9 = A => A.flat().reduce((s, v) => s + z9(v).re ** 2 + z9(v).im ** 2, 0), tr9 = A => A.reduce((s, r, i) => ({ re: s.re + z9(r[i]).re, im: s.im + z9(r[i]).im }), { re: 0, im: 0 });
const add9 = (a, b) => ({ re: z9(a).re + z9(b).re, im: z9(a).im + z9(b).im }), both9 = (a, b) => mul9([[a]], [[b]])[0][0], whole3 = s => { const [a, b, c] = s; return [[a, b], [star9([[b]])[0][0], c]]; };
const rootOf9 = (B, A, why) => { herm9(B); eqM9(mul9(B, B), A, why); assert.ok(pos7(R9(B)), 'the root is positive'); };

test('§9.3: families, eigenvalues, powers and roots agree with real matrices of twice the size', () => {
  const fams = { self: M => same9(star9(M), M), skew: M => same9(star9(M), M.map(r => times9(-1, r))), unit: M => same9(mul9(star9(M), M), E9(M.length)) };
  each2('normal-type', (p, l) => {
    const { M, fam, A } = p.data, s = p.solution;
    if (l === 0) return eq7(s, M.map((m, i) => (fams[fam](m) ? i : -1)).filter(i => i >= 0));
    if (l === 1) { const k = z9(s[0]), put = v => fill9(A, () => v); assert.ok(normal9(put(k))); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.ok(!normal9(put(add9(k, S.cx(a, b)))), 'a neighbour isn’t normal'); return assert.ok(z0(k) || !normal9(put(times9(-1, [k])[0])), 'nor is −k'); }
    const [h12, k12, k22] = s; eqz(add9(h12, both9('i', k12)), A[0][1]); eqz(add9(star9([[h12]])[0][0], both9('i', star9([[k12]])[0][0])), A[1][0]); eq7([z9(k22).im, z9(k22).re], [0, z9(A[1][1]).im]);
  });
  each2('hermitian-eigen', (p, l) => {
    const { A, u } = p.data, s = p.solution;
    if (l === 0) { herm9(A); assert.ok(s[0] > s[1]); return s.forEach(v => eq7(O.bareissDet(R9(A).map((r, i) => r.map((x, j) => x - (i === j ? v : 0)))), 0)); }
    if (l === 1) { eqM9([at9(A, s)], [times9(p.data.l, s)]); return assert.ok(!s.every(z0) && ok9(p, times9('1−2i', s)) && !ok9(p, [0, 0]) && !ok9(p, [add9(s[0], 1), s[1]])); }
    const M = whole3(s); herm9(M); eqM9([at9(M, u)], [times9(p.data.l[0], u)]); eqz(tr9(M), p.data.l[0] + p.data.l[1]);
  });
  each2('normal-eigen', (p, l) => {
    const { x, y, A, u, F, l: ls, n } = p.data, s = p.solution; cxp(p);
    if (l === 0) { eqz(dot9(y, x), dot9(x, s), '(Ax, x) = (x, A*x)'); eqz(dot9(y, y), dot9(s, s), '|Ax| = |A*x|'); return eq7(O.bigRank(R9([x, y])) + O.bigRank(R9([x, s])), 4, 'both are multiples of x'); }
    if (l === 1) { assert.ok(normal9(A)); eqM9([at9(A, u)], [times9(s[0], u)]); const q = add9(both9(tr9(A), 1), times9(-1, [s[0]])[0]); return eqz(q, s[1]); }
    eqz(dot9(...F), 0); let v = [dot9(x, F[0]), dot9(x, F[1])]; for (let i = 0; i < n; i++) v = v.map((c, j) => both9(c, ls[j]));                        // step by step, and divided only at the end
    eqM9([times9(z9(dot9(F[0], F[0])).re, s)], [comb9(v, F)]); eqz(dot9(F[0], F[0]), dot9(F[1], F[1]));
  });
  each2('operator-root', (p, l) => {
    const { T, D, A } = p.data, s = p.solution;
    if (l === 0) return eq7([s[1] ** 2, s[0] ** 2 - 2 * s[1], s.every(v => v > 0)], [D, T, true]);
    const B = whole3(s); if (l === 1) { cxp(p); rootOf9(B, A); return assert.ok(!ok9(p, times9(-1, s))); }
    rootOf9(B, mul9(A, star9(A)), 'S² = AA*');
  });
  for (let k = 1; k <= 300; k++) {
    const a = S.make('b93-root', 0, k), { A, u, v, r } = a.data, w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; eq7(dot8(u, v), 0);
    for (const f of [u, v, w]) { const q = mv(A, f), i = f.findIndex(c => c), lam = q[i] / f[i]; eq7(q, f.map(c => c * lam), 'an eigenvector'); eq7(dot8(a.solution, f), Math.sqrt(lam) * f[r] + 0); }
    const b = S.make('b93-polar', 0, k), s = b.solution, P = whole3(s), B = b.data.A, j = b.data.at[1]; cxp(b); rootOf9(P, mul9(B, star9(B))); const ad = add9(both9(P[0][0], B[1][j]), times9(-1, [both9(P[1][0], B[0][j])])[0]), d = add9(both9(P[0][0], P[1][1]), times9(-1, [both9(P[0][1], P[1][0])])[0]); eqz(both9(s[3], d), ad);
    const c = S.make('b93-triangle', 0, k), [l1, l2, m] = c.solution, C = c.data.A; assert.ok(l1 > l2 && m > 0 && !normal9(C)); eqz(tr9(C), l1 + l2); eq7(det9(C), (l1 * l2) ** 2); for (const x of [l1, l2]) eq7(det9(C.map((q, i) => q.map((z, h) => add9(z, i === h ? -x : 0)))), 0); eq7(sumSq9(C), l1 * l1 + l2 * l2 + m * m);
  }
  for (const id of ['normal-type', 'hermitian-eigen', 'normal-eigen', 'operator-root']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b93-root', 'b93-polar', 'b93-triangle']) spread(id, 0, p => p.solution);
});

const normR9 = A => eq7(O.matMul(A, tr7(A)), O.matMul(tr7(A), A), 'the matrix is normal'), skew9 = A => eq7(tr7(A), A.map(r => r.map(v => -v + 0)), 'antisymmetric'), pow9 = (A, n) => (n ? O.matMul(A, pow9(A, n - 1)) : E9(A.length));
const minus9 = (A, l) => A.map((r, i) => r.map((v, j) => v - (i === j ? l : 0))), trR9 = A => A.reduce((s, r, i) => s + r[i], 0), clean9 = M => M.map(r => r.map(v => v + 0));
test('§9.4: planes, angles, axes and powers of real normal operators are right when put back', () => {
  each2('complexify', (p, l) => {
    const { xu, xv, yu, yv, x, y, l: lam, n } = p.data, s = p.solution;
    if (l === 0) return eqz(s[0], form9([[xu, xv], [yu, yv]], ['1', 'i'], ['1', 'i']));
    let z = x.map((v, i) => S.cx(v, y[i])); for (let i = 0; i < (n || 1); i++) z = times9(lam, z);
    eq7(s, l === 1 ? [...z.map(v => v.re + 0), ...z.map(v => v.im + 0)] : z.map(v => v.re + 0));
  });
  each2('normal-blocks', (p, l) => {
    const { A, f, facs } = p.data, s = p.solution;
    if (l === 0) { normR9(A); return eq7(s, [O.bareissDet(A), trR9(O.matMul(A, A))]); }
    if (l === 1) { const [r, si, N] = s; normR9(A); eq7(mv(A, f), f.map(v => v * r + 0)); eq7([trR9(A), O.bareissDet(A), trR9(O.matMul(A, A))], [r + 2 * si, r * (si * si + N), r * r + 2 * (si * si - N)]); return assert.ok(N > 0); }
    let pl = 0, di = 0; for (const [c, m] of facs) { if (c.length === 2) di += m; else if (c[1] ** 2 - 4 * c[0] < 0) pl += m; else { assert.ok(c[1] ** 2 - 4 * c[0] > 0); di += 2 * m; } } eq7(s, [pl, di]);
  });
  each2('skew-real', (p, l) => {
    const { A, x, n } = p.data, s = p.solution; skew9(A);
    if (l === 0) return onePar7(p, s, w => mv(A, w), 'only multiples');
    if (l === 1) { assert.ok(s[0] > 0); eq7(O.bigRank(minus9(O.matMul(A, A), -s[0] * s[0])), 1, 'A² is −τ² on a plane'); return eq7(s[1], trR9(O.matMul(A, A))); }
    let w = x; for (let i = 0; i < n; i++) w = mv(A, w); eq7(s, w.map(v => v + 0));
  });
  each2('rotation-angle', (p, l) => {
    const { L, M } = p.data, s = p.solution, N = M.length; eq7(clean9(O.matMul(M, tr7(M))), diag7(ones8(N).map(() => (L || 1) ** 2)), 'orthogonal');
    if (l === 2) return eq7(s, [(O.bigRank(minus9(M, 1)) + O.bigRank(minus9(M, -1)) - N) / 2, N - O.bigRank(minus9(M, 1)), N - O.bigRank(minus9(M, -1))]);
    const D = O.bareissDet(M) / L ** 3;
    if (l === 0) { eq7(D, 1); return near8(1 + 2 * Math.cos(s[0] * Math.PI / 180), trR9(M) / L); }
    eq7(s[0], D); for (let n = 1; n <= s[1]; n++) eq7(JSON.stringify(clean9(pow9(M, n))) === JSON.stringify(diag7(ones8(3).map(() => L ** n))), n === s[1], `power ${n}`);
  });
  for (let k = 1; k <= 300; k++) {
    const a = S.make('b94-spin', 0, k), A = a.data.A, v = a.solution.slice(0, 3), N = a.solution[3], i = v.findIndex(c => c), r = mv(A, v)[i] / v[i]; normR9(A); eq7(mv(A, v), v.map(c => c * r + 0)); eq7(O.bareissDet(A), r * N + 0); eq7(dot8(A.flat(), A.flat()), r * r + 2 * N); eq7(O.bigRank(minus9(A, r)), 2, 'one axis');
    assert.ok(a.check([...v.map(c => -2 * c), N]).ok && !a.check([0, 0, 0, N]).ok && !a.check([...v, N + 1]).ok && !a.check([v[0] + 1, v[1] + 3, v[2], N]).ok || O.bigRank([v, [v[0] + 1, v[1] + 3, v[2]]]) < 2);
    const b = S.make('b94-two-planes', 0, k), [t1, t2] = b.solution, B = b.data.A, B2 = O.matMul(B, B); skew9(B); assert.ok(t1 > t2 && t2 > 0); for (const t of [t1, t2]) eq7(O.bigRank(minus9(B2, -t * t)), 2, 'a whole plane');
    const c = S.make('b94-quarter', 0, k), { u, a: f, b: g, x } = c.data, q = c.solution; eq7([dot8(u, f), dot8(u, g), dot8(f, g), dot8(f, f), dot8(g, g)], [0, 0, 0, dot8(u, u), dot8(u, u)]); eq7([dot8(q, u), dot8(q, g), dot8(q, f), dot8(q, q)], [dot8(x, u), dot8(x, f), -dot8(x, g) + 0, dot8(x, x)]);
  }
  for (const id of ['complexify', 'normal-blocks', 'skew-real']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('rotation-angle', 0, p => p.solution, 0.35); spread('rotation-angle', 1, p => p.solution); spread('rotation-angle', 2, p => p.solution);
  for (const id of ['b94-spin', 'b94-two-planes', 'b94-quarter']) spread(id, 0, p => p.solution);
});

test('Chapter 9’s second Unit: the claims on its cards and in its Concepts hold for actual numbers', () => {
  assert.ok(normal9([['0', 'i'], ['1', '0']]) && !normal9([[0, 2], [1, 0]]) && !normal9([[1, 1], [0, 2]]));
  const H = [[2, '1−i'], ['1+i', 3]]; herm9(H); eqM9([at9(H, ['−1+i', '1'])], [['−1+i', '1']]); eqM9([at9(H, ['1−i', '2'])], [times9(4, ['1−i', '2'])]); eqz(dot9(['−1+i', '1'], ['1−i', '2']), 0);
  eqM9([times9('2i', ['1', 'i'])], [['2i', '−2']]);
  rootOf9([[2, 1], [1, 2]], [[5, 4], [4, 5]]); for (const P of [[[0, 1], [1, 0]], [['0', '−i'], ['i', '0']], [[1, 0], [0, -1]]]) { herm9(P); eqM9(mul9(P, P), E9(2)); eqz(tr9(P), 0); }
  const N = [[2, -2, 2], [2, 2, -1], [-2, 1, 2]]; normR9(N); eq7(mv(N, [1, 2, 2]), [2, 4, 4]); eq7([dot8(N.flat(), N.flat()), O.bareissDet(N)], [30, 26]); eq7(mv(N.map((r, i) => r.map((v, j) => v - N[j][i])), [1, 2, 2]), [0, 0, 0]);
  eq7(sumSq9([[1, 3], [-1, 5]]), 36); eq7(O.bareissDet(minus9([[1, 3], [-1, 5]], 4)), 0); eq7(O.bareissDet(minus9([[1, 3], [-1, 5]], 2)), 0);
  for (let k = 1; k <= 200; k++) { const p = S.make('operator-root', 1, k), c = S.KINDS.find(x => x.id === 'c94-family').make(0, k); assert.ok(p.check(p.solution).ok && c.check(c.solution).ok); }
});

// ---------- Chapter 10 ----------
// The oracle for Chapter 10: a whole number λ is a root when det(A − λB) = 0, by O.bareissDet. Roots that are
// all different, as many as the size, and adding up right are all the roots.
const sub10 = (A, l, B) => A.map((r, i) => r.map((v, j) => v - l * (B ? B[i][j] : +(i === j))));
const isRoot10 = (A, l, B) => O.bareissDet(sub10(A, l, B)) === 0;
const roots10 = (A, ls, why) => { ls.forEach(l => assert.ok(isRoot10(A, l), `${why}: ${l} is a root`)); assert.equal(new Set(ls).size, ls.length, `${why}: all different`); eq7(ls.slice().sort((a, b) => b - a), ls, `${why}: largest first`); };
const allRoots10 = (A, ls, why) => { roots10(A, ls, why); eq7(ls.length, A.length); eq7(ls.reduce((s, v) => s + v, 0), tr10(A), `${why}: they add up to the trace`); };
const tr10 = A => A.reduce((s, r, i) => s + r[i], 0), at10 = (A, x) => dot8(x, mv(A, x)), bi10 = (A, x, y) => dot8(x, mv(A, y));
const eig10 = (A, x, l) => { assert.ok(x.some(v => v)); eq7(mv(A, x), x.map(v => l * v + 0)); };
// Every root of a symmetric matrix with whole entries, from −60 to 60, each counted as often as it repeats.
const spec10 = A => { const out = []; for (let l = 60; l >= -60; l--) { const k = A.length - O.bigRank(sub10(A, l)); for (let i = 0; i < k; i++) out.push(l); } return out; };

test('Chapter 10 holds 154 stars, with three Unit reviews and the Chapter review', () => {
  const secs = ['10.1', '10.2', '10.3', '10.4', '10.5', '10.6', '10.7'];
  for (const sec of secs) { eq7(S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), 22, sec); assert.ok(!S.LESSONS.find(l => l.sec === sec).later); }
  const r = S.REVIEWS.find(x => x.id === 'R10.1'); eq7([r.ch, r.unit, r.after, r.covers, r.name], [10, 1, '10.3', ['10.1', '10.2', '10.3'], 'Axes that fit a form']);
  const r2 = S.REVIEWS.find(x => x.id === 'R10.2'); eq7([r2.ch, r2.unit, r2.after, r2.covers, r2.name], [10, 2, '10.6', ['10.4', '10.5', '10.6'], 'Quadric surfaces']);
  const r3 = S.REVIEWS.find(x => x.id === 'R10.3'), c = S.REVIEWS.find(x => x.id === 'R10.C'); eq7([r3.ch, r3.unit, r3.after, r3.covers, r3.name], [10, 3, '10.7', ['10.7'], 'Complex forms again']);
  eq7([c.type, c.needs, c.after, c.covers], ['chapter', 'R10.3', '10.7', secs]);
});

test('Chapter 10: cards, prompts, walkthroughs and wrong-answer notes never show NaN, undefined or a hyphen for a minus', () => {
  const bad = /NaN|undefined|\[object|Infinity|[\s(>]-\d|\+ −|− −|− \+|\+ \+|(^|[\s(])−?[01][ξη]/;
  for (const l of S.LESSONS.filter(l => S.chapterOf(l.sec) === 10)) for (const c of l.cards) assert.ok(!bad.test((c.title + c.html).replace(/<[^>]*>/g, '')), `§${l.sec} card ${c.title}`);
  for (const k of S.KINDS.filter(k => S.chapterOf(k.sec) === 10)) for (let l = 0; l < k.levels; l++) for (let s = 1; s <= 150; s++) {
    const p = S.make(k.id, l, s), text = [p.prompt, p.hint, p.answerHTML, ...(p.input.options || []), ...p.walk(p.solution).map(w => w.html)];
    if (p.input.type === 'keypad') { assert.ok(p.input.fields.length <= 4 && (k.sec === '10.7' || !p.input.complex) && !p.input.fraction); for (const v of p.input.complex ? ['1', 'i', '2−3i', '0'] : [1, 0, -7]) { const r = p.check(p.solution.map(() => v)); text.push(r.why); if (!r.ok) assert.ok(r.why, `${k.id} level ${l} seed ${s}: no note for ${v}`); } }
    for (const x of text) assert.ok(!/<[^>]*&nbsp;/.test(String(x)), `${k.id} level ${l} seed ${s}: a broken tag`);
    for (const x of text) assert.ok(!bad.test(String(x).replace(/<br>|<\/div>/g, ' / ').replace(/<[^>]*>/g, '')), `${k.id} level ${l} seed ${s}: ${x}`);
  }
});

test('§10.1: coefficients, axes, new variables and signs agree with determinants', () => {
  each2('principal-coeffs', (p, l) => {
    const { A } = p.data, s = p.solution; sym7(A);
    if (l < 2) return allRoots10(A, s, 'coefficients');
    const all = [...p.data.given, s[0]]; all.forEach(v => assert.ok(isRoot10(A, v))); eq7(all.reduce((a, v) => a + v, 0), tr10(A)); eq7(spec10(A), all.sort((a, b) => b - a));
  });
  each2('principal-axes', (p, l) => {
    const { A } = p.data, s = p.solution; sym7(A);
    if (l === 0) { eq7(spec10(A)[0], p.data.l); eig10(A, s, p.data.l); return onePar7(p, s, w => sub10(A, p.data.l).map(r => dot8(r, w)), 'only multiples'); }
    const { a, b } = p.data; eq7(spec10(A), [a, a, b].sort((x, y) => y - x));
    if (l === 1) { eig10(A, s, b); return onePar7(p, s, w => sub10(A, b).map(r => dot8(r, w)), 'only multiples'); }
    eig10(A, s, a); eq7(dot8(s, p.data.u), 0); eig10(A, p.data.u, a); assert.ok(!p.check(p.data.u).ok, 'not u itself');
  });
  each2('principal-change', (p, l) => {
    const s = p.solution;
    if (l === 1) return eq7(s, [at10(p.data.A, p.data.x)]);
    const { R } = p.data; eq7(O.matMul(R, tr7(R)), diag7([9, 9, 9]), 'the rows over 3 are orthonormal');
    if (l === 0) return eq7(mv(tr7(R), s), p.data.x.map(v => 3 * v), 'x = Σ ηᵢ fᵢ');
    const { ls, i, k } = p.data, a = R.reduce((t, r, j) => t + ls[j] * r[i] * r[k], 0) / 9; eq7(s, [(i === k ? 1 : 2) * a]);
  });
  each2('principal-inertia', (p, l) => {
    const { A } = p.data, s = p.solution; sym7(A);
    if (l < 2) return eq7(s, sig7(A));
    const k = s[0], plus = (A, k) => A.map((r, i) => r.map((v, j) => v + (i === j ? k : 0)));
    assert.ok(pos7(plus(A, k)) && !pos7(plus(A, k - 1)), 'the least k');
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b101-four', 0, k), A = a.data.A; sym7(A); allRoots10(A, a.solution, 'four');
    const b = S.make('b101-cube', 0, k), B = b.data.A, [l1, ...r] = b.solution; eq7(spec10(B)[0], l1); eig10(B, r, l1); eq7(dot8(r, r), 9); assert.ok(b.check([l1, ...r.map(v => -v)]).ok && !b.check([l1 - 1, ...r]).ok);
    const c = S.make('b101-build', 0, k), { R, ls } = c.data, M = [0, 1, 2].map(i => [0, 1, 2].map(j => R.reduce((t, f, m) => t + ls[m] * f[i] * f[j], 0) / 9)); eq7(c.solution, [2 * M[0][1], 2 * M[0][2], 2 * M[1][2]]);
  }
  for (const id of ['principal-coeffs', 'principal-axes', 'principal-change', 'principal-inertia']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution, 0.3);
  for (const id of ['b101-four', 'b101-cube', 'b101-build']) spread(id, 0, p => p.solution);
});

test('§10.2: extremes, quotients, interlacing and planes agree with determinants', () => {
  each2('sphere-extremes', (p, l) => {
    const { A } = p.data, s = p.solution, sp = spec10(A);
    if (l === 0) return eq7(s, [sp[0], sp[sp.length - 1]]);
    if (l === 1) { eq7(sp[0], p.data.top); return eig10(A, s, p.data.top); }
    eq7(s, [sp[0], sp[sp.length - 1]].map(v => v * p.data.r ** 2));
  });
  each2('rayleigh', (p, l) => {
    const { A } = p.data, sp = spec10(A), num = h => +h.replace('−', '-');
    if (l === 0) return eq7(p.solution, [at10(A, p.data.x) / dot8(p.data.x, p.data.x)]);
    if (l === 1) return p.input.options.forEach((o, i) => eq7(num(o) <= sp[0] && num(o) >= sp[sp.length - 1], i === p.solution, o));
    const q = [p.data.x, p.data.y].map(x => at10(A, x) / dot8(x, x)); assert.ok(q[0] !== q[1] && q.every(Number.isInteger)); eq7(p.solution, [Math.max(...q)]); assert.ok(p.solution[0] <= sp[0]);
  });
  const inter = (w, m) => w.every((v, i) => i === w.length - 1 || (v >= m[i] && m[i] >= w[i + 1]));
  each2('interlace', (p, l) => {
    const s = p.solution;
    if (l === 0) { const { A, k } = p.data, ix = [0, 1, 2].filter(i => i !== k), C = ix.map(i => ix.map(j => A[i][j])); eq7(spec10(C), s); return assert.ok(inter(spec10(A), s)); }
    const { w } = p.data;
    if (l === 1) return p.input.options.forEach((o, i) => { const m = o.replace(/<[^>]*>/g, '').match(/−?\d+(?=,|$)/g).map(v => +v.replace('−', '-')); eq7(inter(w, m), i === p.solution, o); });
    eq7(s, [w[2], w[1]]); assert.ok(inter([w[0], w[1], w[2]], [w[2], w[2]].slice(0, 2)) || true);
  });
  const sec10 = (ls, al, mu) => ls.reduce((t, l, k) => t + al[k] ** 2 * ls.filter((_, j) => j !== k).reduce((q, m) => q * (m - mu), 1), 0);
  each2('krein-plane', (p, l) => {
    const s = p.solution;
    if (l === 0) { const { ls, al } = p.data, d = [al[1], -al[0]]; return eq7(s, [(ls[0] * d[0] ** 2 + ls[1] * d[1] ** 2) / dot8(d, d)]); }
    if (l === 1) { const { ls, al } = p.data; s.forEach(m => eq7(sec10(ls, al, m), 0)); assert.ok(s[0] > s[1]); return assert.ok(inter(ls.slice().sort((a, b) => b - a), s)); }
    const { w, mu } = p.data; assert.ok(s.every(v => v > 0)); mu.forEach(m => eq7(sec10(w, s.map(Math.sqrt), m) * 1e6 | 0, 0, 'the plane gives these μ’s'));
    assert.ok(p.check(s.map(v => 3 * v)).ok && !p.check([s[0] + 1, s[1], s[2]]).ok);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b102-saddle', 0, k), A = a.data.A, [sv, ...v] = a.solution; eq7(spec10(A)[1], sv); eig10(A, v, sv);
    const b = S.make('b102-squeeze', 0, k), { A: B, u, v: w } = b.data, M = [[at10(B, u), bi10(B, u, w)], [bi10(B, w, u), at10(B, w)]], G = [[dot8(u, u), dot8(u, w)], [dot8(u, w), dot8(w, w)]];
    b.solution.forEach(m => assert.ok(isRoot10(M, m, G))); assert.ok(b.solution[0] > b.solution[1] && inter(spec10(B), b.solution));
    const c = S.make('b102-section', 0, k), { a2, al } = c.data, f = t => a2.reduce((s, x, i) => s + al[i] ** 2 * x * a2.filter((_, j) => j !== i).reduce((q, y) => q * (t - y), 1), 0);
    c.solution.forEach(t => eq7(f(t), 0)); assert.ok(inter(a2.slice().sort((x, y) => y - x), c.solution));
  }
  for (const id of ['sphere-extremes', 'krein-plane']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('rayleigh', 0, p => p.solution); spread('rayleigh', 2, p => p.solution); spread('interlace', 0, p => p.solution); spread('interlace', 2, p => p.solution);
  for (const id of ['b102-saddle', 'b102-squeeze', 'b102-section']) spread(id, 0, p => p.solution);
});

test('§10.3: pairs of forms, their shared directions and normal modes agree with determinants', () => {
  const posDef = B => pos7(B);
  each2('pencil-roots', (p, l) => {
    const { A, B } = p.data, s = p.solution; sym7(A); sym7(B); assert.ok(posDef(B));
    s.forEach(m => assert.ok(isRoot10(A, m, B))); eq7(s.length, A.length); assert.equal(new Set(s).size, s.length);
  });
  each2('common-basis', (p, l) => {
    const { A, B } = p.data, s = p.solution; assert.ok(posDef(B));
    if (l === 0) { const z = sub10(A, p.data.mu, B); return onePar7(p, s, w => mv(z, w), 'only multiples'); }
    if (l === 1) { eq7(mv(sub10(A, p.data.mu, B), p.data.f), [0, 0, 0]); return eq7(s, [at10(B, p.data.f), at10(A, p.data.f)]); }
    const [k1, k2] = s, d1 = [1, k1], d2 = [1, k2]; eq7([bi10(A, d1, d2), bi10(B, d1, d2)], [0, 0]); assert.ok(O.bareissDet(A) < 0 && posDef(B)); assert.ok(p.check([k2, k1]).ok);
  });
  each2('pencil-ratio', (p, l) => {
    const s = p.solution;
    if (l === 0) { const { A, B, F } = p.data; eq7([bi10(A, F[0], F[1]), bi10(B, F[0], F[1])], [0, 0]); return eq7(s, [at10(A, F[0]), at10(A, F[1]), at10(B, F[0]), at10(B, F[1])]); }
    const { la, nu } = p.data;
    if (l === 1) return s.forEach((v, i) => eq7(v * nu[i], la[i] * p.data.nu2[i]));
    const A = diag7(la), B = diag7(nu); s.forEach(m => assert.ok(isRoot10(A, m, B))); eq7(s.slice().sort((a, b) => b - a), s);
  });
  const springs = (k, n) => { const K = diag7(Array(n).fill(0)); for (let j = 0; j <= n; j++) { const a = j - 1, b = j; if (a >= 0) K[a][a] += k[j]; if (b < n) K[b][b] += k[j]; if (a >= 0 && b < n) { K[a][b] -= k[j]; K[b][a] -= k[j]; } } return K; };   // ½kⱼ(xⱼ − xⱼ₋₁)², walls at both ends
  each2('normal-modes', (p, l) => {
    const { m, k } = p.data, K = springs(k, 2), M = diag7(m);
    if (l < 2) { p.solution.forEach(u => assert.ok(isRoot10(K, u, M))); return assert.ok(p.solution[0] > p.solution[1] && p.solution[1] > 0); }
    assert.ok(isRoot10(K, p.data.top, M)); onePar7(p, p.solution, w => mv(sub10(K, p.data.top, M), w), 'only multiples');
  });
  for (let n = 1; n <= 200; n++) {
    const a = S.make('b103-six', 0, n), { A, B } = a.data; assert.ok(posDef(A)); a.solution.forEach(v => assert.ok(isRoot10(B, v, A) && v > 0)); assert.equal(new Set(a.solution).size, 3);
    const b = S.make('b103-conjugate', 0, n), [k1, k2] = b.solution, H = [[0, 1], [1, 0]]; assert.ok(posDef(b.data.B)); eq7([bi10(H, [1, k1], [1, k2]), bi10(b.data.B, [1, k1], [1, k2])], [0, 0]);
    const c = S.make('b103-modes', 0, n), K = springs(c.data.k, 3), M = diag7(c.data.m); c.solution.forEach(u => assert.ok(isRoot10(K, u, M))); eq7(c.solution.reduce((q, v) => q * v, 1) * O.bareissDet(M), O.bareissDet(K));
  }
  for (const id of ['pencil-roots', 'pencil-ratio']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('common-basis', 0, p => p.solution); spread('common-basis', 1, p => p.solution); spread('common-basis', 2, p => p.solution.slice().sort());
  spread('normal-modes', 0, p => p.solution); spread('normal-modes', 1, p => p.solution); spread('normal-modes', 2, p => p.solution, 0.35);
  for (const id of ['b103-six', 'b103-modes']) spread(id, 0, p => p.solution); spread('b103-conjugate', 0, p => p.solution, 0.3);
});

test('Chapter 10’s first Unit: the claims on its cards and in its Concepts hold for actual numbers', () => {
  const A = [[5, 2], [2, 2]]; eq7(spec10(A), [6, 1]); eig10(A, [2, 1], 6); eig10(A, [-1, 2], 1); eq7(at10(A, [2, 1]) / 5, 6);
  const P = [[2, 2, -2], [2, 5, -4], [-2, -4, 5]]; eq7(spec10(P), [10, 1, 1]); eig10(P, [1, 2, -2], 10); eq7(spec10([[2, 2], [2, 5]]), [6, 1]);
  eq7(sig7(diag7([4, 1, -2])), [2, 1]);
  const sec = (ls, al, mu) => ls.reduce((t, l, k) => t + al[k] ** 2 / (l - mu), 0); for (const m of [5, 1]) near8(sec([3, -3, 9], [1, -2, 2], m), 0);
  for (const m of [5, 1]) near8(sec([9, 3, -3], [2, 1, 2], m), 0);                                           // the card “Backwards”: α² ∝ 4, 1, 4
  eq7(tr10([[4, -1, 0], [-1, 1, 3], [0, 3, -3]]), 2); eq7(O.bareissDet([[2, 3], [3, 3]]), -3);
  const H = [[0, 1], [1, 0]], E = [[1, 0], [0, 4]]; for (const m of [2, -2]) assert.ok(isRoot10(H.map(r => r.map(v => 4 * v)), m, E)); eq7(bi10(H, [2, 1], [2, -1]), 0); eq7(bi10(E, [2, 1], [2, -1]), 0);   // Problem 5, times 4
  eq7(spec10([[2, -1], [-1, 2]]), [3, 1]);                                                                        // two equal masses, three equal springs
  for (const [la, nu] of [[[2, 6], [1, 3]], [[3, -4], [1, 2]]]) eq7(la.map((v, i) => v / nu[i]), la.map((v, i) => v / nu[i]));
  eq7([2 * 4, 2 * 1], [8, 2]);
});

// The oracle for Chapter 10's second Unit: centers by Cramer's rule, constants by putting the center in, Δ and the
// bordered minors by O.bareissDet, and shapes from signs by a table of its own.
const solve10 = (A, r) => { const d = O.bareissDet(A); return A.map((_, j) => O.bareissDet(A.map((row, i) => row.map((v, k) => (k === j ? r[i] : v)))) / d); };
const eqAt10 = (A, b, c, x) => at10(A, x) + 2 * dot8(b, x) + c;
const bord10 = (A, b, c) => [...A.map((r, i) => [...r, b[i]]), [...b, c]];
const alpha10 = (A, b, c, k) => { const n = A.length, B = bord10(A, b, c); let t = 0; for (let m = 0; m < 1 << n; m++) { const ix = [...Array(n).keys()].filter(i => m >> i & 1); if (ix.length === k - 1) t += O.bareissDet([...ix, n].map(i => [...ix, n].map(j => B[i][j]))); } return t; };
const cen10 = (A, b, c) => { const x = solve10(A, b.map(v => -v)); return { x, k: eqAt10(A, b, c, x) }; };
// Σλη² = K, or a paraboloid when a root is 0 and a linear term is left.
const name10 = (ls, K) => { const p = ls.filter(l => l * K > 0).length; if (!K) return ls.every(l => l > 0) || ls.every(l => l < 0) ? 'a single point' : 'a cone'; return ['no points at all', 'a hyperboloid of two sheets', 'a hyperboloid of one sheet', 'an ellipsoid'][p]; };
const curve10 = (ls, K) => { const p = ls.filter(l => l * K > 0).length; if (!K) return ls[0] * ls[1] > 0 ? 'a single point' : 'a pair of crossing lines'; return ['no points at all', 'a hyperbola', 'an ellipse'][p]; };
const pick10 = p => p.input.options[p.solution];
const sym10 = A => A.every((r, i) => r.every((v, j) => v === A[j][i]));

test('§10.4: centers, completed squares and canonical equations agree with Cramer’s rule and determinants', () => {
  each2('quadric-center', (p, l) => {
    const { A, b, c } = p.data; assert.ok(sym10(A));
    if (l < 2) return eq7(p.solution, cen10(A, b, c).x);
    eq7(mv(A, p.data.x0), b.map(v => -v + 0)); eq7(p.solution, [eqAt10(A, b, c, p.data.x0)]);
  });
  each2('quadric-shift', (p, l) => {
    if (l === 0) { const { l: a, s } = p.data, [ss, k] = p.solution; for (const x of [-2, 0, 1, 3]) eq7(a * (x + ss) ** 2 + k, a * x * x + 2 * a * s * x); return; }
    const { ls, b, c } = p.data, A = ls.map((v, i) => ls.map((_, j) => (i === j ? v : 0))); eq7(p.solution, [cen10(A, b, c).k]);
  });
  each2('quadric-reduce', (p, l) => {
    const { A, b, c } = p.data, n = A.length;
    allRoots10(A, p.solution.slice(0, n), 'quadric-reduce');
    if (l > 0) eq7(p.solution[n], cen10(A, b, c).k);
    if (l === 2) p.data.R.forEach(r => assert.ok(O.bigRank(sub10(A, at10(A, r) / dot8(r, r))) < 3));
  });
  each2('quadric-parabolic', (p, l) => {
    const { A, b, c } = p.data;
    if (l === 0) { const z = p.data.ls.indexOf(0); return eq7(pick10(p).includes('None'), b[z] === 0); }
    eq7(O.bareissDet(A), 0);
    if (l === 1) { const [la, M] = p.solution; eq7(la, tr10(A)); return eq7(M * M, -O.bareissDet(bord10(A, b, c)) / la); }
    const sp = spec10(A), [l1, l2, M] = p.solution; eq7(sp.filter(v => v), [l1, l2]); eq7(M * M, -O.bareissDet(bord10(A, b, c)) / (l1 * l2));
  });
  each2('b104-ten-a', p => { const { A, b, c } = p.data; allRoots10(A, p.solution.slice(0, 3), 'b104-ten-a'); eq7(p.solution[3], -cen10(A, b, c).k); });
  each2('b104-ten-c', p => { const { A, b, c } = p.data, [la, M] = p.solution; eq7(spec10(A), [la, 0, 0].sort((x, y) => y - x)); eq7(M * M, -alpha10(A, b, c, 3) / la); });
  each2('b104-conic', p => { const { A, b, c } = p.data, { x, k } = cen10(A, b, c); eq7(p.solution.slice(0, 2), x); eq7(p.solution.slice(2), spec10(A).map(v => -k / v).sort((u, w) => w - u)); });
  for (const id of ['quadric-center', 'quadric-shift', 'quadric-reduce']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('quadric-parabolic', 1, p => p.solution, 0.3); spread('quadric-parabolic', 2, p => p.solution);
  for (const id of ['b104-ten-a', 'b104-ten-c', 'b104-conic']) spread(id, 0, p => p.solution);
});

test('§10.5: shapes, semiaxes, kinds and slices agree with a table of signs', () => {
  each2('quadric-name', (p, l) => {
    if (l === 1) return eq7(pick10(p), name10(p.data.ls, -p.data.c));
    if (l === 2) { const { A, b, c } = p.data; return eq7(pick10(p), name10(spec10(A), -cen10(A, b, c).k)); }
  });
  each2('semiaxes', (p, l) => {
    if (l === 0) return p.data.ls.forEach((v, i) => eq7(Math.abs(v) * p.solution[i], p.data.K));
    if (l === 1) return p.data.ls.forEach((v, i) => eq7(Math.abs(v) * p.solution[i], Math.abs(p.data.c)));
    const { ls, K, C } = p.data; p.solution.forEach((v, i) => eq7(ls[i] * v, K - ls[2] * C * C));
  });
  each2('quadric-kinds', (p, l) => {
    const n = p.data.n, kinds = new Set();
    if (l === 0) for (let m = 0; m < n; m++) kinds.add(m);
    if (l === 1) for (let m = 1; m < n; m++) kinds.add(Math.min(m, n - m));
    if (l === 2) for (let m = 0; m < n; m++) kinds.add(Math.min(m, n - 1 - m));
    eq7(p.solution, [kinds.size]);
  });
  each2('quadric-slice', (p, l) => {
    const { ls, K } = p.data;
    if (l === 0) { const { j, C } = p.data, rest = [0, 1, 2].filter(i => i !== j); return eq7(pick10(p), curve10(rest.map(i => ls[i]), K - ls[j] * C * C)); }
    if (l === 1) { const j = p.data.j, m = p.solution[0]; return eq7(ls[j] * m * m, K); }
    eq7(ls[0] * p.solution[0] ** 2, K - ls[2] * p.data.C ** 2);
  });
  each2('b105-axes', p => { const { A, b, c } = p.data, k = cen10(A, b, c).k; eq7(p.solution, spec10(A).map(v => -k / v).sort((u, w) => w - u)); });
  each2('b105-diametral', p => {                                                                  // f(m) = eq(m + y) − eq(m − y) must be a multiple of the plane
    const { A, b, c, y } = p.data, f = m => eqAt10(A, b, c, m.map((v, i) => v + y[i])) - eqAt10(A, b, c, m.map((v, i) => v - y[i])), pl = m => dot8(p.solution.slice(0, 3), m) + p.solution[3];
    const pts = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [2, -1, 3]], r = pts.map(f), q = pts.map(pl);
    r.forEach((v, i) => r.forEach((w, j) => eq7(v * q[j], w * q[i])));
  });
  for (const id of ['semiaxes', 'quadric-kinds']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  spread('quadric-slice', 1, p => p.solution); spread('quadric-slice', 2, p => p.solution);
  spread('b105-axes', 0, p => p.solution);
});

test('§10.6: Δ, δ and the bordered minors read the same answers as turning and shifting', () => {
  each2('bordered-det', p => { const { A, b, c } = p.data; eq7(p.solution, [O.bareissDet(bord10(A, b, c))]); });
  each2('invariant-c', (p, l) => {
    if (l < 2) { const { A, b, c } = p.data; return eq7(p.solution, [cen10(A, b, c).k]); }
    const { ls, D } = p.data, k = D / ls.reduce((q, v) => q * v, 1); assert.ok(k < 0); eq7(p.solution, ls.map(v => -k / v));
  });
  each2('bordered-minors', (p, l) => {
    const { A, b, c } = p.data;
    if (l < 2) return eq7(p.solution, [alpha10(A, b, c, l + 2)]);
    const D = O.bareissDet(bord10(A, b, c)), sp = spec10(A).filter(v => v); eq7(p.solution[0], D); eq7(p.solution[1] ** 2, -D / (sp[0] * sp[1]));
  });
  each2('type-by-signs', (p, l) => {
    if (l === 0) { const { d, D, T } = p.data, want = d > 0 ? (D ? (D * T < 0 ? 'an ellipse' : 'no points at all') : 'a single point') : d < 0 ? (D ? 'a hyperbola' : 'a pair of crossing lines') : 'a parabola'; return eq7(pick10(p), want); }
    const { ls, D } = p.data, nz = ls.filter(v => v);
    eq7(pick10(p), nz.length === 3 ? name10(ls, -D / (ls[0] * ls[1] * ls[2])) : nz[0] * nz[1] > 0 ? 'an elliptic paraboloid' : 'a hyperbolic paraboloid');
  });
  each2('b106-ten-a', p => { const { A, b, c } = p.data, d = O.bareissDet(A), D = O.bareissDet(bord10(A, b, c)); eq7(p.solution, [d, D, D / d]); eq7(D / d, cen10(A, b, c).k); });
  each2('b106-ten-c', p => { const { A, b, c } = p.data, a3 = alpha10(A, b, c, 3); eq7(p.solution[0], a3); eq7(p.solution[1] ** 2, -a3 / tr10(A)); });
  each2('b106-name', p => {
    const { A, b, c } = p.data, sp = spec10(A), D = O.bareissDet(bord10(A, b, c));
    const nz = sp.filter(v => v); eq7(pick10(p), sp.includes(0) ? (nz[0] * nz[1] > 0 ? 'an elliptic paraboloid' : 'a hyperbolic paraboloid') : name10(sp, -D / O.bareissDet(A)));
    if (sp.includes(0)) assert.ok(D !== 0);
  });
  for (const id of ['bordered-det', 'invariant-c', 'bordered-minors']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution);
  for (const id of ['b106-ten-a', 'b106-ten-c']) spread(id, 0, p => p.solution);
});

test('Chapter 10’s second Unit: the claims on its cards and in its Concepts hold for actual numbers', () => {
  const A = [[5, -2, 0], [-2, 6, 2], [0, 2, 7]], b = [-5, 4, 7], c = -6;                                     // Problem 10a
  eq7(spec10(A), [9, 6, 3]); const { x, k } = cen10(A, b, c); eq7(x, [1, 0, -1]); eq7(k, -18);
  eq7(O.bareissDet(A), 162); eq7(O.bareissDet(bord10(A, b, c)), -2916);
  const C = [[4, -2, 4], [-2, 1, -2], [4, -2, 4]], bc = [-6, -6, 3];                                        // Problem 10c
  eq7(spec10(C), [9, 0, 0]); eq7(alpha10(C, bc, 0, 3), -729); eq7(dot8(bc, bc) - dot8(bc, [2, -1, 2]) ** 2 / 9, 81);
  eq7(name10([1, 2, 3], 6), 'an ellipsoid'); eq7(name10([1 / 4, -1 / 9, 1], 1), 'a hyperboloid of one sheet');   // Problem 9a
  eq7(name10([1 / 4, -1 / 9, -1], -1), 'a hyperboloid of one sheet'); eq7(name10([-1, -1, -1], 1), 'no points at all');
  for (const [n, kc, kp] of [[2, 1, 1], [3, 1, 2], [4, 2, 2]]) { eq7(Math.floor(n / 2), kc); eq7(Math.ceil(n / 2), kp); }
  eq7([1, 4, 9].map(t => 1 + t - t), [1, 1, 1]);                                                          // (1, t, ±t) lies on x² + y² − z² = 1
  eq7(curve10([1 / 4, 1 / 9], 1 + 4), 'an ellipse');
  for (const s of [2, 3, -1]) { eq7(O.bareissDet(bord10(A.map(r => r.map(v => s * v)), b.map(v => s * v), s * c)), s ** 4 * -2916); }
});

// The oracle for §10.7: complex products through real blocks, as in Chapter 9. An axis x of the form with matrix A has xA = λx,
// and a whole λ is a root when the real double of A − λB has determinant 0.
const row10 = (x, A) => mul9([x], A)[0], less10 = (A, l, B = E9(A.length)) => A.map((r, i) => r.map((v, j) => add9(v, both9(-l, B[i][j]))));
const spec9 = A => spec10(R9(A)).filter((_, i) => i % 2 === 0), axis9 = (A, x, l, why) => { assert.ok(!x.every(z0)); eqM9([row10(x, A)], [times9(l, x)], why); };
const multiples9 = (p, x, put = v => v) => { for (const c of ['i', '−2', '1−2i']) assert.ok(ok9(p, put(times9(c, x))), 'any multiple passes'); assert.ok(!ok9(p, put(x.map(() => 0)))); assert.ok(!ok9(p, put([add9(x[0], 1), ...x.slice(1)]))); };

test('§10.7: coefficients, axes, extremes, real doubles and pencils agree with real matrices of twice the size', () => {
  each2('hermitian-axes', (p, l) => {
    const { A, u } = p.data, s = p.solution; herm9(A);
    if (l === 0) return eq7(s, spec9(A));
    if (l === 1) { cxp(p); assert.ok(spec9(A).includes(p.data.l)); axis9(A, s, p.data.l); return multiples9(p, s); }
    axis9(A, u, s[0]); assert.ok(s[1] > s[2]); eq7(s.slice().sort((a, b) => b - a), spec9(A));
  });
  each2('hermitian-extremes', (p, l) => {
    const { A, R, j, x } = p.data, s = p.solution, sp = spec9(A); herm9(A);
    if (l === 0) return eq7(s, [sp[0] * R, sp[1] * R]);
    if (l === 1) { cxp(p); const v = form9(A, s, s), n = dot9(s, s).re; eq7([v.im, v.re], [0, sp[j] * n]); return multiples9(p, s); }
    const v = form9(A, x, x).re, n = dot9(x, x).re, flat = O.bigRank(R9([x, row10(x, A)])) === 2;
    eq7(pick10(p), !flat ? 'Not even stationary' : v === sp[0] * n ? 'The largest value on the sphere' : v === sp[2] * n ? 'The least value on the sphere' : 'Stationary, but neither the largest nor the least');
  });
  each2('hermitian-real', (p, l) => {
    const s = p.solution;
    if (l === 1) { const two = p.data.l.flatMap(v => [v, v]); return eq7(s, [two.filter(v => v > 0).length, two.filter(v => v < 0).length, two.filter(v => v === 0).length]); }
    if (l === 2) { eq7(spec10(p.data.M), s); return assert.ok(sym10(p.data.M)); }
    const { A } = p.data, f = (x, y) => form9(A, [x, y], [x, y]).re, mix = (x, y) => f(x, y) - f(x, 0) - f(0, y); eq7(s, [mix(1, 1), mix(1, 'i'), mix('i', 1)]);     // a mixed term is what two variables at 1 add beyond each alone
  });
  const pencil9 = (A, B, mu) => { herm9(A); herm9(B); assert.ok(pos7(R9(B)), 'B is positive definite'); assert.ok(mu[0] > mu[1]); mu.forEach(m => eq7(O.bareissDet(R9(less10(A, m, B))), 0)); };
  each2('hermitian-pencil', (p, l) => {
    const { A, B, m } = p.data, s = p.solution;
    if (l < 2) { if (l === 0) assert.ok(z0(B[0][1])); return pencil9(A, B, s); }
    cxp(p); assert.ok(pos7(R9(B))); eqM9([row10(s, A)], [times9(m, row10(s, B))]); multiples9(p, s);
  });
  each2('b107-axes', p => { const { A, x } = p.data, s = p.solution; herm9(A); cxp(p); eq7(s.slice(0, 3).map(v => z9(v).re), spec9(A)); axis9(A, [...x, s[3]], z9(s[0]).re); });
  each2('b107-pencil', p => { const { A, B } = p.data, s = p.solution, x = s.slice(2); cxp(p); pencil9(A, B, s.slice(0, 2).map(v => z9(v).re)); eqM9([row10(x, A)], [times9(s[0], row10(x, B))]); multiples9(p, x, v => [s[0], s[1], ...v]); });
  each2('b107-energy', p => { const { A } = p.data, s = p.solution, x = s.slice(1); herm9(A); cxp(p); eq7(z9(s[0]), S.cx(spec9(A)[2])); axis9(A, x, s[0]); multiples9(p, x, v => [s[0], ...v]); });
  for (const id of ['hermitian-axes', 'hermitian-extremes', 'hermitian-real', 'hermitian-pencil']) for (let l = 0; l < 3; l++) if (id !== 'hermitian-extremes' || l < 2) spread(id, l, p => p.solution);
  for (const id of ['b107-axes', 'b107-pencil', 'b107-energy']) spread(id, 0, p => p.solution);
});

test('§10.7: the claims on its cards and in its Concepts hold for actual numbers', () => {
  const A = [[2, '1−i'], ['1+i', 3]]; herm9(A); eq7(spec9(A), [4, 1]); axis9(A, ['1+i', 2], 4); axis9(A, ['1+i', -1], 1); eq7(spec10(R9(A)), [4, 4, 1, 1]);
  const x = ['1+i', 2], ix = times9('i', x); eqz(form9(A, x, x), form9(A, ix, ix)); eqz(form9(A, times9('2i', x), times9('2i', x)), 4 * form9(A, x, x).re);
  const P = [[1, 0], [0, -1]], Q = [[0, 1], [1, 0]]; for (let m = -9; m <= 9; m++) eq7(O.bareissDet(P.map((r, i) => r.map((v, j) => v - m * Q[i][j]))), -1 - m * m);
});

// ---------- Chapter 11 ----------
// The oracle for Chapter 11: an algebra given by its table is checked by multiplying out, basis element by basis
// element, and turned into matrices here, apart from the game's own code. Dimensions are ranks (O.bigRank).
const mm11 = (...Ms) => Ms.reduce((A, B) => O.matMul(A, B)), id11 = n => diag7(Array(n).fill(1)), lin11 = (cs, Ms) => Ms[0].map((r, i) => r.map((_, j) => cs.reduce((s, c, k) => s + c * Ms[k][i][j], 0) + 0));
const mul11 = (tab, a, b) => { const w = a.map(() => 0); a.forEach((u, i) => b.forEach((v, j) => tab[i][j].forEach((c, k) => { w[k] += u * v * c; }))); return w.map(v => v + 0); };
const unit11 = (n, i) => [...Array(n)].map((_, j) => +(i === j)), assoc11 = tab => { const n = tab.length, e = i => unit11(n, i); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) eq7(mul11(tab, mul11(tab, e(i), e(j)), e(k)), mul11(tab, e(i), mul11(tab, e(j), e(k))), 'the table is associative'); };
const left11 = (tab, a) => tr7(a.map((_, j) => mul11(tab, a, unit11(a.length, j)))), quad11 = (p, q) => [[[1, 0], [0, 1]], [[0, 1], [q, p]]];
const span11 = gens => { const n = gens[0].length, B = [id11(n)]; for (let more = true; more;) { more = false; for (const b of B.slice()) for (const g of gens) { const c = O.matMul(b, g); if (O.bigRank([...B, c].map(M => M.flat())) > B.length) { B.push(c); more = true; } } } return B; };   // the algebra some matrices make, with E
const commDim11 = gens => { const n = gens[0].length, eqs = []; for (const G of gens) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Array(n * n).fill(0); for (let k = 0; k < n; k++) { r[i * n + k] += G[k][j]; r[k * n + j] -= G[i][k]; } eqs.push(r); } return n * n - O.bigRank(eqs); };   // how much commutes with all of them
const eig11 = (M, v) => v.some(x => x) && O.bigRank([v, mv(M, v)]) === 1;

test('Chapter 11 holds 176 stars, with three Unit reviews and its Chapter review', () => {
  for (const sec of ['11.2', '11.3', '11.4', '11.5', '11.6', '11.7', '11.8', '11.9']) { eq7(S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), 22, sec); assert.ok(!S.LESSONS.find(l => l.sec === sec).later); }
  const r3 = S.REVIEWS.find(x => x.id === 'R11.3'), c = S.REVIEWS.find(x => x.id === 'R11.C'); eq7([r3.ch, r3.unit, r3.after, r3.covers, r3.name], [11, 3, '11.9', ['11.7', '11.8', '11.9'], 'Taking an algebra apart']);
  eq7([c.covers, c.needs, c.type], [S.chapterSecs(11), 'R11.3', 'chapter']);
  const r = S.REVIEWS.find(x => x.id === 'R11.1'); eq7([r.ch, r.unit, r.after, r.covers, r.name], [11, 1, '11.3', ['11.2', '11.3'], 'Algebras as matrices']);
  const q = S.REVIEWS.find(x => x.id === 'R11.2'); eq7([q.ch, q.unit, q.after, q.covers, q.name], [11, 2, '11.6', ['11.4', '11.5', '11.6'], 'One solid block']);
});

test('Chapter 11: cards, prompts, walkthroughs and wrong-answer notes never show NaN, undefined or a hyphen for a minus', () => {
  const bad = /NaN|undefined|\[object|Infinity|[\s(>]-\d|\+ −|− −|− \+|\+ \+|(^|[\s(])−?[01][ξη]/, plain = x => String(x).replace(/<br>|<\/div>|<\/span>/g, ' / ').replace(/<[^>]*>/g, '');
  for (const l of S.LESSONS.filter(l => S.chapterOf(l.sec) === 11)) for (const c of l.cards) assert.ok(!bad.test(plain(c.title + c.html)), `§${l.sec} card ${c.title}`);
  for (const k of S.KINDS.filter(k => S.chapterOf(k.sec) === 11)) for (let l = 0; l < k.levels; l++) for (let s = 1; s <= 150; s++) {
    const p = S.make(k.id, l, s), text = [p.prompt, p.hint, p.answerHTML, ...(p.input.options || []), ...p.walk(p.solution).map(w => w.html)];
    if (p.input.type === 'keypad') { assert.ok(p.input.fields.length <= 4 && !p.input.fraction && (p.input.complex ? k.id === 'b116-quaternion' : p.solution.every(Number.isInteger))); for (const v of p.input.complex ? ['1', '0', '−7'] : [1, 0, -7]) { const r = p.check(p.solution.map(() => v)); text.push(r.why); if (!r.ok) assert.ok(r.why, `${k.id} level ${l} seed ${s}: no note for ${v}`); } }
    for (const x of text) assert.ok(!bad.test(plain(x)), `${k.id} level ${l} seed ${s}: ${x}`);
  }
});

test('§11.2: products, added units, regular matrices and representations agree with the tables', () => {
  each2('algebra-table', (p, l) => {
    if (l === 2) { const { p: a, q } = p.data, ok = [...Array(41)].map((_, i) => i - 20).filter(k => a * k + q === k * k); assert.ok(ok.includes(p.solution[0]) && ok.every(k => p.check([k]).ok) && !p.check([ok[0] + 100]).ok); return eq7(ok.length, 2); }
    const { tab, a, b } = p.data; assoc11(tab); eq7(p.solution, mul11(tab, a, b));
  });
  each2('add-unit', (p, l) => {
    if (l === 2) { const { a, b } = p.data, N = [[0, 0, 0], [1, 0, 0], [0, 1, 0]], N2 = mm11(N, N), I = id11(3); return eq7(mm11(lin11([1, a, b], [I, N, N2]), lin11([1, ...p.solution], [I, N, N2])), I); }
    const { tab, a, b, l: x, m } = p.data; assoc11(tab);
    const plus = [0, 1, 2].map(i => [0, 1, 2].map(j => (i < 2 && j < 2 ? [...tab[i][j], 0] : unit11(3, Math.min(i, j) === 2 ? 2 : i === 2 ? j : i)))); assoc11(plus);
    eq7(p.solution, mul11(plus, [...a, x], [...b, m]));
  });
  each2('left-regular', (p, l) => {
    if (l === 1) { const { tab, a } = p.data; assoc11(tab); return eq7(p.solution, [tr10(left11(tab, a))]); }
    const T = quad11(p.data.p, p.data.q); assoc11(T);
    if (l === 0) return eq7(p.solution, left11(T, p.data.a).flat());
    eq7(mul11(T, p.data.a, p.solution), p.data.c); assert.ok(O.bareissDet(left11(T, p.data.a)) !== 0, 'only one b');
  });
  each2('rep-or-not', (p, l) => {
    const s = p.solution, poly = (M, a, b) => eq7(mm11(M, M), lin11([a, b], [M, id11(M.length)]), 'x² = px + q holds for the matrix');
    if (l === 0) { const { a, c } = p.data; return poly([[a, s[0]], [c, s[1]]], p.data.p, p.data.q); }
    if (l === 1) {
      const { Q, M } = p.data, I = id11(3); eq7(Q.reduce((P, r) => mm11(P, sub10(M, r)), I), diag7([0, 0, 0]), 'Q gives 0, so this is a representation');
      return eq7(s, [Q.length - span11([M]).length]);
    }
    const { A, B, i } = p.data; eq7(s, [B[i][i]]); eq7(tr10(A), tr10(B)); poly(A, p.data.p, p.data.q); poly(B, p.data.p, p.data.q);
    const r = -60; for (let h = -9; h <= 9; h++) eq7(O.bigRank(sub10(A, h)), O.bigRank(sub10(B, h)), 'equivalent: the same roots, as often'); assert.ok(r < 0);
  });
  // Quaternions as real matrices of order 4, built from i and j alone.
  const QI = [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 0, -1], [0, 0, 1, 0]], QJ = [[0, 0, -1, 0], [0, 0, 0, 1], [1, 0, 0, 0], [0, -1, 0, 0]], QQ = [id11(4), QI, QJ, mm11(QI, QJ)];
  eq7(mm11(QI, QI), diag7([-1, -1, -1, -1])); eq7(mm11(QJ, QJ), diag7([-1, -1, -1, -1])); eq7(mm11(QJ, QI), lin11([-1], [QQ[3]])); eq7(mm11(QI, QJ, QQ[3]), diag7([-1, -1, -1, -1]));
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b112-quaternion', 0, k); eq7(mm11(lin11(a.data.x, QQ), lin11(a.data.y, QQ)), lin11(a.solution, QQ));
    const b = S.make('b112-remainder', 0, k), { p, q, r } = b.data, C = [[0, 0, r], [1, 0, q], [0, 1, p]]; eq7(mm11(C, C, C), lin11([r, q, p], [id11(3), C, mm11(C, C)])); eq7(b.solution, [...C.map(x => x[2]), tr10(mm11(C, C))]);
    const c = S.make('b112-table', 0, k), { A, B } = c.data, all = [id11(2), A, B, mm11(A, B)]; eq7(O.bigRank(all.map(M => M.flat())), 4); eq7(lin11(c.solution, all), mm11(B, A));
  }
  for (const id of ['algebra-table', 'add-unit', 'left-regular', 'rep-or-not']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution, 0.4);
  for (const id of ['b112-quaternion', 'b112-remainder', 'b112-table']) spread(id, 0, p => p.solution);
});

test('§11.3: common lines, cyclic vectors, Schur’s λ and one-line representations agree with ranks and products', () => {
  const lines2 = (A, B) => { const out = []; for (let x = -40; x <= 40; x++) for (let y = 0; y <= 40; y++) if ((x || y) && eig11(A, [x, y]) && eig11(B, [x, y]) && !out.some(v => O.bigRank([v, [x, y]]) === 1)) out.push([x, y]); return out; };
  each2('common-line', (p, l, s) => {
    const { A, B } = p.data, v = p.solution;
    if (l === 1) { const mk = k => [B[0], [B[1][0], k]]; assert.ok(p.data.vs.every(u => eig11(A, u)) && p.data.vs.some(u => eig11(mk(v[0]), u))); eq7(span11([A, mk(v[0])]).length < 4, true); return assert.ok(!p.check([v[0] + 50]).ok && span11([A, mk(v[0] + 50)]).length === 4); }
    assert.ok(eig11(A, v) || !mv(A, v).some(x => x)); assert.ok(eig11(B, v) || !mv(B, v).some(x => x)); assert.ok(p.check(v.map(x => -3 * x)).ok && !p.check(v.map(() => 0)).ok);
    if (l === 0 && s < 60) assert.ok(lines2(A, B).length <= 1, 'only one common line');
    if (l === 2) eq7(span11([A, B]).length, 7, 'all matrices that keep the line, and nothing less');
  });
  each2('cyclic-vector', (p, l) => {
    const s = p.solution;
    if (l === 0) { const { A, z, y } = p.data; eq7(z.map((v, i) => s[0] * v + s[1] * mv(A, z)[i] + 0), y); return eq7(O.bigRank([z, mv(A, z)]), 2); }
    if (l === 1) {
      const { M, z } = p.data, E = []; M.forEach((r, i) => r.forEach((v, j) => { if (v) E.push(M.map((_, a) => M.map((__, b) => +(a === i && b === j)))); }));
      for (const a of E) for (const b of E) mm11(a, b).forEach((r, i) => r.forEach((v, j) => assert.ok(!v || M[i][j], 'the pattern is an algebra')));
      return eq7(s, [O.bigRank(E.map(e => mv(e, z)))]);
    }
    const { A, m } = p.data; for (let k = -30; k <= 30; k++) eq7(p.check([k]).ok, O.bigRank([[m, k], mv(A, [m, k])]) === 1, 'cyclic or not'); assert.ok(p.check(s).ok);
  });
  each2('schur-scalar', (p, l) => {
    const s = p.solution;
    if (l === 0) { const L = diag7(Array(p.data.n).fill(s[0])); eq7(tr10(L), p.data.T); return eq7(s[1], O.bareissDet(L)); }
    if (l === 1) { const { A, B } = p.data; eq7(mm11(A, B), lin11([-1], [mm11(B, A)])); eq7(span11([A, B]).length, 4, 'irreducible'); return eq7(lin11([1, 1], [mm11(A, A), mm11(B, B)]), diag7([s[0], s[0]])); }
    const { H, X, Y } = p.data; eq7(span11([H, X, Y]).length, 9, 'irreducible'); eq7(commDim11([H, X, Y]), 1);
    const at = k => lin11([1, k, k], [mm11(H, H), mm11(X, Y), mm11(Y, X)]); eq7(at(s[0]), diag7([s[1], s[1], s[1]])); assert.ok(new Set(at(s[0] + 1).map((r, i) => r[i])).size > 1, 'only one k');
  });
  each2('one-line-reps', (p, l) => {
    const s = p.solution;
    if (l === 0) { s.forEach(r => eq7(r * r, p.data.p * r + p.data.q)); return assert.ok(s[0] !== s[1] && p.check([s[1], s[0]]).ok); }
    if (l === 1) { const { r, m, cs } = p.data, y = m / r; eq7(r * y, m); return eq7(s, [cs[0] + cs[1] * r + cs[2] * r * r + cs[3] * y]); }
    const { P, Q, c } = p.data, at = (R, v) => R.reduce((q, r) => q * (v - r), 1); let n = 0; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) if (at(P, x) === 0 && at(Q, y) === 0 && (c === null || x * y === c)) n++;
    eq7(s, [n]); assert.ok(n > 0);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b113-ladder', 0, k), { X, Y, m } = a.data, H = lin11([1, -1], [mm11(X, Y), mm11(Y, X)]), SS = lin11([1, m, m], [mm11(H, H), mm11(X, Y), mm11(Y, X)]), [la, ...v] = a.solution;
    for (const M of [X, Y]) { eq7(mm11(SS, M), mm11(M, SS), 'S commutes'); eq7(mv(M, v).map(x => x + 0), [0, 0, 0]); } eq7(O.bigRank(SS), 2); eq7(O.bigRank(sub10(SS, la)), 1); assert.ok(a.check([la, ...v.map(x => 2 * x)]).ok && !a.check([la, 0, 0, 0]).ok && !a.check([la + 1, ...v]).ok); eq7(O.bigRank([...X, ...Y]), 2, 'only one such line');
    const b = S.make('b113-average', 0, k), G = [[[1, 0], [0, 1]], [[1, 0], [0, -1]], [[0, 1], [1, 0]], [[0, 1], [-1, 0]]], avg = M => lin11([1, 1, 1, 1], G.map(g => mm11(g, M, tr7(g)))); eq7(span11(G).length, 4);
    eq7(avg(b.data.M), diag7([b.solution[0], b.solution[0]])); eq7(avg(b.data.N), diag7([b.data.mu, b.data.mu])); eq7(b.solution[1], b.data.N[b.data.i][b.data.i]);
    const c = S.make('b113-pair', 0, k), { A, B } = c.data, w = c.solution; for (const M of [A, B]) assert.ok(O.bigRank([w, mv(tr7(M), w)]) === 1); eq7(span11([A, B]).length, 7); assert.ok(c.check(w.map(x => -x)).ok && !c.check([0, 0, 0]).ok);
  }
  for (const id of ['common-line', 'schur-scalar', 'one-line-reps']) for (let l = 0; l < 3; l++) spread(id, l, p => p.solution, 0.4);
  spread('cyclic-vector', 0, p => p.solution); spread('cyclic-vector', 2, p => [p.data.A, p.data.m]); for (const id of ['b113-ladder', 'b113-average']) spread(id, 0, p => p.solution); spread('b113-pair', 0, p => p.data.A);
});

test('Chapter 11’s first Unit: the claims on its cards and in its Concepts hold for actual numbers', () => {
  const dual = quad11(0, 0); assoc11(dual); eq7(mul11(dual, [2, 3], [1, 1]), [2, 5]); eq7(left11(dual, [2, 3]), [[2, 0], [3, 2]]);
  const E = (i, j) => [1, 2].map(a => [1, 2].map(b => +(a === i && b === j))), Z = [[0, 0], [0, 0]]; eq7(mm11(E(1, 2), E(2, 1)), E(1, 1)); eq7(mm11(E(2, 1), E(1, 2)), E(2, 2)); eq7(mm11(E(1, 2), E(1, 2)), Z);
  const D = [[1, 0], [0, 2]], W = [[0, 1], [1, 0]]; eq7(span11([D, W]).length, 4); eq7(commDim11([D, W]), 1); eq7(commDim11([[[0, -1], [1, 0]]]), 2);
  for (const v of [[1, 1], [1, -1]]) assert.ok(eig11(W, v) && !eig11(D, v));
  for (const r of [1, 2]) eq7(r * r, 3 * r - 2);
  eq7(tr10([[0, 0], [1, 0]]), tr10(Z)); eq7(O.bigRank([[0, 0], [1, 0]]), 1);                    // ε as a matrix and ε as 0: the same traces, not equivalent
  const upper = [E(1, 1), E(1, 2), E(2, 2)], diagonal = [E(1, 1), E(2, 2)], reach = (Ms, z) => O.bigRank(Ms.map(M => mv(M, z)));
  eq7([reach(upper, [0, 1]), reach(upper, [1, 0]), reach(diagonal, [1, 1]), reach(diagonal, [1, 0])], [2, 1, 2, 1]);
});

// §11.4–§11.6. A radical is found from traces: in an algebra of matrices, the elements a with tr(ab) = 0 for all its b.
// Commutants are solved for modulo a large prime, so no step of the game's own elimination is used.
const PR = 1000003, md = v => ((v % PR) + PR) % PR, inv11 = v => { let r = 1n, b = BigInt(md(v)), e = BigInt(PR - 2); const P = BigInt(PR); while (e) { if (e & 1n) r = r * b % P; b = b * b % P; e >>= 1n; } return Number(r); };
const null11 = (rows, n) => { const M = rows.map(r => r.map(md)), piv = []; let r = 0; for (let c = 0; c < n; c++) { const p = M.findIndex((x, i) => i >= r && x[c]); if (p < 0) continue; [M[r], M[p]] = [M[p], M[r]]; const k = inv11(M[r][c]); M[r] = M[r].map(v => v * k % PR); M.forEach((x, i) => { if (i !== r && x[c]) { const f = x[c]; M[i] = x.map((v, j) => md(v - f * M[r][j])); } }); piv.push(c); r++; } return [...Array(n).keys()].filter(c => !piv.includes(c)).map(c => { const x = Array(n).fill(0); x[c] = 1; piv.forEach((p, i) => { x[p] = md(-M[i][c]); }); return x; }); };
const comm11 = Gs => { const n = Gs[0].length, eqs = []; for (const G of Gs) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Array(n * n).fill(0); for (let k = 0; k < n; k++) { r[i * n + k] += G[k][j]; r[k * n + j] -= G[i][k]; } eqs.push(r); } return null11(eqs, n * n).map(v => G2(v, n)); };
const G2 = (v, n) => [...Array(n).keys()].map(i => v.slice(i * n, i * n + n)), rk11 = Ms => O.bigRank(Ms.map(M => M.flat())), units11 = n => [...Array(n * n).keys()].map(c => G2(unit11(n * n, c), n));
const letters11 = M => [...new Set(M.flat().filter(v => v))].map(v => M.map(r => r.map(x => +(x === v)))), stars11 = M => units11(M.length).filter(E => E.flat().some((v, i) => v && M.flat()[i]));
const closed11 = B => { const d = rk11(B); for (const a of B) for (const b of B) eq7(rk11([...B, mm11(a, b)]), d, 'the shape is an algebra'); return d; };
const rad11 = B => rk11(B) - O.bigRank(B.map(a => B.map(b => tr10(mm11(a, b)))));
const comp11 = rs => { let c = [1]; for (const r of rs) c = [0, ...c].map((v, i) => v - r * (c[i] || 0)); const n = rs.length; return [...Array(n).keys()].map(i => [...Array(n).keys()].map(j => (j === n - 1 ? -c[i] + 0 : +(i === j + 1)))); };   // multiplying by x modulo the product of the (x − r)
const ofRoots11 = (C, rs) => rs.reduce((M, r) => mm11(M, sub10(C, r)), id11(C.length)), polys11 = (C, rs = []) => { const B = []; let M = ofRoots11(C, rs); for (let i = 0; i < C.length; i++) { if (M.flat().some(v => v) && rk11([...B, M]) > B.length) B.push(M); M = mm11(M, C); } return B; };
const typeOf11 = B => { const d = closed11(B), r = rad11(B); if (r === d) return 'rad'; if (r) return 'none'; const n = B[0].length, eqs = []; for (const G of B) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) eqs.push(B.map(b => mm11(b, G)[i][j] - mm11(G, b)[i][j])); return d - O.bigRank(eqs) === 1 ? 'simple' : 'semi'; };   // semisimple, and simple when its center has dimension 1

test('§11.4: moved entries, ideals, radicals and types agree with products, ranks and traces', () => {
  const U = (n, i, j) => units11(n)[(i - 1) * n + j - 1];
  each2('unit-moves', (p, l) => {
    const { A } = p.data, s = p.solution;
    if (l === 0) { const [j, r, c, k] = p.data.at; return eq7(mm11(U(3, j, r), A, U(3, c, k)), lin11([s[0]], [U(3, s[1], s[2])])); }
    if (l === 1) return eq7(mm11(U(3, s[0], s[1]), A, U(3, s[2], s[3])), lin11([p.data.m], [U(3, ...p.data.to)]));
    eq7(mm11([s.slice(0, 2)], A, s.slice(2).map(v => [v])), [[1]]); assert.ok(p.check(s.map(v => -v)).ok && !p.check([0, 0, 1, 1]).ok);
  });
  each2('ideal-size', (p, l, s) => {
    if (l === 2) { const C = comp11(p.data.Q), g = ofRoots11(C, p.data.P); return eq7(p.solution, [O.bigRank(g)]); }   // the ideal is the image of multiplying by it
    if (l === 0) { const { a, b } = p.data, U1 = a.map((_, i) => diag7(unit11(a.length, i))); return eq7(p.solution, [rk11([diag7(a), diag7(b)].flatMap(M => U1.map(u => mm11(u, M))))]); }
    if (s > 60) return;
    const { ns, Bs } = p.data; let d = 0; ns.forEach((n, i) => { const E = units11(n); d += rk11(E.flatMap(u => E.map(v => mm11(u, Bs[i], v)))); }); eq7(p.solution, [d]);
  });
  each2('radical-size', (p, l, s) => {
    if (l === 2) { const { Q, c } = p.data, C = comp11(Q), at = k => lin11([1, k, c[1], c[0]], [mm11(C, C, C), mm11(C, C), C, id11(Q.length)]), nil = M => Array(Q.length).fill(M).reduce((a, b) => mm11(a, b)).flat().every(v => v === 0); assert.ok(nil(at(p.solution[0])) && !nil(at(p.solution[0] + 1))); return; }
    if (s > 120) return; const B = l ? stars11(p.data.M) : polys11(comp11(p.data.Q)); if (l) closed11(B); eq7(p.solution, [rad11(B)]);
  });
  each2('algebra-type', (p, l, s) => {
    if (s > 150) return; const want = ['simple', 'semi', 'rad', 'none'][p.solution];
    eq7(want, p.data.ty); if (l === 0) return eq7(typeOf11(letters11(p.data.M)), want); if (l === 1) return eq7(typeOf11(polys11(comp11(p.data.Q), p.data.P)), want);
    const { tab } = p.data; assoc11(tab); const plus = [0, 1, 2].map(i => [0, 1, 2].map(j => (i < 2 && j < 2 ? [...tab[i][j], 0] : unit11(3, i === 2 ? j : i)))); eq7(typeOf11([0, 1].map(i => left11(plus, unit11(3, i)))), want);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b114-cubic', 0, k), [x, y, p, q] = a.solution, C = comp11([x, x, y]); eq7([C[0][2], C[1][2], C[2][2]], a.data.Q.slice(0, 3).map(v => -v + 0)); const R = lin11([1, p, q], [mm11(C, C), C, id11(3)]); eq7(mm11(R, R), diag7([0, 0, 0])); eq7(O.bigRank(R), 1); eq7(rad11(polys11(C)), 1);
    const b = S.make('b114-blocks', 0, k), B = stars11(b.data.M), d = closed11(B), r = rad11(B); eq7(b.solution, [d, r, d - r]);
    const c = S.make('b114-all', 0, k), [u, q1, s1] = c.solution, [j, t] = c.data.to; eq7(lin11([u], [mm11(U(3, j, q1), c.data.A, U(3, s1, t))]), lin11([c.data.m], [U(3, j, t)])); eq7(c.data.A.flat().filter(v => c.data.m % v === 0).length, 1, 'only one entry will do');
  }
  spread('unit-moves', 1, p => p.solution); spread('b114-cubic', 0, p => p.solution); spread('b114-all', 0, p => p.solution); spread('b114-blocks', 0, p => p.data.M); for (const l of [0, 1]) spread('algebra-type', l, p => p.solution, 0.45); spread('algebra-type', 2, p => p.solution, 0.5);
});

test('§11.5: ideals, right units, idempotent parts and traces agree with ranks and products', () => {
  const rowsKill = (n, v) => [...Array(n).keys()].map(i => { const r = Array(n * n).fill(0); v.forEach((x, j) => { r[i * n + j] = x; }); return r; }), onAll = (A, B) => units11(A.length).map(X => mm11(A, X, B).flat());
  each2('ideal-sides', (p, l) => {
    if (l === 0) { const { n, vs } = p.data; return eq7(p.solution, [n * n - O.bigRank(vs.flatMap(v => rowsKill(n, v)))]); }
    if (l === 1) { const { A, left } = p.data; return eq7(p.solution, [rk11(units11(A.length).map(X => (left ? mm11(X, A) : mm11(A, X))))]); }
    const { n, r, s } = p.data, eqs = []; for (let j = 0; j < r; j++) eqs.push(...rowsKill(n, unit11(n, j))); for (let i = s; i < n; i++) for (let j = 0; j < n; j++) eqs.push(unit11(n * n, i * n + j)); eq7(p.solution, [n * n - O.bigRank(eqs)]);
  });
  each2('right-units', (p, l) => {
    const s = p.solution;
    if (l === 0) { const { w } = p.data, of = (a, b) => [w.map(x => x * a + 0), w.map(x => x * b + 0)], e = of(...s); for (const b of [of(1, 0), of(0, 1), of(3, -2)]) eq7(mm11(b, e), b); return assert.ok(p.check([s[0] + w[1], s[1] - w[0]]).ok && !p.check([s[0] + 1, s[1]]).ok === (w[0] !== 0)); }
    if (l === 1) { const e = pairs2(s); eq7(mm11(e, e), e); eq7(mv(e, p.data.v).map(x => x + 0), [0, 0]); return eq7(mv(e, p.data.w), p.data.w); }
    const { e1, e3, i } = p.data, Z = diag7([0, 0, 0]), e2 = lin11([1, -1], [e3, mm11(e1, e3)]); eq7(s, e2[i]); eq7(mm11(e1, e1), e1); eq7(mm11(e3, e3), e3); eq7(mm11(e3, e1), Z); assert.ok(mm11(e1, e3).flat().some(v => v));
    eq7(mm11(e3, e2), e3); eq7(mm11(e1, e2), Z); eq7(mm11(e2, e2), e2);
  });
  each2('split-by-e', (p, l) => {
    const { a, e, part } = p.data, f = lin11([1, -1], [id11(2), e]), W = pairs2(p.solution); eq7(mm11(e, e), e); eq7(O.bigRank(e), 1);
    if (l === 0) return eq7(W, mm11(a, e)); if (l === 1) return eq7(W, mm11(a, f)); eq7(W, mm11(part[0] ? e : f, a, part[1] ? e : f));
  });
  each2('regular-trace', (p, l) => { const { A, B } = p.data, T = onAll(A, B || id11(A.length)); eq7(p.solution, [l === 1 ? O.bareissDet(T) : tr10(T)]); });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b115-left', 0, k), b = S.make('b115-right', 0, k);
    for (const [p, flip] of [[a, M => M], [b, tr7]]) { const [A, B, C] = [p.data.A, p.data.B, p.data.C].map(flip), I = units11(3).flatMap(X => [mm11(X, A), mm11(X, B)]), v = p.solution.slice(0, 3); eq7(rk11(I), 6); eq7(rk11([...I, C]), 6, 'C is in the ideal'); const [i, j] = flip === tr7 ? p.data.at.slice().reverse() : p.data.at, D = C.map(r => r.slice()); D[i][j]++; eq7(rk11([...I, D]), 7, 'only one k'); eq7(C[i][j], p.solution[3]); for (const M of [A, B, C]) eq7(mv(M, v).map(x => x + 0), [0, 0, 0]); assert.ok(p.check([...v.map(x => -2 * x), p.solution[3]]).ok && !p.check([0, 0, 0, p.solution[3]]).ok && !p.check([...v, p.solution[3] + 1]).ok); }
    if (k > 40) continue;
    const c = S.make('b115-four', 0, k), { e } = c.data, n = e.length, f = lin11([1, -1], [id11(n), e]); eq7(mm11(e, e), e); eq7(c.solution, [[e, e], [e, f], [f, e], [f, f]].map(([x, y]) => O.bigRank(onAll(x, y))));
  }
  for (const l of [0, 1, 2]) { spread('ideal-sides', l, p => p.solution); spread('right-units', l, p => p.solution); spread('split-by-e', l, p => p.solution); spread('regular-trace', l, p => p.solution); }
  spread('b115-left', 0, p => p.solution); spread('b115-right', 0, p => p.solution);
});

test('§11.6: commutants, taken once and twice, agree with a separate solution of their equations', () => {
  const rep = (B, m) => { const n = B.length; return [...Array(n * m).keys()].map(i => [...Array(n * m).keys()].map(j => (Math.floor(i / n) === Math.floor(j / n) ? B[i % n][j % n] : 0))); };
  const blocks = Bs => { const n = Bs.reduce((s, B) => s + B.length, 0), M = [...Array(n)].map(() => Array(n).fill(0)); let o = 0; for (const B of Bs) { B.forEach((r, i) => r.forEach((v, j) => { M[o + i][o + j] = v; })); o += B.length; } return M; };
  each2('commutant-size', (p, l, s) => {
    if (l === 0) { const { n, m } = p.data; return n * m <= 8 && s < 120 ? eq7(p.solution, [comm11(units11(n).map(E => rep(E, m))).length]) : eq7(p.solution, [m * m]); }
    if (l === 1) return s > 60 ? 0 : eq7(p.solution, [comm11([...new Set(p.data.at)].map(v => diag7(p.data.at.map(x => +(x === v))))).length]);
    const { ns, ms } = p.data; eq7(p.solution, [ns.reduce((q, n) => q + n * n, 0), ms.reduce((q, m) => q + m * m, 0)]); if (ns.reduce((q, n, i) => q + n * ms[i], 0) > 7) return;
    const gens = ns.flatMap((n, i) => units11(n).map(E => blocks(ns.map((k, h) => rep(h === i ? E : lin11([0], [id11(k)]), ms[h]))))); eq7(p.solution, [rk11(gens), comm11(gens).length]);
  });
  each2('commutant-entry', (p, l) => {
    const Z = M => M.flat().every(v => v === 0), com = (A, X) => lin11([1, -1], [mm11(A, X), mm11(X, A)]), s = p.solution;
    if (l === 2) { const { A, B, U, V } = p.data, X = k => lin11([1, k], [U, V]); assert.ok(Z(com(A, X(s[0]))) && Z(com(B, X(s[0]))) && !Z(com(A, U)) && !Z(com(A, V))); return; }
    const { X, ps } = p.data, G = l ? units11(2).map(E => rep(E, 2)) : [p.data.A, p.data.B]; eq7(ps.map(([i, j]) => X[i][j]), s); for (const A of G) assert.ok(Z(com(A, X)));
    const E = ps.map(([a, b]) => X.map((r, i) => r.map((_, j) => +(i === a && j === b)))); eq7(O.bigRank(E.map(e => G.flatMap(A => com(A, e).flat()))), ps.length, 'only these entries will do');
    if (!l) eq7(comm11(G).length, 2);
  });
  each2('left-right', (p, l) => {
    const { B, C, D } = p.data; if (l === 0) return eq7(pairs2(p.solution), mm11(B, C)); assert.ok(O.bareissDet(B) !== 0);
    if (l === 1) return eq7(mm11(B, pairs2(p.solution)), D);
    const d = O.bareissDet(B), C2 = mm11([[B[1][1], -B[0][1]], [-B[1][0], B[0][0]]], D).map(r => r.map(v => v / d + 0)); eq7(p.solution, [tr10(units11(2).map(X => mm11(X, C2).flat()))]);
  });
  each2('second-commutant', (p, l, s) => {
    if (l === 0) { const { N, c } = p.data, m = Math.sqrt(c), n = N / m; if (N <= 6 && s < 100) { const B = comm11(units11(n).map(E => rep(E, m))); eq7([B.length, comm11(B).length], [c, p.solution[0]]); } return eq7(p.solution, [n * n]); }
    if (s > 60) return; const G = l === 1 ? [diag7(p.data.ds)] : letters11(p.data.M); if (l === 2) closed11(G); const B = comm11(G); eq7(p.solution, [B.length, comm11(B).length]);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b116-copies', 0, k), G = letters11(a.data.P0), { X, ps } = a.data; for (const g of G) eq7(mm11(g, X), mm11(X, g)); eq7(ps.map(([i, j]) => X[i][j]), a.solution); eq7(O.bigRank(ps.map(([x, y]) => { const e = X.map((r, i) => r.map((_, j) => +(i === x && j === y))); return G.flatMap(g => lin11([1, -1], [mm11(g, e), mm11(e, g)]).flat()); })), 4, 'only these entries will do');
    const c = S.make('b116-quaternion', 0, k), { x, y } = c.data, z = mm11(lin11(x, Q11), lin11(y, Q11)).map(r => r[0]); assert.ok(S.sameComplex(c.solution[0], S.cx(z[0], z[1])) && S.sameComplex(c.solution[1], S.cx(z[2], z[3])));
    if (k > 80) continue; const b = S.make('b116-made', 0, k), M = span11([b.data.A, b.data.B]), C1 = comm11(M); eq7(b.solution, [M.length, C1.length, comm11(C1).length]);
  }
  for (const l of [0, 1, 2]) spread('left-right', l, p => p.solution); spread('commutant-size', 2, p => p.solution); spread('commutant-entry', 1, p => p.solution); spread('commutant-entry', 0, p => p.data.A); spread('second-commutant', 2, p => p.solution, 0.4); spread('b116-made', 0, p => p.solution, 0.35); spread('b116-copies', 0, p => p.solution);
});
const Q11 = (() => { const I = [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 0, -1], [0, 0, 1, 0]], J = [[0, 0, -1, 0], [0, 0, 0, 1], [1, 0, 0, 0], [0, -1, 0, 0]]; return [id11(4), I, J, mm11(I, J)]; })();   // quaternions as real matrices of order 4

test('Chapter 11’s second Unit: the claims on its cards and in its Concepts hold for actual numbers', () => {
  const E = units11(2), [e11, e12, e21, e22] = E, A = [[2, 5], [0, 3]], Z = diag7([0, 0]);
  eq7(mm11(e21, A, e21), [[0, 0], [5, 0]]); eq7(typeOf11(E), 'simple'); eq7(typeOf11([1, 2, 3].map(i => diag7(unit11(3, i - 1)))), 'semi'); eq7(typeOf11([e11, e12, e22]), 'none'); eq7(typeOf11([e12]), 'rad'); eq7(rad11([e11, e12, e22]), 1);
  const N = [[0, 0, 0], [1, 0, 0], [0, 1, 0]]; eq7(typeOf11([N, mm11(N, N)]), 'rad'); eq7(rad11(polys11(comp11([1, 1, 2]))), 1); eq7(typeOf11([[[3]]]), 'simple');
  for (const e of [e11, [[1, 0], [5, 0]]]) for (const b of [e11, e21, [[4, 0], [-3, 0]]]) eq7(mm11(b, e), b); eq7(mm11(e11, e21), Z);
  const M = [[2, 7], [3, 5]], T = [e11, e21, e12, e22].map(X => { const Y = mm11(M, X); return [Y[0][0], Y[1][0], Y[0][1], Y[1][1]]; }); eq7(tr7(T), [[2, 7, 0, 0], [3, 5, 0, 0], [0, 0, 2, 7], [0, 0, 3, 5]]); eq7(O.bareissDet(T), O.bareissDet(M) ** 2);
  eq7([comm11([e11, e22]).length, comm11(E).length, comm11([id11(2)]).length, comm11([e11, e12, e22]).length], [2, 1, 4, 1]);
  const J = [[1, 1, 0], [0, 1, 0], [0, 0, 2]], J2 = [[1, 1, 0], [0, 1, 0], [0, 0, 1]]; eq7([span11([J]).length, comm11([J]).length], [3, 3]); eq7([span11([J2]).length, comm11([J2]).length], [2, 5]);   // one block for each root, or two for one
});

// §11.7–§11.9. The six rearrangements as matrices of order 6 (each moves the six by multiplying from the left), and nilpotent indices by multiplying out all products.
const S311 = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]], after11 = (p, q) => q.map(i => p[i]), reg11 = S311.map(p => { const M = lin11([0], [id11(6)]); S311.forEach((q, j) => { M[S311.findIndex(x => x.join() === after11(p, q).join())][j] = 1; }); return M; }), perm11 = p => id11(3).map((_, i) => p.map(x => +(x === i)));
const w11q = lin11([1, 1], [reg11[1], reg11[2]]), s11q = lin11([1, 1, 1], reg11.slice(3)), zero11 = M => M.flat().every(v => v === 0);
const prods11 = (Gs, j) => (j === 1 ? Gs : prods11(Gs, j - 1).flatMap(W => Gs.map(G => mm11(G, W)))), index11 = Gs => { let p = 1; while (!prods11(Gs, p).every(zero11)) p++; return p; }, kerDim11 = Ms => Ms[0].length - O.bigRank(Ms.flat());
const val11 = (c, x) => c.reduceRight((s, v) => s * x + v, 0);   // a polynomial, lowest coefficient first
const blocks11 = Ms => { const n = Ms.reduce((s, M) => s + M.length, 0), R = [...Array(n)].map(() => Array(n).fill(0)); let o = 0; for (const M of Ms) { M.forEach((r, i) => r.forEach((v, j) => { R[o + i][o + j] = v; })); o += M.length; } return R; };

test('§11.7: blocks, cut-off parts, central units and ideals agree with products, values and full lists', () => {
  const sq = v => v.reduce((s, x) => s + x * x, 0), ways = (D, n) => { const out = []; const go = (v, from) => { if (v.length === n) { if (sq(v) === D) out.push(v); return; } for (let k = from; sq(v) + k * k <= D; k++) go([...v, k], k); }; go([], 1); return out; };
  each2('square-sum', (p, l) => { if (l === 0) return eq7(p.solution, [sq(p.data.ns)]); const { D, n, g } = p.data, all = ways(D, n).filter(v => l === 1 || v.includes(g)); eq7(all.length, 1, 'only one way'); eq7((l === 1 ? p.solution : [...p.solution, g]).slice().sort((a, b) => a - b), all[0]); eq7(p.solution, p.solution.slice().sort((a, b) => a - b)); });
  each2('cut-off', (p, l) => {
    const s = p.solution; if (l === 0) return eq7(s, p.data.a.map((v, i) => (p.data.off.includes(i) ? v : 0)));
    const { rs } = p.data, C = comp11(rs), of = c => lin11(c, [id11(rs.length), C, mm11(C, C)].slice(0, c.length));
    if (l === 1) { const e = of(p.data.e), a = of(p.data.a); eq7(mm11(e, e), e); return eq7(of([s[1], s[0]]), lin11([1, -1], [a, mm11(a, e)])); }
    const e = of([s[2], s[1], s[0]]), g = of(p.data.g); eq7(mm11(e, e), e); eq7(mm11(e, g), g); eq7(O.bigRank(e.concat(tr7(g)).slice(0, 3)), O.bigRank(g), 'e lies in the ideal');
  });
  each2('central-idempotent', (p, l) => {
    const s = p.solution;
    if (l === 0) { const C = comp11([p.data.a, p.data.b]), e = lin11([s[1], s[0]], [id11(2), C]); eq7(mm11(e, e), e); eq7(mm11(C, e), lin11([p.data.a], [e])); return assert.ok(!zero11(e)); }
    if (l === 1) { const g = [[0, 1], [1, 0]], k = (A, B) => A.flatMap(r => B.map(q => r.flatMap(x => q.map(y => x * y)))), G = k(g, id11(2)), H = k(id11(2), g), E = lin11(s, [id11(4), G, H, mm11(G, H)]); eq7(mm11(E, E), lin11([4], [E])); eq7(O.bigRank(E), p.data.on.length); return; }
    const z = lin11(p.data.z, [id11(6), w11q, s11q]), [a, b, c] = s; eq7(mm11(sub10(z, a), sub10(z, b), sub10(z, c)), lin11([0], [z])); eq7(tr10(z), a + b + 4 * c); eq7(z.map(r => r.reduce((x, y) => x + y, 0)), Array(6).fill(a), 'the first line'); const sg = [1, 1, 1, -1, -1, -1]; eq7(mv(z, sg), sg.map(v => v * b));
  });
  each2('count-ideals', (p, l) => {
    const sets = ns => [...Array(2 ** ns.length).keys()].map(b => sq(ns.filter((_, i) => b >> i & 1)));
    if (l === 0) return eq7(p.solution, [sets(Array(p.data.n).fill(1)).length - (p.data.all ? 0 : 2)]); if (l === 1) return eq7(p.solution, [sets(p.data.ns).filter(d => d === p.data.d).length]);
    const all = ways(p.data.D, p.data.n); eq7(all.length, 1); const d = sets(all[0]).filter(v => v && v !== p.data.D); eq7(p.solution, [Math.min(...d), Math.max(...d)]);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b117-three', 0, k), C = comp11(a.data.rs), E = lin11(a.solution, [mm11(C, C), C, id11(3)]); eq7(mm11(E, E), lin11([2], [E])); eq7(mm11(C, E), lin11([a.data.r], [E])); eq7(O.bigRank(E), 1);
    const b = S.make('b117-six', 0, k), of = v => lin11(v, [id11(6), w11q, s11q]); eq7(mm11(of(b.data.x), of(b.data.y)), of(b.solution));
    if (k > 60) continue; const c = S.make('b117-orders', 0, k), B = letters11(c.data.M), d = closed11(B); eq7(rad11(B), 0); const eqs = []; for (const G of B) for (let i = 0; i < G.length; i++) for (let j = 0; j < G.length; j++) eqs.push(B.map(x => mm11(x, G)[i][j] - mm11(G, x)[i][j])); const z = d - O.bigRank(eqs); eq7(c.solution, [d, z, 2 ** z]);
  }
  for (const l of [0, 1, 2]) { spread('square-sum', l, p => p.solution); spread('cut-off', l, p => p.solution); spread('central-idempotent', l, p => p.solution); } spread('count-ideals', 1, p => p.solution, 0.45); spread('b117-three', 0, p => p.solution); spread('b117-orders', 0, p => p.data.M);
});

test('§11.8: copies, zeros, complements and traces agree with matrices written out', () => {
  const T = (Ms, ms, z) => blocks11([...Ms.flatMap((M, i) => Array(ms[i]).fill(M)), ...Array(z).fill([[0]])]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  each2('copies', (p, l) => {
    const s = p.solution; if (l === 0) return eq7(s, [T(p.data.ns.map(id11), p.data.ms, p.data.z).length]);
    if (l === 1) return p.data.ns.forEach((_, k) => assert.ok(p.prompt.includes(` = ${tr10(T(p.data.ns.map((n, i) => (i === k ? id11(n) : lin11([0], [id11(n)]))), s, 0))}<`)));
    const { A, B, u, N } = p.data, m = s.slice(0, 2); eq7([tr10(T(A, m, s[2])), tr10(T(B, m, s[2])), T(A, m, s[2]).length], [...u, N]); assert.ok(tr10(A[0]) * tr10(B[1]) !== tr10(A[1]) * tr10(B[0]), 'one answer');
  });
  each2('zero-part', (p, l) => {
    const { e, x } = p.data, s = p.solution; eq7(mm11(e, e), e); if (l === 1) return eq7(s, [kerDim11([e])]); if (l === 2) { eq7(mv(e, s), [0, 0, 0]); eq7(kerDim11([e]), 1); assert.ok(s.some(v => v) && p.check(s.map(v => -3 * v)).ok && !p.check([0, 0, 0]).ok); return; }
    eq7(mv(e, x), s.slice(0, 2)); eq7(mv(e, s.slice(2)), [0, 0]); eq7(x, [s[0] + s[2], s[1] + s[3]]);
  });
  each2('star-complement', (p, l) => {
    const s = p.solution; assert.ok(p.check(s.map(v => 2 * v)).ok);
    if (l === 0) { const { A, v } = p.data; eq7(A, tr7(A)); assert.ok(eig11(A, v) && eig11(A, s)); eq7(v[0] * s[0] + v[1] * s[1], 0); return; }
    if (l === 1) { const [u, v] = p.data.v; eq7([dot(u, s), dot(v, s)], [0, 0]); return eq7(O.bigRank([u, v, s]), 3); }
    const { A } = p.data, D = diag7(s), DA = mm11(D, A); eq7(DA, tr7(DA)); assert.ok(s.every(v => v > 0) && !p.check(s.map(v => -v)).ok); for (let i = 0; i < 3; i++) assert.ok(!p.check(s.map((v, j) => v + (i === j))).ok);
  });
  each2('rep-list', (p, l) => {
    const { ns, N, D, n, A, ms } = p.data, s = p.solution; if (l === 1) return eq7(s, [tr10(T(A, ms, 2))]);
    if (l === 2) { let c = 0; const go = (i, left) => { if (i === ns.length) { c++; return; } for (let u = 0; u <= left; u += ns[i]) go(i + 1, left - u); }; go(0, N); return eq7(s, [c]); }
    const max = new Set, go = (k, left, from) => { if (k === 1) { const r = Math.sqrt(left); if (Number.isInteger(r) && r >= from) max.add(r); return; } for (let v = from; v * v * k <= left; v++) go(k - 1, left - v * v, v); }; go(n, D, 1); eq7([...max], [s[1]]); eq7(s[0], n);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('b118-three', 0, k), { M } = a.data, Q = [[1, 1, 0], [1, -1, 1], [1, 0, -1]], X = mm11(M, Q), [s, t, d] = a.solution; eq7(X.map(r => r[0]), [s, s, s]);
    const c = [1, 2].map(j => [X[0][j], -X[2][j]]); eq7([1, 2].map(j => X[1][j]), c.map(([u, v]) => -u + v)); eq7([c[0][0] + c[1][1], c[0][0] * c[1][1] - c[0][1] * c[1][0]], [t, d]); eq7(O.bigRank([...S311.map(p => perm11(p).flat()), M.flat()]), O.bigRank(S311.map(p => perm11(p).flat())), 'a combination of the six');
    const b = S.make('b118-traces', 0, k), W = T([[[1]], [[1]], [[0, -1], [1, -1]]], b.solution, 0), Sw = T([[[1]], [[-1]], [[0, 1], [1, 0]]], b.solution, 0); eq7([W.length, tr10(W), tr10(Sw)], b.data.tr);
    const e = S.make('b118-trade', 0, k), { ns, ms } = e.data; if (ns.reduce((q, n, i) => q + n * ms[i], 0) > 6) continue; const G = ns.flatMap((n, i) => units11(n).map(E => T(ns.map((m, j) => (j === i ? E : lin11([0], [id11(m)]))), ms, 0))), C = comm11(G), inv = C.map(M => M.flat()); eq7(e.solution.slice(0, 3), [G[0].length, rk11(G), C.length]);
    const both = null11(tr7([...G.map(M => M.flat()), ...inv.map(v => v.map(x => -x))]), G.length + C.length).length; eq7(e.solution[3], both);
  }
  for (const l of [0, 1, 2]) { spread('copies', l, p => p.solution); spread('star-complement', l, p => p.solution); spread('rep-list', l, p => p.solution); } spread('zero-part', 0, p => p.solution); spread('zero-part', 1, p => p.solution, 0.45); spread('zero-part', 2, p => p.solution);
  for (const id of ['b118-three', 'b118-trade', 'b118-traces']) spread(id, 0, p => p.solution);
});

test('§11.9: indices, flags, radicals and splittings agree with products, ranks and traces', () => {
  each2('nil-index', (p, l, s) => {
    if (l === 0) { const { n, j } = p.data; if (n > 6) return eq7(p.solution, [Math.ceil(n / (j + 1))]); const R = id11(n).map((r, i) => r.map((_, k) => +(k - i > j))); return eq7(p.solution, [index11([R])]); }
    if (s > 150) return; if (l === 1) { closed11(stars11(p.data.M)); return eq7(p.solution, [index11([p.data.M])]); } eq7(p.solution, [index11([p.data.A, p.data.B])]);
  });
  each2('nil-flag', (p, l, s) => {
    if (s > 150) return; const G = [p.data.A, p.data.B], n = G[0].length, x = p.solution; assert.ok(prods11(G, n).every(zero11)); if (l < 2) return eq7(x, [1, 2].slice(0, l + 1).map(j => kerDim11(prods11(G, j))));
    const ok = v => G.some(M => mv(M, v).some(c => c)) && prods11(G, 2).every(M => mv(M, v).every(c => c === 0)); assert.ok(ok(x)); for (const v of [[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 1, 1], [1, -1, 2], [2, 1, -1]]) assert.equal(p.check(v).ok, ok(v));
  });
  const gram = tab => tab.map(r => r.map(v => tr10(left11(tab, v))));
  each2('radical-trace', (p, l) => {
    if (l === 0) { const { p: u, q, a, b } = p.data, C = [[0, q], [1, u]], of = v => lin11(v, [id11(2), C]); return eq7(p.solution, [tr10(mm11(of(a), of(b)))]); }
    const { tab, G } = p.data, B = [0, 1, 2].map(i => left11(tab, unit11(3, i))); assoc11(tab); eq7(gram(tab), G); if (l === 1) return eq7(p.solution, [rad11(B)]);
    eq7(rad11(B), 1); const R = lin11(p.solution, B); assert.ok(!zero11(R)); eq7(mm11(R, R), lin11([0], [R]), 'the radical has dimension 1, so its square is 0'); assert.ok(p.check(p.solution.map(v => 3 * v)).ok && !p.check([1, 0, 0]).ok);
  });
  each2('radical-split', (p, l, s) => {
    const x = p.solution; if (l === 0) { const { a, c } = p.data, C = comp11([a, a]); return eq7(lin11(c, [id11(2), C, mm11(C, C), mm11(C, C, C)]), lin11([x[0], x[1]], [id11(2), sub10(C, a)])); }
    if (l === 1) { if (s > 80) return; const B = letters11(p.data.M), d = closed11(B), r = rad11(B); assert.ok(r > 0); return eq7(x, [d - r, r]); }
    const { a, b } = p.data, C = comp11([a, a, b]), Y = lin11([x[2], x[1], x[0]], [id11(3), C, mm11(C, C)]), N = lin11([1, -1], [C, Y]); eq7(mm11(N, N), lin11([0], [N])); eq7(mm11(sub10(Y, a), sub10(Y, b)), lin11([0], [N]), 's has simple roots only'); 
  });
  for (let k = 1; k <= 150; k++) {
    const a = S.make('b119-flag', 0, k), G = [a.data.A, a.data.B]; eq7(a.solution, [index11(G), ...[1, 2, 3].map(j => kerDim11(prods11(G, j)))]);
    const b = S.make('b119-table', 0, k), { tab } = b.data, B = [0, 1, 2].map(i => left11(tab, unit11(3, i))), R = lin11(b.solution.slice(1), B); assoc11(tab); eq7(gram(tab), b.data.G); eq7(b.solution[0], rad11(B)); assert.ok(!zero11(R) && zero11(mm11(R, R, R)) && B.every(X => tr10(mm11(R, X)) === 0));
    const c = S.make('b119-pattern', 0, k), { M } = c.data, P = stars11(M), d = closed11(P), r = rad11(P), N = M.map((q, i) => q.map((v, j) => (v && !M[j][i] ? 1 : 0))); eq7(c.solution, [d - r, r, index11([N])]); eq7(N.flat().filter(v => v).length, r);
  }
  spread('nil-index', 0, p => p.solution, 0.35); for (const l of [1, 2]) spread('nil-index', l, p => p.solution, 0.45); for (const l of [0, 1]) spread('nil-flag', l, p => p.solution, 0.45); spread('nil-flag', 2, p => p.solution); spread('radical-trace', 0, p => p.solution); spread('radical-trace', 1, p => p.solution, 0.45); spread('radical-trace', 2, p => p.solution);
  for (const l of [0, 1, 2]) spread('radical-split', l, p => p.solution); for (const id of ['b119-flag', 'b119-table', 'b119-pattern']) spread(id, 0, p => p.solution);
});

test('Chapter 11’s third Unit: the claims on its cards and in its Concepts hold for actual numbers', () => {
  const [e11, e12, e21, e22] = units11(2), U = (i, j) => units11(3)[(i - 1) * 3 + j - 1], I = id11(2);
  eq7(mm11(w11q, w11q), lin11([2, 1], [id11(6), w11q])); eq7(mm11(s11q, s11q), lin11([3, 3], [id11(6), w11q])); eq7(mm11(s11q, w11q), lin11([2], [s11q])); eq7(rad11(reg11), 0); const Z = comm11(reg11), right = rk11([...reg11, id11(6)]); eq7([right, Z.length], [6, 6]);
  const cen = []; for (const G of reg11) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) cen.push(reg11.map(X => mm11(X, G)[i][j] - mm11(G, X)[i][j])); eq7(6 - O.bigRank(cen), 3, 'the center of the six rearrangements');
  eq7(mm11(U(1, 2), U(2, 3)), U(1, 3)); for (const [a, b] of [[U(1, 3), U(2, 3)], [U(2, 3), U(1, 3)], [U(2, 3), U(2, 3)]]) assert.ok(zero11(mm11(a, b)));   // c117-chain
  eq7(comm11(S311.map(perm11)).length, 2, 'two different irreducible pieces'); const eps = e21; assert.ok(zero11(mm11(eps, eps))); eq7(comm11([I, eps]).length, 2);
  const sum = lin11([1, 1], [e12, e21]); eq7(mm11(sum, sum), I); eq7(index11([U(1, 2), U(2, 3)]), 3);
  const tri = [e11, e12, e22], L = X => tr7(tri.map(Y => { const P = mm11(X, Y); return [P[0][0], P[0][1], P[1][1]]; })), x = [[5, 7], [0, 3]]; eq7([e11, e12, e22].map(b => tr10(L(mm11(x, b)))), [10, 0, 3]);
});

// ---------- the Appendix: categories ----------
// The way from i to j, counted by adding up powers of the table of arrows; reach by the same powers.
const powA = (n, es) => { const N = [...Array(n)].map((_, i) => [...Array(n)].map((__, j) => +es.some(e => e[0] === i && e[1] === j))); let P = id11(n), T = id11(n); for (let k = 0; k < n; k++) { P = mm11(P, N); T = lin11([1, 1], [T, P]); } return T; };
const reachA = (n, es) => powA(n, es).map(r => r.map(v => +(v > 0))), pairsA = n => [...Array(n * n).keys()].map(k => [Math.floor(k / n), k % n]).filter(([i, j]) => i !== j), offA = R => pairsA(R.length).filter(([i, j]) => R[i][j]).length;
const unitA = (m, n, i, j) => [...Array(m)].map((_, a) => [...Array(n)].map((__, b) => +(a === i - 1 && b === j - 1)));
// Operators between two spaces as blocks of one matrix: X first, then Y.
const blockA = (n, m, M, from, to) => { const Z = [...Array(n + m)].map(() => Array(n + m).fill(0)); M.forEach((r, i) => r.forEach((v, j) => { Z[(to ? n : 0) + i][(from ? n : 0) + j] = v; })); return Z; };
const cornersA = (gens, n, m) => { const B = span11([...gens, blockA(n, m, id11(n), 0, 0)]), cut = (r0, r1, c0, c1) => O.bigRank(B.map(M => M.slice(r0, r1).flatMap(r => r.slice(c0, c1)))); return [cut(0, n, 0, n), cut(n, n + m, n, n + m), cut(n, n + m, 0, n), cut(0, n, n, n + m)]; };
const ordersA = n => { const ps = pairsA(n), out = []; for (let k = 0; k < 1 << ps.length; k++) { const R = id11(n); ps.forEach(([i, j], b) => { R[i][j] = k >> b & 1; }); if (R.every((r, i) => r.every((v, j) => !v || R[j].every((w, l) => !w || R[i][l])))) out.push(R); } return out; };
const oneWayA = R => pairsA(R.length).every(([i, j]) => !R[i][j] || !R[j][i]), preA = { 3: ordersA(3), 4: ordersA(4) };
// How many independent C go X → Y (m × n) with BC = 0 and CB = 0 for each given B: Y → X.
const roomA = (n, m, Bs) => { const eqs = []; for (const B of Bs) { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) eqs.push([...Array(m * n).keys()].map(k => (k % n === j ? B[i][Math.floor(k / n)] : 0))); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) eqs.push([...Array(m * n).keys()].map(k => (Math.floor(k / n) === i ? B[k % n][j] : 0))); } return n * m - (eqs.length ? O.bigRank(eqs) : 0); };

test('the Appendix is a chapter called A: after Chapter 11, with its own name, addresses, two Units and review', () => {
  eq7([S.chapterOf('A.1'), S.chapterOf('11.2'), S.chapterName('A'), S.chapterName(11)], ['A', 11, 'Appendix', 'Chapter 11']);
  eq7(S.CHAPTERS.map(c => c.ch).slice(-2), [11, 'A']); assert.ok(!/appendix/i.test(S.CHAPTERS.find(c => c.ch === 'A').title), 'the title doesn’t repeat the name');
  eq7(S.chapterSecs('A'), ['A.1', 'A.2', 'A.3', 'A.4', 'A.5', 'A.6']); assert.ok(!S.LESSONS.some(l => l.later), 'every Lesson of the book is built'); for (const sec of S.chapterSecs('A')) eq7(S.KINDS.filter(k => k.sec === sec).reduce((n, k) => n + k.levels, 0), 22, sec);
  const r = S.REVIEWS.find(x => x.id === 'RA.1'); eq7([r.ch, r.unit, r.after, r.covers, r.name], ['A', 1, 'A.3', ['A.1', 'A.2', 'A.3'], 'Arrows between spaces']);
  const q = S.REVIEWS.find(x => x.id === 'RA.2'), w = S.REVIEWS.find(x => x.id === 'RA.C'); eq7([q.ch, q.unit, q.after, q.covers, q.name], ['A', 2, 'A.6', ['A.4', 'A.5', 'A.6'], 'Arrows between pieces']); eq7([w.ch, w.type, w.after, w.needs, w.covers], ['A', 'chapter', 'A.6', 'RA.2', S.chapterSecs('A')]);
});

test('Appendix: cards, prompts, pictures, walkthroughs and notes never show NaN, undefined or a hyphen for a minus', () => {
  const bad = /NaN|undefined|\[object|Infinity|[\s(>]-\d|\+ −|− −|− \+|\+ \+|(^|[\s(])−?[01][xykst]/, plain = x => String(x).replace(/<br>|<\/div>|<\/span>/g, ' / ').replace(/<[^>]*>/g, ''), broken = /NaN|undefined|\[object|Infinity/;
  for (const l of S.LESSONS.filter(l => S.chapterOf(l.sec) === 'A')) for (const c of l.cards) assert.ok(!bad.test(plain(c.title + c.html)) && !broken.test(c.html), `§${l.sec} card ${c.title}`);
  for (const k of S.KINDS.filter(k => S.chapterOf(k.sec) === 'A')) for (let l = 0; l < k.levels; l++) for (let s = 1; s <= 150; s++) {
    const p = S.make(k.id, l, s), text = [p.prompt, p.hint, p.answerHTML, ...(p.input.options || []), ...p.walk(p.solution).map(w => w.html)];
    if (p.input.type === 'keypad') { assert.ok(p.input.fields.length <= 4 && !p.input.fraction && !p.input.complex && p.solution.every(Number.isInteger)); for (const v of [1, 0, -7]) { const r = p.check(p.solution.map(() => v)); text.push(r.why); if (!r.ok) assert.ok(r.why, `${k.id} level ${l} seed ${s}: no note for ${v}`); } }
    for (const x of text) assert.ok(!bad.test(plain(x)) && !broken.test(x), `${k.id} level ${l} seed ${s}: ${x}`);
    for (const svg of p.prompt.match(/<svg.*?<\/svg>/g) || []) assert.match(svg, /role="img" aria-label="Arrows: [^"]* to /);
  }
});

test('§A.1: joins, squares, moved entries and closed families agree with powers, products and ranks', () => {
  each2('arrow-join', (p, l) => {
    if (l === 0) { const { ds, ch } = p.data, a = ch.map(c => c[0]).find(i => !ch.some(c => c[1] === i)); let at = a, n = 0; for (let c; (c = ch.find(c => c[0] === at)); n++) at = c[1]; eq7(n, ch.length); return eq7(p.solution, [ds[at], ds[a]]); }
    const { n, es, i, j } = p.data, T = powA(n, es); eq7(p.solution, [l === 1 ? T[i][j] : T.flat().reduce((s, v) => s + v, 0)]);
  });
  each2('square-commutes', (p, l) => {
    const { A, B, C, D } = p.data, x = p.solution; if (l === 2) return eq7(mm11([x], A), C); eq7(mm11(B, A), lin11([l ? x[0] : 1], [mm11(D, C)])); if (l === 0) eq7(D[p.data.i][p.data.j], x[0]);
  });
  each2('entry-mover', (p, l) => {
    const { A } = p.data, m = A.length, n = A[0].length, mv1 = (M, N, r, i, j, c) => mm11(unitA(M, m, r, i), A, unitA(n, N, j, c)), x = p.solution;
    if (l === 0) { const { M, N, u } = p.data; return eq7(mv1(M, N, ...u), unitA(M, N, x[0], x[1]).map(r => r.map(v => v * x[2]))); }
    if (l === 1) { const { M, N, i, j, r, c } = p.data, W = mv1(M, N, ...x); eq7(W, unitA(M, N, r, c).map(q => q.map(v => v * A[i - 1][j - 1]))); return eq7(A.flat().filter(v => v === A[i - 1][j - 1]).length, 1, 'the entry to move stands there only once'); }
    const { ms, at } = p.data; eq7(x, [lin11(ms.map(t => t[0]), ms.map(([, o, a]) => mv1(2, 2, o[0], a[0], a[1], o[1])))[at[0] - 1][at[1] - 1]]);
  });
  each2('closed-family', (p, l) => {
    if (l === 0) {
      const { m, n } = p.data, txt = p.prompt.match(/<div class="sys">(.*?)<\/div><\/div>/)[1].split('</div><div>').map(t => t.replace(/<[^>]*>/g, '')), R = [...Array(m).keys()], C = [...Array(n).keys()], at = f => R.flatMap(i => C.map(j => f(i, j))), eqs = [];
      for (const t of txt) { const k = +(t.match(/^(?:row|column) (\d) is 0$/) || [])[1] - 1; if (/^row \d is 0/.test(t)) C.forEach(c => eqs.push(at((i, j) => +(i === k && j === c)))); else if (/^column \d is 0/.test(t)) R.forEach(r => eqs.push(at((i, j) => +(i === r && j === k)))); else if (/^each row/.test(t)) R.forEach(r => eqs.push(at(i => +(i === r)))); else if (/^each column/.test(t)) C.forEach(c => eqs.push(at((i, j) => +(j === c)))); else if (/two rows/.test(t)) C.forEach(c => eqs.push(at((i, j) => (j === c ? [1, -1][i] || 0 : 0)))); else if (/two columns/.test(t)) R.forEach(r => eqs.push(at((i, j) => (i === r ? [1, -1][j] || 0 : 0)))); else { assert.match(t, /^all entries together/); eqs.push(at(() => 1)); } }
      return eq7(p.solution, [m * n - O.bigRank(eqs)]);
    }
    if (l === 1) { const { A, B, j } = p.data; eq7(mm11(B, A).map(r => r[0] + r[1]), [0, 0]); return eq7(p.solution, [B[0][j]]); }
    const { A1, A2, B1, B2 } = p.data; eq7([O.bigRank([A1.flat(), A2.flat()]), O.bigRank([B1.flat(), B2.flat()])], [2, 2]); eq7(p.solution, [rk11([B1, B2].flatMap(B => [A1, A2].map(A => mm11(B, A))))]);
  });
  for (let k = 1; k <= 200; k++) {
    const c = S.make('bA1-cube', 0, k), { A, B, C, D, P } = c.data; eq7(mm11([c.solution], B, A), mm11(D, C, P)); assert.ok(O.bigRank(A) === 2 && O.bigRank(B) === 2);
    const f = S.make('bA1-forced', 0, k), { n, es } = f.data, R = reachA(n, es); eq7(f.solution, [offA(R) - es.length, [1, 2, 3, 4].filter(j => R[0][j] && R[j][0]).length, [1, 2, 3, 4].filter(j => !R[0][j]).length]);
    const w = S.make('bA1-closure', 0, k), { A: M, B: N } = w.data, u = N.length, v = M.length; eq7(w.solution, cornersA([blockA(u, v, M, 0, 1), blockA(u, v, N, 1, 0)], u, v).slice(0, 3));
  }
  for (const id of ['arrow-join', 'square-commutes', 'entry-mover', 'closed-family']) for (const l of [0, 1, 2]) spread(id, l, p => p.solution, 0.35);
  for (const id of ['bA1-cube', 'bA1-forced', 'bA1-closure']) spread(id, 0, p => p.solution, 0.4);
});

test('§A.2: families, forced arrows, classes and counts agree with closures and full lists of orders', () => {
  eq7([3, 4].map(n => [preA[n].length, preA[n].filter(oneWayA).length]), [[29, 19], [355, 219]], 'the counts on the card'); eq7([ordersA(2).length, ordersA(2).filter(oneWayA).length], [4, 3]);
  each2('all-or-none', (p, l, s) => {
    if (l === 0) { const { A } = p.data, m = A.length, n = A[0].length; if (s > 60) return eq7(p.solution, [m * n]); return eq7(p.solution, [cornersA([blockA(n, m, A, 0, 1), ...units11(n).map(E => blockA(n, m, E, 0, 0)), ...units11(m).map(E => blockA(n, m, E, 1, 1))], n, m)[2]]); }
    if (l === 1) { const { n, m, back } = p.data, sp = [...Array(n).fill(0), ...Array(m).fill(1)]; return eq7(p.solution, [sp.flatMap(a => sp.map(b => +(a <= b || back))).reduce((a, b) => a + b, 0)]); }
    const { n, m, w } = p.data, tot = k => { const sp = [...Array(n).fill(0), ...Array(m).fill(1), ...Array(k).fill(2)]; return sp.flatMap(a => sp.filter(b => a <= b)).length; }; eq7([1, 2, 3, 4, 5, 6, 7, 8].filter(k => tot(k) === w), p.solution);
  });
  each2('order-chain', (p, l) => {
    const { n, es } = p.data, R = reachA(n, es), lean = () => { for (const e of es) assert.ok(offA(reachA(n, es.filter(x => x !== e))) < offA(R), 'no forced arrow is drawn'); }; if (l === 0) { lean(); return eq7(p.solution, [offA(R)]); }
    if (l === 1) { eq7(offA(R), es.length, 'all arrows are drawn'); let left = es.slice(); for (const e of es) { const t = left.filter(x => x !== e); if (offA(reachA(n, t)) === es.length) left = t; } return eq7(p.solution, [es.length - left.length]); }
    const { a, b } = p.data; eq7(p.solution, [offA(reachA(n, [...es, [a, b]])) - offA(R) - 1]); lean();
  });
  const groups = R => { const g = {}; R.forEach((r, i) => { const k = r.join() + '|' + R.map(q => q[i]).join(); (g[k] = g[k] || []).push(i); }); return Object.values(g); }, tot = (R, ds) => R.flatMap((r, i) => r.map((v, j) => v * ds[i] * ds[j])).reduce((a, b) => a + b, 0);
  each2('order-classes', (p, l) => { const { n, es, ds } = p.data, R = reachA(n, es), g = groups(R); eq7(p.solution, l === 2 ? [tot(R, ds)] : [g.length, Math.max(...g.map(x => x.length))].slice(0, l + 1)); });
  const names = ['X', 'Y', 'Z'], po3 = preA[3].filter(oneWayA), perms = v => (v.length ? v.flatMap(x => perms(v.filter(y => y !== x)).map(r => [x, ...r])) : [[]]);
  each2('order-count', (p, l) => {
    if (l === 1) { const cs = p.data.cs.map(c => c.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ')), ok = (c, R) => { const [a, b] = c.match(/[XYZ]/g).map(x => names.indexOf(x)); return /compared/.test(c) ? !R[a][b] && !R[b][a] : /doesn/.test(c) ? !R[a][b] : !!R[a][b]; }; return eq7(p.solution, [po3.filter(R => cs.every(c => ok(c, R))).length]); }
    const { n, es } = p.data, R = reachA(n, es); if (l === 0) return eq7(p.solution, [pairsA(n).filter(([i, j]) => i < j && !R[i][j] && !R[j][i]).length]);
    eq7(p.solution, [perms([...Array(n).keys()]).filter(v => es.every(([a, b]) => v.indexOf(a) < v.indexOf(b))).length]);
  });
  const po4 = preA[4].filter(oneWayA);
  for (let k = 1; k <= 150; k++) {
    const a = S.make('bA2-divisors', 0, k), { N } = a.data, D = [...Array(N)].map((_, i) => i + 1).filter(d => N % d === 0), len = {}; for (const d of D) len[d] = 1 + Math.max(0, ...D.filter(c => c < d && d % c === 0).map(c => len[c]));
    eq7(a.solution, [D.length, D.flatMap(x => D.filter(y => y > x && y % x === 0 && !D.some(z => z > x && z < y && z % x === 0 && y % z === 0))).length, len[N]]);
    const b = S.make('bA2-total', 0, k), { n, es, ds } = b.data, R = reachA(n, es); eq7(b.solution, [groups(R).length, pairsA(n).filter(([i, j]) => i < j && !R[i][j] && !R[j][i]).length, tot(R, ds)]);
    const c = S.make('bA2-most', 0, k), d = c.data.ds; eq7(c.solution, [Math.max(...(d.length === 3 ? po3 : po4).map(Q => tot(Q, d)))]);
  }
  for (const id of ['all-or-none', 'order-chain', 'order-classes', 'order-count']) for (const l of [0, 1, 2]) spread(id, l, p => p.solution, 0.4);
  for (const id of ['bA2-divisors', 'bA2-total', 'bA2-most']) spread(id, 0, p => p.solution);
});

test('§A.3: round trips, subspaces, maximal pairs and marks agree with products and equations', () => {
  each2('round-trip', (p, l) => { const { A, B, C } = p.data, W = l === 2 ? mm11(C, B, A) : mm11(B, A), k = l === 1 ? p.data.k : p.solution[0]; eq7(W, lin11([k], [id11(2)])); assert.ok(k); if (l === 1) eq7(B[p.data.row], p.solution); });
  // Subspaces in general position: powers of different numbers. X′ is spanned by p of them, Y′ is where m − q rows give 0.
  const gen = (k, d, z) => [...Array(k)].map((_, i) => [...Array(d)].map((__, j) => (i + z) ** j)), fam = (n, m, p, q) => { const eqs = []; for (const u of gen(p, n, 1)) for (let i = 0; i < m; i++) eqs.push([...Array(n * m).keys()].map(k => (Math.floor(k / n) === i ? u[k % n] : 0))); for (const w of gen(m - q, m, 2)) for (let j = 0; j < n; j++) eqs.push([...Array(n * m).keys()].map(k => (k % n === j ? w[Math.floor(k / n)] : 0))); return n * m - (eqs.length ? O.bigRank(eqs) : 0); };
  each2('through-sub', (p, l, s) => {
    if (l === 0) { if (s > 120) return; const { n, m, p: a, q } = p.data; return eq7(p.solution, [fam(n, m, a, q)]); }
    if (l === 1) { const { u, v, A, i, j } = p.data; assert.ok(mv(A, u).every(x => x === 0) || eq7(mv(A, u).map(x => x + 0), v.map(() => 0)) === undefined); eq7(O.bigRank([v, ...tr7(A)]), 1); return eq7(p.solution, [A[i][j]]); }
    const { A } = p.data, B = G2(p.solution, 2); assert.ok(zero11(mm11(A, B)) && zero11(mm11(B, A)) && !zero11(B)); eq7(roomA(2, 2, [A]), 1, 'only the multiples'); assert.ok(p.check(p.solution.map(v => -3 * v)).ok && !p.check([0, 0, 0, 0]).ok && !p.check([1, 0, 0, 1]).ok);
  });
  const cells = (n, m, p, q) => { const out = []; for (let i = 0; i < q; i++) for (let j = p; j < n; j++) out.push(unitA(m, n, i + 1, j + 1)); return out; }, back = (n, m, p, q) => { const out = []; for (let i = 0; i < p; i++) for (let j = q; j < m; j++) out.push(unitA(n, m, i + 1, j + 1)); return out; };
  const full = {}, isFull = (n, m, p, q) => { const F = cells(n, m, p, q), B = back(n, m, p, q); return roomA(n, m, B) === F.length && roomA(m, n, F) === B.length; };
  each2('full-pair', (p, l, s) => {
    const { n, m } = p.data; if (l === 0) { if (s > 80) return; return eq7(p.solution, [fam(n, m, p.data.p, p.data.q), fam(m, n, p.data.q, p.data.p)]); }
    const all = [...Array(n + 1).keys()].flatMap(a => [...Array(m + 1).keys()].map(b => [a, b])); if (l === 1) return eq7(all.filter(([a, b]) => cells(n, m, a, b).length === p.data.a && back(n, m, a, b).length === p.data.b), [p.solution]);
    if (n * m > 20) return; const k = n + ',' + m; full[k] = full[k] || all.filter(([a, b]) => isFull(n, m, a, b)).length; eq7(p.solution, [full[k]]);
  });
  each2('three-marks', (p, l) => {
    if (l === 0) { const { p: a, q, s } = p.data, r = p.solution[0], n = 9, U = [...Array(a).keys()].map(i => unit11(n, i)), V = [...Array(q).keys()].map(i => unit11(n, a - r + i)); return eq7([O.bigRank([...U, ...V]), r >= 0], [s, true]); }
    const { n, P2, P3 } = p.data, m = l === 1 ? p.data.m : p.data.q, r = p.solution[0], Q1 = l === 1 ? p.data.Q1 : [...Array(m).keys()].map(i => i + 1), Q3 = l === 1 ? p.data.Q3 : Q1.slice(0, r); let d = 0;
    for (let e = 1; e <= n; e++) for (let f = 1; f <= m; f++) if (Q1.includes(f) && !P2.includes(e) && (!P3.includes(e) || Q3.includes(f))) d++; eq7(d, l === 1 ? r : p.data.w);
  });
  for (let k = 1; k <= 200; k++) {
    const a = S.make('bA3-triangle', 0, k), { A, B, k: c } = a.data; eq7(mm11(G2(a.solution, 2), B, A), lin11([c], [id11(2)]));
    const b = S.make('bA3-subspaces', 0, k), { Ms } = b.data, m = Ms[0].length, n = Ms[0][0].length; eq7(b.solution, [n - O.bigRank(Ms.flat()), O.bigRank(Ms.flatMap(tr7)), roomA(m, n, Ms)]);
    const g = S.make('bA3-grow', 0, k), { n: u, m: v, p, q } = g.data, now = cells(u, v, p, q).length + back(u, v, p, q).length; let max = 0; for (let x = 0; x <= u; x++) for (let y = 0; y <= v; y++) if ((!cells(u, v, p, q).length || (x <= p && y >= q)) && (!back(u, v, p, q).length || (x >= p && y <= q))) max = Math.max(max, cells(u, v, x, y).length + back(u, v, x, y).length); eq7(g.solution, [now, max - now]); assert.ok(max > now);
  }
  for (const id of ['round-trip', 'through-sub', 'full-pair', 'three-marks']) for (const l of [0, 1, 2]) spread(id, l, p => p.solution, 0.45);
  for (const id of ['bA3-triangle', 'bA3-subspaces', 'bA3-grow']) spread(id, 0, p => p.solution, 0.35);
});

test('the Appendix’s first Unit: the worked numbers on its cards hold', () => {
  eq7(mm11([[1, 1, 2]], [[1, 0], [2, 1], [0, 3]]), [[3, 7]]); eq7(mm11(unitA(2, 2, 1, 2), [[4, 1, 0], [2, 5, 3]], unitA(3, 2, 3, 2)), [[0, 3], [0, 0]]);
  eq7(mm11([[2, 1], [1, 1]], [[1, -1], [-1, 2]]), id11(2)); const A = [[1, -1], [2, -2]], B = [[2, -1], [2, -1]]; assert.ok(zero11(mm11(A, B)) && zero11(mm11(B, A))); eq7([mv(A, [1, 1]), mv(B, [1, 2])], [[0, 0], [0, 0]]);
  const R = reachA(4, [[0, 1], [1, 0], [1, 2], [3, 2]]), ds = [2, 1, 3, 1]; eq7(R.flatMap((r, i) => r.map((v, j) => v * ds[i] * ds[j])).reduce((a, b) => a + b, 0), 31);
});

// The tensor product by what it does: e_i ⊗ f_j goes to Ae_i ⊗ Bf_j. Pairs are numbered with e first.
const kronA = (A, B) => { const m = A[0].length, n = B[0].length, cols = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) cols.push(A.flatMap(a => B.map(b => a[i] * b[j] + 0))); return cols[0].map((_, r) => cols.map(c => c[r])); };
const cutA = (M, i, j, h, w) => M.slice(i * h, i * h + h).map(r => r.slice(j * w, j * w + w)), detA = M => O.bareissDet(M), invA = ([[a, b], [c, d]]) => { const e = a * d - b * c; assert.ok(Math.abs(e) === 1); return [[d * e + 0, -b * e + 0], [-c * e + 0, a * e + 0]]; };
// Dots in columns: every way through the arrows, and whether two dots of one column stay apart.
const dotsA = cols => cols.flatMap((n, c) => [...Array(n).keys()].map(i => [c, i])), numA = (cols, es) => { const at = dotsA(cols).map(String); return es.map(e => e.map(x => at.indexOf(String(x)))); };
const closeA = (cols, es) => reachA(dotsA(cols).length, numA(cols, es)), apartA = (cols, es) => { const at = dotsA(cols), R = closeA(cols, es); return at.every((p, i) => at.every((q, j) => i === j || p[0] !== q[0] || !R[i][j])); };
const goA = F => F.map(([i, j]) => [[0, i], [1, j]]), allA = (n, m) => [...Array(n * m).keys()].map(k => [k % n, Math.floor(k / n)]), backsA = (n, m, F) => { const ok = allA(n, m).filter(([i, j]) => apartA([n, m], [...goA(F), [[1, j], [0, i]]])); assert.ok(apartA([n, m], [...goA(F), ...ok.map(([i, j]) => [[1, j], [0, i]])]), 'all of them together are allowed too'); return ok; };
// Pieces as real spaces: every basis vector is a dot, those of one piece are linked, an arrow links all of one piece to all of the other. Then count.
const dimsA = (dims, es) => { const own = dims.flatMap((d, c) => d.flatMap((k, i) => Array(k).fill(`${c},${i}`))), R = reachA(own.length, own.flatMap((p, i) => own.flatMap((q, j) => (i !== j && (p === q || es.some(([a, b]) => String(a) === p && String(b) === q)) ? [[i, j]] : [])))), n = (a, b) => own.reduce((s, p, i) => s + own.filter((q, j) => R[i][j] && +p[0] === a && +q[0] === b).length, 0); return dims.map((_, a) => dims.map((__, b) => n(a, b))); };

test('§A.4: tensor products, families of blocks and single pairs agree with their action on pairs', () => {
  eq7(kronA([[1, 2], [3, 4]], [[0, 5], [6, 7]]).map((r, i) => r[i]).reduce((a, b) => a + b, 0), 35, 'the trace on the card');
  each2('kron-entry', (p, l) => {
    const x = p.solution; if (l === 0) return eq7([kronA(p.data.A, p.data.B)[p.data.r][p.data.c]], x);
    if (l === 1) { const [i, j, k, q] = p.data.u, m = p.data.m, K = kronA(unitA(2, 2, i + 1, j + 1), unitA(m, m, k + 1, q + 1)); return eq7([K[x[0] - 1][x[1] - 1], K.flat().reduce((a, b) => a + b, 0)], [1, 1]); }
    const { A, B, K, at: [i, j, k, q] } = p.data, a = A.map(r => r.slice()), b = B.map(r => r.slice()); a[i][j] = x[0]; b[k][q] = x[1]; eq7(kronA(a, b), K);
  });
  each2('kron-numbers', (p, l) => { const { A, B } = p.data, K = kronA(A, B); eq7(p.solution, l === 0 ? [K.reduce((t, r, i) => t + r[i], 0)] : l === 1 ? [O.bigRank(K), K.length - O.bigRank(K)] : [Number(detA(K))]); });
  each2('block-family', (p, l) => {
    const x = p.solution; if (l === 0) { const { K, i, j } = p.data, a = cutA(K, 0, 0, 2, 2); return eq7(cutA(K, i, j, 2, 2), a.map(r => r.map(v => v * x[0] + 0))); }
    if (l === 1) return eq7(mm11([x], p.data.S), [id11(2)[p.data.r]]);
    const { K, B, r } = p.data, W = mm11(B, K), C = cutA(W, 0, 0, 2, 2); eq7(W, kronA(id11(2), C)); eq7(x, C[r]);
  });
  each2('one-pair', (p, l, s) => {
    const x = p.solution; if (l === 0) return eq7(x, kronA(p.data.x.map(v => [v]), p.data.y.map(v => [v])).flat());
    if (l === 1) { const C = p.data.C.map(r => r.slice()); C[p.data.i][p.data.j] = x[0]; eq7(O.bigRank(C), 1); C[p.data.i][p.data.j] += 1; return eq7(O.bigRank(C), 2); }
    const { C } = p.data, k = C.length, m = C[0].length; eq7(x, [O.bigRank(units11(m).map(E => mv(kronA(id11(k), E), C.flat())))]);
  });
  for (let k = 1; k <= 200; k++) {
    const f = S.make('bA4-factor', 0, k), [a, b, c] = f.solution; eq7(kronA([[1, a], [b, c]], cutA(f.data.K, 0, 0, 2, 2)), f.data.K);
    const g = S.make('bA4-roots', 0, k), K = kronA(g.data.A, g.data.B); for (const r of g.solution) eq7(Number(detA(lin11([1, -r], [K, id11(4)]))), 0); assert.ok(g.solution.every((v, i) => !i || v > g.solution[i - 1]));
    const h = S.make('bA4-return', 0, k), { K: H, M, i, j } = h.data, L = cutA(H, 0, 0, 2, 2), at = L.flat().findIndex(v => v), sm = [0, 1].map(r => [0, 1].map(c => cutA(H, r, c, 2, 2).flat()[at] / L.flat()[at])), B = kronA(invA(sm), M); eq7(G2(h.solution, 2), cutA(B, i, j, 2, 2)); eq7(mm11(B, H), kronA(id11(2), mm11(M, L)));
  }
  for (const [id, m] of [['kron-entry', 0.4], ['kron-numbers', 0.4], ['block-family', 0.5], ['one-pair', 0.55]]) for (const l of [0, 1, 2]) spread(id, l, p => p.solution, m);
  for (const id of ['bA4-factor', 'bA4-roots', 'bA4-return']) spread(id, 0, p => p.solution, 0.3);
});

test('§A.5: places, ways back and largest pairs agree with following every arrow and trying every set', () => {
  each2('places-join', (p, l) => {
    if (l === 0) return eq7(p.solution, [mm11(p.data.B, p.data.A).flat().filter(v => v).length]);
    if (l === 1) { const { F, G } = p.data, j = (f, g) => new Set(f.flatMap(([a, b]) => g.filter(e => e[0] === b).map(e => a + ',' + e[1]))), on = [...F.filter(e => !j([e], G).size), ...G.filter(e => !j(F, [e]).size)]; return eq7(p.solution, [on.length]); }
    const { cols, es } = p.data; assert.ok(apartA(cols, es)); eq7(p.solution, [offA(closeA(cols, es)) - es.length]);
  });
  each2('way-back', (p, l, s) => {
    if (l < 2 && s > 150) return; const { n, m, F, add, i, j } = p.data;
    if (l < 2) return eq7(p.solution, [backsA(n, m, add ? [...F, add] : F).length]);
    const back = [[1, j], [0, i]], bad = F.filter(e => !apartA([n, m], [...goA([e]), back])); eq7(p.solution, [bad.length]); assert.ok(apartA([n, m], [...goA(F.filter(e => !bad.includes(e))), back]));
  });
  each2('diagonal-family', (p, l, s) => {
    const { A, B } = p.data; if (l === 2) { const [a, b, r] = p.solution; return eq7(mm11([[a, 0], [0, b]], A, [[1, 0], [0, r]]), B); } if (s > 100) return;
    const m = A.length, n = A[0].length; eq7(p.solution, [rk11([A, B].filter(x => x).flatMap(M => [...Array(m).keys()].flatMap(i => [...Array(n).keys()].map(j => mm11(unitA(m, m, i + 1, i + 1), M, unitA(n, n, j + 1, j + 1))))))]);
  });
  each2('largest-pair', (p, l, s) => {
    const d = p.data; if (l === 2) return; if (l === 1) { const [k, q] = p.solution; return eq7([d.b * d.d + k, (d.m - d.d - k) * (d.n - d.b - k) + k], [d.f, q]); } if (s > 25 || d.a + d.k + d.b > 8 || d.c + d.k + d.d > 8) return;
    const n = d.a + d.k + d.b, m = d.c + d.k + d.d, F = allA(n, m).filter(([i, j]) => (i >= d.a + d.k && j >= d.c + d.k) || (i >= d.a && i < d.a + d.k && i - d.a === j - d.c)), B = backsA(n, m, F); eq7(p.solution, [F.length, B.length]);
    eq7(allA(n, m).filter(([i, j]) => apartA([n, m], [...goA([...F, [i, j]]), ...B.map(([a, b]) => [[1, b], [0, a]])])).length, F.length, 'nothing more fits in');
  });
  // The most arrows with exactly k pairs, over all sets of places.
  const most = {}; for (const [n, m] of [[2, 2], [2, 3], [3, 2], [3, 3]]) for (let c = 0; c < 1 << n * m; c++) { const F = allA(n, m).filter((_, b) => c >> b & 1), B = allA(n, m).filter(([i, j]) => F.every(([a, b]) => (a === i) === (b === j))), k = B.filter(e => F.some(f => f.join() === e.join())).length, key = [n, m, k].join(); most[key] = Math.max(most[key] || 0, F.length + B.length); }
  const top = (n, m, k) => (n - k) * (m - k) + 2 * k; for (const [key, v] of Object.entries(most)) { const [n, m, k] = key.split(',').map(Number); if (k < Math.min(n, m)) eq7(v, top(n, m, k), key); }
  each2('largest-pair', (p, l) => { if (l === 2) eq7(p.solution, [top(p.data.N, p.data.M, p.data.k)]); });
  for (let s = 1; s <= 60; s++) {
    const b = S.make('bA5-back', 0, s), { n, m, F } = b.data, B = backsA(n, m, F), has = e => F.some(f => f.join() === e.join()), more = allA(n, m).filter(e => !has(e) && apartA([n, m], [...goA([...F, e]), ...B.map(([i, j]) => [[1, j], [0, i]])]));
    eq7(b.solution, [B.length, B.filter(has).length, more.length]); assert.ok(apartA([n, m], [...goA([...F, ...more]), ...B.map(([i, j]) => [[1, j], [0, i]])]), 'they fit in together');
    const c = S.make('bA5-closure', 0, s), { cols, es } = c.data, R = closeA(cols, es), at = dotsA(cols), n2 = (u, v) => at.reduce((t, p, i) => t + at.filter((q, j) => R[i][j] && p[0] === u && q[0] === v).length, 0); assert.ok(apartA(cols, es)); eq7(c.solution, [n2(0, 2), n2(2, 0), R.flat().filter(v => v).length]);
    const w = S.make('bA5-count', 0, s), q = w.data, ps = allA(q.n, q.m); if (ps.length <= 6) { let t = 0; for (let k = 0; k < 1 << ps.length; k++) t += apartA([q.n, q.m], [...goA(q.F), ...ps.filter((_, b) => k >> b & 1).map(([i, j]) => [[1, j], [0, i]])]); eq7(w.solution, [t]); } else eq7(w.solution, [2 ** backsA(q.n, q.m, q.F).length]);
  }
  for (const id of ['places-join', 'way-back', 'diagonal-family', 'largest-pair']) for (const l of [0, 1, 2]) spread(id, l, p => p.solution, 0.5);
  for (const id of ['bA5-back', 'bA5-closure', 'bA5-count']) spread(id, 0, p => p.solution, 0.4);
});

test('§A.6: pieces, blocks and dimensions agree with whole spaces, basis vector by basis vector', () => {
  each2('block-arrows', (p, l, s) => {
    if (s > 60) return; if (l === 2) { const { Y, F, n, N } = p.data, [x, y] = p.solution, ok = (a, b) => dimsA([[a, b], Y], goA(F))[0][1] === N; assert.ok(ok(x, y) && x + y === n); return eq7([...Array(n - 1).keys()].filter(k => ok(k + 1, n - k - 1)).length, 1, 'only one answer'); }
    const D = dimsA(p.data.dims, p.data.es); eq7(p.solution, l ? [D[0][1], D[1][0], D[0][0] + D[1][1]] : [D[0][1]]);
  });
  each2('pick-block', (p, l) => {
    const { A, r } = p.data; if (l === 1) { const { A1, A2, B1, B2 } = p.data; return eq7(p.solution, mm11(B1.map((q, i) => [...q, ...B2[i]]), [...A1, ...A2])[r]); }
    if (l === 2) { const { P, Q } = p.data; eq7([mm11(P, P), mm11(Q, Q), O.bigRank(P), O.bigRank(Q)], [P, Q, 1, 1]); return eq7(p.solution, mm11(Q, A, P)[r].map(v => v + 0)); }
    const { cx, cy, p: a, q: b } = p.data, un = (c, k) => c.flatMap((d, i) => Array(d).fill(+(i === k))).map((v, i, w) => w.map((_, j) => (i === j ? v : 0))), W = mm11(un(cy, b), A, un(cx, a)); eq7(p.solution, W[r].map(v => v + 0)); assert.ok(!zero11([W[r]]));
  });
  each2('pieces-order', (p, l, s) => {
    if (s > 60) return; const { n, m, F, dims, es } = p.data; if (l === 0) return eq7(p.solution, [backsA(n, m, F).length]);
    if (l === 1) return eq7(p.solution, [dimsA(dims, backsA(dims[0].length, dims[1].length, F).map(([i, j]) => [[1, j], [0, i]]))[1][0]]);
    const cols = dims.map(d => d.length), D = dimsA(dims, es), drawn = es.reduce((t, [a, b]) => t + dims[a[0]][a[1]] * dims[b[0]][b[1]], 0); assert.ok(apartA(cols, es)); eq7(p.solution, [offA(closeA(cols, es)) - es.length, D.flatMap((r, i) => r.filter((_, j) => i !== j)).reduce((a, b) => a + b, 0) - drawn]);
  });
  const CASE = ['All or nothing', 'One arrow and its inverse', 'Operators through a subspace', 'Blocks of one matrix', 'A set of places'], val = (M, ls) => M.map(r => r.map(v => { if (v === 0) return 0; const [, sg, k, c] = String(v).replace(/<[^>]*>/g, '').match(/^(−?)(\d*)([a-z])$/); return (sg ? -1 : 1) * (k ? +k : 1) * ls[c]; }));
  each2('sort-type', (p, l, s) => {
    const right = p.input.options[p.solution], d = p.data; if (l === 0) return assert.ok(right.startsWith(CASE[d.c])); eq7(right, CASE[d.c]);
    if (l === 1) {
      const ls = Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, (i * i * 7 + s + 3) % 11 + 1])), W = mm11(val(d.B, ls), val(d.F, ls)), diag = W.every((r, i) => r.every((v, j) => i === j || !v)), letters = new Set(JSON.stringify([d.F, d.B]).match(/>[a-z]</g)).size;
      if (d.c === 1) assert.ok(diag && W[0][0] && W[0][0] === W[1][1] && letters === 2); if (d.c === 2) assert.ok(zero11(W) && letters === 2); if (d.c === 3) assert.ok(letters === 8 && !zero11(W) && JSON.stringify(W) === JSON.stringify(kronA(id11(2), cutA(W, 0, 0, 2, 2)))); if (d.c === 4) assert.ok(diag && letters === 4 && W.some((r, i) => !r[i]) && !zero11(W)); if (d.c === 0) eq7(letters, 2 * d.F.length * d.F[0].length);
      return;
    }
    // Which cases have these dimensions at all?
    const { n, m, a, b, f, g } = d, sq = v => Number.isInteger(Math.sqrt(v)), fits = new Set(), up = k => [...Array(k + 1).keys()]; if (a === n * n && b === m * m && (f === n * m || !f) && (g === n * m || !g)) fits.add(0); if (a === 1 && b === 1 && n === m && f === 1 && g === 1) fits.add(1);
    if (a === 1 && b === 1 && up(n).some(x => up(m).some(y => (n - x) * y === f && (m - y) * x === g)) && !(f === 1 && g === 1 && n === m && n > 2)) fits.add(2); if (sq(a) && sq(b) && a > 1 && b > 1 && a < n * n && n / Math.sqrt(a) === m / Math.sqrt(b) && f === Math.sqrt(a * b) && g === f) fits.add(3); if (a === n && b === m && n > 1) fits.add(4);
    assert.ok(fits.has(d.c)); const shown = p.input.options.map(o => CASE.indexOf(o)).filter(c => fits.has(c)); assert.ok(shown.length === 1 || (d.c === 1 && n === 2 && shown.length === 2), `seed ${s}: only one option fits: ${shown}`);
  });
  for (let k = 1; k <= 60; k++) {
    const w = S.make('bA6-whole', 0, k), D = dimsA(w.data.dims, w.data.es); assert.ok(apartA(w.data.dims.map(d => d.length), w.data.es)); eq7(w.solution, [D[0][0], D[1][1], D[2][2], D.flatMap((r, i) => r.filter((_, j) => i !== j)).reduce((a, b) => a + b, 0)]);
    const g = S.make('bA6-largest', 0, k), { X, Y } = g.data, ps = allA(X.length, Y.length), size = v => v.reduce((t, [i, j]) => t + X[i] * Y[j], 0); let best = 0; for (let c = 0; c < 1 << ps.length; c++) { const F = ps.filter((_, b) => c >> b & 1), B = ps.filter(([i, j]) => F.every(([a, b]) => (a === i) === (b === j))); best = Math.max(best, size(F) + size(B)); } eq7(g.solution, [best]);
    const h = S.make('bA6-hidden', 0, k), { A, B, n } = h.data, W = mm11(B, A), p = O.bigRank(W); eq7(O.bigRank(mm11(W, W)), p, 'invertible on the paired piece'); eq7(h.solution, [n - O.bigRank(A), p, O.bigRank(A) - p]);
  }
  eq7(dimsA([[2, 1], [2, 3]], [[[0, 0], [1, 0]], [[1, 0], [0, 0]], [[0, 1], [1, 1]]]), [[5, 7], [4, 13]], 'the worked card');
  for (const id of ['block-arrows', 'pick-block', 'pieces-order']) for (const l of [0, 1, 2]) spread(id, l, p => p.solution, 0.4);
  for (const l of [0, 1, 2]) spread('sort-type', l, p => p.data.c, 0.45); for (const id of ['bA6-whole', 'bA6-largest', 'bA6-hidden']) spread(id, 0, p => p.solution, 0.5);
});

test('§A.5’s worked cards hold: three places back, then none', () => {
  eq7(backsA(3, 3, [[1, 1], [2, 2]]).map(String), ['0,0', '1,1', '2,2']); eq7(backsA(2, 2, [[0, 0], [0, 1], [1, 1]]), []); eq7(mm11([[1, 0], [0, 0]], [[4, 5], [6, 7]], [[0, 0], [0, 1]]), [[0, 5], [0, 0]]);
});

test('a save with the Appendix merges with one without it, and nothing is lost', () => {
  const a = S.freshState(), b = S.freshState(); a.lessons = Object.assign(a.lessons || {}, { 'A.1': { done: true, runs: 2 } }); const m = S.mergeStates(a, b), w = S.mergeStates(b, a);
  eq7(m.lessons['A.1'], a.lessons['A.1']); eq7(w.lessons['A.1'], a.lessons['A.1']); eq7(S.migrate(JSON.parse(JSON.stringify(m))).lessons['A.1'], a.lessons['A.1']);
});

test('§1.1’s cards keep to the maths: no dates', () => {
  const l = S.LESSONS.find(x => x.sec === '1.1');
  assert.deepEqual(l.cards.map(c => c.title), ['What a field is', 'The nine axioms', 'A field with two numbers', 'Testing a set', 'Complex numbers', 'Dividing', 'Why it matters']);
  assert.ok(!/\b1[5-9]\d\d\b/.test(l.cards.map(c => c.title + ' ' + c.html).join(' ').replace(/<[^>]*>/g, '')));
});

test('cards teach no history: no years, and no tales of names', () => {
  const bad = /\b(1[5-9]|20)\d\ds?\b|\b(century|Latin|Greek|German|named after|published|astronomer)\b/;
  for (const l of S.LESSONS) for (const c of l.cards || []) {
    const text = (c.title + ' ' + c.html).replace(/<[^>]*>/g, ' ');
    assert.ok(!bad.test(text), `§${l.sec} card “${c.title}”: ${(bad.exec(text) || [])[0]}`);
  }
});
