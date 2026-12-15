# Chapter 3, Systems of linear equations: the plan

Approved by the user on 2026-12-10. Both units are planned in full below and built, with the Chapter review `R3.C`. *Filling out Chapter 3* brings it to Chapter 1's size, and is built too.

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 3.1 | More on the Rank of a Matrix | 58–60 | the book |
| 3.2 | Nontrivial Compatibility of a Homogeneous Linear System | 60–61 | the book |
| 3.3 | The Compatibility Condition for a General Linear System | 61–63 | the book |
| 3.4 | The General Solution of a Linear System | 63–65 | the book |
| 3.5 | Geometric Properties of the Solution Space | 65–67 | the book |
| 3.6 | Methods for Calculating the Rank of a Matrix | 67–71 | the book |
| | Problems | 71–74 | the book |

Chapter 3 runs over pages 58–74, since Chapter 4's §4.1 starts on p. 75.

- **Titles and pages:** checked against the book's contents and the first page of each section, on 2026-12-14. How the game's content compares with the book's text is in `book-check.md`.
- **Bosses:** the ones built first were written before the book was read, so none is one of the book's Problems. *Filling out Chapter 3* adds Bosses that are. Each Boss is a classic problem for its section, and none is labelled "Problem n".

## What Chapter 1 already covers

§1.9 already defines rank as the largest order of a nonzero minor, names the basis minor, and has the kinds `rank-of` (find the rank) and `rank-param` (find k for the rank). §2.3's `dim-span` asks for the dimension of a span, and §1.2 has Cramer's rule. Chapter 3 doesn't ask those again. Its puzzles ask what rank says about a system.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | When a system has solutions | §3.1, §3.2, §3.3 | `R3.1` |
| 2 | All the solutions | §3.4, §3.5, §3.6 | `R3.2` |
| | Chapter review | §3.1–§3.6 | `R3.C` |

The rules learned in Chapters 1 and 2 (short cards, terms first, fair whole-number answers, a deeper top level, tests against `test/oracle.js`, a browser check of every kind) all apply; see `docs/plans/chapter-2.md`.

---

## Unit 1: When a system has solutions

Systems have whole-number coefficients, at most 4 unknowns and 4 equations. *A* is the matrix of coefficients and *B* the same matrix with the column of constant terms added (the **augmented matrix**).

### §3.1 More on the Rank of a Matrix (pp. 58–60)

**Cards (4)**

1. **Rank, again.** The largest order of a nonzero minor, and the basis minor, recalled with one 3 × 3 board.
2. **Rank counts columns.** The rank is the largest number of independent columns. The basis minor's columns are independent, and every other column is a combination of them.
3. **And rows.** Transposing keeps every minor, so the rank is also the largest number of independent rows. A 2 × 4 board: 2 rows, 4 columns, rank 2 either way.
4. **Rank is a dimension.** The rank is the dimension of the span of the columns (or rows).

**Terms:** rank, basis minor (both from §1.9), basis columns and rows, row rank and column rank (named only on card 3).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `wide-rank`: Rows or columns? | the rank of a 2 × 5 or 3 × 5 matrix: count independent rows | the number of independent columns of the same kind of matrix, which is the same number | structure: a column times a row (rank 1) or a sum of two such (rank 2), at 4 × 4, spotted without minors |
| `through-basis`: Through the basis minor | a 3 × 3 matrix of rank 2 with its basis minor marked: write row 3 as a combination of rows 1 and 2 | a 3 × 4 matrix: write column 4 as a combination of the basis columns | backwards: find the one entry k that keeps the rank at 2, by writing the row through the basis rows |

**Concept (3)**

- `c31-tall`: A 5 × 2 matrix. What is the largest its rank can be, and why?
- `c31-rows-cols`: Rank 3 with 4 columns. How many independent rows does it have, if it has 6 rows?
- `c31-zero`: Which matrices have rank 0?

**Proof (1):** `p31-rows` (`proofOrder`, 5 lines): the rank of *A* is the order of a basis minor; transposing keeps each minor's value; so *A*ᵀ has the same rank; the columns of *A*ᵀ are the rows of *A*; so the largest number of independent rows is the rank too. Hint: "Transpose."

**Boss (1):** `b31-sum`: the 5 × 5 matrix with entries *a*<sub>ij</sub> = *i* + *j*. Find its rank (2: every row is (1, 1, …) and (1, 2, …, 5) combined).

### §3.2 Nontrivial Compatibility of a Homogeneous Linear System (pp. 60–61)

**Cards (3)**

1. **Homogeneous systems.** Every constant term is 0, so all zeros is always a solution, the **trivial** one.
2. **When there is another.** A homogeneous system in *n* unknowns has a nontrivial solution exactly when its rank is less than *n*. With *n* equations: when *D* = 0.
3. **Why it works.** A column outside the basis minor is a combination of the basis columns. Move it to one side, and its coefficients, with −1, solve the system.

**Terms:** homogeneous, trivial and nontrivial solution.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `nontrivial-or-not`: Only zeros? | tap every 2 × 2 homogeneous system with a nontrivial solution | 3 × 3 systems | structure: fewer equations than unknowns, or two equal equations, mixed in, so some need no determinant |
| `homog-k`: Find k for another solution | 2 × 2, *D* linear in k | 3 × 3 | backwards: k is given; give the nontrivial solution with its last unknown 1 |

**Concept (3)**

- `c32-fewer`: 2 equations, 3 unknowns, all constant terms 0. Must it have a nontrivial solution?
- `c32-square`: *n* equations, *n* unknowns, *D* ≠ 0. What are its solutions?
- `c32-multiple`: If **x** is a nontrivial solution, so is 5**x**. Which fact makes it work?

**Proof (1):** `p32-fewer` (`proofNext`, 5 lines): with *m* < *n* equations the rank is at most *m* < *n*; so some column is outside the basis minor; it is a combination of the basis columns; moving it over gives a combination of all columns equal to 0, with a coefficient −1; those coefficients are a nontrivial solution. Hint: "Count the rank against the unknowns."

**Boss (1):** `b32-lambda`: for which λ has (1 − λ)*x* + 2*y* = 0, 2*x* + (1 − λ)*y* = 0 a nontrivial solution? Two answers, λ = 3 and −1, in either order.

### §3.3 The Compatibility Condition for a General Linear System (pp. 61–63)

**Cards (4)**

1. **The augmented matrix.** *B* is *A* with the constant terms as one more column. A board marks the extra column.
2. **The condition (Kronecker–Capelli).** A system is compatible exactly when *A* and *B* have the same rank.
3. **Why it works.** A solution writes the constant column as a combination of the columns of *A*, so adding it can't raise the rank. And if the rank stays, the basis minor of *A* is one of *B*, so the constant column is such a combination.
4. **When it fails.** The ranks differ by at most 1. A 2 × 2 example: *x* + *y* = 1, *x* + *y* = 3 gives rank *A* = 1, rank *B* = 2.

**Terms:** compatible and incompatible (from §1.2), augmented matrix, constant column.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `two-ranks`: Rank of A, rank of B | both ranks for a 2 × 2 or 2 × 3 system | 3 × 3 and 3 × 4 | structure: tap every compatible system among four, where some ranks can be seen without minors |
| `compat-k`: Find the constant that fits | 2 × 2 with proportional left sides: find the constant term that makes it compatible | 3 × 3 of rank 2 | k in both *A* and the constants: find the one k that makes it incompatible |

**Concept (3)**

- `c33-homog`: Why is every homogeneous system compatible, by this test?
- `c33-square`: *D* ≠ 0. Why is the system compatible, whatever the constants?
- `c33-gap`: Can rank *B* be rank *A* + 2?

**Proof (1):** `p33-compatible` (`proofLine`, 5 lines): a solution *c* gives *c*<sub>1</sub>**a**<sub>1</sub> + … + *c*<sub>n</sub>**a**<sub>n</sub> = **b**; so **b** is a combination of the columns of *A*; adding a combination never adds an independent column; so rank *B* = rank *A*. One line has the wrong reason.

**Boss (1):** `b33-lambda`: λ*x* + *y* + *z* = 1, *x* + λ*y* + *z* = 1, *x* + *y* + λ*z* = 1. *D* = (λ − 1)²(λ + 2). For which λ is it incompatible? (λ = −2; at λ = 1 it is compatible with many solutions.)

### Unit review

`R3.1`, named "When a system has solutions", mixes §3.1–§3.3. It opens when §3.3 is done.

### Stars

Each Lesson has 2 kinds × 3 levels, 3 Concepts, 1 Proof and 1 Boss: 11 stars. Unit 1 adds 33, so the game holds 327.

---

## Unit 2: All the solutions

Systems still have whole-number coefficients and at most 4 or 5 unknowns. Every generated system is built from its answer, so its solutions are whole: one solution plus whole-number vectors with 1 in one free place.

### §3.4 The General Solution of a Linear System (pp. 63–65)

**Cards (4)**

1. **Basic and free unknowns.** The unknowns of a basis minor are basic, the others free: *x*<sub>1</sub> + *x*<sub>2</sub> + *x*<sub>3</sub> = 3, *x*<sub>1</sub> − *x*<sub>2</sub> + 3*x*<sub>3</sub> = 1.
2. **Solve for the basic ones.** Move the free unknowns to the right; equations outside the basis minor can be dropped.
3. **The general solution.** (2, 1, 0) + *x*<sub>3</sub>(−2, 1, 1).
4. **One plus the homogeneous.** Every solution is one solution plus a solution with 0 on the right.

**Terms:** basic and free unknowns, general solution.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `free-unknowns`: Choose the free unknowns | 2 equations in 3 unknowns: the solution with *x*<sub>3</sub> given | 3 equations (one a combination) in 4: the solution with *x*<sub>3</sub>, *x*<sub>4</sub> given | structure: tap every pair of unknowns that can be basic (its minor isn't 0) |
| `general-solution`: The general solution | two solutions given: find a third | write *x*<sub>1</sub> = *a* + *bx*<sub>3</sub>, *x*<sub>2</sub> = *c* + *dx*<sub>3</sub> | backwards: a whole line solves α*x*<sub>1</sub> + β*x*<sub>2</sub> + *kx*<sub>3</sub> = *m*; find *k* and *m* |

**Concept (3):** `c34-one` (one solution means rank *n*), `c34-drop` (why an equation outside the basis minor can go), `c34-free` (how many unknowns are free).

**Proof (1):** `p34-general` (`proofOrder`): two solutions differ by a solution of the homogeneous system.

**Boss (1):** `b34-general`: 3 equations in 4 unknowns of rank 2; write the general solution with *x*<sub>3</sub>, *x*<sub>4</sub> free (six coefficients).

### §3.5 Geometric Properties of the Solution Space (pp. 65–67)

**Cards (4)**

1. **A subspace of solutions.** Sums and multiples of solutions of a homogeneous system are solutions.
2. **Its dimension.** Rank *r* in *n* unknowns gives dimension *n* − *r*, one for each free unknown.
3. **A fundamental system.** Each free unknown at 1, the others at 0: a basis of the solutions.
4. **With constants.** A compatible system's solutions are **x**<sub>0</sub> + *L*, a linear manifold of dimension *n* − *r*.

**Terms:** solution space, fundamental system of solutions; linear manifold (from §2.5).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `solution-dim`: How big is the solution space? | a homogeneous system in 4 or 5 unknowns: the dimension of its solutions | a compatible system with constants: the dimension of its linear manifold | backwards: the *k* for which the solutions form a plane |
| `fundamental`: A fundamental system | the solution with *x*<sub>3</sub> = 1, *x*<sub>4</sub> = 0 | both vectors of the fundamental system | structure: tap every pair that is a fundamental system (dependent pairs, a vector that isn't a solution and a lone vector mixed in) |

**Concept (3):** `c35-dim` (rank 3 in 5 unknowns), `c35-manifold` (why *x*<sub>1</sub> + *x*<sub>2</sub> = 1 has no subspace of solutions), `c35-count` (the rank from the size of a fundamental system).

**Proof (1):** `p35-basis` (`proofLine`): a fundamental system is a basis; the wrong line claims every solution of a homogeneous system is 0.

**Boss (1):** `b35-lambda`: λ on the diagonal of a 4 × 4 system with every other coefficient *a*. Find both λ with nonzero solutions and their dimensions (λ = *a*: 3; λ = −3*a*: 1).

**Moved here from §2.6 on 2026-12-14** (ids kept, so stars already earned stay): one equation's solutions are a hyperplane of dimension n − 1. Cards: One equation; Through n points; Several equations. Kinds `plane-through` and `plane-k` (3 levels each), Concepts `c26-scale`, `c26-zero`, `c26-count`, Proof `p26-equation`, Boss `b26-plane`. The card "With constants" now says hyperplane, the book's word, instead of linear manifold. §3.5 holds 22 stars, so Unit 2 holds 44.

### §3.6 Methods for Calculating the Rank of a Matrix (pp. 67–71)

**Cards (4)**

1. **Elementary operations.** Swap, scale by a number that isn't 0, add a multiple of another row; the same on columns.
2. **They keep the rank.** Old and new rows span the same subspace; columns by transposing.
3. **Echelon form.** A 3 × 4 matrix cleared to two rows that aren't zeros: rank 2.
4. **Bordering minors.** Check only the minors of order *r* + 1 that contain a nonzero minor of order *r*.

**Terms:** elementary operation, echelon form, bordering minor.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `echelon-rank`: Rank by elimination | 3 × 4 on the row-Moves board: clear, then give the rank | 4 × 5 | structure: tap every change that keeps the rank (elementary ones, and others that here change it) |
| `border`: Bordering minors | 3 × 4 with a nonzero minor in rows 1, 2 and columns 1, 2: find its two bordering minors | 3 × 5: find the rank by bordering | counting: how many minors border a minor of order *r*, against all minors of order *r* + 1 |

The row-Moves board, square until now, takes a wide matrix when it asks for a rank (`goal: 'rank'`), drawn as a matrix rather than a determinant.

**Concept (3):** `c36-zero` (a row times 0 isn't elementary), `c36-cols` (column operations keep the rank), `c36-echelon` (the rank of an echelon form).

**Proof (1):** `p36-keep` (`proofNext`): adding a multiple of one row to another keeps the span of the rows, so the rank.

**Boss (1):** `b36-reduce`: a 5 × 5 matrix of rank 3 or 4 on the row-Moves board, needing a swap and 7 or more Moves.

### Unit and Chapter reviews

`R3.2`, named "All the solutions", mixes §3.4–§3.6 and opens when §3.6 is done. The Chapter review `R3.C` mixes §3.1–§3.6 and opens after `R3.2`.

### Stars

Each Lesson again had 11 stars when built, so Chapter 3 held 66. With the kinds moved from §2.6, it holds 77.

---

## Filling out Chapter 3

Planned on 2026-12-15. All of it was built the same day: §3.1–§3.3 first (33 stars), then §3.4–§3.6 (24). Chapter 3 holds 134 stars and the game 651. It brings every Lesson to Chapter 1's size, as `chapter-2.md` did for Chapter 2: about 22 stars, from 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Read against pages 58–74 of the book, all 15 Problems included.

| Lesson | Now | Adds | Then |
|---|---|---|---|
| §3.1 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| §3.2 | 11 | the same: 11 | 22 |
| §3.3 | 11 | the same: 11 | 22 |
| §3.4 | 11 | the same: 11 | 22 |
| §3.5 | 22 | 1 Proof, 1 Boss: 2 | 24 |
| §3.6 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| **Chapter 3** | **77** | **57** | **134** |

- **Nothing existing changes:** no kind is renamed, moved or given other levels, so every star stays. The game goes from 594 to 651.
- **§3.5 is already full size,** because it took in the old §2.6. It gets only what the book has there and the game lacks: the solution space as a copy of *K*<sub>*n*−*r*</sub>, and Problem 8.
- **Each new kind asks for a new skill.** Where a book Problem fits, the plan says "Problem n" (pp. 71–74).
- **The rules in `chapter-2.md` still apply:** a card before every idea, short cards, whole numbers, a deeper top level, oracle tests, a browser check, two entries in `more` for each Concept, and a `claim` and `slip` for each Proof.

### §3.1 More on the rank of a matrix: +11

**New cards (3):**

1. **Choosing the basis columns.** Any *r* independent columns can be the basis columns, so there is often a choice. In the rows (1, 2, 0, 1), (2, 4, 1, 1), of rank 2, columns 1 and 3 will do. Columns 1 and 2 won't: column 2 = 2·column 1.
2. **Dropping a column.** A column that is a combination of the others can go, and the rank stays (the book's 3.14). Drop any other column and the rank falls by 1.
3. **Rank 1.** Every row is a multiple of one row, so *a*<sub>*ij*</sub> = *a*<sub>*i*</sub>*b*<sub>*j*</sub>. With (1, 2, 3) and (2, −1), the rows are (2, −1), (4, −2), (6, −3).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `drop-column`: Which can go? | the columns that can be dropped, one at a time, without changing the rank (pick every one) | the rank left after dropping one given column, and after dropping a second one too | counting: in how many ways *r* columns can be chosen as basis columns, when some are multiples of each other |
| `rank-one`: Column times row | two missing entries of a matrix of rank 1 | the numbers *a*<sub>2</sub>, *a*<sub>3</sub>, *b*<sub>1</sub>, *b*<sub>2</sub> behind it, when one of the *a*’s is given | *M* and *N* are given, *N* of rank 1: the one *k* for which *M* − *kN*, entry by entry, has rank 1 |

- **Concept** `c31-some` (the book's 3.12): rank 3 with 5 columns says *some* 3 columns are independent, not any 3. Its other versions: any 4 columns are dependent, and rank equal to the number of columns means they are all independent.
- **Proof** `p31-basis` (`proofOrder`, 5 lines, the book's 3.11): the basis columns are a basis of the span of the columns.
- **Proof** `p31-rank-one` (`proofOrder`, 5 lines, **Problem 1**): a matrix of rank 1 has *a*<sub>*ij*</sub> = *a*<sub>*i*</sub>*b*<sub>*j*</sub>.
- **Boss** `b31-minors`, **Problem 12**: build a 2 × 3 matrix whose three minors are given. Many answers are right, and `test` takes any. Numbers are chosen so that the first row can start 1, 0.
- **Boss** `b31-replace`: an *m* × *n* matrix of rank *r* gets *c* of its columns replaced. The least rank it can then have, *r* − *c*, and the greatest, the smallest of *m*, *n* and *r* + *c*. Always *c* ≤ *r*.

### §3.2 Nontrivial compatibility of a homogeneous system: +11

**New cards (3):**

1. **More equations than unknowns.** With *n* unknowns, look at the minors of order *n*. If one isn't 0, only all zeros solves the system. If every one is 0, there is another solution (the book's 3.22).
2. **A solution from minors.** Two equations in three unknowns: cover each column in turn, take the minor that is left, with signs +, −, +. For *x*<sub>1</sub> + *x*<sub>2</sub> − *x*<sub>3</sub> = 0, *x*<sub>1</sub> + 2*x*<sub>2</sub> + *x*<sub>3</sub> = 0 this gives (3, −2, 1).
3. **A solution from cofactors.** When *D* = 0, the cofactors of any row solve an *n* × *n* system. If they come out all 0, try another row; they all are when the rank is less than *n* − 1.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `cofactor-solution`: A solution from minors | two equations, three unknowns: a solution (any multiple but 0 accepted) | three equations with *D* = 0: a solution from the cofactors of a row | first the *k* that makes *D* = 0, then a solution |
| `tall-system`: More equations than unknowns | pick every system of 3 equations in 2 unknowns that has another solution | 4 equations, 3 unknowns: the *k* that allows another solution | *k* in two places: one minor gives two values, and only one of them makes the other minors 0 |

Level 3 of `tall-system` uses rows like (1, *k*), (*k*, 4), (3, 6): the first minor allows 2 and −2, the others only 2.

- **Concept** `c32-relation`: what a nontrivial solution says about the columns: its entries are a relation between them. Its other versions: an unknown that is 0 in every solution, and more vectors than entries.
- **Proof** `p32-columns` (`proofOrder`, 5 lines, the book's 3.21): another solution exists exactly when the columns are dependent, so exactly when *r* < *n*.
- **Proof** `p32-cofactors` (`proofLine`, 5 lines, **Problem 3**): when *D* = 0, the cofactors of row *i* solve the system. Equation *i* gives *D* = 0, and any other equation gives a row with another row's cofactors, which is 0.
- **Boss** `b32-balance`: balance a chemical equation, such as C<sub>3</sub>H<sub>8</sub> + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O (1, 5, 3, 4). One equation for each element, and the smallest positive whole solution.
- **Boss** `b32-ring`: the numbers on the diagonal vary, but their product is always a fourth power. With 2s: 2*x*<sub>1</sub> + *kx*<sub>2</sub> = 0, 2*x*<sub>2</sub> + *kx*<sub>3</sub> = 0, … round to *x*<sub>1</sub>, in 4 unknowns. Both real *k* with another solution (2 and −2), in either order. Three unknowns would give only −2, and the walkthrough says why.

### §3.3 The compatibility condition: +11

**New cards (4):**

1. **How many solutions.** A table: rank *A* < rank *B*, none. Both equal to *n*, one. Both equal and less than *n*, infinitely many.
2. **One equation too many.** *n* + 1 equations in *n* unknowns, where the first *n* have a determinant that isn't 0: compatible exactly when the determinant of *B* is 0.
3. **Three lines.** Three lines of the plane meet in one point when rank *A* = rank *B* = 2. The determinant of *B* being 0 isn't enough: it is also 0 when all three have the same direction.
4. **One or the other.** For *n* equations in *n* unknowns, either every choice of constants gives exactly one solution, or the homogeneous system has another solution. This is **Fredholm's alternative**.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `one-too-many`: One equation too many | 3 equations, 2 unknowns: the constant that makes them compatible | the coefficient *k* that sends the third line through the point where the first two meet | the constants are letters: α, β with *b*<sub>3</sub> = α*b*<sub>1</sub> + β*b*<sub>2</sub> whenever the system is compatible (a case of **Problem 15**) |
| `how-many`: None, one or many | from rank *A*, rank *B* and the number of unknowns: pick every system with infinitely many solutions | *kx*<sub>1</sub> + *ax*<sub>2</sub> = *p*, *ax*<sub>1</sub> + *kx*<sub>2</sub> = *p* or −*p*: the *k* with none, and the *k* with many | *k* on the left and *m* on the right: the pair that gives a 3 × 3 system infinitely many |

- **Concept** `c33-alternative`, **Problem 13**: a square system with no solution for some constants: what about the homogeneous one? Its other versions: exactly one solution for one choice of constants, and a homogeneous system with only all zeros.
- **Proof** `p33-converse` (`proofOrder`, 5 lines, the other half of the book's 3.31): equal ranks make the system compatible.
- **Proof** `p33-alternative` (`proofOrder`, 5 lines, **Problem 13**): Fredholm's alternative, through *D* ≠ 0 or *D* = 0.
- **Boss** `b33-study`, **Problem 5**: λ*x* + *y* + *z* = 1, *x* + λ*y* + *z* = λ, *x* + *y* + λ*z* = λ². The λ with no solution (−2), the λ with many (1), and the solution at λ = −3, which is (−2, −1, −4). A seed multiplies the right sides by a constant, and may put −1 for the 1s, which swaps the signs of the two special λ.
- **Boss** `b33-lines`, **Problem 6**: the determinant of three lines is 0 for two values of *k*. Which makes them meet in one point, and which only gives them the same direction? With *x* + *ky* = 1, *kx* + *y* = 1, *x* + *y* = −1: they meet for *k* = −3. For *k* = 1 the first two are one line, parallel to the third.

### §3.4 The general solution: +11

**New cards (3):**

1. **Finding one in particular.** The general solution holds every solution, so a condition becomes an equation for the free unknown. In (2, 1, 0) + *x*<sub>3</sub>·(−2, 1, 1), asking for *x*<sub>1</sub> + *x*<sub>2</sub> = 1 gives 3 − *x*<sub>3</sub> = 1, so *x*<sub>3</sub> = 2: the solution is (−2, 3, 2).
2. **Many ways to write it.** Any solution can come first, and the vector after it can be any multiple but 0: (0, 2, 1) + *t*(2, −1, −1) is the same line of solutions.
3. **Freeing another unknown.** *x*<sub>2</sub> = 1 + *x*<sub>3</sub> also says *x*<sub>3</sub> = *x*<sub>2</sub> − 1. Put it in, and *x*<sub>2</sub> is the free one. The number of free unknowns never changes.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `pick-solution`: The one you want | from a general solution: the solution with *x*<sub>1</sub> = *x*<sub>2</sub>, or with *x*<sub>1</sub> + *x*<sub>2</sub> given | from the system itself, with two free unknowns and two conditions | how many solutions have every unknown a positive whole number |
| `same-solutions`: Many ways to write it | one solution with an entry missing: its *t* and that entry | rewrite the general solution with *x*<sub>1</sub> free instead of *x*<sub>3</sub>: two constants and two coefficients | pick every expression that describes the same solutions |

- **Concept** `c34-forms`: two players write different general solutions: can both be right? Its other versions: an unknown with the same value in every solution can't be free, and another basis minor leaves as many free unknowns.
- **Proof** `p34-rest` (`proofOrder`, 5 lines, the book's 3.41): solving the equations of the basis minor solves all the others.
- **Proof** `p34-all` (`proofOrder`, 5 lines, the book's 3.42): the formula leaves no solution out. Put the solution's own free values in; Cramer's rule gives only one set of basic ones.
- **Boss** `b34-five`, **Problem 4**: four equations in five unknowns. How many equations can be dropped (1 or 2; 2 in the book's), and *x*<sub>1</sub> = *a* + *bx*<sub>3</sub> + *cx*<sub>4</sub> + *dx*<sub>5</sub> (−16, 1, 1, 5). The book's system is one of the versions; the others are built like it.
- **Boss** `b34-flow`: four one-way streets between junctions A, B, C and D, where as many cars come in as go out. One number is free, and none can be negative. Find the least and greatest value of *x*<sub>1</sub>. The player writes the equations from the words.

### §3.5 Geometric properties: +2

**New card (1): A copy of *K*<sub>*n*−*r*</sub>.** Each choice of the free unknowns gives exactly one solution, and sums and multiples carry over. So the solution space is isomorphic to *K*<sub>*n*−*r*</sub> (the book's 3.51).

**Corrected card:** "A fundamental system" uses the name only for the solutions with one free unknown at 1 and the others at 0. The book calls that the **normal** fundamental system, and *any* *n* − *r* independent solutions a fundamental system. The card will say both. The puzzles already accept any.

- **Proof** `p35-copy` (`proofOrder`, 5 lines, the book's 3.51): the solution space is isomorphic to *K*<sub>*n*−*r*</sub>.
- **Boss** `b35-normal`, **Problem 8**: the normal fundamental system of a homogeneous system in five unknowns of rank 2. Six numbers; for the book's own system (1, −2), (1, −2), (5, −6).

### §3.6 Methods for calculating the rank: +11

**New cards (4):**

1. **Reading the basis columns.** Row Moves change the columns but not the relations between them. So the columns that hold leading entries in echelon form are basis columns of the *original* matrix.
2. **Finding the basis minor.** Keep track of swaps. The rows that end up nonzero, traced back to where they started, and the columns of the leading entries hold a basis minor (the book's 3.62).
3. **Solving by elimination.** Moves on the rows of *B* keep the solutions. Clear below each leading entry, then solve from the bottom up. Use rows only: a column Move would mix the unknowns.
4. **The book's way: columns.** The book clears to the *right* of each corner, with the same operations on columns, and deletes columns of zeros. The rank is the number of corners.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `basis-columns`: Back to the original | a matrix and its echelon form: pick every column that holds a leading entry, then is a basis column | the Moves are listed, a swap among them: pick every choice of rows and columns that holds a basis minor | from the echelon form alone, write a column of the original through its basis columns: α and β |
| `eliminate`: Solve by elimination | a system already in echelon form, three unknowns: solve from the bottom up | a full 3 × 3 system | backwards: the cleared rows and the Moves are given. Find the original last row |

- **Concept** `c36-higher`: every minor of order 3 is 0: must the ones of order 4 be checked? Its other versions: why not simply check every minor (a 5 × 5 matrix has 100 of order 3 alone, the book's 3.61), and what a column Move does to a system's solutions.
- **Proof** `p36-border` (`proofOrder`, 6 lines, **Problem 11**): if every minor bordering *M* ≠ 0 is 0, the rank is *r*. Expand a bordering minor along its last row: the cofactors don't depend on that row, so each column is a combination of the *r* columns of *M*.
- **Proof** `p36-echelon` (`proofOrder`, 5 lines): in echelon form, the rank is the number of rows that aren't all zeros.
- **Boss** `b36-minor`, **Problem 10**: a matrix of rank 3, at least 4 × 5, built so that many of its minors of order 3 are 0. Give three rows and three columns that hold a basis minor; `test` takes any that do. The book's 5 × 6 matrix is one of the versions.
- **Boss** `b36-lambda`: a 4 × 4 matrix with λ in one place. Its rank is 3 except for one λ; find that λ and the rank there. With the rows (3, 1, 1, 4), (λ, 4, 10, 1), (1, 7, 17, 3), (2, 2, 4, 3): λ = 0 and rank 2.

### Where the book's Problems go

| Problem | Where |
|---|---|
| 1, 12 | §3.1: `p31-rank-one`, `b31-minors` |
| 3 | §3.2: `cofactor-solution`, `p32-cofactors` |
| 5, 6, 13, 14, 15 | §3.3: `b33-study`, `b33-lines`, `c33-alternative` and `p33-alternative`, the card "One equation too many", `one-too-many` |
| 4 | §3.4: `b34-five` |
| 8 | §3.5: `b35-normal` |
| 10, 11 | §3.6: `b36-minor`, `p36-border` |
| 2, 7, 9 | left out: 2 is too long a proof, 7 is 6 with more lines, and 9 joins the answers of 4 and 8 |

### Building it

- **Tables stay on the cards.** `cases` and `rule` have no style in a question, so a question lists its facts in a `sys` block; a test checks it.
- **Two steps,** each with its tests, `make check`, a browser check of every new kind, and a commit on the user's yes: §3.1–§3.3 (33 stars), then §3.4–§3.6 (24).
- **`R3.1`, `R3.2` and `R3.C`** cover Lessons, not kinds, so they pick the new puzzles up by themselves.
- **No new kind of board.** Every puzzle uses the keypad, choices or proof lines the page already draws.
- **Update with it:** the star totals in `test/game.test.js` and above `LADDER`, the `?v=` of changed scripts, and the Chapter 3 lines of `book-check.md`, whose Boss list this plan uses up.
