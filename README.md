# Shilov Puzzles

A puzzle game for learning Chapter 1 of Shilov's *Linear Algebra* (determinants): play first, read second. Each Lesson follows one section of the book with a few worked-example cards, then generated, Concept, Proof and Boss puzzles. Clean solves earn stars of Mastery, and missed puzzles come back through the Mistakes queue.

All of Chapter 1 is playable: Lessons §1.1–§1.9 and four Review stops on its Path. The Book home lists Shilov's other chapters, not built yet.

## Run it

It is plain HTML and JavaScript with no build step:

```bash
make serve
```

Then open http://localhost:4410.

## Saving progress

- **On the public site,** progress saves in the player's browser. Once sign-in is set up, players can sign in with Google to keep their progress in their account, on any device.
- **Inside Claude,** the game saves to the Claude account instead.
- **Everywhere,** the Backup screen saves and restores a file. Restoring adds the file's progress to yours.

`SECURITY.md` explains how progress is kept private and never lost.

To turn on Google sign-in, run the setup wizard. It walks you through Supabase and Google Cloud, then writes `js/config.js`:

```bash
scripts/setup-signin.sh
```

## Check it

```bash
make check
```

It runs every test:
- every generated puzzle's answer against independent calculations in `test/oracle.js`
- merging and account sync
- the site's security headers
- the database's row rules, on a scratch PostgreSQL
- the pinned GitHub Actions and the Supabase script's hash

CI runs the same checks on every push.

## Files

- `index.html`: the page and its styles
- `js/core.js`: randomness, determinants, Mastery, the Mistakes queue, run planning
- `js/content.js`: the Lessons and every kind of puzzle
- `js/ui.js`: screens, input and saving
- `js/cloud.js`, `js/config.js`: Google sign-in and saving to the account, through Supabase
- `supabase/`: the progress table, its row rules, and their CI test
- `vercel.json`: the site's security headers
- `GLOSSARY.md`: the game's terms
- `docs/adr/`: decisions
- `RESEARCH.md`: what Duolingo and chess.com do, with sources
