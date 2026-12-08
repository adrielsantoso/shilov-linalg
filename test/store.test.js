// Progress kept in this browser: every way it is replaced keeps a safety copy first, and progress is never
// erased unless that copy is safe. Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/core.js');
require('../js/content.js');
require('../js/store.js');
const S = globalThis.Shilov;
const stars = st => Object.values(st.skills).reduce((n, x) => n + x.stars, 0);
const KEY = 'game', OLD = 'old-game';

function play(st, ids, now = Date.UTC(2026, 11, 7, 12)) {
  for (const id of ids) for (let i = 0; i < 2; i++) S.record(st, S.byId[id], { level: S.stars(st, S.byId[id]), seed: i + 1, score: 1, now });
  return st;
}
/* A stand-in for localStorage. fail(key) makes writes to that key throw, as a full or private browser does;
   lose(key) makes them seem to work but keep nothing, as a few browsers do when full. A key ending in * stands
   for every key that starts with the rest. */
function memory(init = {}) {
  const m = new Map(Object.entries(init)), bad = new Set(), lost = new Set();
  const hit = (set, k) => [...set].some(p => (p.endsWith('*') ? k.startsWith(p.slice(0, -1)) : k === p));
  return {
    m, fail: k => bad.add(k), lose: k => lost.add(k),
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem(k, v) { if (hit(bad, k)) throw new Error('QuotaExceededError'); if (!hit(lost, k)) m.set(k, String(v)); },
    removeItem: k => { m.delete(k); }
  };
}
function store(storage, st) {
  if (st) storage.setItem(KEY, JSON.stringify(st));
  const saves = { n: 0 };
  const s = S.deviceStore({ storage, key: KEY, oldKey: OLD, onSave: () => saves.n++ });
  s.load(); s.saves = saves;
  return s;
}

test('progress saved in the browser loads back, and each save tells the account', () => {
  const mem = memory(), s = store(mem, play(S.freshState(), ['det2']));
  assert.equal(stars(s.state), 1);
  play(s.state, ['det3']); s.save();
  assert.equal(s.saves.n, 1);
  assert.equal(stars(store(mem).state), 2, 'a fresh load sees the save');
});

test('a safety copy goes back only to the account it came from; one from before any sign-in, to anyone', () => {
  const mem = memory(), s = store(mem, play(S.freshState(), ['det2', 'det3']));
  assert.ok(s.claim('alice'));
  assert.ok(s.claim('bob'), 'bob signs in on alice’s browser');
  assert.equal(stars(s.state), 0, 'bob starts fresh');
  assert.equal(s.safety(), null, 'alice’s copy is not offered to bob');
  assert.equal(s.addSafety().ok, false, 'nor can bob add it');
  assert.ok(s.claim('alice'), 'alice comes back');
  assert.equal(stars(s.safety().state), 2, 'and her copy is offered to her');

  const anon = store(memory(), play(S.freshState(), ['det2']));
  assert.ok(anon.startOver().ok);
  assert.ok(anon.claim('carol'));
  assert.equal(stars(anon.safety().state), 1, 'progress from before any sign-in is offered to whoever signs in');
  assert.ok(anon.addSafety().ok);
  assert.equal(stars(anon.state), 1);
});

test('Start over erases progress only once the safety copy is safe', () => {
  for (const how of ['fail', 'lose']) {
    const mem = memory(), s = store(mem, play(S.freshState(), ['det2']));
    mem[how](KEY + '-safety');
    assert.deepEqual(s.startOver(), { ok: false }, how);
    assert.equal(stars(s.state), 1, 'nothing is erased');
    assert.equal(stars(store(mem).state), 1, 'not even in storage');
  }
  const s = store(memory(), play(S.freshState(), ['det2']));
  s.state.lastBackup = 123;
  assert.deepEqual(s.startOver(), { ok: true });
  assert.equal(stars(s.state), 0);
  assert.equal(s.state.lastBackup, 123, 'the backup reminder survives');
  assert.equal(stars(s.safety().state), 1);
});

test('another account signing in is refused when the last one’s progress can’t be set aside', () => {
  const mem = memory(), s = store(mem, play(S.freshState(), ['det2']));
  assert.ok(s.claim('alice'));
  mem.fail(KEY + '-safety');
  assert.equal(s.claim('bob'), false);
  assert.equal(stars(s.state), 1, 'alice’s progress stays');
  assert.equal(s.owner(), 'alice', 'and so does the account it belongs to');
  assert.ok(s.claim('alice'), 'the same account signing in again needs no copy');
});

test('signing out goes ahead even when the safety copy fails, since the account has the progress', () => {
  const mem = memory(), s = store(mem, play(S.freshState(), ['det2']));
  s.claim('alice'); mem.fail(KEY + '-safety');
  assert.deepEqual(s.signOut(), { ok: true, kept: false });
  assert.equal(stars(s.state), 0);
  assert.equal(s.owner(), null);
});

test('progress from the account and from a backup file is merged in, with the old progress kept first', () => {
  const s = store(memory(), play(S.freshState(), ['det2']));
  s.adopt(S.mergeStates(s.state, play(S.freshState(), ['det3'])));
  assert.equal(stars(s.state), 2);
  assert.equal(stars(s.safety().state), 1);
  assert.deepEqual(s.addFile(play(S.freshState(), ['cofactor'])), { ok: true, added: true });
  assert.equal(stars(s.state), 3);
  assert.equal(stars(s.safety().state), 2);
  const n = s.saves.n;
  assert.deepEqual(s.addFile(play(S.freshState(), ['det2'])), { ok: true, added: false }, 'a file with nothing new');
  assert.equal(s.saves.n, n, 'changes nothing');
});

test('saves under the old name move to the new one once, without replacing newer saves', () => {
  const st = JSON.stringify(play(S.freshState(), ['det2']));
  const mem = memory({ [OLD]: st, [OLD + '-owner']: 'alice', [KEY + '-owner']: 'bob' });
  const s = store(mem);
  assert.equal(stars(s.state), 1);
  assert.equal(s.owner(), 'bob', 'the newer owner stays');
  assert.equal(mem.getItem(OLD), null); assert.equal(mem.getItem(OLD + '-owner'), null);
});

test('a browser that can’t store anything still plays', () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };
  const s = S.deviceStore({ storage: broken, key: KEY });
  s.load();
  assert.equal(stars(s.state), 0);
  play(s.state, ['det2']); s.save();
  assert.equal(stars(s.state), 1);
});

// ---------- saves this version can't read ----------
const fs = require('node:fs'), path = require('node:path');

test('a damaged save is kept under its own key before anything writes over it', () => {
  for (const raw of ['{"v":3,"skills":{"det2"', '{"nonsense":true}']) {
    const mem = memory({ [KEY]: raw }), s = store(mem);
    assert.equal(s.problem, null);
    assert.equal(stars(s.state), 0, 'the game starts fresh');
    assert.deepEqual(s.recovered().map(x => x.raw), [raw], 'the damaged save is kept, exactly as it was');
    play(s.state, ['det2']); s.save();
    assert.equal(stars(store(mem).state), 1, 'new progress saves over the old key');
    assert.deepEqual(store(mem).recovered().map(x => x.raw), [raw], 'and the damaged save is still kept');
  }
});

test('the last three damaged saves are kept, and older ones go only once a newer one is safe', () => {
  const mem = memory();
  for (const n of [1, 2, 3, 4]) { mem.setItem(KEY, 'broken ' + n); store(mem); }
  assert.deepEqual(store(mem).recovered().map(x => x.raw), ['broken 2', 'broken 3', 'broken 4']);
  store(mem); store(mem);
  assert.deepEqual(store(mem).recovered().map(x => x.raw), ['broken 2', 'broken 3', 'broken 4'], 'visiting again doesn’t copy the same save twice');
  assert.equal([...mem.m.keys()].filter(k => k.startsWith(KEY + '-unreadable-')).length, 3, 'the oldest copy is removed');
  mem.setItem(KEY, 'broken 5'); mem.fail(KEY + '-unreadable-*');
  const s = store(mem);
  assert.equal(s.problem, 'unsafe', 'the fifth couldn’t be copied');
  assert.deepEqual(s.recovered().map(x => x.raw), ['broken 2', 'broken 3', 'broken 4'], 'so nothing older was removed');
  play(s.state, ['det2']); s.save();
  assert.equal(mem.getItem(KEY), 'broken 5', 'and the browser isn’t written to: the damaged save stays');
});

const newer = () => JSON.stringify(Object.assign(play(S.freshState(), ['det2', 'det3']), { v: S.SAVE_V + 1, future: { kept: true } }));

test('a save from a newer version stays exactly where it is, and this version stops saving to the browser', () => {
  const raw = newer(), mem = memory({ [KEY]: raw }), s = store(mem);
  assert.equal(s.problem, 'newer');
  assert.deepEqual(s.recovered(), [], 'it isn’t treated as damaged');
  assert.equal(stars(s.state), 0, 'this version plays from fresh');
  play(s.state, ['cofactor']); s.save();
  assert.equal(stars(s.state), 1, 'and keeps what is played in this visit');
  assert.ok(s.startOver().ok); s.adopt(play(S.freshState(), ['det2'])); s.signOut();
  assert.equal(mem.getItem(KEY), raw, 'nothing this version does touches the newer save');
  assert.equal(JSON.parse(mem.getItem(KEY)).v, S.SAVE_V + 1, 'so the newer version can still read it');
});

test('a save that doesn’t stick is reported', () => {
  const mem = memory(), s = store(mem, play(S.freshState(), ['det2']));
  play(s.state, ['det3']); s.save();
  assert.equal(s.saveFailed, false);
  mem.lose(KEY);
  play(s.state, ['cofactor']); s.save();
  assert.equal(s.saveFailed, true, 'a write that kept nothing counts as failed');
});

// A real save from playing the game, with every date moved back 52 weeks. It still names the old Unit review R1.
const REAL = fs.readFileSync(path.join(__dirname, 'fixtures', 'real-save-v3.json'), 'utf8');

test('a real save loads, keeps everything, gains the regrouped unit, and merges', () => {
  const s = store(memory({ [KEY]: REAL }));
  const orig = JSON.parse(REAL);
  assert.equal(s.problem, null);
  assert.equal(stars(s.state), stars(orig), 'every star survives');
  assert.equal(s.state.mistakes.length, orig.mistakes.length, 'and every Mistake');
  for (const sec of ['1.1', '1.2', '1.3']) assert.ok(s.state.lessons[sec].done, sec + ' still done');
  assert.ok(s.state.lessons.R6.done, 'the first Unit review is done');
  assert.ok(S.sameProgress(S.mergeStates(s.state, S.freshState()), s.state), 'merging with nothing changes nothing');
  assert.ok(S.sameProgress(S.mergeStates(s.state, s.state), s.state), 'nor does merging with itself');
  const bumped = JSON.stringify(Object.assign(JSON.parse(REAL), { v: S.SAVE_V + 1 }));
  assert.equal(store(memory({ [KEY]: bumped })).problem, 'newer', 'the same save from a newer version is left alone');
});
