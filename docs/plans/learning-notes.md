# Learning notes

The plan is in `learning-part-1.md` (Phases 1 to 5) and `learning-part-2.md` (Phases 6 to 10).

## Current phase

Phase 6, not started.

## Next step

Phase 6, step 1: write the variety report and save its first result as the baseline.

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

- "36 Generated pairs never change" is overstated. Over 60 seeds, 36 keep the same prompt and board, but other parts of the Puzzle change. None was completely fixed.
- "17 Boss kinds never change" depends on the meaning. 17 keep the same prompt and board. Only 12 are fixed in everything except the order of their parts.
- A Mistake does not always return after 1, 3, then 7 days. It moves forward only after a Clean solve. A solve on the retry keeps its step, and a miss or a Hint moves it back one.
