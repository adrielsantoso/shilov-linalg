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
   lose(key) makes them seem to work but keep nothing, as a few browsers do when full. */
function memory(init = {}) {
  const m = new Map(Object.entries(init)), bad = new Set(), lost = new Set();
  return {
    m, fail: k => bad.add(k), lose: k => lost.add(k),
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem(k, v) { if (bad.has(k)) throw new Error('QuotaExceededError'); if (!lost.has(k)) m.set(k, String(v)); },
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
