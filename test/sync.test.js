// Saving across devices: merging two saves loses nothing, and the account copy is never overwritten by
// an older or different device. Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/core.js');
require('../js/content.js');
require('../js/cloud.js');
const S = globalThis.Shilov;
const copy = x => JSON.parse(JSON.stringify(x));
const stars = st => Object.values(st.skills).reduce((n, x) => n + x.stars, 0);

// Play on one device: a clean solve record for each id in the list, twice, which earns one star each.
function play(st, ids, now = Date.UTC(2026, 11, 7, 12)) {
  for (const id of ids) for (let i = 0; i < 2; i++) S.record(st, S.byId[id], { level: S.stars(st, S.byId[id]), seed: i + 1, score: 1, now });
  st.savedAt = now;
  return st;
}

test('merging two saves keeps everything from both, in either order, and twice changes nothing', () => {
  const a = play(S.freshState(), ['det2', 'det2', 'cx-mul']); a.lessons['1.1'] = { done: true, runs: 2 };
  const b = play(S.freshState(), ['det3', 'cofactor']); b.lessons['1.2'] = { done: true, runs: 1 };
  S.record(b, S.byId.det2, { level: 0, seed: 77, score: 0, failed: true, now: Date.UTC(2026, 11, 7) });
  const ab = S.mergeStates(a, b), ba = S.mergeStates(b, a);
  assert.ok(S.sameProgress(ab, ba), 'order does not matter');
  assert.ok(S.sameProgress(S.mergeStates(ab, b), ab), 'merging again changes nothing');
  assert.equal(S.stars(ab, S.byId.det2), 2); assert.equal(S.stars(ab, S.byId.det3), 1); assert.equal(S.stars(ab, S.byId.cofactor), 1);
  assert.ok(ab.lessons['1.1'].done && ab.lessons['1.2'].done);
  assert.equal(ab.mistakes.length, 1);
  assert.ok(stars(ab) >= Math.max(stars(a), stars(b)));
  assert.equal(stars(a), 3, 'the inputs are not changed');
});

test('a Mistake cleared on one device does not come back from the other', () => {
  const st = S.freshState(), k = S.byId.det2, day = d => Date.UTC(2026, 11, d, 12);
  S.record(st, k, { level: 0, seed: 5, score: 0, failed: true, now: day(7) });
  const other = copy(st);
  const id = st.mistakes[0].id;
  for (const d of [8, 11, 18]) S.record(st, k, { level: 0, seed: 5, score: 1, mistakeId: id, now: day(d) });
  assert.equal(st.mistakes.length, 0);
  assert.equal(S.mergeStates(other, st).mistakes.length, 0);
});

test('an old Rating save merges with a star save', () => {
  const old = S.freshState(); delete old.skills;
  Object.assign(old, { v: 2, player: { r: 1300, rd: 80, vol: 0.06 }, items: { 'det2:0': { r: 1150, rd: 100, vol: 0.06 } }, solved: { det2: 3 } });
  const m = S.mergeStates(play(S.freshState(), ['det3']), old);
  assert.equal(m.v, 3); assert.ok(S.validState(m));
  assert.equal(S.stars(m, S.byId.det2), 1); assert.equal(S.stars(m, S.byId.det3), 1);
});

// A stand-in for Supabase: one table of rows by user id shared by every device, and a switch to go offline.
// Each device gets its own client, as each browser does.
function fakeAccount() { return { rows: {}, net: { offline: false, writes: 0 } }; }
function fakeClient(acct) {
  const listeners = [], { rows, net } = acct;
  return {
    listeners,
    auth: {
      onAuthStateChange(f) { listeners.push(f); },
      signInWithOAuth() {},
      async signOut() { listeners.forEach(f => f('SIGNED_OUT', null)); return { error: null }; }
    },
    from() {
      return {
        select() { return { eq(_, id) { return { async maybeSingle() { if (net.offline) return { data: null, error: new Error('offline') }; return { data: id in rows ? { state: copy(rows[id]) } : null, error: null }; } }; } }; },
        async upsert(row) { if (net.offline) return { error: new Error('offline') }; rows[row.user_id] = copy(row.state); net.writes++; return { error: null }; }
      };
    }
  };
}
// A browser: its progress, the account its progress belongs to, and its safety copy, as the game keeps them.
function device(acct, st) {
  const d = { state: st, sets: 0, owner: null, safety: null };
  const client = fakeClient(acct);
  d.cloud = S.cloudSync(client, {
    get: () => d.state,
    set: next => { d.sets++; d.state = next; },
    claim: id => { if (d.owner && d.owner !== id) { d.safety = d.state; d.state = S.freshState(); } d.owner = id; },
    changed() {}
  });
  d.signIn = id => client.listeners.forEach(f => f('SIGNED_IN', { user: { id, email: id + '@example.com' } }));
  return d;
}
const settle = () => new Promise(r => setTimeout(r, 20));

test('signing in on two devices joins their progress, and each device ends with all of it', async () => {
  const acct = fakeAccount();
  const one = device(acct, play(S.freshState(), ['det2', 'cx-mul']));
  one.signIn('u1'); await settle();
  assert.equal(stars(acct.rows.u1), 2, 'the first device fills the empty account');

  const two = device(acct, play(S.freshState(), ['det3']));
  two.signIn('u1'); await settle();
  assert.equal(stars(two.state), 3, 'the second device gains the account’s stars');
  assert.equal(stars(acct.rows.u1), 3, 'and the account gains the second device’s');

  play(one.state, ['cofactor']);
  assert.ok(await one.cloud.flush());
  assert.equal(stars(one.state), 4, 'the first device picks up what the second earned');
  assert.equal(stars(acct.rows.u1), 4);
});

test('nothing is written when nothing changed, and players never see each other’s rows', async () => {
  const acct = fakeAccount();
  const a = device(acct, play(S.freshState(), ['det2'])); a.signIn('a'); await settle();
  const writes = acct.net.writes;
  assert.ok(await a.cloud.flush());
  assert.equal(acct.net.writes, writes, 'an unchanged save is not written again');
  const b = device(acct, S.freshState()); b.signIn('b'); await settle();
  assert.equal(stars(b.state), 0, 'player b does not get player a’s stars');
  assert.equal(stars(acct.rows.a), 1);
});

test('offline: progress stays on the device, and signing out is refused until the account has it', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2'])); d.signIn('u'); await settle();
  acct.net.offline = true;
  play(d.state, ['det3']);
  assert.equal(await d.cloud.flush(), false);
  assert.equal(d.cloud.status, 'error');
  assert.equal(stars(d.state), 2, 'the device keeps what it earned');
  assert.deepEqual(await d.cloud.signOut(), { ok: false });
  assert.ok(d.cloud.user, 'still signed in');
  acct.net.offline = false;
  assert.deepEqual(await d.cloud.signOut(), { ok: true });
  assert.equal(stars(acct.rows.u), 2, 'the account got everything before signing out');
});

test('Start over replaces the account copy instead of merging the old progress back', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2', 'det3'])); d.signIn('u'); await settle();
  d.state = S.freshState();
  assert.ok(await d.cloud.flush(true));
  assert.equal(stars(acct.rows.u), 0);
  assert.ok(await d.cloud.flush());
  assert.equal(stars(d.state), 0, 'a later save does not bring the old stars back');
});

test('a broken account copy is never loaded into the game', async () => {
  const acct = fakeAccount();
  acct.rows.u = { nonsense: true };
  const d = device(acct, play(S.freshState(), ['det2'])); d.signIn('u'); await settle();
  assert.equal(d.sets, 0);
  assert.ok(S.validState(acct.rows.u), 'the account copy is repaired from the device');
});

test('when another account signs in on the same browser, the last one’s progress is set aside, not merged', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2', 'det3'])); d.signIn('alice'); await settle();
  assert.equal(stars(acct.rows.alice), 2);
  d.signIn('bob'); await settle();
  assert.equal(stars(acct.rows.bob), 0, 'bob’s account gets none of alice’s stars');
  assert.equal(stars(d.state), 0);
  assert.equal(stars(d.safety), 2, 'alice’s progress is kept as the safety copy');
  assert.equal(stars(acct.rows.alice), 2, 'and alice’s account still has it');
});
