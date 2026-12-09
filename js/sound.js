/* Sound effects: a chime for a solve (a new star included), a soft note for a miss and a fanfare when a run
   is finished, a stinger when a Boss puzzle appears, and a rising bell chord when the player reaches a new prestige
   (made here with Web Audio, so it needs no file). The files live in assets/audio/ (credits in README.md). Sound is on until the player turns it off
   with the speaker button in the top bar; that choice is kept in this browser only, never in the save.
   The files are fetched once and decoded into memory, and played through Web Audio. An <audio> element left alone
   for minutes (a long Boss puzzle, say) can drop its buffered data and take seconds to load it again; a decoded
   buffer starts at once. Every tap or key also wakes the audio context, so it is running before the sound is due.
   Where Web Audio is missing, or a file hasn't decoded yet, the <audio> element plays it instead.
   Music: a soft piano loop (assets/audio/music.mp3) plays quietly on the pages between runs, and fades out while
   the player reads a Lesson's cards or solves a puzzle (js/ui.js says which page is showing). It streams from an
   <audio> element whose own volume fades it, so a browser that trusts the site (Chrome does, once it has been played
   for a while) starts it as the page opens. Only where that volume can't be set (iPhones) does it go through Web
   Audio instead, which stays silent until the first tap. Elsewhere it waits for the first tap or key too. It pauses
   while the tab is hidden, and the speaker button turns it off with the rest. */
(function () {
  'use strict';
  const S = window.Shilov || (window.Shilov = {});
  const KEY = 'shilov-sound';
  const FILES = { correct: 'correct.mp3', wrong: 'wrong.mp3', done: 'lesson_complete.mp3', boss: 'boss.mp3' };
  const VOLUME = 0.5;
  let store; try { store = window.localStorage; } catch (e) { store = null; }
  let on = true; try { on = !store || store.getItem(KEY) !== 'off'; } catch (e) { /* storage blocked: keep sound on */ }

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
    if (on && wantMusic && !musicLive()) {
      if (waiting) freedAt = Date.now(); // this click frees the held-back music; see started()
      try { musicApply(); } catch (e) { /* never worth an error */ }
    }
  }, { capture: true, passive: true }));
  let freedAt = 0;

  const MUSIC = 'assets/audio/music.mp3', MUSIC_VOL = 0.14, FADE_IN = 2, FADE_OUT = 0.7;
  let musicEl = null, musicGain = null, wantMusic = false, musicStop = 0, musicStep = 0, waiting = false;
  /* Waiting: the music should be playing but the browser is holding it back until the first click (Chrome does on
     every load). js/ui.js hears 'shilov-music-wait' and makes the speaker pulse, with a hint to click anywhere. */
  function checkWait() {
    const w = !!(on && wantMusic && !document.hidden && musicEl && !musicLive());
    if (w === waiting) return;
    waiting = w;
    try { window.dispatchEvent(new Event('shilov-music-wait')); } catch (e) { /* the speaker catches up on the next render */ }
  }
  function musicSetup() {
    if (musicEl || typeof Audio !== 'function') return;
    musicEl = new Audio(MUSIC); musicEl.loop = true; musicEl.preload = 'auto';
    ['play', 'playing', 'pause'].forEach(t => musicEl.addEventListener(t, checkWait));
    musicEl.volume = 0.5;
    const fixed = musicEl.volume !== 0.5; // an iPhone ignores the element's volume
    musicEl.volume = 0;
    if (fixed && ctx) {
      try { const src = ctx.createMediaElementSource(musicEl); musicGain = ctx.createGain(); musicGain.gain.value = 0; src.connect(musicGain); musicGain.connect(ctx.destination); ctx.addEventListener('statechange', checkWait); }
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
    const play = on && wantMusic && !document.hidden;
    if (!play && !musicEl) return;
    musicSetup();
    if (!musicEl) return;
    clearTimeout(musicStop);
    if (play) {
      wake();
      const p = musicEl.play(); if (p && p.then) p.then(checkWait, checkWait); // refused before the first tap: the next one starts it
      musicFade(MUSIC_VOL, FADE_IN);
      checkWait();
    } else {
      musicFade(0, FADE_OUT);
      musicStop = setTimeout(() => { if (!(on && wantMusic && !document.hidden)) musicEl.pause(); }, FADE_OUT * 1000 + 50);
      checkWait();
    }
  }
  document.addEventListener('visibilitychange', () => { try { musicApply(); } catch (e) { /* never worth an error */ } });
  /* The speaker's choice holds in every open tab of the game: when another tab turns sound off or on, this one
     follows at once, and tells js/ui.js to redraw its speaker. */
  window.addEventListener('storage', e => {
    if (e.key !== KEY) return;
    const now = e.newValue !== 'off';
    if (now === on) return;
    on = now;
    try { musicApply(); } catch (err) { /* never worth an error */ }
    try { window.dispatchEvent(new Event('shilov-sound')); } catch (err) { /* the speaker redraws on the next render */ }
  });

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
      on = !on;
      try { if (store) store.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* the choice lasts this visit only */ }
      try { musicApply(); } catch (e) { /* never worth an error */ }
      return on;
    },
    waiting: () => waiting,
    // True just after a click freed music the browser was holding back: that click was for the music, so a click on
    // the pulsing speaker starts it rather than turning sound off.
    started: () => Date.now() - freedAt < 1000,
    // Told by js/ui.js on every render: true on the pages between runs, false on a Lesson's cards and in a puzzle.
    music(want) {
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
