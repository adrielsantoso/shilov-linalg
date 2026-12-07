# How Duolingo and chess.com keep learners coming back

Researched 2026-12-07 for the Shilov game. Each claim has its source. **Unconfirmed** means no primary source was found.

## Duolingo

| Mechanic | What the source says | For this game |
|---|---|---|
| Path | Since 2022 the course is one linear path. Practice and a personalised review (due items plus past mistakes) are mixed into each unit. [blog](https://blog.duolingo.com/new-duolingo-home-screen-design) | Use it: one linear path through each chapter, with review stops mixed in |
| XP | When rewards were changed to follow effort, learners spent about 1.8M more minutes learning a day. Shorter lessons cut learning time. [blog](https://blog.duolingo.com/time-spent-learning-well) | If there are points at all, weight them by difficulty, never by how many items you did |
| Streak | Separating the streak from the daily goal raised day-14 retention by 3.3%. Milestone animations: +1.7% at day 7. Two freezes: +0.38% daily active learners. [blog](https://blog.duolingo.com/improving-the-streak), [blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit) | Use it, with a low bar to keep it and a freeze. How streak repair works is unconfirmed |
| Hearts and energy | Under hearts, beginners were twice as likely to run out mid-lesson. [blog](https://blog.duolingo.com/duolingo-energy/) | Leave out: it punishes the mistakes maths needs |
| Leagues | More leagues won an A/B test, but no effect size was published. [blog](https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time) | Only a single-player substitute |
| Half-life regression | Predicts recall as p = 2^(−Δ/h). Cut prediction error by 45% or more and raised daily engagement by 12%. [paper](https://aclanthology.org/P16-1174/) | Use the idea to decide when each problem type comes back |
| Birdbrain | Estimates the learner's ability and each exercise's difficulty together, then builds lessons at the right difficulty. No effect sizes published. [blog](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain) | Core idea for choosing the next puzzle |
| Notifications | A bandit chooses the reminder text and avoids recent repeats: +0.5% daily active users. [paper](https://research.duolingo.com/papers/yancey.kdd20.pdf) | Optional |

## Chess.com and Lichess

| Mechanic | What the source says | For this game |
|---|---|---|
| Puzzle rating | Rises on a solve and falls on a fail, scaled by the gap between the puzzle's rating and yours. A hint counts as a fail. There is a target time, but its formula is not published. [help](https://support.chess.com/en/articles/8602396-how-do-puzzle-ratings-work) | Use it |
| Lichess rating | Each attempt counts as a Glicko-2 game between you and the puzzle, and both ratings change. Puzzles whose theme gives the answer away count for less. [code](https://github.com/lichess-org/lila/blob/master/modules/puzzle/src/main/PuzzleFinisher.scala) | Reference design to copy |
| Lichess selection | Aims at your rating plus a chosen offset (−600 to +600), widens the search if nothing fits, and leaves out puzzles you have already played. [code](https://github.com/lichess-org/lila/blob/master/modules/puzzle/src/main/PuzzleSelector.scala) | Use it |
| Glicko-2 | Each player has a rating, a rating deviation (how unsure the rating is) and a volatility. The deviation grows while you are away. [paper](http://www.glicko.net/glicko/glicko2.pdf) | Use it, so the rating is unsure again after a break |
| Puzzle Rush | 3 or 5 minutes, ends after 3 mistakes, unrated, keeps your best score. [help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com) | Use it as a solo mode |
| Daily Puzzle | One puzzle a day, with a 48-hour grace period for the streak. [help](https://support.chess.com/en/articles/8708990-how-does-the-daily-puzzle-work) | Use it |
| Retry | Game Review lets you retry a move you got wrong. [help](https://support.chess.com/en/articles/9363826-game-review-redesign) | Already covered by the retry and Walkthrough |

## Learning science

- **About 85% success.** The best error rate of about 15.87% was derived for machine learners, not people. Use it as a starting target and tune it. [Nature Comms 2019](https://www.nature.com/articles/s41467-019-12552-4)
- **Interleaving maths problem types.** Mixing problem types raised scores: d = 0.42 straight away and 0.79 on a delayed test (Rohrer et al. 2015). [IES](https://ies.ed.gov/use-work/awards/interleaved-mathematics-practice)
- **Testing vs worked examples.** Whether practice testing helps with complex material is disputed, so keep worked examples for each new problem type. [Van Gog & Sweller 2015](https://link.springer.com/10.1007/s10648-015-9309-3)
- **Broken streaks.** People often quit after breaking a streak, and less often when they can repair it. [CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)
- **Rewards.** Expected rewards for doing a task lowered intrinsic motivation, d = −0.28 to −0.40 across 128 experiments. [Deci et al. 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/) Gamification overall has small positive effects. [Sailer & Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w) So keep rewards informational (rating, mastery, personal bests) rather than prizes to collect.
