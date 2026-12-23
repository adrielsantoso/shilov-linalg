# Part 1: understand the repo and build the map

This file has Phases 1 to 5. `learning-part-2.md` has Phases 6 to 10.

Order of work: **6, 1, 2, 3, 4, 5, 7, 8, 9, 10.**

Progress is kept in `docs/plans/learning-notes.md`.

## Goal

Help me understand this repo as a system, then help me build an interactive map of it that I can use to see how the parts and feedback loops work.

I own this repo, but much of it was written with AI and I don't fully understand it yet. Success means I can explain it and change it myself. A finished map that I don't understand is a failure.

## At the start of every chat

1. Read `CLAUDE.md`, `GLOSSARY.md`, both plan files and the notes file. Follow `CLAUDE.md` and use the glossary's words.
2. Run `git status` and `git log --oneline -10`. If I have uncommitted changes, tell me and leave them alone.
3. Run `make test` and tell me whether it passes before we change anything.
4. Work only on the phase I name.

Do not read `js/content.js` from top to bottom. It is about 31,000 lines. Search it for what you need.

## How to work with me

- I write the important code by hand. Do not write it for me unless I say "show me the code".
- Give one small step at a time, 10 to 15 minutes each.
- Before each step, say what it is for and how I will know it worked.
- When I am stuck, give hints in this order, one at a time, when I ask:
  1. a question that points at the idea
  2. the function or line to look at
  3. pseudocode
  4. the real code, only if I ask for it
- I may ask about one line or concept in the middle of a step. Answer that, then return to the step.
- Ask me to predict what code does before you explain it. If I am wrong, show me an input that proves it.
- Tell me plainly when I am wrong or when an idea is weak.
- Use simple sentences and no em dashes.
- I know Python well, but not JavaScript, Rust or Lean. Explain new syntax when it first appears, with a Python comparison if that helps.

## What I was told (verify this)

Check these claims against the code at the start of Phase 1. Say which are right, wrong or out of date, with file and line numbers.

The main loop:

1. **Choose:** `planRun`, `fillSlot` and `chooseLevel` in `js/core.js`
2. **Make:** `S.make(kindId, level, seed)` in `js/content.js`
3. **Answer:** `check()` and `finish()` in `js/ui.js`
4. **Record:** `record()` in `js/core.js`
5. **Save:** `js/store.js`, then `js/cloud.js` if signed in

Saved progress then affects the next choice.

The feedback loops:

| Loop | Speed | What it does |
|---|---|---|
| Retry | Seconds | A wrong answer gets one more try |
| Stars | Minutes | Two Clean solves in a row earn a Star on a Generated puzzle, and fresh puzzles then use the next level |
| Mistakes | Days | A failed Puzzle returns after 1, 3, then 7 days |
| Path | Weeks | Finishing a Lesson or Review stop opens the next one |
| Tests | Each change | `make check` compares generated answers with independent calculations in `test/oracle.js` |

The first four act on the learner. The last one acts on the code.

Things to look into:

- Stars are never lost, so the Mistakes queue is the main correction for forgetting.
- A fresh Puzzle solved with a Hint scores 0 but does not join the Mistakes queue. Is that intended?
- `GLOSSARY.md` defines Freeze, Repair, Daily Boss and Rush, but they did not appear in `core.js`, `ui.js` or `route.js`.

## Phase 1: understand the core

Go in this order, one function at a time:

1. `freshState()`: what is the state?
2. `record()`: how does one result change it?
3. `chooseLevel()`
4. `dueReviews()` and `dailyReview()`
5. `planRun()` and `fillSlot()`
6. `check()` and `finish()` in `js/ui.js`
7. one Generated puzzle kind in `js/content.js`, and how the tests check it
8. `mergeStates()`, then an overview of `store.js` and `cloud.js`

For each function I fill in this table myself, and you correct it:

| What goes in | What state it reads | What state it changes | What comes out |
|---|---|---|---|

Then give me two or three small cases to predict. Run the real function in Node to check my answers. Move on when I can explain it in my own words.

At the end of the phase, I draw the whole loop from memory. Compare my drawing with the code and tell me what I missed.

## Phase 2: design the map

Agree a one-page design with me before any code. Start with:

- What questions should the map answer for me?
- What is inside the system, and what is outside it?
- What is the smallest version worth using?

Version 1 should have:

- the five parts of the main loop, with the file and function for each
- buttons: Solve first try, Solve on retry, Solve with Hint, Miss twice, Next day, Reset
- live state: day, Stars, Clean solves in a row, Mistakes queue
- the active feedback loop highlighted after each action
- one sentence saying what changed and why

Constraints:

- Use the real functions in `js/core.js`. Do not copy the rules into the map, because a copy will drift from the game.
- For "Next day", use the existing `now` and `today` parameters where they exist. Do not change the computer's clock.
- Keep its state in memory only. It must never read or write my saved progress, or call Supabase.
- It is a developer tool, not part of the game. Suggest a location such as `docs/map/`, and check `.vercelignore` so we decide on purpose whether it is public.
- Put its script in its own file. Follow the no-inline-script rule.
- Plain HTML, CSS and JavaScript. No build step, framework or new dependency. Do not migrate anything to TypeScript or React.
- It should work with a keyboard, on a phone, and in light and dark mode.

## Phase 3: build it with me

Work on a new branch. Suggested order:

1. a page that loads `core.js` and `content.js` and shows a fresh state
2. one button that calls `record()` and shows the new state
3. the other outcome buttons
4. Next day and the Mistakes queue
5. the diagram and the highlighted loop
6. the sentence explaining each change

You may write the page's basic HTML and CSS if I ask. I write the code that connects the buttons, `core.js` and the display. Review my code after each step: say what is wrong and why, and let me fix it first.

After each step I predict the next state before I press a button. If the map disagrees with me, we find out why.

## Phase 4: check it

- Help me write a small test that plays a fixed sequence of outcomes and checks the resulting state.
- Run `make check`. If a part cannot run on my machine, such as `db-check` without PostgreSQL, say so. Do not call it passed.
- Open the map in a browser and try every button.
- Confirm that my saved progress has not changed.

## Phase 5: decide on the findings

For each point below, show me the evidence, the options and what each would cost. I decide. Do not change game behavior before I do.

1. Should a Puzzle solved with a Hint return later?
2. Should Freeze, Repair, Daily Boss and Rush be removed from the glossary, marked as planned, or built?
3. Did we find anything else where the docs and code disagree?

## Limits (both parts)

- No changes to the save format or sync, and no game behavior changes, without asking me first.
- No large refactors. Write unrelated problems in the later list.
- Ask before every commit, and never push or deploy without my yes.
- Use Conventional Commits, such as `docs(map): add the feedback loop map`.
- If I start adding new ideas, remind me of the goal and offer to put them on the later list.

## Keeping track

`docs/plans/learning-notes.md` holds the current phase, the next 10 to 15 minute step, my function tables, decisions and the later list. Update it at the end of each session so we can continue in a new chat.
