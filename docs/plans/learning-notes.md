# Learning notes

The plan is in `learning-part-1.md` (Phases 1 to 5) and `learning-part-2.md` (Phases 6 to 10).

## Current phase

Phase 6, on the branch `phase-6-boss-selection`. The variety report is written and its baseline is saved.

## Next step

Phase 6, step 2: read the Boss choice (`js/core.js:325`) and `record()`, then predict the next Boss in four cases. After that, I change `fillSlot()` by hand.

## Variety baseline

Measured on 23 December 2026, before any change to `fillSlot()`. The full counts are in `variety-baseline.json`. To compare with them later:

```bash
node scripts/variety.js --compare docs/plans/variety-baseline.json
```

How often the Boss was the same as in the run before, over 87 Lessons played 10 times in a row from 10 fresh starts:

| Way of playing | Same Boss as last run |
|---|---|
| Every Puzzle missed | 100% |
| Every Puzzle solved on the retry | 100% |
| Every Puzzle a Clean solve | 27% |
| A random mix of the three | 70% |
| Every Star already earned | 38% |

Three Lessons have only one Boss, so this can never reach 0%.

## Function tables

None yet.

## Decisions

- I am learning JavaScript, Rust and Lean 4, one at a time.
- Order: 6, 1, 2, 3, 4, 5, 7, 8, 9, 10.
- I use the Claude Code app, not a terminal.

## Later list

Found on 23 December 2026, while checking the plan against `CLAUDE.md` and the code at `b5ef7cf`.

For Phase 2:

- `freshState(now)` still takes `lastDay` from the real clock (`js/core.js:139`). The map must set that day itself.

For Phase 5, where the glossary and the code disagree:

- `GLOSSARY.md` says a Review stop never blocks the next Lesson. In the code, a Unit review does block it (`js/ui.js:286`).
- `GLOSSARY.md` says a Streak day needs a five-minute Session. The game's own text says any play counts (`js/ui.js:845`).

For Phases 6 and 7:

- When a script changes, raise its `?v=` number in `index.html`. `CLAUDE.md` requires it, but the plan does not mention it.

For Phase 8:

- The plan allows a bank of Boss puzzles in a separate static file. `CLAUDE.md` says all content lives in `js/content.js`. Choose one before building it.

Corrections to the plan's claims:

- The variety report counts 22 Generated pairs and 16 Boss kinds that keep the same prompt and board, not 36 and 17. The older count left out the starting position on boards you play on, such as the matrix to reduce. None of the 22, and 15 of the 16, are fixed in everything except the order of their parts. The two points below use the older count.
- "36 Generated pairs never change" is overstated. Over 60 seeds, 36 keep the same prompt and board, but other parts of the Puzzle change. None was completely fixed.
- "17 Boss kinds never change" depends on the meaning. 17 keep the same prompt and board. Only 12 are fixed in everything except the order of their parts.
- A Mistake does not always return after 1, 3, then 7 days. It moves forward only after a Clean solve. A solve on the retry keeps its step, and a miss or a Hint moves it back one.
