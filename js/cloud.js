/* Sign-in with Google and saving across devices, through Supabase. Used only on the public site, when
   js/config.js names a project; inside Claude the game saves to the Claude account instead.
   Every write first reads the account's copy and merges it in (Shilov.mergeStates), so two devices never
   overwrite each other's progress. Only Start over writes this device's copy as it is. */
(function (root) {
  'use strict';
  const S = root.Shilov;
  const TABLE = 'progress';
  const DEBOUNCE = 1500, RETRY = 30000;

  /* client: a Supabase client.
     app.get(): this device's progress. app.set(state): replace it with a merged copy. app.changed(): repaint.
     app.claim(userId): called when an account signs in, before anything is merged. Progress this browser holds
     for a different account must be set aside there, so it is never merged into someone else's account. It returns
     false when that couldn't be done safely, and the account is then signed out again.
     app.ended(): the account was signed out without the player asking here: from another device (Sign out on
     other devices), or by Supabase when the session could not be renewed. Called only for an account that was let
     in, so the page can treat it as a sign-out (store.signOut: a safety copy, then a fresh start).
     Two-step sign-in is required. An account with an authenticator app is held at the door (needsCode) until
     its code is entered; one without an app yet is held (needsSetup) until it sets one up. Until then nothing is
     claimed, read or written, and the database refuses any session that hasn't entered a code anyway. */
  function cloudSync(client, app) {
    let user = null, gate = null, status = 'out', busy = false, again = false, againReplace = false, timer = null, retry = null;
    let ready = false; // Supabase has started: it has read any sign-in reply in the address, and said who is signed in
    let leaving = false, inside = false; // leaving: signOut() here is under way. inside: the account was let in (enter)
    const changed = () => { try { app.changed(); } catch (e) { /* the page is not ready yet */ } };

    // The account's copy: null when there is none or it is broken, NEWER when a later version of the game wrote it.
    const NEWER = {};
    async function pull(id) {
      const { data, error } = await client.from(TABLE).select('state').eq('user_id', id).maybeSingle();
      if (error) throw error;
      const st = data && data.state;
      return S.newerSave(st) ? NEWER : S.validState(st) ? st : null;
    }
    async function write(id, state) {
      const { error } = await client.from(TABLE).upsert({ user_id: id, state, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    // Read the account's copy, merge, write. With replace, write this device's copy as it is.
    // Every read and write names the account the sync began for, and the sync drops out if another account
    // signs in while it waits, so one account's progress never lands in another's. A copy from a newer version
    // is left alone: this version can neither read it nor write over it.
    async function sync(replace = false) {
      if (!user || gate) return false;
      if (busy) { again = true; againReplace = againReplace || replace; return false; }
      busy = true; clearTimeout(retry); status = 'saving'; changed();
      const me = user.id, still = () => !!user && user.id === me && !gate;
      let ok = true;
      try {
        const remote = await pull(me);
        if (!still()) ok = false;
        else if (remote === NEWER) { ok = false; status = 'newer'; }
        else if (replace) await write(me, app.get());
        else {
          const here = app.get(); // read after the await, so nothing played meanwhile is lost
          const next = remote ? S.mergeStates(here, remote) : here;
          if (!S.sameProgress(next, here)) app.set(next);
          if (!remote || !S.sameProgress(next, remote)) await write(me, next);
        }
        if (ok) status = still() ? 'saved' : status;
      } catch (e) {
        ok = false;
        if (still()) { status = 'error'; retry = setTimeout(() => sync(), RETRY); if (retry.unref) retry.unref(); }
      }
      busy = false;
      if (again) { const r = againReplace; again = false; againReplace = false; return sync(r); }
      changed();
      return ok;
    }

    // Supabase's first call here comes once it has started, signed in or not (INITIAL_SESSION).
    client.auth.onAuthStateChange((event, session) => {
      const u = session && session.user, first = !ready;
      ready = true;
      if (u && (!user || user.id !== u.id)) {
        user = u; status = 'saving'; gate = null;
        changed();
        setTimeout(begin, 0); // supabase-js asks that this callback not wait on its own calls
      } else if (u) user = u;
      else if (user) lost();
      else if (first) changed();
    });
    // Signed out. Unless the player asked for it here, the page is told, for an account that had been let in.
    function lost() {
      const ended = inside && !leaving;
      user = null; gate = null; status = 'out'; inside = false;
      if (ended && app.ended) { try { app.ended(); } catch (e) { /* the page treats it on its next render */ } }
      changed();
    }
    // After sign-in: ask for the code (or, with no app yet, for setting one up) first, then claim and merge.
    async function begin() {
      try {
        const { data } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
        if (data && data.currentLevel !== 'aal2') { hold(data.nextLevel === 'aal2' ? 'code' : 'setup'); return; }
      } catch (e) { /* can't tell: carry on; the database still refuses a session without a code */ }
      enter();
    }
    function hold(why) { gate = why; status = why; changed(); }
    // Let the account in. If the progress this browser holds for another account couldn't be set aside safely,
    // claim says no: then the account is signed out again before anything is read or written.
    function enter() {
      gate = null;
      if (app.claim && app.claim(user.id) === false) { user = null; status = 'refused'; client.auth.signOut(); changed(); return; }
      inside = true;
      changed(); sync();
    }
    // The apps set up, oldest first: the first is the main one, which stays; the others are spares.
    const verified = async () => {
      const { data, error } = await client.auth.mfa.listFactors(); if (error) throw error;
      return (data.totp || []).filter(f => f.status === 'verified').sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
    };
    if (root.addEventListener) root.addEventListener('online', () => { if (user) sync(); });

    return {
      get user() { return user; },
      get status() { return status; },
      get ready() { return ready; },
      name() { const m = (user && user.user_metadata) || {}; return m.full_name || m.name || (user && user.email) || ''; },
      queue() { if (!user) return; clearTimeout(timer); timer = setTimeout(() => sync(), DEBOUNCE); if (timer.unref) timer.unref(); },
      flush(replace = false) { clearTimeout(timer); return sync(replace); },
      /* With a Google client id (app.google), straight to Google and back to the game's own address, so Google's
         screens name the game rather than Supabase; finish() then hands the reply to Supabase. Without one, through
         Supabase's own redirect. */
      async signIn() {
        if (!user && status === 'failed') { status = 'out'; changed(); }
        const g = app.google;
        if (!g) return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: root.location.origin + root.location.pathname } });
        g.go(await googleStart(g));
      },
      // Google's reply, from googleReturn: its ID token goes to Supabase, which checks it against the nonce.
      // Resolves true when signed in or there was nothing to do; a cancel at Google is quiet, anything else says so.
      async finish(reply) {
        if (!reply) return true;
        let ok = false;
        if (!reply.error) {
          try { ok = !(await client.auth.signInWithIdToken({ provider: 'google', token: reply.token, nonce: reply.nonce })).error; } catch (e) { ok = false; }
        }
        if (!ok && reply.error !== 'access_denied' && !user) { status = 'failed'; changed(); }
        return ok;
      },
      // Save to the account first; sign out only if that worked, so nothing is stranded on this device.
      async signOut() {
        const held = gate; // held at the door: nothing of this browser's went to the account, so nothing to save
        // A copy from a newer version can't take this browser's progress; it is set aside here as the safety copy.
        if (user && !held && !(await this.flush()) && status !== 'newer') return { ok: false };
        leaving = true;
        try { await client.auth.signOut(); } finally { leaving = false; }
        user = null; gate = null; status = 'out'; inside = false; changed();
        return held ? { ok: true, held } : { ok: true };
      },
      email() { return (user && user.email) || ''; },
      get needsCode() { return gate === 'code'; },
      get needsSetup() { return gate === 'setup'; },
      // The code from an authenticator app, at sign-in: the main one or any spare. Resolves true when it was right.
      async enterCode(code) {
        const all = await verified();
        if (!all.length) { hold('setup'); return true; } // its apps were removed elsewhere: set one up instead
        for (const f of all) {
          const { error } = await client.auth.mfa.challengeAndVerify({ factorId: f.id, code });
          if (!error) { enter(); return true; }
        }
        return false;
      },
      // Two-step sign-in settings: the apps set up, adding one (a QR code, then its first code), removing a spare.
      factors: verified,
      async enroll() {
        const { data: all } = await client.auth.mfa.listFactors();
        for (const f of ((all && all.all) || []).filter(f => f.status !== 'verified')) await client.auth.mfa.unenroll({ factorId: f.id }); // a set-up left half done
        // issuer: the name the authenticator app shows beside the email. Left out, Supabase uses the site's web address.
        const { data, error } = await client.auth.mfa.enroll({ factorType: 'totp', issuer: 'Shilov Puzzles', friendlyName: 'Authenticator ' + new Date().toISOString().slice(0, 16) });
        if (error) throw error;
        return { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
      },
      // The first code from a new app. Held at the door for want of an app, that also lets the account in.
      async confirm(factorId, code) {
        const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code });
        if (error) return false;
        if (gate === 'setup') enter();
        return true;
      },
      // Removes a spare, or a set-up left half done. The main app, the oldest, is never removed.
      async unenroll(factorId) {
        const main = (await verified())[0];
        if (main && main.id === factorId) throw new Error('The main app stays.');
        const { error } = await client.auth.mfa.unenroll({ factorId }); if (error) throw error;
      },
      async signOutOthers() { const { error } = await client.auth.signOut({ scope: 'others' }); if (error) throw error; },
      /* Signed out from another device ("Sign out on other devices"): Supabase here only finds out when its token
         next renews, up to an hour later, and until then the game looks signed in. Asking the account's server
         finds out at once. When the server no longer knows this session, it is signed out here, as Sign out would
         (app.ended). Resolves true when that happened. Offline, or with the server unsure, nothing changes. */
      async recheck() {
        if (!user || gate || !client.auth.getUser) return false;
        let err;
        try { err = (await client.auth.getUser()).error; } catch (e) { return false; }
        if (!user) return true; // supabase-js, told the session is gone, signed out itself (SIGNED_OUT, above)
        if (!err || !(err.name === 'AuthSessionMissingError' || err.code === 'session_not_found' || err.status === 401 || err.status === 403)) return false;
        try { await client.auth.signOut({ scope: 'local' }); } catch (e) { /* signed out here below all the same */ }
        if (user) lost();
        return true;
      }
    };
  }

  /* Signing in with Google without Supabase's redirect (OpenID Connect, ID token in the address's #fragment).
     googleStart: the address at Google to send the player to. A random state and nonce are kept in this tab
     (storage: sessionStorage); Google gets the state and the nonce's SHA-256, and puts that hash inside the signed
     token, which Supabase checks against the raw nonce. googleReturn: Google's reply, read from the page's
     #fragment, which never reaches a server: null when it isn't one, { error } when it was refused or this tab
     didn't ask for it, or { token, nonce }. The state and nonce are used up either way. */
  const GOOGLE = 'shilov-google';
  const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
  async function googleStart({ clientId, redirect, storage, crypto }) {
    const state = hex(crypto.getRandomValues(new Uint8Array(16))), nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
    const hashed = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)));
    storage.setItem(GOOGLE, JSON.stringify({ state, nonce }));
    const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirect, response_type: 'id_token', scope: 'openid email profile', nonce: hashed, state, prompt: 'select_account' });
    return 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
  }
  function googleReturn(hash, storage) {
    const p = new URLSearchParams(String(hash || '').replace(/^#/, ''));
    if (!p.has('state') || !(p.has('id_token') || p.has('error'))) return null;
    let saved = null;
    try { saved = JSON.parse(storage.getItem(GOOGLE)); storage.removeItem(GOOGLE); } catch (e) { saved = null; }
    if (!saved || typeof saved.state !== 'string' || saved.state !== p.get('state')) return { error: 'state' };
    if (p.has('error')) return { error: p.get('error') };
    return { token: p.get('id_token'), nonce: saved.nonce };
  }

  S.cloudSync = cloudSync;
  S.googleStart = googleStart;
  S.googleReturn = googleReturn;
  // Pinned to one version, with its hash: the browser refuses the file if the CDN ever serves anything else.
  // To update: change the version, then run `make sri` and paste the new hash here.
  S.SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
  S.SUPABASE_SRI = 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV';
})(typeof globalThis !== 'undefined' ? globalThis : this);
