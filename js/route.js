/* Every page of the game has its own address, so the browser's Back and Forward, a reload and a shared link
   work as on any website. The site is static files, so the address lives in the #fragment: #/chapter/1.
   This file only reads and writes addresses and decides which ones can open; ui.js keeps the browser's
   history (its notes on Back say what each move does). */
(function (root) {
  'use strict';
  const S = root.Shilov;

  /* The pages and their addresses. The book's address is the site's own, with no #fragment.
       book            (none)                     Backup          #/backup
       a chapter's path  #/chapter/1            Account         #/account
                                                  Get the app     #/app
       a Lesson's cards     #/lesson/1.2, then #/lesson/1.2/card/3 for its third card
       a Lesson's story     #/lesson/1.1/story, then #/lesson/1.1/story/2 for its second card
       a run of puzzles     #/lesson/1.2/play, #/review/R6, #/practice, #/mistakes, #/try/det2
       a run's summary      #/lesson/1.2/done, #/review/R6/done, #/practice/done, #/mistakes/done, #/try/det2/done
     #/try/<kind> is a developer's link: one puzzle of that kind. #try-<kind>, its older form, still works. */
  const RUNS = ['practice', 'mistakes'];
  function address(p) {
    const at = s => '#/' + s;
    switch (p.page) {
      case 'chapter': return at('chapter/' + p.ch);
      case 'backup': case 'account': case 'app': return at(p.page);
      case 'cards': return at('lesson/' + p.sec + (p.card > 1 ? '/card/' + p.card : ''));
      case 'story': return at('lesson/' + p.sec + '/story' + (p.card > 1 ? '/' + p.card : ''));
      case 'run': case 'done': {
        const end = p.page === 'done' ? '/done' : '';
        if (p.mode === 'lesson') return at('lesson/' + p.sec + (end || '/play'));
        if (p.mode === 'review') return at('review/' + encodeURIComponent(p.id) + end);
        if (p.mode === 'try') return at('try/' + encodeURIComponent(p.kind) + end);
        return at(p.mode + end);
      }
      default: return '';
    }
  }

  /* The page an address's #fragment names. null when the fragment isn't the game's: a sign-in reply (Supabase's
     tokens, Google's ID token) or anything else another page put there. Only its own reader may touch it.
     An address of the game's that names no page reads as the book, marked unknown. */
  function readAddress(hash) {
    const h = String(hash || '').replace(/^#/, '');
    if (h === '') return { page: 'home' };
    const old = /^try-(.+)$/.exec(h);
    if (old) return { page: 'run', mode: 'try', kind: dec(old[1]) };
    if (h[0] !== '/') return null;
    const p = h.slice(1).replace(/\/$/, '').split('/'), n = p.length, sec = /^(\d+|A)\.\d+$/; // A is the Appendix
    const home = { page: 'home', unknown: true };
    if (n === 1 && p[0] === '') return { page: 'home' };
    if (n === 1 && (p[0] === 'backup' || p[0] === 'account' || p[0] === 'app')) return { page: p[0] };
    if (n === 2 && p[0] === 'chapter' && /^(\d+|A)$/.test(p[1])) return { page: 'chapter', ch: S.chapterOf(p[1]) };
    if (p[0] === 'lesson' && sec.test(p[1] || '')) {
      if (n === 2) return { page: 'cards', sec: p[1], card: 1 };
      if (n === 4 && p[2] === 'card' && /^\d+$/.test(p[3])) return { page: 'cards', sec: p[1], card: Math.max(1, +p[3]) };
      if (p[2] === 'story' && (n === 3 || n === 4 && /^\d+$/.test(p[3]))) return { page: 'story', sec: p[1], card: Math.max(1, +(p[3] || 1)) };
      if (n === 3 && (p[2] === 'play' || p[2] === 'done')) return { page: p[2] === 'play' ? 'run' : 'done', mode: 'lesson', sec: p[1] };
      return home;
    }
    const end = (i, what) => (n === i ? { page: 'run', ...what } : n === i + 1 && p[i] === 'done' ? { page: 'done', ...what } : home);
    if (p[0] === 'review' && n >= 2) return end(2, { mode: 'review', id: dec(p[1]) });
    if (p[0] === 'try' && n >= 2) return end(2, { mode: 'try', kind: dec(p[1]) });
    if (RUNS.includes(p[0])) return end(1, { mode: p[0] });
    return home;
  }
  function dec(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

  /* A sign-in on its way back: Supabase's tokens or error in the #fragment, Google's ID token there, or an
     authorization code in the query. Supabase reads it as it starts, so until then the address isn't changed. */
  const REPLY = ['access_token', 'refresh_token', 'id_token', 'provider_token', 'error', 'error_description', 'code'];
  function signInReply(hash, search) {
    const h = String(hash || '').replace(/^#/, ''), q = new URLSearchParams(String(search || '').replace(/^\?/, ''));
    if (h && h[0] !== '/') { const p = new URLSearchParams(h); if (REPLY.some(k => p.has(k))) return true; }
    return q.has('code') || q.has('error') || q.has('error_description');
  }

  /* Whether an address can open now, and as what. Opening or reloading one lands on its page when it makes sense,
     and on the book when it doesn't. f, what the page knows:
       cards(sec): how many worked-example cards that Lesson has, or 0 when it can't be opened (locked, not built)
       story(sec): how many cards that Lesson's story has, or 0 until the Lesson is done, or when it has none
       account: 'in' (signed in), 'out', or 'wait' (sign-in is still starting, or held at the two-step door)
       live: the run on this page, { address, id, over }, or null. entry: the run id the history step carries.
       kind(id): whether a kind of puzzle has that id
     Returns the page to show; { page: 'home' } for an address that can't open; { wait: true } for the Account
     page until sign-in has started. A run lives only in the page that started it: after a reload, or once it was
     left, its address opens the book. Every puzzle answered in it was saved when it was answered. */
  function resolveAddress(p, f) {
    const home = { page: 'home' };
    if (!p) return home;
    switch (p.page) {
      case 'home': case 'backup': case 'app': return { page: p.page };
      case 'chapter': return S.chapterSecs(p.ch).length ? p : home; // a chapter opens once it has Lessons
      case 'account': return f.account === 'in' ? p : f.account === 'wait' ? { page: 'account', wait: true } : home;
      case 'cards': { const n = f.cards(p.sec); return n ? { page: 'cards', sec: p.sec, card: Math.min(p.card, n) } : home; }
      case 'story': { const n = f.story(p.sec); return n ? { page: 'story', sec: p.sec, card: Math.min(p.card, n) } : home; }
      case 'run': case 'done': {
        const live = f.live, as = address({ ...p, page: 'run' });
        if (live && live.address === as && live.id === f.entry && !!live.over === (p.page === 'done')) return p;
        if (p.page === 'run' && p.mode === 'try' && f.kind(p.kind)) return { ...p, fresh: true };
        return home;
      }
      default: return home;
    }
  }

  S.address = address;
  S.readAddress = readAddress;
  S.signInReply = signInReply;
  S.resolveAddress = resolveAddress;
})(typeof globalThis !== 'undefined' ? globalThis : this);
