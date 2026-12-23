/* Shilov game interface: the Path, Lessons, Puzzles, the sheet, saving. */
{
  'use strict';
  const S = window.Shilov;
  const app = document.getElementById('app');
  const LS = 'shilov-linear-algebra-v1', OLD_LS = 'shilov-v1'; // OLD_LS: the name before the repo was renamed
  // Every built Lesson's section, in book order. Each chapter's own come from S.chapterSecs(ch).
  const BUILT_SECS = S.LESSONS.filter(l => !l.later).map(l => l.sec);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const neg = S.html.neg;

  // leaving: false, or the question "Leave this run?" asked by its ✕ ('x') or by Back or Forward ('moved').
  let view = 'home', base = 'home', chap = 1, run = null, cur = null, intro = null, sheet = null, wipe = false, bkmsg = '', starHelp = false, pathHelp = false, streakHelp = false, leaving = false;
  let downloads = null; // the artifact's file-saving permission, when the page runs on claude.ai
  let db = null, uid = null, where = 'device', writing = false, again = false, timer = null;
  let cloud = null, notice = ''; // cloud: Google sign-in through Supabase, on the public site only
  let menu = false, codeErr = '', acct = null; // the account menu, the sign-in code's error, the Account page's state
  const freshSetup = () => ({ enroll: null, busy: false, failed: false, err: '' });
  let setup = freshSetup(); // setting up the first app, at the door
  const inClaude = !!(window.claude && window.claude.use);
  /* The address (js/route.js, and "addresses" below). routed: this page keeps the browser's history. starting:
     sign-in is still starting, so a sign-in reply in the address may not be read yet. lagging: a page opened while
     the address had to wait for that. accountWait: the Account page's address waits to know who is signed in.
     seen: the last move handled. runs: counts runs, to tell their history steps apart. */
  const routed = !inClaude && !!(window.history && history.pushState);
  const cfg0 = window.SHILOV_SUPABASE;
  let starting = !inClaude && !!(cfg0 && cfg0.url && cfg0.anonKey), lagging = false, accountWait = false, seen = '', runs = 0;
  // Progress in this browser, and every way it is replaced (js/store.js). Each save also goes to the account.
  let localStore; try { localStore = window.localStorage; } catch (e) { localStore = { getItem() { return null; }, setItem() { throw e; }, removeItem() {} }; }
  const store = S.deviceStore({ storage: localStore, key: LS, oldKey: OLD_LS, onSave: () => { if (db && uid) { clearTimeout(timer); timer = setTimeout(push, 1200); } if (cloud) cloud.queue(); paintWarn(); } });
  // Inside Claude: the account copy's path. The old one is read only when the new one has nothing yet.
  const DOC = id => 'data/users/' + id + '/shilov-linear-algebra', OLD_DOC = id => 'data/users/' + id + '/shilov';

  // ---------- saving ----------
  const save = () => store.save();
  async function push() {
    if (writing) { again = true; return; }
    writing = true;
    try { await db.doc(DOC(uid)).set(JSON.parse(JSON.stringify(store.state))); where = 'account'; }
    catch (e) { if (e && e.code === 'unavailable') setTimeout(push, 2500 + Math.random() * 2500); else where = 'device'; }
    writing = false;
    if (again) { again = false; push(); }
    paintWhere();
  }
  async function connect() {
    if (!inClaude) return connectCloud();
    window.claude.use('downloads').then(d => { downloads = d; }, () => {});
    try {
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!d || !u) return;
      const id = await u.id();
      if (!id) return;
      db = d; uid = id;
      const slow = new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000));
      let snap = await Promise.race([db.doc(DOC(uid)).get(), slow]);
      if (!snap.exists) snap = await Promise.race([db.doc(OLD_DOC(uid)).get(), slow]);
      const remote = snap.exists ? snap.data() : null;
      if (remote && S.validState(remote) && (remote.savedAt || 0) > (store.state.savedAt || 0)) {
        store.adopt(remote);
        if (view === 'home' || view === 'chapter') render();
      } else if (store.state.savedAt) push();
      where = 'account';
      paintWhere();
    } catch (e) { /* stays on this device only */ }
  }
  // On the public site: load Supabase only when js/config.js names a project.
  function connectCloud() {
    const cfg = window.SHILOV_SUPABASE;
    if (!cfg || !cfg.url || !cfg.anonKey) return;
    setTimeout(started, 10000); // in case Supabase never says: the address can't wait on it for ever
    // Back from Google with its reply in the #fragment: take it, and clear it from the address before anything
    // else can read it or it lands in the history.
    let tab = null;
    try { tab = window.sessionStorage; } catch (e) { tab = null; }
    const reply = cfg.googleClientId && tab ? S.googleReturn(location.hash, tab) : null;
    if (reply) history.replaceState(null, '', location.pathname + location.search);
    const google = cfg.googleClientId && tab && window.crypto && window.crypto.subtle
      ? { clientId: cfg.googleClientId, redirect: location.origin + location.pathname, storage: tab, crypto: window.crypto, go: url => location.assign(url) }
      : null;
    const js = document.createElement('script');
    js.src = S.SUPABASE_JS; js.integrity = S.SUPABASE_SRI; js.crossOrigin = 'anonymous';
    js.onload = () => {
      try {
        const client = window.supabase.createClient(cfg.url, cfg.anonKey);
        cloud = S.cloudSync(client, {
          get: () => store.state,
          set: next => { store.adopt(next); if (view === 'home' || view === 'chapter' || view === 'backup') render(); },
          // Progress this browser holds for another account is set aside, never merged into this one. When that
          // can't be done safely the store says no, and cloud.js signs the account out again.
          claim: id => {
            const was = store.owner(), ok = store.claim(id);
            if (!ok) notice = 'Couldn’t set aside the progress in this browser from the account signed in before, so you weren’t signed in. Free some space in your browser, or save a backup file, then try again.';
            else if (was && was !== id && view !== 'puzzle') render();
            return ok;
          },
          changed: paintWhere,
          // Signed out from elsewhere (another device, or a session that couldn't be renewed): as Sign out does,
          // a safety copy of this browser's progress, then a fresh start. The account already has the progress.
          ended: () => {
            store.signOut(); menu = false;
            const away = view !== 'home' && view !== 'chapter';
            view = 'home'; run = null; cur = null; sheet = null; render();
            if (away) moved('replace');
          },
          google
        });
        paintWhere();
        cloud.finish(reply);
      } catch (e) { cloud = null; started(); }
    };
    js.onerror = () => { notice = 'Sign-in is unavailable right now. Progress still saves in this browser.'; started(); paintWhere(); };
    document.head.appendChild(js);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && cloud && cloud.user) cloud.flush(); });
    /* Signed out on another device: this one checks when the game comes back into view, and every few minutes
       while it is on screen, so it doesn't stay signed in for up to an hour (cloud.js, recheck). */
    let rechecked = 0;
    const recheck = () => {
      if (document.hidden || !cloud || !cloud.user || Date.now() - rechecked < 10000) return;
      rechecked = Date.now();
      cloud.recheck().then(out => { if (out) { menu = false; paintWhere(); } }, () => {}); // the sign-in button comes back
    };
    document.addEventListener('visibilitychange', recheck);
    window.addEventListener('focus', recheck);
    setInterval(recheck, 5 * 60000);
  }
  const signedIn = () => where === 'account' || !!(cloud && cloud.user);
  /* A lasting bar when progress made here isn't being kept: a newer version's save in the account or in this
     browser, or a browser that can't save while nothing else holds the progress. Empty when all is well. */
  function warnText() {
    const held = (cloud && cloud.user && cloud.status === 'saved') || (inClaude && where === 'account');
    if (cloud && !cloud.user && cloud.status === 'failed') return 'Signing in with Google didn’t work. Try again; your progress is safe in this browser.';
    if (cloud && cloud.user && cloud.status === 'newer') return 'A newer version of the game saved to your account, so this page won’t change it. Reload the page to update; what you play here stays in this browser.';
    if (store.problem === 'newer') return 'A newer version of the game saved your progress in this browser. Reload the page to update' + (held ? '.' : ': until then, what you play here isn’t saved.');
    if ((store.problem === 'unsafe' || store.saveFailed) && !held) return 'This browser can’t save right now, so what you play will be lost when you close the page. ' + (cloud && !cloud.user ? 'Sign in, or save a backup file.' : 'Save a backup file to keep it.');
    return '';
  }
  const warnHTML = () => { const t = warnText(); return `<div class="warnbar" id="warn" role="status"${t ? '' : ' hidden'}>${esc(t)}</div>`; };
  function paintWarn() { const w = document.getElementById('warn'); if (w) { const t = warnText(); w.textContent = t; w.hidden = !t; } }
  // The top bar's account corner, repainted when signing in or saving changes it. Arriving at or leaving the door
  // (two-step's code, or setting up a first app), or leaving the Account page, needs the whole page drawn again.
  const doorNow = () => (cloud ? (cloud.needsCode ? 'code' : cloud.needsSetup ? 'setup' : '') : '');
  function paintWhere() {
    const me = document.getElementById('me');
    if (me) me.innerHTML = meHTML();
    paintWarn();
    if (starting && cloud && cloud.ready) started();
    const shown = document.querySelector('[data-door]');
    if (doorNow() !== (shown ? shown.dataset.door : '')) { render(); return awaitAccount(); }
    if (view === 'account' && !(cloud && cloud.user)) { view = 'home'; render(); return moved('replace'); }
    awaitAccount();
  }
  const CARET = '<svg class="caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M0 0h10L5 6z" fill="currentColor"/></svg>'; // marks every button that opens a popup or menu
  const initials = n => (n || '?').split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const G = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="currentColor" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="currentColor" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="currentColor" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  function meHTML() {
    if (!cloud) return inClaude ? '' : notice ? `<span class="note">${esc(notice)}</span>` : '';
    // One button: Google makes the account on the first sign-in, so there is no separate sign-up.
    if (!cloud.user) return `<button class="gbtn" data-act="signin" aria-label="Continue with Google">${G}<span class="long">Continue with Google</span><span class="short">Sign in</span></button>`;
    const nm = cloud.name(), st = notice ? 'note' : cloud.status === 'saving' ? 'saving' : cloud.status === 'error' ? 'err' : cloud.status === 'newer' ? 'newer' : 'ok';
    const sync = notice || { saving: 'Saving…', err: 'Offline. Progress is safe in this browser and saves when you’re back.', newer: 'A newer version saved to your account. Reload the page to update.', ok: 'Progress saved to your account', note: '' }[st];
    return `<button class="avbtn" data-act="menu" aria-haspopup="menu" aria-expanded="${menu}" aria-label="Profile, ${esc(nm)}" title="Profile"><span class="av" data-bg="${tier()}">${esc(initials(nm))}</span><span class="nm">${esc(nm.split(' ')[0])}</span>${CARET}</button>
      ${menu ? `<div class="menu" role="menu"><div class="who"><span class="av" data-bg="${tier()}">${esc(initials(nm))}</span><span><b>${esc(nm)}</b><small>${esc(cloud.email())}</small></span></div>
        <p class="sync ${st === 'newer' ? 'err' : st}">${esc(sync)}</p><hr>
        <button role="menuitem" data-act="account">Account and security</button>
        <button role="menuitem" data-act="backup">Backup</button>
        <button role="menuitem" data-act="signout">Sign out</button></div>` : ''}`;
  }
  // The speaker in the top bar: sound effects and music on or off (js/sound.js), kept in this browser.
  const SPK = '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>';
  /* Two buttons: the speaker for sound effects, the music notes for music (js/sound.js). Music plays only in the
     game installed as an app, so in a browser tab the notes are greyed and say so. */
  const NOTES = '<path d="M9 17V5l10-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="17" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15" r="2.5" fill="currentColor"/>';
  const SLASH = '<path d="M3 3l18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  function soundHTML() {
    const on = S.sound.on(), app = S.sound.app(), mus = app && S.sound.musicOn();
    const speaker = `<button class="snd" data-act="sound" aria-pressed="${on}" aria-label="Sound effects" title="${on ? 'Sounds on' : 'Sounds off'}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${SPK}${on
      ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg></button>`;
    const notes = app
      ? `<button class="snd" data-act="music" aria-pressed="${mus}" aria-label="Music" title="${mus ? 'Music on' : 'Music off'}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${NOTES}${mus ? '' : SLASH}</svg></button>`
      : `<button class="snd na" data-act="getapp" aria-label="Music plays in the app. Get the app" title="Music plays in the app"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${NOTES}${SLASH}</svg></button>`;
    const tip = S.sound.tip() ? `<span class="sndtip" role="note"><span>Turn on music by clicking the music icon</span><button class="x" data-act="sndtip" aria-label="Close" title="Close">✕</button></span>` : '';
    return `<span class="sndw">${speaker}${notes}${tip}</span>`;
  }
  function topHTML() {
    const crumb = { chapter: S.chapterName(chap), backup: 'Backup', account: 'Account', app: 'Get the app' }[view], p = prestige();
    return `<header class="top"><div class="topin"><div class="tside">
      <button class="brand" data-act="home" aria-label="Home" title="Home"><svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.6" class="on"/><rect x="12.5" y="4" width="7" height="7" rx="1.6"/><rect x="21" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="12.5" width="7" height="7" rx="1.6"/><rect x="12.5" y="12.5" width="7" height="7" rx="1.6" class="on"/><rect x="21" y="12.5" width="7" height="7" rx="1.6"/><rect x="4" y="21" width="7" height="7" rx="1.6"/><rect x="12.5" y="21" width="7" height="7" rx="1.6"/><rect x="21" y="21" width="7" height="7" rx="1.6" class="on"/></svg></button>
      ${crumb ? `<span class="crumb" aria-hidden="true">›</span><span class="crumb">${crumb}</span>` : ''}</div><button class="name" data-act="home" aria-label="Shilov Puzzles, home">Shilov Puzzles</button><div class="tside end">
      ${soundHTML()}<button class="pill" data-act="stars" aria-haspopup="dialog" aria-label="${p.got} stars, ${p.now.name} prestige. How stars work" title="How stars work"><b data-tier="${p.now.id}"><i>★</i>${p.got}</b><span>${p.now.name}</span>${CARET}</button>
      <div class="me" id="me">${meHTML()}</div></div></div></header>${warnHTML()}`;
  }
  // Two-step sign-in, at the door: Google said yes; now the code from the authenticator app.
  function codeHTML() {
    return `<div class="modal" data-door="code"><div class="in" role="dialog" aria-modal="true" aria-labelledby="c2t"><h3 id="c2t">Enter your code</h3>
      <p class="note">Signed in as ${esc(cloud.email())}. Type the 6-digit code for Shilov Puzzles from your authenticator app, main or spare.</p>
      <input id="code2" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" aria-label="6-digit code">
      <p class="err" role="alert">${esc(codeErr)}</p>
      <div class="row"><button class="btn ghost" data-act="signout">Sign out</button><button class="btn pri" data-act="code2">Continue</button></div></div></div>`;
  }

  // Adding an app: scan its QR code (or type its key), then type its first code. ids name the QR image, the code
  // box and the button's action, so the door and the Account page can each show one.
  function stepsHTML(en, ids, label) {
    return `<ol class="steps">
        <li><b>Scan this</b> with an authenticator app, such as Google Authenticator, Microsoft Authenticator or 1Password.
          <span class="qr"><img id="${ids.qr}" alt="QR code for your authenticator app" width="176" height="176"></span>
          <span class="note">Can’t scan? Type this key instead: <code>${esc(en.secret.replace(/(.{4})/g, '$1 ').trim())}</code></span></li>
        <li><b>Type the 6-digit code</b> the app now shows for Shilov Puzzles.
          <span class="codein"><input id="${ids.code}" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" aria-label="6-digit code"><button class="btn pri" data-act="${ids.act}">${label}</button></span></li></ol>`;
  }
  // Two-step sign-in is required: an account with no app yet sets one up here, after Google, before anything else.
  function setupHTML() {
    const body = setup.enroll ? stepsHTML(setup.enroll, { qr: 'qr2', code: 'setup-code', act: 'setup-ok' }, 'Turn on')
      : setup.failed ? '<div class="row"><button class="btn" data-act="setup-retry">Try again</button></div>' : '<p class="note">Getting your QR code…</p>';
    return `<div class="modal" data-door="setup"><div class="in" role="dialog" aria-modal="true" aria-labelledby="s2t"><h3 id="s2t">Set up two-step sign-in</h3>
      <p class="note">Every account signs in with Google, then a 6-digit code from an app on your phone. Set it up once for ${esc(cloud.email())}: your Google account alone won’t open your progress.</p>
      ${body}<p class="err" role="alert">${esc(setup.err)}</p>
      <div class="row"><button class="btn ghost" data-act="signout">Sign out</button></div></div></div>`;
  }
  function startSetup() {
    if (setup.enroll || setup.busy || setup.failed) return;
    setup.busy = true;
    cloud.enroll().then(x => { setup.busy = false; setup.enroll = x; render(); },
      () => { setup.busy = false; setup.failed = true; setup.err = 'Couldn’t start setting it up. Check your connection and try again.'; render(); });
  }

  // ---------- the Account page: who you are, two-step sign-in, other devices ----------
  function openAccount() {
    view = 'account'; menu = false; acct = { factors: null, enroll: null, removing: null, err: '', msg: '' };
    render(); loadFactors();
  }
  function loadFactors() {
    cloud.factors().then(f => { acct.factors = f; render(); },
      () => { acct.factors = []; acct.err = 'Couldn’t load your two-step settings. Check your connection and open this page again.'; render(); });
  }
  function accountHTML() {
    const nm = cloud.name(), f = acct.factors, on = !!(f && f.length);
    const date = x => new Date(x).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    let two;
    if (f === null) two = '<p class="note">Loading…</p>';
    else if (acct.enroll) two = stepsHTML(acct.enroll, { qr: 'qr', code: 'enroll-code', act: 'enroll-ok' }, on ? 'Add it' : 'Turn on') + `
      <button class="btn ghost" data-act="enroll-cancel">Cancel</button>`;
    // The first app set up is the main one and stays; spares can be removed. Two-step sign-in can't be turned off.
    else if (on) two = `<p class="state on">On. Signing in asks for a code from one of these apps.</p>
      <ul class="devs">${f.map((x, i) => `<li><span><b>${i === 0 ? 'Main app' : 'Spare app' + (f.length > 2 ? ' ' + i : '')}</b><small>Added ${date(x.created_at)}${i === 0 ? ' · can’t be removed' : ''}</small></span>
        ${i === 0 ? '' : `<button class="btn ghost sm" data-act="unenroll" data-id="${esc(x.id)}">${acct.removing === x.id ? 'Press again to remove' : 'Remove'}</button>`}</li>`).join('')}</ul>
      ${f.length === 1 ? '<p class="note"><b>Add a spare.</b> Lose your only device with the app and you can’t sign in. A second one, such as a password manager, keeps you in.</p>' : ''}
      <button class="btn" data-act="enroll">Add a spare device</button>`;
    else two = `<p class="state">Off.</p>
      <p class="note">Every account needs an authenticator app. Set one up to finish.</p>
      <button class="btn pri" data-act="enroll">Set it up</button>`;
    return `<div class="scroll"><div class="wrap narrow acct">
      <div class="card who"><span class="av xl" data-bg="${tier()}">${esc(initials(nm))}</span><div><h2>${esc(nm)}</h2>
        <p class="note">${esc(cloud.email())} · signed in with Google</p></div></div>
      <div class="card"><h2>Two-step sign-in</h2>${two}<p class="err" role="alert">${esc(acct.err)}</p></div>
      <div class="card"><h2>Other devices</h2><p class="note">Signed in on a computer you no longer use? This signs out every other session while keeping this one signed in.</p>
        <button class="btn" data-act="others">Sign out on other devices</button><p class="note msg" role="status">${esc(acct.msg)}</p></div>
      <div class="card"><h2>Sign out</h2><p class="note">This saves your progress to your account and then clears this browser, so whoever plays next starts fresh.</p>
        <button class="btn ghost" data-act="signout">Sign out</button></div>
    </div></div>`;
  }

  // ---------- helpers ----------
  const today = () => S.dayKey();
  const lessonOf = sec => S.LESSONS.find(l => l.sec === sec);
  const done = sec => !!(store.state.lessons[sec] && store.state.lessons[sec].done);
  // A Lesson opens when the one before it is done and, if a unit ended there, its Unit review is done too.
  // A Lesson already done stays open, so saves from before Unit reviews gated anything lose nothing.
  // A chapter opens when the built chapter before it is finished: every Lesson done and, if it has one, its Chapter review.
  // One already started stays open, so a save from before the Chapter review gated anything loses nothing.
  const unitReviewAfter = sec => S.REVIEWS.find(r => r.type === 'unit' && r.after === sec);
  // Chapters stand in the book's order in S.CHAPTERS: the Appendix, 'A', comes after Chapter 11.
  const chapterAt = ch => S.CHAPTERS.findIndex(c => c.ch === ch), builtChapters = list => list.map(c => c.ch).filter(c => S.chapterSecs(c).length);
  const chapterBefore = ch => builtChapters(S.CHAPTERS.slice(0, chapterAt(ch))).pop();
  const chapterReview = ch => S.chapterReviews(ch).find(r => r.type === 'chapter');
  const chapterFinished = ch => { const r = chapterReview(ch); return S.chapterSecs(ch).every(done) && (!r || done(r.id)); };
  const chapterAfter = ch => builtChapters(S.CHAPTERS.slice(chapterAt(ch) + 1))[0];
  const wholeReview = ch => (chapterInfo(ch).name ? `${chapterInfo(ch).name} review` : 'Chapter review');
  const theChapter = ch => (chapterInfo(ch).name ? `the ${chapterInfo(ch).name}` : `Chapter ${ch}`); // inside a sentence
  const chapterOpen = ch => { const before = chapterBefore(ch); return !before || chapterFinished(before) || S.chapterSecs(ch).some(done); };
  const unlocked = sec => {
    const secs = S.chapterSecs(S.chapterOf(sec)), i = secs.indexOf(sec), prev = secs[i - 1];
    if (i <= 0) return i === 0 && chapterOpen(S.chapterOf(sec));
    const r = unitReviewAfter(prev);
    return done(prev) && (!r || done(r.id) || done(sec));
  };
  const reviewOpen = r => done(r.after) && (!r.needs || done(r.needs));
  // The first thing on a chapter's path not yet done that you can play: a Lesson or a review.
  function nextStep(ch = chap) {
    const secs = S.chapterSecs(ch);
    for (const l of secs.map(lessonOf)) {
      if (!done(l.sec) && unlocked(l.sec)) return { lesson: l };
      // A Unit review skipped in an older save no longer blocks anything once the Lesson after it is done.
      const past = secs[secs.indexOf(l.sec) + 1], r = S.chapterReviews(ch).filter(r => r.after === l.sec)
        .find(r => !done(r.id) && reviewOpen(r) && !(r.type === 'unit' && past && done(past)));
      if (r) return { review: r };
    }
    return null;
  }
  const openSecs = ch => S.chapterSecs(ch).filter(unlocked);
  const secKinds = sec => S.KINDS.filter(k => k.sec === sec);
  // Kinds whose Lesson is built, and any kind waiting for a Lesson (as §4.7's old change of basis waited for §5.5)
  // whose stars were earned before it moved: those stars still count.
  const builtKinds = () => S.KINDS.filter(k => BUILT_SECS.includes(k.sec) || S.stars(store.state, k) > 0);
  const chapterKinds = ch => S.KINDS.filter(k => S.chapterSecs(ch).includes(k.sec));
  const chapterInfo = ch => S.CHAPTERS.find(c => c.ch === ch);
  const wholeName = () => `Whole ${chapterInfo(chap).name || 'chapter'}`;
  const starRow = k => { const n = Math.min(S.stars(store.state, k), k.levels); return '★'.repeat(n) + '☆'.repeat(k.levels - n); };
  const pagesH = p => (p.includes('–') ? 'pages ' : 'page ') + p; // a section can be on a single page
  function fieldLabel(f) {
    if (f === 'det') return 'det';
    if (f === 'tr') return 'trace';
    if (f === 'Lx') return '<i>L</i>(<b>x</b>)';
    const lt = /^(L|T)(\d)(\d)?(\d)?$/.exec(f); // Chapter 5: a form's old coefficient l₁, or a tensor's new component T₁′₂′ or T₁′₁′₁′
    if (lt) return lt[1] === 'L' ? `<i>l</i><sub>${lt[2]}${lt[3] || ''}</sub>` : `<i>T</i><sub>${[lt[2], lt[3], lt[4]].filter(Boolean).map(d => d + '′').join('')}</sub>`;
    const ch5 = { tr2: 'tr <i>A</i>²', Txx: '<i>T<sub>ij</sub></i>ξ<sup><i>i</i></sup>ξ<sup><i>j</i></sup>' }[f];
    if (ch5) return ch5;
    const c5 = /^(C|mu|nu|An)(\d)(\d)?$/.exec(f); // a coefficient c₁ (the plain c1 is ξ₁), μ₁, ν₁, or an entry (A¹⁰)₁₂
    if (c5) return c5[1] === 'C' ? `<i>c</i><sub>${c5[2]}</sub>` : c5[1] === 'mu' ? `μ<sub>${c5[2]}</sub>` : c5[1] === 'nu' ? `ν<sub>${c5[2]}</sub>` : `(<i>A</i><sup>10</sup>)<sub>${c5[2]}${c5[3]}</sub>`;
    // §5.6's index notation: c1u2 is c₁², a lower index then an upper one; yu2 is y² with an upper index only.
    const ul = /^([a-z])(\d)?u(\d)$/.exec(f);
    if (ul) return `<i>${ul[1]}</i>${ul[2] ? `<sub>${ul[2]}</sub>` : ''}<sup>${ul[3]}</sup>`;
    if (f === 'N') return '<i>N</i>';
    const ph = /^ph(\d)?$/.exec(f); // Chapter 8: an angle φ, or φ₁ in a triangle
    if (ph) return `φ${ph[1] ? `<sub>${ph[1]}</sub>` : ''}`;
    if (f === 'Mc') return '<span class="ov"><i>M</i></span>';
    const dj = /^([Dl])(\d)$/.exec(f);
    if (dj) return `${dj[1] === 'D' ? '<i>D</i>' : 'λ'}<sub>${dj[2]}</sub>`;
    const mc = /^([MAabcfghkpqrstx])(\d)(\d)$/.exec(f); // a minor, a cofactor, or a matrix entry such as a₁₂, b₁₂ or p₁₂
    if (mc) return `<i>${mc[1]}</i><sub>${mc[2]}${mc[3]}</sub>`;
    const m = /^x(\d)$/.exec(f);
    if (m) return `<i>x</i><sub>${m[1]}</sub>`;
    // Chapter 2: components ξ and η (and Chapter 5's τ), coefficients α, β, γ, and any letter with a number, such as w₁ or k₂.
    const greek = { la: 'λ', al: 'α', be: 'β', ga: 'γ', xi: 'ξ', mu: 'μ', si: 'σ', ta: 'τ', del: 'δ', Del: 'Δ' }[f];
    if (f === 'dim') return 'dim';
    if (greek) return greek;
    const gd = /^(al|be|de|ep)(\d)(u2)?$/.exec(f); // α₁ in Jacobi’s method (Chapter 7), β₁ in a projection (Chapter 8), a corner minor δ₁, or ε₁; al1u2 is α₁²
    if (gd) return `${{ al: 'α', be: 'β', de: 'δ', ep: 'ε' }[gd[1]]}<sub>${gd[2]}</sub>${gd[3] ? '²' : ''}`;
    const g = /^([cht])(\d)$/.exec(f);
    if (g) return `${{ c: 'ξ', h: 'η', t: 'τ' }[g[1]]}<sub>${g[2]}</sub>`;
    const ld = /^([a-z])(\d)$/.exec(f);
    return ld ? `<i>${ld[1]}</i><sub>${ld[2]}</sub>` : `<i>${esc(f)}</i>`;
  }

  // ---------- the board ----------
  // Wide screens put the question beside a side panel; the board sizes itself to the question's column.
  const wide = () => window.innerWidth >= 960;
  const colW = () => wide() ? Math.min(window.innerWidth, 1180) - 380 - 80 : Math.min(window.innerWidth, 592);
  function boardHTML(b, o = {}) {
    if (!b) return '';
    const n = b.n, mine = o.marks || new Set(), fixed = new Set((b.fixed || []).map(([r, c]) => r + ',' + c));
    const circ = new Set((b.circles || []).map(([r, c]) => r + ',' + c));
    const size = Math.min(wide() ? 76 : 68, Math.floor((colW() - 32 - 52 - 40) / n)); // gutters, board frame, card padding
    const fs = Math.round(size * (b.sym ? 0.34 : 0.4));
    let cells = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const k = r + ',' + c, cls = 'cell' + (circ.has(k) || mine.has(k) ? ' on' : '') + (fixed.has(k) ? ' fx' : '') + (b.dim && (b.dim.r === r || b.dim.c === c) && !circ.has(k) ? ' dim' : '');
      const inner = `<span class="lab">${b.cells[r][c]}</span>`;
      cells += o.tap ? `<button class="${cls}" data-act="cell" data-r="${r}" data-c="${c}" aria-label="row ${r + 1}, column ${c + 1}">${inner}</button>` : `<div class="${cls}">${inner}</div>`;
    }
    let svg = '';
    if (b.segs && b.segs.length) {
      const R = 0.37;
      svg = `<svg viewBox="0 0 ${n} ${n}" preserveAspectRatio="none" aria-hidden="true">` + b.segs.map(([[r1, c1], [r2, c2]]) => {
        const x1 = c1 + 0.5, y1 = r1 + 0.5, x2 = c2 + 0.5, y2 = r2 + 0.5, d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return `<line x1="${x1 + ux * R}" y1="${y1 + uy * R}" x2="${x2 - ux * R}" y2="${y2 - uy * R}"/>`;
      }).join('') + '</svg>';
    }
    const bars = b.bars === 'det' ? 'bars' : 'bars mat';
    return `<div class="boardwrap"><div class="board"><div class="${bars}"><div class="grid" style="--n:${n};--c:${size}px;--fs:${fs}px">${cells}${svg}</div></div></div></div>`;
  }

  // ---------- home: the book ----------
    const coverKinds = r => S.KINDS.filter(k => r.covers.includes(k.sec));
    const span = r => r.covers.length > 1 ? `§${r.covers[0]}–§${r.covers[r.covers.length - 1]}` : `§${r.covers[0]}`; // a one-Lesson unit shows one section
  /* Prestige: the colour of all your stars, set by how many you have in the whole book. A fixed ladder whose steps
     widen as it climbs. The gems go once round the colour wheel: deep red, coral red, yellow, green, ice blue, deep
     blue, violet; then Rainbow, every colour at once, at 1,700: most of the stars the whole book holds,
     so it can be reached with some still missing. The book has 1916 stars: Chapter 1's 198, Chapter 2's 154, Chapter 3's 134, Chapter 4's 198, Chapter 5's 132, Chapter 6's 176, Chapter 7's 198, Chapter 8's 176, Chapter 9's 88, Chapter 10's 154, Chapter 11's 176 and the Appendix's 132. Rainbow is the goal, so the stars in How stars work are drawn in it too. */
  const LADDER = [['Stone', 0], ['Ruby', 100], ['Topaz', 200], ['Citrine', 400], ['Jade', 600], ['Diamond', 800],
    ['Sapphire', 1100], ['Amethyst', 1400], ['Rainbow', 1700]];
  const prestiges = () => LADDER.map(([name, at]) => ({ name, at, id: name.toLowerCase() }));
  function prestige() {
    const list = prestiges(), got = S.mastery(store.state, builtKinds()).got;
    let i = 0; while (i + 1 < list.length && got >= list[i + 1].at) i++;
    return { got, list, now: list[i], next: list[i + 1] || null, i };
  }
  const tier = () => prestige().now.id;
  // A node's stars, shown beside its title: earned out of possible, in your prestige colour.
  const starTag = m => `<span class="sc${m.got ? '' : ' none'}" title="${m.got} of ${m.of} stars">★ ${m.got}<small>/${m.of}</small></span>`;
  function homeHTML() {
    const d = store.state.days[today()] || { ms: 0, solved: 0 };
    const rv = S.dailyReview(store.state), puzzles = n => `${n} puzzle${n === 1 ? '' : 's'}`;
    // The day's share of the Mistakes queue, never the whole backlog.
    const review = rv.todo ? `<button class="btn due wide" data-act="mistakes">Today’s review: ${puzzles(rv.todo)}</button>`
      : rv.did ? `<span class="note">Today’s review is done</span>${rv.more ? `<button class="btn sm" data-act="mistakes">Do ${rv.more} more</button>` : ''}`
      : '<span class="note">Nothing to review today</span>';
    // A chapter with Lessons opens its Path; the others are listed, closed.
    const chapterNode = c => {
      const secs = S.chapterSecs(c.ch), title = (c.name ? c.name + ': ' + c.title[0].toLowerCase() + c.title.slice(1) : c.title);
      if (!secs.length) return `<li class="node later"><div><span class="ring">${c.ch}</span><span><span class="t">${title}</span></span><span class="st">Not built yet</span></div></li>`;
      const all = S.mastery(store.state, chapterKinds(c.ch)), started = secs.some(done), open = chapterOpen(c.ch);
      const pp = (c.pages ? `Pages ${c.pages} <i class="sep">·</i> ` : '') + (open ? `${secs.filter(done).length} of ${secs.length} Lessons` : `Finish ${theChapter(chapterBefore(c.ch))} to open it`);
      return `<li class="node ${started ? 'open go' : open ? 'next' : 'locked'}"><button data-act="chapter" data-ch="${c.ch}"><span class="ring">${c.ch}</span><span><span class="tl"><span class="t">${title}</span>${starTag(all)}</span><span class="pp">${pp}</span><span class="mbar" title="${all.got} of ${all.of} stars"><i style="width:${all.pct}%"></i></span></span><span class="st">${started ? 'Continue' : open ? 'Start' : 'Locked'}</span></button></li>`;
    };
    return `<div class="scroll"><div class="wrap"><div class="cols">
      <header class="ph"><h1>Linear Algebra as interactive bite-size lessons.</h1></header>
      <section class="mainc"><ol class="path chapters">${S.CHAPTERS.map(chapterNode).join('')}</ol></section>
      <aside class="side">
        <div class="panel today"><span class="ptl">Today</span><span><b>${Math.round(d.ms / 60000)} min</b> · <b>${d.solved}</b> solved</span>
        ${review}
        <button class="howp" data-act="streak" aria-haspopup="dialog">Daily streak${CARET}</button></div>
        ${signedIn() ? '' : `<div class="panel bkrow"><span>${backupAge()}</span><button class="btn sm" data-act="backup">Back up</button></div>`}
        ${S.sound.app() || inClaude ? '' : `<div class="panel bkrow"><span>Play it as an app, with music</span><button class="btn sm" data-act="getapp">Get the app</button></div>`}
      </aside></div></div></div>`;
  }
  // ---------- a chapter: the path of Lessons, Unit reviews and the Chapter review ----------
  function chapterHTML() {
    const secs = S.chapterSecs(chap), info = chapterInfo(chap);
    const ns = nextStep(), nextSec = ns && ns.lesson && ns.lesson.sec;
    const node = (st, ring, title, pp, m, label, btn) => {
      const bar = m ? `<span class="mbar" title="${m.got} of ${m.of} stars"><i style="width:${m.pct}%"></i></span>` : '';
      const inner = `<span class="ring">${ring}</span><span><span class="tl"><span class="t">${title}</span>${m ? starTag(m) : ''}</span><span class="pp">${pp}</span>${bar}</span><span class="st">${label}</span>`;
      return `<li class="node ${st}">${btn ? `<button ${btn}>${inner}</button>` : `<div>${inner}</div>`}</li>`;

    };
    const lessonNode = l => {
      const st = l.later ? 'later' : done(l.sec) ? 'done' : l.sec === nextSec ? 'next' : unlocked(l.sec) ? 'open' : 'locked';
      const label = { later: 'Not built yet', done: 'Play again', next: 'Start', open: 'Open', locked: 'Locked' + CARET }[st];
      const can = st === 'done' || st === 'next' || st === 'open';
      // A locked stop opens the path rules, so it says why it is locked and what opens it.
      return node(st, l.sec, l.title, `P${pagesH(l.pages).slice(1)}`, l.later ? null : S.mastery(store.state, secKinds(l.sec)), label, can ? `data-act="lesson" data-sec="${l.sec}"` : st === 'locked' ? 'data-act="path" aria-haspopup="dialog"' : '');
    };
    // A Lesson's story joins the path once the Lesson is done. It is optional and has no stars, so it is never "next".
    const storyNode = l => (l.story && done(l.sec) ? node('done story', '✎', 'The story behind it', `Where the ideas in §${l.sec} came from. Optional, no puzzles`, null, 'Read', `data-act="story" data-sec="${l.sec}"`) : '');
    // A review has no stars of its own, so its stop shows none: the unit's header carries them.
    const reviewNode = r => {
      const rs = done(r.id) ? 'done' : ns && ns.review === r ? 'next' : reviewOpen(r) ? 'open' : 'locked';
      const pp = r.type === 'chapter' ? `Mixed puzzles from the ${wholeName().replace('Whole', 'whole')}` : `Mixed puzzles from ${span(r)}`;
      return node('review ' + r.type + ' ' + rs, r.type === 'chapter' ? '★' : '↻', r.title, pp, null,
        { done: 'Play again', next: 'Start', open: 'Open', locked: 'Locked' + CARET }[rs], rs === 'locked' ? 'data-act="path" aria-haspopup="dialog"' : `data-act="review" data-id="${r.id}"`);
    };
    // The path in units: a header with the unit's stars, then its Lessons and its Unit review on their own line.
    const group = (head, lessons, r, m, live, fin) => `<section class="ugroup${live ? '' : ' dim'}"><h2 class="uh"><b>${head}</b>${fin ? '<span class="ok">✓ Done</span>' : ''}<i class="rule"></i>${m ? starTag(m) : ''}</h2>
      <ol class="path">${lessons.map(l => lessonNode(l) + storyNode(l)).join('')}${r ? reviewNode(r) : ''}</ol></section>`;
    const units = S.chapterReviews(chap).filter(r => r.type === 'unit'), whole = S.chapterReviews(chap).find(r => r.type === 'chapter');
    const inUnit = new Set(units.flatMap(r => r.covers));
    const loose = S.LESSONS.filter(l => S.chapterOf(l.sec) === chap && !inUnit.has(l.sec));
    const nodes = units.map(r => group(`Unit ${r.unit}: ${r.name}<span class="rng">${span(r)}</span>`, r.covers.map(lessonOf), r,
      S.mastery(store.state, coverKinds(r)), unlocked(r.covers[0]), done(r.id) && r.covers.every(done))).join('') // Done: the review and every Lesson in it
      + (loose.length ? group('Later', loose, null, null, false, false) : '')
      + (whole ? group(wholeName(), [], whole, null, reviewOpen(whole) || done(whole.id), done(whole.id)) : '');
    // The chapter's own header: its Lessons done, a dot for each, and the way to the next one.
    const doneN = secs.filter(done).length;
    const dots = secs.map(s => `<i class="${done(s) ? 'd' : s === nextSec ? 'n' : ''}"></i>`).join('');
    // Two-line buttons: a small label, then the thing itself, so a long title wraps under its label.
    const go = nextSec ? `<button class="btn pri wide go" data-act="lesson" data-sec="${nextSec}"><small>Next</small><span>§${nextSec} ${lessonOf(nextSec).title}</span></button>`
      : ns ? `<button class="btn pri wide go" data-act="review" data-id="${ns.review.id}"><small>Next</small><span>${ns.review.title}</span></button>`
      : !chapterOpen(chap) ? `<button class="btn pri wide go" data-act="chapter" data-ch="${chapterBefore(chap)}"><small>First finish</small><span>${S.chapterName(chapterBefore(chap))}: ${chapterInfo(chapterBefore(chap)).title}</span></button>`
      : `<p class="lvl">${loose.length ? 'More Lessons are on the way' : `${chapterInfo(chap).name || 'Chapter'} finished`}</p>`;
    const m = S.mastery(store.state, chapterKinds(chap));
    return `<div class="scroll"><div class="wrap"><div class="cols">
      <header class="ph"><h1>${info.title}</h1><p class="sub">Shilov’s <i>Linear Algebra</i>${info.pages ? `, pages ${info.pages}` : `, ${theChapter(chap)}`}.</p></header>
      <section class="mainc">${nodes}</section>
      <aside class="side"><div class="panel chap"><b class="n">${doneN}<small> of ${secs.length}</small></b><span class="note">Lessons done</span><span class="dots" aria-hidden="true">${dots}</span>${go}
        <button class="howp" data-act="path" aria-haspopup="dialog">How the path opens up${CARET}</button></div>
        <div class="panel"><span class="ptl">${chapterInfo(chap).name ? `The ${chapterInfo(chap).name}’s` : 'This chapter’s'} stars</span>${starTag(m)}<span class="mbar"><i style="width:${m.pct}%"></i></span><span class="note">${m.pct}% mastered</span></div>
        ${secs.some(done) ? '<button class="btn wide go practice" data-act="practice"><span>Practice</span><small>Mixed puzzles from every Lesson you’ve done</small></button>' : ''}
      </aside></div></div></div>`;
  }
  function backupAge() {
    if (signedIn()) return 'Saved to your account. A backup file is optional.';
    if (!store.state.lastBackup) return 'No backup file yet';
    const days = S.daysBetween(S.dayKey(new Date(store.state.lastBackup)), today());
    return 'Last backup: ' + (days === 0 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago');
  }
  // A save in a few words: its stars, Lessons and Mistakes. Older saves are read as they would load.
  function describe(s) {
    s = S.migrate(JSON.parse(JSON.stringify(s)));
    const lessons = Object.keys(s.lessons || {}).filter(k => s.lessons[k].done && !/^R/.test(k)).length;
    const st = Object.values(s.skills).reduce((n, x) => n + x.stars, 0), mi = s.mistakes.length;
    return `${st} star${st === 1 ? '' : 's'}, ${lessons} Lesson${lessons === 1 ? '' : 's'} done${mi ? `, ${mi} Mistake${mi === 1 ? '' : 's'} waiting` : ''}`;
  }
  // The phone's share sheet (Drive, Gmail, Files…). Chrome only shares some file types, so the shared copy is a .txt.
  const shareable = () => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'x.txt', { type: 'text/plain' })] })); } catch (e) { return false; } };
  // Backup: one file out, one file in. Loading a file always adds to your progress, so nothing is ever lost.
  // Saves this browser couldn't read: kept, never part of your progress, in case a later version can read them.
  function lostHTML() {
    const lost = store.recovered(); if (!lost.length) return '';
    const when = lost.map(x => new Date(x.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })).join(', ');
    return `<p class="note lost">This browser kept ${lost.length === 1 ? 'a save' : lost.length + ' saves'} it couldn’t read (found ${esc(when)}) for a later version to try. ${lost.length === 1 ? 'It isn’t' : 'They aren’t'} part of your progress.</p>`;
  }
  /* ---------- Get the app: the game installed from the browser, in its own window, with music ----------
     The app is this website, kept by the browser as an app (manifest.webmanifest). Where the browser lets a page
     ask (Chrome, Edge, Android), the button asks; elsewhere one line says where browsers keep it. */
  let installAsk = null; // Chrome's beforeinstallprompt, kept for the Install button
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installAsk = e; if (view === 'app') render(); });
  window.addEventListener('appinstalled', () => { installAsk = null; if (view === 'app') render(); });
  // Apple keeps an app added from Safari apart from Safari's own storage; Chrome and Edge share it with the app.
  const apple = () => { const ua = navigator.userAgent || ''; return /iPhone|iPad|iPod/.test(ua) || (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\/|Firefox\//.test(ua)); };
  function appHTML() {
    if (S.sound.app()) return `<div class="scroll"><div class="wrap narrow bk ga"><h1 class="pt">You’re in the app</h1>
      <p class="lead">Turn music on or off with the music notes in the top bar.</p></div></div>`;
    return `<div class="scroll"><div class="wrap narrow bk ga"><h1 class="pt">Get the app</h1>
      <p class="lead">Install the game as an app: it opens on its own, without the browser’s tabs and address bar around it. It’s free.</p>
      <ul class="gawhy"><li><b>Soft music</b> between Lessons, only in the app</li><li><b>Opens</b> from your home screen or dock</li>${
        apple() ? `<li><b>Progress</b>: ${cloud ? 'sign in inside the app to bring it along' : 'save a backup file here and load it in the app'}</li>` : '<li><b>Same progress</b> as in this browser</li>'}</ul>
      ${installAsk ? `<div class="btns"><button class="btn pri" data-act="install">Install the app</button></div>`
        : `<p class="gahow">Open your browser’s menu and choose <b>Install</b> or <b>Add to Home Screen</b>. <span>(Firefox on a computer can’t; use Chrome, Edge or Safari.)</span></p>`}
    </div></div>`;
  }
  function backupHTML() {
    const canFile = downloads || !inClaude, canShare = shareable();
    const safe = store.offer(); // the safety copy, when adding it back would bring something
    const why = cloud && cloud.user ? `Your progress saves to your account, <b>${esc(cloud.name())}</b>, on every device where you sign in. You only need a file to carry it to a <b>different Google account</b>, or to keep a copy of your own.`
      : where === 'account' ? 'Your progress saves to your Claude account. You only need a file to carry it somewhere else, such as the game’s website, or to keep a copy of your own.'
      : cloud ? 'Your progress is only in <b>this browser</b>. Sign in on the home screen to keep it on every device. A file carries it to another browser or phone without signing in.'
      : 'Your progress is only on <b>this device</b>. A file carries it to another one.';
    return `<div class="scroll"><div class="wrap narrow bk"><h1 class="pt">Backup</h1>
      <p class="lead">${why}</p>
      <p class="now">You have ${esc(describe(store.state))}.</p>${lostHTML()}
      <div class="two">
        <div class="card"><h2>Save a file</h2><p class="note">${canFile ? 'A small file of your progress, saved to Downloads.' : 'Files can’t be saved here. Open the game at shilovpuzzles.vercel.app to save one.'}</p>
          <div class="btns">${canFile ? '<button class="btn pri" data-act="savefile">Save backup file</button>' : ''}${canShare ? '<button class="btn" data-act="share">Share…</button>' : ''}</div></div>
        <div class="card"><h2>Load a file</h2><p class="note">Adds the file’s progress to yours. Nothing is lost: you keep the best of both.</p>
          <div class="btns"><label class="btn" for="file">Choose backup file</label><input type="file" id="file" accept=".json,.txt,application/json,text/plain" hidden></div></div>
      </div>
      <p class="note msg" id="bkmsg" role="status">${bkmsg}</p>
      ${safe ? `<div class="card"><h2>Earlier progress</h2><p class="note">This device kept a copy ${esc(safe.why)}, on ${esc(new Date(safe.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}: ${esc(describe(safe.state))}.</p>
        <div class="btns"><button class="btn" data-act="safety">Add it back</button></div></div>` : ''}
      <div class="card"><h2>Start over</h2><p class="note">Erases your progress${signedIn() ? ' here and in your account' : ''}. Save a file first if you might want it back.</p>
        <button class="btn ghost" data-act="wipe">${wipe ? 'Press again to erase everything' : 'Start over'}</button></div>
      </div></div>`;
  }
  function saveFile() {
    const filename = 'shilov-linalg-backup-' + today() + '.json', data = JSON.stringify(store.state);
    const ok = () => { store.state.lastBackup = Date.now(); save(); bkmsg = 'Saved <b>' + filename + '</b> to Downloads.'; render(); };
    if (downloads) {
      downloads.save({ filename, data }).then(ok, e => {
        bkmsg = e && e.code === 'declined' ? 'Not saved.' : 'Saving didn’t work here. Open the game at shilovpuzzles.vercel.app to save a file.';
        render();
      });
      return;
    }
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = filename;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    ok();
  }
  function shareFile() {
    const filename = 'shilov-linalg-backup-' + today() + '.txt';
    const file = new File([JSON.stringify(store.state)], filename, { type: 'text/plain' });
    navigator.share({ files: [file], title: filename }).then(() => {
      store.state.lastBackup = Date.now(); save(); bkmsg = 'Shared <b>' + filename + '</b>.'; render();
    }, e => {
      if (e && e.name === 'AbortError') return; // the player closed the share sheet
      bkmsg = 'Sharing isn’t allowed here. Use Save backup file instead.'; render();
    });
  }
  // A chosen file is added at once: merging loses nothing, and a safety copy is kept first all the same.
  function loadFile(text) {
    let s = null;
    try { s = JSON.parse(text); if (!S.validState(s)) s = null; } catch (e) { s = null; }
    if (!s) bkmsg = 'That file isn’t a backup of this game.';
    else {
      if (!store.addFile(s).added) bkmsg = 'Nothing new in that file: you already have everything in it.';
      else bkmsg = `Added. You now have ${esc(describe(store.state))}.`;
    }
    render();
    const el = document.getElementById('bkmsg'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  // ---------- worked examples ----------
  // A Lesson's story (l.story) is drawn like its cards, but leads back to the path instead of on to the puzzles.
  const introCards = () => { const l = lessonOf(intro.sec); return intro.story ? l.story : l.cards; };
  function introHTML() {
    const l = lessonOf(intro.sec), cards = introCards(), c = cards[intro.i], last = intro.i === cards.length - 1;
    const back = intro.i ? '<button class="btn" data-act="cardback">Back</button>' : intro.story ? '' : '<button class="btn ghost" data-act="skip">Skip</button>';
    const on = !last ? ['cardnext', 'Next'] : intro.story ? ['up', base === 'chapter' ? 'Back to the path' : 'Back to the book'] : ['go', 'Start the puzzles'];
    return `<div class="bar"><button class="x" data-act="up" aria-label="Back to the ${base === 'chapter' ? 'path' : 'book'}">✕</button><div class="prog">${cards.map((_, i) => `<span class="${i < intro.i ? 'ok' : i === intro.i ? 'now' : ''}"></span>`).join('')}</div><span class="r">§${l.sec}</span></div>
      <div class="stage"><div class="scroll"><div class="q"><div class="tag">${intro.story ? `The story behind it · ${l.title} · Optional` : `Worked example · ${l.title} · Shilov, ${pagesH(l.pages)}`}</div>
      <div class="card"><h2>${c.title}</h2><div class="prompt">${c.html}</div>${boardHTML(c.board)}</div></div></div>
      <div class="dock"><p class="dk">Card ${intro.i + 1} of ${cards.length}</p><div class="acts">${back}
      <button class="btn pri" data-act="${on[0]}">${on[1]}</button></div></div></div>`;
  }

  // ---------- a run ----------
  // how: 'push' adds the run as a step in the history; 'replace' puts it in the cards' place, from the Lesson's cards.
  // where: what its address names (js/route.js); id tells its history steps from another run's.
  const runId = () => Date.now().toString(36) + '.' + ++runs;
  function startRun(mode, sec, review, how) {
    run = S.planRun(store.state, mode, sec, undefined, review ? review.covers : undefined, !!review && review.type === 'chapter');
    if (!run.slots.length) { run = null; return; }
    run.ch = review ? review.ch : sec ? S.chapterOf(sec) : chap; // Practice draws from the chapter it was started in
    if (review) Object.assign(run, { review: review.id, covers: review.covers.filter(x => BUILT_SECS.includes(x)) });
    const where = review ? { mode: 'review', id: review.id } : mode === 'lesson' ? { mode, sec } : { mode };
    Object.assign(run, { id: runId(), where, i: 0, used: [], results: [], stars0: S.mastery(store.state, builtKinds()).got, ms: 0 });
    next();
    moved(how);
  }
  // The developer's link, #/try/<kind id>: one puzzle of that kind.
  function tryRun(kind) {
    run = { mode: 'practice', sec: null, ch: chap, slots: [{ only: kind }], id: runId(), where: { mode: 'try', kind }, i: 0, used: [], results: [], stars0: S.mastery(store.state, builtKinds()).got, ms: 0 };
    next();
  }
  function next() {
    if (run.i >= run.slots.length) return finishRun();
    const slot = run.slots[run.i];
    const f = slot.only ? { kindId: slot.only, level: S.chooseLevel(store.state, S.byId[slot.only]), seed: S.newSeed() } : S.fillSlot(store.state, slot, S.KINDS, run.sec, run.mode === 'review' ? run.covers : run.mode === 'practice' ? S.chapterSecs(run.ch).filter(done) : openSecs(run.ch), run.used, S.newSeed());
    const inst = S.make(f.kindId, f.level, f.seed);
    cur = { f, inst, kind: S.byId[f.kindId], tries: 0, hinted: false, t0: Date.now(), marks: new Set(), a: freshAnswer(inst) };
    sheet = null; view = 'puzzle'; render();
    if (cur.kind.type === 'boss') S.sound.play('boss');
  }
  function freshAnswer(inst) {
    const t = inst.input.type;
    if (t === 'keypad') return { vals: inst.input.fields.map(() => ''), act: 0 };
    if (t === 'choice') return { sel: inst.input.multi ? [] : null };
    if (t === 'sort') return { perm: inst.input.perm.slice(), moves: [], pick: null };
    if (t === 'rooks') { const rc = Array(inst.input.n).fill(-1); inst.input.fixed.forEach(([r, c]) => { rc[r] = c; }); return { rc }; }
    if (t === 'order') return { placed: [], pool: inst.input.ids.slice() };
    if (t === 'line') return { sel: null };
    if (t === 'rows') return { M: inst.input.M.map(r => r.slice()), sgn: 1, hist: [], pick: null, mode: 'add', k: -1, vals: (inst.input.fields || []).map(() => ''), act: 0 };
    return {};
  }
  function answer() {
    const t = cur.inst.input.type, a = cur.a;
    if (t === 'keypad') return cur.inst.input.fraction || cur.inst.input.complex ? a.vals.slice() : a.vals.map(v => parseInt(v.replace('−', '-'), 10));
    if (t === 'choice') return a.sel;
    if (t === 'sort') return { moves: a.moves, final: a.perm };
    if (t === 'rooks') return a.rc;
    if (t === 'order') return a.placed;
    if (t === 'line') return a.sel;
    if (t === 'rows') return { moves: a.hist.length, M: a.M, sgn: a.sgn, vals: a.vals.map(v => parseInt(v.replace('−', '-'), 10)) };
  }
  function ready() {
    const t = cur.inst.input.type, a = cur.a;
    if (t === 'keypad' && cur.inst.input.complex) return a.vals.every(v => S.readComplex(v));
    if (t === 'keypad') return a.vals.every(v => (cur.inst.input.fraction ? /^−?\d+(\/0*[1-9]\d*)?$/ : /^−?\d+$/).test(v)); // no x/0
    if (t === 'choice') return cur.inst.input.multi ? a.sel.length > 0 : a.sel !== null;
    if (t === 'sort') return a.perm.every((v, i) => v === i); // Check only once sorted: the moves are the answer
    if (t === 'rooks') return a.rc.every(c => c >= 0);
    if (t === 'order') return a.pool.length === 0;
    if (t === 'line') return a.sel !== null;
    if (t === 'rows') return cur.inst.input.goal === 'zero' ? a.M.some(r => r.every(v => v === 0)) : a.vals.every(v => /^−?\d+$/.test(v));
  }
  function tagHTML() {
    const k = cur.kind, l = lessonOf(k.sec);
    const what = { gen: k.name, concept: 'Concept puzzle', proof: 'Proof puzzle', boss: k.name }[k.type];
    // A Boss gets a badge of its own above the line, so it can't be missed. It pops in on the puzzle's first
    // draw only: every tap redraws the screen, and the badge would pop in again each time.
    const pop = k.type === 'boss' && !cur.bossShown; if (pop) cur.bossShown = true;
    return `${k.type === 'boss' ? `<span class="bossb${pop ? ' pop' : ''}">Boss puzzle</span>` : ''}${cur.f.mistakeId ? '<b>From your mistakes</b> · ' : ''}${what} · §${k.sec} ${l ? l.title : ''}`;
  }
  function widgetHTML() {
    const inp = cur.inst.input, a = cur.a;
    if (inp.type === 'choice') {
      const cls = 'opts' + (cur.inst.pm ? ' pm' : '') + (inp.multi ? ' multi' : '');
      return `<div class="${cls}">${inp.options.map((o, i) => `<button class="opt${(inp.multi ? a.sel.includes(i) : a.sel === i) ? ' sel' : ''}" data-act="opt" data-i="${i}">${o}</button>`).join('')}</div>`;
    }
    if (inp.type === 'sort') return `<div class="tiles">${a.perm.map((v, i) => `<button class="tile${a.pick === i ? ' sel' : ''}" data-act="tile" data-i="${i}">${v + 1}</button>`).join('')}</div>
      <div class="meta"><span>Moves: <b>${a.moves.length}</b></span><button class="btn" data-act="reset">Reset</button></div>`;
    if (inp.type === 'rooks') {
      const marks = new Set(a.rc.map((c, r) => c >= 0 ? r + ',' + c : null).filter(Boolean));
      return boardHTML(cur.inst.board, { tap: true, marks }) + `<div class="meta"><span>Tap a cell to circle it. Tap again to clear.</span><button class="btn" data-act="reset">Reset</button></div>`;
    }
    if (inp.type === 'order') {
      const step = k => inp.steps[inp.ids.indexOf(k)];
      return `<ol class="placed">${a.placed.map(k => `<li><button data-act="unplace" data-k="${k}">${step(k)}<span class="grip" aria-hidden="true">⠿</span></button></li>`).join('') || '<li class="slot-empty">Tap the lines below in order. Drag a placed line to move it, or tap it to take it back.</li>'}</ol>
        ${a.pool.length ? `<div class="pool">${a.pool.map(k => `<button data-act="place" data-k="${k}">${step(k)}</button>`).join('')}</div>` : ''}`;
    }
    if (inp.type === 'rows') return rowsHTML();
    if (inp.type === 'line') return `<ol class="lines">${inp.lines.map((s, i) => `<li><button class="${a.sel === i ? 'sel' : ''}" data-act="line" data-i="${i}">${s}</button></li>`).join('')}</ol>`;
    return '';
  }
  // The row-Move board: tap a row, then another. Add puts k times the first onto the second; Swap exchanges them.
  // A board asking for the rank (goal 'rank') may be wider than tall, and is a matrix, so it has no determinant bars.
  function rowsHTML() {
    const inp = cur.inst.input, a = cur.a, n = a.M[0].length, rank = inp.goal === 'rank';
    const size = Math.min(wide() ? 70 : 60, Math.floor((colW() - 32 - 52 - 40 - 48) / n));
    const fs = Math.round(size * (Math.max(...a.M.flat().map(v => String(Math.abs(v)).length)) > 2 ? 0.32 : 0.4));
    let cells = '';
    a.M.forEach(row => { const z = row.every(v => v === 0); row.forEach(v => { cells += `<div class="cell${z ? ' z' : ''}"><span class="lab">${v < 0 ? '−' + (-v) : v}</span></div>`; }); });
    const handles = a.M.map((_, r) => `<button class="rh${a.pick === r ? ' sel' : ''}" data-act="rowpick" data-i="${r}" style="height:${size}px" aria-label="row ${r + 1}">R${r + 1}</button>`).join('');
    const k = a.k < 0 ? '−' + (-a.k) : a.k;
    const zr = a.M.findIndex(r => r.every(v => v === 0));
    const status = inp.goal === 'zero' && zr >= 0 ? `R${zr + 1} is all zeros. Press Check.` : a.pick === null
      ? (a.mode === 'add' ? 'Tap the row to add from.' : 'Tap the first of two rows to swap.')
      : (a.mode === 'add' ? `Now tap the row that gets ${k} × R${a.pick + 1} added.` : `Now tap the row to swap with R${a.pick + 1}.`);
    const factor = a.sgn < 0 && !rank ? ' · sign flipped' : '';
    return `<div class="boardwrap rm"><div class="rhs">${handles}</div><div class="board"><div class="${rank ? 'bars mat' : 'bars'}"><div class="grid" style="--n:${n};--c:${size}px;--fs:${fs}px">${cells}</div></div></div></div>
      <div class="rmbar"><div class="seg"><button class="${a.mode === 'add' ? 'on' : ''}" data-act="rmmode" data-m="add">Add</button><button class="${a.mode === 'swap' ? 'on' : ''}" data-act="rmmode" data-m="swap">Swap</button></div>
      ${a.mode === 'add' ? `<div class="kstep"><button data-act="kdown" aria-label="smaller multiplier">−</button><span>× ${k}</span><button data-act="kup" aria-label="larger multiplier">+</button></div>` : ''}</div>
      <p class="note rmst" role="status">${status}</p>
      <div class="meta"><span>Moves: <b>${a.hist.length}</b>${factor}</span><span class="two"><button class="btn" data-act="undo" ${a.hist.length ? '' : 'disabled'}>Undo</button><button class="btn" data-act="reset">Reset</button></span></div>`;
  }
  function dockHTML() {
    const inp = cur.inst.input; let pad = '';
    if (inp.fields) {
      const a = cur.a;
      const keys = inp.type !== 'rows' || a.typing;
      const frac = !!inp.fraction, cplx = !!inp.complex, ks = cplx ? ['1', '2', '3', '⌫', '4', '5', '6', '+', '7', '8', '9', '−', '0', 'i'] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].concat(frac ? ['/'] : []);
      const keyName = k => (k === '⌫' ? 'delete' : k === '−' ? 'minus' : k === '/' ? 'over: a fraction bar' : k === '+' ? 'plus' : k);
      pad = `<p class="dk whole">${cplx ? 'Complex numbers with whole parts, such as 3−2i, i or −4.' : frac ? 'Whole numbers or fractions, such as 7, −2 or 3/4. No decimals.' : 'Whole numbers only, such as 7 or −2. No fractions or decimals.'}</p><div class="fields${cplx ? ' cx' : ''}">${inp.fields.map((f, i) => `<button class="fld${a.act === i ? ' act' : ''}" data-act="field" data-i="${i}"><span class="lab">${fieldLabel(f)} =</span><span class="val">${esc(a.vals[i] || '')}</span></button>`).join('')}</div>
        ${keys ? `<div class="keys${cplx ? ' cx' : ''}">${ks.map(k => `<button class="key${k === '/' ? ' over' : cplx && k === '0' ? ' zero' : ''}" data-act="key" data-k="${k}" aria-label="${keyName(k)}">${k === 'i' ? '<i>i</i>' : k}</button>`).join('')}</div>` : `<p class="note keyhint">Tap ${fieldLabel(inp.fields[0])} = when you are ready to answer.</p>`}`;
    }
    const kb = inp.fields && wide() ? `<p class="dk">Keyboard: digits, minus${inp.complex ? ', plus, i' : inp.fraction ? ', / for a fraction' : ''}, Backspace, Tab for the next box, Enter to check.</p>` : '';
    return `<div class="dock">${pad}${kb}<div class="acts"><button class="btn" data-act="hint" ${cur.hinted ? 'disabled' : ''}>Hint</button><button class="btn pri" data-act="check" ${ready() ? '' : 'disabled'}>Check</button></div></div>`;
  }
  function puzzleHTML() {
    const marks = cur.marks, inst = cur.inst, scratch = inst.board && inst.board.scratch;
    const prog = run.slots.map((_, i) => `<span class="${i < run.results.length ? ({ 1: 'ok', 0.5: 'half', 0: 'no' }[run.results[i]] || 'no') : i === run.i ? 'now' : ''}"></span>`).join('');
    const board = inst.input.type === 'rooks' ? '' : boardHTML(inst.board, { tap: scratch, marks });
    const back = run.peek ? '' : run.prev ? '<button class="x prevq" data-act="peek" aria-label="See the last puzzle again" title="See the last puzzle again">‹</button>' : '';
    return `<div class="bar"><button class="x" data-act="up" aria-label="Leave" title="Leave">✕</button>${back}<div class="prog">${prog}</div><button class="r stars" data-act="stars" aria-haspopup="dialog" aria-label="${S.stars(store.state, cur.kind)} of ${cur.kind.levels} stars. How stars work" title="How stars work"><span data-tier="${tier()}">${starRow(cur.kind)}</span>${CARET}</button></div>
      <div class="stage"><div class="scroll"><div class="q"><div class="tag">${tagHTML()}</div><div class="prompt">${inst.prompt}</div>
      ${cur.hinted ? `<div class="hintbox">${inst.hint}</div>` : ''}${board}${scratch ? '<p class="note scratch">Optional: tap entries to circle them as you work. Circles are never checked.</p>' : ''}${widgetHTML()}</div></div>
      ${dockHTML()}</div>${leaving ? leaveHTML() : sheet ? sheetHTML() : ''}`;
  }

  // ---------- checking ----------
  function check() {
    if (!ready() || (sheet && sheet.kind !== 'retry')) return;
    const res = cur.inst.check(answer());
    if (res.ok) return finish(true, '');
    if (cur.tries === 0) { cur.tries = 1; sheet = { kind: 'retry', why: res.why }; S.sound.play('wrong'); return render(); }
    finish(false, res.why);
  }
  function finish(solved, why) {
    const was = prestige().i;
    const score = !solved || cur.hinted ? 0 : cur.tries === 0 ? 1 : 0.5;
    const ms = Math.min(Date.now() - cur.t0, 4 * 60000);
    const rec = S.record(store.state, cur.kind, { level: cur.f.level, seed: cur.f.seed, score, failed: !solved, mistakeId: cur.f.mistakeId });
    const day = store.state.days[today()]; day.ms += ms; run.ms += ms;
    run.results.push(score);
    save();
    const steps = solved ? null : cur.inst.walk(answer());
    sheet = { kind: 'done', solved, score, why, rec, steps, step: 0 };
    const p = prestige(), up = p.i > was;
    S.sound.play(up ? 'prestige' : solved ? 'correct' : 'wrong');
    render();
    if (up) prestigeUp(p.now);
  }
  /* Reaching a new prestige: the new gem's star grows in the middle of the screen over a see-through layer, rings
     spread out from it and its name appears, with its own sound; then it all fades by itself. A tap ends it early.
     It sits outside #app, so a render underneath doesn't cut it short. */
  function prestigeUp(t) {
    const old = document.querySelector('.pup'); if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'pup'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="pup-c"><span class="pup-r" aria-hidden="true"></span><span class="pup-r r2" aria-hidden="true"></span><b class="pup-s" data-tier="${t.id}" aria-hidden="true">★</b><p class="pup-k">New prestige</p><p class="pup-n" data-tier="${t.id}">${t.name}</p></div>`;
    const end = () => el.remove();
    el.addEventListener('click', end);
    el.addEventListener('animationend', e => { if (e.target === el) end(); });
    document.body.appendChild(el);
  }
  // Asked before leaving partway: what is kept, and what is lost.
  function leaveHTML() {
    const n = run.results.length, of = run.slots.length, rv = run.review && S.REVIEWS.find(r => r.id === run.review), what = run.mode === 'lesson' ? 'Lesson' : rv ? (rv.type === 'chapter' ? wholeReview(rv.ch) : 'Unit review') : null;
    const lost = what ? `The ${what} counts as done only when you finish it, so next time it starts again from the first puzzle.` : 'Nothing else is lost.';
    return `<div class="sheet mid" role="alertdialog" aria-label="Leave now?"><div class="in"><h3>${what ? `Leave this ${what}?` : 'Leave now?'}</h3>
      <p>You’ve answered ${n} of ${of}. Their stars and mistakes are saved. ${lost}</p>
      <div class="row"><button class="btn" data-act="leave">Leave</button><button class="btn pri" data-act="stay">Keep going</button></div></div></div>`;
  }
  function sheetHTML() {
    const s = sheet, inst = cur.inst;
    if (s.kind === 'retry') return `<div class="sheet mid"><div class="in"><h3>Not quite</h3>${s.why ? `<p>${s.why}</p>` : ''}<p class="note">One more try${cur.hinted ? '' : ', or take the Hint'}.</p><div class="row"><button class="btn pri" data-act="retry">Try again</button></div></div></div>`;
    const title = s.solved ? (s.score === 1 ? 'Solved' : cur.hinted ? 'Solved, with the Hint' : 'Solved on the retry') : 'Missed';
    const cls = s.solved ? (s.score === 1 ? 'good' : 'mid') : 'bad';
    const delta = s.rec.star ? '<span class="delta up">+★</span>' : '';
    const got = Math.min(S.stars(store.state, cur.kind), cur.kind.levels);
    const skill = `<p class="skill"><b>${cur.kind.name}</b><span class="stars" aria-hidden="true">${starRow(cur.kind)}</span> <span class="of">${got} of ${cur.kind.levels} stars</span><br>${skillNote(s.rec)}</p>`;
    let body = '';
    if (s.steps) {
      const st = s.steps[s.step];
      body = (s.step === 0 ? `${s.why ? `<p>${s.why}</p>` : ''}<p><b>Answer:</b> ${inst.answerHTML}</p>` : '') +
        `<div class="walk"><div class="n">Walkthrough, step ${s.step + 1} of ${s.steps.length}</div><div class="prompt">${st.html}</div>${boardHTML(st.board)}</div>` +
        (s.rec.back ? `<p class="note">This puzzle comes back ${s.rec.back === 1 ? 'tomorrow' : `in ${s.rec.back} days`} in your Mistakes queue.</p>` : '');
    } else if (s.seeWalk) {
      const steps = cur.inst.walk(answer()), st = steps[s.step];
      body = `<div class="walk"><div class="n">Walkthrough, step ${s.step + 1} of ${steps.length}</div><div class="prompt">${st.html}</div>${boardHTML(st.board)}</div>`;
      s.count = steps.length;
    } else body = inst.explain ? `<p>${inst.explain}</p>` : '';
    const count = s.steps ? s.steps.length : s.count || 0;
    const more = (s.steps || s.seeWalk) && s.step < count - 1;
    const go = run.peek ? `<button class="btn pri" data-act="unpeek">Back to puzzle ${run.i + 1}</button>` : '<button class="btn pri" data-act="continue">Continue</button>';
    const btns = more ? `<button class="btn" data-act="wnext">Next step</button>${go}`
      : `${s.solved && !s.seeWalk ? '<button class="btn" data-act="seewalk">Walkthrough</button>' : ''}${go}`;
    return `<div class="sheet ${cls}"><div class="in">${run.peek ? `<p class="note peeking">Puzzle ${run.i} again, to read. It is answered already, so nothing here changes.</p>` : ''}${delta}<h3>${title}</h3>${s.step === 0 ? skill : ''}${body}<div class="row">${btns}</div></div></div>`;
  }
  function skillNote(r) {
    if (r.star) return r.stars === r.max ? 'Mastered.' : `New star, ${r.stars} of ${r.max}.`;
    if (r.stars >= r.max) return 'Mastered.';
    if (r.reset) return 'The count toward the next star starts over.';
    if (r.run) return `${r.need - r.run} more clean solve${r.need - r.run === 1 ? '' : 's'} for the next star.`;
    return 'A clean solve (first try, no Hint) counts toward the next star.';
  }
  // Your prestige, its colour, and how far to the next one; the whole ladder below.
  function prestigeHTML() {
    const p = prestige(), n = p.next;
    const pct = n ? Math.round((p.got - p.now.at) / (n.at - p.now.at) * 100) : 100;
    const ladder = p.list.map((x, i) => `<span class="${i === p.i ? 'on' : i < p.i ? 'past' : ''}" title="${x.name}, ${x.at} stars"><b data-tier="${x.id}">★</b><small><i class="long">${x.at}</i><i class="short">${x.at >= 1000 ? x.at / 1000 + 'k' : x.at}</i></small></span>`).join('');
    return `<div class="pres"><div class="pnow"><b class="big" data-tier="${p.now.id}">★ ${p.got}</b><span><b>${p.now.name}</b> prestige</span></div>
      ${n ? `<p>Next prestige: <b data-tier="${n.id}">${n.name}</b> at ${n.at} ★, ${n.at - p.got} to go.</p><span class="meter"><span style="width:${Math.max(pct, 3)}%"></span></span>` : '<p>The top prestige.</p>'}
      <div class="ladder" aria-hidden="true">${ladder}</div></div>`;
  }
  // How stars work: four small pictures, each with one sentence, instead of paragraphs of rules.
  function starHelpHTML() {
    let mine = '';
    if (view === 'puzzle' && cur) {
      const k = cur.kind, sk = store.state.skills[k.id] || { stars: 0, run: 0 };
      const note = skillNote({ star: false, reset: false, stars: sk.stars, max: k.levels, run: sk.run, need: k.type === 'gen' ? S.NEED : 1 });
      mine = `<div class="mine"><span class="stars"><span data-tier="${tier()}">${starRow(k)}</span></span><span><b>${k.name}</b><br>${note}</span></div>`;
    }
    const ok = '<i class="t ok">✓</i>', miss = '<i class="t no">✗</i>', star = '<i class="t st" data-tier="rainbow">★</i>', to = '<i class="to">→</i>';
    const clean = ok.repeat(S.NEED), all = S.mastery(store.state, builtKinds());
    const frame = (pic, text) => `<div class="fr"><div class="pic" aria-hidden="true">${pic}</div><p>${text}</p></div>`;
    return `<div class="sheet help"><div class="in" role="dialog" aria-modal="true" aria-labelledby="sht"><button class="x close" data-act="closehelp" aria-label="Close" title="Close">✕</button><h3 id="sht">How stars work</h3>${prestigeHTML()}${mine}
      ${frame(clean + to + star, `Solve a puzzle <b>right first time, without the Hint</b>, ${S.NEED === 2 ? 'twice' : S.NEED + ' times'} in a row: that’s a star.`)}
      ${frame(`<span class="g">${ok + miss + to}</span><span class="g">${clean + to + star}</span>`, 'A miss only restarts the count. <b>You never lose a star.</b>')}
      ${frame('<span class="lad"><b><i data-tier="rainbow">★</i></b><b><i data-tier="rainbow">★</i></b><span>☆</span><span>☆</span></span>', 'Each star opens a harder level of that puzzle, up to four.')}
      ${frame(`<span class="meter"><span style="width:${Math.max(all.pct, 3)}%"></span></span><b class="pct">${all.pct}%</b>`, `<b>Mastered</b> is the stars you have out of all there are: ${all.got} of ${all.of} so far.`)}
      <p class="foot">Concept, Proof and Boss puzzles take one clean solve. Earlier skills drop back in now and then, so they stick.</p></div></div>`;
  }
  /* How the path opens up: the rules for moving on, what to do next, and which stars belong to what. Stars live
     on puzzles, puzzles in Lessons, Lessons in units, units in the chapter; reviews only draw on them. */
  /* Daily streak: days in a row with some play, ending today (or yesterday, before today's first puzzle),
     and the time played on each of the last seven days, as bars. */
  const played = k => { const d = store.state.days[k]; return !!d && (d.ms > 0 || d.solved > 0); };
  function streaks() {
    let now = 0, k = played(today()) ? today() : S.addDays(today(), -1);
    while (played(k)) { now++; k = S.addDays(k, -1); }
    let best = 0, run = 0, prev = null;
    for (const d of Object.keys(store.state.days).filter(played).sort()) { run = prev && S.daysBetween(prev, d) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
    return { now, best };
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const short = m => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}`); // above a bar, where room is short
  const playTime = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
  function streakHTML() {
    const { now, best } = streaks(), days = [6, 5, 4, 3, 2, 1, 0].map(i => S.addDays(today(), -i));
    const mins = days.map(k => Math.round(((store.state.days[k] || {}).ms || 0) / 60000)), top = Math.max(...mins, 1), week = mins.reduce((s, m) => s + m, 0);
    const letter = k => { const [y, m, d] = k.split('-').map(Number); return 'SMTWTFS'[new Date(y, m - 1, d).getDay()]; };
    const bar = (k, i) => `<div class="d${k === today() ? ' now' : ''}"><span class="v">${mins[i] ? short(mins[i]) : ''}</span><span class="bw"><i style="height:${mins[i] ? Math.max(4, Math.round(100 * mins[i] / top)) : 0}%"></i></span><b>${letter(k)}</b></div>`;
    return `<div class="sheet help streak"><div class="in" role="dialog" aria-modal="true" aria-labelledby="dst"><button class="x close" data-act="closehelp" aria-label="Close" title="Close">✕</button><h3 id="dst">Daily streak</h3>
      <div class="stats"><div class="stat"><b>${plural(now, 'day')}</b><span>in a row${now && !played(today()) ? ': play today to keep it' : ''}</span></div><div class="stat"><b>${plural(best, 'day')}</b><span>your longest streak</span></div></div>
      <p class="ptl">Time played, last seven days</p>
      <figure class="wk" role="img" aria-label="${days.map((k, i) => `${letter(k)}: ${playTime(mins[i])}`).join(', ')}">${days.map(bar).join('')}</figure>
      <p class="foot">${playTime(week)} this week. A day counts toward the streak once you play in it.</p></div></div>`;
  }
  function pathHelpHTML() {
    const secs = S.chapterSecs(chap), ns = nextStep(), units = S.chapterReviews(chap).filter(r => r.type === 'unit'), whole = S.chapterReviews(chap).find(r => r.type === 'chapter');
    const why = () => {
      if (!ns && !chapterOpen(chap)) return `Finish every Lesson of ${theChapter(chapterBefore(chap))}${chapterReview(chapterBefore(chap)) ? ' and its Chapter review' : ''} to open ${chapterInfo(chap).name ? theChapter(chap) : 'this chapter'}.`;
      if (!ns) return whole && done(whole.id) ? `${chapterInfo(chap).name ? 'The ' : ''}${S.chapterName(chap)} is finished. Play anything again to earn the stars you’re missing.` : whole ? '' : 'More Lessons are on the way. Play anything again to earn the stars you’re missing.';
      if (ns.review) return ns.review.type === 'chapter' ? `Finish it to finish ${theChapter(chap)}${chapterAfter(chap) ? ` and open ${theChapter(chapterAfter(chap))}` : ''}.`
        : secs[secs.indexOf(ns.review.after) + 1] ? `Finish it to open Unit ${ns.review.unit + 1}, starting with §${secs[secs.indexOf(ns.review.after) + 1]}.`
        : whole ? `Finish it to open the ${whole.title}.` : 'Finish it to finish every Lesson built so far.';
      const sec = ns.lesson.sec, after = secs[secs.indexOf(sec) + 1], r = unitReviewAfter(sec);
      return r ? `Finish it to open the Unit ${r.unit} review.` : after ? `Finish it to open §${after}.` : whole ? `Finish it to open the ${whole.title}.` : '';
    };
    const nextLine = ns ? `<b>${ns.lesson ? `§${ns.lesson.sec} ${ns.lesson.title}` : ns.review.title}</b><span>${why()}</span>` : `<b>${chapterOpen(chap) ? 'Nothing locked' : `${S.chapterName(chapterBefore(chap))} first`}</b><span>${why()}</span>`;
    const tag = st => `<span class="ps ${st}">${{ done: 'Done', next: 'Next', open: 'Open', locked: 'Locked' }[st]}</span>`;
    const lessonSt = sec => done(sec) ? 'done' : ns && ns.lesson && ns.lesson.sec === sec ? 'next' : unlocked(sec) ? 'open' : 'locked';
    const reviewSt = r => done(r.id) ? 'done' : ns && ns.review === r ? 'next' : reviewOpen(r) ? 'open' : 'locked';
    const kindRow = k => `<li><span>${k.name}</span><span class="ks">${starRow(k)}</span></li>`;
    const lessonRow = sec => {
      const m = S.mastery(store.state, secKinds(sec));
      return `<details><summary><span class="sn">§${sec} ${lessonOf(sec).title}</span>${starTag(m)}${tag(lessonSt(sec))}</summary><ul>${secKinds(sec).map(kindRow).join('')}</ul></details>`;
    };
    const reviewRow = r => `<div class="rv"><span class="sn"><i aria-hidden="true">${r.type === 'chapter' ? '★' : '↻'}</i>${r.title}</span>${tag(reviewSt(r))}</div>`;
    const unitHTML = r => {
      const m = S.mastery(store.state, coverKinds(r));
      return `<section class="unit"><div class="uh"><b>Unit ${r.unit}: ${r.name}</b><span>${span(r)}</span>${starTag(m)}</div>${r.covers.map(lessonRow).join('')}${reviewRow(r)}</section>`;
    };
    const all = S.mastery(store.state, chapterKinds(chap)), [s1, s2, s3] = secs;
    const step = (a, b) => `<span class="chip ${a}">${b}</span>`, to = '<i class="to">→</i>';
    const frame = (pic, text) => `<div class="fr"><div class="pic" aria-hidden="true">${pic}</div><p>${text}</p></div>`;
    return `<div class="sheet help ps-sheet"><div class="in" role="dialog" aria-modal="true" aria-labelledby="pht"><button class="x close" data-act="closehelp" aria-label="Close" title="Close">✕</button><h3 id="pht">How the path opens up</h3>
      <div class="nextup"><span class="ptl">Next</span>${nextLine}</div>
      ${frame(step('d', `§${s1} ✓`) + to + step('', `§${s2 || s1}`), 'Finish a Lesson’s puzzles to open the next Lesson. <b>You don’t need every star:</b> stars show how well you know a skill, they never lock anything.')}
      ${frame(step('d', `§${s2 || s1} ✓`) + to + step('r', '↻') + to + step('', `§${s3 || s2 || s1}`), 'Each unit ends with a <b>Unit review</b>. Finish it to open the next unit.')}
      ${frame(step('r', '↻ ✓') + to + step('r', '★'), `After the last unit, the <b>${wholeReview(chap)}</b> mixes ${chapterInfo(chap).name ? 'all of it' : 'the whole chapter'}. Finish it to finish ${chapterInfo(chap).name ? theChapter(chap) : 'the chapter'}.`)}
      <h4>Where your stars come from <span class="sc">★ ${all.got}<small>/${all.of}</small></span></h4>
      <p class="note">Each star belongs to a puzzle, each puzzle to a Lesson: open one to see its puzzles. Stars earned in a review count toward the Lessons it draws from.</p>
      ${units.map(unitHTML).join('')}
      ${whole ? `<section class="unit"><div class="uh"><b>${wholeName()}</b>${starTag(all)}</div>${reviewRow(whole)}</section>` : ''}</div></div>`;
  }
  function finishRun() {
    const id = run.mode === 'lesson' ? run.sec : run.mode === 'review' ? run.review : null;
    if (id) { const l = store.state.lessons[id] || (store.state.lessons[id] = { done: false, runs: 0 }); l.done = true; l.runs++; save(); }
    view = 'summary'; cur = null; sheet = null; S.sound.play('done'); render();
    moved('replace'); // the summary takes the run's place, so Back goes to the page before the run
  }
  function summaryHTML() {
    const solved = run.results.filter(x => x > 0).length, all = S.mastery(store.state, builtKinds()), d = all.got - run.stars0;
    const rv = run.review && S.REVIEWS.find(r => r.id === run.review);
    const sec = run.sec ? S.mastery(store.state, secKinds(run.sec)) : rv ? S.mastery(store.state, coverKinds(rv)) : null;
    const added = Math.max(0, run.results.filter(x => x === 0).length);
    const title = run.mode === 'lesson' ? `§${run.sec} ${lessonOf(run.sec).title}: done` : rv ? `${rv.title}: done` : run.mode === 'mistakes' ? (S.dailyReview(store.state).todo ? 'Mistakes reviewed' : 'Today’s review: done') : 'Practice done';
    return `<div class="scroll"><div class="wrap narrow"><h1 class="pt">${title}</h1>
      <div class="stats"><div class="stat"><b>${solved} / ${run.results.length}</b><span>solved</span></div>
      <div class="stat"><b>+${d} ★</b><span>${sec ? `${run.sec ? '§' + run.sec : 'These sections'} now ${sec.pct}% mastered` : `${all.pct}% mastered`}</span></div>
      <div class="stat"><b>${Math.max(1, Math.round(run.ms / 60000))} min</b><span>this run</span></div>
      <div class="stat"><b>${new Set(store.state.mistakes.map(m => m.kindId)).size}</b><span>kinds of puzzle in the Mistakes queue</span></div></div>
      ${run.mode === 'lesson' ? `<p class="sub">In the book: §${run.sec}, ${pagesH(lessonOf(run.sec).pages)}.</p>` : ''}
      <div class="after"><button class="btn pri wide" data-act="up">${base === 'chapter' ? 'Back to the path' : 'Back to the book'}</button>${run.mode === 'lesson' && lessonOf(run.sec).story ? `<button class="btn wide" data-act="story" data-sec="${run.sec}">Read the story behind it</button>` : ''}</div></div></div>`;
  }

  // ---------- addresses: Back, Forward, reload and shared links ----------
  /* Every page has its own address (js/route.js), and each move to another page is a step in the browser's
     history. Back and Forward walk the pages. A reload or a shared link opens the page its address names, or the
     book when that can't open: an Account link while signed out, a locked Lesson, a run that's gone.
     - A Lesson is one step, from its first card to its last puzzle. The address follows the card, so a reload
       opens the same one, and the puzzles take the cards' place. Back leaves for the path; the cards' own Back
       button steps through the cards.
     - A Lesson's story is one step too, and takes the place of the summary it was opened from.
     - A run is one step, whichever puzzle it is on, and its summary takes its place. Its ✕ and the summary's
       button go to the page the run came from as a step back, so the run isn't left ahead to go Forward into.
     - Back in the middle of a run does what its ✕ does. With a puzzle answered or tried, the run asks before
       leaving, and the address waits on the page Back went to: Leave opens that page, Keep going puts the run's
       address back, and Back again leaves. Nothing is lost: each puzzle was saved when it was answered.
     - The star and path help sheets and the account menu are steps over the page's own, so Back closes them and
       Forward opens them again. Closing one any other way steps back over it; a tap in it that opens another
       page puts that page in its place.
     - The sign-in doors (the two-step code, and setting up a first app) are never steps. They cover whatever page
       the address names until they are passed or signed out of, so Back and Forward can't get round them.
     - A sign-in reply in the address (Supabase's tokens in the #fragment, Google's ID token, a code in the
       query) is left as it is until sign-in has started and read it. Pages opened meanwhile change the page, and
       the address catches up after. Once read, a reply met again by Back is replaced with the page's address.
     - Inside Claude the game has no address bar, and its steps would take over claude.ai's Back button, so there
       pages change without touching the history. */
  const entry = () => { const s = routed && history.state; return s && typeof s === 'object' ? s : {}; };
  const held = () => starting && S.signInReply(location.hash, location.search);
  const spent = () => !starting && S.signInReply(location.hash, '');
  const moveKey = () => location.href + ' ' + JSON.stringify(entry());
  const asks = () => !!(run && (run.results.length || (cur && cur.tries))); // leaving now would leave something answered or tried
  const accountNow = () => (cloud && cloud.user ? (doorNow() ? 'wait' : 'in') : starting ? 'wait' : 'out');
  const lessonCards = sec => { const l = lessonOf(sec); return l && !l.later && BUILT_SECS.includes(sec) && (done(sec) || unlocked(sec)) ? l.cards.length : 0; };
  const storyCards = sec => { const l = lessonOf(sec); return l && l.story && done(sec) ? l.story.length : 0; };
  // The page on screen, as js/route.js names it.
  function here() {
    if (view === 'intro') return { page: intro.story ? 'story' : 'cards', sec: intro.sec, card: intro.i + 1 };
    if (view === 'puzzle' || view === 'summary') return Object.assign({ page: view === 'puzzle' ? 'run' : 'done' }, run.where);
    return view === 'chapter' ? { page: 'chapter', ch: chap } : { page: view };
  }
  const addressNow = () => { const p = S.readAddress(location.hash); return p ? S.address(p) : null; };
  const runNow = () => (run && (view === 'puzzle' || view === 'summary') ? run.id : undefined);
  /* After the page moved: 'push' adds a step, 'replace' changes this one. A step remembers the address under it
     (from), so going up to that page can be a step back, and the run it shows (run). Moving to the page already
     shown adds no step, and over a pop-up's step the new page takes its place. */
  function moved(how) {
    accountWait = false;
    if (!routed) return;
    if (held()) { lagging = true; return; }
    lagging = false;
    const st = entry(), over = !!st.pop, url = S.address(here()) || location.pathname + location.search;
    if (how === 'push' && !over && location.hash === S.address(here()) && st.run === runNow()) return;
    const next = { from: how === 'push' || over ? addressNow() : st.from };
    if (runNow()) next.run = runNow();
    try { history[how === 'push' && !over ? 'pushState' : 'replaceState'](next, '', url); } catch (e) { /* refused: the page has moved all the same */ }
    seen = moveKey();
  }
  // Make the address name the page on screen: the book for a dead address, the last card for one past it.
  function syncEntry() {
    if (!routed || held() || leaving === 'moved') return;
    if (!S.readAddress(location.hash) && !spent()) return; // someone else's #fragment isn't the game's to change
    if (location.hash === S.address(here()) && !/#$/.test(location.href) && entry().run === runNow()) return;
    moved('replace');
  }
  // Show the page the address names, or the book. A #fragment that isn't the game's shows the book.
  function openAddress() {
    const st = entry(), live = run ? { address: S.address(Object.assign({ page: 'run' }, run.where)), id: run.id, over: view === 'summary' } : null;
    const to = S.resolveAddress(S.readAddress(location.hash) || { page: 'home' }, { cards: lessonCards, story: storyCards, account: accountNow(), live, entry: st.run, kind: id => !!S.byId[id] });
    leaving = false; wipe = false; bkmsg = ''; accountWait = !!to.wait; popsFrom(st);
    if ((to.page !== 'run' && to.page !== 'done') || to.fresh) { run = null; cur = null; sheet = null; }
    if (to.fresh) tryRun(to.kind);
    else if (to.page === 'account' && !to.wait) openAccount();
    else {
      if (to.page === 'cards' || to.page === 'story') { intro = { sec: to.sec, i: to.card - 1, story: to.page === 'story' }; base = 'chapter'; chap = S.chapterOf(to.sec); }
      if (to.page === 'chapter') chap = to.ch;
      view = to.wait ? 'home' : { cards: 'intro', story: 'intro', run: 'puzzle', done: 'summary' }[to.page] || to.page;
      if (view === 'home' || view === 'chapter') base = view;
      render();
    }
    if (!to.wait) syncEntry();
  }
  // Back, Forward, or an address typed in. popstate and hashchange can both report the same move.
  function onMove() {
    const key = moveKey();
    if (key === seen) return;
    seen = key;
    if (lagging && !held()) { lagging = false; return syncEntry(); } // sign-in has read its reply: the address catches up
    const st = entry(), p = S.readAddress(location.hash) || { page: 'home' };
    const same = S.address(p) === S.address(here()) && (p.page !== 'run' && p.page !== 'done' || st.run === runNow());
    if (same) { // a pop-up opened or closed, or Forward came back to a run that asked
      if (leaving === 'moved') leaving = false;
      popsFrom(st); render(); return syncEntry();
    }
    if (view === 'puzzle' && !leaving && asks()) { leaving = 'moved'; starHelp = pathHelp = streakHelp = menu = false; return render(); }
    openAddress();
  }
  /* The ‹ in the bar: the last puzzle again, as it was left (its result, the answer and the walkthrough), to read.
     Nothing on it can be answered or recorded again; its button comes back to the puzzle in hand, just as it was. */
  function peek() {
    if (!run || !run.prev || run.peek) return;
    run.peek = { cur, sheet };
    cur = run.prev.cur; sheet = Object.assign({}, run.prev.sheet, { step: 0, seeWalk: false });
    render();
  }
  function unpeek() {
    if (!run || !run.peek) return;
    ({ cur, sheet } = run.peek); run.peek = null;
    render();
  }
  // ✕, Leave, and the summary's button: up to the page the run or the Lesson came from.
  function leave() {
    const away = leaving === 'moved'; // Back already went somewhere: open that
    leaving = false; run = null; cur = null; sheet = null; wipe = false; bkmsg = '';
    if (away) return openAddress();
    view = base; render();
    if (routed && !held() && entry().from === S.address(here())) history.back(); else moved('push');
  }
  // Keep going, after the run asked whether to leave.
  function stay() {
    const away = leaving === 'moved';
    leaving = false; render();
    if (away) moved('push'); // the run's address again, over the page Back went to
  }
  // Pop-ups follow the history step: Back closes one, Forward opens it again.
  function popsFrom(st) { starHelp = st.pop === 'stars'; pathHelp = st.pop === 'path'; streakHelp = st.pop === 'streak'; menu = st.pop === 'menu'; }
  const popOpen = () => (starHelp ? 'stars' : pathHelp ? 'path' : streakHelp ? 'streak' : menu ? 'menu' : null);
  function popOpened() {
    if (!routed || held() || leaving === 'moved') return;
    const st = entry(), next = Object.assign({}, st, { pop: popOpen() });
    try { history[st.pop ? 'replaceState' : 'pushState'](next, '', location.href); } catch (e) { return; }
    seen = moveKey();
  }
  // Closed by its ✕, a tap outside or a key: step back over its step, once this tap has done anything else it does.
  function popClosed() {
    if (routed) queueMicrotask(() => { if (entry().pop && !popOpen()) history.back(); });
  }
  // Sign-in has started and read any reply in the address, or never will: the address can change again.
  function started() {
    if (!starting) return;
    starting = false;
    if (accountWait) awaitAccount(); else syncEntry();
  }
  // The Account page's address opens once sign-in has started and the account is through the door; otherwise the book.
  function awaitAccount() {
    if (!accountWait || accountNow() === 'wait') return;
    accountWait = false;
    const p = S.readAddress(location.hash);
    if (p && p.page === 'account') openAddress();
  }
  // The tab's title names the page, as the history's list of pages shows it.
  function pageTitle() {
    const rv = run && run.review && S.REVIEWS.find(r => r.id === run.review), l = intro && lessonOf(intro.sec);
    const t = view === 'chapter' ? `${S.chapterName(chap)}: ${chapterInfo(chap).title}` : view === 'backup' ? 'Backup' : view === 'account' ? 'Account' : view === 'app' ? 'Get the app'
      : view === 'intro' && l ? `§${l.sec} ${l.title}${intro.story ? ': the story behind it' : ''}` : !run || (view !== 'puzzle' && view !== 'summary') ? ''
        : run.mode === 'lesson' ? `§${run.sec} ${lessonOf(run.sec).title}` : rv ? rv.title : run.mode === 'mistakes' ? 'Mistakes' : 'Practice';
    return (t ? t.replace(/<[^>]*>/g, '') + ' · ' : '') + 'Shilov Puzzles';
  }

  // ---------- render and events ----------
  function render() {
    if (view === 'account' && !(cloud && cloud.user)) view = 'home';
    const inRun = view === 'puzzle' || view === 'intro';
    S.sound.music(!inRun); // soft music between runs, none while reading cards or solving
    const body = { home: homeHTML, chapter: chapterHTML, backup: backupHTML, account: accountHTML, app: appHTML, intro: introHTML, puzzle: puzzleHTML }[view] || summaryHTML;
    app.className = inRun ? 'inrun' : 'page'; app.dataset.view = view; // the desk's moving grid (js/fx.js) shows on home only
    app.innerHTML = (inRun ? '' : topHTML()) + body();
    document.title = pageTitle();
    if (starHelp) app.insertAdjacentHTML('beforeend', starHelpHTML());
    else if (pathHelp) app.insertAdjacentHTML('beforeend', pathHelpHTML());
    else if (streakHelp) app.insertAdjacentHTML('beforeend', streakHTML());
    const qr = document.getElementById('qr'); if (qr && acct && acct.enroll) qr.src = acct.enroll.qr; // a data: URL, set directly rather than quoted into HTML
    if (cloud && cloud.needsCode) { app.insertAdjacentHTML('beforeend', codeHTML()); document.getElementById('code2').focus(); }
    else if (cloud && cloud.needsSetup) {
      app.insertAdjacentHTML('beforeend', setupHTML()); startSetup();
      const q = document.getElementById('qr2'); if (q && setup.enroll) { q.src = setup.enroll.qr; document.getElementById('setup-code').focus(); }
    }
  }
  function keyIn(k) {
    const a = cur.a, v = a.vals[a.act], cplx = cur.inst.input.complex;
    if (cplx && k !== '⌫') { if (k !== '/') a.vals[a.act] = S.complexKey(v, k); return; }
    if (k === '⌫') a.vals[a.act] = v.slice(0, -1);
    else if (k === '−') a.vals[a.act] = v.startsWith('−') ? v.slice(1) : '−' + v;
    else if (k === '/') { if (cur.inst.input.fraction && /\d$/.test(v) && !v.includes('/')) a.vals[a.act] = v + '/'; } // one bar, after a digit
    else if (v.replace('−', '').length < 9) a.vals[a.act] = v.replace(/(^−?|\/)0$/, '$1') + k; // no leading zero, on top or below
  }
  app.addEventListener('click', e => {
    // A help pop-up closes on its ✕ or on any tap outside it, the button that opened it included; that tap does nothing else.
    if ((starHelp || pathHelp || streakHelp) && (!e.target.closest('.sheet.help .in') || e.target.closest('[data-act="closehelp"]'))) { starHelp = pathHelp = streakHelp = false; render(); return popClosed(); }
    if (menu && !e.target.closest('.menu') && !e.target.closest('[data-act="menu"]')) { menu = false; paintWhere(); popClosed(); }
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act, i = +b.dataset.i;
    if (act === 'sound' || act === 'music') {
      if (act === 'sound') S.sound.toggle(); else if (S.sound.app()) S.sound.toggleMusic(); else return;
      redrawSound(); const nb = document.querySelector(`.snd[data-act="${act}"]`); if (nb) nb.focus(); return;
    }
    if (act === 'sndtip') { S.sound.closeTip(); redrawSound(); const nb = document.querySelector('.snd[data-act="music"]'); if (nb) nb.focus(); return; }
    if (act === 'menu') { menu = !menu; paintWhere(); return menu ? popOpened() : popClosed(); }
    if (act === 'account') { openAccount(); return moved('push'); }
    if (act === 'code2') {
      const v = document.getElementById('code2').value.replace(/\D/g, '');
      if (v.length !== 6) { codeErr = 'The code has 6 digits.'; return render(); }
      cloud.enterCode(v).then(ok => { codeErr = ok ? '' : 'That code didn’t work. Codes change every 30 seconds: try the one showing now.'; render(); },
        () => { codeErr = 'Couldn’t reach your account. Check your connection and try again.'; render(); });
      return;
    }
    if (act === 'enroll') {
      acct.err = ''; acct.removing = null;
      cloud.enroll().then(x => { acct.enroll = x; render(); document.getElementById('enroll-code').focus(); }, () => { acct.err = 'Couldn’t start setting it up. Check your connection and try again.'; render(); });
      return;
    }
    if (act === 'enroll-ok') {
      const v = document.getElementById('enroll-code').value.replace(/\D/g, '');
      if (v.length !== 6) { acct.err = 'The code has 6 digits.'; return render(); }
      cloud.confirm(acct.enroll.id, v).then(ok => {
        if (!ok) { acct.err = 'That code didn’t work. Codes change every 30 seconds: try the one showing now.'; return render(); }
        acct.enroll = null; acct.err = ''; acct.msg = ''; loadFactors();
      });
      return;
    }
    if (act === 'setup-ok') {
      const v = document.getElementById('setup-code').value.replace(/\D/g, '');
      if (v.length !== 6) { setup.err = 'The code has 6 digits.'; return render(); }
      cloud.confirm(setup.enroll.id, v).then(ok => {
        if (!ok) { setup.err = 'That code didn’t work. Codes change every 30 seconds: try the one showing now.'; return render(); }
        setup = freshSetup(); render();
      }, () => { setup.err = 'Couldn’t reach your account. Check your connection and try again.'; render(); });
      return;
    }
    if (act === 'setup-retry') { setup = freshSetup(); return render(); }
    if (act === 'enroll-cancel') { cloud.unenroll(acct.enroll.id).catch(() => {}); acct.enroll = null; acct.err = ''; return render(); }
    if (act === 'unenroll') {
      const id = b.dataset.id;
      if (acct.factors && acct.factors[0] && acct.factors[0].id === id) return; // the main app stays
      if (acct.removing !== id) { acct.removing = id; return render(); }
      cloud.unenroll(id).then(() => { acct.removing = null; loadFactors(); }, () => { acct.removing = null; acct.err = 'Couldn’t remove it. Check your connection and try again.'; render(); });
      return;
    }
    if (act === 'others') {
      cloud.signOutOthers().then(() => { acct.msg = 'Done. Every other device is signed out: one with the game open finds out within a few minutes, or as soon as it comes back to the game.'; render(); }, () => { acct.msg = 'Couldn’t reach your account. Try again when you’re online.'; render(); });
      return;
    }
    if (act === 'stars') { starHelp = true; render(); return popOpened(); }
    if (act === 'path') { pathHelp = true; render(); return popOpened(); }
    if (act === 'streak') { streakHelp = true; render(); return popOpened(); }
    if (act === 'up' && view === 'puzzle' && asks() && !leaving) { leaving = 'x'; return render(); }
    if (act === 'stay') return stay();
    if (act === 'up' || act === 'leave') return leave();
    if (act === 'home' || act === 'chapter') {
      leaving = false;
      if (act === 'chapter' && b.dataset.ch) chap = S.chapterOf(b.dataset.ch);
      view = base = act; run = null; cur = null; sheet = null; wipe = false; bkmsg = '';
      render(); return moved('push');
    }
    if (act === 'review') return startRun('review', null, S.REVIEWS.find(r => r.id === b.dataset.id), 'push');
    if (act === 'lesson') { intro = { sec: b.dataset.sec, i: 0 }; view = 'intro'; render(); return moved('push'); }
    if (act === 'story') { // from a summary it takes the summary's place, so Back still leads to the page before the run
      const how = view === 'summary' ? 'replace' : 'push';
      run = null; cur = null; sheet = null; intro = { sec: b.dataset.sec, i: 0, story: true }; view = 'intro'; render(); return moved(how);
    }
    if (act === 'cardnext') { intro.i++; render(); return moved('replace'); }
    if (act === 'cardback') { intro.i--; render(); return moved('replace'); }
    if (act === 'skip' || act === 'go') return startRun('lesson', intro.sec, null, 'replace');
    if (act === 'practice') return startRun('practice', null, null, 'push');
    if (act === 'mistakes') return startRun('mistakes', null, null, 'push');
    if (act === 'getapp') { view = 'app'; menu = false; render(); return moved('push'); }
    if (act === 'install') {
      const ask = installAsk; if (!ask) return;
      installAsk = null; ask.prompt();
      Promise.resolve(ask.userChoice).then(r => { if (r && r.outcome !== 'accepted') installAsk = ask; if (view === 'app') render(); }).catch(() => {});
      return;
    }
    if (act === 'backup') { view = 'backup'; menu = false; wipe = false; bkmsg = ''; render(); return moved('push'); }
    if (act === 'savefile') return saveFile();
    if (act === 'share') return shareFile();
    if (act === 'safety') {
      if (!store.addSafety().ok) return;
      bkmsg = `Added it back. You now have ${esc(describe(store.state))}.`; return render();
    }
    if (act === 'signin') { if (cloud) cloud.signIn(); return; }
    if (act === 'signout') {
      if (!cloud) return;
      menu = false; notice = 'Saving to your account before signing out…'; paintWhere(); popClosed();
      cloud.signOut().then(r => {
        if (r.ok && r.held) { notice = ''; codeErr = ''; setup = freshSetup(); return render(); } // stopped at the door: this browser's progress was never touched
        if (!r.ok) { notice = 'Couldn’t reach your account, so you are still signed in and nothing was lost. Try again when you’re online.'; return paintWhere(); }
        store.signOut(); // the account has it: keep a copy, and start fresh for whoever plays next
        const away = view !== 'home'; // from the Account page, signing out has already moved to the book in its place
        notice = ''; view = 'home'; render();
        if (away) moved('push');
      });
      return;
    }
    if (act === 'wipe') {
      if (wipe) {
        wipe = false;
        if (!store.startOver().ok) bkmsg = 'Couldn’t keep a safety copy in this browser, so nothing was erased. Save a backup file first, or free some space, then try again.';
        else { bkmsg = 'Progress erased. Earlier progress, below, can bring it back.'; if (cloud && cloud.user) cloud.flush(true); }
      }
      else wipe = true;
      return render();
    }
    if (!cur) return;
    const a = cur.a;
    if (act === 'continue') {
      if (run.peek) return unpeek();
      run.prev = { cur, sheet: Object.assign({}, sheet, { step: 0, seeWalk: false }) }; // kept to read again, from the ‹ in the bar
      run.used.push(cur.f.kindId); run.i++; return next();
    }
    if (act === 'peek') return peek();
    if (act === 'unpeek') return unpeek();
    if (act === 'wnext') { sheet.step++; return render(); }
    if (act === 'seewalk') { sheet.seeWalk = true; sheet.step = 0; return render(); }
    if (act === 'retry') {
      sheet = null;
      if (cur.inst.input.type === 'choice') a.sel = cur.inst.input.multi ? [] : null;
      if (cur.inst.input.type === 'line') a.sel = null;
      if (cur.inst.input.type === 'rows' && cur.inst.input.goal === 'zero') cur.a = freshAnswer(cur.inst);
      return render();
    }
    if (sheet) return;
    if (act === 'check') return check();
    if (act === 'hint') { cur.hinted = true; return render(); }
    if (['rowpick', 'rmmode', 'kup', 'kdown', 'undo'].includes(act)) a.typing = false; // back to the board: hide the keypad
    if (act === 'field') { a.act = i; a.typing = true; }
    else if (act === 'key') keyIn(b.dataset.k);
    else if (act === 'opt') { if (cur.inst.input.multi) a.sel = a.sel.includes(i) ? a.sel.filter(x => x !== i) : [...a.sel, i]; else a.sel = i; }
    else if (act === 'line') a.sel = i;
    else if (act === 'rowpick') {
      if (a.pick === null || a.pick === i) a.pick = a.pick === i ? null : i;
      else {
        const mv = a.mode === 'swap' ? { type: 'swap', i: a.pick, j: i } : { type: 'add', from: a.pick, to: i, k: a.k };
        const r = S.rowMove(a.M, mv);
        a.hist.push({ M: a.M, sgn: a.sgn }); a.M = r.M; a.sgn *= r.f; a.pick = null;
      }
    } else if (act === 'rmmode') { a.mode = b.dataset.m; a.pick = null; }
    else if (act === 'kup' || act === 'kdown') { a.k += act === 'kup' ? 1 : -1; if (a.k === 0) a.k += act === 'kup' ? 1 : -1; a.k = Math.max(-9, Math.min(9, a.k)); }
    else if (act === 'undo') { const h = a.hist.pop(); if (h) { a.M = h.M; a.sgn = h.sgn; a.pick = null; } }
    else if (act === 'tile') {
      if (a.pick === null || a.pick === i) a.pick = a.pick === i ? null : i;
      else if (Math.abs(a.pick - i) === 1) { const j = Math.min(a.pick, i); [a.perm[j], a.perm[j + 1]] = [a.perm[j + 1], a.perm[j]]; a.moves.push(j); a.pick = null; }
      else a.pick = i;
    } else if (act === 'reset') cur.a = freshAnswer(cur.inst);
    else if (act === 'place') { const k = +b.dataset.k; a.pool = a.pool.filter(x => x !== k); a.placed.push(k); }
    else if (act === 'unplace') { const k = +b.dataset.k; a.placed = a.placed.filter(x => x !== k); a.pool.push(k); }
    else if (act === 'cell') {
      const r = +b.dataset.r, c = +b.dataset.c;
      if (cur.inst.input.type === 'rooks') {
        if (cur.inst.input.fixed.some(([fr, fc]) => fr === r)) return;
        if (cur.inst.input.fixed.some(([, fc]) => fc === c)) return;
        if (a.rc[r] === c) a.rc[r] = -1;
        else { const other = a.rc.indexOf(c); if (other >= 0) a.rc[other] = -1; a.rc[r] = c; }
      } else { const k = r + ',' + c; cur.marks.has(k) ? cur.marks.delete(k) : cur.marks.add(k); }
    }
    render();
  });
  app.addEventListener('change', e => {
    if (e.target.id !== 'file' || !e.target.files[0]) return;
    const f = e.target.files[0]; e.target.value = ''; // so the same file can be chosen again
    f.text().then(loadFile, () => { bkmsg = 'Couldn’t read that file.'; render(); });
  });
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') {
      if (e.key === 'Enter') { const go = app.querySelector(e.target.id === 'code2' ? '[data-act="code2"]' : '[data-act="enroll-ok"]'); if (go) go.click(); }
      return;
    }
    if (e.key === 'Escape' && menu) { menu = false; paintWhere(); return popClosed(); }
    if (starHelp) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); starHelp = false; render(); popClosed(); } return; }
    if (pathHelp || streakHelp) { if (e.key === 'Escape') { e.preventDefault(); pathHelp = streakHelp = false; render(); popClosed(); } return; }
    if (view !== 'puzzle' || !cur || e.target.tagName === 'TEXTAREA') return;
    if (leaving) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); stay(); } return; }
    if (e.key === 'Escape') { e.preventDefault(); if (run && run.peek) return unpeek(); const x = app.querySelector('.bar .x'); if (x) x.click(); return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!sheet) return check();
      const btn = app.querySelector('.sheet .btn.pri'); if (btn) btn.click();
      return;
    }
    // An ordering puzzle: Alt with an arrow moves the focused placed line up or down, like dragging it.
    if (!sheet && cur.inst.input.type === 'order' && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const b = e.target.closest && e.target.closest('.placed button'); if (!b) return;
      e.preventDefault();
      const p = cur.a.placed, i = p.indexOf(+b.dataset.k), j = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (j < 0 || j >= p.length) return;
      [p[i], p[j]] = [p[j], p[i]]; render();
      const nb = app.querySelector(`.placed button[data-k="${b.dataset.k}"]`); if (nb) nb.focus();
      return;
    }
    if (sheet || !cur.inst.input.fields) return;
    const a = cur.a;
    if (/^[0-9]$/.test(e.key)) keyIn(e.key);
    else if (e.key === '-') keyIn('−');
    else if (e.key === '/') { e.preventDefault(); keyIn('/'); }
    else if (cur.inst.input.complex && (e.key === '+' || e.key === 'i' || e.key === 'I')) keyIn(e.key === '+' ? '+' : 'i');
    else if (e.key === 'Backspace') keyIn('⌫');
    else if (e.key === 'Tab') { e.preventDefault(); a.act = (a.act + (e.shiftKey ? a.vals.length - 1 : 1)) % a.vals.length; }
    else return;
    render();
  });
  /* The layout follows the window's width only. A phone's keyboard, and the bar of suggestions above it, change
     the height as the player types; redrawing then would empty the box they are typing in (the two-step code). */
  let rz, rzW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === rzW) return;
    rzW = window.innerWidth; clearTimeout(rz); rz = setTimeout(render, 150);
  });

  /* An ordering puzzle: drag a placed line up or down to move it, without taking the others back. A mouse drags from
     anywhere on the line, a finger from its grip (so the page still scrolls under a finger elsewhere). A press that
     doesn't move is still a tap, which takes the line back. The other lines slide aside to show where it will land. */
  let drag = null, dragged = false;
  app.addEventListener('pointerdown', e => {
    dragged = false;
    const b = e.target.closest('.placed button');
    if (!b || e.button !== 0 || sheet || !cur || cur.inst.input.type !== 'order') return;
    if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) return;
    drag = { b, id: e.pointerId, y0: e.clientY, on: false };
  });
  document.addEventListener('pointermove', e => {
    const d = drag; if (!d || e.pointerId !== d.id) return;
    const dy = e.clientY - d.y0;
    if (!d.on) {
      if (Math.abs(dy) < 6) return;
      d.on = true; d.items = [...app.querySelectorAll('.placed button')]; d.from = d.items.indexOf(d.b);
      d.rects = d.items.map(x => x.getBoundingClientRect()); d.to = d.from;
      d.b.classList.add('drag'); try { d.b.setPointerCapture(e.pointerId); } catch (err) { /* already released */ }
    }
    e.preventDefault();
    d.b.style.transform = `translateY(${dy}px)`;
    const r = d.rects[d.from], mid = (r.top + r.bottom) / 2 + dy, shift = r.height + 8; // 8: the list's gap
    d.to = d.from;
    d.rects.forEach((q, i) => { const m = (q.top + q.bottom) / 2; if (i < d.from && mid < m) d.to = Math.min(d.to, i); if (i > d.from && mid > m) d.to = Math.max(d.to, i); });
    d.items.forEach((x, i) => {
      if (x === d.b) return;
      const s = d.from < i && i <= d.to ? -shift : d.to <= i && i < d.from ? shift : 0;
      x.style.transform = s ? `translateY(${s}px)` : '';
    });
  }, { passive: false });
  const dragEnd = keep => e => {
    const d = drag; if (!d || e.pointerId !== d.id) return;
    drag = null; if (!d.on) return;
    dragged = true;
    if (keep && d.to !== d.from) { const p = cur.a.placed, [k] = p.splice(d.from, 1); p.splice(d.to, 0, k); }
    render();
  };
  document.addEventListener('pointerup', dragEnd(true));
  document.addEventListener('pointercancel', dragEnd(false));
  // The click that ends a drag is not a tap: it mustn't take the line back.
  /* A tap shows on a phone: a soft flash over the button, drawn outside #app so the redraw the tap sets off can't
     wipe it. Chrome on Android holds back :active to tell a tap from a scroll, so a quick tap never showed the
     press styled in index.html; a mouse still gets that press. The flash follows the click, so a scroll draws none. */
  let lastPointer = 'mouse';
  document.addEventListener('pointerdown', e => { lastPointer = e.pointerType || 'mouse'; }, { capture: true, passive: true });
  document.addEventListener('click', e => {
    if (lastPointer === 'mouse' || !(e.target instanceof Element)) return;
    const b = e.target.closest('button, label.btn');
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    const r = b.getBoundingClientRect(); if (!r.width) return;
    const f = document.createElement('div'); f.className = 'tapfx'; f.setAttribute('aria-hidden', 'true');
    Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(b).borderRadius });
    document.body.appendChild(f);
    f.addEventListener('animationend', () => f.remove());
    setTimeout(() => f.remove(), 800); // in case the animation never runs
  }, true);
  app.addEventListener('click', e => { if (dragged) { dragged = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  /* Tooltips. The browser waits about a second before it shows a title, so under a mouse the game shows its own
     after 100ms. The title comes off while the pointer is on it, so the browser's doesn't show too, and goes back
     when the pointer leaves, so screen readers still read it. */
  const tip = document.createElement('div');
  tip.className = 'tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
  let tipOn = null, tipT = 0;
  function tipOff() {
    clearTimeout(tipT); tip.hidden = true;
    if (tipOn) { tipOn.setAttribute('title', tipOn.dataset.tip); delete tipOn.dataset.tip; tipOn = null; }
  }
  function tipShow(el) {
    if (tipOn !== el || !el.isConnected) return tipOff();
    tip.textContent = el.dataset.tip; tip.hidden = false;
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const y = r.bottom + 8 + h > innerHeight - 8 ? r.top - h - 8 : r.bottom + 8;
    tip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px';
    tip.style.top = y + 'px';
  }
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || (tipOn && tipOn.contains(e.target))) return;
    tipOff();
    const el = e.target.closest && e.target.closest('[title]');
    if (!el) return;
    tipOn = el; el.dataset.tip = el.getAttribute('title'); el.removeAttribute('title');
    tipT = setTimeout(() => tipShow(el), 100);
  });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) tipOff(); });
  ['pointerdown', 'keydown', 'scroll'].forEach(t => document.addEventListener(t, tipOff, true));

  // Another tab turned sound off or on (js/sound.js): redraw the speaker here to match.
  // The sound buttons, redrawn in place: after a click on them, or when another tab changes them (js/sound.js).
  function redrawSound() { const w = document.querySelector('.sndw'); if (w) w.outerHTML = soundHTML(); }
  window.addEventListener('shilov-sound', redrawSound);

  // ---------- start ----------
  function start(hot) {
    store.load(hot);
    seen = moveKey();
    openAddress(); // the page the address names; a sign-in reply there is left for connect() to read
    connect();
    if (routed) { window.addEventListener('popstate', onMove); window.addEventListener('hashchange', onMove); }
  }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => store.state);
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start); else start(window.claude && window.claude.hot ? window.claude.hot.data : null);
}
