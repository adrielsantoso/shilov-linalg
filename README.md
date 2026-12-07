# Shilov Puzzles

A puzzle game for learning Chapter 1 of Shilov's *Linear Algebra* (determinants): play first, read second. Each Lesson follows one section of the book with a few worked-example cards, then generated, Concept, Proof and Boss puzzles. Clean solves earn stars of Mastery, and missed puzzles come back through the Mistakes queue.

Sections §1.1–§1.5 are playable. §1.6–§1.9 and the Review stops are not built yet.

## Run it

It is plain HTML and JavaScript with no build step:

```bash
python3 -m http.server 4410 --bind 127.0.0.1
```

Then open http://localhost:4410.

## Test it

```bash
node --test test/game.test.js
```

The tests check every generated puzzle's answer against independent calculations in `test/oracle.js`.

## Files

- `index.html`: the page and its styles
- `js/core.js`: randomness, determinants, Mastery, the Mistakes queue, run planning
- `js/content.js`: the Lessons and every kind of puzzle
- `js/ui.js`: screens, input and saving
- `GLOSSARY.md`: the game's terms
- `docs/adr/`: decisions
- `RESEARCH.md`: what Duolingo and chess.com do, with sources
