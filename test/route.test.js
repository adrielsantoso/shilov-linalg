// Every page's address: it reads back as the same page, a sign-in reply is never taken for one, and an address
// that can't open lands on the book. Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/core.js');
require('../js/content.js');
require('../js/route.js');
const S = globalThis.Shilov;

// What the page knows, as ui.js tells js/route.js: §1.1 and §1.2 open, §1.3 on locked, signed out, no run.
const knows = (o = {}) => Object.assign({ cards: sec => (sec === '1.1' ? 5 : sec === '1.2' ? 3 : 0), story: sec => (sec === '1.1' ? 6 : 0), account: 'out', live: null, entry: undefined, kind: id => !!S.byId[id] }, o);
const open = (hash, o) => S.resolveAddress(S.readAddress(hash), knows(o));

test('every page’s address reads back as the same page', () => {
  const pages = [
    [{ page: 'home' }, ''],
    [{ page: 'chapter', ch: 1 }, '#/chapter/1'],
    [{ page: 'chapter', ch: 'A' }, '#/chapter/A'],
    [{ page: 'cards', sec: 'A.1', card: 2 }, '#/lesson/A.1/card/2'],
    [{ page: 'run', mode: 'lesson', sec: 'A.3' }, '#/lesson/A.3/play'],
    [{ page: 'backup' }, '#/backup'],
    [{ page: 'account' }, '#/account'],
    [{ page: 'app' }, '#/app'],
    [{ page: 'story', sec: '1.1', card: 1 }, '#/lesson/1.1/story'],
    [{ page: 'story', sec: '1.1', card: 2 }, '#/lesson/1.1/story/2'],
    [{ page: 'cards', sec: '1.2', card: 1 }, '#/lesson/1.2'],
    [{ page: 'cards', sec: '1.2', card: 3 }, '#/lesson/1.2/card/3'],
    [{ page: 'run', mode: 'lesson', sec: '1.2' }, '#/lesson/1.2/play'],
    [{ page: 'done', mode: 'lesson', sec: '1.2' }, '#/lesson/1.2/done'],
    [{ page: 'run', mode: 'review', id: 'R6' }, '#/review/R6'],
    [{ page: 'done', mode: 'review', id: 'R6' }, '#/review/R6/done'],
    [{ page: 'run', mode: 'practice' }, '#/practice'],
    [{ page: 'done', mode: 'practice' }, '#/practice/done'],
    [{ page: 'run', mode: 'mistakes' }, '#/mistakes'],
    [{ page: 'done', mode: 'mistakes' }, '#/mistakes/done'],
    [{ page: 'run', mode: 'try', kind: 'cx-mul' }, '#/try/cx-mul'],
    [{ page: 'done', mode: 'try', kind: 'cx-mul' }, '#/try/cx-mul/done']
  ];
  for (const [page, hash] of pages) {
    assert.equal(S.address(page), hash, page.page);
    assert.deepEqual(S.readAddress(hash), page, hash);
  }
  for (const r of S.REVIEWS) assert.deepEqual(S.readAddress(S.address({ page: 'run', mode: 'review', id: r.id })), { page: 'run', mode: 'review', id: r.id });
  assert.deepEqual(S.readAddress('#/'), { page: 'home' }, 'the book, with an empty path');
  assert.deepEqual(S.readAddress('#/chapter/1/'), { page: 'chapter', ch: 1 }, 'a trailing slash');
  assert.deepEqual(S.readAddress('#/lesson/1.2/card/1'), { page: 'cards', sec: '1.2', card: 1 });
  assert.deepEqual(S.readAddress('#try-det2'), { page: 'run', mode: 'try', kind: 'det2' }, 'the developer link’s older form');
});

test('a sign-in reply in the address is never read as a page, so nothing rewrites it before Supabase reads it', () => {
  const replies = [
    ['#access_token=eyJ.a.b&expires_in=3600&refresh_token=r1&token_type=bearer&type=signup', ''], // Supabase, signed in
    ['#error=server_error&error_code=unexpected_failure&error_description=Database+error', ''], // Supabase, refused
    ['#state=0f3a&id_token=eyJ.a.b&authuser=0&prompt=none', ''], // Google, straight back to the game
    ['#state=0f3a&error=access_denied', ''], // Google, cancelled
    ['', '?code=4b2e-91c0'] // a code in the query
  ];
  for (const [hash, search] of replies) {
    assert.ok(S.signInReply(hash, search), hash || search);
    if (hash) assert.equal(S.readAddress(hash), null, hash);
  }
  for (const hash of ['', '#', '#/chapter/1', '#/account', '#/lesson/1.2/card/3', '#try-det2']) assert.ok(!S.signInReply(hash, ''), hash);
  assert.equal(S.readAddress('#top'), null, 'another page’s #fragment isn’t the game’s either');
});

test('an address opens its page when it can, and the book when it can’t', () => {
  assert.deepEqual(open(''), { page: 'home' });
  assert.deepEqual(open('#/chapter/1'), { page: 'chapter', ch: 1 });
  assert.deepEqual(open('#/backup'), { page: 'backup' });
  assert.deepEqual(open('#/app'), { page: 'app' });
  assert.deepEqual(open('#/chapter/2'), { page: 'chapter', ch: 2 }, 'a chapter with Lessons');
  assert.deepEqual(open('#/chapter/3'), { page: 'chapter', ch: 3 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/4'), { page: 'chapter', ch: 4 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/5'), { page: 'chapter', ch: 5 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/6'), { page: 'chapter', ch: 6 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/7'), { page: 'chapter', ch: 7 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/8'), { page: 'chapter', ch: 8 }, 'a chapter with some Lessons built');
  assert.deepEqual(open('#/chapter/9'), { page: 'chapter', ch: 9 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/10'), { page: 'chapter', ch: 10 }, 'a chapter with every Lesson built');
  assert.deepEqual(open('#/chapter/11'), { page: 'chapter', ch: 11 }, 'a chapter with some Lessons built');
  assert.deepEqual(open('#/chapter/A'), { page: 'chapter', ch: 'A' }, 'the Appendix');
  assert.deepEqual(open('#/chapter/B'), { page: 'home' }, 'a chapter the book doesn’t have');
  assert.deepEqual(open('#/chapter/12'), { page: 'home' }, 'a chapter the book doesn’t have');
  assert.deepEqual(open('#/nowhere/at/all'), { page: 'home' }, 'an address that names nothing');
  assert.deepEqual(open('#/lesson/x/card/2'), { page: 'home' });

  // Lessons: an open one at its card, the last card past its end, a locked or unknown one the book.
  assert.deepEqual(open('#/lesson/1.2/card/2'), { page: 'cards', sec: '1.2', card: 2 });
  assert.deepEqual(open('#/lesson/1.2/card/9'), { page: 'cards', sec: '1.2', card: 3 }, 'past the last card');
  assert.deepEqual(open('#/lesson/1.3'), { page: 'home' }, 'a locked Lesson');
  assert.deepEqual(open('#/lesson/1.1/story/9'), { page: 'story', sec: '1.1', card: 6 }, 'past the story’s last card');
  assert.deepEqual(open('#/lesson/1.2/story'), { page: 'home' }, 'a Lesson not done yet, or with no story');
  assert.deepEqual(open('#/lesson/1.1/story/x'), { page: 'home' });
  assert.deepEqual(open('#/lesson/9.9'), { page: 'home' }, 'a Lesson the book doesn’t have');

  // The Account page: open when signed in, the book when signed out, waiting while sign-in starts.
  assert.deepEqual(open('#/account', { account: 'in' }), { page: 'account' });
  assert.deepEqual(open('#/account', { account: 'out' }), { page: 'home' });
  assert.deepEqual(open('#/account', { account: 'wait' }), { page: 'account', wait: true });
});

test('a run opens only while this page still has it; after a reload its address opens the book', () => {
  const live = { address: '#/lesson/1.2/play', id: 'r1', over: false };
  assert.deepEqual(open('#/lesson/1.2/play'), { page: 'home' }, 'reloaded: the run is gone');
  assert.deepEqual(open('#/lesson/1.2/done'), { page: 'home' }, 'reloaded on the summary');
  assert.deepEqual(open('#/review/R6'), { page: 'home' });
  assert.deepEqual(open('#/practice'), { page: 'home' });
  assert.deepEqual(open('#/mistakes/done'), { page: 'home' });
  assert.deepEqual(open('#/lesson/1.2/play', { live, entry: 'r1' }), { page: 'run', mode: 'lesson', sec: '1.2' });
  assert.deepEqual(open('#/lesson/1.2/play', { live, entry: 'r0' }), { page: 'home' }, 'a step of an earlier run of the same Lesson');
  assert.deepEqual(open('#/lesson/1.2/done', { live, entry: 'r1' }), { page: 'home' }, 'not over yet: no summary');
  assert.deepEqual(open('#/lesson/1.2/done', { live: { ...live, over: true }, entry: 'r1' }), { page: 'done', mode: 'lesson', sec: '1.2' });
  assert.deepEqual(open('#/practice', { live, entry: 'r1' }), { page: 'home' }, 'another run’s address');

  // The developer's link starts a fresh puzzle of a kind the game has.
  assert.deepEqual(open('#/try/det2'), { page: 'run', mode: 'try', kind: 'det2', fresh: true });
  assert.deepEqual(open('#try-det2'), { page: 'run', mode: 'try', kind: 'det2', fresh: true });
  assert.deepEqual(open('#/try/no-such-kind'), { page: 'home' });
  assert.deepEqual(open('#/try/det2/done'), { page: 'home' });
});
