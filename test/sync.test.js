// Saving across devices: merging two saves loses nothing, and the account copy is never overwritten by
// an older or different device. Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/core.js');
require('../js/content.js');
require('../js/cloud.js');
require('../js/store.js');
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

test('a slip on one device is not undone by an older copy, and Today’s review counts on both', () => {
  const k = S.byId.det2, at = d => new Date(2026, 11, d, 12).getTime(), st = S.freshState();
  S.record(st, k, { level: 0, seed: 5, score: 0, failed: true, now: at(7) });
  const id = st.mistakes[0].id;
  S.record(st, k, { level: 0, seed: 5, score: 1, mistakeId: id, now: at(8) });
  const old = copy(st); // the account's copy, from before the slip
  S.record(st, k, { level: 0, seed: 5, score: 0, failed: true, mistakeId: id, now: at(11) });
  for (const m of [S.mergeStates(st, old), S.mergeStates(old, st)]) {
    assert.deepEqual([m.mistakes[0].step, m.mistakes[0].due], [0, '2026-12-12']);
  }
  // The same day played on both, one of them on a save from before reviews were counted.
  const other = copy(old); other.days['2026-12-11'] = { ms: 5, attempts: 1, solved: 1 };
  for (const m of [S.mergeStates(st, other), S.mergeStates(other, st)]) assert.equal(m.days['2026-12-11'].reviewed, 1);
  assert.ok(S.sameProgress(S.mergeStates(other, other), other), 'a save without the count merges unchanged');
  assert.equal(S.dailyReview(other, '2026-12-11').did, 0);
});

test('an old Rating save merges with a star save', () => {
  const old = S.freshState(); delete old.skills;
  Object.assign(old, { v: 2, player: { r: 1300, rd: 80, vol: 0.06 }, items: { 'det2:0': { r: 1150, rd: 100, vol: 0.06 } }, solved: { det2: 3 } });
  const m = S.mergeStates(play(S.freshState(), ['det3']), old);
  assert.equal(m.v, 3); assert.ok(S.validState(m));
  assert.equal(S.stars(m, S.byId.det2), 1); assert.equal(S.stars(m, S.byId.det3), 1);
});

// A stand-in for Supabase: one table of rows by user id shared by every device, and a switch to go offline.
// Each device gets its own client, as each browser does. net.hold, a promise, pauses every read until it settles.
function fakeAccount() { return { rows: {}, net: { offline: false, writes: 0, hold: null } }; }
function fakeClient(acct) {
  const listeners = [], { rows, net } = acct;
  return {
    listeners,
    auth: {
      onAuthStateChange(f) { listeners.push(f); },
      signInWithOAuth() {},
      async signOut() { listeners.forEach(f => f('SIGNED_OUT', null)); return { error: null }; },
      // The server's word on this session: revoked by "Sign out on other devices", or unreachable.
      async getUser() {
        if (net.offline) throw new Error('offline');
        if (!acct.revoked) return { data: {}, error: null };
        // As supabase-js 2.120 does: the server's session_not_found becomes "session missing", and it signs out itself.
        if (acct.revoked === 'quiet') return { data: { user: null }, error: { status: 403, code: 'session_not_found' } };
        listeners.forEach(f => f('SIGNED_OUT', null));
        return { data: { user: null }, error: { name: 'AuthSessionMissingError', status: 400 } };
      }
    },
    from() {
      return {
        select() { return { eq(_, id) { return { async maybeSingle() { if (net.hold) await net.hold; if (net.offline) return { data: null, error: new Error('offline') }; return { data: id in rows ? { state: copy(rows[id]) } : null, error: null }; } }; } }; },
        async upsert(row) { if (net.offline) return { error: new Error('offline') }; rows[row.user_id] = copy(row.state); net.writes++; return { error: null }; }
      };
    }
  };
}
// A browser's storage: a stand-in for localStorage. fail(key) makes writes to that key throw.
function memory() {
  const m = new Map(), bad = new Set();
  return { fail: k => bad.add(k), getItem: k => (m.has(k) ? m.get(k) : null), setItem(k, v) { if (bad.has(k)) throw new Error('full'); m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
}
// A browser: the game's own store of progress (js/store.js), wired to the account as the page wires it.
function device(acct, st, mfa) {
  const storage = memory(); storage.setItem('game', JSON.stringify(st));
  const store = S.deviceStore({ storage, key: 'game' }); store.load();
  const d = {
    store, storage, sets: 0,
    get state() { return store.state; },
    get owner() { return store.owner(); },
    get safety() { const x = store.safety(); return x && x.state; },
    // The safety copy as stored, whoever it is offered to: its progress and the account it belongs to.
    get kept() { return JSON.parse(storage.getItem('game-safety')); }
  };
  const client = fakeClient(acct);
  if (mfa) client.auth.mfa = mfa;
  d.cloud = S.cloudSync(client, {
    get: () => store.state,
    set: next => { d.sets++; store.adopt(next); },
    claim: id => store.claim(id),
    ended: () => { d.ended = (d.ended || 0) + 1; store.signOut(); }, // as the page does
    changed() {}
  });
  d.client = client;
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
  assert.ok(d.store.startOver().ok);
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
  assert.equal(stars(d.kept.state), 2, 'alice’s progress is kept as the safety copy');
  assert.equal(d.kept.owner, 'alice', 'for alice only');
  assert.equal(d.safety, null, 'so bob isn’t offered it');
  assert.equal(stars(acct.rows.alice), 2, 'and alice’s account still has it');
});

// A stand-in for Supabase's authenticator apps. The right code for an app is 'ok-' and its id; a right code
// verifies the app and raises the session to aal2, as Supabase does.
function fakeMfa(apps) {
  let aal = 'aal1';
  const all = apps.map(f => ({ ...f, status: 'verified' }));
  return {
    all,
    async getAuthenticatorAssuranceLevel() { return { data: { currentLevel: aal, nextLevel: all.some(f => f.status === 'verified') ? 'aal2' : 'aal1' }, error: null }; },
    async listFactors() { return { data: { all, totp: all }, error: null }; },
    async enroll(params) {
      this.lastEnroll = params;
      const f = { id: 'app' + all.length, created_at: '2026-12-08T0' + all.length + ':00:00Z', status: 'unverified' }; all.push(f);
      return { data: { id: f.id, totp: { qr_code: 'data:,', secret: 'ABCDEFGH' } }, error: null };
    },
    async challengeAndVerify({ factorId, code }) {
      const f = all.find(x => x.id === factorId);
      if (!f || code !== 'ok-' + factorId) return { error: new Error('Invalid TOTP code entered') };
      f.status = 'verified'; aal = 'aal2'; return { error: null };
    },
    async unenroll({ factorId }) { const i = all.findIndex(x => x.id === factorId); if (i >= 0) all.splice(i, 1); return { error: null }; }
  };
}

test('two-step sign-in is required: an account with no app sets one up before anything is read or written', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2']), fakeMfa([])); d.signIn('u'); await settle();
  assert.ok(d.cloud.needsSetup, 'held at the door to set up an app');
  assert.equal(d.owner, null, 'nothing claimed');
  assert.equal(acct.net.writes, 0, 'nothing written');
  const app = await d.cloud.enroll();
  assert.equal(await d.cloud.confirm(app.id, '123456'), false, 'a wrong first code keeps it held');
  assert.ok(d.cloud.needsSetup);
  assert.ok(await d.cloud.confirm(app.id, 'ok-' + app.id)); await settle();
  assert.ok(!d.cloud.needsSetup && !d.cloud.needsCode, 'the right code lets the account in');
  assert.equal(d.owner, 'u');
  assert.equal(stars(acct.rows.u), 1, 'and the progress is saved');
});

test('a spare app’s code works at sign-in; spares can be removed, the main app can’t', async () => {
  const acct = fakeAccount();
  const mfa = fakeMfa([{ id: 'spare', created_at: '2026-12-02T00:00:00Z' }, { id: 'main', created_at: '2026-12-01T00:00:00Z' }]);
  const d = device(acct, play(S.freshState(), ['det2']), mfa); d.signIn('u'); await settle();
  assert.ok(d.cloud.needsCode, 'an account with apps is asked for a code');
  assert.equal(acct.net.writes, 0);
  assert.equal(await d.cloud.enterCode('000000'), false);
  assert.ok(await d.cloud.enterCode('ok-spare'), 'the spare’s code is accepted'); await settle();
  assert.ok(!d.cloud.needsCode);
  assert.equal(stars(acct.rows.u), 1);
  assert.deepEqual((await d.cloud.factors()).map(f => f.id), ['main', 'spare'], 'oldest first: the main app leads');
  await assert.rejects(d.cloud.unenroll('main'), 'the main app stays');
  await d.cloud.unenroll('spare');
  assert.deepEqual((await d.cloud.factors()).map(f => f.id), ['main']);
});

test('a save under way for one account never lands in another that signs in meanwhile', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2', 'det3'])); d.signIn('alice'); await settle();
  play(d.state, ['cofactor']);
  let release; acct.net.hold = new Promise(r => { release = r; });
  const saving = d.cloud.flush(); // alice's save waits on its read of her account
  d.signIn('bob'); await settle(); // bob signs in meanwhile: alice's progress is set aside
  acct.net.hold = null; release();
  await saving; await settle();
  assert.equal(stars(acct.rows.bob || S.freshState()), 0, 'bob’s account gets none of alice’s stars');
  assert.equal(stars(d.state), 0, 'nor does the browser, now bob’s');
  assert.equal(stars(d.kept.state), 3, 'alice’s progress is the safety copy');
  assert.equal(d.kept.owner, 'alice');
  assert.equal(stars(acct.rows.alice), 2, 'alice’s account is as she left it');
});

// A save from a later version of the game, which this one can't read.
const newer = () => Object.assign(play(S.freshState(), ['det2']), { v: S.SAVE_V + 1, future: { kept: true } });

test('an account save from a newer version is never merged or written over', async () => {
  const acct = fakeAccount();
  acct.rows.u = newer();
  const d = device(acct, play(S.freshState(), ['det3'])); d.signIn('u'); await settle();
  assert.equal(d.cloud.status, 'newer');
  assert.equal(d.sets, 0, 'nothing of it comes into this version');
  assert.equal(acct.net.writes, 0, 'nothing is written');
  assert.equal(await d.cloud.flush(true), false, 'not even by Start over');
  assert.deepEqual(acct.rows.u.future, { kept: true });
  assert.equal(acct.rows.u.v, S.SAVE_V + 1);
  assert.deepEqual(await d.cloud.signOut(), { ok: true }, 'signing out still works');
});

test('when the last account’s progress can’t be set aside, the next account isn’t let in', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2', 'det3'])); d.signIn('alice'); await settle();
  d.storage.fail('game-safety');
  d.signIn('bob'); await settle();
  assert.equal(d.cloud.user, null, 'bob is signed out again');
  assert.equal(d.cloud.status, 'refused');
  assert.equal(acct.rows.bob, undefined, 'nothing is written to bob’s account');
  assert.equal(stars(d.state), 2, 'alice’s progress stays in the browser');
});

test('the authenticator app lists the game as Shilov Puzzles, not the site’s web address', async () => {
  const acct = fakeAccount(), mfa = fakeMfa([]);
  const d = device(acct, S.freshState(), mfa); d.signIn('u'); await settle();
  await d.cloud.enroll();
  assert.equal(mfa.lastEnroll.issuer, 'Shilov Puzzles');
});

// The page keeps an Account link or a sign-in reply in the address until Supabase has started (js/ui.js).
test('the page is told when sign-in has started, whether or not anyone is signed in', async () => {
  for (const who of [null, { id: 'u', email: 'u@example.com' }]) {
    const client = fakeClient(fakeAccount()), store = S.deviceStore({ storage: memory(), key: 'game' });
    store.load();
    let told = 0;
    const cloud = S.cloudSync(client, { get: () => store.state, set: s => store.adopt(s), claim: id => store.claim(id), changed: () => told++ });
    assert.equal(cloud.ready, false, 'not before Supabase says');
    client.listeners.forEach(f => f('INITIAL_SESSION', who && { user: who }));
    assert.equal(cloud.ready, true, who ? 'signed in' : 'signed out');
    assert.ok(told > 0, 'and the page hears it');
    await settle();
  }
});

test('a device signed out from another one notices when it checks, and starts fresh with a safety copy', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2']));
  d.signIn('u1'); await settle();
  assert.equal(await d.cloud.recheck(), false, 'still signed in: nothing changes');
  assert.ok(d.cloud.user);

  acct.net.offline = true; acct.revoked = true;
  assert.equal(await d.cloud.recheck(), false, 'offline, it can’t tell, so it stays signed in');
  assert.ok(d.cloud.user);

  acct.net.offline = false;
  assert.equal(await d.cloud.recheck(), true);
  assert.equal(d.cloud.user, null, 'signed out here');
  assert.equal(d.cloud.status, 'out');
  assert.equal(stars(d.state), 0, 'the device starts fresh, as after Sign out');
  assert.equal(stars(d.kept.state), 1, 'its progress is the safety copy');
  assert.equal(d.kept.owner, 'u1', 'kept for the account it came from');
  assert.equal(await d.cloud.recheck(), false, 'signed out already: nothing to check');

  acct.revoked = false; d.signIn('u1'); await settle();
  assert.equal(stars(d.safety), 1, 'signing in to that account again offers the safety copy back');
  assert.equal(stars(d.state), 1, 'and the account brings its progress back too');

  // A server reply that supabase-js passes on without signing out: the game signs out itself.
  const e = device(acct, play(S.freshState(), ['det3']));
  acct.revoked = false; e.signIn('u2'); await settle();
  acct.revoked = 'quiet';
  assert.equal(await e.cloud.recheck(), true);
  assert.equal(e.cloud.user, null);
  assert.equal(stars(e.state), 0);
  assert.equal(stars(e.kept.state), 1);
});

test('a session Supabase ends by itself starts fresh too; Sign out here and a door left unopened don’t count as ended', async () => {
  const acct = fakeAccount();
  const d = device(acct, play(S.freshState(), ['det2']));
  d.signIn('u1'); await settle();
  d.client.listeners.forEach(f => f('SIGNED_OUT', null)); // a session that couldn't be renewed
  assert.equal(d.ended, 1);
  assert.equal(d.cloud.user, null);
  assert.equal(stars(d.state), 0, 'fresh, as after Sign out');
  assert.equal(stars(d.kept.state), 1, 'with the progress as the safety copy');

  // Sign out pressed here: the page does the rest itself, so it isn't told twice.
  const e = device(acct, play(S.freshState(), ['det3']));
  e.signIn('u2'); await settle();
  assert.deepEqual(await e.cloud.signOut(), { ok: true });
  assert.equal(e.ended, undefined);

  // Held at the two-step door, nothing of this browser's was claimed: its progress is left alone.
  const f = device(acct, play(S.freshState(), ['det2']), fakeMfa([{ id: 'a', code: '111111' }]));
  f.signIn('u3'); await settle();
  assert.ok(f.cloud.needsCode);
  f.client.listeners.forEach(g => g('SIGNED_OUT', null));
  assert.equal(f.ended, undefined);
  assert.equal(stars(f.state), 1);
});
