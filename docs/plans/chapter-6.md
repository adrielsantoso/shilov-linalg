# Chapter 6, The canonical form of the matrix of a linear operator: the plan

Drafted on 2026-12-15; nothing is built yet. Written from the book itself (the scan in `library/math/Shilov_Linear_Algebra.pdf`, pp. 133–178, and its answers on pp. 367–368).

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
- **To be enlarged before building.** Each Lesson below is planned at 11 stars. The size is now about 22 (decided by the user on 2026-12-15, rule 15 in `docs/plans/chapter-2.md`), so each needs 2 more kinds, 1 more Concept, 2 more Proofs and 2 more Bosses: 176 in all. With factor spaces coming to §2.4, §6.2 can also use them.
- **Stars as planned below:** 11 a Lesson (two kinds of 3 levels, 3 Concepts, a Proof, a Boss): 33 + 33 + 22 = **88**, taking the built total from 533 to 621.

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
