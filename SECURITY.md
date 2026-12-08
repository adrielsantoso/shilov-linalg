# Security and data safety

The game keeps one thing about a player: their progress (stars, finished Lessons, the Mistakes queue, minutes played). Signing in with Google adds the name and email Google shares, which Supabase keeps in its own user list. Nothing else is stored, and nothing is sold, shown to others or used for anything but saving progress.

## Who can read or change progress

- **Players who don't sign in:** progress lives only in their own browser.
- **Signed-in players:** progress is one row in the Supabase `progress` table. Row Level Security lets a signed-in player read, add and change only their own row. Someone who is not signed in can do nothing. There is no delete rule; deleting a player in Supabase → Authentication removes their row with them. `supabase/schema.sql` sets this up.
- **CI tries to break these rules** on every push: `supabase/ci/rls-test.sql`, run by `make db-check`. A second player cannot see, overwrite or take over the first player's row. Someone signed out cannot read anything. Saves that are too large or not an object are refused.
- **Two-step sign-in (required).** After Google, every account needs an authenticator app (TOTP through Supabase MFA). An account with none is held at a setup prompt until it adds one; an account with one is asked for its 6-digit code. Until then nothing is read, merged or written. A restrictive row rule backs this up: every player reaches their row only in a session that entered a code (`aal2`), so skipping either prompt gets nothing; confirming a new app's first code raises the session to `aal2`. `rls-test.sql` checks a player with an app, one without, and a session with no claim. The first app set up is the main one and can't be removed from the page; spares can be added and removed. There are no recovery codes; the page asks the player to add a spare device instead, and the project owner can remove a lost app in Supabase → Authentication. Supabase ends a session that hasn't entered its code within 15 minutes.
- **Signing in with Google goes straight to Google** and back to the game's own address, so Google's screens name the game rather than Supabase. Google returns a signed ID token in the address's `#fragment`, which never reaches a server. The page takes it at once and clears it from the address. Supabase checks the token's signature, that it was issued to the game's client ID, and its nonce. The trip carries a random state and nonce kept only in that tab (sessionStorage). Google gets the state and the nonce's SHA-256; the token must carry that hash, and Supabase is given the raw nonce. A reply the tab didn't ask for, or the same reply twice, is refused. Only name, email and the `openid` claim are asked for. `test/google.test.js` checks each case. Without `googleClientId` in `js/config.js`, sign-in goes through Supabase's own redirect instead. The Google client lists the game's address as its only redirect, with `localhost:4410` for development, besides Supabase's callback for that fallback.
- **Sign out on other devices** ends every session but the current one.
- **The page's keys are public by design.** `js/config.js` holds the Supabase project's address, its publishable (anon) key and the Google OAuth client ID. The key can do only what the row rules allow; the client ID only names the game to Google. The client secret lives only in Supabase. A test refuses a `service_role` or secret key, and anything else, in that file.

## Never losing progress

- **Saving merges, never overwrites.** Every save to the account first reads the account's copy and combines the two. The most stars of each skill win, a Lesson finished anywhere counts, and Mistakes cleared on any device stay cleared. Two devices can't overwrite each other, and the order they save in doesn't matter. `test/sync.test.js` checks this.
- **One action replaces instead of merging:** Start over. It asks first.
- **A safety copy.** Before anything replaces or erases progress, the game keeps the old progress on the device and reads it back to be sure it was written. That covers a merge from the account, a backup file, Start over, signing out and another account signing in. The Backup screen offers to add it back. It is offered only to the account it came from, or to anyone if it was made before any sign-in. Start over and another account signing in go ahead only once that copy is safe: otherwise nothing is erased, and the new account is signed out again. All of this lives in one module, `js/store.js`, tested in `test/store.test.js` and, together with account sync, in `test/sync.test.js`.
- **A save this version can't read is never written over.** One from a newer version of the game stays exactly where it is: the page stops saving to the browser, shows a lasting bar asking the player to reload, and leaves the save for the newer version. A damaged save is first copied to a key of its own, read back, and listed on the Backup screen; the last three are kept, and an older copy goes only once the newer one is safe. If it can't be copied, the browser isn't written to at all during that visit. Every save to the browser is read back too, and a bar warns when a save didn't stick and nothing else holds the progress. `test/store.test.js` checks each case, and loads a real save (`test/fixtures/real-save-v3.json`, its dates moved back 52 weeks).
- **A browser shared between people.** The game remembers which account a browser's progress belongs to. If a different account signs in, the earlier progress is set aside, never merged into the new account.
- **A save stays with the account it began for.** Each save to the account names the account it started for and drops out if another account signs in while it waits, so one account's progress never lands in another's.
- **A newer version's save is left alone.** If the account's copy was written by a later version of the game, this version neither reads it nor writes over it, not even for Start over, and asks the player to reload. Progress made meanwhile stays in the browser.
- **Signing out saves first.** If the account can't be reached, the player stays signed in and is told so.
- **Offline.** Progress keeps saving in the browser and is sent when the connection returns.
- **Backup files** still work for everyone. Loading one always adds it to the player's progress; there is no way to overwrite progress with a file.
- **Free Supabase projects pause** after a week with no visits. Progress is kept. Until the owner restores the project in the Supabase dashboard, the game saves in the browser and merges when it can reach the account again.

## The site

- **Strict headers.** `vercel.json` serves the site with a Content Security Policy:
  - scripts only from the site itself and the pinned Supabase file
  - connections only to Supabase
  - no framing, plugins or inline script

  It also sends HSTS, `nosniff`, a referrer policy and `Cross-Origin-Opener-Policy`. `test/site.test.js` checks that the policy matches what the page loads.
- **The Supabase script** is pinned to one version and loaded with its sha384 hash, so the browser refuses any other file. `make sri-check` and the weekly CI run compare it against the CDN.
- **Only the game is deployed.** `.vercelignore` leaves out tests, database scripts, docs and CI.

## Supply chain

- **GitHub Actions** are pinned to commit SHAs. CI fails on a tag, and Dependabot proposes updates monthly.
- **CI's PostgreSQL image** is pinned by digest.
- **No npm dependencies:** the game is plain JavaScript.

## Reporting a problem

Open an issue on the repository, or tell the owner directly for anything sensitive.
