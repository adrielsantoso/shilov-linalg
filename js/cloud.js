/* Sign-in with Google and saving across devices, through Supabase. Used only on the public site, when
   js/config.js names a project; inside Claude the game saves to the Claude account instead.
   Every write first reads the account's copy and merges it in (Shilov.mergeStates), so two devices never
   overwrite each other's progress. Only Start over and Replace write this device's copy as it is. */
(function (root) {
  'use strict';
  const S = root.Shilov;
  const TABLE = 'progress';
  const DEBOUNCE = 1500, RETRY = 30000;

  /* client: a Supabase client.
     app.get(): this device's progress. app.set(state): replace it with a merged copy. app.changed(): repaint.
     app.claim(userId): called when an account signs in, before anything is merged. Progress this browser holds
     for a different account must be set aside there, so it is never merged into someone else's account. */
  function cloudSync(client, app) {
    let user = null, status = 'out', busy = false, again = false, againReplace = false, timer = null, retry = null;
    const changed = () => { try { app.changed(); } catch (e) { /* the page is not ready yet */ } };

    async function pull() {
      const { data, error } = await client.from(TABLE).select('state').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      return data && S.validState(data.state) ? data.state : null;
    }
    async function write(state) {
      const { error } = await client.from(TABLE).upsert({ user_id: user.id, state, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    // Read the account's copy, merge, write. With replace, write this device's copy as it is.
    async function sync(replace = false) {
      if (!user) return false;
      if (busy) { again = true; againReplace = againReplace || replace; return false; }
      busy = true; clearTimeout(retry); status = 'saving'; changed();
      let ok = true;
      try {
        if (replace) await write(app.get());
        else {
          const remote = await pull();
          const here = app.get(); // read after the await, so nothing played meanwhile is lost
          const next = remote ? S.mergeStates(here, remote) : here;
          if (!S.sameProgress(next, here)) app.set(next);
          if (!remote || !S.sameProgress(next, remote)) await write(next);
        }
        status = 'saved';
      } catch (e) {
        ok = false; status = 'error';
        retry = setTimeout(() => sync(), RETRY); if (retry.unref) retry.unref();
      }
      busy = false;
      if (again) { const r = againReplace; again = false; againReplace = false; return sync(r); }
      changed();
      return ok;
    }

    client.auth.onAuthStateChange((event, session) => {
      const u = session && session.user;
      if (u && (!user || user.id !== u.id)) {
        user = u; status = 'saving';
        if (app.claim) app.claim(u.id);
        changed();
        setTimeout(() => sync(), 0); // supabase-js asks that this callback not wait on its own calls
      } else if (u) user = u;
      else if (user) { user = null; status = 'out'; changed(); }
    });
    if (root.addEventListener) root.addEventListener('online', () => { if (user) sync(); });

    return {
      get user() { return user; },
      get status() { return status; },
      name() { const m = (user && user.user_metadata) || {}; return m.full_name || m.name || (user && user.email) || ''; },
      queue() { if (!user) return; clearTimeout(timer); timer = setTimeout(() => sync(), DEBOUNCE); if (timer.unref) timer.unref(); },
      flush(replace = false) { clearTimeout(timer); return sync(replace); },
      signIn() { return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: root.location.origin + root.location.pathname } }); },
      // Save to the account first; sign out only if that worked, so nothing is stranded on this device.
      async signOut() {
        if (user && !(await this.flush())) return { ok: false };
        await client.auth.signOut();
        user = null; status = 'out'; changed();
        return { ok: true };
      }
    };
  }

  S.cloudSync = cloudSync;
  // Pinned to one version, with its hash: the browser refuses the file if the CDN ever serves anything else.
  // To update: change the version, then run `make sri` and paste the new hash here.
  S.SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
  S.SUPABASE_SRI = 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV';
})(typeof globalThis !== 'undefined' ? globalThis : this);
