# Chapter 4, Linear functions of a vector argument: the plan

All three units are planned in full below and built, with the Chapter review.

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
- **Unconfirmed: all page numbers.** Correct them here and in `js/content.js` once checked against the book.
- **Bosses:** written before the book was read, so none is one of the book's Problems; `book-check.md` lists the Problems that could replace them. Each Boss is a classic problem for its section, and none is labelled "Problem n".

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
