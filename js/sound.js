/* Sound effects: a chime for a solve (a new star included), a soft note for a miss and a fanfare when a run
   is finished, a stinger when a Boss puzzle appears, and a rising bell chord when the player reaches a new prestige
   (made here with Web Audio, so it needs no file). The files live in assets/audio/ (credits in README.md). Sound is on until the player turns it off
   with the speaker button in the top bar; that choice is kept in this browser only, never in the save. */
(function () {
  'use strict';
  const S = window.Shilov || (window.Shilov = {});
  const KEY = 'shilov-sound';
  const FILES = { correct: 'correct.mp3', wrong: 'wrong.mp3', done: 'lesson_complete.mp3', boss: 'boss.mp3' };
  let store; try { store = window.localStorage; } catch (e) { store = null; }
  let on = true; try { on = !store || store.getItem(KEY) !== 'off'; } catch (e) { /* storage blocked: keep sound on */ }
  const cache = {};
  function audio(name) {
    if (!cache[name] && typeof Audio === 'function') { cache[name] = new Audio('assets/audio/' + FILES[name]); cache[name].preload = 'auto'; cache[name].volume = 0.5; }
    return cache[name];
  }
  Object.keys(FILES).forEach(audio);
  /* The prestige sound: a quick rising arpeggio of bells (C, E, G, C, E) that rings on into one chord, with a soft
     shimmer above it. Each bell is a sine with a quieter octave, struck and left to fade. */
  let ctx = null;
  function prestige() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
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
      if (name === 'prestige') { try { prestige(); } catch (e) { /* a sound is never worth an error */ } return; }
      if (!FILES[name]) return;
      const a = audio(name);
      if (!a) return;
      try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* a sound is never worth an error */ }
    },
  };
})();
