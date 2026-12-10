# Chapter 4, Linear functions of a vector argument: the plan

Unit 1 is planned in full below and built. Units 2 and 3 are outlined; their Lessons show as "Not built yet".

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 4.1 | Linear Forms | 75–77 | title: two sources; page: one |
| 4.2 | Linear Operators | 77–82 | title: two sources; page: one |
| 4.3 | Sums and Products of Linear Operators | 82–84 | title: two sources; page: one |
| 4.4 | Corresponding Operations on Matrices | 84–88 | title: two sources; page: one |
| 4.5 | Further Properties of Matrix Multiplication | 88–93 | title: two sources; page: one |
| 4.6 | The Range and Null Space of a Linear Operator | 93–98 | title: two sources; page: one |
| 4.7 | Linear Operators Mapping a Space K<sub>n</sub> into Itself | 98–106 | title: two sources; page: one |
| 4.8 | Invariant Subspaces | 106–108 | title: two sources; page: one |
| 4.9 | Eigenvectors and Eigenvalues | 108–113 | title: two sources; page: one |
| | Problems | 113–117 | page: one source |

Chapter 4 runs over pages 75–117, since Chapter 5's §5.1 starts on p. 118.

- **Titles:** the same in the [UTB library catalogue](https://vufind.katalog.k.utb.cz/Record/kn-ocn644278940/TOC) and on [theportal.wiki](https://theportal.wiki/wiki/Linear_Algebra_(Book)).
- **Start pages:** only theportal.wiki gives them.
- **Unconfirmed: all page numbers.** Correct them here and in `js/content.js` once checked against the book.
- **Bosses:** the end-of-chapter problems weren't found online. Each Boss is a classic problem for its section, and none is labelled "Problem n".

## What earlier chapters already cover

§2.7 has morphisms written as rows (`map-image`, `morphism-or-not`, `kernel-dim`), with the kernel, the image and isomorphisms. §2.4's `split` splits a vector over a direct sum. Chapter 4 doesn't ask those again: its puzzles ask about the matrix of an operator, forms on polynomials, projections as operators, and sums and products of operators.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Forms and operators | §4.1, §4.2, §4.3 | `R4.1` |
| 2 | Operators as matrices | §4.4, §4.5, §4.6 | `R4.2` (planned) |
| 3 | Operators on one space | §4.7, §4.8, §4.9 | `R4.3` (planned) |
| | Chapter review | §4.1–§4.9 | `R4.C` (once Unit 3 is built) |

The rules learned in Chapters 1–3 (short cards, terms first, fair whole-number answers, a deeper top level, tests against `test/oracle.js`, a browser check of every kind) all apply; see `docs/plans/chapter-2.md`. *P*<sub>2</sub> below is the polynomials of degree at most 2, with the basis 1, *x*, *x*².

---

## Unit 1: Forms and operators

### §4.1 Linear Forms (pp. 75–77)

**Cards (4)**

1. **Linear forms.** A number for each vector, keeping sums and multiples. Example: *L*(*p*) = *p*(2).
2. **In a basis.** *L*(**x**) = *a*<sub>1</sub>ξ<sub>1</sub> + ⋯ + *a<sub>n</sub>*ξ<sub>*n*</sub>, with *a<sub>k</sub>* = *L*(**e**<sub>*k*</sub>).
3. **Forms on polynomials.** *p*(2) in the basis 1, *x*, *x*²: coefficients 1, 2, 4.
4. **Where a form is zero.** A form that isn't 0 is zero on a hyperplane through 0, of dimension *n* − 1.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `form-coeffs`: A form in a basis | *p*(*r*) or *p*′(*r*) on *P*<sub>2</sub>: its three coefficients | α*p*(*r*) + β*p*′(*s*): its coefficients | a form on *K*<sub>3</sub> known on a basis **f**<sub>1</sub>, **f**<sub>2</sub>, **f**<sub>3</sub>: solve for its coefficients |
| `form-null`: Where a form is zero | which vectors a form sends to 0 (pick every one) | the *k* that puts a vector in the null set | a vector, not 0, that two forms both send to 0 (any multiple is accepted) |

**Concept (3):** `c41-basis` (a form from its values on a basis), `c41-null` (the null set is a hyperplane of dimension *n* − 1), `c41-space` (sums and multiples of forms are forms).

**Proof (1):** `p41-formula` (`proofOrder`, 5 lines): **x** = Σξ<sub>*k*</sub>**e**<sub>*k*</sub>; *L* keeps sums; *L* keeps multiples; write *a<sub>k</sub>* = *L*(**e**<sub>*k*</sub>); so *L* is fixed by *n* numbers.

**Boss (1):** `b41-values`: find *a*, *b*, *c* with *a·p*(−1) + *b·p*(0) + *c·p*(1) equal to a given form for every *p* in *P*<sub>2</sub>.

### §4.2 Linear Operators (pp. 77–82)

**Cards (4)**

1. **Linear operators.** The morphisms of Chapter 2: a vector for each vector, keeping sums and multiples.
2. **Its matrix.** Column *k* holds the components of *A***e**<sub>*k*</sub>. Example: *D* = *d*/*dx* on *P*<sub>2</sub>.
3. **Using the matrix.** η<sub>*i*</sub> = *a*<sub>*i*1</sub>ξ<sub>1</sub> + ⋯ + *a<sub>in</sub>*ξ<sub>*n*</sub>: row *i* times the components.
4. **Projections.** *K* = *L*<sub>1</sub> ⊕ *L*<sub>2</sub>: keep the part in *L*<sub>1</sub>, drop the part in *L*<sub>2</sub>.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `op-matrix`: The matrix of an operator | one column of the matrix of *p* ↦ *p*′, *p*(*x* + *a*), *xp*′, … on *P*<sub>2</sub> | the matrix on *K*<sub>2</sub> from the images of a basis **f**<sub>1</sub>, **f**<sub>2</sub> | one column on *K*<sub>3</sub> from the images of a basis |
| `op-apply`: Using the matrix | the matrix on *P*<sub>2</sub> given: find *A*(*p*) | the matrix of a projection of *K*<sub>2</sub> | backwards: the entry *k* that sends a given **x** to a given **y** |

**Concept (3):** `c42-columns` (column *k* is *A***e**<sub>*k*</sub>; size *m* × *n*; the identity), `c42-proj` (where a projection sends *L*<sub>1</sub> and *L*<sub>2</sub>), `c42-zero` (the zero operator; a matrix needs a basis).

**Proof (1):** `p42-components` (`proofLine`, 5 lines): why η<sub>*i*</sub> = *a*<sub>*i*1</sub>ξ<sub>1</sub> + ⋯ + *a<sub>in</sub>*ξ<sub>*n*</sub>. The wrong line puts the components of *A***e**<sub>*k*</sub> in row *k*.

**Boss (1):** `b42-proj`: a projection of *K*<sub>3</sub> onto a plane along a line (or a line along a plane): the first two columns of its matrix.

### §4.3 Sums and Products of Linear Operators (pp. 82–84)

**Cards (4)**

1. **Sums and multiples.** (*A* + *B*)**x** = *A***x** + *B***x**, (α*A*)**x** = α(*A***x**).
2. **Products.** (*AB*)**x** = *A*(*B***x**): *B* first. A swap and a projection on *K*<sub>2</sub>, both ways round.
3. **Order matters.** *DX* − *XD* = *E* on polynomials.
4. **Rules that hold.** Distributive both sides, associative, *AE* = *EA* = *A*.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `op-combo`: Sums and multiples | (α*A* + β*B*)**x** on *K*<sub>2</sub> | the formula of α*A* + β*B* | (*D*² + *aD* + *bE*)*p* for a cubic *p* |
| `op-compose`: One after the other | (*AB*)**x** | (*AB*)**x** and (*BA*)**x**, which differ | backwards: the *k* that makes *AB* = *BA* |

**Concept (3):** `c43-order` (*AB* and *BA*), `c43-proj` (*P*² = *P*, *E* − *P*), `c43-zero` (*AB* = 0 with neither 0).

**Proof (1):** `p43-linear` (`proofNext`): the product of linear operators is linear.

**Boss (1):** `b43-undo`: find *p* in *P*<sub>2</sub> with (*D*² + *aD* + *bE*)*p* = *q*.

---

## Unit 2: Operators as matrices (outline)

§4.4 the matrix of a sum, a multiple and a product (matrix multiplication, row times column); §4.5 its rules (associative, not commutative, the transpose of a product, the determinant of a product); §4.6 the range and the null space of an operator, rank + nullity = *n*, the inverse operator.

## Unit 3: Operators on one space (outline)

§4.7 operators of *K<sub>n</sub>* into itself: invertible exactly when det ≠ 0, the inverse matrix; §4.8 invariant subspaces; §4.9 eigenvectors and eigenvalues, the characteristic polynomial.
