// Signing in with Google directly: the game sends the player to Google, Google sends them back to the game's own
// address with a signed ID token, and the game hands it to Supabase. So Google's screens name the game's address,
// not Supabase's. Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
require('../js/core.js');
require('../js/cloud.js');
const S = globalThis.Shilov;

const CLIENT = '123-abc.apps.googleusercontent.com', HOME = 'https://shilovpuzzles.vercel.app/';
function memory() { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; }
const sha256 = async s => Buffer.from(await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).toString('hex');
const start = storage => S.googleStart({ clientId: CLIENT, redirect: HOME, storage, crypto: webcrypto });
const reply = (url, extra) => '#' + new URLSearchParams({ state: new URL(url).searchParams.get('state'), ...extra });

test('the trip to Google returns to the game, asks only for name and email, and carries a hashed nonce', async () => {
  const storage = memory(), url = new URL(await start(storage));
  assert.equal(url.origin + url.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  const q = url.searchParams;
  assert.equal(q.get('client_id'), CLIENT);
  assert.equal(q.get('redirect_uri'), HOME);
  assert.equal(q.get('response_type'), 'id_token');
  assert.equal(q.get('scope'), 'openid email profile');
  assert.match(q.get('state'), /^[0-9a-f]{32}$/);
  const saved = JSON.parse([...storage.m.values()][0]);
  assert.equal(saved.state, q.get('state'));
  assert.equal(q.get('nonce'), await sha256(saved.nonce), 'Google gets the hash; the raw nonce stays in this tab');
  assert.notEqual(q.get('state'), new URL(await start(memory())).searchParams.get('state'), 'a fresh state every time');
});

test('coming back with a token gives it to Supabase with the raw nonce, once', async () => {
  const storage = memory(), url = await start(storage);
  const raw = JSON.parse([...storage.m.values()][0]).nonce;
  assert.deepEqual(S.googleReturn(reply(url, { id_token: 'tok' }), storage), { token: 'tok', nonce: raw });
  assert.equal(storage.m.size, 0, 'the nonce is used up');
  assert.equal(S.googleReturn(reply(url, { id_token: 'tok' }), storage).error, 'state', 'the same reply twice is refused');
});

test('a reply this tab did not ask for is refused', async () => {
  const storage = memory(); await start(storage);
  assert.equal(S.googleReturn('#state=forged&id_token=tok', storage).error, 'state');
  assert.equal(S.googleReturn('#state=x&id_token=tok', memory()).error, 'state', 'nothing was asked for in this tab');
});

test('Google saying no comes back as an error, and other addresses are not Google replies', async () => {
  const storage = memory(), url = await start(storage);
  assert.deepEqual(S.googleReturn(reply(url, { error: 'access_denied' }), storage), { error: 'access_denied' });
  for (const h of ['', '#', '#det2', '#access_token=x&refresh_token=y']) assert.equal(S.googleReturn(h, memory()), null, h);
});

// The account side: cloudSync sends the player to Google and finishes the sign-in with Supabase.
function client() {
  const calls = [];
  return {
    calls,
    auth: {
      onAuthStateChange() {},
      async signInWithOAuth(o) { calls.push(['oauth', o]); return {}; },
      async signInWithIdToken(o) { calls.push(['idtoken', o]); return { error: o.token === 'bad' ? new Error('rejected') : null }; }
    }
  };
}
const sync = (c, google) => S.cloudSync(c, { get: () => S.freshState(), set() {}, claim: () => true, changed() {}, google });

test('with a Google client id, signing in goes straight to Google; without one, through Supabase', async () => {
  const went = [], storage = memory(), c = client();
  await sync(c, { clientId: CLIENT, redirect: HOME, storage, crypto: webcrypto, go: u => went.push(u) }).signIn();
  assert.equal(went.length, 1); assert.match(went[0], /^https:\/\/accounts\.google\.com\//);
  assert.equal(c.calls.length, 0, 'Supabase is not asked to redirect');
  globalThis.location = new URL(HOME);
  try { const plain = client(); await sync(plain).signIn(); assert.deepEqual(plain.calls[0], ['oauth', { provider: 'google', options: { redirectTo: HOME } }]); }
  finally { delete globalThis.location; }
});

test('finishing hands the token to Supabase; a refusal or a bad reply says so, a cancel does not', async () => {
  const c = client(), cloud = sync(c, {});
  assert.equal(await cloud.finish({ token: 'tok', nonce: 'n' }), true);
  assert.deepEqual(c.calls[0], ['idtoken', { provider: 'google', token: 'tok', nonce: 'n' }]);
  assert.equal(await cloud.finish({ token: 'bad', nonce: 'n' }), false); assert.equal(cloud.status, 'failed');
  const d = sync(client(), {}); assert.equal(await d.finish({ error: 'access_denied' }), false); assert.equal(d.status, 'out');
  const f = sync(client(), {}); assert.equal(await f.finish({ error: 'state' }), false); assert.equal(f.status, 'failed');
  assert.equal(await sync(client(), {}).finish(null), true, 'no reply: nothing to do');
});
