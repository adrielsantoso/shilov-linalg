# Shilov Puzzles

A puzzle game for the whole of Shilov's *Linear Algebra*, built chapter by chapter: every chapter is on the home screen, and once its Path is built it opens when the chapter before it is done (`README.md` has the status of each). Read `GLOSSARY.md` before anything else, and use its words in code, docs and commit messages. `SECURITY.md` says how progress is kept safe; keep every change inside it.

## Checks

Run `make check` before every commit. It must pass.

| Check | What it covers |
|---|---|
| `make test` | syntax of every script; every generated puzzle against `test/oracle.js`; merging and account sync (`test/sync.test.js`); every page's address (`test/route.test.js`); the site's headers and keys (`test/site.test.js`) |
| `make db-check` | `supabase/schema.sql` applies twice to a scratch PostgreSQL, and its row rules survive the attacks in `supabase/ci/rls-test.sql` (needs a local PostgreSQL) |
| `make pins` | every GitHub Action pinned to a commit SHA |
| `make sri-check` | the CDN still serves the Supabase file whose hash `js/cloud.js` expects |

CI runs the same targets on every push to `main`, on pull requests and weekly.

## Rules

- **Never lose progress.** Saves merge (`Shilov.mergeStates`); only Start over overwrites, and it keeps a safety copy first. A change to the save format needs a migration in `migrate` and a test that an old save still loads and merges.
- **The page is public.** `js/config.js` may hold only the Supabase URL, its publishable or anon key and the Google OAuth client ID, never a secret, client secret or service_role key.
- **No inline script.** The Content Security Policy forbids it: no `on…=` attributes, `eval` or `javascript:` links.
- **A new external file or host** needs a matching change to `vercel.json`, a pinned version and a hash.
- **Bump the `?v=` on the script tags** in `index.html` when a script changes.

## Writing puzzles

All content lives in `js/content.js`. Every Lesson, puzzle kind and review is declared there; `js/ui.js` only draws them.

- **The Lessons stand alone.** A player should learn enough from the cards and puzzles without opening the book. Never refer to something the game hasn't shown: a puzzle may cite "the multiplicative inverse" only because a card lists the axioms, and a section number (§1.43) is no substitute for saying the idea.
- **No walls of text.** A worked card says one idea in one or two short sentences, then shows it: a formula, a board, a small table. Split a card rather than lengthen it, and prefer layout (pairs, rows, a highlighted line) to paragraphs.

- **Final answers are whole numbers, unless a puzzle opts in.** By default the keypad takes only integers (`/^−?\d+$/`), and the dock tells the player so. A Generated puzzle must pick its numbers so every answer is an integer; where many answers are right (another solution of a system), the prompt asks for one in whole numbers and `test` accepts any of them. A keypad puzzle whose answer is a fraction declares `fraction: true` and gives its answer as `S.fr(n, d)`: the keypad gains a `/` key, the note says fractions are allowed, and any equal fraction (6/8 for 3/4) is accepted through `S.sameAnswer`. Keep `fraction` off everywhere else, so players aren't invited to type a fraction that can never be right. In the same way, `complex: true` adds an `i` and a `+` key for complex answers with whole parts: give the answer as `S.cx(re, im)`, and `test` and `diagnose` get such pairs. Never set both. Where the answer is sure to be real, leave `complex` off and say "real" in the prompt.
- **Scratch circles are optional.** A board with `scratch: true` lets the player circle entries as a memory aid; the page adds a note saying they are optional and never checked. Don't repeat that in the prompt.
- **Tell where words come from, outside the Lesson.** When a term, symbol or theorem has a good story (who named it, when, what the word first meant, what other languages call it, what people use it for now), tell it in the Lesson's Story: `story: [cards]` beside `cards`. Ideas are human work, and the story makes them stick, but it must not interrupt the maths, so the path offers it only once the Lesson is done. Nothing later may depend on a Story, and never ask a puzzle about a date or a name. Prefer the problem people were stuck on to a list of dates. Check every date and claim against a source before writing it, and leave out what can't be confirmed. §1.1's Story is the model; Lessons that still carry history on their cards keep it until they are reworked.
- **Today's terms lead.** Teach the word mathematicians use now. Where Shilov's is older or means something else today, name his once, so the player can find it in the book, and say how the two differ. "Number field" stays as the name for *K*, because the book leans on it; §1.1's Story says that algebra today calls it a field of characteristic 0, and that number theory means something narrower.
- **Axioms are named, never numbered.** The nine field axioms are listed on the §1.1 card "The nine axioms" (Commutativity, Associativity, Identity, Inverse, Distributivity, each for + and ×), and the eight vector axioms on the §2.1 card "The eight axioms". Puzzles cite them by name: "multiplicative inverse", "associativity of addition", "distributivity over numbers", never "axiom 8". Below the field axioms stands "the extra rule" (1 + 1 + ⋯ + 1 ≠ 0), which makes a field a *number* field: {0, 1} with 1 + 1 = 0 is a field, but not a number field.
- **Proof puzzles.** A proof step is `[statement, reason]`; a statement starting with `=` or `⇔` continues the line above. Declare one with `proofOrder` (put shuffled `steps` in order; `alts` lists other valid orders), `proofLine` (`lines` with one `wrong` index to tap) or `proofNext` (choose the next line: `prompt` built with `sofar([...])`, `options`, `correct`). Each needs `id`, `sec`, `name`, `hint` and `explain`. Other ways to ask the same proof go in `VERSIONS[id]`: `claim`, `steps`, `alts`, `fix` (the corrected line of a `proofLine`), `slip` (`[index, wrong line, why]`), `also` (more wrong-line versions). A seed picks one of the ways. Reasons should name the axiom, section (§1.44) or earlier line they rely on.
- **Units have names.** Each Unit review in `REVIEWS` carries a `name` saying what joins its sections; the path and Mastery map show it. A new chapter's units need one too.

## Commits

Conventional Commits: `type(scope): summary`, lower case, imperative, no full stop. For example `feat(1.4): add the split-a-column puzzle` or `fix(sync): keep cleared mistakes cleared`.

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
