# Chapter 4, Linear functions of a vector argument: the plan

All three units are planned in full below and built, with the Chapter review. *Filling out Chapter 4* brings it to Chapter 1's size, and is built too.

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 4.1 | Linear Forms | 75–77 | the book |
| 4.2 | Linear Operators | 77–82 | the book |
| 4.3 | Sums and Products of Linear Operators | 82–84 | the book |
| 4.4 | Corresponding Operations on Matrices | 84–88 | the book |
| 4.5 | Further Properties of Matrix Multiplication | 88–93 | the book |
| 4.6 | The Range and Null Space of a Linear Operator | 93–98 | the book |
| 4.7 | Linear Operators Mapping a Space K<sub>n</sub> into Itself | 98–106 | the book |
| 4.8 | Invariant Subspaces | 106–108 | the book |
| 4.9 | Eigenvectors and Eigenvalues | 108–113 | the book |
| | Problems | 113–117 | the book |

Chapter 4 runs over pages 75–117, since Chapter 5's §5.1 starts on p. 118.

- **Titles and pages:** checked against the book's contents and the first page of each section, on 2026-12-14. How the game's content compares with the book's text is in `book-check.md`.
- **Bosses:** the ones built first were written before the book was read, so none is one of the book's Problems. *Filling out Chapter 4* adds Bosses that are. Each Boss is a classic problem for its section, and none is labelled "Problem n".

## What earlier chapters already cover

§2.7 has morphisms written as rows (`map-image`, `morphism-or-not`, `kernel-dim`), with the kernel, the image and isomorphisms. §2.4's `split` splits a vector over a direct sum. Chapter 4 doesn't ask those again: its puzzles ask about the matrix of an operator, forms on polynomials, projections as operators, and sums and products of operators.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Forms and operators | §4.1, §4.2, §4.3 | `R4.1` |
| 2 | Operators as matrices | §4.4, §4.5, §4.6 | `R4.2` |
| 3 | Operators on one space | §4.7, §4.8, §4.9 | `R4.3` |
| | Chapter review | §4.1–§4.9 | `R4.C` |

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

## Unit 2: Operators as matrices

From here on a matrix is drawn between double bars ‖ ‖, as Shilov does, so it can't be mistaken for a determinant between single bars. Chapter 4 draws every matrix that way, Unit 1 included.

### §4.4 Corresponding Operations on Matrices (pp. 84–88)

**Cards (4):** sums and multiples entry by entry; the product, row times column; sizes (*m* × *n*)(*n* × *p*) = *m* × *p*; the identity matrix *E*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `mat-product`: Row times column | one entry of a 3 × 3 product | a 2 × 3 times a 3 × 2 | backwards: the entry *k* of *A* that gives an entry of *AB* |
| `op-to-matrix`: The matrix of a product | the formula of *AB* on *K*<sub>2</sub> | a column of the matrix of *AB* for two operators on *P*<sub>2</sub> | a column of the matrix of *T<sup>k</sup>*, *T* a shift |

**Concept (3):** `c44-size`, `c44-order` (the matrix of *AB* is (matrix of *A*)(matrix of *B*)), `c44-identity`. **Proof:** `p44-entry` (`proofOrder`): why *c<sub>ij</sub>* is row *i* times column *j*. **Boss:** `b44-chain`: a product *ABC* of three matrices.

### §4.5 Further Properties of Matrix Multiplication (pp. 88–93)

**Cards (4):** associative; not commutative; (*AB*)ᵀ = *B*ᵀ*A*ᵀ; det *AB* = det *A* · det *B*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `det-product`: Determinant of a product | det *AB* for 2 × 2 | det *A*²*B* for 3 × 3 | backwards: the entry *k* that gives det *AB* |
| `commute`: Order and powers | *AB* − *BA* | *A*³ | which matrices commute with *A* (pick every one) |

**Concept (3):** `c45-assoc`, `c45-transpose`, `c45-det`. **Proof:** `p45-transpose` (`proofLine`). **Boss:** `b45-power`: a high power of ‖*a* *b*; 0 *a*‖, through *aE* + *N* with *N*² = 0.

### §4.6 The Range and Null Space of a Linear Operator (pp. 93–98)

**Cards (4):** the range, spanned by the columns; the null space; dim *T* + dim *N* = *n*; the rank of a product.

§2.7's `kernel-dim` already asks for the two dimensions, so these puzzles ask about vectors in the range and the rank of products.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `range-in`: In the range? | which vectors are in the range (pick every one) | the *k* that puts a vector in the range | an **x** with *A***x** = **y** (any one is accepted) |
| `rank-product`: Rank of a product | rank of a 3 × 2 times a 2 × 3 | the smallest and largest rank *AB* can have | rank *AB* for two 3 × 3 matrices of rank 2 |

**Concept (3):** `c46-range`, `c46-null`, `c46-product`. **Proof:** `p46-rank` (`proofNext`): rank *AB* ≤ rank *A*. **Boss:** `b46-powers`: the ranks of *A*, *A*², *A*³ for a 4 × 4 matrix.

## Unit 3: Operators on one space

### §4.7 Linear Operators Mapping a Space K<sub>n</sub> into Itself (pp. 98–106)

**Cards (6):** operators on one space (similarity λ*E*, diagonal, projection: book 4.72); powers, *A*<sup>*m*+*n*</sup> = *A*<sup>*m*</sup>*A*<sup>*n*</sup> (4.73); the matrices of order n form a space of dimension n², basis *E*<sub>ij</sub> (4.74); the inverse exists exactly when det *A* ≠ 0; the inverse matrix by cofactors, and the 2 × 2 rule; (*AB*)<sup>−1</sup> = *B*<sup>−1</sup>*A*<sup>−1</sup>.

Until 2026-12-14 this Lesson also taught a new basis, *C*<sup>−1</sup>*AC*. The book does that in §5.5, as *P*<sup>−1</sup>*AP*, so `basis-change` and `c47-similar` now wait under `sec: '5.5'`, renamed to *P*. Stars already earned on them still count.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `inverse`: The inverse matrix | the inverse of a 2 × 2 of determinant ±1 | one entry of the inverse of a 3 × 3, by a cofactor | the *k* that leaves *A* with no inverse |
| `powers`: Powers of a matrix | *A*² of a 2 × 2 | the corner of ‖λ a; 0 λ‖<sup>n</sup>, n·a·λ<sup>n−1</sup> (Problem 11) | the corner of a power of ‖1 a b; 0 1 c; 0 0 1‖ |

**Concept (3):** `c47-invertible`, `c47-product`, `c47-dim` (operators on *K*<sub>3</sub> form a space of dimension 9). **Proof:** `p47-inverse` (`proofOrder`): (*AB*)<sup>−1</sup> = *B*<sup>−1</sup>*A*<sup>−1</sup>. **Boss:** `b47-inverse`: the whole inverse of a 3 × 3 of determinant ±1.

### §4.8 Invariant Subspaces (pp. 106–108)

**Cards (4):** invariant subspaces, with {0}, the whole space, the null space and the range; a line is invariant exactly when *A***v** = λ**v**; in a basis that starts inside an invariant subspace, zeros sit below it; *D* on *P*<sub>2</sub>.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `invariant-line`: Lines that stay | which lines are invariant (pick every one) | the *k* that makes a second line of a triangular matrix invariant | the *k* that keeps the plane *x*<sub>1</sub> + *x*<sub>2</sub> + *x*<sub>3</sub> = 0, through equal column sums |
| `invariant-basis`: A basis that starts inside | which subspaces of *P*<sub>2</sub> an operator keeps (pick every one) | the triangular matrix in a basis that starts on an invariant line | *A***f**<sub>1</sub> = *u*<sub>1</sub>**f**<sub>1</sub> + *u*<sub>2</sub>**f**<sub>2</sub> inside an invariant plane |

**Concept (3):** `c48-def`, `c48-line`, `c48-block`. **Proof:** `p48-commute` (`proofLine`): if *AB* = *BA*, *A* keeps the null space of *B*. **Boss:** `b48-flag`: the triangular matrix of a 3 × 3 in a basis whose line and plane are invariant.

### §4.9 Eigenvectors and Eigenvalues (pp. 108–113)

**Cards (4):** eigenvectors and eigenvalues; the characteristic equation det(*A* − λ*E*) = 0; eigenvectors from (*A* − λ*E*)**x** = **0**; eigenvectors of different eigenvalues are independent, and in a basis of them the matrix is diagonal.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `eigenvalues`: Eigenvalues | the two eigenvalues of a 2 × 2 (either order) | the coefficients of det(*A* − λ*E*) for a 3 × 3 | backwards: the entry *k* that makes a given number an eigenvalue |
| `eigenvector`: Eigenvectors | which vectors are eigenvectors (pick every one) | an eigenvector for a given eigenvalue (any multiple is accepted) | *A<sup>n</sup>***x**, by splitting **x** along two eigenvectors |

**Concept (3):** `c49-char`, `c49-indep`, `c49-count` (its versions no longer use *C*<sup>−1</sup>*AC* or the trace). **Proof:** `p49-indep` (`proofNext`): eigenvectors with different eigenvalues are independent. **Boss:** `b49-eigen3`: the three eigenvalues of a 3 × 3, from its cubic.

### Chapter review

`R4.C` follows `R4.3` and mixes §4.1–§4.9.

---

## Filling out Chapter 4

Planned on 2026-12-15. §4.1–§4.6 were built on 2026-12-17 (66 stars) and §4.7–§4.9 on 2026-12-18 (33). Chapter 4 holds 198 stars and the game 750. It brings every Lesson to Chapter 1's size, as `chapter-3.md` did for Chapter 3: 22 stars, from 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Read against pages 75–117 of the book, all 38 Problems included.

| Lessons | Now, each | Adds, each | Then, each |
|---|---|---|---|
| §4.1–§4.9 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| **Chapter 4** | **99** | **99** | **198** |

- **Nothing existing changes:** no kind is renamed, moved or given other levels, so every star stays. The game goes from 651 to 750.
- **The new content is mostly what `book-check.md` lists as left out:** one-sided inverses, block matrices, the minors of a product, matrices that make Moves, complex numbers as matrices, and the trace.
- **Later chapters keep their ideas.** Nothing here asks for a change of basis (§5.5), nilpotent chains (§6.1), a matrix put into its own polynomial (§6.5) or a real block (§6.6). §5.4 already has the form that reads one component, so §4.1 leaves it out.
- **The trace comes earlier.** The book defines it in Chapter 4's Problem 14, so a §4.5 card does too. §5.5 uses it again and still explains it.
- **The rules in `chapter-2.md` and `chapter-3.md` still apply:** a card before every idea, short cards, whole numbers, a deeper top level, oracle tests, a browser check, two entries in `more` for each Concept, a `claim` and `slip` for each Proof, and no card tables inside a question.

### §4.1 Linear forms: +11

**New cards (3):**

1. **Values that fit.** A form keeps combinations, so *L*(2**u** − **v**) = 2*L*(**u**) − *L*(**v**). Values can be chosen freely on independent vectors only: on dependent ones they must follow the same relation.
2. **The space of forms.** Forms add and scale, so they form a linear space. Its dimension is *n*, the same as the space's: the forms ξ<sub>1</sub>, …, ξ<sub>*n*</sub> are a basis.
3. **The same zeros.** If *L*<sub>2</sub> is 0 wherever *L*<sub>1</sub> is, then *L*<sub>2</sub> = *cL*<sub>1</sub>.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `form-values`: Values that fit | *L*(α**u** + β**v**) from *L*(**u**) and *L*(**v**) | *L*(**w**) with **w** given by its components: first write it through **u**, **v** | four vectors of *K*<sub>3</sub>: the *k* for which a form with these four values exists |
| `form-space`: Forms as vectors | α, β with *L* = α*L*<sub>1</sub> + β*L*<sub>2</sub>: (5, 1) = 2(1, 2) + 3(1, −1) | the *k* that makes three forms on *K*<sub>3</sub> dependent | the dimension of the space of forms on *K*<sub>4</sub> or *K*<sub>5</sub> that are 0 at the given vectors |

- **Concept** `c41-dual` (**Problem 1**): the dimension of the space of forms on *K<sub>n</sub>*. Its other versions: a basis of it, and three forms on *K*<sub>2</sub>, which are always dependent.
- **Proof** `p41-dual` (`proofOrder`, 5 lines, **Problem 1**): the component forms are a basis of the space of forms.
- **Proof** `p41-null` (`proofOrder`, 5 lines): if *L*<sub>1</sub> isn't the zero form and *L*<sub>2</sub> is 0 wherever *L*<sub>1</sub> is, then *L*<sub>2</sub> = *cL*<sub>1</sub>. Take **a** with *L*<sub>1</sub>(**a**) ≠ 0, and take the right multiple of **a** off **x**.
- **Boss** `b41-poly`: the polynomial of degree at most 2 with given values of three forms, such as *p*(0) = 1, *p*(1) = 2, *p*′(1) = 3: 1 − *x* + 2*x*².
- **Boss** `b41-mean`: for which *c* do the forms *p*(*a*), *p*(*b*), *p*′(*c*) become dependent on *P*<sub>2</sub>, and what is α in *p*(*b*) − *p*(*a*) = α*p*′(*c*)? Always the midpoint, and α = *b* − *a*: *p*(4) − *p*(2) = 2*p*′(3).

### §4.2 Linear operators: +11

**New cards (3):**

1. **Linear or not.** *A***x** = **x** + **a** isn't linear for **a** ≠ **0**, since *A***0** = **a**. Multiplying a polynomial by *x* is.
2. **Fixed by a basis.** Send the basis vectors anywhere: exactly one linear operator does it.
3. **Two spaces, two bases.** An operator from *K<sub>n</sub>* to *K<sub>m</sub>* has an *m* × *n* matrix, one column for each basis vector of the first space, with components in the second.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `two-spaces`: From one space to another | the matrix of a formula from *K*<sub>3</sub> to *K*<sub>2</sub> | the matrix of *p* ↦ (*p*(*a*), *p*′(*b*)), from *P*<sub>2</sub> to *K*<sub>2</sub> | a column of the matrix in a basis **f** on both sides, from the images of the **f**'s (**Problem 4b**) |
| `plane-maps`: What it does to the plane | pick the matrix of a turn by 90°, a mirror or a stretch, from what it does | the matrix that keeps **u** and turns **w** around, or stretches it: for (1, 1), (1, 2) it is ‖3 −2; 4 −3‖ | *A***u** and *A***w** are known: the **x** with *A***x** = **y** |

- **Concept** `c42-linear` (**Problems 2, 3**): which of these rules is linear? Its other versions: *A***0**, and multiplying by *x* as an operator from *P*<sub>2</sub> to *P*<sub>3</sub>.
- **Proof** `p42-basis` (`proofOrder`, 5 lines): exactly one linear operator sends a basis to given vectors.
- **Proof** `p42-proj` (`proofOrder`, 5 lines): a projection is linear, because a vector splits over *L*<sub>1</sub> ⊕ *L*<sub>2</sub> in only one way.
- **Boss** `b42-images`, **Problem 4**: *A* sends (0, 0, 1), (0, 1, 1), (1, 1, 1) to given vectors. A column of its matrix in the standard basis, and one entry of its matrix in the basis of those three vectors: four boxes, so the question fits on a phone. For the book's images (2, 3, 5), (1, 0, 0), (0, 1, −1), the first columns are (−1, 1, −1) and (2, 1, 2).
- **Boss** `b42-mirror`: a mirror of *K*<sub>3</sub> that keeps the plane of **u**, **v** and turns **w** around: two columns of its matrix. It is 2*P* − *E* for the projection *P* onto that plane.

### §4.3 Sums and products: +11

**New cards (3):**

1. **Squares.** (*A* + *B*)² = *A*² + *AB* + *BA* + *B*². It is *A*² + 2*AB* + *B*² only when *AB* = *BA*.
2. **Quarter turns.** Three turns by 90° about the axes of *K*<sub>3</sub>, written as formulas. *A*⁴ = *E*, but *AB* ≠ *BA*.
3. **Undone from one side.** On all polynomials, let *S* multiply by *x*, and let *T* drop the constant and divide by *x*. Then *TS* = *E*, but *ST* ≠ *E*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `op-bracket`: *AB* − *BA* | (*AB* − *BA*)**x** on *K*<sub>2</sub> | (*D<sup>m</sup>X* − *XD<sup>m</sup>*)*p* for *m* = 2 or 3 (**Problem 8**: it is *mD*<sup>*m*−1</sup>*p*) | backwards: the *p* with (*D*²*X* − *XD*²)*p* = *q* and *p*(0) = *c* |
| `quarter-turns`: Quarter turns | where *AB* sends **x**, the order being what matters | a longer word, such as *A*²*BC* | the least *n* with *W<sup>n</sup>* = *E* for a word *W* (2, 3 or 4), and *W*<sup>*N*</sup>**x** for a large *N* |

- **Concept** `c43-oneway` (**Problems 25, 26**): *TS* = *E*; must *ST* be *E*? Its other versions: what *ST* does to *p*, and whether *T* has an inverse.
- **Proof** `p43-square` (`proofLine`, 5 lines, **Problem 7**): (*A* + *B*)² = *A*² + 2*AB* + *B*² when *AB* = *BA*. The wrong line moves *B* past *A* before saying they commute.
- **Proof** `p43-powers` (`proofOrder`, 5 lines, **Problem 8**): *AB* − *BA* = *E* gives *A<sup>m</sup>B* − *BA<sup>m</sup>* = *mA*<sup>*m*−1</sup>, from *m* to *m* + 1.
- **Boss** `b43-commuting`: *B* commutes with a given *A* on *K*<sub>2</sub>, and *B***x** = **y**. Find *B*: it is α*E* + β*A*. For *A* = ‖−2 3; −2 2‖, **x** = (−1, −1), **y** = (−5, −2): *B* = 2*E* + 3*A* = ‖−4 9; −6 8‖. **x** and *A***x** are always a basis, and *B*(*A***x**) = *A***y**, so the answer is unique.
- **Boss** `b43-turns`, after **Problem 5**: which words in two of the quarter turns make the third, or its cube? Pick every one. For *C*: *ABA*³, *BABA*², *B*²*ABA* and *B*³*AB* all do.

### §4.4 Operations on matrices: +11

**New cards (4):**

1. **Moves by multiplying.** Let *F* be *E* with one more entry *c*, in row *i* and column *j*. Then *FA* adds *c* times row *j* to row *i*.
2. **Left for rows, right for columns.** *AF* adds *c* times column *i* to column *j*.
3. **Matrices with one 1.** *E<sub>ij</sub>* has 1 in row *i*, column *j*, and 0 elsewhere. The *mn* of them are a basis of the *m* × *n* matrices.
4. **A product that is 0.** The book's pair from Problem 10, and why it works: *A* sends every column of *B* to **0**.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `move-matrix`: Moves by multiplying | pick the matrix *F* for which *FA* makes a given Move | the row or the column of *A* that *F* changes, on the left or on the right | *F*<sub>3</sub>*F*<sub>2</sub>*F*<sub>1</sub> as one matrix: the entries below its diagonal, for three Moves in a row |
| `missing-matrix`: Find the matrix | *X* with *A* + α*X* = *B* | *X* = one column with *AX* = *B*, or one row with *XA* = *B* | a missing entry of *A* and one of *B*, from *AB* |

- **Concept** `c44-side`: what a matrix on the right does. Its other versions: swapping two rows, and *E<sub>ij</sub>A*, which is all zeros except for one row.
- **Proof** `p44-move` (`proofOrder`, 6 lines): (*E* + *cE<sub>ij</sub>*)*A* adds *c* times row *j* to row *i*.
- **Proof** `p44-units` (`proofOrder`, 5 lines, **Problem 9**): the operators from *K<sub>n</sub>* to *K<sub>m</sub>* form a space of dimension *mn*.
- **Boss** `b44-zero`, **Problem 10**: *AB* = 0 though *B* isn't 0. Find the missing entry of *A*, and a column that *B* can have.
- **Boss** `b44-shears`: a 2 × 2 matrix of determinant 1 as a product ‖1 *a*; 0 1‖‖1 0; *b* 1‖‖1 *c*; 0 1‖: find *a*, *b*, *c*. ‖7 −5; 3 −2‖ gives 2, 3, −1.

### §4.5 Further properties: +11

**New cards (4):**

1. **Blocks.** Matrices cut into fitting blocks multiply as if the blocks were numbers, with the order kept.
2. **Blocks down the diagonal.** They multiply block by block, so powers do too. The book calls such a matrix quasi-diagonal.
3. **Minors of a product.** For *A* of size 2 × 3 and *B* of size 3 × 2, det *AB* is a sum of three products: each minor of *A* times the minor of *B* with the same numbers. ‖1 2 0; 0 1 1‖ and ‖1 0; 1 1; 0 1‖: 1·1 + 1·1 + 2·1 = 4.
4. **The trace.** The sum of the diagonal. tr(*A* + *B*) = tr *A* + tr *B*, and tr *AB* = tr *BA*, even when *AB* ≠ *BA*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `block-product`: Matrices of blocks | a row of the lower right block of a product of two quasi-diagonal matrices | a row of the corner block of ‖*A* *B*; 0 *C*‖‖*A*′ *B*′; 0 *C*′‖, shown with other letters | the corner block of ‖*E* *B*; 0 *E*‖<sup>*n*</sup>, which is *nB*, or of the same with −*E* |
| `minor-product`: Minors of a product | det *AB* from the three minors of each | det *AB* from the matrices, 2 × 3 and 3 × 2 | the *k* that gives det *AB* a set value |

- **Concept** `c45-trace` (**Problem 14**): tr *AB* and tr *BA*. Its other versions: tr(*AB* − *BA*), and det *AB* = 0 for a 3 × 2 times a 2 × 3.
- **Proof** `p45-trace` (`proofOrder`, 5 lines, **Problem 14**): tr *AB* = tr *BA*.
- **Proof** `p45-never` (`proofOrder`, 5 lines, **Problem 15**): *AB* − *BA* = *E* is impossible on *K<sub>n</sub>*: the left side has trace 0, the right *n*. On all polynomials it happens, as §4.3 shows.
- **Boss** `b45-commutator`, **Problem 13**: the first two diagonal entries of *AB* − *BA* for two 3 × 3 matrices (two boxes, so both matrices fit on a phone). For the book's first pair the diagonal is −9, 14, −5, and the sum 0 is a check.
- **Boss** `b45-traceless`, **Problem 16**: *A* and *C* of order 2 are given, tr *C* = 0. Find a *B* with *AB* − *BA* = *C*. Many answers are right, and `test` takes any. *C* is always built from a *B*, so there is one.

### §4.6 Range and null space: +11

**New cards (3):**

1. **Onto, and one to one.** *A* from *K<sub>n</sub>* to *K<sub>m</sub>* reaches everything when its rank is *m*, and never sends two vectors to one when its rank is *n*.
2. **Inverses on one side.** *CA* = *E* for some *C* exactly when the rank is *n*: a left inverse. *AC* = *E* exactly when it is *m*: a right inverse.
3. **Range inside the null space.** *A*² = 0 exactly when *T*(*A*) lies in *N*(*A*). ‖0 0; 1 0‖ is an example.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `one-sided`: Inverses on one side | pick every matrix that has a left (or a right) inverse | a left inverse of a 3 × 2 matrix, one column given | the *k* for which a 2 × 3 matrix has no right inverse, or a 3 × 2 one no left inverse |
| `range-null`: Range meets null space | *N*(*A*) is the line through **u**, and two columns are given: the third | the dimensions of *N*(*A*) and of what it shares with *T*(*A*), from rank *A* and rank *A*² | the *k* that puts *T*(*A*) inside *N*(*A*) |

- **Concept** `c46-onto`: an operator on one space is onto exactly when it is one to one. Its other versions: from *K*<sub>3</sub> to *K*<sub>2</sub>, never one to one; from *K*<sub>2</sub> to *K*<sub>3</sub>, never onto.
- **Proof** `p46-bound` (`proofOrder`, 5 lines, the book's 4.66): rank *AB* ≥ rank *A* + rank *B* − *n*, through the null spaces.
- **Proof** `p46-inside` (`proofOrder`, 5 lines, **Problem 36a**): *A*² = 0 exactly when the range lies in the null space.
- **Boss** `b46-left`: the left inverse *C* of a 3 × 2 matrix that also sends a given **w** to **0**: six entries. For ‖1 0; 1 1; 2 1‖ and **w** = (1, 0, 0): ‖0 −1 1; 0 2 −1‖.
- **Boss** `b46-rank-one`, **Problem 37**: a 3 × 3 matrix of rank 2 is a sum of two of rank 1, each a column times a row. The two columns are given: find one row and the first entry of the other, four boxes, so the question fits on a phone.

### §4.7 Operators on one space: +11

**New cards (4):**

1. **Turning the plane.** ‖cos φ −sin φ; sin φ cos φ‖ turns by φ, and its *n*th power by *n*φ. For φ = 90° it is ‖0 −1; 1 0‖.
2. **Complex numbers as matrices.** *a* + *bi* ↦ ‖*a* −*b*; *b* *a*‖ keeps sums and products. So (1 + *i*)⁸ = 16.
3. **Equations with matrices.** *AX* = *B* gives *X* = *A*<sup>−1</sup>*B*; *XA* = *B* gives *X* = *BA*<sup>−1</sup>. The side matters.
4. **A square that is 0.** ‖6 4; −9 −6‖² = 0, though the matrix isn't 0.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `complex-matrix`: Numbers in matrix dress | a product of two such matrices | a high power of ‖*a* −*b*; *b* *a*‖, for 1 ± *i* and its multiples | the least *n* with *A<sup>n</sup>* = *E*, for a whole-number 2 × 2 matrix (2, 3, 4 or 6), and row 1 of a high power, so it isn't a guess |
| `matrix-equation`: Solve for *X* | *AX* = *B*, with det *A* = ±1 | *XA* = *B* | an *X* ≠ 0 with *XA* = 0, det *A* = 0 (**Problem 23**; any is accepted) |

- **Concept** `c47-roots`: does *A*² = 0 force *A* = 0? Its other versions: *A*² = *E* without *A* = ±*E*, and a projection, *A*² = *A*.
- **Proof** `p47-cofactors` (`proofOrder`, 5 lines, **Problem 24**): *A* times the matrix of its cofactors, transposed, is (det *A*)*E*.
- **Proof** `p47-transpose` (`proofOrder`, 5 lines, **Problem 22**): (*A*ᵀ)<sup>−1</sup> = (*A*<sup>−1</sup>)ᵀ.
- **Boss** `b47-square-zero`, **Problem 12**: *A*² = 0, and the first row of *A* is given. Find the second. (6, 4) gives (−9, −6).
- **Boss** `b47-halves`, the last matrix of **Problem 21**: a 4 × 4 matrix with entries ±½ is its own inverse. Find **x** with *A***x** = **y**. For **y** = (1, 2, 3, 4) it is (5, −2, −1, 0). The hint says to work out *A*² first.

### §4.8 Invariant subspaces: +11

**New cards (3):**

1. **Two invariant pieces.** If *K* = *L*<sub>1</sub> ⊕ *L*<sub>2</sub>, both invariant, the matrix in a basis through both has two blocks, and 0 elsewhere.
2. **Counting them.** A diagonal matrix with *n* different entries has exactly 2<sup>*n*</sup> invariant subspaces: one for each choice of basis vectors.
3. **The smallest one.** The smallest invariant subspace that holds **x** is spanned by **x**, *A***x**, *A*²**x**, ….

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `invariant-split`: Two invariant pieces | pick every pair of subspaces that splits a 4 × 4 matrix, its blocks shuffled | the *k* that makes a second piece invariant too | *A*<sup>*n*</sup>**x**, by splitting **x** over the two pieces |
| `invariant-count`: How many are there? | how many invariant subspaces of dimension *k*, and in all, for *n* different diagonal entries (**Problem 38**) | pick every invariant plane of a diagonal 3 × 3 matrix, each plane given by two vectors | the same with two equal diagonal entries, where more planes are invariant |

- **Concept** `c48-inverse` (**Problem 27**): is a subspace invariant under *A* also invariant under *A*<sup>−1</sup>? Its other versions: the sum and the intersection of two invariant subspaces.
- **Proof** `p48-inverse` (`proofOrder`, 5 lines, **Problem 27**).
- **Proof** `p48-diagonal` (`proofOrder`, 5 lines, **Problem 38**): if an invariant subspace of a diagonal matrix holds **e**<sub>1</sub> + **e**<sub>2</sub>, and the first two entries differ, it holds **e**<sub>1</sub> and **e**<sub>2</sub>.
- **Boss** `b48-blocks`, "The other piece": *A* keeps the plane *x*<sub>1</sub> + *x*<sub>2</sub> + *x*<sub>3</sub> = 0. Find a vector outside it whose line is invariant too. The column sums of *A* give its eigenvalue. (The first idea, the two blocks, needed five boxes and three vectors: too tall for a phone.)
- **Boss** `b48-smallest`: for one matrix and three vectors, the dimension of the smallest invariant subspace that holds each. For ‖2 1 0; 0 2 0; 0 0 3‖: **e**<sub>1</sub> gives 1, **e**<sub>2</sub> gives 2, **e**<sub>2</sub> + **e**<sub>3</sub> gives 3.

### §4.9 Eigenvectors: +11

**New cards (4):**

1. **The same vector, new numbers.** If *A***x** = λ**x**, then **x** is an eigenvector of *A*², with λ², of *A* + *cE*, with λ + *c*, and of *A*<sup>−1</sup>, with 1/λ.
2. **Eigenspaces.** The eigenvectors for λ, with **0**, form a subspace of dimension *n* − rank(*A* − λ*E*). It is never larger than the multiplicity of the root. ‖2 0; 1 2‖ has a double root and only a line.
3. **No real eigenvalue.** A turn by 90° has λ² + 1 = 0: none in the real numbers, ±*i* in the complex ones.
4. **Sequences.** *x*<sub>*n*+1</sub> = *x<sub>n</sub>* + 2*x*<sub>*n*−1</sub> is a matrix applied again and again, so *x<sub>n</sub>* = *c*·2<sup>*n*</sup> + *d*·(−1)<sup>*n*</sup>.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `eigen-shift`: New operators, old eigenvectors | *A***x** = λ**x**: the number μ with (*A*² + *bA* + *cE*)**x** = μ**x** (after **Problem 33**) | both *c* for which *A* + *cE* has no inverse, 2 × 2 | the matrix *A*, from two eigenvectors and their eigenvalues |
| `eigenspace`: All the eigenvectors for λ | the dimensions of both eigenspaces, 4 × 4 triangular | the *k* that makes it a plane | an eigenvector from a plane of them that also meets one more condition |

- **Concept** `c49-real` (**Problem 34**): a turn by 90° has no real eigenvector, but its square does. Its other versions: over *C* there is always one, and over *R* whenever *n* is odd.
- **Proof** `p49-sum` (`proofOrder`, 5 lines, **Problem 30**): α**x** + β**y** isn't an eigenvector when the eigenvalues differ and α, β ≠ 0.
- **Proof** `p49-all` (`proofOrder`, 5 lines, **Problem 31**): if every vector is an eigenvector, *A* = λ*E*.
- **Boss** `b49-double`, **Problem 35**: a 3 × 3 matrix with a double eigenvalue: both eigenvalues, and the dimension of the eigenspace for the double one. The book's b) gives −1 with dimension 1 and 1 with dimension 2. Versions where the double root has only a line are mixed in.
- **Boss** `b49-sequence`: *x*<sub>*n*+1</sub> = *px<sub>n</sub>* + *qx*<sub>*n*−1</sub> with two starting values: λ, μ in either order, and a far term. From 2, 1, 5, 7, 17, …: 2 and −1, and *x*<sub>8</sub> = 257.

### Where the book's Problems go

| Problem | Where |
|---|---|
| 1 | §4.1: the card "The space of forms", `c41-dual`, `p41-dual` |
| 2, 3, 4 | §4.2: `c42-linear`, `two-spaces`, `b42-images` |
| 5, 6, 7, 8, 25, 26 | §4.3: `quarter-turns` and `b43-turns`, the card "Order matters" (built), `p43-square`, `op-bracket` and `p43-powers`, `c43-oneway` |
| 9, 10 | §4.4: `p44-units`, `b44-zero` |
| 13, 14, 15, 16 | §4.5: `b45-commutator`, `c45-trace` and `p45-trace`, `p45-never`, `b45-traceless` |
| 36, 37 | §4.6: `range-null` and `p46-inside`, `b46-rank-one` |
| 11, 12, 21, 22, 23, 24 | §4.7: `powers` (built), `b47-square-zero`, `inverse` (built) and `b47-halves`, `p47-transpose`, `matrix-equation`, `p47-cofactors` |
| 27, 28, 38 | §4.8: `c48-inverse` and `p48-inverse`, `p48-commute` (built, for a null space), `invariant-count` and `p48-diagonal` |
| 30, 31, 33, 34, 35 | §4.9: `p49-sum`, `p49-all`, `eigen-shift`, `c49-real`, `b49-double` |
| 17–20, 29, 32 | left out: 17–20 need long formulas for minors, and 29 and 32 are longer proofs of what 28 and 31 already show |

Also left out, as before: forms of the second kind on complex spaces (4.14–4.15).

### Building it

- **Three steps, one for each Unit,** 33 stars each: §4.1–§4.3, §4.4–§4.6, §4.7–§4.9. Each has its tests, `make check`, a browser check of every new puzzle, and a commit on the user's yes.
- **`R4.1`, `R4.2`, `R4.3` and `R4.C`** cover Lessons, not kinds, so they pick the new puzzles up by themselves.
- **No new kind of board.** Every puzzle uses the keypad, choices or proof lines the page already draws. The questions with five or six answer boxes keep their text to two short sentences, so the matrix stays in view on a phone.
- **Update with it:** the star totals in `test/game.test.js` and above `LADDER`, the `?v=` of changed scripts, and the lists in `book-check.md` that this plan uses up.
