# Learning notes

The plan is in `learning-part-1.md` (Phases 1 to 5) and `learning-part-2.md` (Phases 6 to 10).

## Current phase

Phase 1, on `main`. Phase 6 is done and merged into `main` (`f33ed26`).

## Next step

Phase 1, step 4: `dueReviews()` (`js/core.js:202`) and `dailyReview()` (`js/core.js:214`). How does the game choose what to review today?

## Variety baseline

Measured on 23 December 2026, before any change to `fillSlot()`. The full counts are in `variety-baseline.json`. To compare with them later:

```bash
node scripts/variety.js --compare docs/plans/variety-baseline.json
```

How often the Boss was the same as in the run before, over 87 Lessons played 10 times in a row from 10 fresh starts:

| Way of playing | Before | After the fix |
|---|---|---|
| Every Puzzle missed | 100% | 3% |
| Every Puzzle solved on the retry | 100% | 3% |
| Every Puzzle a Clean solve | 27% | 3% |
| A random mix of the three | 70% | 3% |
| Every Star already earned | 38% | 3% |

Three Lessons have only one Boss, so this can never reach 0%.

## Function tables

### `freshState()` (`js/core.js:137`)

| What goes in | What state it reads | What state it changes | What comes out |
|---|---|---|---|
| the time (optional) | none | none | a new, empty state |

It is a function because every call builds a new state. With one shared dictionary, old mistakes would still be there after Start over.

### `record()` (`js/core.js:232`)

| What goes in | What state it reads | What state it changes | What comes out |
|---|---|---|---|
| the current state, the kind of Puzzle, and the result of one finished Puzzle | `skills`, `solved`, `mistakes`, `days` | `skills`, `solved`, `seen`, `mistakes`, `cleared`, `days` | whether a new Star was earned, the progress toward the next one, and the days until a missed Puzzle returns |

It changes the state each time a Puzzle is finished. A Clean solve counts toward the next Star, but a miss restarts that count and puts a new Puzzle in the Mistakes queue.

### `chooseLevel()` (`js/core.js:159`)

| What goes in | What state it reads | What state it changes | What comes out |
|---|---|---|---|
| the current state, the kind of Puzzle, and a function that gives a random number from 0 up to, but not including, 1 (optional) | `skills` (`state.skills[kind.id].stars`) | none | the chosen level, a whole number from 0 to `kind.levels - 1` |

If the kind is not mastered, the level is its number of Stars. Once it is mastered, a first random number below 0.6 chooses the top level. Otherwise a second random number is multiplied by `kind.levels` and rounded down.

## Decisions

- I am learning JavaScript only. Phases 8 (Rust) and 9 (Lean 4) are parked since 27 December 2026.
- Order: 6, 1, 2, 3, 4, 5, 7, 10.
- I use the Claude Code app, not a terminal.
- The Phase 7 pilot is §1.2, not §1.4 as the plan suggests. It has only two Bosses, `b12-fixed` and `b12-which`, and neither ever changes. Its maths is also simpler for a first generator.
- The Boss choice leaves out the Boss played last, then prefers Bosses without a Star, then takes the one seen longest ago. It reads `state.seen`, so the save format did not change. Once every Boss has its Star, they take turns.

## Later list

Found on 23 December 2026, while checking the plan against `CLAUDE.md` and the code at `b5ef7cf`.

For Phase 2:

- `freshState(now)` still takes `lastDay` from the real clock (`js/core.js:139`). The map must set that day itself.

For Phase 5, where the glossary and the code disagree:

- `GLOSSARY.md` says a Review stop never blocks the next Lesson. In the code, a Unit review does block it (`js/ui.js:286`).
- `GLOSSARY.md` says a Streak day needs a five-minute Session. The game's own text says any play counts (`js/ui.js:845`).

For Phases 6 and 7:

- When a script changes, raise its `?v=` number in `index.html`. `CLAUDE.md` requires it, but the plan does not mention it.

For Phase 7, the §1.2 pilot:

I earned every Star in §1.2 quickly and found all of it easy mental maths, the top level included. The aim is harder thinking, not bigger numbers. Keep the two easy Bosses and add hard ones beside them. Finishing a Lesson does not need its Boss solved, so hard ones block nobody.

Candidates. They look good to me, but I have not tried them yet, so their difficulty is not confirmed. No answers here on purpose:

- **D, five equations.** For each k = 1, 2, 3, 4, 5: x₁ + k·x₂ + k²·x₃ + k³·x₄ + k⁴·x₅ = k⁵. Find x₁ and x₅ without eliminating.
- **E, a hundred unknowns.** x₁ + x₂ = 1, x₂ + x₃ = 2, …, x₉₉ + x₁₀₀ = 99, x₁₀₀ + x₁ = m. For which m is there a solution, and is the system then determinate?
- **F, a proof.** A system in three unknowns has only rational coefficients and constants, and (√2, √3, 1 + √2) is a solution. Prove that it also has infinitely many rational solutions.

For Phase 9 (parked):

- The plan's first Lean theorems are about determinants, which suited §1.4. For §1.2, choose theorems about systems instead, such as: two different solutions give infinitely many.

For Phase 8 (parked):

- The plan allows a bank of Boss puzzles in a separate static file. `CLAUDE.md` says all content lives in `js/content.js`. Choose one before building it.

Corrections to the plan's claims (checked again at the start of Phase 1; the claims not listed here are right):

- A Puzzle solved with a Hint not joining the Mistakes queue is intended: a test says "a Hint alone does not queue" (`test/game.test.js:208`). Whether I want that is still a Phase 5 question.

- The variety report counts 22 Generated pairs and 16 Boss kinds that keep the same prompt and board, not 36 and 17. The older count left out the starting position on boards you play on, such as the matrix to reduce. None of the 22, and 15 of the 16, are fixed in everything except the order of their parts. The two points below use the older count.
- "36 Generated pairs never change" is overstated. Over 60 seeds, 36 keep the same prompt and board, but other parts of the Puzzle change. None was completely fixed.
- "17 Boss kinds never change" depends on the meaning. 17 keep the same prompt and board. Only 12 are fixed in everything except the order of their parts.
- A Mistake does not always return after 1, 3, then 7 days. It moves forward only after a Clean solve. A solve on the retry keeps its step, and a miss or a Hint moves it back one.
