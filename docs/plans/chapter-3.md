# Chapter 3, Systems of linear equations: the plan

Approved by the user on 2026-12-10. Unit 1 is planned in full below and is built. Unit 2 is outlined, and is planned in full before it is built. Until then §3.4–§3.6 sit on the Path as Lessons not built yet, and Chapter 3 has no Chapter review.

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 3.1 | More on the Rank of a Matrix | 58–60 | title: two sources; page: one |
| 3.2 | Nontrivial Compatibility of a Homogeneous Linear System | 60–61 | title: two sources; page: one |
| 3.3 | The Compatibility Condition for a General Linear System | 61–63 | title: two sources; page: one |
| 3.4 | The General Solution of a Linear System | 63–65 | title: two sources; page: one |
| 3.5 | Geometric Properties of the Solution Space | 65–67 | title: two sources; page: one |
| 3.6 | Methods for Calculating the Rank of a Matrix | 67–71 | title: two sources; page: one |
| | Problems | 71–74 | page: one source |

Chapter 3 runs over pages 58–74, since Chapter 4's §4.1 starts on p. 75.

- **Titles:** the same in the [UTB library catalogue](https://vufind.katalog.k.utb.cz/Record/kn-ocn644278940/TOC) and on [theportal.wiki](https://theportal.wiki/wiki/Linear_Algebra_(Book)). The catalogue spells §3.3 "Compatability"; the game uses "Compatibility".
- **Start pages:** only theportal.wiki gives them. It labels §3.5 and §3.6 both "3.4", so their numbers come from the catalogue.
- **Unconfirmed: all page numbers.** Correct them here and in `js/content.js` once checked against the book.
- **Bosses:** the end-of-chapter problems weren't found online. Each Boss is a classic problem for its section, and none is labelled "Problem n".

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

## Unit 2: All the solutions (outline)

- **§3.4 The General Solution of a Linear System:** basic and free unknowns; solve for the basic ones through the basis minor; one solution plus all solutions of the homogeneous system.
- **§3.5 Geometric Properties of the Solution Space:** the solutions of a homogeneous system form a subspace of dimension *n* − *r*; a fundamental system of solutions; the solutions of a compatible system form a linear manifold (an affine subspace) of the same dimension.
- **§3.6 Methods for Calculating the Rank of a Matrix:** elementary row and column operations keep the rank; bordering minors.

Then the Chapter review `R3.C` over §3.1–§3.6, opened by `R3.2`.
