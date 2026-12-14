# How the built chapters compare with the book

Checked on 2026-12-14 against the scan in `library/math/Shilov_Linear_Algebra.pdf` (book page = PDF page − 12). The plans for Chapters 2–4 were written from the contents pages alone, before anyone read the book's text, so this compares what the game teaches in each Lesson with what the book's section actually says. Nothing here has been changed in the game yet.

**In short:** the section titles and pages are right, and the maths the game teaches is correct. Chapter 3 follows the book closely. Chapters 2 and 4 each have one real mismatch, where the game teaches a later section's idea, or swaps the book's words. Otherwise the differences are omissions, examples of the game's own, and Bosses that aren't the book's Problems.

## Must fix: the game says something the book contradicts

### 1. §2.5 and §2.6 swap the book's words — fixed 2026-12-14

| | The book | The game |
|---|---|---|
| **linear manifold** (§2.5) | the *span* L(**x**, **y**, …): every combination of the vectors, the smallest subspace holding them; its basis and dimension; a dependent vector can be dropped | **x**<sub>0</sub> + L, a shifted subspace |
| **hyperplane** (§2.6) | **x**<sub>0</sub> + L, a shifted subspace of *any* dimension: dimension 1 is a straight line, 2 a plane; example: the solutions of a nonhomogeneous system | a shifted subspace of dimension *n* − 1, given by one equation |

- So the game's §2.5 teaches the book's §2.6, and the book's §2.5 (span) lives in the game's §2.3 and §2.4. The game's §2.6 (one equation, through *n* points, intersections) is not in the book.
- The same swap carries on: §3.5 card 4 calls a system's solution set a "linear manifold"; the book (§3.53) calls it a hyperplane.
- **Fix:** rename and refill both Lessons: §2.5 "Linear Manifolds" becomes span, its basis and dimension; §2.6 "Hyperplanes" becomes **x**<sub>0</sub> + L of any dimension. Kind ids stay where a kind keeps its meaning (saved progress is keyed by id), and new kinds get new ids. §3.5's card changes one word.
- **Done:** §2.5 is now the span (`in-span`, `dim-span` from §2.3, `c25-smallest`, `c25-drop`, `c25-four`, `p25-drop`, `b25-basis`). The old §2.5 kinds are §2.6 under their old ids, reworded to hyperplane. The old §2.6 kinds (one equation, dimension n − 1) moved to §3.5 under their old ids.

### 2. §4.7 teaches §5.5 — fixed 2026-12-14

- The game's §4.7 card "A new basis", the kind `basis-change` and the Concept `c47-similar` teach *C*<sup>−1</sup>*AC* and the trace. The book's §4.7 has no change of basis: that is §5.5, written *P*<sup>−1</sup>*A*<sub>(*e*)</sub>*P*. The letter *C* is the game's own.
- The game's §4.7 card 3, (*AB*)<sup>−1</sup> = *B*<sup>−1</sup>*A*<sup>−1</sup>, isn't in the book either (true, and harmless).
- **Fix, two ways:** move the card, kind and Concept into §5.5 when Chapter 5 is built (renaming *C* to *P*), and give §4.7 the book's content instead (below); or keep them and let §5.5 link back. Moving means players lose that kind's stars from §4.7 unless `migrate` carries them over.
- **Done:** `basis-change` and `c47-similar` wait under `sec: '5.5'` with *P*; their stars still count (`builtKinds` in `js/ui.js` keeps kinds with stars earned). §4.7 gains the book's 4.72–4.74: cards on operators, powers and the space of matrices, the kind `powers` (Problem 11 at level 2) and the Concept `c47-dim`. `c49-count`'s versions no longer use *C*<sup>−1</sup>*AC*.

### 3. §2.3 teaches §5.3

- §2.3 card 7 and the kind `new-basis` change a vector's components to a new basis. The book's §2.3 has none of that; it is Chapter 5. Not wrong, but it means Chapter 5 starts half-taught. **Fix:** leave it (it's a fair use of components), or move it with item 2.

## Should fix: words that differ from the book

| Where | The book says | The game says |
|---|---|---|
| §2.7 | **range** and **null space (or kernel)**; epimorphism, monomorphism, isomorphism | "kernel and image" |
| §3.3 | the augmented matrix is *A*<sub>1</sub> | *B* |
| §4.1 | a form's coefficients are *l<sub>k</sub>* = *L*(**e**<sub>*k*</sub>) | *a<sub>k</sub>* (Chapter 5 will use *l* and λ, as the book does) |
| §4.5 | the transpose is written *A*′ | *A*ᵀ |

The game's §4.6 already says range *T*(*A*) and null space *N*(*A*), as the book does; only §2.7 differs.

## Content the game puts in a different section, or adds

- **§2.7:** the game states dim (null space) + dim (range) = *n*. The book proves it in §4.62, not §2.7.
- **§3.6:** the book finds rank by elementary operations on **columns** (permute, divide out a common factor, add a multiple of one column to another, delete a zero column or a combination of the others), down to a triangular form, with a worked 6 × 5 example. The game uses row operations and echelon form, plus bordering minors, which the book has only as Problem 11. The same rank either way.
- **§4.1:** card 4 and `form-null` (a form is zero on a hyperplane of dimension *n* − 1) aren't in the book's §4.1.
- **§4.2:** card 4, `c42-proj` and `b42-proj` (projection onto L<sub>1</sub> along L<sub>2</sub>): the book's only projection is in §4.72e, onto the span of the first *m* basis vectors. The game's *d*/*dx* on *P*<sub>2</sub> comes from Chapter 4's Problems 3 and 6, not the text.
- **§4.5:** card 4 (det *AB* = det *A* det *B*) is the book's §4.75.

## The book has it, the game doesn't

| § | Missing from the game |
|---|---|
| 2.1 | the book proves 0·**x** = **0** from 0**x** + 1**x** = (0 + 1)**x**; the game splits 0 = 0 + 0 (both valid) |
| 2.4 | dimension over a subspace (2.44), the complement (2.46), factor spaces K/L and dim K/L = *n* − *l* (2.48–2.49) |
| 2.7 | epimorphism, monomorphism, isomorphism by name; every *n*-dimensional space is isomorphic to *K<sub>n</sub>* (2.75) |
| 4.1 | linear forms of the second kind, on complex spaces (4.14–4.15) |
| 4.4 | the matrices that swap or add rows and columns: *B<sub>rs</sub>*, *C<sub>pq</sub>*, *E* + λ*B<sub>rs</sub>* (4.44) |
| 4.5 | multiplying block and quasi-diagonal matrices (4.51–4.52); the minors of a product (4.54, the Cauchy–Binet formula) |
| 4.6 | any null space and range whose dimensions add to *n* occur (4.64); rank *AB* ≥ *r<sub>A</sub>* + *r<sub>B</sub>* − *n* (4.66); left and right inverses (4.68–4.69) |
| 4.7 | the book's examples: similarity λ*E*, rotation, projection, diagonal operators (4.72); powers and *A*<sup>0</sup> = *E* (4.73); the space of *n* × *n* matrices has dimension *n*² (4.73b); a complex number as ‖α −β; β α‖ and the shift operator (4.74) |

## Bosses: the book's Problems that could replace them

Chapter 1's Bosses already are the book's Problems. In Chapters 2–4 only `b21-strange` is (Chapter 2, Problem 3). Problems that make fair whole-number Bosses:

| Chapter | Problem | Fits |
|---|---|---|
| 2 | 4: a determinant test for independence in *K<sub>n</sub>* | §2.2 |
| 2 | 9: the intersection and sum of two planes through the origin in *V*<sub>3</sub> | §2.4 |
| 2 | 13, 14: the smallest hyperplane holding two (three) given ones | §2.6 |
| 3 | 4: solve x<sub>1</sub>+⋯+x<sub>5</sub>=7, 3x<sub>1</sub>+2x<sub>2</sub>+x<sub>3</sub>+x<sub>4</sub>−3x<sub>5</sub>=−2, x<sub>2</sub>+2x<sub>3</sub>+2x<sub>4</sub>+6x<sub>5</sub>=23, 5x<sub>1</sub>+4x<sub>2</sub>+3x<sub>3</sub>+3x<sub>4</sub>−x<sub>5</sub>=12 | §3.4 |
| 3 | 5: λx+y+z=1, x+λy+z=λ, x+y+λz=λ²: the system for each λ | §3.3 |
| 3 | 8, 9: the normal fundamental system of Problem 4's homogeneous system, then its general solution | §3.5 |
| 3 | 10: rank and a basis minor of two given 5 × 6 and 5 × 5 matrices | §3.6 |
| 4 | 4: the matrix of the operator sending (0,0,1), (0,1,1), (1,1,1) to (2,3,5), (1,0,0), (0,1,−1) | §4.2 |
| 4 | 6: *D* and multiplication by *t* on polynomials: *DX* − *XD* | §4.3 (already a card) |
| 4 | 10: *AB* for ‖1 2 3; 2 4 6; 3 6 9‖ and ‖−1 −2 −4; −1 −2 −4; 1 2 4‖ (it is 0) | §4.4 |
| 4 | 11: the *n*th power of ‖1 1; 0 1‖ | §4.7 |
| 4 | 21: the inverses of ‖1 2; 2 5‖ and ‖1 2 −3; 0 1 2; 0 0 1‖ | §4.7 |
| 4 | 35: eigenvalues and eigenvectors of four given matrices | §4.9 |

## Not checked

- **Chapter 1's text.** Only its titles and pages were checked (it was asked for only as a plan). Its Bosses already cite the book's Problems.
- **Every Generated level and Concept, line by line.** This check compared each Lesson's cards, kinds and Bosses with the book's section. A kind whose idea is in the book was taken as matching without checking every level's wording.
