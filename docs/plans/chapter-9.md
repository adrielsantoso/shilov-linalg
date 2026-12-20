# Chapter 9, Unitary spaces: the plan

Drafted on 2026-12-20, with Lessons of Chapter 1's size from the start. The whole chapter is built: both Units and the Chapter review. Written from the book itself (the scan in `library/math/linear-algebra-shilov.pdf`, pp. 247–272, and its answers on pp. 373–374).

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 9.1 | Hermitian Forms | 247–254 | the book |
| 9.2 | The Scalar Product in a Complex Space | 254–259 | the book |
| 9.3 | Normal Operators | 259–263 | the book |
| 9.4 | Applications to Operator Theory in Euclidean Space | 263–271 | the book |
| | Problems (10) | 271–272 | the book |

**The question of the chapter:** over the complex numbers, 1² + *i*² = 0, so the old scalar product gives a nonzero vector the length 0. What must change to get lengths back? One bar: (*x*, *y*) = ξ<sub>1</sub>η̄<sub>1</sub> + ⋯. Then a whole family of operators has perpendicular axes, and going back to real spaces shows what every symmetric, antisymmetric and isometric operator does.

- **Nothing is starred,** and every section has a Lesson.
- **Bosses:** where a book Problem fits, the Boss is that Problem with numbers chosen for it, and the plan says "Problem *n*".

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| ᾱ | the complex conjugate | the same, as in §6.6 |
| **C**, **C**<sub>*n*</sub> | a complex space | *C<sub>n</sub>*, rows of *n* complex numbers |
| linear form of the second kind | *f*(α*x*) = ᾱ*f*(*x*) | said in words: "a number comes out with a bar". The game left 4.14 out, so a card teaches it here |
| Hermitian bilinear form | linear in *x*, conjugate-linear in *y* | **"sesquilinear form"**, today's name, with Shilov's once |
| Hermitian-symmetric form | **A**(*y*, *x*) is the conjugate of **A**(*x*, *y*) | **"Hermitian form"**, as today |
| Hermitian-symmetric matrix | *a<sub>ik</sub>* = *ā<sub>ki</sub>* | "Hermitian matrix" |
| **A**\*, *A*\* | adjoint operator, conjugate transpose | the same |
| antiself-adjoint | **A**\* = −**A** | "skew-Hermitian", with Shilov's name once |
| **Â** | **A** extended to the complex space | written **A** again, since the matrix is the same |
| *a*<sub>*j*</sub><sup>(*m*)</sup> | images in the columns | the same, as in Chapter 4 |

**Slips in the book:**

- **9.14, formula (6)** says *A*<sub>(*f*)</sub> = *P*\**A*<sub>(*e*)</sub>*P*. With the book's own *a<sub>ik</sub>* = **A**(*e<sub>i</sub>*, *e<sub>k</sub>*), linear in *e<sub>i</sub>*, it is *P*ᵀ*AP̄*. For *A* = ‖2 1+*i*; 1−*i* 3‖, *f*<sub>1</sub> = (1, 0) and *f*<sub>2</sub> = (1, *i*), the entry **A**(*f*<sub>1</sub>, *f*<sub>2</sub>) is 3 − *i*, and (6) gives 1 + *i*. What follows from it (the rank stays) is still true. The game uses **A**(*f<sub>j</sub>*, *f<sub>k</sub>*) and the right formula.
- **Problem 7** says the product **SQ** of Problem 6 is unique. It isn't: (−**S**)(−**Q**) works too. **S** must be **positive**, and the hints use it that way. `c93-unique` is built on the difference.
- **Problem 4** has **A**′**A** for **A**\***A** in its second half.
- **9.44** turns "through the angle α" with ‖cos α sin α; −sin α cos α‖. With images in columns that is a turn from *f*<sub>2</sub> towards *f*<sub>1</sub>. Puzzles ask for an angle between 0° and 180°, so the direction doesn't matter.

**A warning for other books.** Physics puts the bar on the first vector, not the second. One card says so.

## What earlier chapters already cover, and what is missing

- **Already there:** multiplying and dividing complex numbers (§1.1); pairs of roots σ ± *i*τ, the real block, and the plane of *g* and *h* (§6.6, §6.8); forms, canonical bases, corner minors and signs (§7.1–§7.9); adjoints for any form (§7.6); lengths, projections and orthogonalization (§8.2–§8.6); symmetric and isometric operators in real spaces, 2 × 2 normal matrices and the axis of a rotation (§8.9).
- **So Chapter 9 must not ask those again with an *i* in them.** Its puzzles turn on what the bar changes: real values, a form known from its squares, the lost angle, unit factors, and the three families of eigenvalues.
- **Missing, and taught here:** the size of a complex number, |*z*|² = *zz̄* (§9.1, card 1).
- **Left out on purpose:** **A**-isomorphic spaces (9.19), which §7.7 did for real forms; the adjoint for a form with signs (9.18's ε's), which §7.6 did; and Problem 8, on nonexpanding operators.

## Typing complex numbers

A keypad puzzle may declare `complex: true`, in the way `fraction: true` works now. The keypad gains an `i` and a `+` key, and the note says what may be typed: `3−2i`, `i`, `−4`.

- **One box holds one complex number,** so a vector of *C*<sub>3</sub> takes three boxes. With a box for each part it would take six, past the limit of four.
- **The answer is kept as a pair** `S.cx(re, im)` and compared by a new `S.sameComplex`, so `2i+3` and `3+2i` are equal. Both parts are whole numbers.
- **Where the answer is sure to be real** (a length, an eigenvalue of a Hermitian matrix), the keypad stays plain. The absence of the `i` key is a small hint, and the prompt says "real" so that it isn't a hidden one.
- **The save format doesn't change.** Answers aren't saved.
- `CLAUDE.md`'s rule on Final answers gains a sentence on it.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | One bar repairs lengths | §9.1, §9.2 | `R9.1` |
| 2 | What operators really do | §9.3, §9.4 | `R9.2` |
| | Chapter review | §9.1–§9.4 | `R9.C` |

- **Stars:** every Lesson has 22: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Each Unit holds 44, and Chapter 9 **88**. The game goes from 1366 to **1454**.
- **The rules in `chapter-2.md` to `chapter-8.md` apply:** a card before every idea, short cards, a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `VERSIONS.more` for each Concept, a `claim` and `slip` (or `fix`) for each Proof, and no card tables inside a question.
- **No square roots to type.** A puzzle asks for |*x*|², or shows 5*U* for a unitary *U* with fifths.
- **Marks:** ‡ is a level with the `i` key. † is one with fractions. None has both.
- **Checked by computer** (sympy, 2026-12-20): the numbers given below, formula (6)'s slip, and the book's answer to Problem 3. The plan's 56 puzzle ids are all new to the game.

---

## Unit 1: One bar repairs lengths

### §9.1 Hermitian Forms (pp. 247–254)

The book: forms linear in *x* and conjugate-linear in *y* (9.11), their matrix (9.12–9.14), Hermitian-symmetric ones (9.13), quadratic ones, which are real and fix the bilinear form (9.15), the canonical form with real coefficients, and the law of inertia (9.16), Jacobi's method and Sylvester's conditions (9.17).

**Cards (12)**, with three more: who Hermite was, completing the square apart from the corners, and the 3 × 3 corner:

1. **The size of a complex number.** *z* = 3 + 2*i*, *z̄* = 3 − 2*i*, *zz̄* = 9 + 4 = 13 = |*z*|². Always real, and positive unless *z* = 0.
2. **Squares go wrong.** For (1, *i*): 1² + *i*² = 0. With one bar: 1·1 + *i*·(−*i*) = 2.
3. **Hermitian forms.** Linear in *x*. From *y*, a number comes out with a bar: **A**(*x*, *iy*) = −*i***A**(*x*, *y*). Today: sesquilinear, "one and a half times linear".
4. **Its matrix.** *a<sub>ik</sub>* = **A**(*e<sub>i</sub>*, *e<sub>k</sub>*), and **A**(*x*, *y*) = Σ*a<sub>ik</sub>*ξ<sub>*i*</sub>η̄<sub>*k*</sub>.
5. **Hermitian matrices.** *a<sub>ki</sub>* = *ā<sub>ik</sub>*: ‖2 1+*i*; 1−*i* 3‖. The diagonal is real.
6. **Real values.** Then **A**(*x*, *x*) is real for every *x*. Charles Hermite showed in 1855 that such a matrix has only real eigenvalues, and they carry his name.
7. **The squares know everything.** **A**(*x*, *y*) comes from **A** at *x*, *y*, *x* + *y* and *x* + *iy*: the first pair of sums gives its real part, the second its imaginary part.
8. **A new basis.** Work out **A**(*f<sub>j</sub>*, *f<sub>k</sub>*). As matrices, *P*ᵀ*AP̄*.
9. **Signs and corners.** Complete |…|² as you would squares. The coefficients are δ<sub>1</sub>, δ<sub>2</sub>/δ<sub>1</sub>, …, all real, and their signs are fixed. All corners positive: positive definite.

**Terms:** absolute value of a complex number (1), Hermitian form, sesquilinear (3), Hermitian matrix (5).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `hermitian-value`: One bar | **A**(*x*, *y*) from a 2 × 2 matrix ‡ | **A**(*x*, *x*) for a Hermitian matrix, real | **A**(α*x* + β*y*, γ*x* + δ*y*) from **A**(*x*, *x*), **A**(*x*, *y*), **A**(*y*, *y*) ‡ |
| `hermitian-matrix`: Hermitian matrices | the missing entries of a 3 × 3 ‡ | three entries in a new basis ‡ | the *k* that makes **A**(*x*, *y*) = 0 for given *x*, *y* ‡ |
| `hermitian-canonical`: Complete the square | the two coefficients from the corners | the *c* in \|ξ<sub>1</sub> + *c*ξ<sub>2</sub>\|², and the coefficient left over ‡ | all three coefficients of a 3 × 3 |
| `hermitian-sign`: Positive or not? | which of four matrices are positive definite | how many + and − in a 3 × 3 | the least whole *k* on the diagonal that makes a 3 × 3 positive definite |

- **Concept** `c91-bar`: **A**(*x*, *y*) = 5. What is **A**(*x*, *iy*)? −5*i*. Other versions: **A**(*ix*, *y*) and **A**(*ix*, *iy*), where the two cancel.
- **Concept** `c91-diagonal`: which number can't stand on the diagonal of a Hermitian matrix? One that isn't real.
- **Concept** `c91-inertia`, 9.16b: over the complex numbers ξ<sub>1</sub>² + ξ<sub>2</sub>² can be turned into η<sub>1</sub>² − η<sub>2</sub>². Can |ξ<sub>1</sub>|² + |ξ<sub>2</sub>|² be turned into |η<sub>1</sub>|² − |η<sub>2</sub>|²? No: the first is positive for every nonzero *x*.
- **Concept** `c91-squares`: **A**(*x*, *x*) = 0 for every *x*. Must **A** be 0? In a complex space yes, by card 7. In a real space no: ξ<sub>1</sub>η<sub>2</sub> − ξ<sub>2</sub>η<sub>1</sub>.
- **Proof** `p91-real` (`proofOrder`, 5 lines): a Hermitian matrix gives **A**(*y*, *x*) = the conjugate of **A**(*x*, *y*), so **A**(*x*, *x*) is real.
- **Proof** `p91-polar`, 9.15b (`proofOrder`, 5 lines): card 7.
- **Proof** `p91-corners` (`proofLine`, 5 lines): *a* > 0 and *ac* − |*b*|² > 0 make ‖*a* *b*; *b̄* *c*‖ positive definite. The wrong line has *b*² in place of |*b*|².
- **Boss** `b91-rebuild`: *a*<sub>12</sub> of a Hermitian form from its values at (1, 0), (0, 1), (1, 1) and (1, *i*) or (1, −*i*), and then its value at another vector. For 2, 3, 7, 7: *a*<sub>12</sub> = 1 + *i*. ‡
- **Boss** `b91-dip`: the form is positive for every real *x* ≠ 0, yet not for every complex one. Find an *x* with **A**(*x*, *x*) < 0. For ‖1 2*i*; −2*i* 1‖: (1, −*i*), which gives −2. Any such *x* is accepted. ‡
- **Boss** `b91-conjugate`: a canonical basis (1, 0, 0), (*p*, 1, 0), (*q*, *r*, 1) of a given 3 × 3 form: find *p*, *q* and *r*. ‡

### §9.2 The Scalar Product in a Complex Space (pp. 254–259)

The book: four laws, the first now with a bar (9.21); *C<sub>n</sub>* and functions (9.22); length, Schwarz, orthogonality, projections, triangle inequalities (9.23); orthonormal bases (9.24); **A**\* is the conjugate transpose (9.25); unitary matrices (9.26).

**Cards (13)**, with four more: a vector orthogonal to two, the rules for the star, von Neumann's Hilbert spaces, and the transform's path from asteroids to sound:

1. **A unitary space** is a complex space with a scalar product: (*y*, *x*) is the conjugate of (*x*, *y*), and the other three laws stay. Today: complex inner product space, or a finite-dimensional Hilbert space.
2. **The usual one.** ξ<sub>1</sub>η̄<sub>1</sub> + ⋯ + ξ<sub>*n*</sub>η̄<sub>*n*</sub>. Physics puts the bar on the other vector.
3. **Length.** |(1, 2*i*, 2)|² = 1 + 4 + 4 = 9. And |λ*x*| = |λ||*x*|, so multiplying by *i* changes no length.
4. **Schwarz again.** |(*x*, *y*)| ≤ |*x*||*y*|, with the size of a complex number on the left. The book speaks of no angle, only of a right one.
5. **Orthogonal.** (*x*, *y*) = 0. Then |*x* + *y*|² = |*x*|² + |*y*|². The other way round it fails now: try (1, 0) and (*i*, 0).
6. **Projections.** The component is (*f*, *u*)/(*u*, *u*), in this order. The other order gives its conjugate.
7. **The adjoint.** (**A***x*, *y*) = (*x*, **A**\**y*). In an orthonormal basis: transpose, then put a bar on every entry.
8. **Unitary matrices.** *U*\**U* = *E*: orthonormal columns. The inverse is *U*\*, and every length and product stays.
9. **The listening matrix.** The columns (1, *i<sup>k</sup>*, *i*<sup>2*k*</sup>, *i*<sup>3*k*</sup>) are orthogonal in *C*<sub>4</sub>, each with |·|² = 4. Components in such a basis split a sound into its notes: the discrete Fourier transform.

**Terms:** unitary space, inner product space (1), Hilbert space (1), conjugate transpose (7), unitary (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `complex-dot`: Products and lengths | (*x*, *y*) in *C*<sub>2</sub> or *C*<sub>3</sub> ‡ | \|α*x* + β*y*\|² from \|*x*\|, \|*y*\| and (*x*, *y*), real | the complex *k* that makes two vectors orthogonal ‡ |
| `complex-project`: Find the foot | the component of *f* along *u* ‡ | the perpendicular from *f* to a line ‡ | a vector of *C*<sub>3</sub> orthogonal to two given ones (any multiple) ‡ |
| `adjoint-star`: The adjoint with a bar | entries of *A*\* ‡ | **A**\**y*, from the images **A***e<sub>j</sub>* and *y* ‡ | an entry of (λ**AB**)\* from *A*\*, *B*\* and λ ‡ |
| `unitary-matrix`: Unitary matrices | the missing entry of a multiple of *U* ‡ | *x* from *Ux* = *b* ‡ | the missing column (any factor of size 1) ‡ |

- **Concept** `c92-order`: (*x*, *y*) = 2 + *i*. What is (*y*, *x*)? Other version: (2*iy*, *x*).
- **Concept** `c92-pythagoras`: |*x* + *y*|² = |*x*|² + |*y*|². Must *x* and *y* be orthogonal? Not here: only the real part of (*x*, *y*) is 0.
- **Concept** `c92-schwarz`: |*x*| = 2 and |*y*| = 3. Which can't be (*x*, *y*)? Choices such as 6*i*, 3 + 4*i*, 5 + 5*i*. The last: its size is √50 > 6.
- **Concept** `c92-det`: which number can't be the determinant of a unitary matrix? One whose size isn't 1. (3 + 4*i*)/5 can.
- **Proof** `p92-schwarz`, 9.23b (`proofOrder`, 5 lines): take from *x* its projection λ*y*, with λ = (*x*, *y*)/(*y*, *y*). What is left has a length. The book uses a discriminant; this is shorter and has the bars in it.
- **Proof** `p92-unitary` (`proofOrder`, 4 lines): *U*\**U* = *E* gives (**U***x*, **U***y*) = (*x*, *y*).
- **Proof** `p92-halves`, 9.25c (`proofLine`, 4 lines): if a subspace is invariant under **A**, its complement is invariant under **A**\*. The wrong line says under **A**.
- **Boss** `b92-ortho`: three vectors of *C*<sub>3</sub>; orthogonalize, and find the three coefficients α, β, γ. (Asking for the last vector would be `complex-project` again.) ‡
- **Boss** `b92-fourier`: card 9's basis. Find the four components of *x*. For (4, 2, 0, 2): 2, 1, 0, 1. ‡
- **Boss** `b92-hidden`: a unitary **U** keeps products. Given **U***x*<sub>1</sub>, **U***x*<sub>2</sub> for two orthogonal vectors, find **U***x* for an *x* in their span, without **U**. ‡

---

## Unit 2: What operators really do

### §9.3 Normal Operators (pp. 259–263)

The book: **A**\***A** = **AA**\* (9.31); an eigenvector of **A** for λ is one of **A**\* for λ̄ (9.32); a normal operator has an orthonormal basis of eigenvectors (9.33); so self-adjoint means real eigenvalues (9.34), skew-Hermitian purely imaginary ones (9.35), unitary ones of size 1 (9.36). Problems 1–7, 9 and 10 belong here.

**Cards (13)**, with three more: testing a matrix for normality, a root worked out, and how far an operator is from normal (the sum of all |*a<sub>ik</sub>*|²):

1. **Normal.** **A**\***A** = **AA**\*. Self-adjoint (**A**\* = **A**), skew-Hermitian (**A**\* = −**A**) and unitary operators all are.
2. **The same eigenvectors.** **A***x* = λ*x* gives **A**\**x* = λ̄*x*.
3. **Perpendicular axes.** A normal operator has an orthonormal basis of eigenvectors, and only a normal one does. Today: the **spectral theorem**.
4. **Operators like numbers.** A table: self-adjoint, real λ; skew-Hermitian, λ on the imaginary axis; unitary, λ on the circle of size 1.
5. **By hand.** ‖2 1−*i*; 1+*i* 3‖: trace 5, determinant 4, so 1 and 4. Eigenvectors (−1 + *i*, 1) and (1 − *i*, 2), orthogonal.
6. **A lucky name.** David Hilbert called the set of eigenvalues a *spectrum*, for mathematical reasons. Some twenty years later quantum mechanics found that they explain the spectra of atoms.
7. **What can be measured.** In quantum mechanics a self-adjoint operator stands for a quantity, and its real eigenvalues for the values you can measure. Wolfgang Pauli's three 2 × 2 matrices of 1927 describe the electron's spin, each with the eigenvalues 1 and −1.
8. **Two parts.** **A** = **H** + *i***K** with **H** and **K** self-adjoint, like *a* + *ib*. Normal exactly when **H** and **K** commute.
9. **Square roots.** If every λ ≥ 0, keep the eigenvectors and take √λ. Just one such root has no negative eigenvalue.
10. **Size times direction.** A nonsingular **A** is **SQ** with **S** positive and **Q** unitary, like *z* = *r*·(a number of size 1). Léon Autonne, 1902: the **polar decomposition**.

**Terms:** normal (1), self-adjoint (1), skew-Hermitian (1), spectral theorem (3), spectrum (6), positive operator, square root (9), polar decomposition (10).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `normal-type`: Which family? | which of four complex matrices are self-adjoint, skew-Hermitian or unitary | the *k* that makes a matrix normal ‡ | entries of **H** and **K** in **A** = **H** + *i***K** ‡ |
| `hermitian-eigen`: Real eigenvalues | both, for a Hermitian 2 × 2 | an eigenvector for a given one (any multiple) ‡ | the matrix from its eigenvalues and one eigenvector ‡ |
| `normal-eigen`: Perpendicular axes | **A**\**x* from **A***x* = λ*x*, without the matrix ‡ | both eigenvalues of a normal 2 × 2, with one eigenvector given ‡ | **A**<sup>*n*</sup>*x* from two orthogonal eigenvectors ‡ |
| `operator-root`: Square roots | the trace and determinant of the positive root, from those of **A** | the positive root of a 2 × 2 ‡ | the **S** of **A** = **SQ**, from **S**² = **AA**\* |

- **Concept** `c93-where`: a unitary operator has an eigenvalue 2. Possible? No. Other versions: −*i* for a self-adjoint one; 3 for a skew-Hermitian one.
- **Concept** `c93-diagonal`: can an operator have a basis of eigenvectors and not be normal? Yes, if they aren't orthogonal: ‖1 1; 0 2‖.
- **Concept** `c93-commute`, **Problem 9**: two self-adjoint operators with one common orthonormal basis of eigenvectors. Do they commute? Yes, and the other way round too. Other version: is **AB** self-adjoint? Only if they commute.
- **Concept** `c93-unique`, **Problems 1, 2 and 7**: how many self-adjoint **B** have **B**² = **E**? Many: every sign pattern. How many *positive* ones? One. So **SQ** is unique only with **S** positive.
- **Proof** `p93-star`, 9.32 (`proofOrder`, 5 lines): |(**A** − λ**E**)*x*| = |(**A**\* − λ̄**E**)*x*| for a normal **A**, so both are 0 together. It is shorter than the book's, and gives the theorem at once for one *x*.
- **Proof** `p93-orthogonal` (`proofOrder`, 5 lines): eigenvectors of a normal operator for different λ and μ are orthogonal.
- **Proof** `p93-positive`, **Problem 4** (`proofLine`, 4 lines): the eigenvalues of **A**\***A** aren't negative. The wrong line writes (**A**\***A***x*, *x*) = (**A***x*, **A**\**x*).
- **Boss** `b93-root`, **Problem 3**: the positive root of a symmetric 3 × 3, with two eigenvectors given; the player finds one row of it. The book's ‖13 14 4; 14 24 18; 4 18 29‖ has eigenvalues 1, 16, 49 and the root ‖3 2 0; 2 4 2; 0 2 5‖.
- **Boss** `b93-polar`, **Problems 5 and 6**: **S** and **Q** for a complex 2 × 2 ‡ (`operator-root` has the real one). For ‖2 −5; 2 −2‖: **AA**\* = ‖29 14; 14 8‖, **S** = ‖5 2; 2 2‖, **Q** = ‖0 −1; 1 0‖. Four boxes: three for **S**, one for an entry of **Q**.
- **Boss** `b93-triangle`, **Problem 10**: in some orthonormal basis **A** is ‖λ<sub>1</sub> *t*; 0 λ<sub>2</sub>‖. Find λ<sub>1</sub>, λ<sub>2</sub> and |*t*|, knowing that the sum of all |*a<sub>ik</sub>*|² is the same in every orthonormal basis. For ‖1 3; −1 5‖: 4, 2, and 36 − 16 − 4 = 16, so |*t*| = 4. And *t* = 0 exactly when **A** is normal.

### §9.4 Applications to Operator Theory in Euclidean Space (pp. 263–271)

The book: put a real space inside a complex one (9.41), extend operators (9.42–9.43), and read off the results. A real normal operator turns and stretches some planes and stretches the directions left over, all perpendicular (9.44). Symmetric: only stretching (9.45). Antisymmetric: quarter turns with stretching, and 0 (9.46). Isometric: pure turns, 1's and −1's (9.47).

§6.6 found the plane of *g* and *h* for any operator. New here: for a normal one, the plane's basis is orthonormal and the planes are perpendicular.

**Cards (12)**, with three more: the sum of all squares, reading the axis off *A* − *A*ᵀ, and following axes round a cycle:

1. **Make room for *i*.** From a real space, take all *x* + *iy*. (*x* + *iy*, *x* + *iy*) = |*x*|² + |*y*|².
2. **The same matrix.** **A**(*x* + *iy*) = **A***x* + *i***A***y*. Symmetric becomes self-adjoint, isometric becomes unitary.
3. **A pair of roots, a real plane.** An eigenvector *x* + *iy* for σ + *i*τ with τ ≠ 0: for a normal **A**, *x* and *y* are orthogonal and equally long.
4. **What happens in that plane.** ‖σ τ; −τ σ‖ = *M* times a turn: *M* = √(σ² + τ²), cos α = σ/*M*. For 3 ± 4*i*: five times longer.
5. **Every real normal operator** turns and stretches some planes, and stretches the directions left over. All of them are perpendicular.
6. **Symmetric:** all roots real, so only stretching, along *n* perpendicular axes.
7. **Antisymmetric:** roots ±*i*τ and 0. Quarter turns times τ, and the rest goes to 0.
8. **Isometric:** every *M* = 1. Turns, 1's and −1's. In *R*<sub>3</sub> with determinant 1: one axis and one angle, and the trace is 1 + 2 cos α.
9. **Euler's football.** However a ball is turned about its centre, two opposite points of it end where they began. Leonhard Euler proved it in 1775.

**Terms:** rotation, reflection (8), angle of rotation (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `complexify`: Real and imaginary parts | (*x* + *iy*, *u* + *iv*) from the four real products ‡ | **A***x* and **A***y*, from **A**(*x* + *iy*) = λ(*x* + *iy*) | **A**<sup>*n*</sup>*x* from the same, by λ<sup>*n*</sup> |
| `normal-blocks`: Turn and stretch | *M*² for a real 2 × 2 normal matrix, and the trace of its square | the real root, σ and τ² of a 3 × 3 normal matrix, with its axis given | how many planes turn, and how many directions are only stretched, from the factored characteristic polynomial |
| `skew-real`: Antisymmetric operators | the direction a 3 × 3 sends to 0 (any multiple) | τ for it, whole, and the trace of **A**² | **A**<sup>*n*</sup>*x* for an *x* orthogonal to that direction |
| `rotation-angle`: Axis and angle | the angle in degrees, from the trace of a 3 × 3 | the determinant, and the least *n* with *Q<sup>n</sup>* = *E* | how many planes turn, how many 1's and −1's, for a 4 × 4 or 5 × 5 that only moves axes and changes signs |

- **Concept** `c94-odd`: must a rotation fix a direction? In *R*<sub>3</sub> yes; in *R*<sub>4</sub> no, it can turn two planes at once.
- **Concept** `c94-skew-odd`: the determinant of an antisymmetric matrix of order 5? 0: the roots ±*i*τ pair up, and one 0 is left.
- **Concept** `c94-family`: a real normal operator has the roots 2, 3 ± *i*. Which is it: symmetric, antisymmetric, isometric, or none of these? Other versions with other roots.
- **Concept** `c94-mirrors`: one reflection after another, in *R*<sub>3</sub>: what is the result? A rotation, as the determinant is (−1)(−1) = 1.
- **Proof** `p94-plane` (`proofOrder`, 5 lines): card 3. *x* + *iy* and *x* − *iy* are orthogonal (§9.3), so |*x*|² − |*y*|² + 2*i*(*x*, *y*) = 0, and both parts are 0.
- **Proof** `p94-axis` (`proofOrder`, 6 lines): if *Q* is orthogonal of order 3 with determinant 1, then det(*Q* − *E*) = 0.
- **Proof** `p94-skew` (`proofLine`, 4 lines): for an antisymmetric **A**, (**A***x*, *x*) = 0 for every *x*, so its only real eigenvalue can be 0. The wrong line moves **A** across without the minus sign.
- **Boss** `b94-spin`: a real 3 × 3 normal matrix: the axis (any multiple), and *M*² in the plane. For ‖2 −2 2; 2 2 −1; −2 1 2‖: (1, 2, 2) and 13, from 2 ± 3*i*.
- **Boss** `b94-two-planes`: an antisymmetric 4 × 4. Find τ<sub>1</sub> > τ<sub>2</sub> from τ<sub>1</sub>² + τ<sub>2</sub>² (half the sum of all squares) and τ<sub>1</sub>τ<sub>2</sub> = √det. For the rows (0, −2, 0, −1), (2, 0, 1, 0), (0, −1, 0, −2), (1, 0, 2, 0): 10 and 3, so 3 and 1.
- **Boss** `b94-quarter`: **Q** turns *R*<sub>3</sub> by a quarter about *u* = (1, 2, 2) and sends (2, 1, −2) to (−2, 2, −1). Find **Q***x* for a given *x*. For (5, 1, 1): (1, 5, −1).

---

## Chapter review

`R9.C` covers §9.1–§9.4 and needs `R9.2`. It opens Chapter 10, once that has a Lesson.

**The Problems, 9 of 10:**

| Problem | Where | Problem | Where |
|---|---|---|---|
| 1, 2 | `c93-unique`, `operator-root` | 7 | `c93-unique` |
| 3 | `b93-root` | 8 | left out |
| 4 | `p93-positive` | 9 | `c93-commute` |
| 5, 6 | `b93-polar`, `operator-root` | 10 | `b93-triangle` |

Problem 8 extends Problem 6 to singular operators. It adds a case to a proof, and no new number to find.

## Where the history comes from

Checked on 2026-12-20:

- Hermite, 1855, real eigenvalues: [Hermitian matrix](https://en.wikipedia.org/wiki/Hermitian_matrix)
- Hilbert's "spectrum", and the later link with atoms: [Spectral theory](https://en.wikipedia.org/wiki/Spectral_theory)
- Pauli, 1927: [Pauli matrices](https://encyclopediaofmath.org/wiki/Pauli_matrices)
- Autonne, 1902: [The polar decomposition](https://core.ac.uk/display/24312880)
- Euler, 1775 (printed later): [Euler's rotation theorem](https://en.wikipedia.org/wiki/Euler%27s_rotation_theorem)

Checked while Unit 1 was built:

- *Sesqui*, "one and a half", and the physicists' bar on the first vector, from Dirac's notation: [Sesquilinear form](https://en.wikipedia.org/wiki/Sesquilinear_form)
- Von Neumann, 1927, and the name Hilbert space: [Von Neumann's 1927 trilogy](https://arxiv.org/pdf/2406.02149), [Landsman's survey](https://arxiv.org/pdf/1911.06630)
- Gauss, 1805, on Pallas and Juno; Cooley and Tukey, 1965: [Fast Fourier transform](https://en.wikipedia.org/wiki/Fast_Fourier_transform)
- Its use on sound, radio and pictures: [Discrete Fourier transform](https://en.wikipedia.org/wiki/Discrete_Fourier_transform)

Who first said *unitary* and *normal* could not be confirmed, so no card claims it.

## Building it

- **One Unit at a time,** as with Chapter 8: code, `VERSIONS`, tests against `test/oracle.js`, `make check`, a browser check of every kind at 375 px and on desktop, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first,** all in Unit 1:
  - the `i` key: `complex: true` in `js/ui.js`, `S.cx` and `S.sameComplex` in `js/core.js`, with tests for every way of typing a number, and for half-typed ones such as `3+`
  - exact complex arithmetic on pairs of whole numbers: products, bars, matrices, determinants, and a neat way to print them (`−i`, not `0 − 1i`)
  - whole unitary frames: *U* times a whole number with columns of equal length, from (1, *i*), (1, 2*i*, 2) and their like, varied by swaps and by the factors ±1, ±*i*
  - Hermitian matrices made backwards, from whole eigenvalues and orthogonal eigenvectors
- **For the oracle,** independent of those makers: complex determinants and products worked through real matrices of twice the size (*a* + *bi* as ‖*a* −*b*; *b* *a*‖), so it shares no code with the game's complex arithmetic; eigenvalues by putting them into the characteristic polynomial; **S** by squaring it and checking its corners.
- **`REVIEWS`** gains `R9.1`, `R9.2` and `R9.C`; `CHAPTERS` gains Chapter 9's pages, 247–272.
- **`GLOSSARY.md`** needs nothing new.
- **Nothing in the save format changes.**

## Decisions

- **Four Lessons, 88 stars.** The book has only four sections here. Splitting §9.1 and §9.4 in two would reach 132, but much of that would be Chapter 7's and Chapter 8's puzzles again with complex numbers.
- **An `i` key,** and not two boxes for each number. It keeps answers as one would write them, and lets a vector of *C*<sub>3</sub> fit.
- **The Problems on square roots and on SQ go into §9.3,** where the eigenvectors they need are fresh. They are the most used ideas of the chapter today.
- **The bar stays on the second vector,** as in the book.
