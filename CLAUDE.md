# Shilov Puzzles

A puzzle game for the whole of Shilov's *Linear Algebra*, built chapter by chapter: every chapter is on the home screen and opens when its Path is built (`README.md` has the status of each). Read `GLOSSARY.md` before anything else, and use its words in code, docs and commit messages. `SECURITY.md` says how progress is kept safe; keep every change inside it.

## Checks

Run `make check` before every commit. It must pass.

| Check | What it covers |
|---|---|
| `make test` | syntax of every script; every generated puzzle against `test/oracle.js`; merging and account sync (`test/sync.test.js`); the site's headers and keys (`test/site.test.js`) |
| `make db-check` | `supabase/schema.sql` applies twice to a scratch PostgreSQL, and its row rules survive the attacks in `supabase/ci/rls-test.sql` (needs a local PostgreSQL) |
| `make pins` | every GitHub Action pinned to a commit SHA |
| `make sri-check` | the CDN still serves the Supabase file whose hash `js/cloud.js` expects |

CI runs the same targets on every push to `main`, on pull requests and weekly.

## Rules

- **Never lose progress.** Saves merge (`Shilov.mergeStates`); only Start over overwrites, and it keeps a safety copy first. A change to the save format needs a migration in `migrate` and a test that an old save still loads and merges.
- **The page is public.** `js/config.js` may hold only the Supabase URL and its publishable or anon key, never a secret or service_role key.
- **No inline script.** The Content Security Policy forbids it: no `on…=` attributes, `eval` or `javascript:` links.
- **A new external file or host** needs a matching change to `vercel.json`, a pinned version and a hash.
- **Bump the `?v=` on the script tags** in `index.html` when a script changes.

## Commits

Conventional Commits: `type(scope): summary`, lower case, imperative, no full stop. For example `feat(1.4): add the split-a-column puzzle` or `fix(sync): keep cleared mistakes cleared`.
