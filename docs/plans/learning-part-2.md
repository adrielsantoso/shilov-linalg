# Part 2: more variety, with checked answers

This file has Phases 6 to 10. `learning-part-1.md` has Phases 1 to 5, "How to work with me" and "Limits". Those two sections apply here too. I approve each game change before it is made.

**Phase 6 comes first**, before Phase 1, because it is small. Phases 7 to 10 come after Phase 5.

**Phases 8 and 9 are parked (27 December 2026).** The plan is JavaScript only, so Phase 10 comes right after Phase 7. Do not start Rust or Lean unless I bring them back.

## The problem

Puzzles feel repeated when I replay a Lesson, Boss puzzles most of all. Measured on 23 December 2026 with 60 seeds per kind and level (verify this):

- `fillSlot()` in `js/core.js` picks `unsolved[0]` for a Boss slot. The same Boss returns on every replay until I solve it cleanly.
- Once every Boss in the section has its Star, it picks one at random, so the same one can still come twice in a row.
- 80 of 87 Lessons have 3 Boss kinds.
- 17 of 254 Boss kinds never change, including `b14-p5`, `b14-p6` and `b14-p7a`.
- 344 of 345 Concept kinds and 254 of 256 Proof kinds have 2 to 5 versions.
- 36 of 1,061 Generated kind-and-level pairs never change.

Treat these as three different problems:

| | Problem | Meaning |
|---|---|---|
| A | Selection | A different puzzle exists, but I am not given it |
| B | Numbers | The same puzzle always has the same values |
| C | Structure | The values change, but the thinking is the same |

C matters most for learning. New numbers alone do not solve it.

## Rules that must not break

- A Mistake is stored as kind id, level and seed. If `make()` changes, an old seed can produce a different Puzzle. For each change, choose and explain one: a new kind id, a version that keeps old seeds working, or accepting the change on purpose.
- Never remove or reuse a kind id. Stars are stored under it.
- A new kind adds possible Stars, so my mastery percentage will drop. Tell me by how much before adding a batch.
- The same seed must always give the same Puzzle.
- Follow the "Writing puzzles" rules in `CLAUDE.md`.
- Every new kind needs an answer check that uses a different method from the one that produced the answer.

## Phase 6: measure, then fix selection

1. Write a small variety report, run in Node. You may write this script. For each kind and level it counts distinct prompts, boards and answers over many seeds. It also replays each Lesson and counts repeated kinds between runs. Save the first result as the baseline.
2. I fix the Boss choice in `fillSlot()`. Goals:
   - prefer Bosses without a Star
   - do not give the same Boss twice in a row if another exists
   - no change to the save format

   Hint, only if I ask: another part of the same function already solves a similar problem.
3. I write tests for: first run, after a miss, after a solve on the retry, after a Clean solve, and when every Boss has its Star.
4. Run the report again and compare it with the baseline.

## Phase 7: new structures in one Lesson

Use one Lesson as a pilot. I suggest §1.4, because its Bosses are fixed. Do not touch other Lessons until I have played this one and liked it.

1. List the skills the Lesson teaches, and show which existing puzzles test each one. Mark the gaps.
2. Suggest new structures and let me choose. Consider:
   - reverse: given the answer, find a missing entry
   - find the error in a worked calculation
   - build an example or a counterexample
   - always, sometimes or never true
   - choose the cheapest method, then carry it out
   - the same idea shown as a matrix, a system or a geometric map
   - a parameter: for which values does this property hold?
   - a mix of two earlier sections
3. For each structure, agree on: the skill, the inputs, the limits that keep the arithmetic clean, how it could go wrong, and how to check it.
4. Build backwards from a clean answer where possible.
5. Reject trivial, duplicate and ugly cases. Count the rejections, so we notice when a generator throws away too much.
6. Pilot target: at least 6 Boss structures, each with 30 or more distinct versions, and no Boss repeated in 5 replays in a row. Challenge this target if it lowers quality.

I write the first generator by hand. After that, you may draft others if I ask, and I review each one.

## Phase 8 (parked): Rust, as an offline tool

- Put it in `tools/`, away from the game. It must not be deployed, so add it to `.vercelignore`. The game stays plain JavaScript with no build step.
- Use Rust for what it is good at:
  1. an independent exact checker using integers and fractions, no floats
  2. property tests over very many random cases, with failing cases shrunk to the smallest example (compare `proptest` and `quickcheck`)
  3. searching for good hard instances, such as clean eigenvalues or integer inverses, scored by steps, number size and pitfalls
- The JavaScript exports cases as JSON lines: kind, level, seed, data and answer. Rust recalculates each answer and reports any difference. Agree the JSON format before writing code.
- Rust may also write a bank of selected Boss instances as a static file. Each needs a permanent id. The file must not slow the first page load.
- Do not use WebAssembly in the game for now. It would need a change to the Content Security Policy and has no clear benefit yet.
- First step: a program that reads one 2x2 matrix, prints its exact determinant and compares it with the JavaScript answer.

I am new to Rust. Teach it only as each step needs it. If it is not installed, guide me through `rustup` first.

## Phase 9 (parked): Lean 4, for the mathematics

Use Lean to prove the general rule behind a puzzle family, not to check thousands of random instances. Testing handles instances. A proof covers every case.

1. Start with small theorems from the pilot Lesson:
   - swapping two rows changes the sign of the determinant
   - adding a multiple of one row to another leaves it unchanged
   - two equal rows give determinant 0
2. For each one, find the matching result in current Mathlib. Look up its name; do not guess. I try my own proof for the 2x2 case first, then use the general theorem.
3. Then prove one puzzle family correct: for all allowed parameters, the stated answer is right.
4. Keep Lean in its own folder with pinned Lean and Mathlib versions, and in a separate CI job. Do not add it to `make check` until we know how long it takes. Do not deploy it.
5. A file with `sorry` in it does not count as proved. Tell me if a proof relies on `native_decide` or extra axioms.

I am new to Lean. If it is not installed, guide me through `elan` first.

Be exact about what is verified. A Lean theorem does not prove that the JavaScript, the puzzle's wording or the displayed board is correct. Keep this table for each puzzle family:

| Family | Rule proved in Lean | Instances checked in Rust | Wording read by me |
|---|---|---|---|

Also consider Lean for the game itself later: could a Proof puzzle come from a real proof, with its possible step orders worked out from what each step depends on? Research this and report. Do not build it yet.

## Phase 10: expand, or stop

After the pilot, show me:

- the variety report, before and after
- what the Rust checker and Lean each found that the current tests missed (only if they come back)
- how long one new puzzle structure took
- your honest view on how much each tool is worth its upkeep

Then I choose: expand to the next Lesson, change the approach, or stop. Expand one Unit at a time, never all chapters at once.

Finish and use each phase before starting the next. If I try to start Rust and Lean together, remind me of this line.
