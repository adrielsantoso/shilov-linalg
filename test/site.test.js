// The public site's safety: the security headers allow exactly what the page loads, the Supabase script is
// pinned with a hash, and no secret key can be committed in js/config.js. Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
require('../js/core.js');
require('../js/cloud.js');
const S = globalThis.Shilov;

const headers = Object.fromEntries(JSON.parse(read('vercel.json')).headers[0].headers.map(h => [h.key, h.value]));
const csp = Object.fromEntries(headers['Content-Security-Policy'].split(';').map(x => x.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));

test('the security policy allows the Supabase script and API, and no inline or eval’d script', () => {
  assert.ok(csp['script-src'].includes(new URL(S.SUPABASE_JS).origin));
  assert.ok(csp['connect-src'].includes('https://*.supabase.co'));
  for (const bad of ["'unsafe-inline'", "'unsafe-eval'", '*', 'https:', 'data:']) assert.ok(!csp['script-src'].includes(bad), 'script-src allows ' + bad);
  assert.deepEqual(csp['frame-ancestors'], ["'none'"]);
  assert.deepEqual(csp['object-src'], ["'none'"]);
  for (const h of ['Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Cross-Origin-Opener-Policy']) assert.ok(headers[h], h);
});

test('the page runs no inline script, so the policy never has to allow one', () => {
  const html = read('index.html');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0);
  for (const [, attrs, body] of scripts) { assert.match(attrs, /src="js\/[a-z]+\.js(\?v=\d+)?"/); assert.equal(body.trim(), ''); }
  for (const f of ['index.html', ...fs.readdirSync(path.join(root, 'js')).map(f => 'js/' + f)]) {
    assert.doesNotMatch(read(f), /\son[a-z]+=["']|javascript:|\beval\(|new Function\(/, f + ' has inline script');
  }
});

test('the Supabase script is pinned to one version and checked by its hash', () => {
  assert.match(S.SUPABASE_JS, /@supabase\/supabase-js@\d+\.\d+\.\d+\//, 'an exact version, never a range');
  assert.match(S.SUPABASE_SRI, /^sha384-[A-Za-z0-9+/]{64}$/);
  assert.match(read('js/ui.js'), /js\.integrity = S\.SUPABASE_SRI/);
});

test('js/config.js never holds a secret key', () => {
  const sandbox = {};
  new (require('node:vm').Script)(read('js/config.js')).runInNewContext({ window: sandbox });
  const { url, anonKey, googleClientId } = sandbox.SHILOV_SUPABASE;
  assert.deepEqual(Object.keys(sandbox.SHILOV_SUPABASE).filter(k => !['url', 'anonKey', 'googleClientId'].includes(k)), [], 'nothing else belongs here');
  if (googleClientId) assert.match(googleClientId, /^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/, 'a Google client ID, never its secret');
  if (url) assert.match(url, /^https:\/\/[a-z0-9]+\.supabase\.co$/, 'the project URL, with no path');
  if (!anonKey) return;
  assert.ok(!/^sb_secret_/.test(anonKey), 'a secret key must never be in the page');
  if (/^sb_publishable_/.test(anonKey)) return;
  const payload = JSON.parse(Buffer.from(anonKey.split('.')[1], 'base64url').toString());
  assert.equal(payload.role, 'anon', 'only the anon key belongs here, never service_role');
});

test('only the game is deployed: tests, database scripts and docs are left out', () => {
  const ignored = read('.vercelignore').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
  for (const x of ['supabase', 'test', '.github', 'docs']) assert.ok(ignored.includes(x), x);
});
