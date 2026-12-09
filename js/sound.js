/* Sound effects: a chime for a solve (a new star included), a soft note for a miss and a fanfare when a run
   is finished, a stinger when a Boss puzzle appears, and a rising bell chord when the player reaches a new prestige
   (made here with Web Audio, so it needs no file). The files live in assets/audio/ (credits in README.md). Sound is on until the player turns it off
   with the speaker button in the top bar; that choice is kept in this browser only, never in the save.
   The files are fetched once and decoded into memory, and played through Web Audio. An <audio> element left alone
   for minutes (a long Boss puzzle, say) can drop its buffered data and take seconds to load it again; a decoded
   buffer starts at once. Every tap or key also wakes the audio context, so it is running before the sound is due.
   Where Web Audio is missing, or a file hasn't decoded yet, the <audio> element plays it instead. */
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
  ['pointerdown', 'keydown', 'touchstart'].forEach(t => window.addEventListener(t, wake, { capture: true, passive: true }));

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
      return on;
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
