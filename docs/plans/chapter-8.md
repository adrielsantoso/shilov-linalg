# Chapter 8, Euclidean spaces: the plan

Drafted on 2026-12-19, with Lessons of Chapter 1's size from the start. All three Units and the Chapter review are built. Written from the book itself (the scan in `library/math/linear-algebra-shilov.pdf`, pp. 214–246, and its answers on pp. 370–373).

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 8.1 | Introduction | 214–215 | the book |
| 8.2 | Definition of a Euclidean Space | 215–216 | the book |
| 8.3 | Basic Metric Concepts | 216–222 | the book |
| 8.4 | Orthogonal Bases | 222 | the book |
| 8.5 | Perpendiculars | 223–226 | the book |
| 8.6 | The Orthogonalization Theorem (\*8.64, Legendre polynomials, is starred) | 226–230 | the book |
| 8.7 | The Gram Determinant | 230–234 | the book |
| 8.8 | Incompatible Systems and the Method of Least Squares | 234–237 | the book |
| 8.9 | Adjoint Operators and Isometry | 237–241 | the book |
| | Problems (43) | 241–246 | the book |

**The question of the chapter** (p. 214): a linear space has no lengths and no angles. What is the least we must add to get both, and how much of ordinary geometry comes back? The answer is one positive definite form, the scalar product, and all of it.

- **§8.1 has no Lesson.** It is two pages of motive with nothing to solve. §8.2's first card says its idea.
- **§8.64 is starred** and is built, like the earlier starred sections.
- **Every space here is real.** Chapter 9 does the complex case.
- **Bosses:** where a book Problem fits, the Boss is that Problem with numbers chosen for it, and the plan says "Problem *n*".

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| (*x*, *y*) | the scalar product | the same |
| \|*x*\| | the length of *x* | the same. The card says it isn't an absolute value |
| *R<sub>n</sub>* | rows of *n* real numbers with ξ<sub>1</sub>η<sub>1</sub> + ⋯ + ξ<sub>*n*</sub>η<sub>*n*</sub> | the same, called "the usual scalar product" |
| *R*<sub>2</sub>(*a*, *b*) | functions with the integral as scalar product | "functions on [*a*, *b*]", as *R*<sub>2</sub> looks like the plane |
| *f* = *g* + *h* | projection and perpendicular | the same |
| *G*(*x*<sub>1</sub>, …, *x<sub>k</sub>*) | the Gram determinant | the same. The matrix of a scalar product is *G* too, as in §7.6, and the Gram determinant is its determinant on the span |
| *V*[*x*<sub>1</sub>, …, *x<sub>k</sub>*] | volume | the same |
| **Q**′, *Q*′ | adjoint operator, transposed matrix | **Q**′ and *Q*ᵀ, as in §7.6 |
| *q*<sub>*i*</sub><sup>(*j*)</sup> in rows | an operator with images in its rows | images stay in the **columns**. For orthogonal matrices both rules hold, so nothing else changes |

**Slips in the book:**

- **8.34** opens with "when the inequality (8) reduces to an inequality"; *equality* is meant.
- **8.33** says the trinomial λ²(*x*, *x*) − 2λ(*x*, *y*) + (*y*, *y*) has "positive coefficients". Only the first needs to be positive, and only for *x* ≠ 0. `p83-schwarz` says so.
- **8.91** says the canonical coefficients of (*x*, *y*) are all 1 in any *orthogonal* basis. That needs an **orthonormal** one. The theorem after it says orthonormal, and `operator-type` level 3 is built on the difference.
- **8.93** has "an orthonormal matrix" for *orthogonal matrix*.
- **Problem 8b's** three vectors are dependent: *b*<sub>3</sub> = −4*b*<sub>1</sub> + 3*b*<sub>2</sub>. The answer is right, but 8.53's formula divides by *G* = 0. This is a trap worth keeping (`b85-dependent`).

**Words that differ elsewhere.** The Schwarz inequality is also called Cauchy–Schwarz or Cauchy–Bunyakovsky; the orthogonalization theorem is Gram–Schmidt. One card each says so, since the player will meet those names.

## What earlier chapters already cover, and what is missing

- **Already there:** symmetric and positive definite forms, and the corner test (§7.9); conjugate vectors (§7.4); Jacobi's method (§7.5); *f* = *g* + *h* for any form (§7.5); adjoints (§7.6); operators that keep a form (§7.7); eigenvectors (§4.9); linear manifolds and hyperplanes (§2.5–§2.6).
- **So Chapter 8 must not ask them again with a new name.** Its puzzles use what is new: lengths, angles, distances, nearest points, volumes and best fits.
- **Missing, and taught here:**
  - *Cosines.* One card lists 0°, 30°, 45°, 60°, 90°, 120°, 135°, 150° and 180°, and puzzles that want degrees use only these.
  - *Integrals.* One card gives the only rule needed: from −1 to 1, *t<sup>k</sup>* gives 2/(*k* + 1) for even *k* and 0 for odd *k*. Every integral in the chapter runs over [−1, 1].
  - *Scalar products over points:* (*p*, *q*) is the sum of *p*(*t*)*q*(*t*) over a few whole *t*. It is 8.84's own space, it gives whole numbers, and it needs no integral.
- **Left out on purpose:** integration by parts in 8.64 (`p86-least` proves what the polynomials are for instead), and Problems 25 and 38–40. Problem 35 appears only for two planes in *R*<sub>3</sub>.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Lengths and angles | §8.2, §8.3, §8.4 | `R8.1` |
| 2 | Dropping perpendiculars | §8.5, §8.6, §8.7 | `R8.2` |
| 3 | Best fits and rigid motions | §8.8, §8.9 | `R8.3` |
| | Chapter review | §8.2–§8.9 | `R8.C` |

- **Stars:** every Lesson has 22: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. The Units hold 66, 66 and 44, and Chapter 8 **176**, like Chapter 6, which also has eight Lessons. The game goes from 1190 to **1366**.
- **The rules in `chapter-2.md` to `chapter-7.md` apply:** a card before every idea, short cards, a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `VERSIONS.more` for each Concept, a `claim` and `slip` (or `fix`) for each Proof, and no card tables inside a question.
- **No square roots to type.** A puzzle asks for |*x*|² or picks vectors of whole length: (1, 2, 2), (2, 3, 6), (1, 1, 1, 1).
- **Fractions** are allowed (`fraction: true`) only where the idea needs them: cosines, integrals, altitudes, orthogonal matrices. Each such level is marked † below.
- **Checked by computer** (sympy, 2026-12-19): the numbers given below for the Bosses, the orthogonal polynomials and their norms, and the book's answers to Problems 5, 8, 13, 15, 18 and 20. The plan's 112 puzzle ids are all new to the game.

---

## Unit 1: Lengths and angles

### §8.2 Definition of a Euclidean Space (pp. 214–216)

The book: in ordinary space, lengths and angles can be read off the scalar product (8.1). So take any real space and *choose* a symmetric positive definite bilinear form on it: four laws (8.21). Examples: ordinary vectors, *R<sub>n</sub>*, functions with an integral (8.22).

**Cards (8)**

1. **One number measures both.** In the plane, ξ<sub>1</sub>η<sub>1</sub> + ξ<sub>2</sub>η<sub>2</sub> gives the square of a length when *y* = *x*, and 0 at a right angle.
2. **Four laws.** Commutative: (*x*, *y*) = (*y*, *x*). Distributive: (*x*, *y* + *z*) = (*x*, *y*) + (*x*, *z*). Numbers come out: (λ*x*, *y*) = λ(*x*, *y*). Positive: (*x*, *x*) > 0 unless *x* = 0.
3. **A Euclidean space** is a real space with one such product chosen. With none chosen it is called affine.
4. **The usual one** in *R<sub>n</sub>*: ξ<sub>1</sub>η<sub>1</sub> + ⋯ + ξ<sub>*n*</sub>η<sub>*n*</sub>.
5. **Not the only one.** Any positive definite matrix *G* gives one: ‖1 1; 1 2‖. Another choice is another unit of measure.
6. **Sums open up.** (2*x* + *y*, *x* − 3*y*) = 2(*x*, *x*) − 5(*x*, *y*) − 3(*y*, *y*).
7. **Functions over points.** (*p*, *q*) = *p*(−1)*q*(−1) + *p*(0)*q*(0) + *p*(1)*q*(1), for polynomials of degree ≤ 2. For degree 3 it fails: *t*³ − *t* is 0 at all three.
8. **Functions over an interval.** Add up *over all t* from −1 to 1, with an integral. The one rule: *t<sup>k</sup>* gives 2/(*k* + 1) for even *k*, and 0 for odd *k*.

**Terms:** scalar product (2), Euclidean space, affine space (3).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `dot-value`: Scalar products | the usual one, in *R*<sub>3</sub> or *R*<sub>4</sub> | with a given *G*, 2 × 2 | (α*x* + β*y*, γ*x* + δ*y*) from (*x*, *x*), (*x*, *y*), (*y*, *y*) |
| `scalar-or-not`: Is it a scalar product? | which formulas in *R*<sub>2</sub> are | which rules are, with the law that fails | which are on polynomials of a given degree, over given points |
| `scalar-matrix`: Choose the product | the matrix of the usual product in a basis *f*<sub>1</sub>, *f*<sub>2</sub> | (*x*, *y*) for *x*, *y* given by their components in that basis | the product in which two given vectors have length 1 and a right angle, det ±1 |
| `function-product`: Multiply two functions | over the points −1, 0, 1 | over [−1, 1] † | the *k* that makes (*p* + *k*, *q*) = 0 over [−1, 1] † |

- **Concept** `c82-laws`, **Problems 1 and 2**: |*x*||*y*| is no scalar product. Which law fails? Other version: with the cube of the cosine.
- **Concept** `c82-twice`, **Problem 3**: twice a scalar product is one; its negative isn't.
- **Concept** `c82-all`: (*x*, *y*) = 0 for every *y*. What is *x*?
- **Concept** `c82-points`: how many points does a product on polynomials of degree ≤ 3 need at least? Four.
- **Proof** `p82-second` (`proofOrder`, 5 lines): (*x*, α*y* + β*z*) = α(*x*, *y*) + β(*x*, *z*), from the four laws by name.
- **Proof** `p82-equal` (`proofOrder`, 4 lines): if (*x*, *z*) = (*y*, *z*) for every *z*, then *x* = *y*. Take *z* = *x* − *y*.
- **Proof** `p82-sum` (`proofLine`, 4 lines): the sum of two scalar products is one. The wrong line says the same of their difference.
- **Boss** `b82-moments`: *p* = *a* + *bt* + *ct*² over [−1, 1], from its products with 1, *t* and *t*². For 12, 2 and 20/3: 1, 3, 15.
- **Boss** `b82-vanish`: over the points −1, 1, 2 the rule isn't a scalar product for degree ≤ 3. Find the cubic *t*³ + *pt*² + *qt* + *r* with (*x*, *x*) = 0: −2, −1, 2.
- **Boss** `b82-frame`: (*f<sub>i</sub>*, *f<sub>k</sub>*) is known for *f*<sub>1</sub> = (1, 1) and *f*<sub>2</sub> = (1, 2): 3, 4, 6. Find the matrix in the basis *e*: 2, 0, 1.

### §8.3 Basic Metric Concepts (pp. 216–222)

The book: length (8.31), multiplied by |λ| when the vector is multiplied by λ (8.32); the angle, which needs the Schwarz inequality (8.33), with equality only for collinear vectors (8.34); orthogonal vectors (8.35), their independence, and the orthogonal complement (8.36); Pythagoras (8.37); the triangle inequalities (8.38); Euclidean-isomorphic spaces (8.39, which the game teaches in §8.4, where orthonormal bases make it clear).

**Cards (9)**

1. **Length.** |*x*| = √(*x*, *x*). For (2, 3, 6): √49 = 7.
2. **Scaling.** |λ*x*| = |λ||*x*|. Divide *x* by its length and you have a unit vector.
3. **Angle.** cos φ = (*x*, *y*)/(|*x*||*y*|), between 0° and 180°, with the small table of cosines.
4. **The Schwarz inequality.** |(*x*, *y*)| ≤ |*x*||*y*|, so the cosine makes sense. Equality only when one is a multiple of the other.
5. **Orthogonal.** (*x*, *y*) = 0: a right angle. §7.4's conjugate vectors, for this form.
6. **Orthogonal and not 0 means independent.** So *R<sub>n</sub>* has room for at most *n* of them.
7. **Orthogonal to a subspace.** Check its basis; the rest follows. All such vectors form the **orthogonal complement**.
8. **Pythagoras.** If *x* and *y* are orthogonal, |*x* + *y*|² = |*x*|² + |*y*|², and the same for any number of them.
9. **The triangle.** ||*x*| − |*y*|| ≤ |*x* + *y*| ≤ |*x*| + |*y*|.

**Terms:** length, or norm for a function (1), unit vector (2), Schwarz inequality, also Cauchy–Schwarz (4), orthogonal (5), orthogonal complement (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `vector-length`: How long? | a whole length in *R*<sub>3</sub> or *R*<sub>4</sub> | \|*ax* + *by*\|² from \|*x*\|, \|*y*\|, (*x*, *y*) | \|*p*\|² for a polynomial over [−1, 1] † |
| `angle`: What angle? | in degrees, in *R*<sub>3</sub> or *R*<sub>4</sub> | its cosine † | in degrees, from \|*x*\|, \|*y*\| and \|*x* + *y*\| |
| `make-orthogonal`: A right angle | the *k* with (*x*, *y*) = 0 | a vector orthogonal to two given ones in *R*<sub>3</sub> (any multiple) | a vector *au* + *bv* of a plane, orthogonal to a given *w* (any multiple) |
| `pythagoras`: Right triangles | \|*x* + *y*\| for orthogonal *x*, *y* | \|*ax* + *by* + *cz*\| for three orthogonal vectors | \|*x* − *y*\|² and (*x*, *y*) from \|*x*\|, \|*y*\|, \|*x* + *y*\| |

- **Concept** `c83-schwarz`: |*x*| = 3 and |*y*| = 5. Which value of (*x*, *y*) is impossible? Other version: the same for |*x* + *y*|.
- **Concept** `c83-equal`: (*x*, *y*) = −|*x*||*y*|. What do *x* and *y* look like?
- **Concept** `c83-room`: five nonzero vectors in *R*<sub>4</sub>, each orthogonal to the others? No.
- **Concept** `c83-measure`: can *x* and *y* be orthogonal for one scalar product and not for another? Yes.
- **Proof** `p83-schwarz` (`proofOrder`, 5 lines): (λ*x* − *y*, λ*x* − *y*) ≥ 0 for every λ, so the discriminant isn't positive.
- **Proof** `p83-independent` (`proofOrder`, 4 lines): card 6.
- **Proof** `p83-triangle`, with **Problem 6** as its version for functions (`proofLine`, 5 lines). The wrong line puts |*x*||*y*| in place of 2|*x*||*y*|.
- **Boss** `b83-tetrahedron`, **Problem 4**: a regular tetrahedron with edges *a*. From one corner, (*e<sub>i</sub>*, *e<sub>k</sub>*) = *a*²/2. Find the angle between opposite edges and |*e*<sub>1</sub> + *e*<sub>2</sub> + *e*<sub>3</sub>|². For *a* = 2: 90° and 24.
- **Boss** `b83-functions`, **Problem 5**: the three angles of the triangle 1, *ct*, 1 − *ct* over [−1, 1]. 90°, 60°, 30° for *c* = 1 (the book), with the last two swapped for *c* = 3.
- **Boss** `b83-diagonal`, after **Problem 7**: in *R*<sub>12</sub>, how many of *x*'s twelve entries are 1, the others 0, if *x* makes 60° with (1, 1, …, 1)? cos² = *k*/12, so 3. Then the *n* in which an axis makes 60° with the diagonal: 4.

### §8.4 Orthogonal Bases (p. 222)

The book: there is always a basis of orthogonal vectors, since the form (*x*, *y*) has a canonical basis (8.41). Dividing by the lengths makes it orthonormal; then ξ<sub>*j*</sub> = (*x*, *e<sub>j</sub>*), and scalar products are sums of products of components (8.42). The game adds 8.39 here.

**Cards (8)**

1. **There is always one.** A canonical basis of the form (*x*, *y*) is a basis of orthogonal vectors.
2. **Orthonormal:** orthogonal, and every length 1. (1, 2, 2), (2, 1, −2), (2, −2, 1), each divided by 3.
3. **Components for free.** In an orthonormal basis ξ<sub>*j*</sub> = (*x*, *e<sub>j</sub>*). No system to solve.
4. **Only orthogonal?** Divide once: ξ<sub>*j*</sub> = (*x*, *f<sub>j</sub>*)/(*f<sub>j</sub>*, *f<sub>j</sub>*).
5. **Products from components.** Orthonormal: (*x*, *y*) = Σξ<sub>*j*</sub>η<sub>*j*</sub> and |*x*|² = Σξ<sub>*j*</sub>².
6. **Orthogonal only:** each term is multiplied by |*f<sub>j</sub>*|².
7. **Polynomials too.** Over the points −2, −1, 0, 1, 2: 1, *t*, *t*² − 2 are orthogonal, with |·|² = 5, 10, 14.
8. **One geometry for each *n*.** Send one orthonormal basis to another: lengths and angles are kept. So every theorem about *R<sub>n</sub>* holds in every *n*-dimensional Euclidean space.

**Terms:** orthonormal (2), Fourier coefficients, the book's name for such components (3), Euclidean-isomorphic (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `ortho-components`: Components for free | one, in an orthonormal basis with thirds | all three, in an orthogonal basis of *R*<sub>3</sub> | a polynomial in 1, *t*, *t*² − 2 over five points |
| `ortho-product`: Measure by components | (*x*, *y*) and \|*x*\|², orthonormal | the same, orthogonal, with the lengths given | the positive component missing from a known \|*x*\| |
| `ortho-complete`: The last vector | the *k* and *m* that make three vectors orthogonal | the third vector in *R*<sub>3</sub>, with the same length as the other two | the fourth in *R*<sub>4</sub> (any multiple) |
| `which-basis`: Orthogonal or not? | which lists are orthogonal bases of *R*<sub>3</sub> | which become orthonormal when divided by one number | which lists of polynomials are orthogonal over given points |

- **Concept** `c84-free`: why ξ<sub>1</sub> = (*x*, *e*<sub>1</sub>) fails in the basis (1, 0), (1, 1).
- **Concept** `c84-double`: each *f<sub>j</sub>* is made twice as long. What happens to the components, and to (*x*, *f<sub>j</sub>*)?
- **Concept** `c84-same`: *R*<sub>3</sub> with the usual product and polynomials of degree ≤ 2 over [−1, 1]: is there a map that keeps all lengths and angles? Yes, both have dimension 3.
- **Concept** `c84-flip`: changing the sign of one vector leaves an orthonormal basis orthonormal; adding two of them doesn't.
- **Proof** `p84-components` (`proofOrder`, 4 lines): card 4.
- **Proof** `p84-product` (`proofOrder`, 4 lines): card 5.
- **Proof** `p84-zero` (`proofNext`): a vector orthogonal to every basis vector is 0.
- **Boss** `b84-rebuild`: *x* from its products 9, −9, 18 with (1, 2, 2), (2, 1, −2), (2, −2, 1): (3, −3, 6).
- **Boss** `b84-missing`: |*x*|² = 54, and its products with the first two of those are 9 and 9. The third is positive: 18. Sometimes four vectors of *R*<sub>4</sub>.
- **Boss** `b84-polynomial`: *p* from its products 2, 2, 8 with 1, *t*, 3*t*² − 1 over [−1, 1], whose |·|² are 2, 2/3, 8/5 (given). *p* = 15*t*² + 3*t* − 4 and |*p*|² = 48.

---

## Unit 2: Dropping perpendiculars

### §8.5 Perpendiculars (pp. 223–226)

The book: *f* = *g* + *h* with *g* in **R**′ and *h* orthogonal to it, in one way only (8.51); |*f*|² = |*g*|² + |*h*|² and Bessel's inequality (8.52); finding *g* from any basis of **R**′ (8.53); the same for a hyperplane (8.54).

§7.5 split a vector for any form. New here: the split measures the shortest distance.

**Cards (9)**

1. **Foot and perpendicular.** *f* = *g* + *h*: *g* in the subspace, *h* orthogonal to it. *g* is the projection of *f*.
2. **Onto a line.** *g* = ((*f*, *u*)/(*u*, *u*))*u*.
3. **Onto a plane with an orthogonal basis.** Add the projections onto its two vectors.
4. **With any basis.** *g* = β<sub>1</sub>*b*<sub>1</sub> + β<sub>2</sub>*b*<sub>2</sub>; *h* orthogonal to each *b* gives two equations.
5. **Pythagoras.** |*f*|² = |*g*|² + |*h*|², so 0 ≤ |*h*| ≤ |*f*|.
6. **The nearest point.** No vector of the subspace is nearer to *f* than *g*.
7. **Bessel's inequality.** With an orthonormal *e*<sub>1</sub>, …, *e<sub>k</sub>*: (*f*, *e*<sub>1</sub>)² + ⋯ + (*f*, *e<sub>k</sub>*)² ≤ |*f*|².
8. **Two halves.** The complement of a *k*-dimensional subspace has dimension *n* − *k*. Sometimes it is easier to project onto that and subtract.
9. **Off the origin.** For a line or plane through *f*<sub>0</sub>, subtract *f*<sub>0</sub>, project, and add it back.

**Terms:** projection, perpendicular (1), Bessel's inequality (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `project`: Find the foot | *g* on a line in *R*<sub>3</sub> | *g* on a plane with an orthogonal basis | β<sub>1</sub>, β<sub>2</sub> for a plane in *R*<sub>4</sub>, any basis |
| `perp-length`: How far? | \|*h*\|² from a line, whole | \|*h*\|² from a plane in *R*<sub>4</sub> | the distance from a point to the plane *b*·ξ = *c*, \|*b*\| whole |
| `complement`: The other half | its dimension, from a list of vectors that may be dependent | *g* on the plane *b*·ξ = 0, by subtracting | *g* on the solutions of two equations in *R*<sub>4</sub> |
| `foot`: Off the origin | the point of a plane *b*·ξ = *c* nearest the origin (**Problem 11**) | the point nearest a given *f* | the *t* of the nearest point on a line *a* + *tu* |

- **Concept** `c85-ends`: |*h*| = 0, and |*h*| = |*f*|: what does each say of *f*?
- **Concept** `c85-angle`, **Problem 9**: which vector of the subspace makes the smallest angle with *f*? *g*, if it isn't 0.
- **Concept** `c85-spread`, **Problem 14**: a plane and a line in *R*<sub>3</sub>: some unit vector of the plane is orthogonal to the line, so its perpendicular has length 1.
- **Concept** `c85-twice`: project the projection. Nothing changes.
- **Proof** `p85-unique` (`proofOrder`, 4 lines): there is only one such *g* and *h*.
- **Proof** `p85-nearest` (`proofOrder`, 5 lines): card 6. *f* − *g*′ = *h* + (*g* − *g*′), then Pythagoras.
- **Proof** `p85-tenth`, **Problem 10** (`proofLine`, 4 lines): a vector of **R**′ orthogonal to *g* is orthogonal to *f*. The wrong line says it is orthogonal to all of **R**′.
- **Boss** `b85-four`, **Problem 8a** with new numbers: *h* for a plane in *R*<sub>4</sub>. The book's: *g* = (3, 1, −1, −2), *h* = (2, 1, −1, 4).
- **Boss** `b85-dependent`, **Problem 8b**: three vectors that span only a plane, so the three equations don't have one solution. Find *g*. The book's: (1, 7, 3, 3).
- **Boss** `b85-lines`: two lines in *R*<sub>3</sub> that don't meet. Where are they closest, and how far apart, squared? For *s*(1, 1, 0) and (5, −1, 0) + *t*(0, 1, 1): *s* = 3, *t* = 2 and 12.

### §8.6 The Orthogonalization Theorem (pp. 226–230)

The book: from *x*<sub>1</sub>, *x*<sub>2</sub>, … make *y*<sub>1</sub>, *y*<sub>2</sub>, …, each orthogonal to all before, with the same spans (8.61). A *y* is 0 exactly when its *x* depends on the earlier ones (8.62). The *y*'s are fixed up to a factor (8.63). From 1, *t*, *t*², … on [−1, 1] come the Legendre polynomials (8.64).

§7.5 did this with unknown coefficients and corner minors. Here the *y*'s already found do the work, so nothing needs solving.

**Cards (9)**

1. **Keep the first.** *y*<sub>1</sub> = *x*<sub>1</sub>.
2. **Take off the projection.** *y*<sub>2</sub> = *x*<sub>2</sub> − ((*x*<sub>2</sub>, *y*<sub>1</sub>)/(*y*<sub>1</sub>, *y*<sub>1</sub>))*y*<sub>1</sub>.
3. **And again.** *y*<sub>3</sub> = *x*<sub>3</sub> minus its projections onto *y*<sub>1</sub> and *y*<sub>2</sub>, the *y*'s and not the *x*'s. Also called the Gram–Schmidt process.
4. **The same spans.** *y*<sub>1</sub>, …, *y<sub>k</sub>* span what *x*<sub>1</sub>, …, *x<sub>k</sub>* span, at every *k*.
5. **A zero tells you something.** *y<sub>k</sub>* = 0 exactly when *x<sub>k</sub>* depends on the vectors before it. Skip it and go on.
6. **Free factors.** Multiply any *y* by a number to clear fractions. Nothing else can change.
7. **Polynomials.** From 1, *t*, *t*², *t*³ on [−1, 1]: 1, *t*, *t*² − 1/3, *t*³ − (3/5)*t*.
8. **Legendre polynomials.** The same ones, scaled to be 1 at *t* = 1: *P*<sub>2</sub> = (3*t*² − 1)/2, *P*<sub>3</sub> = (5*t*³ − 3*t*)/2.
9. **Rodrigues's formula.** *P<sub>n</sub>* is the *n*th derivative of (*t*² − 1)<sup>*n*</sup>, divided by 2<sup>*n*</sup>*n*!. Shown for *n* = 2: 12*t*² − 4, divided by 8.

**Terms:** orthogonalization, also Gram–Schmidt (3), Legendre polynomials (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `orthogonalize`: One after another | the number taken off in *y*<sub>2</sub> | *y*<sub>2</sub>, whole | *y*<sub>3</sub>, from *x*<sub>1</sub>, *x*<sub>2</sub>, *x*<sub>3</sub>, whole |
| `ortho-zero`: When a vector vanishes | which *y* is 0 (**Problem 12**) | how many of five *y*'s aren't 0 | the *k* in *x*<sub>3</sub> that makes *y*<sub>3</sub> = 0 |
| `ortho-poly`: Orthogonal polynomials | the *c* in a multiple *at*² + *c* or *at*³ + *ct*, over [−1, 1] | *t*² + *at* + *b*, over whole points | the fourth one, *t*³ + *kt*, over symmetric points † |
| `legendre`: Legendre polynomials | *P*<sub>2</sub> or *P*<sub>3</sub> at an odd *t* (always whole) | *t*² or *t*³ in terms of the *P*'s † | *P*<sub>4</sub> or *P*<sub>5</sub> at an odd *t*, step by step from the recurrence (given) |

- **Concept** `c86-order`: take the *x*'s in another order. Are the *y*'s the same? No, but they span the same space in the end.
- **Concept** `c86-shorter`: can *y*<sub>2</sub> be longer than *x*<sub>2</sub>? Never; equal only when *x*<sub>2</sub> is already orthogonal to *x*<sub>1</sub>.
- **Concept** `c86-parity`, **Problem 16**: *P<sub>n</sub>*(−1) is 1 for even *n* and −1 for odd *n*.
- **Concept** `c86-choice`: which of these could also serve as *y*<sub>3</sub>? Only multiples of it.
- **Proof** `p86-step` (`proofOrder`, 5 lines): *y*<sub>*k*+1</sub> is orthogonal to the earlier ones, and the spans agree.
- **Proof** `p86-factor` (`proofLine`, 4 lines, 8.63): any other such system differs only by factors. The wrong line skips that *z* is orthogonal to the earlier span.
- **Proof** `p86-least`, **Problem 19** (`proofOrder`, 5 lines): of all *t<sup>n</sup>* + lower terms, the orthogonal one has the smallest norm.
- **Boss** `b86-four`, **Problem 13** with smaller numbers: from (1, 1, 1, 1), (4, 2, 2, 0), (3, 1, −1, 5) find the last vector: (2, −1, −3, 2). Any multiple is accepted.
- **Boss** `b86-next`, **Problems 17 and 18**: *tP*<sub>*n*−1</sub> = α*P<sub>n</sub>* + β*P*<sub>*n*−2</sub>. Find α and β. For *n* = 3: 3/5 and 2/5. The sum is 1, since every *P* is 1 at 1. †
- **Boss** `b86-best`, **Problems 15, 19 and 20**: the *t*³ + *bt*² + *ct* + *d* of least norm on [−1, 1], and that norm squared. Or the same for degree 2, with any whole leading coefficient. *P*<sub>3</sub>'s leading coefficient is 5/2 and |*P*<sub>3</sub>|² = 2/7 (given): *t*³ − (3/5)*t* and 8/175. †

### §8.7 The Gram Determinant (pp. 230–234)

The book: *G*(*x*<sub>1</sub>, …, *x<sub>k</sub>*) = |*y*<sub>1</sub>|²⋯|*y<sub>k</sub>*|², so it is 0 for dependent vectors, positive otherwise, and at most |*x*<sub>1</sub>|²⋯|*x<sub>k</sub>*|² (8.71). It is the square of the volume (8.72), which is the sum of the squares of all minors of order *k* (8.73), or |det| when *k* = *n* (8.74). Hadamard's inequality (8.75).

**Cards (9)**

1. **The Gram determinant.** All the scalar products of *x*<sub>1</sub>, …, *x<sub>k</sub>* in one table.
2. **Orthogonalizing doesn't change it.** Taking a multiple of *x*<sub>1</sub> from *x*<sub>2</sub> is one column step and one row step. So *G* = |*y*<sub>1</sub>|²⋯|*y<sub>k</sub>*|².
3. **What it tells.** 0 for dependent vectors, positive for independent ones.
4. **Area.** Base times altitude: |*x*<sub>1</sub>||*y*<sub>2</sub>|. So area² = *G*(*x*<sub>1</sub>, *x*<sub>2</sub>).
5. **Volume.** Base times altitude again, in any dimension: *V*² = *G*.
6. **An altitude** is a ratio: |*y<sub>k</sub>*|² = *G*(*x*<sub>1</sub>, …, *x<sub>k</sub>*)/*G*(*x*<sub>1</sub>, …, *x*<sub>*k*−1</sub>).
7. **Or use minors.** Two rows in *R*<sub>3</sub>: the area squared is the sum of the squares of the three 2 × 2 minors. (3, 0, −1) and (0, 2, −1) have minors 6, −3, 2, so the area is 7.
8. **As many vectors as dimensions:** the volume is |det|.
9. **Hadamard's inequality.** det² ≤ the product of the rows' |·|², with equality only for orthogonal rows.

**Terms:** Gram determinant (1), altitude (4), *k*-dimensional volume (5), Hadamard's inequality (9). The book's "hyperparallelepiped" is called a *box* after card 5.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `gram`: The Gram determinant | of two vectors | of three vectors in *R*<sub>3</sub> or *R*<sub>4</sub> | of *ax* + *by*, *cx* + *dy*, from *G*(*x*, *y*) |
| `volume`: Area and volume | a whole area in *R*<sub>3</sub> | a volume in *R*<sub>3</sub> | a volume after an operator, \|det **A**\| times the old one (**Problem 21**) |
| `altitude`: Base and altitude | the altitude squared of a parallelogram † | the altitude of a box in *R*<sub>3</sub>, with a base of whole area | the distance from a point to the plane through three points |
| `hadamard`: The largest determinant | the bound on det² from the rows | the greatest \|det\| for rows of given lengths | three missing entries that make the rows of a 3 × 3 orthogonal and reach the bound |

- **Concept** `c87-possible`: which number can't be a Gram determinant? A negative one. Other version: |*x*| = 2, |*y*| = 3: which can't be *G*(*x*, *y*)? Anything above 36.
- **Concept** `c87-distort`, **Problems 21 and 22**: **A** multiplies every volume by |det **A**|, so **AB** multiplies it by the product.
- **Concept** `c87-base`, **Problem 23**: add a vector to the base. The altitude can only shrink.
- **Concept** `c87-faces`, **Problem 24**: the faces of a box in *R*<sub>3</sub> have areas 6, 8 and 12. What is the largest volume? √(6·8·12) = 24.
- **Proof** `p87-gram` (`proofOrder`, 5 lines): card 2, for three vectors.
- **Proof** `p87-area` (`proofOrder`, 4 lines): *G*(*x*, *y*) = |*x*|²|*y*|²(1 − cos²φ), so *G* ≥ 0 is the Schwarz inequality.
- **Proof** `p87-hadamard` (`proofLine`, 5 lines, 8.75). The wrong line claims |*y<sub>k</sub>*| = |*x<sub>k</sub>*|.
- **Boss** `b87-shadow`, **Problems 35–37** for a plane in *R*<sub>3</sub>: the parallelogram on (3, 0, −1), (0, 2, −1) and its shadow on the ξ<sub>1</sub>ξ<sub>2</sub> plane. The two areas and the cosine of the angle between the planes: 7, 6 and 6/7. †
- **Boss** `b87-signs`, **Problem 26**: entries ±1, order 4. Three rows are given; find a fourth that makes |det| as large as possible. From (1, 1, 1, 1), (−1, 1, −1, 1), (−1, −1, 1, 1): ±(1, −1, −1, 1) and 16.
- **Boss** `b87-minors`, **Problems 41 and 42**: det ‖(*x<sub>i</sub>*, *y<sub>k</sub>*)‖ two ways, the second as the sum of products of matching minors; the player finds the three products and the sum. For *x* = (1, 0, 2), (0, 1, 1) and *y* = (1, 1, 0), (2, 0, 1): −3.

---

## Unit 3: Best fits and rigid motions

### §8.8 Incompatible Systems and the Method of Least Squares (pp. 234–237)

The book: when a system has no solution, look for the numbers that miss by least, measured by δ² = Σ(γ<sub>*j*</sub> − *b<sub>j</sub>*)² (8.81). The columns span a subspace, and the answer is the projection of *b* onto it (8.82). δ² = *G*(*a*<sub>1</sub>, …, *a<sub>m</sub>*, *b*)/*G*(*a*<sub>1</sub>, …, *a<sub>m</sub>*) (8.83). Fitting polynomials to values at given points (8.84).

**Cards (9)**, with one more on Ceres, Legendre and Gauss:

1. **No solution, so come close.** *x* = 1, *x* = 2, *x* = 6. The misses at *x* = 3 are 2, 1, −3, and δ² = 4 + 1 + 9 = 14, the least possible.
2. **Columns are vectors.** The left sides make ξ<sub>1</sub>*a*<sub>1</sub> + ξ<sub>2</sub>*a*<sub>2</sub>, a vector of a plane. We want the one nearest *b*.
3. **So project.** The miss must be orthogonal to every column.
4. **The equations.** *A*ᵀ*Ax* = *A*ᵀ*b*. One row for each unknown.
5. **How far off.** δ² = |*b*|² − |*y*|², where *y* is the projection. Or a ratio of Gram determinants.
6. **Fitting a line.** Measurements at *t*<sub>1</sub>, …, *t<sub>n</sub>*: the columns are 1 and *t*.
7. **Centre the *t*'s.** If they add up to 0, the columns are orthogonal and each number comes by itself.
8. **Parabolas.** One more column, *t*². Over −2, …, 2, use 1, *t*, *t*² − 2 and it stays orthogonal.

**Terms:** least squares, mean square deviation δ² (1).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `least-one`: One unknown | the best *x* for equations *a<sub>j</sub>x* = *b<sub>j</sub>* | δ² for it | the *b*<sub>3</sub> that makes a given *x* the best |
| `least-two`: Two unknowns | four of the numbers in *A*ᵀ*Ax* = *A*ᵀ*b* (the last right side is given) | the best *x*, 3 × 2 | the best *x* and δ², 4 × 2 |
| `fit-line`: The best line | centred *t*'s | any *t*'s | a missing measurement, from the line that fits best |
| `fit-poly`: The best polynomial | the best constant, and δ² | the parabola's *t*² term, over five points | the whole parabola |

- **Concept** `c88-zero`: δ² = 0. What does it say about the system?
- **Concept** `c88-misses`: a line is fitted. What do the misses add up to? 0: they are orthogonal to the column of ones.
- **Concept** `c88-dependent`: the columns are dependent. There are many best *x*, but only one *y*.
- **Concept** `c88-through`: five points, and a polynomial of degree 4. What is δ²?
- **Proof** `p88-normal` (`proofOrder`, 4 lines): the best *x* solves *A*ᵀ*Ax* = *A*ᵀ*b*.
- **Proof** `p88-solvable` (`proofOrder`, 5 lines): *A*ᵀ*Ax* = 0 only when *Ax* = 0, because (*Ax*, *Ax*) = 0. So independent columns give one answer.
- **Proof** `p88-deviation` (`proofLine`, 4 lines): δ² = |*b*|² − |*y*|². The wrong line says (*b*, *y*) = 0 in place of |*y*|².
- **Boss** `b88-four`, 8.81's example with a constant added, so that it isn't `least-two` again: *b* = *c* + *x*<sub>1</sub>*a*<sub>1</sub> + *x*<sub>2</sub>*a*<sub>2</sub> from four measurements, where the *a*<sub>1</sub> and the *a*<sub>2</sub> add up to 0, so *c* comes by itself.
- **Boss** `b88-gram`: δ² without the solution, for 3 equations in 2 unknowns: det² over *G*. For columns (1, 1, 0), (0, 1, 1) and *b* = (1, 2, 4): 9/3 = 3.
- **Boss** `b88-parabola`, 8.84: values 1, 2, 0, 0, 7 at −2, …, 2. The parabola *t*² + *t* and δ² = 10. The Boss asks for the parabola's value at another *t*, and δ².

### §8.9 Adjoint Operators and Isometry (pp. 237–241)

The book: in an orthonormal basis the adjoint's matrix is the transpose (8.91). Symmetric, antisymmetric and normal operators (8.92). Isometric operators and orthogonal matrices (8.93); orthogonal changes of basis (8.94); completing orthonormal rows to an orthogonal matrix (8.95). A symmetric operator has an orthogonal basis of eigenvectors (8.96).

**Cards (9)**

1. **The adjoint again.** (**A***x*, *y*) = (*x*, **A**′*y*), now for the scalar product. In an **orthonormal** basis its matrix is *A*ᵀ; in others it isn't.
2. **Three classes.** Symmetric: **A**′ = **A**. Antisymmetric: **A**′ = −**A**. Normal: **A**′**A** = **AA**′, which includes both.
3. **Isometric.** (**Q***x*, **Q***y*) = (*x*, *y*): every length and angle stays. Keeping every length is enough.
4. **Orthogonal matrix.** *Q*ᵀ*Q* = *E*: columns of length 1, orthogonal to each other. Then the rows are too.
5. **The inverse is the transpose.** So *Qx* = *b* is solved by *x* = *Q*ᵀ*b*.
6. **Finish the matrix.** Some orthonormal columns can always be completed to an orthogonal matrix.
7. **Symmetric operators keep both halves.** If **R**′ is invariant, so is its complement.
8. **A basis of eigenvectors.** A symmetric operator always has an orthogonal one, and all its roots are real.
9. **Why it helps.** With such a basis, **A***x* = Σλ<sub>*j*</sub>((*x*, *f<sub>j</sub>*)/(*f<sub>j</sub>*, *f<sub>j</sub>*))*f<sub>j</sub>*.

**Terms:** symmetric, antisymmetric, normal operator (2), isometric (3), orthogonal matrix (4). Card 4 warns that "orthogonal" asks for length 1 as well.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `orthogonal-matrix`: Orthogonal matrices | a missing entry of 3*Q* or 7*Q* | a missing column (both signs) | *x* from *Qx* = *b* |
| `operator-type`: Which class? | pick the antisymmetric, isometric or normal ones among four | the *k* and *m* that make a 2 × 2 normal, not symmetric | **A**′ in a basis that is orthogonal but not orthonormal |
| `sym-eigen`: Symmetric operators | both eigenvalues, 2 × 2 | the third eigenvector from the other two (any multiple) | **A***x* from the eigenvectors and eigenvalues, no matrix given |
| `isometry-image`: Rigid motions | \|α**Q***x* + β**Q***y*\|² from *x* and *y* | the mirror image of *x* in the plane orthogonal to *u* | **Q***x* from the images of two orthogonal vectors of a plane |

- **Concept** `c89-transpose`, **Problem 28**: in an orthogonal matrix of determinant 1, which number equals the cofactor of *a<sub>ik</sub>*? *a<sub>ik</sub>* itself. Other version, **Problem 29**: the squares of the 2 × 2 minors in two rows add up to 1.
- **Concept** `c89-range`, **Problem 27**: the image of **A** is the complement of the kernel of **A**′. Asked as dimensions, and as "when can **A***x* = *b* be solved?".
- **Concept** `c89-right`, **Problem 31**: which matrices keep every right angle? A number times an orthogonal matrix.
- **Concept** `c89-volume`, **Problems 32 and 33**: in *R*<sub>3</sub>, keeping every area makes **Q** isometric; keeping every volume doesn't: ‖1 1 0; 0 1 0; 0 0 1‖. Other version, **Problem 43**: if (**Q** − **E**)³ = 0 and **Q** is isometric, then **Q** = **E**.
- **Proof** `p89-lengths`, **Problem 30** (`proofOrder`, 5 lines): an operator that keeps every length is isometric.
- **Proof** `p89-halves` (`proofOrder`, 5 lines): card 7.
- **Proof** `p89-plane` (`proofLine`, 5 lines, 8.96b): a symmetric operator in the plane has an eigenvector. The wrong line has (*a*<sub>11</sub> + *a*<sub>22</sub>)² in place of (*a*<sub>11</sub> − *a*<sub>22</sub>)².
- **Boss** `b89-axes`: a symmetric 3 × 3 and two of its eigenvectors. Find all three eigenvalues, the last from the third eigenvector or the trace. For ‖2 2 0; 2 1 2; 0 2 0‖ with (2, 2, 1) and (−2, 1, 2): 4, 1, −2.
- **Boss** `b89-match`, **Problem 34**: an isometric **Q** takes *x*<sub>1</sub> = (1, 2, 2) to (3, 0, 0) and *x*<sub>2</sub> = (1, 0, 1) to (*p*, *q*, 0) with *q* > 0. Find *p* and *q*, from the scalar products: 1 and 1. Then **Q**(2*x*<sub>1</sub> − 3*x*<sub>2</sub>): (3, −3, 0).
- **Boss** `b89-axis`, a classic: a rotation of *R*<sub>3</sub> keeps one line. Find a vector on it. For ⅓‖2 −1 2; 2 2 −1; −1 2 2‖: (1, 1, 1). Any multiple is accepted.

---

## Chapter review

`R8.C` covers §8.2–§8.9 and needs `R8.3`. It opens Chapter 9, once that has a Lesson.

**The Problems, 39 of 43:**

| Problem | Where | Problem | Where |
|---|---|---|---|
| 1, 2 | `c82-laws` | 21, 22 | `c87-distort`, `volume` |
| 3 | `c82-twice` | 23 | `c87-base` |
| 4 | `b83-tetrahedron` | 24 | `c87-faces` |
| 5 | `b83-functions` | 25 | left out |
| 6 | `p83-triangle` | 26 | `b87-signs` |
| 7 | `b83-diagonal` | 27 | `c89-range` |
| 8 | `b85-four`, `b85-dependent` | 28, 29 | `c89-transpose` |
| 9 | `c85-angle` | 30 | `p89-lengths` |
| 10 | `p85-tenth` | 31 | `c89-right` |
| 11 | `foot` | 32, 33 | `c89-volume` |
| 12 | `ortho-zero` | 34 | `b89-match` |
| 13 | `b86-four` | 35–37 | `b87-shadow`, for planes in *R*<sub>3</sub> |
| 14 | `c85-spread` | 38–40 | left out |
| 15, 19, 20 | `b86-best`, `p86-least` | 41, 42 | `b87-minors` |
| 16 | `c86-parity` | 43 | `c89-volume` |
| 17, 18 | `b86-next` | | |

Problem 25 sharpens an inequality, and Problems 38–40 build the language of *k*-vectors. Neither gives the player a number to find.

## Building it

- **One Unit at a time,** as with Chapter 7: code, `VERSIONS`, tests against `test/oracle.js`, `make check`, a browser check of every kind at 375 px and on desktop, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first:**
  - whole orthogonal frames: 3 × 3 matrices whose columns are orthogonal with the same whole length (3, 7, 9), and 4 × 4 ones with length 2. Permuting and changing signs gives the variety; §8.4, §8.5, §8.7 and §8.9 all draw on them
  - projections made backwards: choose *g* in the subspace and *h* orthogonal to it, and give *f* = *g* + *h*, so every answer is whole
  - least squares made the same way: choose *x* and a miss orthogonal to the columns
  - polynomial products over points and over [−1, 1], exact, through the fractions the game already has
- **For the oracle,** independent of those makers: exact solution of *A*ᵀ*Ax* = *A*ᵀ*b* in fractions; a search over small whole vectors that finds nothing nearer than *g*; volumes by Gram determinant and by minors, which must agree.
- **`REVIEWS`** gains `R8.1`–`R8.3` and `R8.C`; `CHAPTERS` gains Chapter 8's pages, 214–246.
- **`GLOSSARY.md`** needs nothing new: it holds the game's words, and the cards hold the book's.
- **Nothing in the save format changes.**

## Decisions

- **§8.1 gets no Lesson,** so the Path starts at §8.2 and the chapter has 176 stars, not 198. Padding an introduction to 22 stars would mean asking §8.2's puzzles twice.
- **§8.4 is a full Lesson** though the book gives it one page, because orthonormal bases carry the rest of the chapter. It takes 8.39 from §8.3.
- **§8.64 is built,** though starred.
- **Integrals are used with one rule on one card.** Without them the Legendre polynomials and half of the book's examples would go. Every puzzle that needs one stays on [−1, 1].
