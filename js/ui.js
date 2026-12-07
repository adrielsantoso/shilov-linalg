/* Shilov game interface: the Path, Lessons, Puzzles, the sheet, saving. */
{
  'use strict';
  const S = window.Shilov;
  const app = document.getElementById('app');
  const LS = 'shilov-v1';
  const OPEN_SECS = S.LESSONS.filter(l => !l.later).map(l => l.sec);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const neg = S.html.neg;

  let state = null, view = 'home', base = 'home', run = null, cur = null, intro = null, sheet = null, wipe = false, incoming = null, bkmsg = '', starHelp = false;
  let downloads = null; // the artifact's file-saving permission, when the page runs on claude.ai
  let db = null, uid = null, where = 'device', writing = false, again = false, timer = null;
  let cloud = null, notice = ''; // cloud: Google sign-in through Supabase, on the public site only
  const inClaude = !!(window.claude && window.claude.use);
  const SAFE = LS + '-safety', OWNER = LS + '-owner'; // OWNER: the account this browser's progress belongs to
  const owner = () => { try { return localStorage.getItem(OWNER); } catch (e) { return null; } };

  // ---------- saving ----------
  function clean(s) { s.mistakes = s.mistakes.filter(m => S.byId[m.kindId]); return s; }
  function loadLocal() { try { const s = JSON.parse(localStorage.getItem(LS)); return S.validState(s) ? s : null; } catch (e) { return null; } }
  function writeLocal() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) { /* private mode: the account copy still works */ } }
  function save() { state.savedAt = Date.now(); writeLocal(); if (db && uid) { clearTimeout(timer); timer = setTimeout(push, 1200); } if (cloud) cloud.queue(); }
  /* A safety copy on this device, kept before anything replaces or erases progress: a merge from the account,
     a restore, Start over, signing out. The Backup screen can add it back. */
  function keepSafety(why) {
    if (!state || S.sameProgress(state, Object.assign(S.freshState(), { created: state.created }))) return;
    try { localStorage.setItem(SAFE, JSON.stringify({ at: Date.now(), why, owner: owner(), state })); } catch (e) { /* storage full: the account copy remains */ }
  }
  // The safety copy, offered back only to the account it came from (or to anyone, if it was never in an account).
  function loadSafety() {
    try { const x = JSON.parse(localStorage.getItem(SAFE)); return x && S.validState(x.state) && (!x.owner || x.owner === owner()) ? x : null; } catch (e) { return null; }
  }
  async function push() {
    if (writing) { again = true; return; }
    writing = true;
    try { await db.doc('data/users/' + uid + '/shilov').set(JSON.parse(JSON.stringify(state))); where = 'account'; }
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
      const snap = await Promise.race([db.doc('data/users/' + uid + '/shilov').get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]);
      const remote = snap.exists ? snap.data() : null;
      if (remote && S.validState(remote) && (remote.savedAt || 0) > (state.savedAt || 0)) {
        state = clean(S.wakeUp(JSON.parse(JSON.stringify(remote))));
        writeLocal();
        if (view === 'home' || view === 'chapter') render();
      } else if (state.savedAt) push();
      where = 'account';
      paintWhere();
    } catch (e) { /* stays on this device only */ }
  }
  // On the public site: load Supabase only when js/config.js names a project.
  function connectCloud() {
    const cfg = window.SHILOV_SUPABASE;
    if (!cfg || !cfg.url || !cfg.anonKey) return;
    const js = document.createElement('script');
    js.src = S.SUPABASE_JS; js.integrity = S.SUPABASE_SRI; js.crossOrigin = 'anonymous';
    js.onload = () => {
      try {
        const client = window.supabase.createClient(cfg.url, cfg.anonKey);
        cloud = S.cloudSync(client, {
          get: () => state,
          set: next => { keepSafety('before adding progress from your account'); state = clean(S.wakeUp(next)); writeLocal(); if (view === 'home' || view === 'chapter' || view === 'backup') render(); },
          // Progress this browser holds for another account is set aside, never merged into this one.
          claim: id => {
            const was = owner();
            if (was && was !== id) { keepSafety('from the account that was signed in before'); state = S.freshState(); writeLocal(); if (view !== 'puzzle') render(); }
            try { localStorage.setItem(OWNER, id); } catch (e) { /* the account copy still works */ }
          },
          changed: paintWhere
        });
        paintWhere();
      } catch (e) { cloud = null; }
    };
    js.onerror = () => { notice = 'Sign-in is unavailable right now. Progress still saves in this browser.'; paintWhere(); };
    document.head.appendChild(js);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && cloud && cloud.user) cloud.flush(); });
  }
  const signedIn = () => where === 'account' || !!(cloud && cloud.user);
  function whereText() {
    if (notice) return notice;
    if (inClaude) return where === 'account' ? 'Progress saves to your Claude account.' : 'Progress saves on this device.';
    if (!cloud) return 'Progress saves in this browser.';
    if (!cloud.user) return 'Progress saves in this browser only. Sign in to keep it in your account, on any device.';
    const st = cloud.status === 'saving' ? ' Saving…' : cloud.status === 'error' ? ' Couldn’t reach your account just now: it’s safe in this browser and will be saved when you’re back online.' : '';
    return `Progress saves to your account, ${cloud.name()}.${st}`;
  }
  function paintWhere() {
    const el = document.getElementById('where');
    if (el) el.textContent = whereText();
    const ac = document.getElementById('acct');
    if (ac) ac.innerHTML = !cloud ? '' : cloud.user ? '<button class="btn ghost" data-act="signout">Sign out</button>' : '<button class="btn pri" data-act="signin">Sign in with Google</button>';
  }

  // ---------- helpers ----------
  const today = () => S.dayKey();
  const lessonOf = sec => S.LESSONS.find(l => l.sec === sec);
  const done = sec => !!(state.lessons[sec] && state.lessons[sec].done);
  const unlocked = sec => { const i = OPEN_SECS.indexOf(sec); return i === 0 || (i > 0 && done(OPEN_SECS[i - 1])); };
  const openSecs = () => OPEN_SECS.filter(unlocked);
  const secKinds = sec => S.KINDS.filter(k => k.sec === sec);
  const builtKinds = () => S.KINDS.filter(k => OPEN_SECS.includes(k.sec));
  const starRow = k => { const n = Math.min(S.stars(state, k), k.levels); return '★'.repeat(n) + '☆'.repeat(k.levels - n); };
  function fieldLabel(f) {
    if (f === 'det') return 'det';
    if (f === 'N') return '<i>N</i>';
    if (f === 'Mc') return '<span class="ov"><i>M</i></span>';
    const dj = /^([Dl])(\d)$/.exec(f);
    if (dj) return `${dj[1] === 'D' ? '<i>D</i>' : 'λ'}<sub>${dj[2]}</sub>`;
    const mc = /^([MA])(\d)(\d)$/.exec(f);
    if (mc) return `<i>${mc[1]}</i><sub>${mc[2]}${mc[3]}</sub>`;
    const m = /^x(\d)$/.exec(f);
    return m ? `<i>x</i><sub>${m[1]}</sub>` : `<i>${esc(f)}</i>`;
  }

  // ---------- the board ----------
  function boardHTML(b, o = {}) {
    if (!b) return '';
    const n = b.n, mine = o.marks || new Set(), fixed = new Set((b.fixed || []).map(([r, c]) => r + ',' + c));
    const circ = new Set((b.circles || []).map(([r, c]) => r + ',' + c));
    const size = Math.min(68, Math.floor((Math.min(window.innerWidth, 592) - 32 - 52 - 40) / n)); // gutters, board frame, card padding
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
  const CHAPTERS = ['Determinants', 'Linear spaces', 'Systems of linear equations', 'Linear functions of a vector argument', 'Coordinate transformations',
    'The canonical form of the matrix of a linear operator', 'Bilinear and quadratic forms', 'Euclidean spaces', 'Unitary spaces',
    'Quadratic forms in Euclidean and unitary spaces', 'Finite-dimensional algebras and their representations'];
  const reviewOf = sec => S.REVIEWS.find(r => r.after === sec);
  const coverKinds = r => S.KINDS.filter(k => r.covers.includes(k.sec));
  // A node's stars, shown beside its title: earned out of possible.
  const starTag = m => `<span class="sc${m.got ? '' : ' none'}" title="${m.got} of ${m.of} stars">★ ${m.got}<small>/${m.of}</small></span>`;
  function homeHTML() {
    const d = state.days[today()] || { ms: 0, solved: 0 };
    const due = S.dueMistakes(state).length;
    const all = S.mastery(state, builtKinds());
    const started = OPEN_SECS.some(done);
    const ch1 = `<li class="node ${started ? 'open' : 'next'}"><button data-act="chapter"><span class="ring">1</span><span><span class="tl"><span class="t">${CHAPTERS[0]}</span>${starTag(all)}</span><span class="pp">Pages 1–30 · ${OPEN_SECS.filter(done).length} of ${OPEN_SECS.length} Lessons done</span><span class="mbar" title="${all.got} of ${all.of} stars"><i style="width:${all.pct}%"></i></span></span><span class="st">${started ? 'Continue' : 'Start'}</span></button></li>`;
    const rest = [...CHAPTERS.slice(1).map((t, i) => [String(i + 2), t]), ['A', 'Appendix: categories of finite-dimensional spaces']]
      .map(([n, t]) => `<li class="node later"><div><span class="ring">${n}</span><span><span class="t">${t}</span></span><span class="st">Not built yet</span></div></li>`).join('');
    return `<div class="scroll home">
      <div class="head"><div><h1>Linear Algebra</h1><p class="sub">G. E. Shilov’s book, one puzzle at a time.</p></div>
      <button class="rate" data-act="stars" aria-label="How stars work"><b>${all.got} ★</b><span class="lvl">${all.pct}% mastered</span><span>of ${all.of} stars so far <span class="qm">?</span></span></button></div>
      <div class="today"><span>Today: <b>${Math.round(d.ms / 60000)} min</b>, <b>${d.solved}</b> solved</span>
      ${due ? `<button class="due" data-act="mistakes">${due} mistake${due === 1 ? '' : 's'} due</button>` : `<span class="note">No mistakes due</span>`}</div>
      <div class="bkrow"><span>${backupAge()}</span><button class="btn${signedIn() ? ' ghost' : ''}" data-act="backup">${signedIn() ? 'Backups' : 'Back up'}</button></div>
      <ol class="path chapters">${ch1}${rest}</ol>
      <div class="foot"><span id="where"></span><span id="acct"></span></div>
    </div>`;
  }
  // ---------- Chapter 1: the path of Lessons and Review stops ----------
  function chapterHTML() {
    const nextSec = OPEN_SECS.find(s => unlocked(s) && !done(s));
    const node = (st, ring, title, pp, m, label, btn) => {
      const bar = m ? `<span class="mbar" title="${m.got} of ${m.of} stars"><i style="width:${m.pct}%"></i></span>` : '';
      const inner = `<span class="ring">${ring}</span><span><span class="tl"><span class="t">${title}</span>${m ? starTag(m) : ''}</span><span class="pp">${pp}</span>${bar}</span><span class="st">${label}</span>`;
      return `<li class="node ${st}">${btn ? `<button ${btn}>${inner}</button>` : `<div>${inner}</div>`}</li>`;
    };
    const nodes = S.LESSONS.map(l => {
      const st = l.later ? 'later' : done(l.sec) ? 'done' : l.sec === nextSec ? 'next' : unlocked(l.sec) ? 'open' : 'locked';
      const label = { later: 'Not built yet', done: 'Play again', next: 'Start', open: 'Open', locked: 'Locked' }[st];
      const can = st === 'done' || st === 'next' || st === 'open';
      let out = node(st, l.sec, l.title, `Pages ${l.pages}`, l.later ? null : S.mastery(state, secKinds(l.sec)), label, can ? `data-act="lesson" data-sec="${l.sec}"` : '');
      const r = reviewOf(l.sec);
      if (r && !l.later) {
        const rs = done(r.id) ? 'done' : done(r.after) ? 'open' : 'locked';
        out += node('review ' + rs, '↻', r.title, `Mixed puzzles from §${r.covers[0]}–§${r.covers[r.covers.length - 1]}`, S.mastery(state, coverKinds(r)),
          { done: 'Play again', open: 'Review', locked: 'After §' + r.after }[rs], rs === 'locked' ? '' : `data-act="review" data-id="${r.id}"`);
      }
      return out;
    }).join('');
    // The chapter's own header: its Lessons done, a dot for each, and the way to the next one.
    const doneN = OPEN_SECS.filter(done).length;
    const dots = OPEN_SECS.map(s => `<i class="${done(s) ? 'd' : s === nextSec ? 'n' : ''}"></i>`).join('');
    const nextR = !nextSec && S.REVIEWS.find(r => done(r.after) && !done(r.id));
    const go = nextSec ? `<button class="go" data-act="lesson" data-sec="${nextSec}">Next: §${nextSec} →</button>`
      : nextR ? `<button class="go" data-act="review" data-id="${nextR.id}">Next: ${nextR.title} →</button>` : '<span class="lvl">Chapter finished</span>';
    return `<div class="bar"><button class="x" data-act="home" aria-label="Back to the book">←</button><span class="r" style="flex:1;text-align:left">Chapter 1</span></div>
      <div class="scroll home">
      <div class="head"><div><h1>Determinants</h1><p class="sub">Chapter 1 of Shilov’s <i>Linear Algebra</i>, pages 1–30.</p></div>
      <div class="rate chap"><b>${doneN}<small> of ${OPEN_SECS.length}</small></b><span>Lessons done</span><span class="dots" aria-hidden="true">${dots}</span>${go}</div></div>
      <ol class="path">${nodes}</ol>
      ${OPEN_SECS.some(done) ? '<button class="btn wide" data-act="practice">Practice: mixed puzzles from every Lesson you have done</button>' : ''}
    </div>`;
  }
  function backupAge() {
    if (signedIn()) return 'Saved to your account. A backup file is optional.';
    if (!state.lastBackup) return 'No backup file yet';
    const days = S.daysBetween(S.dayKey(new Date(state.lastBackup)), today());
    return 'Last backup: ' + (days === 0 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago');
  }
  function describe(s) {
    const lessons = Object.keys(s.lessons || {}).filter(k => s.lessons[k].done && !/^R/.test(k)).length;
    const played = Object.keys(s.days || {}).length;
    const when = s.savedAt ? new Date(s.savedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'never saved';
    const st = s.skills ? Object.values(s.skills).reduce((n, x) => n + x.stars, 0) : null;
    return `${st === null ? 'rating ' + Math.round(s.player.r) : st + ' star' + (st === 1 ? '' : 's')}, ${lessons} lesson${lessons === 1 ? '' : 's'} done, ${s.mistakes.length} in the Mistakes queue, ${played} day${played === 1 ? '' : 's'} played, last saved ${when}`;
  }
  // The phone's share sheet (Drive, Gmail, Files…). Chrome only shares some file types, so the shared copy is a .txt.
  const shareable = () => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'x.txt', { type: 'text/plain' })] })); } catch (e) { return false; } };
  function backupHTML() {
    const canFile = downloads || !inClaude, canShare = shareable(), safe = loadSafety();
    const now = cloud && cloud.user ? `It already saves to your account (${esc(cloud.name())}), so any computer or phone where you sign in picks it up. A backup file is an extra copy you keep.`
      : where === 'account' ? 'It already saves to your Claude account, so a new phone signed in to the same account picks it up. A backup file is an extra copy you keep.'
      : cloud ? 'It saves only in this browser. Sign in on the home screen to keep it in your account, or keep a backup file so you can move it or restore it later.'
      : 'It saves only on this device. Keep a backup file so you can move it to a new device or restore it later.';
    return `<div class="bar"><button class="x" data-act="home" aria-label="Back to the path">✕</button><span class="r" style="flex:1;text-align:left">Backup</span></div>
      <div class="scroll">
      <div class="card"><h2>Save a copy</h2>
        <p class="note">Your progress now: ${esc(describe(state))}.</p>
        <p>${now}</p>
        <div class="btns">${canShare ? '<button class="btn pri" data-act="share">Share to Drive…</button>' : ''}${canFile ? `<button class="btn${canShare ? '' : ' pri'}" data-act="savefile">Save backup file</button>` : ''}<button class="btn" data-act="copy">Copy as text</button></div>
        ${canShare ? '<p class="note">Share opens your phone’s share sheet: pick Drive to keep the copy there, or send it anywhere else.</p>' : ''}
        ${canFile ? '<p class="note">A saved file goes to your Downloads folder. On Android, open the Files app, then Downloads.</p>' : '<p class="note">Saving files isn’t available here. Copy the text and keep it in a note.</p>'}
      </div>
      <div class="card"><h2>Restore</h2>
        <p class="note">Pick a backup file, or paste a copied backup, for example one saved from the game in Claude. You’ll see what’s in it before anything changes. To pick one from Drive, open the menu (☰) in the file picker and choose Drive.</p>
        <div class="btns"><label class="btn" for="file">Choose backup file</label><input type="file" id="file" hidden></div>
        <textarea id="paste" aria-label="Paste a copied backup" placeholder="…or paste a copied backup here"></textarea>
        <div class="btns"><button class="btn" data-act="readpaste">Check pasted text</button></div>
        ${incoming ? `<div class="confirm"><p><b>This backup:</b> ${esc(describe(incoming))}.</p><p><b>Your progress now:</b> ${esc(describe(state))}.</p>
          <p class="note"><b>Add to my progress</b> keeps everything from both: the most stars of each skill, every finished Lesson. <b>Replace</b> keeps only the backup${signedIn() ? ', here and in your account' : ''}.</p>
          <div class="btns"><button class="btn pri" data-act="restore">Add to my progress</button><button class="btn ghost" data-act="replace">Replace my progress</button><button class="btn ghost" data-act="cancelrestore">Cancel</button></div></div>` : ''}
      </div>
      <p class="note" id="bkmsg" role="status">${esc(bkmsg)}</p>
      ${safe ? `<div class="card"><h2>Safety copy</h2><p class="note">Kept automatically on this device ${esc(new Date(safe.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}, ${esc(safe.why)}: ${esc(describe(safe.state))}.</p>
        <div class="btns"><button class="btn" data-act="safety">Add it to my progress</button></div></div>` : ''}
      <div class="card"><h2>Start over</h2><p class="note">Erases all progress${signedIn() ? ' on this device and in your account' : ' on this device'}. A safety copy stays on this device, but save a backup file too.</p>
        <button class="btn ghost" data-act="wipe">${wipe ? 'Press again to erase everything' : 'Start over'}</button></div>
      </div>`;
  }
  function saveFile() {
    const filename = 'shilov-backup-' + today() + '.json', data = JSON.stringify(state);
    const ok = () => { state.lastBackup = Date.now(); save(); bkmsg = 'Saved ' + filename + ' to your Downloads folder.'; render(); };
    if (downloads) {
      downloads.save({ filename, data }).then(ok, e => {
        bkmsg = e && e.code === 'declined' ? 'Not saved.' : e && e.code === 'host_unavailable' ? 'This app can’t save files. Use Copy as text, or open the page in a browser.' : 'Saving didn’t work here. Use Copy as text instead.';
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
    const filename = 'shilov-backup-' + today() + '.txt';
    const file = new File([JSON.stringify(state)], filename, { type: 'text/plain' });
    navigator.share({ files: [file], title: filename }).then(() => {
      state.lastBackup = Date.now(); save(); bkmsg = 'Shared ' + filename + '.'; render();
    }, e => {
      if (e && e.name === 'AbortError') return; // the player closed the share sheet
      bkmsg = 'Sharing isn’t allowed here. Use Save backup file, then share that file from your Files app.'; render();
    });
  }
  function takeIncoming(text) {
    try { const s = JSON.parse(text); if (!S.validState(s)) throw 0; incoming = s; bkmsg = ''; }
    catch (e) { incoming = null; bkmsg = 'That isn’t a backup of this game.'; }
    render();
    const el = app.querySelector('.confirm') || document.getElementById('bkmsg');
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  // ---------- worked examples ----------
  function introHTML() {
    const l = lessonOf(intro.sec), c = l.cards[intro.i], last = intro.i === l.cards.length - 1;
    return `<div class="bar"><button class="x" data-act="up" aria-label="Back to the path">✕</button><div class="prog">${l.cards.map((_, i) => `<span class="${i < intro.i ? 'ok' : i === intro.i ? 'now' : ''}"></span>`).join('')}</div><span class="r">§${l.sec}</span></div>
      <div class="scroll"><div class="tag">Worked example · ${l.title} · Shilov, pages ${l.pages}</div>
      <div class="card"><h2>${c.title}</h2><div class="prompt">${c.html}</div>${boardHTML(c.board)}</div></div>
      <div class="dock"><div class="acts">${intro.i ? '<button class="btn" data-act="cardback">Back</button>' : '<button class="btn ghost" data-act="skip">Skip</button>'}
      <button class="btn pri" data-act="${last ? 'go' : 'cardnext'}">${last ? 'Start the puzzles' : 'Next'}</button></div></div>`;
  }

  // ---------- a run ----------
  function startRun(mode, sec, review) {
    run = S.planRun(state, mode, sec);
    if (!run.slots.length) { run = null; return; }
    if (review) Object.assign(run, { review: review.id, covers: review.covers.filter(x => OPEN_SECS.includes(x)) });
    Object.assign(run, { i: 0, used: [], results: [], stars0: S.mastery(state, builtKinds()).got, ms: 0, queued0: state.mistakes.length });
    next();
  }
  function next() {
    if (run.i >= run.slots.length) return finishRun();
    const slot = run.slots[run.i];
    const f = slot.only ? { kindId: slot.only, level: S.chooseLevel(state, S.byId[slot.only]), seed: S.newSeed() } : S.fillSlot(state, slot, S.KINDS, run.sec, run.mode === 'review' ? run.covers : run.mode === 'practice' ? OPEN_SECS.filter(done) : openSecs(), run.used, S.newSeed());
    const inst = S.make(f.kindId, f.level, f.seed);
    cur = { f, inst, kind: S.byId[f.kindId], tries: 0, hinted: false, t0: Date.now(), marks: new Set(), a: freshAnswer(inst) };
    sheet = null; view = 'puzzle'; render();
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
    if (t === 'keypad') return a.vals.map(v => parseInt(v.replace('−', '-'), 10));
    if (t === 'choice') return a.sel;
    if (t === 'sort') return { moves: a.moves, final: a.perm };
    if (t === 'rooks') return a.rc;
    if (t === 'order') return a.placed;
    if (t === 'line') return a.sel;
    if (t === 'rows') return { moves: a.hist.length, M: a.M, sgn: a.sgn, vals: a.vals.map(v => parseInt(v.replace('−', '-'), 10)) };
  }
  function ready() {
    const t = cur.inst.input.type, a = cur.a;
    if (t === 'keypad') return a.vals.every(v => /^−?\d+$/.test(v));
    if (t === 'choice') return cur.inst.input.multi ? a.sel.length > 0 : a.sel !== null;
    if (t === 'sort') return a.perm.every((v, i) => v === i); // Check only once sorted: the moves are the answer
    if (t === 'rooks') return a.rc.every(c => c >= 0);
    if (t === 'order') return a.pool.length === 0;
    if (t === 'line') return a.sel !== null;
    if (t === 'rows') return cur.inst.input.goal === 'zero' ? a.M.some(r => r.every(v => v === 0)) : a.vals.every(v => /^−?\d+$/.test(v));
  }
  function tagHTML() {
    const k = cur.kind, l = lessonOf(k.sec);
    const what = { gen: k.name, concept: 'Concept puzzle', proof: 'Proof puzzle', boss: '<b>Boss puzzle</b> · ' + k.name }[k.type];
    return `${cur.f.mistakeId ? '<b>From your mistakes</b> · ' : ''}${what} · §${k.sec} ${l ? l.title : ''}`;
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
      return `<ol class="placed">${a.placed.map(k => `<li><button data-act="unplace" data-k="${k}">${step(k)}</button></li>`).join('') || '<li class="slot-empty">Tap the steps below in order. Tap a placed step to take it back.</li>'}</ol>
        ${a.pool.length ? `<div class="pool">${a.pool.map(k => `<button data-act="place" data-k="${k}">${step(k)}</button>`).join('')}</div>` : ''}`;
    }
    if (inp.type === 'rows') return rowsHTML();
    if (inp.type === 'line') return `<ol class="lines">${inp.lines.map((s, i) => `<li><button class="${a.sel === i ? 'sel' : ''}" data-act="line" data-i="${i}">${s}</button></li>`).join('')}</ol>`;
    return '';
  }
  // The row-Move board: tap a row, then another. Add puts k times the first onto the second; Swap exchanges them.
  function rowsHTML() {
    const inp = cur.inst.input, a = cur.a, n = a.M.length;
    const size = Math.min(60, Math.floor((Math.min(window.innerWidth, 592) - 32 - 52 - 40 - 48) / n));
    const fs = Math.round(size * (Math.max(...a.M.flat().map(v => String(Math.abs(v)).length)) > 2 ? 0.32 : 0.4));
    let cells = '';
    a.M.forEach(row => { const z = row.every(v => v === 0); row.forEach(v => { cells += `<div class="cell${z ? ' z' : ''}"><span class="lab">${v < 0 ? '−' + (-v) : v}</span></div>`; }); });
    const handles = a.M.map((_, r) => `<button class="rh${a.pick === r ? ' sel' : ''}" data-act="rowpick" data-i="${r}" style="height:${size}px" aria-label="row ${r + 1}">R${r + 1}</button>`).join('');
    const k = a.k < 0 ? '−' + (-a.k) : a.k;
    const zr = a.M.findIndex(r => r.every(v => v === 0));
    const status = inp.goal === 'zero' && zr >= 0 ? `R${zr + 1} is all zeros. Press Check.` : a.pick === null
      ? (a.mode === 'add' ? 'Tap the row to add from.' : 'Tap the first of two rows to swap.')
      : (a.mode === 'add' ? `Now tap the row that gets ${k} × R${a.pick + 1} added.` : `Now tap the row to swap with R${a.pick + 1}.`);
    const factor = a.sgn < 0 ? ' · sign flipped' : '';
    return `<div class="boardwrap rm"><div class="rhs">${handles}</div><div class="board"><div class="bars"><div class="grid" style="--n:${n};--c:${size}px;--fs:${fs}px">${cells}</div></div></div></div>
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
      pad = `<div class="fields">${inp.fields.map((f, i) => `<button class="fld${a.act === i ? ' act' : ''}" data-act="field" data-i="${i}"><span class="lab">${fieldLabel(f)} =</span><span class="val">${esc(a.vals[i] || '')}</span></button>`).join('')}</div>
        ${keys ? `<div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map(k => `<button class="key" data-act="key" data-k="${k}" aria-label="${k === '⌫' ? 'delete' : k === '−' ? 'minus' : k}">${k}</button>`).join('')}</div>` : '<p class="note keyhint">Tap det = when you are ready to answer.</p>'}`;
    }
    return `<div class="dock">${pad}<div class="acts"><button class="btn" data-act="hint" ${cur.hinted ? 'disabled' : ''}>Hint</button><button class="btn pri" data-act="check" ${ready() ? '' : 'disabled'}>Check</button></div></div>`;
  }
  function puzzleHTML() {
    const marks = cur.marks, inst = cur.inst, scratch = inst.board && inst.board.scratch;
    const prog = run.slots.map((_, i) => `<span class="${i < run.results.length ? ({ 1: 'ok', 0.5: 'half', 0: 'no' }[run.results[i]] || 'no') : i === run.i ? 'now' : ''}"></span>`).join('');
    const board = inst.input.type === 'rooks' ? '' : boardHTML(inst.board, { tap: scratch, marks });
    return `<div class="bar"><button class="x" data-act="up" aria-label="Leave this run">✕</button><div class="prog">${prog}</div><button class="r stars" data-act="stars" aria-label="${S.stars(state, cur.kind)} of ${cur.kind.levels} stars. How stars work">${starRow(cur.kind)}</button></div>
      <div class="scroll"><div class="tag">${tagHTML()}</div><div class="prompt">${inst.prompt}</div>
      ${cur.hinted ? `<div class="hintbox">${inst.hint}</div>` : ''}${board}${widgetHTML()}</div>
      ${dockHTML()}${sheet ? sheetHTML() : ''}`;
  }

  // ---------- checking ----------
  function check() {
    if (!ready() || (sheet && sheet.kind !== 'retry')) return;
    const res = cur.inst.check(answer());
    if (res.ok) return finish(true, '');
    if (cur.tries === 0) { cur.tries = 1; sheet = { kind: 'retry', why: res.why }; return render(); }
    finish(false, res.why);
  }
  function finish(solved, why) {
    const score = !solved || cur.hinted ? 0 : cur.tries === 0 ? 1 : 0.5;
    const ms = Math.min(Date.now() - cur.t0, 4 * 60000);
    const rec = S.record(state, cur.kind, { level: cur.f.level, seed: cur.f.seed, score, failed: !solved, mistakeId: cur.f.mistakeId });
    const day = state.days[today()]; day.ms += ms; run.ms += ms;
    run.results.push(score);
    save();
    const steps = solved ? null : cur.inst.walk(answer());
    sheet = { kind: 'done', solved, score, why, rec, steps, step: 0 };
    render();
  }
  function sheetHTML() {
    const s = sheet, inst = cur.inst;
    if (s.kind === 'retry') return `<div class="sheet mid"><div class="in"><h3>Not quite</h3>${s.why ? `<p>${s.why}</p>` : ''}<p class="note">One more try${cur.hinted ? '' : ', or take the Hint'}.</p><div class="row"><button class="btn pri" data-act="retry">Try again</button></div></div></div>`;
    const title = s.solved ? (s.score === 1 ? 'Solved' : cur.hinted ? 'Solved, with the Hint' : 'Solved on the retry') : 'Missed';
    const cls = s.solved ? (s.score === 1 ? 'good' : 'mid') : 'bad';
    const delta = s.rec.star ? '<span class="delta up">+★</span>' : '';
    const skill = `<p class="skill"><b>${cur.kind.name}</b> <span class="stars">${starRow(cur.kind)}</span> ${skillNote(s.rec)}</p>`;
    let body = '';
    if (s.steps) {
      const st = s.steps[s.step];
      body = (s.step === 0 ? `${s.why ? `<p>${s.why}</p>` : ''}<p><b>Answer:</b> ${inst.answerHTML}</p>` : '') +
        `<div class="walk"><div class="n">Walkthrough, step ${s.step + 1} of ${s.steps.length}</div><div class="prompt">${st.html}</div>${boardHTML(st.board)}</div>` +
        `<p class="note">This puzzle goes into your Mistakes queue and comes back tomorrow.</p>`;
    } else if (s.seeWalk) {
      const steps = cur.inst.walk(answer()), st = steps[s.step];
      body = `<div class="walk"><div class="n">Walkthrough, step ${s.step + 1} of ${steps.length}</div><div class="prompt">${st.html}</div>${boardHTML(st.board)}</div>`;
      s.count = steps.length;
    } else body = inst.explain ? `<p>${inst.explain}</p>` : '';
    const count = s.steps ? s.steps.length : s.count || 0;
    const more = (s.steps || s.seeWalk) && s.step < count - 1;
    const btns = more ? `<button class="btn" data-act="wnext">Next step</button><button class="btn pri" data-act="continue">Continue</button>`
      : `${s.solved && !s.seeWalk ? '<button class="btn" data-act="seewalk">Walkthrough</button>' : ''}<button class="btn pri" data-act="continue">Continue</button>`;
    return `<div class="sheet ${cls}"><div class="in">${delta}<h3>${title}</h3>${s.step === 0 ? skill : ''}${body}<div class="row">${btns}</div></div></div>`;
  }
  function skillNote(r) {
    if (r.star) return r.stars === r.max ? 'Mastered.' : `New star, ${r.stars} of ${r.max}.`;
    if (r.stars >= r.max) return 'Mastered.';
    if (r.reset) return 'The count toward the next star starts over.';
    if (r.run) return `${r.need - r.run} more clean solve${r.need - r.run === 1 ? '' : 's'} for the next star.`;
    return 'A clean solve (first try, no Hint) counts toward the next star.';
  }
  // How stars work: four small pictures, each with one sentence, instead of paragraphs of rules.
  function starHelpHTML() {
    let mine = '';
    if (view === 'puzzle' && cur) {
      const k = cur.kind, sk = state.skills[k.id] || { stars: 0, run: 0 };
      const note = skillNote({ star: false, reset: false, stars: sk.stars, max: k.levels, run: sk.run, need: k.type === 'gen' ? S.NEED : 1 });
      mine = `<div class="mine"><span class="stars">${starRow(k)}</span><span><b>${k.name}</b><br>${note}</span></div>`;
    }
    const ok = '<i class="t ok">✓</i>', miss = '<i class="t no">✗</i>', star = '<i class="t st">★</i>', to = '<i class="to">→</i>';
    const clean = ok.repeat(S.NEED), all = S.mastery(state, builtKinds());
    const frame = (pic, text) => `<div class="fr"><div class="pic" aria-hidden="true">${pic}</div><p>${text}</p></div>`;
    return `<div class="sheet help"><div class="in"><h3>How stars work</h3>${mine}
      ${frame(clean + to + star, `Solve a puzzle <b>right first time, without the Hint</b>, ${S.NEED === 2 ? 'twice' : S.NEED + ' times'} in a row: that’s a star.`)}
      ${frame(`<span class="g">${ok + miss + to}</span><span class="g">${clean + to + star}</span>`, 'A miss only restarts the count. <b>You never lose a star.</b>')}
      ${frame('<span class="lad"><b>★</b><b>★</b><span>☆</span><span>☆</span></span>', 'Each star opens a harder level of that puzzle, up to four.')}
      ${frame(`<span class="meter"><span style="width:${Math.max(all.pct, 3)}%"></span></span><b class="pct">${all.pct}%</b>`, `<b>Mastered</b> is the stars you have out of all there are: ${all.got} of ${all.of} so far.`)}
      <p class="foot">Concept, Proof and Boss puzzles take one clean solve. Earlier skills drop back in now and then, so they stick.</p>
      <div class="row"><button class="btn pri" data-act="closestars">Got it</button></div></div></div>`;
  }
  function finishRun() {
    const id = run.mode === 'lesson' ? run.sec : run.mode === 'review' ? run.review : null;
    if (id) { const l = state.lessons[id] || (state.lessons[id] = { done: false, runs: 0 }); l.done = true; l.runs++; save(); }
    view = 'summary'; cur = null; sheet = null; render();
  }
  function summaryHTML() {
    const solved = run.results.filter(x => x > 0).length, all = S.mastery(state, builtKinds()), d = all.got - run.stars0;
    const rv = run.review && S.REVIEWS.find(r => r.id === run.review);
    const sec = run.sec ? S.mastery(state, secKinds(run.sec)) : rv ? S.mastery(state, coverKinds(rv)) : null;
    const added = Math.max(0, run.results.filter(x => x === 0).length);
    const title = run.mode === 'lesson' ? `§${run.sec} ${lessonOf(run.sec).title}: done` : rv ? `${rv.title}: done` : run.mode === 'mistakes' ? 'Mistakes reviewed' : 'Practice done';
    return `<div class="scroll home"><h1>${title}</h1>
      <div class="stats"><div class="stat"><b>${solved} / ${run.results.length}</b><span>solved</span></div>
      <div class="stat"><b>+${d} ★</b><span>${sec ? `${run.sec ? '§' + run.sec : 'These sections'} now ${sec.pct}% mastered` : `${all.pct}% mastered`}</span></div>
      <div class="stat"><b>${Math.max(1, Math.round(run.ms / 60000))} min</b><span>this run</span></div>
      <div class="stat"><b>${S.dueMistakes(state).length + state.mistakes.filter(m => m.due > today()).length}</b><span>in the Mistakes queue</span></div></div>
      ${run.mode === 'lesson' ? `<p class="sub">To read this part of the book: Shilov §${run.sec}, pages ${lessonOf(run.sec).pages}.</p>` : ''}
      <div style="margin-top:20px"><button class="btn pri wide" data-act="up">${base === 'chapter' ? 'Back to the path' : 'Back to the book'}</button></div></div>`;
  }

  // ---------- render and events ----------
  function render() {
    app.innerHTML = view === 'home' ? homeHTML() : view === 'chapter' ? chapterHTML() : view === 'backup' ? backupHTML() : view === 'intro' ? introHTML() : view === 'puzzle' ? puzzleHTML() : summaryHTML();
    if (starHelp) app.insertAdjacentHTML('beforeend', starHelpHTML());
    if (view === 'home') paintWhere();
  }
  function keyIn(k) {
    const a = cur.a, v = a.vals[a.act];
    if (k === '⌫') a.vals[a.act] = v.slice(0, -1);
    else if (k === '−') a.vals[a.act] = v.startsWith('−') ? v.slice(1) : '−' + v;
    else if (v.replace('−', '').length < 9) a.vals[a.act] = (v === '0' ? '' : v === '−0' ? '−' : v) + k;
  }
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act, i = +b.dataset.i;
    if (act === 'stars') { starHelp = true; return render(); }
    if (act === 'closestars') { starHelp = false; return render(); }
    if (act === 'home' || act === 'chapter' || act === 'up') {
      view = base = act === 'up' ? base : act; run = null; cur = null; sheet = null; wipe = false; incoming = null; bkmsg = '';
      return render();
    }
    if (act === 'review') return startRun('review', null, S.REVIEWS.find(r => r.id === b.dataset.id));
    if (act === 'lesson') { intro = { sec: b.dataset.sec, i: 0 }; view = 'intro'; return render(); }
    if (act === 'cardnext') { intro.i++; return render(); }
    if (act === 'cardback') { intro.i--; return render(); }
    if (act === 'skip' || act === 'go') return startRun('lesson', intro.sec);
    if (act === 'practice') return startRun('practice', null);
    if (act === 'mistakes') return startRun('mistakes', null);
    if (act === 'backup') { view = 'backup'; wipe = false; incoming = null; bkmsg = ''; return render(); }
    if (act === 'savefile') return saveFile();
    if (act === 'share') return shareFile();
    if (act === 'copy') {
      const txt = JSON.stringify(state);
      Promise.resolve().then(() => navigator.clipboard.writeText(txt)).then(() => { state.lastBackup = Date.now(); save(); bkmsg = 'Copied. Paste it into a note to keep it.'; render(); },
        () => { bkmsg = 'Couldn’t copy automatically. The text is in the box: select it and copy.'; render(); const ta = document.getElementById('paste'); ta.value = txt; ta.select(); });
      return;
    }
    if (act === 'readpaste') return takeIncoming(document.getElementById('paste').value);
    if (act === 'cancelrestore') { incoming = null; return render(); }
    if (act === 'restore') {
      if (!incoming) return;
      keepSafety('before a backup was added');
      state = clean(S.wakeUp(S.mergeStates(state, incoming))); incoming = null; save();
      bkmsg = 'Added the backup to your progress.'; return render();
    }
    if (act === 'replace') {
      if (!incoming) return;
      keepSafety('before a backup replaced it');
      state = clean(S.wakeUp(JSON.parse(JSON.stringify(incoming)))); incoming = null; save();
      if (cloud && cloud.user) cloud.flush(true);
      bkmsg = 'Replaced your progress with the backup.'; return render();
    }
    if (act === 'safety') {
      const safe = loadSafety(); if (!safe) return;
      state = clean(S.wakeUp(S.mergeStates(state, safe.state))); save();
      bkmsg = 'Added the safety copy to your progress.'; return render();
    }
    if (act === 'signin') { if (cloud) cloud.signIn(); return; }
    if (act === 'signout') {
      if (!cloud) return;
      notice = 'Saving to your account before signing out…'; paintWhere();
      cloud.signOut().then(r => {
        if (!r.ok) { notice = 'Couldn’t reach your account, so you are still signed in and nothing was lost. Try again when you’re online.'; return paintWhere(); }
        keepSafety('when you signed out'); // the account has it; this browser starts fresh for whoever plays next
        try { localStorage.removeItem(OWNER); } catch (e) { /* nothing to remove */ }
        state = S.freshState(); writeLocal(); notice = ''; render();
      });
      return;
    }
    if (act === 'wipe') {
      if (wipe) {
        keepSafety('before Start over');
        state = Object.assign(S.freshState(), { lastBackup: state.lastBackup }); save(); wipe = false; bkmsg = 'Progress erased. A safety copy is on the Backup screen.';
        if (cloud && cloud.user) cloud.flush(true);
      }
      else wipe = true;
      return render();
    }
    if (!cur) return;
    const a = cur.a;
    if (act === 'continue') {
      if (cur.f.mistakeId || run.mode !== 'mistakes') { /* recorded already */ }
      run.used.push(cur.f.kindId); run.i++; return next();
    }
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
    e.target.files[0].text().then(takeIncoming, () => { bkmsg = 'Couldn’t read that file.'; render(); });
  });
  document.addEventListener('keydown', e => {
    if (starHelp) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); starHelp = false; render(); } return; }
    if (view !== 'puzzle' || !cur || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!sheet) return check();
      const btn = app.querySelector('.sheet .btn.pri'); if (btn) btn.click();
      return;
    }
    if (sheet || !cur.inst.input.fields) return;
    const a = cur.a;
    if (/^[0-9]$/.test(e.key)) keyIn(e.key);
    else if (e.key === '-') keyIn('−');
    else if (e.key === 'Backspace') keyIn('⌫');
    else if (e.key === 'Tab') { e.preventDefault(); a.act = (a.act + (e.shiftKey ? a.vals.length - 1 : 1)) % a.vals.length; }
    else return;
    render();
  });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(render, 150); });

  // ---------- start ----------
  function start(hot) {
    const local = loadLocal();
    state = clean(S.wakeUp(S.validState(hot) ? hot : local || Object.assign(S.freshState(), { savedAt: 0 })));
    render();
    connect();
    const m = /^#try-(.+)$/.exec(location.hash); // developer link: #try-<kind id> opens one puzzle of that kind
    if (m && S.byId[m[1]]) { run = { mode: 'practice', sec: null, slots: [{ only: m[1] }], i: 0, used: [], results: [], stars0: S.mastery(state, builtKinds()).got, ms: 0 }; next(); }
  }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => state);
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start); else start(window.claude && window.claude.hot ? window.claude.hot.data : null);
}
