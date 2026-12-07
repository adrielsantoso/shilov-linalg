# Security and data safety

The game keeps one thing about a player: their progress (stars, finished Lessons, the Mistakes queue, minutes played). Signing in with Google adds the name and email Google shares, which Supabase keeps in its own user list. Nothing else is stored, and nothing is sold, shown to others or used for anything but saving progress.

## Who can read or change progress

- **Players who don't sign in:** progress lives only in their own browser.
- **Signed-in players:** progress is one row in the Supabase `progress` table. Row Level Security lets a signed-in player read, add and change only their own row. Someone who is not signed in can do nothing. There is no delete rule; deleting a player in Supabase → Authentication removes their row with them. `supabase/schema.sql` sets this up.
- **CI tries to break these rules** on every push: `supabase/ci/rls-test.sql`, run by `make db-check`. A second player cannot see, overwrite or take over the first player's row. Someone signed out cannot read anything. Saves that are too large or not an object are refused.
- **The page's key is public by design.** `js/config.js` holds the Supabase project's address and its publishable (anon) key. That key can do only what the row rules allow. A test refuses a `service_role` or secret key in that file.

## Never losing progress

- **Saving merges, never overwrites.** Every save to the account first reads the account's copy and combines the two. The most stars of each skill win, a Lesson finished anywhere counts, and Mistakes cleared on any device stay cleared. Two devices can't overwrite each other, and the order they save in doesn't matter. `test/sync.test.js` checks this.
- **Two actions replace instead of merging:** Start over, and Replace on the Backup screen. Both ask first.
- **A safety copy.** Before anything replaces or erases progress, the game keeps the old progress on the device. That covers a merge from the account, a restore, Start over and signing out. The Backup screen offers to add it back. It is offered only to the account it came from.
- **A browser shared between people.** The game remembers which account a browser's progress belongs to. If a different account signs in, the earlier progress is set aside, never merged into the new account.
- **Signing out saves first.** If the account can't be reached, the player stays signed in and is told so.
- **Offline.** Progress keeps saving in the browser and is sent when the connection returns.
- **Backup files** still work for everyone. Restoring one adds it to the player's progress unless they choose Replace.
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
