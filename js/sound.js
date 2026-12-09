/* Sound effects: a chime for a solve (a new star included), a soft note for a miss and a fanfare when a run
   is finished, and a stinger when a Boss puzzle appears. The files live in assets/audio/ (credits in README.md). Sound is on until the player turns it off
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
  S.sound = {
    on: () => on,
    toggle() {
      on = !on;
      try { if (store) store.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* the choice lasts this visit only */ }
      return on;
    },
    play(name) {
      if (!on || !FILES[name]) return;
      const a = audio(name);
      if (!a) return;
      try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* a sound is never worth an error */ }
    },
  };
})();
