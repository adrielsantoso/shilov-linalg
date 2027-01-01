# Shilov Puzzles

An interactive, bite-size learning platform for linear algebra, following G. E. Shilov's book. It covers the whole of *Linear Algebra* as a puzzle game, one chapter at a time: play first, read second. Each chapter is a Path of Lessons in Shilov's order. Each Lesson follows one section with a few worked-example cards, then generated, Concept, Proof and Boss puzzles. Clean solves earn stars of Mastery, and missed puzzles come back through the Mistakes queue.

Play it at https://shilovpuzzles.vercel.app.

<p align="center">
  <img src="docs/images/make-a-row-of-zeros.gif" width="420" alt="Solving a puzzle from §1.4: two Moves turn the second row of a 3 × 3 determinant into zeros, and the puzzle is marked Solved">
</p>

*A Generated puzzle from §1.4. Two Moves make a row of zeros, so the determinant is 0.*

| The Path | A worked example | A Proof puzzle |
|---|---|---|
| ![The Path of Chapter 1, with three of nine Lessons done and §1.4 next](docs/images/path.png) | ![A card showing that swapping two rows flips the sign of a determinant](docs/images/worked-example.png) | ![A Proof puzzle asking for the lines of a proof to be put in order](docs/images/proof-puzzle.png) |

## The book

The home screen lists all eleven chapters and the Appendix. Each one opens once its Path is built and the chapter before it is finished: every Lesson and its Chapter review done.

| Chapter | | Status | Plan |
|---|---|---|---|
| 1 | Determinants | Playable: Lessons §1.1–§1.9, four Unit reviews and a Chapter review | [plan](docs/plans/chapter-1.md) |
| 2 | Linear spaces | Playable: Lessons §2.1–§2.7, three Unit reviews and a Chapter review | [plan](docs/plans/chapter-2.md) |
| 3 | Systems of linear equations | Playable: Lessons §3.1–§3.6, two Unit reviews and a Chapter review | [plan](docs/plans/chapter-3.md) |
| 4 | Linear functions of a vector argument | Playable: Lessons §4.1–§4.9, three Unit reviews and a Chapter review | [plan](docs/plans/chapter-4.md) |
| 5 | Coordinate transformations | Playable: Lessons §5.1–§5.6, two Unit reviews and the Chapter review | [plan](docs/plans/chapter-5.md) |
| 6 | The canonical form of the matrix of a linear operator | Playable: Lessons §6.1–§6.8, three Unit reviews and a Chapter review | [plan](docs/plans/chapter-6.md) |
| 7 | Bilinear and quadratic forms | Playable: Lessons §7.1–§7.9, three Unit reviews and a Chapter review | [plan](docs/plans/chapter-7.md) |
| 8 | Euclidean spaces | Playable: Lessons §8.2–§8.9, three Unit reviews and the Chapter review | [plan](docs/plans/chapter-8.md) |
| 9 | Unitary spaces | Playable: Lessons §9.1–§9.4, two Unit reviews and the Chapter review | [plan](docs/plans/chapter-9.md) |
| 10 | Quadratic forms in Euclidean and unitary spaces | Playable: Lessons §10.1–§10.7, three Unit reviews and the Chapter review | [plan](docs/plans/chapter-10.md) |
| 11 | Finite-dimensional algebras and their representations | Playable: Lessons §11.2–§11.9, three Unit reviews and the Chapter review | [plan](docs/plans/chapter-11.md) |
| A | Appendix: categories of finite-dimensional spaces | Playable: Lessons §A.1–§A.6, two Unit reviews and the Appendix review | [plan](docs/plans/appendix.md) |

A new chapter follows the same pattern as Chapter 1. Its Lessons (sections N.1, N.2, …) and puzzle kinds go in `js/content.js`, each puzzle's answer is checked against `test/oracle.js`, and its Path takes Unit reviews and a Chapter review, each marked with the chapter (`ch: N`, or `ch: 'A'` for the Appendix) and numbered from Unit 1. The chapter opens on the home screen, at `#/chapter/N`, as soon as it has a Lesson; nothing else in `js/ui.js` or `js/route.js` changes.

## Run it

It is plain HTML and JavaScript with no build step. The code lives in the repository `adrielsantoso/shilov-linalg`, and Vercel deploys `main` from it.

```bash
git clone https://github.com/adrielsantoso/shilov-linalg.git
cd shilov-linalg
make serve
```

Then open http://localhost:4410.

## Saving progress

- **On the public site,** progress saves in the player's browser. Players can also sign in with Google to keep their progress in their account, on any device.
- **Inside Claude,** the game saves to the Claude account instead.
- **Two-step sign-in** is required: after Google, an account with no authenticator app sets one up before anything else, then every sign-in asks for its code. The Account page (the menu at top right) lists the apps: the first is the main one and stays; spares can be added and removed.
- **Everywhere,** the Backup screen saves a file and loads one back. Loading always adds the file's progress to yours, so a file can carry progress to another browser or another Google account.

`SECURITY.md` explains how progress is kept private and never lost.

Sign-in is set up for the public site. To connect a different Supabase project, run the setup wizard. It walks you through Supabase and Google Cloud, then writes `js/config.js`:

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
- every page's address, and which ones open after a reload
- the site's security headers
- the database's row rules, on a scratch PostgreSQL
- the pinned GitHub Actions and the Supabase script's hash

CI runs the same checks on every push.

## Files

- `index.html`: the page and its styles
- `js/core.js`: randomness, determinants, Mastery, the Mistakes queue, run planning
- `js/content.js`: the Lessons, Unit and Chapter reviews and every kind of puzzle
- `js/ui.js`: screens, input and saving
- `js/route.js`: each page's address, so Back, Forward, reload and shared links work
- `js/cloud.js`, `js/config.js`: Google sign-in and saving to the account, through Supabase
- `supabase/`: the progress table, its row rules, and their CI test
- `assets/audio/`: sound effects (see Credits)
- `manifest.webmanifest`, `assets/icons/`: what makes the game installable as an app, and its icons (drawn from `favicon.svg` by `scripts/icons.py`). The Get the app page (`#/app`) installs it, or says where the browser’s menu keeps Install
- `vercel.json`: the site's security headers
- `privacy.html`: what the game keeps, linked from Google's sign-in screen
- `GLOSSARY.md`: the game's terms
- `docs/adr/`: decisions
- `RESEARCH.md`: how Khan Academy and Hypixel Bed Wars measure progress, with sources

## Credits

The sounds in `assets/audio/` each keep the licence of their source:

| Asset | Credit |
|---|---|
| `boss.mp3` | [RPG Sword Attack Combo 12](https://pixabay.com/sound-effects/film-special-effects-rpg-sword-attack-combo-12-388934/) by freesound_gamestudio via Pixabay |
| `correct.mp3` | [Correct](https://pixabay.com/sound-effects/technology-correct-472358/) by DRAGON-STUDIO via Pixabay |
| `music.mp3` | [Background Piano Loop](https://pixabay.com/music/small-drama-background-piano-loop-589657/) by leberch via Pixabay, re-encoded at 96 kbps |
| `lesson_complete.mp3` | [Level Complete](https://pixabay.com/sound-effects/film-special-effects-level-complete-143022/) by Universfield via Pixabay |
| `wrong.mp3` | [Error Notification 08](https://pixabay.com/sound-effects/film-special-effects-error-notification-08-206492/) by Universfield via Pixabay |

Sounds: [Pixabay Content License](https://pixabay.com/service/license-summary/).

## License

The code is under the [MIT License](LICENSE). It does not cover the sounds, which keep their own licence (see Credits), or Shilov's book.

This is an unofficial, independent study aid. It is not affiliated with or endorsed by the book's author or its publisher, Dover, and it holds no copy of the book.
