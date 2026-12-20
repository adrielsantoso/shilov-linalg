# Chapter 1, Determinants: the plan

Chapter 1 was built before the plans existed. This plan was written afterwards, on 2026-12-14, from `js/content.js`, so that every chapter has one in the same layout. It records what the game has; it proposes no changes.

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 1.1 | Number Fields | 1–3 | the book |
| 1.2 | Problems of the Theory of Systems of Linear Equations | 3–5 | the book |
| 1.3 | Determinants of Order n | 5–8 | the book |
| 1.4 | Properties of Determinants | 8–11 | the book |
| 1.5 | Cofactors and Minors | 12–15 | the book |
| 1.6 | Practical Evaluation of Determinants | 16–18 | the book |
| 1.7 | Cramer's Rule | 18–20 | the book |
| 1.8 | Minors of Arbitrary Order. Laplace's Theorem | 20–23 | the book |
| 1.9 | Linear Dependence between Columns | 23–28 | the book |
| | Problems | 28–30 | the book |

Chapter 1 runs over pages 1–30, since Chapter 2's §2.1 starts on p. 31.

- **Titles and pages:** checked against the book's contents and the first page of each section, on 2026-12-14. How the game's content compares with the book's text is in `book-check.md`.
- **Game titles are shorter** for two Lessons: §1.2 is "Systems of linear equations" and §1.6 is "Practical evaluation".
- **Unconfirmed: all page numbers.** Correct them here and in `js/content.js` once checked against the book.
- **Bosses:** most are the book's own end-of-chapter Problems, and their ids say which (`b13-p1a` is Problem 1(a)). The rest (`b11-recip`, `b12-fixed`, `b12-which`, `b15-vander`, `b16-example`, `b18-block`) are classic problems or the section's own examples.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Setting up | §1.1, §1.2 | `R6` |
| 2 | Building a determinant | §1.3, §1.4, §1.5 | `R7` |
| 3 | Solving systems | §1.6, §1.7, §1.8 | `R8` |
| 4 | Reading the rank | §1.9 | `R9` |
| | Chapter review | §1.1–§1.9 | `R4` |

- **Review ids:** Chapter 1's predate the `R<chapter>.<unit>` pattern of later chapters, and they stay as they are because saved progress uses them. The ids `R1`, `R2`, `R3` and `R5` are retired and never reused.
- **§1.9 stands alone,** as §2.7 does: it is the bridge to linear dependence in Chapter 2.

## How Chapter 1 differs from the later plans

Chapter 1 was the first chapter built, and the rules in `docs/plans/chapter-2.md` were learned from it. Where it differs from them, the difference is kept, since changing a kind's levels would change what players' stars count:

- **Some kinds have 2 or 4 levels**, not 3: `q2-mul` and `cramer-when` have 2; `inv-count`, `is-term`, `term-sign`, `term-build`, `row-reduce`, `clear-expand` and `laplace-rows` have 4.
- **Some Lessons have 5 or 6 cards**, not 4.
- **Some sections have more than 2 Generated kinds** (§1.3 has 8), and more than one Boss.
- **Moves:** from §1.4 on, some boards let the player make Moves (add a multiple of one row to another, or swap two rows), and the determinant is tracked as they go.

---

## Unit 1: Setting up

### §1.1 Number fields (pp. 1–3)

**Cards (5):** what a field is; the nine axioms, each for + and × side by side; testing a set by finding an axiom it breaks; complex numbers, multiplied out with *i*² = −1; why it matters: *K* stands for any field from now on.

| Kind | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| `cx-mul`: Complex products | two factors, positive parts | two factors, any signs | three factors |
| `q2-mul`: Products in *a* + *b*√2 | positive parts | any signs | — |
| `field-or-not`: Field or not | rationals, integers, even numbers (pick every one) | *a* + *b*√2, *a* + *b*√3, multiples of 3 | *a* + *b*√2 + *c*√3 + *d*√6 and other larger sets |
| `conj-div`: Divide with the conjugate | (*a* + *b*√2) ÷ (*c* + *d*√2), small | the same, larger | (*a* + *bi*) ÷ (*c* + *di*) |

**Concept (6):** `c11-int` (the integers), `c11-even` (the even integers), `c11-sqrt2` (*a* + *b*√2), `c11-two` (a two-element system that breaks a rule), `c11-rationals` (every field holds a copy of the rationals), `c11-roots` (where *z*² + 1 = 0 has a root).

**Proof (3):** `p11-zero` (`proofOrder`): α·0 = 0. `p11-nodiv` (`proofLine`): αβ = 0 means α = 0 or β = 0. `p11-unique` (`proofNext`): a field has only one zero.

**Boss (1):** `b11-recip`: the reciprocal of 7 + 5√2 in *a* + *b*√2.

### §1.2 Systems of linear equations (pp. 3–5)

**Cards (3):** a system, and how *a<sub>ij</sub>* is read; the three outcomes (incompatible, determinate, indeterminate); solving one, and checking the answer.

| Kind | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| `sys-classify`: Classify a system | two equations, two unknowns | the same, with proportional rows | three equations, two unknowns |
| `sys-solve`: Solve a system | 2 × 2, one equation already solved | 2 × 2 | 3 × 3 |
| `sys-second`: Find a second solution | 2 × 2 with zeros on the right | 2 × 2 with one solution given | two equations, three unknowns |

**Concept (3):** `c12-homog` (zeros on the right can't be incompatible), `c12-many` (two solutions means infinitely many), `c12-tall` (more equations than unknowns, yet determinate).

**Proof (1):** `p12-many` (`proofOrder`): a system with two solutions has infinitely many.

**Boss (2):** `b12-fixed`: an indeterminate 3 × 3: the solution with *x*<sub>3</sub> = 1. `b12-which`: pick every incompatible system.

---

## Unit 2: Building a determinant

### §1.3 Determinants of order n (pp. 5–8)

**Cards (6):** order; a term, one element from each row and column; inversions; the sign of a term; the determinant as the sum of its *n*! signed terms; counting inversions with lines.

| Kind | Level 1 | Level 2 | Level 3 | Level 4 |
|---|---|---|---|---|
| `inv-count`: Count inversions | 4 or 5 numbers | 6 numbers | 6 numbers, more inversions | 8 numbers |
| `inv-sort`: Sort with fewest swaps | 4 or 5 numbers, swapping neighbours | 6 numbers | 6 numbers, more inversions | — |
| `is-term`: Is it a term? | order 3 | order 4 | order 5 | order 6 |
| `term-sign`: Sign of a term | order 3 or 4, with a board | order 4 or 5, with a board | order 5 | order 6 |
| `term-build`: Build a term | circle a term through one given element, with a given sign | the same, larger | through two given elements | the same, order 5 |
| `det2`: 2 × 2 determinant | entries 0 to 6 | −9 to 9 | −20 to 20 | — |
| `det3`: 3 × 3 determinant | entries 0 to 3, three zeros | −3 to 3 | −5 to 5 | — |
| `lone-term`: The one nonzero term | order 3 | order 4 | order 5 | — |

**Concept (4):** `c13-count` (*n*! terms), `c13-adj` (swapping neighbours changes *N* by one), `c13-diag` (the diagonal term is +), `c13-zero` (a row of zeros).

**Proof (3):** `p13-slope` (`proofOrder`): the inversion rule and the line rule agree. `p13-anti` (`proofLine`): the anti-diagonal's sign is (−1)<sup>*n*(*n*−1)/2</sup>. `p13-adj` (`proofNext`): swapping neighbours changes *N* by exactly 1.

**Boss (5):** `b13-p1a`, `b13-p1b` (Problem 1): the sign of a term of order 6. `b13-p2` (Problem 2): pick every minus term of order 4 through *a*<sub>23</sub>. `b13-p3` (Problem 3): the reverse diagonal's sign. `b13-p4` (Problem 4, `proofOrder`): exactly half the terms are plus.

### §1.4 Properties of determinants (pp. 8–11)

**Cards (5):** the transpose keeps the value; a swap flips the sign; factors come out, and a row of zeros gives 0; splitting a column; adding a multiple changes nothing.

| Kind | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| `det-track`: Follow the determinant | one step, shown before and after | two steps: swaps, factors, adding a multiple | three steps, with a transpose, a column swap or scaling every element |
| `zero-spot`: Spot the zero determinants | equal rows or columns, or a zero column (pick every one) | proportional rows or columns | one row a combination of two others, with a near miss |
| `split-col`: Split a column | 2 × 2, one column a sum | 3 × 3 | 2 × 2, both columns sums: four determinants |
| `zero-row`: Make a row of zeros | 3 × 3, one Move | 3 × 3, two Moves | 4 × 4, two Moves |

**Concept (4):** `c14-transpose`, `c14-whole` (doubling every element of order *n* multiplies by 2<sup>*n*</sup>), `c14-which` (the harmless Move), `c14-sum` (det(*A* + *B*) is not det *A* + det *B*).

**Proof (3):** `p14-swap` (`proofOrder`): any swap flips the sign. `p14-equal` (`proofNext`): two equal columns give 0. `p14-add` (`proofLine`): adding a multiple changes nothing.

**Boss (3):** `b14-p5` (Problem 5): split both columns of ‖*am* + *bp*, *an* + *bq*; *cm* + *dp*, *cn* + *dq*‖. `b14-p6` (Problem 6, `proofOrder`): a determinant whose rows read as numbers divisible by 17. `b14-p7a` (Problem 7): big numbers, by Moves.

### §1.5 Cofactors and minors (pp. 12–15)

**Cards (5):** a minor; a cofactor and its checkerboard sign; expanding along a line; mismatched cofactors give 0; triangular determinants.

| Kind | Level 1 | Level 2 | Level 3 | Level 4 |
|---|---|---|---|---|
| `cof-sign`: Sign of a cofactor | order 4 or 5 | order 5 or 6 | order 6 | — |
| `cofactor`: Minors and cofactors | a minor of a 3 × 3 | a cofactor of a 3 × 3 | a cofactor of a 4 × 4 | — |
| `expand`: Expand along a line | 3 × 3, a line with two zeros | 3 × 3, a line with one zero | 4 × 4 | — |
| `triangular`: Triangular determinants | order 4, zeros above | order 5, zeros below | order 4 with two rows swapped | — |
| `row-reduce`: Reduce, then multiply | 3 × 3 by Moves | 3 × 3 that needs a swap | 4 × 4 | 5 × 5 |
| `det-param`: Find x | *x* in one entry | *x* down a column | two values of *x* | — |

**Concept (3):** `c15-alien` (mismatched cofactors), `c15-six` (six ways to expand order 3), `c15-own` (a cofactor ignores its own row).

**Proof (3):** `p15-sign` (`proofOrder`): *A<sub>ij</sub>* = (−1)<sup>*i*+*j*</sup>*M<sub>ij</sub>*. `p15-alien` (`proofNext`): the mismatched sum is 0. `p15-tri` (`proofLine`): the triangular determinant.

**Boss (3):** `b15-vander`: a Vandermonde determinant of order 4. `b15-p7b` (Problem 7): big numbers again. `b15-p8` (Problem 8): the polynomial *P*(*x*) given as a determinant.

---

## Unit 3: Solving systems

### §1.6 Practical evaluation (pp. 16–18)

**Cards (4):** clear a column, then expand; pick a ±1 to clear with; equal row sums; a big one of order 5.

| Kind | Level 1 | Level 2 | Level 3 | Level 4 |
|---|---|---|---|---|
| `multiplier`: The multiplier | the *k* that clears an entry, rows of a 3 × 3 | the same, larger entries | columns of a 4 × 4 | — |
| `clear-expand`: Clear a column, then expand | order 3 | order 4 | order 4, larger entries | order 5 |
| `diag-const`: x on the diagonal | order 3 | order 5 | the two *x* that give 0 | — |

**Concept (2):** `c16-pivot` (the best pivot is ±1), `c16-work` (clearing leaves one determinant of order *n* − 1).

**Proof (2):** `p16-method` (`proofOrder`): clearing turns order *n* into order *n* − 1. `p16-slip` (`proofLine`): a slip in the working for order 5.

**Boss (2):** `b16-example`: the section's own order-five example. `b16-p9` (Problem 9): order 4 with *x* on the diagonal and *a* everywhere else.

### §1.7 Cramer's rule (pp. 18–20)

**Cards (4):** *D* and its replacements *D<sub>j</sub>*; the rule *x<sub>j</sub>* = *D<sub>j</sub>*/*D*; why it works; when *D* = 0.

| Kind | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| `cramer-d`: D and its replacements | 2 × 2 | 3 × 3 | 3 × 3, larger |
| `cramer-x`: Solve by Cramer's rule | 2 × 2 | 3 × 3 | 3 × 3, larger |
| `cramer-param`: When Cramer's rule fails | the *a* that makes a 2 × 2 *D* zero | 3 × 3 | two values of *a* |
| `cramer-when`: Does Cramer's rule apply? | 2 × 2 | 3 × 3 | — |

**Concept (3):** `c17-homog` (zeros on the right and *D* ≠ 0), `c17-scale` (tripled right-hand sides), `c17-vector` (vectors on the right).

**Proof (2):** `p17-unique` (`proofOrder`): a solution must have *c*<sub>1</sub> = *D*<sub>1</sub>/*D*. `p17-exists` (`proofNext`): *D<sub>j</sub>*/*D* really solves the system.

**Boss (1):** `b17-p11` (Problem 11): a 5 × 5 system.

### §1.8 Minors of arbitrary order. Laplace's theorem (pp. 20–23)

**Cards (8):** one determinant of order 4 is worked through before the rule is stated. Two rows at a time; a minor and its complementary minor; the sign; every pair of columns; Laplace's theorem; how many products; letting zeros do the work; a block of zeros.

| Kind | Level 1 | Level 2 | Level 3 | Level 4 |
|---|---|---|---|---|
| `lap-sign`: Sign of a minor's cofactor | order 4, a minor of order 2 | order 6, order 2 | order 5, order 3 | — |
| `comp-minor`: Complementary minors | the minor | its complementary minor | its cofactor | — |
| `quasi-tri`: Quasi-triangular determinants | order 4, blocks of 2 | order 5, blocks of 3 and 2 | order 5, zeros in the other corner | — |
| `laplace-rows`: Expand along two rows | order 4, rows 1 and 2, two columns left | order 4, three columns left | order 4, rows not side by side | order 5 |

**Concept (3):** `c18-k1` (with *k* = 1 it is the row expansion), `c18-count` (how many products “minor × cofactor” Laplace’s theorem sums), `c18-alien` (Problem 12: mismatched cofactors again).

**Proof (2):** `p18-laplace` (`proofOrder`): Laplace's theorem. `p18-quasi` (`proofLine`): the quasi-triangular determinant.

**Boss (1):** `b18-block`: a determinant of order 6 that needs only two small ones.

---

## Unit 4: Reading the rank

### §1.9 Linear dependence between columns (pp. 23–28)

**Cards (4):** a linear combination of columns; dependent columns; the theorem: *D* = 0 exactly when the columns are dependent; rank and a basis minor.

| Kind | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| `lin-combo`: Find the coefficients | two columns of 3 | two columns of 3, more signs | three columns of 3 |
| `rank-of`: Find the rank | 3 × 3, rank 1 or 2 | 3 × 3, rank 1 to 3 | 4 × 4, rank 1 to 4 |
| `rank-param`: Find k for the rank | the *k* for rank 2, 3 × 3 | the same, larger entries | the *k* for rank 3, 4 × 4 |
| `dep-or-not`: Dependent or not | 3 × 3, one column a multiple of another | 3 × 3, one a combination of two | 4 × 4 |

**Concept (3):** `c19-zero` (a zero column makes them dependent), `c19-rows` (*D* = 0 makes the rows dependent too), `c19-rank` (what rank 2 means for a 4 × 4).

**Proof (3):** `p19-combo` (`proofOrder`): a column that is a combination gives *D* = 0. `p19-converse` (`proofNext`): and the other way. `p19-every` (`proofLine`): which column is a combination.

**Boss (2):** `b19-p13` (Problem 13): which matrix has four independent columns. `b19-p14` (Problem 14, `proofOrder`): dependent rows give dependent columns.

### Chapter review

`R4` follows `R9` and mixes §1.1–§1.9.
