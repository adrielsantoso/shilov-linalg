# Chapter 6, The canonical form of the matrix of a linear operator: the plan

Drafted on 2026-12-15 and enlarged to Chapter 1's size on 2026-12-18 (see *Filling out Chapter 6*). All three Units (§6.1–§6.8), their reviews `R6.1`–`R6.3` and the Chapter review `R6.C` are built. Written from the book itself (the scan in `library/math/Shilov_Linear_Algebra.pdf`, pp. 133–178, and its answers on pp. 367–368).

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 6.1 | Canonical Form of the Matrix of a Nilpotent Operator | 133–136 | the book |
| 6.2 | Algebras. The Algebra of Polynomials | 136–142 | the book |
| 6.3 | Canonical Form of the Matrix of an Arbitrary Operator | 142–147 | the book |
| 6.4 | Elementary Divisors | 147–153 | the book |
| 6.5 | Further Implications | 153–155 | the book |
| 6.6 | The Real Jordan Canonical Form | 155–160 | the book |
| \*6.7 | Spectra, Jets and Polynomials | 160–169 | the book |
| \*6.8 | Operator Functions and Their Matrices | 169–176 | the book |
| | Problems (15) | 176–178 | the book |

**The question of the chapter** (p. 133): two operators are *equivalent* if one has the same matrix in some basis as the other has in some basis. How can you tell from their matrices? Find the simplest matrix each can have, its Jordan canonical form, and compare.

- **§6.7 and §6.8 are starred,** Shilov's mark for sections that can be skipped. The game builds them all the same (see *Decisions*).
- **Bosses:** where a book Problem fits a whole-number puzzle, the Boss is that Problem with numbers chosen for it, and the plan says "Problem n". The others are the section's own method, or a classic problem.

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| **B**, height, **H**<sub>*k*</sub>, *m<sub>k</sub>* | a nilpotent operator; the least *m* with **B**<sup>*m*</sup>*x* = 0; the vectors of height ≤ *k*; dim **H**<sub>*k*</sub> | the same |
| Π | the algebra of all polynomials | the same |
| *P*(λ), *Q*(λ) | polynomials | *f*(λ), *g*(λ); *Q*(λ) stays for an annihilating polynomial, *Q*<sub>0</sub>(λ) for the minimal one |
| *T* in *J*(**A**) = *T*<sup>−1</sup>*AT* | the change matrix to a Jordan basis | *P*, as in §5.5. The book also uses *T* for subspaces (*T<sub>k</sub>*), a polynomial (*T*(λ)) and tensors |
| *r<sub>k</sub>* | in 6.36, a root's multiplicity; in table (9), its number of blocks | *r<sub>k</sub>* is the multiplicity only. The number of blocks is said in words |
| *D<sub>p</sub>*(λ), *E<sub>p</sub>*(λ) | the gcd of the minors of order *p* of *A* − λ*E*; *D*<sub>*p*+1</sub>/*D<sub>p</sub>* | the same, written with factors (λ − λ<sub>*k*</sub>), as §4.9 writes them, not (λ<sub>*k*</sub> − λ) |
| quasi-diagonal | square blocks on the diagonal, zeros elsewhere | the same |

**Slips in the book, checked by calculation:**

- **6.45a:** the printed "Jordan matrix" of order ten begins with the row 0 1 0. The text under it gives the root 1 blocks of sizes 3, 2 and 1, so that row must be 1 1 0.
- **Problem 3:** the printed matrix doesn't have the book's answer (blocks 2 for −1, and 2, 1 for 2). Its characteristic polynomial has a factor λ³ − 3λ² + 6λ − 17. Changing one entry of row 5 repairs it, but in two ways (column 1 to 4, or column 3 to −2), so the game makes its own matrices.
- **Problem 4:** the book answers "no", but the printed *A* and *B* are equivalent: both have (λ − 1)²(λ − 2), and *B* − *E* has rank 2, so each has the blocks ‖1 1; 0 1‖ and 2. The answer's polynomial for *B* has roots adding to 6, while *B*'s trace is 4.
- **6.44 defines *E<sub>p</sub>* only for *p* = 1, …, *n* − 1.** That misses a block when a root has *n* of them: for *A* = 2*E* of order 2, *E*<sub>1</sub> = λ − 2 shows one block, and the second is in *D*<sub>1</sub> = λ − 2. The game sets *D*<sub>0</sub> = 1, so *E*<sub>0</sub> = *D*<sub>1</sub> completes the list.

**Words that differ elsewhere.** Many books call the *E<sub>p</sub>* "invariant factors", and keep "elementary divisors" for the separate powers (λ − λ<sub>*k*</sub>)<sup>*n*</sup>. The game follows Shilov.

## What earlier chapters already cover, and what they left out

- **Already there:** powers and *A*<sup>0</sup> = *E* (§4.7), range and null space (§4.6), invariant subspaces and a basis that starts inside one (§4.8), eigenvalues and a basis of eigenvectors (§4.9), direct sums (§2.4), *P*<sup>−1</sup>*AP* and the coefficients of the characteristic polynomial (§5.5), powers of (*x* − *a*) (§5.3).
- **Missing, and introduced here:** a quasi-diagonal matrix (the book's 4.52 and 4.84) gets its card in §6.1. Complex numbers appear in the game only in §1.1, so §6.6 says again what *i* and a conjugate are.
- **Left out on purpose:** factor algebras, left and right ideals, and epimorphisms of algebras. They rest on factor spaces (§2.48), which the game doesn't teach. §6.3 and §6.7 use the plain fact instead: two polynomials give the same operator exactly when they differ by a multiple of *Q*<sub>0</sub>(λ).

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Into blocks | §6.1, §6.2, §6.3 | `R6.1` |
| 2 | Reading the blocks | §6.4, §6.5, §6.6 | `R6.2` |
| 3 | Functions of an operator | §6.7, §6.8 | `R6.3` |
| | Chapter review | §6.1–§6.8 | `R6.C` |

- **Review ids:** none collides with Chapter 1's `R6`–`R9`, which have no dot.
- **Enlarged to 22 stars a Lesson.** Each Lesson below is first planned at 11 stars; *Filling out Chapter 6*, at the end, adds 11 more to each (decided by the user on 2026-12-15, rule 15 in `docs/plans/chapter-2.md`).
- **Stars:** 22 a Lesson: 66 + 66 + 44 = **176**, taking the game from 816 to 992.

The rules learned in Chapters 1–4 all apply; see `docs/plans/chapter-2.md`. **Whole numbers** come from two choices: every hidden matrix is *P* *J* *P*<sup>−1</sup> with det *P* = ±1 (`unimod`) and whole-number roots; and where a method divides by a difference of two roots, the roots are neighbours (*b* = *a* ± 1).

---

## Unit 1: Into blocks

### §6.1 Canonical Form of the Matrix of a Nilpotent Operator (pp. 133–136)

The book: **B** is nilpotent if **B**<sup>*r*</sup> = 0 for some *r* (6.11). Vectors of height ≤ *k* form a subspace **H**<sub>*k*</sub>. Start chains *f*, **B***f*, **B**²*f*, … at the top height and fill in lower ones; each chain spans an invariant subspace, and all of them together are a basis (6.12). In a chain, lowest height first, **B** has ones just above the diagonal (6.13), so the whole matrix is quasi-diagonal (6.14).

**Cards (5)**

1. **Nilpotent.** **B**<sup>*r*</sup> = 0 for some *r*. *D* = *d*/*dx* on polynomials of degree ≤ 2: *D*³ = 0, but *D*² ≠ 0.
2. **Height.** The height of **x** is the least *m* with **B**<sup>*m*</sup>**x** = 0. A `cases` table for *D*: 1 has height 1, *x* height 2, *x*² height 3.
3. **A chain.** *x*² → 2*x* → 2 → 0. In the basis 2, 2*x*, *x*², lowest height first, *D* is ‖0 1 0; 0 0 1; 0 0 0‖. A board with the ones highlighted.
4. **Several chains.** One block for each chain, zeros elsewhere: a **quasi-diagonal** matrix. A board of order 5 with blocks of sizes 3 and 2.
5. **Counting blocks.** *m<sub>k</sub>* = dim **H**<sub>*k*</sub> = *n* − rank **B**<sup>*k*</sup>. The number of blocks is *m*<sub>1</sub>, and *m<sub>k</sub>* − *m*<sub>*k*−1</sub> of them have size *k* or more. For sizes 3 and 2: *m* = 2, 4, 5.

**Terms:** nilpotent (card 1), height (card 2), chain (card 3, the game's word for a column of the book's table), block and quasi-diagonal (card 4), *m<sub>k</sub>* (card 5).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `nil-height`: How high? | the height of a vector under a 3 × 3 nilpotent *B* | the least *r* with *B*<sup>*r*</sup> = 0, and *m*<sub>1</sub>, for a 4 × 4 | the *k* in **x** that lowers its height from 3 to 2 |
| `nil-blocks`: Sizes of the blocks | from the sizes to rank *B* and rank *B*² | from *m*<sub>1</sub>, *m*<sub>2</sub>, … to how many blocks have size 1, 2, 3 | the same counts, from a 4 × 4 matrix that isn't in canonical form |

**Concept (3):** `c61-zero` (0 is a nilpotent operator's only eigenvalue), `c61-least` (on *K<sub>n</sub>*, **B**<sup>*n*</sup> = 0 already), `c61-count` (why the null space counts the blocks).

**Proof (1):** `p61-chain` (`proofOrder`, 5 lines): if **B**²*f* ≠ 0 and **B**³*f* = 0, then *f*, **B***f*, **B**²*f* are independent. Suppose a combination is 0; apply **B**², so the first coefficient is 0; apply **B**, so the second is; then the third.

**Boss (1):** `b61-chain`: a 3 × 3 nilpotent *B* with *B*² ≠ 0, and **f**<sub>1</sub> in its range with *B***f**<sub>1</sub> = 0. Find an **f**<sub>3</sub> with *B*²**f**<sub>3</sub> = **f**<sub>1</sub>, the top of the chain (any such vector is accepted).

### §6.2 Algebras. The Algebra of Polynomials (pp. 136–142)

The book: an algebra is a linear space with a multiplication (6.21); Π, the matrices of order *n* and the operators are examples (6.22); ideals (6.23); the map from *f*(λ) to *f*(**A**) keeps sums and products (6.25e); every ideal of Π is the multiples of one polynomial (6.26), unique up to a number (6.27); polynomials with no common divisor satisfy *P*<sub>1</sub>*Q*<sub>1</sub> + ⋯ + *P<sub>m</sub>Q<sub>m</sub>* = 1 (6.28).

**Cards (6)**

1. **An algebra.** A linear space whose elements also multiply: numbers move through, (*xy*)*z* = *x*(*yz*), and (*x* + *y*)*z* = *xz* + *yz*. A `cases` table: Π commutes; matrices of order *n* don't, for *n* ≥ 2.
2. **An operator in a polynomial.** For *f*(λ) = λ² − 3λ + 2, *f*(*A*) = *A*² − 3*A* + 2*E*. The constant takes an *E*. Sums and products carry over, so *f*(*A*) and *g*(*A*) commute.
3. **Ideals.** A subspace of Π that keeps its elements when they are multiplied by any polynomial. The polynomials with *f*(0) = 0 are one; those with *f*(0) = *f*(1) aren't. A highlighted pair.
4. **Division.** *Q* = *f*·*Q*<sub>0</sub> + *R*, with *R* of lower degree than *Q*<sub>0</sub>. One worked example. Dividing by λ − *a* leaves *R* = *Q*(*a*).
5. **One polynomial makes the ideal.** Every ideal but {0} is all the multiples of its polynomial of lowest degree.
6. **No common divisor.** Then *f*<sub>1</sub>*Q*<sub>1</sub> + *f*<sub>2</sub>*Q*<sub>2</sub> = 1 for some *f*<sub>1</sub>, *f*<sub>2</sub>. Example: λ·1 − (λ − 1)·1 = 1.

**Terms:** algebra, commutative, unit (card 1), Π (card 1), *f*(*A*) (card 2), ideal (card 3), quotient and remainder (card 4), greatest common divisor, relatively prime (card 6).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `poly-divide`: Divide with a remainder | the remainder on division by λ − *a* | quotient and remainder, a cubic by λ² + *p*λ + *q* | the *k* that puts *Q*(λ) in the ideal of *Q*<sub>0</sub>(λ) |
| `poly-gcd`: What they share | the gcd from factored forms: each exponent | the common root of two quadratics, multiplied out | *c*, *d* with (λ − *a*)² − (*c*λ + *d*)(λ − *b*) = 1, where *b* = *a* ± 1 |

**Concept (3):** `c62-ideal` (which set of polynomials is an ideal), `c62-commute` (why *f*(*A*)*g*(*A*) = *g*(*A*)*f*(*A*), though matrices needn't commute), `c62-inverse` (only the nonzero constants have an inverse in Π).

**Proof (1):** `p62-ideal` (`proofOrder`, 5 lines, the book's 6.26): let *Q*<sub>0</sub> have the lowest degree in *I*; divide, *Q* = *fQ*<sub>0</sub> + *R*; *R* = *Q* − *fQ*<sub>0</sub> is in *I*; its degree is lower, so *R* = 0; so *Q* = *fQ*<sub>0</sub>.

**Boss (1):** `b62-one`: *Q*<sub>1</sub> = (λ − *a*)² and *Q*<sub>2</sub> = (λ − *b*)², *b* = *a* ± 1, multiplied out. Find *p*λ + *q* and *r*λ + *s* with (*p*λ + *q*)*Q*<sub>1</sub> + (*r*λ + *s*)*Q*<sub>2</sub> = 1. With *u* = λ − *a*, *v* = λ − *b* and *d* = *b* − *a*, they are *d*(*u* − 3*v*) and *d*(3*u* − *v*), always whole. This is the identity §6.3 splits the space with.

### §6.3 Canonical Form of the Matrix of an Arbitrary Operator (pp. 142–147)

The book: *E*, **A**, **A**², … must be dependent, so some *Q*(**A**) = 0 (6.32); the one of lowest degree, *Q*<sub>0</sub>, divides all the others (6.33); if *Q* = *Q*<sub>1</sub>*Q*<sub>2</sub> with relatively prime factors, **K**<sub>*n*</sub> is the direct sum of two invariant subspaces (6.34–6.35); if *Q* splits into factors (λ − λ<sub>*k*</sub>)<sup>*r<sub>k</sub>*</sup>, each **A** − λ<sub>*k*</sub>**E** is nilpotent on its subspace (6.36), so **A** has the Jordan canonical form (6.37).

**Cards (6)**

1. **An annihilating polynomial.** *Q*(λ) with *Q*(*A*) = 0. The matrices of order *n* have dimension *n*², so *E*, *A*, …, *A*<sup>*n*²</sup> are dependent, and there always is one.
2. **The minimal one.** They form an ideal, so one of lowest degree, *Q*<sub>0</sub>, divides every other. For 2*E* it is λ − 2; for ‖2 1; 0 2‖ it is (λ − 2)².
3. **Two factors split the space.** If *Q* = *Q*<sub>1</sub>*Q*<sub>2</sub> with no common divisor, *K<sub>n</sub>* = *T*<sub>1</sub> ⊕ *T*<sub>2</sub>. *T*<sub>1</sub> is the range of *Q*<sub>1</sub>(*A*) and the null space of *Q*<sub>2</sub>(*A*): the numbers swap. Both are invariant.
4. **One root at a time.** On the part for λ<sub>*k*</sub>, *B<sub>k</sub>* = *A* − λ<sub>*k*</sub>*E* is nilpotent, so §6.1 gives it blocks.
5. **A Jordan block.** *A* = *B<sub>k</sub>* + λ<sub>*k*</sub>*E*: the root down the diagonal, ones just above. A board of sizes 1, 2, 3.
6. **The Jordan canonical form.** Every operator whose annihilating polynomial has all its roots in *K* has a basis where its matrix is made of Jordan blocks. Over the complex numbers that is every operator.

**Terms:** annihilating polynomial (card 1), minimal annihilating polynomial (card 2), Jordan block (card 5), Jordan canonical form and Jordan basis (card 6).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `annihilate`: A polynomial that gives 0 | one entry of *f*(*A*), 2 × 2 | *b*, *c* with *A*² + *bA* + *cE* = 0, *A* not a multiple of *E* | the *k* with (*A* − *aE*)²(*A* − *kE*) = 0, 3 × 3 |
| `root-split`: Split by roots | dim *T*<sub>1</sub> and dim *T*<sub>2</sub> from a triangular matrix | **x** = **x**<sub>1</sub> + **x**<sub>2</sub>, 2 × 2, roots *a* and *a* ± 1 | **x**<sub>2</sub> for (λ − *a*)²(λ − *b*), 3 × 3, *b* = *a* ± 1 |

**Concept (3):** `c63-divides` (*Q*(*A*) = 0 means *Q*<sub>0</sub> divides *Q*), `c63-swap` (why *Q*<sub>2</sub>(*A*) kills the range of *Q*<sub>1</sub>(*A*)), `c63-real` (‖0 1; −1 0‖ has no Jordan form over the real numbers).

**Proof (1):** `p63-split` (`proofOrder`, 5 lines, the book's 6.34): *f*<sub>1</sub>*Q*<sub>1</sub> + *f*<sub>2</sub>*Q*<sub>2</sub> = 1; put *A* in, so **x** = *Q*<sub>1</sub>(*A*)*f*<sub>1</sub>(*A*)**x** + *Q*<sub>2</sub>(*A*)*f*<sub>2</sub>(*A*)**x**, a sum of two vectors from *T*<sub>1</sub> and *T*<sub>2</sub>; if **x**<sub>0</sub> is in both, *Q*<sub>1</sub>(*A*)**x**<sub>0</sub> = *Q*<sub>2</sub>(*A*)**x**<sub>0</sub> = 0; then the first identity gives **x**<sub>0</sub> = 0; so the sum is direct.

**Boss (1):** `b63-jordan`, in the manner of **Problem 3**: a 3 × 3 matrix with a double root *a* and a single root *b*. Find *a*, *b* and the number of Jordan blocks (2 or 3, from rank (*A* − *aE*)).

---

## Unit 2: Reading the blocks

### §6.4 Elementary Divisors (pp. 147–153)

The book: the form is given by a table, each root with its block sizes (6.41). The characteristic polynomial gives the roots and the total size for each (6.42). *D<sub>p</sub>*(λ), the greatest common divisor of the minors of order *p* of *A* − λ*E*, is the same in every basis (6.43); *E<sub>p</sub>* = *D*<sub>*p*+1</sub>/*D<sub>p</sub>* (6.44): *E*<sub>*n*−1</sub> holds each root's largest block, *E*<sub>*n*−2</sub> its next, and so on. So the form is unique, and two operators are equivalent exactly when their forms agree (6.46).

**Cards (6)**

1. **The table.** Each root with its block sizes, largest first: 3: 2, 2 and 4: 3, 1, 1, 1 (the book's 6.45b).
2. **What the characteristic polynomial tells.** The roots, and the sum of the sizes for each, its multiplicity. Not the sizes: ‖2 1; 0 2‖ and 2*E* share (λ − 2)².
3. **Minors of *A* − λ*E*.** *D<sub>p</sub>*(λ) is the greatest common divisor of all minors of order *p*. It is the same in every basis. Start with *D*<sub>0</sub> = 1.
4. **Elementary divisors.** *E<sub>p</sub>* = *D*<sub>*p*+1</sub>/*D<sub>p</sub>*. For ‖2 1; 0 2‖: *D*<sub>1</sub> = 1, *D*<sub>2</sub> = (λ − 2)², so *E*<sub>1</sub> = (λ − 2)². For 2*E*: *E*<sub>1</sub> = *E*<sub>0</sub> = λ − 2. A pair.
5. **Reading the sizes.** *E*<sub>*n*−1</sub> gives each root's largest block, *E*<sub>*n*−2</sub> the next. The book's order-ten example as a `cases` table.
6. **Equivalent operators.** Same elementary divisors, same Jordan form, same operator in two bases; and the other way round. This answers the chapter's question.

**Terms:** block table (card 1), multiplicity (card 2), minor of a matrix with λ in it and *D<sub>p</sub>* (card 3), elementary divisor (card 4), equivalent (card 6, the book's word; many books say similar).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `divisors-blocks`: Divisors and blocks | from the *E<sub>p</sub>* to one root's block sizes | from a Jordan matrix to the exponents in *E*<sub>*n*−1</sub> and *E*<sub>*n*−2</sub> | from *D<sub>n</sub>*, *D*<sub>*n*−1</sub>, *D*<sub>*n*−2</sub> to the sizes |
| `minor-gcd`: The common divisor of the minors | the exponent of λ − *a* in *D*<sub>1</sub> and *D*<sub>2</sub>, 3 × 3 triangular | the same for a 3 × 3 matrix that isn't triangular | the *k* that makes *D*<sub>2</sub> ≠ 1, 3 × 3: a double root gets two blocks |

**Concept (3):** `c64-char` (the same characteristic polynomial doesn't mean equivalent), `c64-top` (where the largest blocks are), `c64-one` (**Problem 6**: α on the diagonal and no zero just above it gives a single block).

**Proof (1):** `p64-transpose` (`proofOrder`, 5 lines, **Problem 2**): *A* and *A*ᵀ are equivalent. *A*ᵀ − λ*E* = (*A* − λ*E*)ᵀ; its minors are the minors of *A* − λ*E*, transposed; a transpose keeps a determinant; so every *D<sub>p</sub>* agrees, and every *E<sub>p</sub>*; so the Jordan forms agree.

**Boss (1):** `b64-equivalent`, **Problem 4**: a 3 × 3 *A* and four others; pick every one equivalent to it. One has another characteristic polynomial, and one the same polynomial with other blocks.

### §6.5 Further Implications (pp. 153–155)

The book: *A* can be made diagonal exactly when all its elementary divisors have simple roots (6.51). The minimal annihilating polynomial is the product of (λ − λ<sub>*k*</sub>) to the size of each root's *largest* block. It divides the characteristic polynomial, so that annihilates *A* too, the Hamilton–Cayley theorem; the two are equal exactly when each root has a single block (6.52).

**Cards (4)**

1. **When *A* can be made diagonal.** When every block has size 1: the minimal polynomial has no repeated root. ‖2 1; 0 2‖ never can.
2. **The minimal polynomial from the blocks.** Each root to the size of its largest block. Sizes 3, 1 for 2 and 2 for 5 give (λ − 2)³(λ − 5)².
3. **The Hamilton–Cayley theorem.** Put *A* into its own characteristic polynomial and you get 0. A 2 × 2 example: *A*² − (trace)*A* + (det)*E* = 0.
4. **What it is good for.** *A*<sup>−1</sup> and high powers without multiplying: from *A*² − 5*A* + *E* = 0, *A*<sup>−1</sup> = 5*E* − *A* and *A*³ = 24*A* − 5*E*.

**Terms:** simple root, reduced to diagonal form (card 1), the Hamilton–Cayley theorem (card 3).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `minimal-poly`: The minimal polynomial | the exponents, from a block table | the exponents, from a 3 × 3 matrix with a double root | the *k* for which a 3 × 3 matrix can be made diagonal |
| `cayley`: A matrix in its own polynomial | *b*, *c* with *A*³ = *bA* + *cE*, 2 × 2 | *b*, *c* with *A*<sup>−1</sup> = *bA* + *cE*, det *A* = ±1 | *a*, *b*, *c* with *A*³ = *aA*² + *bA* + *cE*, 3 × 3: the trace, minus the sum of the principal minors, the determinant |

**Concept (3):** `c65-simple` (*A*² = *A* can always be made diagonal), `c65-equal` (when the minimal and characteristic polynomials agree), `c65-degree` (why the minimal degree is at most *n*, though §6.3 only promised *n*²).

**Proof (1):** `p65-block` (`proofOrder`, 5 lines, the book's 6.52): for one Jordan block of size *p*, (λ − λ<sub>0</sub>)<sup>*p*</sup> is minimal. With *B* = *A* − λ<sub>0</sub>*E*, *B***e**<sub>1</sub> = 0 and *B***e**<sub>*k*</sub> = **e**<sub>*k*−1</sub>; so *B*<sup>*p*</sup> = 0; the minimal polynomial divides (λ − λ<sub>0</sub>)<sup>*p*</sup>, so it is a lower power or this one; but *B*<sup>*p*−1</sup>**e**<sub>*p*</sub> = **e**<sub>1</sub> ≠ 0; so no lower power will do.

**Boss (1):** `b65-count`, **Problem 7**: (*A* − *aE*)(*A* − *bE*) = 0 on *K<sub>n</sub>*, *a* ≠ *b*, with *n* and the trace of *A* given. So *A* can be made diagonal: how many *a*'s and how many *b*'s are on the diagonal?

### §6.6 The Real Jordan Canonical Form (pp. 155–160)

The book: over the real numbers some roots may be missing (6.61). Complex roots come in pairs σ ± *i*τ. Take a Jordan basis *f<sub>j</sub>* over the complex numbers, and use the real and imaginary parts *g<sub>j</sub>*, *h<sub>j</sub>* in place of *f<sub>j</sub>* and its conjugate (6.62): the block becomes ‖σ τ; −τ σ‖, with *E* above the diagonal in longer blocks (6.63). The sizes come from the elementary divisors (6.64). Every real operator has an invariant plane (6.66; it needs *n* ≥ 2).

**Cards (5)**

1. **Roots that aren't real.** ‖0 1; −1 0‖ has λ² + 1 = 0, so λ = ±*i*, with *i*² = −1. A real polynomial's complex roots come in pairs σ ± *i*τ, its **conjugates**.
2. **The real block.** λ² − 2σλ + (σ² + τ²) has the roots σ ± *i*τ. Its block is ‖σ τ; −τ σ‖.
3. **Where its basis comes from.** If *A***f** = (σ + *i*τ)**f** and **f** = **g** + *i***h**, then *A***g** = σ**g** − τ**h** and *A***h** = τ**g** + σ**h**.
4. **Longer blocks.** The same 2 × 2 block repeated down the diagonal, with *E* above each. A 4 × 4 board.
5. **An invariant plane.** **g** and **h** span a plane that *A* keeps. So every operator on a real space of dimension 2 or more has an invariant plane.

**Terms:** *i*, conjugate (card 1), σ and τ (card 2), real and imaginary part of a vector (card 3), real Jordan form (card 4).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `real-block`: The real block | σ and τ > 0, from a 2 × 2 matrix | given **g**, the **h** that puts *A* in the form ‖σ τ; −τ σ‖ (e.g. *A* = ‖3 −2; 1 1‖, **g** = (1, 0): **h** = (−1, −1)) | from real elementary divisors to how many blocks of order 2 and 4 |
| `invariant-plane`: Planes that stay | *b*, *c* with *A*²**x** = *bA***x** + *c***x**, so **x** and *A***x** span an invariant plane | *p*, *q* so that *x*<sub>3</sub> = *px*<sub>1</sub> + *qx*<sub>2</sub> is the plane a 3 × 3 *A* keeps | the *k* in **v** for which the plane of **u** and **v** is invariant |

**Concept (3):** `c66-odd` (on a real space of odd dimension there is always a real eigenvalue), `c66-pairs` (why the roots come in pairs), `c66-turn` (a quarter turn keeps no line, only the whole plane).

**Proof (1):** `p66-plane` (`proofNext`, the book's 6.62 and 6.66): *A***f** = (σ + *i*τ)**f**; write **f** = **g** + *i***h**; compare the real parts, then the imaginary ones; so *A***g** and *A***h** lie in the plane of **g** and **h**.

**Boss (1):** `b66-real`: a 3 × 3 real matrix with one real root *a* and a pair σ ± *i*τ. Find *a*, σ and τ > 0, then an eigenvector for *a* (any multiple but **0** is accepted).

---

## Unit 3: Functions of an operator

### \*6.7 Spectra, Jets and Polynomials (pp. 160–169)

The book: a spectrum is a set of points, each with a multiplicity *r<sub>k</sub>*; a jet gives *r<sub>k</sub>* numbers *f*(λ<sub>*k*</sub>), *f*′(λ<sub>*k*</sub>), … at each (6.71). Jets add and multiply, the product by Leibniz's rule. Derivatives of polynomials and Taylor's formula come from algebra alone, with no limits (6.73). Every jet comes from some polynomial (6.76), and two polynomials have the same jet exactly when they differ by a multiple of *T*(λ) = Π(λ − λ<sub>*k*</sub>)<sup>*r<sub>k</sub>*</sup> (6.77). A jet has an inverse exactly when no *f*(λ<sub>*k*</sub>) is 0 (6.78). Symmetric jets handle real polynomials (6.79), left to a line on a card.

**Cards (5)**

1. **A derivative without limits.** Write *f* in powers of (λ − *a*), as in §5.3. The coefficient of (λ − *a*) is *f*′(*a*), and of (λ − *a*)² is ½*f*″(*a*): **Taylor's formula**. λ³ at 1: 1 + 3(λ − 1) + 3(λ − 1)² + (λ − 1)³.
2. **A spectrum and a jet.** *S* = {2², 5}: the point 2 counted twice, 5 once. A **jet** on it is three numbers: *f*(2), *f*′(2), *f*(5).
3. **Adding and multiplying.** Values add and multiply; (*fg*)′ = *fg*′ + *f*′*g*. (1, 3)·(2, −1) = (2, 5).
4. **Same jet, same polynomial, almost.** Two polynomials have the same jet on {2², 5} exactly when (λ − 2)²(λ − 5) divides their difference. Every jet comes from one polynomial of degree less than 3.
5. **An inverse.** A jet has one exactly when none of its values *f*(λ<sub>*k*</sub>) is 0; its derivatives may be anything.

**Terms:** derivative of a polynomial, Taylor's formula (card 1), spectrum, jet (card 2), product of jets (card 3).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `jet-of`: Values and derivatives | the jet of a cubic on {*a*²} | the product of two jets on {*a*³}: three numbers | the inverse of a jet on {*a*³} with *f*(*a*) = ±1 |
| `jet-poly`: The polynomial with that jet | *p*λ + *q* with a given jet on {*a*²} | a quadratic, jet on {*a*², *b*}, *b* = *a* ± 1 | a cubic, jet on {*a*², *b*²}, *b* = *a* ± 1 |

**Concept (3):** `c67-same` (when two polynomials have the same jet), `c67-root` (*f*(*a*) = *f*′(*a*) = 0 means (λ − *a*)² divides *f*), `c67-inverse` (which jets have an inverse).

**Proof (1):** `p67-double` (`proofLine`, 5 lines, the book's 6.73c): if *f* = (λ − *a*)²*g*, then *f*(*a*) = *f*′(*a*) = 0. Expand *g* in powers of (λ − *a*); multiply by (λ − *a*)²; so no constant term and no (λ − *a*) term. The wrong line starts the product at (λ − *a*).

**Boss (1):** `b67-remainder`: the remainder of λ<sup>*N*</sup> on division by (λ − 1)² or (λ − 1)²λ, with *N* large. λ<sup>100</sup> leaves 100λ − 99, and 99λ² − 98λ. Only the jet matters.

### \*6.8 Operator Functions and Their Matrices (pp. 169–176)

The book: *f*(**A**) depends only on the jet of *f* on the spectrum of **A**, read from its minimal polynomial (6.81). On a Jordan block, *f*(λ<sub>0</sub>) goes down the diagonal, *f*′(λ<sub>0</sub>) just above, then ½*f*″(λ<sub>0</sub>), … (6.82); a quasi-diagonal matrix is done block by block (6.83–6.84), and real blocks the same way (6.85–6.86). *f*(**A**) is invertible exactly when no *f*(λ<sub>*k*</sub>) is 0, and its inverse is again a polynomial in **A** (6.87). Rational functions (6.88) and analytic ones such as *e*<sup>*t*λ</sup> (6.89) follow the same rule.

**Cards (5)**

1. **Only the jet counts.** The **spectrum** of *A* is the roots of its minimal polynomial, with their multiplicities. If *f* and *g* have the same jet there, *f*(*A*) = *g*(*A*).
2. **A function of a block.** For a block of size 3: *f*(λ<sub>0</sub>) on the diagonal, *f*′(λ<sub>0</sub>) above it, ½*f*″(λ<sub>0</sub>) in the corner. A board for λ³ at 2: 8, 12, 6.
3. **Block by block.** In a quasi-diagonal matrix, each block is done on its own.
4. **High powers.** For *A* = ‖3 −2; 2 −1‖, with (λ − 1)² = 0: λ<sup>100</sup> has the jet (1, 100), so *A*<sup>100</sup> = 100*A* − 99*E* = ‖201 −200; 200 −199‖.
5. **Beyond polynomials.** 1/*f* when no *f*(λ<sub>*k*</sub>) is 0, and *e*<sup>*tA*</sup>. If *B*³ = 0, *e*<sup>*tB*</sup> = *E* + *tB* + ½*t*²*B*².

**Terms:** spectrum of an operator (card 1), *e*<sup>*tA*</sup> (card 5).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `block-function`: A function of a block | *f* of a 2 × 2 block: its two numbers | *f* of a 3 × 3 block: the top row | the top row of *f*(*A*)<sup>−1</sup>, 3 × 3, *f*(λ<sub>0</sub>) = ±1 |
| `matrix-function`: A function of a matrix | *b*, *c* with *A*<sup>*N*</sup> = *bA* + *cE*, 2 × 2, a double root ±1 | det *f*(*A*) from the roots of *A* | the *k* for which *f*(*A*) = *A*² + *A* + *kE* has no inverse, roots *a* and −1 − *a* |

**Concept (3):** `c68-jet` (why *f*(*A*) needs *f*′ when a block is bigger than 1), `c68-commute` (**Problem 10**: what commutes with one Jordan block is a polynomial in it), `c68-exp` (*e*<sup>(*s*+*t*)*A*</sup> = *e*<sup>*sA*</sup>*e*<sup>*tA*</sup>, since the same holds for numbers).

**Proof (1):** `p68-block` (`proofOrder`, 5 lines, the book's 6.82): *A* = λ<sub>0</sub>*E* + *B*; Taylor, *f*(λ) = Σ (1/*k*!)*f*<sup>(*k*)</sup>(λ<sub>0</sub>)(λ − λ<sub>0</sub>)<sup>*k*</sup>; put *A* in, so (*A* − λ<sub>0</sub>*E*)<sup>*k*</sup> = *B<sup>k</sup>*; *B<sup>k</sup>* has its ones *k* steps above the diagonal; so (1/*k*!)*f*<sup>(*k*)</sup>(λ<sub>0</sub>) fills that line.

**Boss (1):** `b68-exp`: *e*<sup>*tB*</sup> for a 3 × 3 nilpotent *B* that isn't in canonical form, *t* even, so ½*t*²*B*² is whole: its top row.

### Chapter review

`R6.C` follows `R6.3` and mixes §6.1–§6.8. Problem 1 (ones *below* the diagonal: turn the basis round, **e**<sub>*n*</sub>, …, **e**<sub>1</sub>), Problem 8 (what an annihilating polynomial says about the blocks) and Problem 15 (when everything that commutes with *A* is a polynomial in *A*) suit it as Concepts.

## Building it

- **One Unit at a time,** as with Chapter 5: code, `VERSIONS` (two in `more` for each Concept, `claim` and `slip` for each Proof), tests against `test/oracle.js`, `make check`, a browser check of every kind, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first:** polynomials in λ (multiply, divide, print), a maker of *P* *J* *P*<sup>−1</sup> from a block table, the block sizes from ranks for the oracle (independent of the maker), boards that outline blocks, and keypad labels σ, τ and *m<sub>k</sub>*.
- **`REVIEWS`** gains `R6.1`–`R6.3` and `R6.C` (`needs: 'R6.3'`); `CHAPTERS` gains Chapter 6's pages, 133–178. The `LADDER` steps are fixed and stay; only the comment's total changes.
- **A fix for Chapter 5 to go in with Unit 1.** `b53-three` ends "This is the book's Problem 4", and it isn't quite. The book gives both η and τ from ξ (η = *A*ξ, τ = *B*ξ), and its answer, *BA*<sup>−1</sup>, takes η to τ (the Problem says "in terms of ξ", a slip). The Boss gives η from ξ and τ from η, so its answer is *BA*. Its maths is right; only the credit is wrong. Say "like the book's Problem 4", and correct the plan for Chapter 5.

## Decisions

- **The change matrix stays *P*,** as in §5.5, where the book switches to *T*.
- **Equivalent,** not similar, for two matrices of one operator: the book's word.
- **§6.7 and §6.8 are built,** though the book stars them: decided by the user on 2026-12-15.

## Filling out Chapter 6

Planned on 2026-12-18, before anything is built: every Lesson goes from the 11 stars above to Chapter 1's size, 22, as Chapters 2–5 did. That is 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Read against pages 133–178 of the book, all 15 Problems included.

| Lessons | Above, each | Adds, each | Then, each |
|---|---|---|---|
| §6.1–§6.8 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| **Chapter 6** | **88** | **88** | **176** |

- **Stars:** Unit 1 holds 66, Unit 2 66 and Unit 3 44. The game goes from 816 to **992**.
- **What the book has that the plan above leaves out:** the finite sums a nilpotent operator allows; subalgebras, morphisms of algebras and their kernels, and factor algebras (6.23–6.25, now that §2.4 teaches factor spaces); inverses in an algebra (6.21); a Jordan basis found by hand; the rank count of blocks with other roots present; equivalence as a relation; Problem 9 (an annihilating polynomial of degree 2); real matrices that multiply like complex numbers (6.85c); values that fix a polynomial (6.72); Leibniz's rule (6.75); inverse jets and division (6.78); symmetric jets (6.79); functions of real blocks (6.85–6.86); and what commutes with a Jordan matrix (Problems 10–14).
- **The Problems, all 15:**
  - in the plan above: 2, 3, 4, 6, 7, 10
  - in the Chapter review as Concepts: 1, 8, 15
  - added here: 1 (as a §6.1 Concept), 3 (a §6.4 Boss, with the game's own matrix), 5 (a §6.4 Boss), 8 (a §6.3 Boss), 9 (a §6.5 Proof), and 11–14 (§6.8's `commute-with` and its Boss)
- **The rules in `chapter-2.md` to `chapter-5.md` still apply:** a card before every idea, short cards, whole numbers (every hidden matrix is *P J P*<sup>−1</sup> with det *P* = ±1, and neighbouring roots where a method divides by their difference), a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `more` for each Concept, a `claim` and `slip` for each Proof, and no card tables inside a question.
- **Checked by computer** (sympy, 2026-12-18): every worked example below, and the whole-number claims of every Boss.

### §6.1 Nilpotent operators: +11

**New cards (2):**

1. **Finite sums.** If **B**<sup>3</sup> = 0, then (*E* + *B*)<sup>*N*</sup> = *E* + *NB* + ½*N*(*N* − 1)*B*², and (*E* + *B*)<sup>−1</sup> = *E* − *B* + *B*². The series stops.
2. **The difference operator.** Δ*p*(*x*) = *p*(*x* + 1) − *p*(*x*) lowers the degree by one, so on polynomials of degree ≤ *n* it is nilpotent, with one chain: Δ(2*x*³ − 3*x*² + *x*) = 6*x*².

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `nil-chain`: Down the chain | *B*²**f**, the bottom of the chain from **f**, 3 × 3 | an **f**<sub>2</sub> with *B***f**<sub>2</sub> = **f**<sub>1</sub>, 4 × 4 with blocks 2, 2 (any is accepted) | the *k* that puts **y** in the range of *B*², 3 × 3 |
| `nil-power`: Powers that stop | the top row of (*E* + *B*)<sup>*N*</sup>, *B* 2 × 2 with *B*² = 0 | one entry of (*E* + *B*)<sup>*N*</sup>, 3 × 3 with *B*³ = 0 | one row of (*E* + *B*)<sup>−1</sup>, *B* not in canonical form |

- **Concept** `c61-below`, after **Problem 1**: ones just *below* the diagonal. Turned round, **e**<sub>*n*</sub>, …, **e**<sub>1</sub>, the basis gives the canonical form. Other versions: which **e**<sub>*k*</sub> starts the chain; the matrix with the order kept.
- **Proof** `p61-subspace` (`proofOrder`, 5 lines): **H**<sub>*k*</sub> is a subspace, and *B* takes it into **H**<sub>*k*−1</sub>.
- **Proof** `p61-power` (`proofLine`, 5 lines): on *K<sub>n</sub>*, **B**<sup>*n*</sup> = 0. A vector of height *m* starts a chain of *m* independent vectors, so *m* ≤ *n*. The wrong line says the chain has *m* − 1 vectors.
- **Boss** `b61-sum`: find *p* with *p*(0) = 0 and Δ*p* = a given quadratic, made from a whole-number cubic. 6*x*² gives 2*x*³ − 3*x*² + *x*, and the sum of the squares 0² + ⋯ + (*n* − 1)² falls out.
- **Boss** `b61-break`: a 4 × 4 nilpotent *B*, not triangular, with *k* in one entry. Find the one *k* for which it has two blocks, not one. (Built as *Q T Q*<sup>−1</sup>, with *k* − *k*<sub>0</sub> just above the diagonal of *T*.)

### §6.2 Algebras: +11

**New cards (2):**

1. **Subalgebras, ideals and morphisms.** A morphism of algebras keeps products too: *P* ↦ *P*(*a*) is one. What it sends to 0, its kernel, is always an ideal: here the multiples of λ − *a*.
2. **Remainders multiply.** The classes of Π modulo the multiples of *Q*(λ) form a factor algebra: multiply, then keep the remainder. Modulo λ² + 1, (2λ + 3)² leaves 12λ + 5, just as (3 + 2*i*)² = 5 + 12*i*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `poly-mod`: Remainders multiply | the product of two linear polynomials modulo λ² + *p*λ + *q* | the inverse of λ + *c* modulo a quadratic, resultant ±1: λ − 1 modulo λ² − 3λ + 1 gives λ − 2 | a *k* for which λ + *k* has no inverse modulo (λ − *a*)(λ − *b*) (either root is accepted) |
| `ideal-generator`: The polynomial behind an ideal | the generator of {*P* : *P*(*a*) = *P*(*b*) = 0}, multiplied out | the generator of {*P* : *P*(*a*) = *P*′(*a*) = *P*(*b*) = 0} | the generator of the multiples of both (λ − *a*)²(λ − *b*) and (λ − *a*)(λ − *b*)², four coefficients |

- **Concept** `c62-subalgebra`: every ideal is a subalgebra, not the other way round; *P*(0) = *P*(1) is the book's example. Other versions: polynomials of degree ≤ 2 (neither); the upper triangular matrices (a subalgebra).
- **Proof** `p62-kernel` (`proofOrder`, 5 lines, the book's 6.25d): the kernel of a morphism is an ideal.
- **Proof** `p62-inverses` (`proofLine`, 5 lines, 6.21): a left inverse and a right inverse of *z* are equal: *x* = *x*(*zy*) = (*xz*)*y* = *y*. The wrong line moves the brackets without associativity.
- **Boss** `b62-inverse`: the inverse of *F*(λ) modulo (λ − *a*)³, with *F*(*a*) = ±1, as a polynomial of degree < 3. λ² − 3λ + 3 at *a* = 2 gives 3 − λ.
- **Boss** `b62-root`: a square root among remainders modulo λ² + 1: find *p*λ + *q* whose square leaves 12λ + 5. Both signs are accepted.

### §6.3 The Jordan form: +11

**New cards (2):**

1. **A Jordan basis by hand.** For a 2 × 2 with a double root *a*, not *aE*: take any **f**<sub>2</sub> with (*A* − *aE*)**f**<sub>2</sub> ≠ 0, and **f**<sub>1</sub> = (*A* − *aE*)**f**<sub>2</sub>. In **f**<sub>1</sub>, **f**<sub>2</sub> the matrix is ‖*a* 1; 0 *a*‖.
2. **Each part keeps its place.** *Q*(*A*) commutes with *A*, so its null space is invariant: *Q*(*A*)**x** = 0 gives *Q*(*A*)*A***x** = *AQ*(*A*)**x** = 0.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `jordan-of`: Find the Jordan form | 2 × 2: the root, and the entry above the diagonal (0 or 1) | 3 × 3 with one root: the root and the number of blocks | 4 × 4 with two double roots: the number of blocks for each |
| `jordan-basis`: A Jordan basis | **f**<sub>1</sub> = (*A* − *aE*)**f**<sub>2</sub>, 2 × 2, **f**<sub>2</sub> given | an **f**<sub>2</sub> with (*A* − *aE*)**f**<sub>2</sub> = **f**<sub>1</sub>, 2 × 2 (any is accepted) | the same for the double root of a 3 × 3 with roots *a*, *a*, *b* |

- **Concept** `c63-dimension`: why *E*, *A*, …, *A*<sup>*n*²</sup> must be dependent: *n*² + 1 matrices in a space of dimension *n*². Other versions: the 2 × 2 count (5 in 4); why *E*, *A*, *A*² can be independent.
- **Proof** `p63-divides` (`proofOrder`, 5 lines, 6.33): *Q*<sub>0</sub> divides every annihilating *Q*. Divide; the remainder annihilates *A*; its degree is lower, so it is 0.
- **Proof** `p63-invariant` (`proofOrder`, 4 lines): the null space of *Q*(*A*) is invariant, as on card 2.
- **Boss** `b63-annihilated`, after **Problem 8**: (*A* − *aE*)²(*A* − *bE*) = 0 on *K*<sub>4</sub>, with rank (*A* − *aE*) and the trace given. How many blocks of size 2 and of size 1 for *a*, and how many *b*'s? Rank and trace fix the answer in every case (checked).
- **Boss** `b63-cyclic`: find **x** with **x**, *A***x**, *A*²**x** a basis, 3 × 3 with three distinct roots. Any **x** with a nonzero determinant is accepted.

### §6.4 Elementary divisors: +11

**New cards (2):**

1. **Counting with other roots there.** The blocks for *a* number *n* − rank (*A* − *aE*): blocks of other roots keep their full rank.
2. **Equivalence goes both ways and chains.** If *B* = *P*<sup>−1</sup>*AP* and *C* = *Q*<sup>−1</sup>*BQ*, then *C* = (*PQ*)<sup>−1</sup>*A*(*PQ*).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `block-table`: From blocks to ranks | each root's multiplicity, from a block table | rank (*A* − *aE*) and rank (*A* − *aE*)², from a table with two roots | how many blocks of size 1, 2 and 3 for *a*, from *n* and those ranks |
| `equivalent-k`: When are they equivalent? | the *k* that makes ‖*k* 1; 0 *a*‖ equivalent to a given *A* | the number of blocks for *a* of each of two 3 × 3 matrices with the same characteristic polynomial | the one *k* for which *B* is equivalent to a given *A* that can be made diagonal |

- **Concept** `c64-block-count`: blocks for *a* = *n* − rank (*A* − *aE*). Other versions: with a second root there; for 2*E*.
- **Proof** `p64-chain` (`proofOrder`, 4 lines): equivalence chains, as on card 2.
- **Proof** `p64-count` (`proofLine`, 5 lines): why the count on card 1 holds, block by block. The wrong line gives a block of size *p* rank *p*.
- **Boss** `b64-five`, like **Problem 3** (whose printed matrix has a slip): a 4 × 4 with roots −1 and 2 given. For each root, its largest block and its number of blocks.
- **Boss** `b64-pattern`, after **Problem 5**: a 4 × 4 upper triangular matrix with each diagonal line constant, first row (*a*, 0, *b*, *c*), *b* ≠ 0. Its number of blocks and largest block: (*A* − *aE*)² = 0 and rank 2, so two blocks of size 2.

### §6.5 Further implications: +11

**New cards (2):**

1. **How many eigenvectors.** *A* can be made diagonal exactly when, for each root, *n* − rank (*A* − *aE*) equals its multiplicity.
2. **A degree-2 polynomial keeps planes.** If *A*² + *pA* + *qE* = 0, then *A* keeps the plane of **x** and *A***x**: *A*(*A***x**) = −*pA***x** − *q***x** (**Problem 9**).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `diag-test`: Can it be made diagonal? | the one *k* for which ‖*a* 1; 0 *k*‖ cannot | the number of independent eigenvectors of a 3 × 3 | rank *A*, when *A*² = *cA* on *K<sub>n</sub>* with trace given |
| `min-degree`: Degrees of the two polynomials | the degrees of the minimal and characteristic polynomials, from a table | the degree of the minimal polynomial of a 3 × 3 | the same for a 4 × 4 |

- **Concept** `c65-nilpotent`: a nilpotent operator that can be made diagonal is 0. Other versions: *A*² = *A*; *A*² = *E*.
- **Proof** `p65-degree-two` (`proofOrder`, 4 lines, **Problem 9**): as on card 2. A vector with *A***x** = *c***x** lies on an invariant line instead.
- **Proof** `p65-cayley` (`proofLine`, 5 lines): the Hamilton–Cayley theorem from 6.52: each largest block is at most its root's multiplicity, so *Q*<sub>0</sub> divides the characteristic polynomial. The wrong line has it the other way round.
- **Boss** `b65-root`: a square root of a 2 × 2 with roots 4 and 9. With roots 2 and −3, *B* = −*A* + 6*E*: for *A* = ‖−1 10; −5 14‖, *B* = ‖7 −10; 5 −8‖. Any *B* with *B*² = *A* is accepted.
- **Boss** `b65-inverse`: one row of *A*<sup>−1</sup> for a 3 × 3 with det ±1, through Hamilton–Cayley: *A*<sup>−1</sup> = ±(*A*² − *c*<sub>1</sub>*A* + *c*<sub>2</sub>*E*).

### §6.6 The real Jordan form: +11

**New cards (2):**

1. **Powers of a turn.** ‖σ τ; −τ σ‖<sup>*N*</sup> is the block of (σ + *i*τ)<sup>*N*</sup>: ‖1 1; −1 1‖<sup>4</sup> = −4*E*, since (1 + *i*)<sup>4</sup> = −4.
2. **Conjugate pairs in the trace and determinant.** For a real 2 × 2 with roots σ ± *i*τ: trace 2σ, determinant σ² + τ².

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `real-power`: Powers of a turn | *M*<sup>*N*</sup> for *M* = ‖σ τ; −τ σ‖, small *N* | one entry of *A*<sup>*N*</sup>, *A* = *PMP*<sup>−1</sup> | the top right 2 × 2 of the real block ‖*M* *E*; 0 *M*‖<sup>*N*</sup>, which is *NM*<sup>*N*−1</sup> |
| `real-pair`: Conjugate pairs | trace and determinant from σ + *i*τ | σ and τ from a 3 × 3's real root, trace and determinant | the other quadratic factor of a real quartic with a given root σ + *i*τ |

- **Concept** `c66-two-dim`: on *R*<sub>2</sub>, an operator with no real root keeps no line, and its real form is one block. Other versions: a reflection (it keeps two lines); ‖0 −1; 1 −1‖.
- **Proof** `p66-conjugate` (`proofOrder`, 4 lines): for a real *A*, *A***f** = λ**f** gives *A***f̄** = λ̄**f̄**.
- **Proof** `p66-independent` (`proofLine`, 5 lines): **g** and **h** are independent when τ ≠ 0; otherwise *A* would have a real eigenvector for σ + *i*τ.
- **Boss** `b66-turn`: the least *N* with *A*<sup>*N*</sup> = *E*, for an integer 2 × 2 with complex roots: 3, 4 or 6 (‖0 −1; 1 −1‖, ‖0 −1; 1 0‖, ‖1 −1; 1 0‖, hidden by *P*).
- **Boss** `b66-root`: a real 2 × 2 with *B*² = −*E* and a given first column (*a*, *c*). ‖2 −5; 1 −2‖ is one. There is no real number with *x*² = −1, but there are operators.

### §6.7 Spectra, jets and polynomials: +11

**New cards (2):**

1. **Values fix a polynomial.** A polynomial of degree ≤ *p* is fixed by its values at *p* + 1 points (6.72): the system has a Vandermonde determinant.
2. **Dividing jets.** On {*a*³}, *x* = *v*/*u* comes line by line: *u*(*a*)*x*(*a*) = *v*(*a*), then *u*′*x* + *ux*′ = *v*′, and so on (6.78).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `taylor-shift`: Taylor without limits | the coefficients of a cubic in powers of (λ − *a*): *f*(*a*), *f*′(*a*), ½*f*″(*a*) | ½*f*″(*a*) of a quartic | the ordinary coefficients, from the ones at *a* |
| `interpolate`: Through given points | the line through two neighbouring points | the quadratic through three neighbouring points | the value at a fourth point of the cubic through four |

- **Concept** `c67-unique`: two polynomials of degree ≤ *p* that agree at *p* + 1 points are equal. Other versions: degree 2 at three points; over a field with finitely many elements, the book's 6.72 assumption.
- **Proof** `p67-leibniz` (`proofOrder`, 5 lines, 6.75): (*fg*)′ = *f*′*g* + *fg*′, by multiplying the expansions at μ and reading the coefficient of (λ − μ).
- **Proof** `p67-inverse` (`proofOrder`, 5 lines, 6.78): a jet with no zero value has an inverse: its polynomial shares no factor with *T*, so *PQ* + *TS* = 1, and the jet of *T* is 0.
- **Boss** `b67-symmetric` (6.79): a real cubic from *P*(*i*) and *P*′(*i*). *P*(*i*) = 2 − *i* and *P*′(*i*) = −7 − 2*i* give 3λ³ − λ² + 2λ + 1, the only one.
- **Boss** `b67-divide`: *v*/*u* on {*a*³}, with *u*(*a*) = ±1: three numbers.

### §6.8 Functions of an operator: +11

**New cards (2):**

1. **What commutes with a block.** *X* commutes with a Jordan block exactly when it is a polynomial in it: constant down each line above the diagonal (Problem 10). For two blocks of sizes *p* and *q* of one root, the part joining them has min(*p*, *q*) free numbers (Problem 11).
2. **Real blocks are complex numbers.** σ*E* + τ*I*, with *I* = ‖0 1; −1 0‖ and *I*² = −*E*, multiplies like σ + *i*τ, so *P*(*M*) is the block of *P*(σ + *i*τ) (6.85c).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `commute-with`: What commutes | the second row of *X*, given its first, *X* commuting with a 2 × 2 block | the dimension of all *X* commuting with two blocks of one root | the same for a whole block table: the sum of min(*p<sub>i</sub>*, *p<sub>j</sub>*) over pairs of blocks of one root (Problems 12–14) |
| `complex-matrix`: Matrices as complex numbers | σ and τ of a product of two real blocks | σ and τ of *P*(*M*), *P* a quadratic | the top right 2 × 2 of *P* of a real block of size 4: *P*′(*M*) |

- **Concept** `c68-inverse`: the inverse of *f*(*A*) is again a polynomial in *A* (6.87). Other versions: when *f*(*A*) has no inverse; *A*<sup>−1</sup> itself.
- **Proof** `p68-commute` (`proofOrder`, 5 lines, Problem 10): *X* commutes with *J* exactly when it commutes with *B* = *J* − *aE*; follow the chain, so *X* = Σ *c<sub>k</sub>B<sup>k</sup>*.
- **Proof** `p68-det` (`proofLine`, 5 lines, 6.87): det *f*(*A*) = Π *f*(λ<sub>*k*</sub>)<sup>*r<sub>k</sub>*</sup>, from the triangular form. The wrong line drops the multiplicities.
- **Boss** `b68-commutant`, **Problem 14**: the dimension of everything that commutes with a 4 × 4 not in canonical form: find its blocks, then add. Checked against solving *JX* = *XJ*: blocks 2, 1 of one root give 5; 3, 2 give 9; 2, 2 of two roots give 4.
- **Boss** `b68-sqrt`: a square root of ‖1 4 0; 0 1 4; 0 0 1‖ through the jet of √λ at 1: *E* + 2*S* − 2*S*², top row (1, 2, −2). Both signs are accepted.

### Build order

Three steps, one a Unit, each with its tests, `make check`, a browser check at 375 px and a commit on the user's yes: Unit 1 (§6.1–§6.3, 66 stars), Unit 2 (§6.4–§6.6, 66), Unit 3 and the Chapter review (§6.7–§6.8, 44). The `b53-three` credit fix goes in with Unit 1.

### Changes made while building Unit 2

- **`minor-gcd`**, levels 1 and 2, asks the power of λ − *a* in all three of *D*<sub>1</sub>, *D*<sub>2</sub> and *D*<sub>3</sub>: with only two the answers barely varied.
- **`minimal-poly`**, level 3, asks for the one *k* for which the matrix *can't* be made diagonal. Asking for the one *k* that allows it was the same question as `minor-gcd`'s level 3.
- **`b66-real`** asks for *a*, σ and τ only. With the eigenvector as well it needed six answer boxes, two more than a phone takes.
- **`p66-conjugate`** words its third line "And that conjugate is also *A***f̄**", so the proof has one order and can also be asked as "which line comes next".

### Changes made while building Unit 3

- **`block-complex`** is the planned `complex-matrix`: §4.7 already has a kind with that id, and a shared id would have shared its stars.
- **`commute-with`**, level 1, hides the block in another basis. With the block itself given, the second row of *X* was always (0, *x*<sub>11</sub>).
- **`matrix-function`**, level 3, takes any polynomial *A*² + *pA* + *kE* and any two roots with sum −*p*. The planned *A*² + *A* + *kE* had only a handful of answers.
- **`interpolate`**, level 3, asks for the value at a fifth point: four values are what fix the cubic.
- **`b67-remainder`** also uses the root −1, where the signs depend on whether *N* is even.
- **`b68-sqrt`** varies the matrix: the top row (*r*, *x*, *y*) of the root is picked first and squared.
- **§6.7** gains two more cards than planned, "Building the polynomial" and "Real polynomials, complex points", since `jet-poly` and `b67-symmetric` rest on them. §6.8 gains "What commutes with several", split from the card before it. Both Lessons have 8.
- **The Chapter review's Concepts:** Problem 1 is §6.1's, Problem 8 is §6.3's Boss, and Problem 15 is a version of `c68-commute`.
