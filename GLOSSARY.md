# Shilov game

A private puzzle game for learning linear algebra from Shilov's *Linear Algebra*, played first and read second. It borrows Khan Academy's mastery system and the stars and prestiges of Hypixel Bed Wars, and never uses recall cards.

## Play

**Puzzle**:
One small problem the player solves: a position, a goal, and a checkable answer. Never a question about remembering a definition.
_Avoid_: Card, flashcard, question, exercise

**Move**:
One action on the board inside a Puzzle: swapping two neighbours in a sequence, circling an element of a matrix, and from §1.4 on, swapping rows or adding a multiple of one row to another. Each Move has a known effect on what the Puzzle asks about.
_Avoid_: Step, operation (when talking about the player's action)

**Final answer**:
The value a Puzzle ends on, typed in by the player, such as a determinant.
_Avoid_: Solution (that word is for the walkthrough)

**Walkthrough**:
The step-by-step best solution, shown after a failed retry, marking where the player's Moves went off.
_Avoid_: Solution, explanation, hint

**Mistakes queue**:
The Puzzles the player failed, each waiting to come back after about 1, 3 and 7 days. A clean return moves it one step on, with the easier ones of its kind; a solve on the retry keeps its step; a miss or a Hint takes it back one.
_Avoid_: Review deck, wrong-answers list

**Today's review**:
The day's share of the Mistakes queue: up to five due Puzzles, one for each kind, longest waiting first. Mistakes met in Lessons, Review stops and Practice count toward it. The rest wait for another day, or for "Do 5 more".
_Avoid_: Backlog, daily quota

**Hint**:
One nudge per Puzzle, such as "look at column 2". Using it means the Puzzle is not a Clean solve.
_Avoid_: Clue, help, tip

**Clean solve**:
A Puzzle solved on the first try without the Hint. Only clean solves earn Stars.
_Avoid_: Perfect, correct answer

**Star**:
One unit of Mastery. Each difficulty level of a kind of Puzzle carries one Star: a Generated puzzle has one per level, and a Concept, Proof or Boss puzzle has one. A Generated puzzle's Star takes two Clean solves in a row at that level, the others take one. A Star is never taken away; a miss only restarts the count toward the next one.
_Avoid_: Point, badge, crown

**Mastery**:
How much of a kind of Puzzle, a section or a chapter the player has learned, counted in Stars earned out of Stars possible. A fresh Puzzle is played at the level its next Star is for.
_Avoid_: Rating, score, level, ELO, XP

## Kinds of puzzle

**Generated puzzle**:
A Puzzle made fresh each time, with numbers chosen so the answer is clean. They never run out.
_Avoid_: Random puzzle, drill

**Boss puzzle**:
A rarer, harder Puzzle adapted from one of Shilov's own examples or end-of-chapter problems.
_Avoid_: Challenge, exam

**Concept puzzle**:
A short Puzzle about why something is true, such as whether a swap changes the sign, answered with a reason rather than a computation.
_Avoid_: Theory question, quiz

**Proof puzzle**:
A Puzzle made from one of Shilov's proofs: putting shuffled steps in order, finding the one wrong line, or choosing the next step.
_Avoid_: Proof exercise, proof drill

## Structure

**Lesson**:
A short unit tied to one section (§) of Shilov: a worked example, then Puzzles, with a link to that section for reading.
_Avoid_: Level, unit, module

**Story**:
An optional set of cards telling where a Lesson's ideas and words came from, on the path once the Lesson is done. It has no Puzzles and no Stars, and nothing later depends on it.
_Avoid_: History lesson, bonus Lesson

**Book home**:
The first screen: every chapter of Shilov's book in order, and then its Appendix, each opening its own Path. Chapters not built yet are listed but closed. A built chapter opens once the built chapter before it is finished, every Lesson and its Chapter review done, and stays open once any of its own Lessons is.
_Avoid_: Dashboard, menu, library

**Path**:
The single line of Lessons through a chapter, in Shilov's order, with Review stops between them.
_Avoid_: Tree, map, course

**Review stop**:
A stop on the Path, usually after every two or three Lessons (one, when a section stands best alone), that mixes Puzzles from the sections since the last Review stop with due ones from the Mistakes queue. The last one reviews the whole chapter. It opens when the Lesson before it is done and never blocks the next Lesson.
_Avoid_: Checkpoint, test, practice lesson

**Mastery map**:
The picture of a chapter showing each section's Mastery.
_Avoid_: Progress bar, skill tree

## Habit

**Session**:
One day's play, normally 10 to 15 minutes. Five minutes is the least that still counts for the day.
_Avoid_: Workout, practice

**Streak**:
The number of days in a row with at least a five-minute Session or a solved Daily Boss.
_Avoid_: Chain, run

**Freeze**:
A saved day that keeps the Streak alive through one missed day. Earned once per seven-day run, holding at most two.
_Avoid_: Shield, skip

**Repair**:
Mending a broken Streak within 48 hours by playing a double Session.
_Avoid_: Restore, recover

**Daily Boss**:
The one Boss puzzle that is the same all day. Solving it is enough to keep the Streak.
_Avoid_: Daily puzzle, daily challenge

**Rush**:
A three-minute run of Generated puzzles that ends after three mistakes. It does not change Mastery and keeps a personal best. It is the only timed mode.
_Avoid_: Blitz, sprint, survival
