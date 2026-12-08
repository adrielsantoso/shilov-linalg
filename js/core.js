/* Shilov game core: randomness, exact arithmetic, Mastery (stars per skill), Mistakes queue, run planning, saving.
   Plain script: in a page it fills window.Shilov; in Node, require() it and read globalThis.Shilov. */
(function (root) {
  'use strict';
  const S = root.Shilov = root.Shilov || {};

  // ---------- randomness (seeded, so a failed Puzzle can come back exactly) ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tools(seed) {
    const r = rng(seed);
    const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    return {
      r, int,
      nz: (lo, hi) => { let v; do v = int(lo, hi); while (v === 0); return v; },
      pick: a => a[Math.floor(r() * a.length)],
      shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      perm: n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    };
  }
  const newSeed = () => (Math.random() * 2147483647) >>> 0;

  // ---------- permutations and determinants ----------
  // A permutation p lists, column by column, the row of each factor: the term a_{p0,0} a_{p1,1} ...
  function inversionPairs(p) {
    const out = [];
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) out.push([i, j]);
    return out;
  }
  const inversions = p => inversionPairs(p).length;
  const sign = p => (inversions(p) % 2 ? -1 : 1);
  function permutations(n) {
    if (n === 0) return [[]];
    const out = [];
    for (const q of permutations(n - 1)) for (let k = 0; k <= q.length; k++) out.push([...q.slice(0, k), n - 1, ...q.slice(k)]);
    return out;
  }
  function terms(M) { // every term of det M: {p, sign, value}
    return permutations(M.length).map(p => {
      let v = 1; for (let c = 0; c < p.length; c++) v *= M[p[c]][c];
      return { p, sign: sign(p), value: v };
    });
  }
  const det = M => terms(M).reduce((s, t) => s + t.sign * t.value, 0);

  // ---------- exact fractions, for linear systems ----------
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
  function fr(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
  const F = {
    add: (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d),
    sub: (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d),
    mul: (a, b) => fr(a.n * b.n, a.d * b.d),
    div: (a, b) => fr(a.n * b.d, a.d * b.n),
    zero: a => a.n === 0
  };
  // A Final answer as the keypad types it, checked against the expected value.
  function sameAnswer(typed, expected) {
    const t = typed.replace(/−/g, '-');
    if (!/^-?\d+(\/-?\d+)?$/.test(t)) return false; // a whole number, or one over another
    const [n, d = 1] = t.split('/').map(Number);
    if (d === 0) return false;
    const got = fr(n, d);
    const want = typeof expected === 'number' ? fr(expected) : expected;
    return got.n === want.n && got.d === want.d;
  }
  function rank(M) {
    const R = M.map(row => row.map(v => fr(v)));
    const rows = R.length, cols = rows ? R[0].length : 0;
    let r = 0;
    for (let c = 0; c < cols && r < rows; c++) {
      let piv = r; while (piv < rows && F.zero(R[piv][c])) piv++;
      if (piv === rows) continue;
      [R[r], R[piv]] = [R[piv], R[r]];
      for (let i = 0; i < rows; i++) if (i !== r && !F.zero(R[i][c])) {
        const f = F.div(R[i][c], R[r][c]);
        R[i] = R[i].map((v, k) => F.sub(v, F.mul(f, R[r][k])));
      }
      r++;
    }
    return r;
  }
  // Shilov §1.2: incompatible, determinate or indeterminate.
  function classify(A, b) {
    const rA = rank(A), rAb = rank(A.map((row, i) => [...row, b[i]]));
    if (rAb > rA) return 'incompatible';
    return rA === A[0].length ? 'determinate' : 'indeterminate';
  }
  const satisfies = (A, b, x) => A.every((row, i) => row.reduce((s, a, j) => s + a * x[j], 0) === b[i]);

  /* One Move on the rows of a matrix: {type:'swap', i, j} or {type:'add', from, to, k} (row to += k · row from).
     Returns the new matrix and the factor the determinant picks up: −1 for a swap, 1 for an add. */
  function rowMove(M, mv) {
    const N = M.map(r => r.slice());
    if (mv.type === 'swap') { [N[mv.i], N[mv.j]] = [N[mv.j], N[mv.i]]; return { M: N, f: -1 }; }
    N[mv.to] = N[mv.to].map((v, c) => v + mv.k * M[mv.from][c]);
    return { M: N, f: 1 };
  }

  // ---------- days ----------
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function addDays(key, n) { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); }
  function daysBetween(a, b) { const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number); return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5); }

  // ---------- the saved state ----------
  const COMEBACK = [1, 3, 7]; // days until a failed Puzzle returns, by how many clean returns it has had
  const NEED = 2;             // clean solves in a row at a Generated puzzle's level to earn its star
  const REVIEW_AFTER = 7;     // days before a mastered skill from an earlier section comes back in a Lesson
  function freshState(now = Date.now()) {
    return {
      v: 3, created: now, savedAt: now, lastDay: dayKey(),
      skills: {}, lessons: {}, solved: {}, seen: {}, mistakes: [], cleared: {}, days: {}
    };
  }
  function wakeUp(state, today = dayKey()) {
    migrate(state);
    state.lastDay = today;
    return state;
  }

  /* ---------- Mastery ----------
     Every kind of Puzzle is a skill with one star per level: a Generated puzzle has up to three, and a
     Concept, Proof or Boss puzzle has one. A star is earned by solving its level cleanly (first try, no Hint)
     NEED times in a row for a Generated puzzle, or once for the others. A miss resets that count but
     never takes a star away: forgotten ideas come back through the Mistakes queue instead. */
  const maxStars = kind => kind.levels;
  const skill = (state, kind) => state.skills[kind.id] || { stars: 0, run: 0 };
  const stars = (state, kind) => skill(state, kind).stars;
  const mastered = (state, kind) => stars(state, kind) >= maxStars(kind);
  // The level a fresh Puzzle of this kind is played at: the one the next star is for, or, once mastered, mostly the top one.
  function chooseLevel(state, kind, r = Math.random) {
    const top = kind.levels - 1;
    if (!mastered(state, kind)) return stars(state, kind);
    return r() < 0.6 ? top : Math.floor(r() * kind.levels);
  }
  // Stars earned and possible over some kinds, such as one section's.
  function mastery(state, kinds) {
    let got = 0, of = 0;
    for (const k of kinds) { got += Math.min(stars(state, k), maxStars(k)); of += maxStars(k); }
    return { got, of, pct: of ? Math.round(100 * got / of) : 0 };
  }
  /* Version 1 and 2 saves held a chess-style Rating. Carry it over as stars: a level counts as earned when it was
     played and the player's rating had passed that level's own rating; any solved Concept, Proof or Boss counts. */
  // Units regrouped: a finished old Unit review counts for the new one that took over its place on the path.
  // Old entries stay, so a save from before still merges cleanly. R1 covered §1.1–§1.3, now R6 (§1.1–§1.2);
  // R2 covered §1.4–§1.5, now R7 (§1.3–§1.5); R3 covered §1.6–§1.7, now R8 (§1.6–§1.8); R5 covered §1.8–§1.9,
  // now R9 (§1.9 alone).
  const REGROUPED = { R1: 'R6', R2: 'R7', R3: 'R8', R5: 'R9' };
  function regroup(s) {
    const ls = s.lessons;
    if (!ls) return s;
    for (const from in REGROUPED) if (ls[from] && ls[from].done && !(ls[REGROUPED[from]] && ls[REGROUPED[from]].done))
      ls[REGROUPED[from]] = { done: true, runs: (ls[REGROUPED[from]] || {}).runs || 0 };
    return s;
  }
  function migrate(s, kinds = S.KINDS || []) {
    if (s.v === 3) return regroup(s);
    const r = s.player ? s.player.r : 0; // the player's and the Puzzles' ratings were on the same scale in each version
    s.skills = {};
    for (const k of kinds) {
      if (!s.solved || !s.solved[k.id]) continue;
      let n = 0;
      if (k.type === 'gen') while (n < k.levels && s.items && s.items[k.id + ':' + n] && r >= s.items[k.id + ':' + n].r) n++;
      else n = 1;
      if (n) s.skills[k.id] = { stars: n, run: 0 };
    }
    delete s.player; delete s.items; delete s.history;
    s.v = 3;
    return regroup(s);
  }
  const dueMistakes = (state, today = dayKey()) => state.mistakes.filter(m => m.due <= today);

  /* Record one finished Puzzle.
     score: 1 solved first try without a Hint, 0.5 solved on the retry, 0 failed or Hint used.
     failed: true when both tries were wrong. mistakeId: set when the Puzzle came from the Mistakes queue.
     Returns how the skill moved: {star: a new star was earned, stars, max, run, need, reset}. */
  function record(state, kind, a) {
    const today = dayKey(a.now ? new Date(a.now) : new Date());
    const sk = Object.assign({}, skill(state, kind)), max = maxStars(kind), need = kind.type === 'gen' ? NEED : 1;
    let star = false, reset = false;
    if (sk.stars < max && a.level === sk.stars) {
      if (a.score === 1) { sk.run++; if (sk.run >= need) { sk.stars++; sk.run = 0; star = true; } }
      else if (a.score === 0 && sk.run) { sk.run = 0; reset = true; }
    } else if (sk.stars < max && a.level < sk.stars && a.score === 0 && sk.run) { sk.run = 0; reset = true; }
    state.skills[kind.id] = sk;
    state.seen[kind.id] = a.now || Date.now();
    if (!a.failed) state.solved[kind.id] = (state.solved[kind.id] || 0) + 1;

    if (a.mistakeId) {
      const m = state.mistakes.find(x => x.id === a.mistakeId);
      if (m) {
        if (a.score === 1) { m.step++; if (m.step >= COMEBACK.length) { state.mistakes = state.mistakes.filter(x => x !== m); (state.cleared || (state.cleared = {}))[m.id] = 1; } else m.due = addDays(today, COMEBACK[m.step]); }
        else { m.step = 0; m.due = addDays(today, COMEBACK[0]); }
      }
    } else if (a.failed && !state.mistakes.some(x => x.kindId === kind.id && x.seed === a.seed)) {
      if (state.cleared) delete state.cleared[kind.id + '-' + a.seed];
      state.mistakes.push({ id: kind.id + '-' + a.seed, kindId: kind.id, level: a.level, seed: a.seed, step: 0, due: addDays(today, COMEBACK[0]) });
    }
    const d = state.days[today] || (state.days[today] = { ms: 0, attempts: 0, solved: 0 });
    d.attempts++; if (!a.failed) d.solved++;
    return { star, reset, stars: sk.stars, max, run: sk.run, need };
  }

  /* ---------- planning a run ----------
     A Lesson run: due mistakes first (up to 2), then Generated (G), Concept (C) and Proof (P) slots, ending on a Boss (B).
     A Review run (a Unit or Chapter review on the path): up to 3 due mistakes, then slots spread over the sections it covers.
     Slots are filled one at a time, so each pick sees the newest stars. */
  const LESSON_SLOTS = ['G', 'G', 'C', 'G', 'G', 'P', 'G', 'G', 'B'];
  const PRACTICE_SLOTS = ['G', 'G', 'C', 'G', 'G', 'P', 'G', 'G', 'C', 'G'];
  const REVIEW_SLOTS = ['G', 'G', 'C', 'G', 'G', 'P', 'G', 'G', 'G', 'B'];
  function planRun(state, mode, sec, today = dayKey()) {
    const slots = [];
    if (mode === 'mistakes') {
      for (const m of dueMistakes(state, today).slice(0, 10)) slots.push({ mistake: m.id });
      return { mode, sec, slots };
    }
    for (const m of dueMistakes(state, today).slice(0, mode === 'review' ? 3 : 2)) slots.push({ mistake: m.id });
    if (mode === 'review') { for (const t of REVIEW_SLOTS) slots.push({ type: t, review: true }); return { mode, sec, slots }; }
    for (const t of (mode === 'lesson' ? LESSON_SLOTS : PRACTICE_SLOTS)) slots.push({ type: t });
    return { mode, sec, slots };
  }
  // §a comes before §b in the book: compared part by part as numbers, so 1.9 < 1.10 < 2.1.
  function secBefore(a, b) {
    const p = String(a).split('.').map(Number), q = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(p.length, q.length); i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) < (q[i] || 0);
    return false;
  }
  // kinds: every kind object; open: sections the player has reached; last: the kind ids already used in this run.
  function fillSlot(state, slot, kinds, sec, open, last, seed, now = Date.now()) {
    const t = tools(seed);
    if (slot.mistake) {
      const m = state.mistakes.find(x => x.id === slot.mistake);
      if (m) return { kindId: m.kindId, level: m.level, seed: m.seed, mistakeId: m.id };
      slot = { type: 'G' };
    }
    /* A Review slot: open is the sections the Review covers. Use the one this run has drawn from least so far
       (ties: the least mastered), and fill the slot as if it were that section's Lesson. */
    if (slot.review) {
      const want = { G: 'gen', C: 'concept', P: 'proof', B: 'boss' }[slot.type];
      const secOf = id => (kinds.find(k => k.id === id) || {}).sec;
      const used = s => last.filter(id => secOf(id) === s).length;
      const pct = s => mastery(state, kinds.filter(k => k.sec === s)).pct;
      const secs = t.shuffle(open.filter(s => kinds.some(k => k.sec === s && k.type === want)))
        .sort((p, q) => used(p) - used(q) || pct(p) - pct(q));
      if (secs.length) return fillSlot(state, { type: slot.type }, kinds, secs[0], [secs[0]], last, seed, now);
      slot = { type: 'G' };
    }
    // Earlier means before this section in the book (§1.2 before §1.10), so a Lesson played again never reaches ahead.
    const inSec = k => k.sec === sec, earlier = k => !!sec && open.includes(k.sec) && secBefore(k.sec, sec);
    const fresh = k => !last.includes(k.id);
    const pickLeastPlayed = list => list.slice().sort((a, b) => (state.solved[a.id] || 0) - (state.solved[b.id] || 0) || (state.seen[a.id] || 0) - (state.seen[b.id] || 0))[0];
    if (slot.type === 'B') {
      const bosses = kinds.filter(k => k.type === 'boss' && inSec(k));
      const unsolved = bosses.filter(k => !mastered(state, k));
      const k = unsolved[0] || (bosses.length ? t.pick(bosses) : null);
      if (k) return { kindId: k.id, level: 0, seed: t.int(1, 2147483646) };
      slot = { type: 'G' };
    }
    if (slot.type === 'C' || slot.type === 'P') {
      const want = slot.type === 'C' ? 'concept' : 'proof';
      const pool = kinds.filter(k => k.type === want && fresh(k) && (sec ? inSec(k) || earlier(k) : open.includes(k.sec)));
      const here = pool.filter(k => sec ? inSec(k) : true);
      const unsolvedHere = here.filter(k => !mastered(state, k));
      const k = unsolvedHere.length ? pickLeastPlayed(unsolvedHere) : pickLeastPlayed(pool);
      if (k) return { kindId: k.id, level: 0, seed: t.int(1, 2147483646) };
    }
    const gens = kinds.filter(k => k.type === 'gen' && (sec ? inSec(k) || earlier(k) : open.includes(k.sec)));
    let here = gens.filter(k => (sec ? inSec(k) : true) && fresh(k));
    const growing = here.filter(k => !mastered(state, k));
    if (growing.length && t.r() < 0.8) here = growing; // mostly the skills still earning stars
    /* A review slot goes back to an earlier section: at most one Puzzle per earlier section in a run, chosen from
       the skills still earning stars and the mastered ones not seen for REVIEW_AFTER days, least recently seen first. */
    const reviewed = new Set(last.map(id => kinds.find(k => k.id === id)).filter(k => k && sec && earlier(k)).map(k => k.sec));
    const due = k => !mastered(state, k) || now - (state.seen[k.id] || 0) > REVIEW_AFTER * 864e5;
    const before = sec ? t.shuffle(gens.filter(k => earlier(k) && fresh(k) && !reviewed.has(k.sec) && due(k))) // shuffled so ties fall at random
      .sort((a, b) => mastered(state, a) - mastered(state, b) || (state.seen[a.id] || 0) - (state.seen[b.id] || 0)) : [];
    const own = gens.filter(k => (sec ? inSec(k) : true));
    // Out of fresh kinds in this section: a due review if there is one, else this section's kinds again with new numbers.
    let list = (before.length && t.r() < 0.3) ? before.slice(0, 3) : here.length ? here : before.length ? before.slice(0, 3) : own.length ? own : gens;
    const k = t.pick(list.filter(x => x.id !== last[last.length - 1]).length ? list.filter(x => x.id !== last[last.length - 1]) : list);
    return { kindId: k.id, level: chooseLevel(state, k), seed: t.int(1, 2147483646) };
  }

  // ---------- saving ----------
  /* Combine two saves of the same player, such as this device's and the account's, so that nothing earned on
     either is lost: more stars win, a Lesson done anywhere is done, counts take the larger value, Mistakes are
     joined unless one side has already cleared them. Neither input is changed. Merging is the same in either order. */
  function mergeStates(x, y) {
    const a = migrate(JSON.parse(JSON.stringify(x))), b = migrate(JSON.parse(JSON.stringify(y)));
    const max = (p, q) => Math.max(p || 0, q || 0);
    const out = Object.assign({}, a);
    const better = (p, q) => !p ? q : !q ? p : (q.stars > p.stars || (q.stars === p.stars && q.run > p.run)) ? q : p;
    out.skills = Object.assign({}, a.skills);
    for (const id in b.skills) out.skills[id] = better(out.skills[id], b.skills[id]);
    out.lessons = Object.assign({}, a.lessons);
    for (const sec in b.lessons) { const p = out.lessons[sec], q = b.lessons[sec]; out.lessons[sec] = p ? { done: !!(p.done || q.done), runs: max(p.runs, q.runs) } : q; }
    for (const key of ['solved', 'seen']) { out[key] = Object.assign({}, a[key]); for (const id in b[key]) out[key][id] = max(out[key][id], b[key][id]); }
    out.days = Object.assign({}, a.days);
    for (const d in b.days) { const p = out.days[d], q = b.days[d]; out.days[d] = p ? { ms: max(p.ms, q.ms), attempts: max(p.attempts, q.attempts), solved: max(p.solved, q.solved) } : q; }
    out.cleared = Object.assign({}, a.cleared, b.cleared);
    const ms = new Map();
    for (const m of [...a.mistakes, ...b.mistakes]) { const p = ms.get(m.id); if (!p || m.step > p.step || (m.step === p.step && m.due > p.due)) ms.set(m.id, m); }
    out.mistakes = [...ms.values()].filter(m => !out.cleared[m.id]).sort((p, q) => (p.id < q.id ? -1 : p.id > q.id ? 1 : 0));
    out.created = Math.min(a.created || Infinity, b.created || Infinity);
    if (out.created === Infinity) out.created = Date.now();
    out.savedAt = max(a.savedAt, b.savedAt);
    out.lastBackup = max(a.lastBackup, b.lastBackup) || undefined;
    out.lastDay = (a.lastDay || '') > (b.lastDay || '') ? a.lastDay : b.lastDay;
    return out;
  }
  // The same progress, ignoring when it was saved: used to skip writes that would change nothing.
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
    : JSON.stringify(v === undefined ? null : v);
  const sameProgress = (x, y) => canon(Object.assign({}, x, { savedAt: 0, lastDay: 0 })) === canon(Object.assign({}, y, { savedAt: 0, lastDay: 0 }));
  function newer(a, b) { if (!a) return b; if (!b) return a; return (b.savedAt || 0) > (a.savedAt || 0) ? b : a; }
  // The save format this version writes. A save from a later version can't be read here, and must never be
  // treated as missing: an older tab would otherwise write over it.
  const SAVE_V = 3;
  const newerSave = s => !!s && typeof s === 'object' && typeof s.v === 'number' && s.v > SAVE_V;
  function validState(s) { return !!(s && Array.isArray(s.mistakes) && s.days && (s.v === 3 ? !!s.skills : (s.v === 1 || s.v === 2) && s.player && typeof s.player.r === 'number')); }

  Object.assign(S, {
    rng, tools, newSeed, inversionPairs, inversions, sign, permutations, terms, det,
    fr, F, sameAnswer, rank, classify, satisfies, gcd, rowMove,
    dayKey, addDays, daysBetween, NEED,
    SAVE_V, newerSave, freshState, wakeUp, migrate, stars, mastered, mastery, chooseLevel, dueMistakes, record, COMEBACK,
    REGROUPED, planRun, fillSlot, newer, validState, mergeStates, sameProgress
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
