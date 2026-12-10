/* Sound effects: a chime for a solve (a new star included), a soft note for a miss and a fanfare when a run
   is finished, a stinger when a Boss puzzle appears, and a rising bell chord when the player reaches a new prestige
   (made here with Web Audio, so it needs no file). The files live in assets/audio/ (credits in README.md).
   Two buttons in the top bar (js/ui.js), each choice kept in this browser only, never in the save, and followed by
   every open tab:
   - The speaker: sound effects, on until the player turns them off. They always follow a click, which is all a
     browser asks before playing sound.
   - The music notes: off until the player turns it on. A soft piano loop (assets/audio/music.mp3), only in the game installed as an app
     (manifest.webmanifest). Browsers hold back sound until the first click on every load, but let an installed app
     play at once, so in a browser tab the music is left out and its button is greyed with a note saying so. In the
     app, a bubble points at the button until the player turns music on (or off) or closes the bubble.
   The effects are fetched once and decoded into memory, and played through Web Audio. An <audio> element left alone
   for minutes (a long Boss puzzle, say) can drop its buffered data and take seconds to load it again; a decoded
   buffer starts at once. Every tap or key also wakes the audio context, so it is running before the sound is due.
   Where Web Audio is missing, or a file hasn't decoded yet, the <audio> element plays it instead.
   During a Lesson an inaudible signal keeps Bluetooth headphones awake, so a sound isn't late (see stayAwake).
   The music plays quietly on the pages between runs, and fades out while the player reads a Lesson's cards or
   solves a puzzle (js/ui.js says which page is showing). It streams from an <audio> element whose own volume fades
   it; only where that volume can't be set (iPhones) does it go through Web Audio, which waits for the first tap.
   It pauses while the window is hidden. */
(function () {
  'use strict';
  const S = window.Shilov || (window.Shilov = {});
  const KEY = 'shilov-sound', MKEY = 'shilov-music', TIP = 'shilov-music-tip';
  const FILES = { correct: 'correct.mp3', wrong: 'wrong.mp3', done: 'lesson_complete.mp3', boss: 'boss.mp3' };
  const VOLUME = 0.5;
  let store; try { store = window.localStorage; } catch (e) { store = null; }
  const read = k => { try { return store ? store.getItem(k) : null; } catch (e) { return null; } };
  let on = read(KEY) !== 'off', musicOn = read(MKEY) === 'on'; // sounds start on, music off
  // Running as the installed app, in its own window, rather than in a browser tab.
  const app = !!((window.matchMedia && ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay']
    .some(m => matchMedia(`(display-mode: ${m})`).matches)) || window.navigator.standalone === true);
  const tipNow = () => app && read(MKEY) === null && read(TIP) === null;
  let tip = tipNow();

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null; try { ctx = AC ? new AC() : null; } catch (e) { ctx = null; }
  const wake = () => { if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume().catch(() => {}); };
  /* Until the player first interacts, browsers keep audio silent. Which events count differs: Chrome takes a
     pointerdown, Safari and iPhones only a finished tap or click (or a key). So every one of them wakes the audio,
     and starts the music if it should be playing and isn't yet audible: paused, or playing into a context that is
     still suspended. */
  const musicLive = () => musicEl && !musicEl.paused && (!musicGain || ctx.state === 'running');
  ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown', 'keyup'].forEach(t => window.addEventListener(t, () => {
    wake();
    if (!lead && !document.hidden) claim(); // the window being used takes the music
    if (playing() && !musicLive()) { try { musicApply(); } catch (e) { /* never worth an error */ } }
  }, { capture: true, passive: true }));

  /* One player at a time. With the game open twice (the installed app and a browser tab, say), only one window plays
     the music: the one most recently opened, shown, focused or clicked. It says so on a BroadcastChannel and the
     others fade out; when it is hidden or closed it lets go, and another visible window takes over. A tie goes to
     the later claim. Browsers without BroadcastChannel simply play in every window, as before. */
  const ME = Math.random().toString(36).slice(2);
  let lead = true, leadAt = Date.now(), bc = null;
  try { bc = typeof BroadcastChannel === 'function' ? new BroadcastChannel('shilov-music') : null; } catch (e) { bc = null; }
  function claim() {
    lead = true; leadAt = Date.now();
    if (bc) try { bc.postMessage({ claim: ME, at: leadAt }); } catch (e) { /* alone, then */ }
  }
  function letGo() {
    if (!lead) return;
    lead = false;
    if (bc) try { bc.postMessage({ free: ME }); } catch (e) { /* nobody to tell */ }
  }
  if (bc) bc.onmessage = e => {
    const d = e.data || {};
    if (d.claim && d.claim !== ME && lead && (d.at > leadAt || (d.at === leadAt && d.claim > ME))) { lead = false; try { musicApply(); } catch (err) { /* never worth an error */ } }
    else if (d.free && !lead && !document.hidden && app && musicOn && wantMusic) { claim(); try { musicApply(); } catch (err) { /* never worth an error */ } }
  };
  if (!document.hidden) claim();
  window.addEventListener('focus', () => { if (!document.hidden && !lead) { claim(); try { musicApply(); } catch (e) { /* never worth an error */ } } });
  window.addEventListener('pagehide', letGo);

  const MUSIC = 'assets/audio/music.mp3', MUSIC_VOL = 0.14, FADE_IN = 2, FADE_OUT = 0.7;
  let musicEl = null, musicGain = null, wantMusic = false, musicStop = 0, musicStep = 0;
  const playing = () => app && musicOn && wantMusic && !document.hidden && lead;
  function musicSetup() {
    if (musicEl || typeof Audio !== 'function') return;
    musicEl = new Audio(MUSIC); musicEl.loop = true; musicEl.preload = 'auto';
    musicEl.volume = 0.5;
    const fixed = musicEl.volume !== 0.5; // an iPhone ignores the element's volume
    musicEl.volume = 0;
    if (fixed && ctx) {
      try { const src = ctx.createMediaElementSource(musicEl); musicGain = ctx.createGain(); musicGain.gain.value = 0; src.connect(musicGain); musicGain.connect(ctx.destination); }
      catch (e) { musicGain = null; }
    }
  }
  function musicFade(to, secs) {
    if (musicGain) {
      const g = musicGain.gain, t = ctx.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + secs);
      return;
    }
    clearInterval(musicStep);
    const from = musicEl.volume, t0 = Date.now();
    musicStep = setInterval(() => {
      const f = Math.min((Date.now() - t0) / (secs * 1000), 1);
      try { musicEl.volume = from + (to - from) * f; } catch (e) { /* volume can't be set: leave it */ }
      if (f >= 1) clearInterval(musicStep);
    }, 40);
  }
  function musicApply() {
    const play = playing();
    if (!play && !musicEl) return;
    musicSetup();
    if (!musicEl) return;
    clearTimeout(musicStop);
    if (play) {
      wake();
      const p = musicEl.play(); if (p && p.catch) p.catch(() => {}); // refused before the first tap: the next one starts it
      musicFade(MUSIC_VOL, FADE_IN);
    } else {
      musicFade(0, FADE_OUT);
      musicStop = setTimeout(() => { if (!playing()) musicEl.pause(); }, FADE_OUT * 1000 + 50);
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) letGo(); else claim();
    try { musicApply(); } catch (e) { /* never worth an error */ }
  });
  /* Both choices hold in every open tab of the game: when another tab turns one off or on, this one follows at
     once, and tells js/ui.js to redraw its buttons. */
  window.addEventListener('storage', e => {
    if (e.key !== KEY && e.key !== MKEY && e.key !== TIP) return;
    on = read(KEY) !== 'off'; musicOn = read(MKEY) === 'on'; tip = tipNow(); stayAwake();
    try { musicApply(); } catch (err) { /* never worth an error */ }
    try { window.dispatchEvent(new Event('shilov-sound')); } catch (err) { /* the buttons redraw on the next render */ }
  });
  const keep = (k, v) => { try { if (store) store.setItem(k, v ? 'on' : 'off'); } catch (e) { /* the choice lasts this visit only */ } };

  const buffers = {}, cache = {};
  function audio(name) {
    if (!cache[name] && typeof Audio === 'function') { cache[name] = new Audio('assets/audio/' + FILES[name]); cache[name].preload = 'auto'; cache[name].volume = VOLUME; }
    return cache[name];
  }
  function load(name) {
    if (!ctx || typeof fetch !== 'function') { audio(name); return; }
    fetch('assets/audio/' + FILES[name])
      .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(data => new Promise((ok, no) => { const p = ctx.decodeAudioData(data, ok, no); if (p && p.then) p.then(ok, no); }))
      .then(b => { buffers[name] = b; })
      .catch(() => audio(name)); // can't decode here: fall back to the <audio> element
  }
  Object.keys(FILES).forEach(load);

  /* Bluetooth headphones and speakers. When a page's Web Audio has been silent for a while, Chrome stops sending
     sound to the device, and a wireless one then takes a second or two to wake for the next sound: the chime for a
     solve came late. So while a Lesson is open (its cards and puzzles) and sound effects are on, a constant signal
     far too quiet to hear (1/10000 of full scale, steady, so no tone) keeps the output awake. It stops between
     runs, when effects are off and while the window is hidden. */
  let awake = null, wantAwake = false;
  function stayAwake() {
    const want = !!(on && wantAwake && ctx && ctx.createConstantSource && !document.hidden);
    if (want && !awake) {
      try { awake = ctx.createConstantSource(); awake.offset.value = 0.0001; awake.connect(ctx.destination); awake.start(); }
      catch (e) { awake = null; }
    } else if (!want && awake) {
      try { awake.stop(); awake.disconnect(); } catch (e) { /* already stopped */ }
      awake = null;
    }
  }
  document.addEventListener('visibilitychange', stayAwake);

  function fromBuffer(name) {
    wake();
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buffers[name]; g.gain.value = VOLUME;
    src.connect(g); g.connect(ctx.destination); src.start();
  }
  function fromElement(name) {
    const a = audio(name);
    if (!a) return;
    a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {});
  }

  /* The prestige sound: a quick rising arpeggio of bells (C, E, G, C, E) that rings on into one chord, with a soft
     shimmer above it. Each bell is a sine with a quieter octave, struck and left to fade. */
  function prestige() {
    if (!ctx) return;
    wake();
    const t0 = ctx.currentTime + 0.02, out = ctx.createGain();
    out.gain.value = 0.22; out.connect(ctx.destination);
    const bell = (f, at, len, vol) => [[1, 'sine', 1], [2, 'sine', 0.35], [3, 'triangle', 0.08]].forEach(([k, type, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f * k;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * v, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len / k);
      o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.05);
    });
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => bell(f, t0 + i * 0.09, 2.4 - i * 0.15, 0.55));
    [523.25, 659.25, 783.99, 1046.5].forEach(f => bell(f, t0 + 0.55, 2.6, 0.3));
    for (let i = 0; i < 6; i++) bell(2093 * (1 + (i % 3) * 0.25), t0 + 0.6 + i * 0.07, 0.5, 0.06);
  }

  S.sound = {
    on: () => on,
    toggle() {
      on = !on; keep(KEY, on); stayAwake();
      return on;
    },
    app: () => app,
    // The bubble pointing at the music button, in the app, until music is turned on (or off) or the bubble closed.
    tip: () => tip,
    closeTip() {
      tip = false;
      try { if (store) store.setItem(TIP, 'closed'); } catch (e) { /* closed for this visit only */ }
    },
    musicOn: () => musicOn,
    toggleMusic() {
      if (!app) return musicOn; // a browser tab has no music
      musicOn = !musicOn; keep(MKEY, musicOn); tip = false;
      if (musicOn && !document.hidden) claim();
      try { musicApply(); } catch (e) { /* never worth an error */ }
      return musicOn;
    },
    // Told by js/ui.js on every render: true on the pages between runs, false on a Lesson's cards and in a puzzle.
    music(want) {
      if (wantAwake !== !want) { wantAwake = !want; stayAwake(); } // in a Lesson: keep Bluetooth output awake
      if (want === wantMusic) return;
      wantMusic = want;
      try { musicApply(); } catch (e) { /* never worth an error */ }
    },
    play(name) {
      if (!on) return;
      try {
        if (name === 'prestige') prestige();
        else if (!FILES[name]) return;
        else if (ctx && buffers[name]) fromBuffer(name);
        else fromElement(name);
      } catch (e) { /* a sound is never worth an error */ }
    },
  };
})();
