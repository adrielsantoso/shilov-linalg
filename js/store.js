/* The progress kept in this browser, and every way it is replaced: the one module that keeps "Never lose
   progress" on the device. ui.js changes the progress it holds and calls save(); the store does the rest.
   storage: anything with getItem, setItem and removeItem (localStorage in the page, a stand-in in tests).
   key: where progress lives; key + '-safety' holds the safety copy and key + '-owner' the account it belongs to.
   A save this version can't read is never written over. One from a newer version stays where it is, and this
   page stops saving to the browser until it is reloaded. A damaged one is first copied to its own key
   (key + '-unreadable-…', the last three listed in key + '-unreadable'), and is kept there.
   oldKey: an earlier name, moved to key once. onSave: told after each save, to send progress to an account. */
(function (root) {
  'use strict';
  const S = root.Shilov;

  function deviceStore({ storage, key, oldKey = null, onSave = () => {} }) {
    const SAFE = key + '-safety', OWNER = key + '-owner', LOST = key + '-unreadable', KEEP_LOST = 3;
    let state = null;
    let readOnly = false, problem = null, failed = false; // problem: 'newer' or 'unsafe' (a damaged save couldn't be kept)
    const get = k => { try { return storage.getItem(k); } catch (e) { return null; } };
    const put = (k, v) => { try { storage.setItem(k, v); return true; } catch (e) { return false; } };
    const drop = k => { try { storage.removeItem(k); } catch (e) { /* nothing to remove */ } };
    const parse = raw => { try { return JSON.parse(raw); } catch (e) { return null; } };
    const copy = x => JSON.parse(JSON.stringify(x));
    // Mistakes for kinds of puzzle the game no longer has are dropped as progress comes in.
    const wake = s => { s = S.wakeUp(s); s.mistakes = s.mistakes.filter(m => S.byId[m.kindId]); return s; };
    const empty = () => S.sameProgress(state, Object.assign(S.freshState(), { created: state.created }));
    const owner = () => get(OWNER);
    // Each write is read back: a full browser can seem to save and keep nothing.
    const write = () => {
      if (readOnly) return false;
      const raw = JSON.stringify(state);
      failed = !(put(key, raw) && get(key) === raw);
      return !failed;
    };
    const lostList = () => { const x = parse(get(LOST)); return Array.isArray(x) ? x.filter(e => e && typeof e.k === 'string') : []; };
    /* Copies a save that couldn't be read to a key of its own, and lists it. Older copies past the last three are
       removed only once the new copy and the list are written and read back. False when it couldn't be kept. */
    function keepLost(raw) {
      if (lostList().some(e => { const x = parse(get(e.k)); return x && x.raw === raw; })) return true; // kept on an earlier visit
      const at = Date.now(), k = LOST + '-' + at.toString(36) + Math.random().toString(36).slice(2, 6);
      const rec = JSON.stringify({ at, raw });
      if (!(put(k, rec) && get(k) === rec)) return false;
      const list = lostList().concat({ k, at }), kept = list.slice(-KEEP_LOST), idx = JSON.stringify(kept);
      if (!(put(LOST, idx) && get(LOST) === idx)) return false;
      list.slice(0, -KEEP_LOST).forEach(e => drop(e.k));
      return true;
    }

    /* Keeps the progress about to be replaced as the safety copy, and reads it back to be sure it was written.
       True when the copy is safe, or when there was nothing worth keeping. */
    function keep(why) {
      if (!state || empty()) return true;
      const raw = JSON.stringify({ at: Date.now(), why, owner: owner(), state });
      return put(SAFE, raw) && get(SAFE) === raw;
    }
    // The safety copy, offered back only to the account it came from (or to anyone, if it was never in an account).
    function safety() {
      const x = parse(get(SAFE));
      return x && S.validState(x.state) && (!x.owner || x.owner === owner()) ? x : null;
    }

    return {
      get state() { return state; },
      // Why this browser isn't saving: 'newer', 'unsafe', or null. saveFailed: the last save didn't stick.
      get problem() { return problem; },
      get saveFailed() { return failed; },
      // The saves this browser couldn't read, kept in case a later version can: when each was found.
      recovered() { return lostList().map(e => { const x = parse(get(e.k)); return x && { at: x.at, raw: x.raw }; }).filter(Boolean); },
      owner,
      safety,
      // The safety copy, but only when adding it back would bring something: the Backup screen offers no empty undo.
      offer() { const safe = safety(); return safe && !S.sameProgress(wake(S.mergeStates(state, safe.state)), state) ? safe : null; },
      // Reads this browser's progress, or takes hot (progress handed over by Claude) when it is a save.
      load(hot = null) {
        if (oldKey) for (const end of ['', '-safety', '-owner']) {
          const old = get(oldKey + end);
          if (old !== null && get(key + end) === null) put(key + end, old);
          if (old !== null) drop(oldKey + end);
        }
        const raw = get(key), local = parse(raw);
        if (raw !== null && !S.validState(local)) {
          if (S.newerSave(local)) { readOnly = true; problem = 'newer'; } // left where it is, for the newer version
          else if (!keepLost(raw)) { readOnly = true; problem = 'unsafe'; } // couldn't copy it: don't write over it
        }
        state = wake(S.validState(hot) ? hot : S.validState(local) ? local : Object.assign(S.freshState(), { savedAt: 0 }));
        return state;
      },
      save() { state.savedAt = Date.now(); write(); onSave(); },

      // Progress from the account, already merged with this browser's. The old progress is kept first.
      adopt(next) { keep('before adding progress from your account'); state = wake(copy(next)); write(); return { ok: true }; },
      /* An account signs in. Progress this browser holds for a different account is set aside, never merged in.
         False when it couldn't be set aside safely: then nothing changes, and the account must not be let in. */
      claim(id) {
        const was = owner();
        if (was && was !== id) {
          if (!keep('from the account that was signed in before')) return false;
          state = S.freshState(); write();
        }
        put(OWNER, id);
        return true;
      },
      // After the account has the progress: keep a copy, forget the account, start fresh for whoever plays next.
      signOut() {
        const kept = keep('when you signed out');
        drop(OWNER); state = S.freshState(); write();
        return { ok: true, kept };
      },
      // Erases progress, but only once a safety copy is safe: otherwise nothing changes.
      startOver() {
        if (!keep('before Start over')) return { ok: false };
        state = Object.assign(S.freshState(), { lastBackup: state.lastBackup }); this.save();
        return { ok: true };
      },
      // Adds the safety copy back. Merging loses nothing, so nothing else is kept first.
      addSafety() {
        const safe = safety(); if (!safe) return { ok: false };
        state = wake(S.mergeStates(state, safe.state)); this.save();
        return { ok: true };
      },
      // A backup file the player chose, added to their progress; added is false when it held nothing new.
      addFile(s) {
        const next = wake(S.mergeStates(state, s));
        if (S.sameProgress(next, state)) return { ok: true, added: false };
        keep('before a backup file was added'); state = next; this.save();
        return { ok: true, added: true };
      }
    };
  }

  S.deviceStore = deviceStore;
})(typeof globalThis !== 'undefined' ? globalThis : this);
