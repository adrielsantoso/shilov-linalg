# Chapter 10, Quadratic forms in Euclidean and unitary spaces: the plan

Drafted on 2026-12-21, with Lessons of Chapter 1's size from the start. Nothing is built yet. Written from the book itself (the scan in `library/math/linear-algebra-shilov.pdf`, pp. 273–311, and its answers on pp. 374–376; book page = PDF page − 12).

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 10.1 | Basic Theorem on Quadratic Forms in a Euclidean Space | 273–276 | the book |
| 10.2 | Extremal Properties of a Quadratic Form (10.26 and 10.27 starred) | 276–283 | the book |
| 10.3 | Simultaneous Reduction of Two Quadratic Forms | 283–287 | the book |
| 10.4 | Reduction of the General Equation of a Quadric Surface | 287–289 | the book |
| 10.5 | Geometric Properties of a Quadric Surface | 289–300 | the book |
| *10.6 | Analysis of a Quadric Surface from Its General Equation | 300–308 | the book |
| 10.7 | Hermitian Quadratic Forms | 308–310 | the book |
| | Problems (11) | 310–311 | the book |

**The question of the chapter:** Chapter 7 brought a form to a sum of squares, but by any basis at all, so the coefficients could be anything with the right signs. If only perpendicular axes of length 1 are allowed, the coefficients are fixed: they are the eigenvalues. They are the largest and smallest values on the unit sphere, and they name the shape the equation draws.

- **Every section gets a Lesson,** the starred ones too, as in Chapters 6–9. §10.2's starred parts (10.26–10.27) go into the deeper levels of §10.2. §10.6 is a whole starred section, and it gets its own Lesson.
- **Bosses:** where a book Problem fits, the Boss is that Problem with numbers chosen for it, and the plan says "Problem *n*".

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| canonical coefficients | the λ's of a sum of squares | the same; card 3 of §10.1 says they are the eigenvalues |
| isometric coordinate transformation | change to another orthonormal basis | "an orthogonal change of variables", as today, with Shilov's words once |
| stationary value | where every derivative along the sphere is 0 | the same; maximum, minimum, and "saddle" for the rest (the book says "minimax") |
| Lagrange's method (10.21) | multipliers | "Lagrange multipliers". §7.3's "Lagrange's method" is completing squares, so a card warns the two are different |
| quadric surface; second-degree curve | the set where a degree-2 equation holds | "quadric" in *R*<sub>3</sub> and beyond, "conic" in the plane |
| semiaxes *a<sub>i</sub>* | from *a<sub>i</sub>*² = −*c*/λ<sub>*i*</sub> | the same. Puzzles ask for *a<sub>i</sub>*², never a root |
| bordered minors (10.61) | principal minors that keep the last row and column | the same |
| symmetric Hermitian bilinear form | §9.1's Hermitian form | "Hermitian form", as in §9.1 |

**Slips in the book:**

- **Problem 6** prints **B**(*x*, *x*) = ξ<sub>1</sub>² + 2ξ<sub>1</sub>ξ<sub>2</sub> + 3ξ<sub>2</sub>ξ<sub>3</sub> − 2ξ<sub>1</sub>ξ<sub>3</sub> + 6ξ<sub>3</sub>². That form isn't positive definite, so the method doesn't apply, and the book's answer doesn't fit it. The answer fits ξ<sub>1</sub>² + 3ξ<sub>2</sub>² + 6ξ<sub>3</sub>² + 2ξ<sub>1</sub>ξ<sub>2</sub> − 2ξ<sub>1</sub>ξ<sub>3</sub> + 2ξ<sub>2</sub>ξ<sub>3</sub>: "3ξ<sub>2</sub>ξ<sub>3</sub>" stands for "3ξ<sub>2</sub>² + 2ξ<sub>2</sub>ξ<sub>3</sub>". The game uses the corrected form.
- **Problem 10b** as printed has a characteristic polynomial with irrational roots, and its center isn't (−1, −1, 0) as the answer says. The answer, *x*<sub>1</sub>² + 2*y*<sub>1</sub>² − 3*z*<sub>1</sub>² = 6, can't come from it: those roots add up to 0, the printed diagonal to 2. The game leaves 10b out, and uses 10a and 10c.
- **10.26** writes the extra matrix with entries (λ<sub>*n*</sub> − λ)α<sub>*k*</sub>α<sub>*j*</sub>/α<sub>*n*</sub>². What follows (formula (10)) is right. No puzzle shows that matrix.

## What earlier chapters already cover, and what is missing

- **Already there:** quadratic forms, completing squares, conjugate directions, the law of inertia and Sylvester's conditions (§7.1–§7.9); symmetric operators, orthogonal matrices, and a basis of eigenvectors (§8.9); "symmetric means only stretching" and the axis of a rotation (§9.4); Hermitian forms and unitary matrices (§9.1–§9.2).
- **So Chapter 10 must not ask those again.** `sym-eigen` (§8.9) already finds eigenvalues and eigenvectors of a symmetric matrix. Here the matrix is never given: the player reads it off a form (half the cross terms) or an equation, and what is asked is what the eigenvalues *mean*: the shape, the extremes, the semiaxes.
- **Missing, and taught here:** derivatives along a sphere, enough to follow Lagrange multipliers (§10.2, card 2); the names of conics and quadrics (§10.5). Topology (10.52c) is told on a card, with no puzzle.
- **Left out on purpose:** the continuity remark at the end of 10.27, and Problem 10b (above).

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Axes that fit a form | §10.1, §10.2, §10.3 | `R10.1` |
| 2 | Quadric surfaces | §10.4, §10.5, §10.6 | `R10.2` |
| 3 | Complex forms again | §10.7 | `R10.3` |
| | Chapter review | §10.1–§10.7 | `R10.C` |

- **A Unit of one Lesson** has been done before: Chapter 1's fourth Unit is §1.9 alone. §10.7 is short in the book, but it is the only place with the `i` key, and its Unit review mixes it with what it repeats from Unit 1.
- **Stars:** every Lesson has 22: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Chapter 10 has **154**. The game goes from 1454 to **1608**.
- **The rules in `chapter-2.md` to `chapter-9.md` apply:** a card before every idea, short cards with a worked example, a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `VERSIONS.more` for each Concept, a `claim` and `slip` (or `fix`) for each Proof, and no card tables inside a question.
- **No square roots to type.** Unit vectors are asked as whole multiples (any multiple accepted, or "5 times the unit vector" when the length is 5), and semiaxes as *a*².
- **Marks:** ‡ is a level with the `i` key. † is one with fractions. None has both.
- **Checked by computer** (sympy, 2026-12-21): the answers to Problems 1a–1d, 2, 5, 6 (corrected), 9, 10a and 10c, the two slips above, and the example numbers below. The plan's 98 puzzle ids are all new to the game.

---

## Unit 1: Axes that fit a form

### §10.1 Basic Theorem on Quadratic Forms in a Euclidean Space (pp. 273–276)

The book: a symmetric form has an orthonormal canonical basis, its operator's eigenvectors (10.11); so every quadratic form becomes Σλ<sub>*i*</sub>η<sub>*i*</sub>² by an orthogonal change of variables (10.12); the recipe, a) to h) (10.13); the coefficients are then fixed, and the basis is free only within an eigenspace (10.14).

**Cards (9):**

1. **From form to matrix.** 5ξ<sub>1</sub>² + 4ξ<sub>1</sub>ξ<sub>2</sub> + 2ξ<sub>2</sub>²: the diagonal takes the squares, and each cross term is split in half: ‖5 2; 2 2‖.
2. **Chapter 7 allowed any basis.** Then the coefficients can be any numbers with the right signs: 6η<sub>1</sub>² + η<sub>2</sub>², or η<sub>1</sub>² + η<sub>2</sub>², or 30η<sub>1</sub>² + 2η<sub>2</sub>².
3. **Perpendicular axes fix them.** With an orthonormal basis only, the coefficients are the eigenvalues: here 6 and 1, from trace 7 and determinant 6.
4. **The axes.** The eigenvectors (2, 1) and (−1, 2). Divided by √5 they are the new basis, and η<sub>1</sub> = (2ξ<sub>1</sub> + ξ<sub>2</sub>)/√5.
5. **Why it works.** The form and its symmetric operator have the same matrix in every orthonormal basis, so a basis that diagonalizes one diagonalizes the other.
6. **The recipe.** Matrix, roots, eigenvectors, orthogonalize within a repeated root, normalize; then η = *Q*ᵀξ. A row of steps, not a paragraph.
7. **A repeated root.** Problem 1b: 10, 1, 1. Any orthonormal pair in the plane of the 1's will do. Only there is the basis free.
8. **Signs for free.** The number of positive and negative eigenvalues is Chapter 7's index of inertia. So the eigenvalues give both at once.
9. **Principal axes.** Augustin-Louis Cauchy showed in 1829 that a symmetric matrix has only real eigenvalues, while finding the axes of quadric surfaces and of spinning bodies. The theorem of this section is still called the **principal axis theorem**.

**Terms:** principal axes, principal axis theorem (9), orthogonal change of variables (4).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `principal-coeffs`: The fixed coefficients | both, for a form in two variables | all three, for a form in three variables with one axis given | the fourth of a form in four variables, from three and the trace |
| `principal-axes`: The new axes | an axis of a two-variable form (any multiple) | the axis for the single root of a three-variable form with a repeated root (any multiple) | a vector in the plane of the repeated root, orthogonal to a given one (any multiple) |
| `principal-change`: The change of variables | the new coordinates η of a point, for axes with thirds | the form's value at a point, by its new coordinates | a coefficient of the old form (a square or a cross term), from the new one and the axes |
| `principal-inertia`: Signs from roots | how many + and −, for two variables, from the trace and det | the same for three variables, from the characteristic polynomial, when the roots are whole | the least *k* that makes **A** + *k*Σξ<sub>*i*</sub>² positive definite |

- **Concept** `c101-half`: what stands in row 1, column 2 of the matrix of ξ<sub>1</sub>² + 6ξ<sub>1</sub>ξ<sub>2</sub>? 3. Other versions with three variables.
- **Concept** `c101-unique`: in an orthonormal basis, could one form be 6η<sub>1</sub>² + η<sub>2</sub>² in one basis and 2η<sub>1</sub>² + 5η<sub>2</sub>² in another? No: the coefficients are its eigenvalues. Without "orthonormal": yes.
- **Concept** `c101-free`: how free is the canonical basis when the roots are 3, 3, 5? Any orthonormal pair in a plane, plus ± on the third.
- **Concept** `c101-trace`: the coefficients add up to the sum of the squares' coefficients in the old form. Other version: they multiply to the determinant.
- **Proof** `p101-basis`, 10.11 (`proofOrder`, 5 lines).
- **Proof** `p101-unique`, 10.14 (`proofOrder`, 4 lines): the coefficients are roots of det(*A* − λ*E*), which doesn't depend on the basis.
- **Proof** `p101-recipe` (`proofLine`, 5 lines): the recipe with one wrong step: η = *Q*ξ in place of η = *Q*ᵀξ.
- **Boss** `b101-four`, **Problem 1c**: a form in four variables. Find the four coefficients. Answer: 5, 3, 1, −1.
- **Boss** `b101-cube`, **Problems 1a and 1b**: a form in three variables; the coefficients and the new variable η<sub>1</sub>, three times over. For 1a: 4, 1, −2 and 3η<sub>1</sub> = 2ξ<sub>1</sub> − 2ξ<sub>2</sub> + ξ<sub>3</sub>.
- **Boss** `b101-build`: the reverse. Given the coefficients and the axes, find the form's three cross-term coefficients.

### §10.2 Extremal Properties of a Quadratic Form (pp. 276–283)

The book: on the unit sphere, a form is stationary exactly at the eigenvectors (10.21), and its value there is the eigenvalue: the largest coefficient is the maximum, the smallest the minimum (10.22). On a subspace of dimension *k*, the coefficients *interlace* (10.23–10.25), and each λ is the least of the maxima over subspaces (min-max). *10.26: on a hyperplane α·ξ = 0, the new coefficients are the roots of a secular equation (Krein's method). *10.27: any interlacing numbers are reached by some hyperplane.

**Cards (12):**

1. **Values on the circle.** 5ξ<sub>1</sub>² + 4ξ<sub>1</sub>ξ<sub>2</sub> + 2ξ<sub>2</sub>² at (1, 0): 5; at (0, 1): 2; at (2, 1)/√5: 6, the most it gets.
2. **Stationary.** At a highest point of the circle, the derivative along the circle is 0. Lagrange's idea: there the gradient points straight out, so *Ax* = λ*x*.
3. **Two Lagranges.** Lagrange multipliers (1788) are not §7.3's completing squares, though both carry his name.
4. **The value is the eigenvalue.** *A*(*e*, *e*) = (λ*e*, *e*) = λ. So max = λ<sub>1</sub>, min = λ<sub>*n*</sub>.
5. **The middle ones are saddles.** Problem 2: ξ<sub>1</sub>² + ½ξ<sub>2</sub>² + ⅓ξ<sub>3</sub>². At (0, 1, 0) it rises one way and falls the other.
6. **The Rayleigh quotient.** *A*(*x*, *x*)/(*x*, *x*) is always between λ<sub>*n*</sub> and λ<sub>1</sub>. Lord Rayleigh used it in *The Theory of Sound* (1877) to estimate how a string or a plate vibrates.
7. **A smaller space.** On a plane inside *R*<sub>3</sub>, the form has two coefficients μ<sub>1</sub> ≥ μ<sub>2</sub>. Problem 1b's corner ‖2 2; 2 5‖ has 6 and 1, inside 10, 1, 1.
8. **Interlacing.** λ<sub>1</sub> ≥ μ<sub>1</sub> ≥ λ<sub>2</sub> ≥ μ<sub>2</sub> ≥ λ<sub>3</sub>, as a row of dots on a line.
9. **Why.** A plane and the span of the last two axes must share a line: 2 + 2 > 3. On it the form is at most λ<sub>2</sub>.
10. **Min-max.** λ<sub>*k*</sub> is the least, over all subspaces of the right size, of the greatest value on their unit sphere. Courant, Fischer and Weyl each gave forms of it.
11. **\*A hyperplane.** For Σλ<sub>*k*</sub>ξ<sub>*k*</sub>² on α·ξ = 0, the μ's solve Σα<sub>*k*</sub>²/(λ<sub>*k*</sub> − μ) = 0. Only the squares of the α's matter.
12. **\*Backwards.** Given μ's that interlace, the α<sub>*k*</sub>² come from partial fractions. M. G. Krein's method, as the book names it.

**Terms:** stationary value, saddle (2, 5), Lagrange multiplier (2), Rayleigh quotient (6), interlacing (8), min-max (10).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `sphere-extremes`: Highest and lowest | max and min on the unit circle | a point where the max is reached (any multiple) | max and min on the sphere of radius *r* |
| `rayleigh`: The Rayleigh quotient | its value at a given *x* | which of four numbers can be a value | the best lower bound for λ<sub>1</sub> from two trial vectors |
| `interlace`: On a smaller space | the μ's on a coordinate plane (the corner) | which pair (μ<sub>1</sub>, μ<sub>2</sub>) is possible for a plane in *R*<sub>3</sub> | the best bounds μ<sub>1</sub> ≥ λ<sub>3</sub> and μ<sub>2</sub> ≤ λ<sub>2</sub> for a plane in *R*<sub>4</sub> |
| `krein-plane`: \*A hyperplane | the value on a line α·ξ = 0 in the plane | both μ's of Σλ<sub>*k*</sub>ξ<sub>*k*</sub>² on α·ξ = 0 in *R*<sub>3</sub> | the α<sub>*k*</sub>², from given λ's and μ's (10.27) |

Every `krein-plane` level is chosen by computer so the μ's and α<sub>*k*</sub>² are whole.

- **Concept** `c102-where`: the form's maximum on the sphere is at a vector *x*. What else is true of *x*? It is an eigenvector. Other version: is every eigenvector a max or a min? Not in three dimensions.
- **Concept** `c102-bound`: λ's are 7, 4, 1. Can a plane give μ's 8 and 2? No: μ<sub>1</sub> ≤ 7. Other versions with μ<sub>2</sub>.
- **Concept** `c102-sign`, 10.26: flipping the sign of α<sub>2</sub> in the hyperplane's equation changes the μ's how? Not at all.
- **Concept** `c102-compare`, **Problem 4**: if *A*(*x*, *x*) ≤ *B*(*x*, *x*) for every *x*, then λ<sub>*k*</sub> ≤ μ<sub>*k*</sub> for every *k*, not only for the largest.
- **Proof** `p102-lagrange`, 10.21 (`proofOrder`, 5 lines): derivatives of *A* − λ(*x*, *x*) give (*A* − λ*E*)*x* = 0.
- **Proof** `p102-interlace`, 10.23 (`proofOrder`, 5 lines): card 9.
- **Proof** `p102-value` (`proofLine`, 4 lines): *A*(*e*, *e*) = λ. The wrong line writes (*Ae*, *e*) = λ²(*e*, *e*).
- **Boss** `b102-saddle`, **Problem 2**, scaled to whole numbers (6ξ<sub>1</sub>² + 3ξ<sub>2</sub>² + 2ξ<sub>3</sub>²): the max, the min, and the value at the saddle, and which axis each is on.
- **Boss** `b102-squeeze`, **Problem 3**: a form in *R*<sub>3</sub> and a plane through two given vectors; find μ<sub>1</sub>, μ<sub>2</sub> from det(*M* − μ*G*) = 0.
- **Boss** `b102-section`, **Problem 11**: an ellipsoid's section through its center. Given *a*<sub>*i*</sub>² of the ellipsoid and the plane, find the section's *b*<sub>*i*</sub>², and see they interlace.

### §10.3 Simultaneous Reduction of Two Quadratic Forms (pp. 283–287)

The book: two forms need not share a canonical basis: ξ<sub>1</sub>² − ξ<sub>2</sub>² and 2ξ<sub>1</sub>ξ<sub>2</sub> don't (10.31). If **B** is positive definite, use it as the scalar product, and §10.1 does the rest. The common basis comes from det(*A* − μ*B*) = 0 (10.32), the μ's are **A**'s coefficients when **B** = Ση<sub>*i*</sub>² (10.33), and the ratios λ<sub>*i*</sub>/ν<sub>*i*</sub> don't depend on how it is done (10.34).

**Cards (9):**

1. **One basis for two forms?** For two hyperbolas, ξ<sub>1</sub>² − ξ<sub>2</sub>² = 1 and 2ξ<sub>1</sub>ξ<sub>2</sub> = 1, no pair of directions is conjugate for both.
2. **If one is positive definite.** Make **B** the scalar product. Then "orthonormal for **B**" and "canonical for **A**" can be had together.
3. **The equation.** det(*A* − μ*B*) = 0, not det(*A* − μ*E*).
4. **Worked: Problem 5.** *x*²/4 + *y*² = 1 and 2*xy* = 1 share the directions with *y*/*x* = ±½.
5. **The vectors.** (*A* − μ*B*)*x* = 0 for each root. Then **B**(*e<sub>i</sub>*, *e<sub>j</sub>*) = 0 for *i* ≠ *j*.
6. **Scaling.** Divide each *e* by √**B**(*e*, *e*) to make **B** = Ση<sub>*i*</sub>². Then **A** = Σμ<sub>*i*</sub>η<sub>*i*</sub>².
7. **Only the ratios are fixed.** Without that scaling, **A** = Σλ<sub>*i*</sub>η<sub>*i*</sub>² and **B** = Σν<sub>*i*</sub>η<sub>*i*</sub>², and only λ<sub>*i*</sub>/ν<sub>*i*</sub> = μ<sub>*i*</sub> are fixed.
8. **Vibrations.** Kinetic energy is a positive form in the velocities, potential energy a form in the positions. Their common axes are the normal modes, and the μ's give the squared frequencies.
9. **Who.** Lagrange used this for small oscillations. Karl Weierstrass showed in 1858 that with one form positive definite the roots are always real, even when they repeat.

**Terms:** simultaneous reduction (2), normal modes (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `pencil-roots`: det(*A* − μ*B*) = 0 | both μ's, 2 × 2 with *B* diagonal | both μ's, 2 × 2 | all three, 3 × 3 with one root given |
| `common-basis`: The shared directions | a vector of the common basis for a given μ (any multiple) | **B**(*e*, *e*) for it, to scale by | the slope pair of Problem 5's kind, for an ellipse and a hyperbola |
| `pencil-ratio`: What is fixed | **A** and **B** in a given common basis: the λ's and ν's | λ/ν, from another scaling | μ's from λ's and ν's, and the order |
| `normal-modes`: Two masses on springs | the squared frequencies, masses equal | with masses 1 and 2 | a mode's shape (any multiple) |

- **Concept** `c103-fails`: two forms, neither positive definite. Must they share a canonical basis? No: card 1. Other version: both positive definite? Yes.
- **Concept** `c103-ratio`, 10.34: in one common basis the coefficients are 2, 6 and 1, 3. In another, **B** has 4 and 1. What are **A**'s? 8 and 2.
- **Concept** `c103-unique`, **Problem 7**: when is the common basis unique up to factors? When the ratios are distinct.
- **Concept** `c103-real`: why are the μ's real? They are eigenvalues of a symmetric operator, for the scalar product **B**.
- **Proof** `p103-metric`, 10.31 (`proofOrder`, 5 lines).
- **Proof** `p103-coefficient`, 10.33 (`proofOrder`, 4 lines): multiply equation *i* by ξ<sub>*i*</sub> and add: **A**(*e*, *e*) = μ**B**(*e*, *e*) = μ.
- **Proof** `p103-hyperbolas` (`proofLine`, 4 lines): card 1's argument. The wrong line puts the conjugate angles at φ<sub>1</sub> + φ<sub>2</sub> = π/2 for both curves.
- **Boss** `b103-six`, **Problem 6** (corrected), with other numbers: **B**'s coefficients ν<sub>1</sub> &gt; ν<sub>2</sub> &gt; ν<sub>3</sub> when **A** = Ση<sub>*i*</sub>², all whole (for the book's numbers, 1, 2, 3).
- **Boss** `b103-conjugate`, **Problem 5**: an ellipse and the hyperbola 2*xy* = 1. Find the common conjugate directions, as two slopes.
- **Boss** `b103-modes`: three masses on a line of springs; the three squared frequencies, from det(*K* − μ*M*) = 0.

---

## Unit 2: Quadric surfaces

### §10.4 Reduction of the General Equation of a Quadric Surface (pp. 287–289)

The book: *A*(*x*, *x*) + 2*L*(*x*) + *c* = 0. Rotate to the principal axes; then shift away every linear term whose square is there. What is left is Σλ<sub>*i*</sub>η<sub>*i*</sub>² + *c* = 0 (central) or Σλ<sub>*i*</sub>η<sub>*i*</sub>² = 2*M*η<sub>*r*+1</sub> (noncentral).

**Cards (9):**

1. **Points, not vectors.** Here *x* is a point, and the equation draws a set of points.
2. **The parts.** A quadratic form, a linear form, a number: 5*x*² + 6*y*² + 7*z*² − 4*xy* + 4*yz* − 10*x* + 8*y* + 14*z* − 6.
3. **Turn first.** The principal axes of the quadratic part. For Problem 10a: 3, 6, 9.
4. **Then shift.** λη² + 2*l*η = λ(η + *l*/λ)² − *l*²/λ. One line per variable.
5. **Or find the center at once.** Solve *Ax* = −*b*: here (1, 0, −1). Put it in to get the new constant: −18.
6. **Central.** 3η<sub>1</sub>² + 6η<sub>2</sub>² + 9η<sub>3</sub>² = 18, or η<sub>1</sub>² + 2η<sub>2</sub>² + 3η<sub>3</sub>² = 6, the book's answer.
7. **When a root is 0.** Its linear term can't be shifted away. The leftover ones combine into one, 2*M*η, by another turn.
8. **Noncentral.** Problem 10c: roots 9, 0, 0, and *y*<sub>1</sub>² = 2*x*<sub>1</sub>.
9. **Degenerate.** If neither happens, a variable is simply missing.

**Terms:** quadric, conic (1), central and noncentral (6, 8), degenerate (9).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `quadric-center`: The center | of a conic | of a quadric in *R*<sub>3</sub> | the new constant at the center |
| `quadric-shift`: Complete the square | the shift *l*/λ and the new constant, one variable | the new constant of a conic with no cross term | of a quadric with no cross terms |
| `quadric-reduce`: Turn, then shift | the λ's of a conic's quadratic part | the canonical equation of a central conic | of a central quadric, axes given |
| `quadric-parabolic`: A zero root | which variable stays linear (or none, for a cylinder) | λ and *M* for a parabola, by 3, 4, 5 | λ<sub>1</sub>, λ<sub>2</sub> and *M* for a paraboloid, axes given |

- **Concept** `c104-order`: why turn before shifting? The shift needs each square alone.
- **Concept** `c104-zero`: a root 0 with a linear term left: central or not? Not.
- **Concept** `c104-count`: how many centers can a degenerate quadric have? A line or a plane of them.
- **Concept** `c104-same`: does the canonical equation depend on which orthonormal axes were chosen? Only by order and signs.
- **Proof** `p104-shift` (`proofOrder`, 4 lines): card 4.
- **Proof** `p104-center` (`proofOrder`, 5 lines): a center solves *Ax* + *b* = 0.
- **Proof** `p104-M` (`proofLine`, 4 lines): *M*² = *l*<sub>*r*+1</sub>² + ⋯ + *l<sub>n</sub>*². The wrong line drops the squares.
- **Boss** `b104-ten-a`, **Problem 10a**, with other numbers: λ<sub>1</sub>η<sub>1</sub>² + λ<sub>2</sub>η<sub>2</sub>² + λ<sub>3</sub>η<sub>3</sub>² = *K*, as three coefficients and *K*. The book's numbers are worked on the cards.
- **Boss** `b104-ten-c`, **Problem 10c**, with other numbers: λ and *M* in λη<sub>1</sub>² = 2*M*η<sub>2</sub>.
- **Boss** `b104-conic`: a conic with cross term and linear terms, made backwards; its center, and *s*<sub>1</sub>, *s*<sub>2</sub> in η<sub>1</sub>²/*s*<sub>1</sub> + η<sub>2</sub>²/*s*<sub>2</sub> = 1 (four boxes at most).

### §10.5 Geometric Properties of a Quadric Surface (pp. 289–300)

The book: centers (10.51); proper central surfaces, with semiaxes, ellipse and hyperbola, the three in *R*<sub>3</sub>, and what separates them in higher dimensions (10.52); cones (10.53); paraboloids (10.54); cylinders and pairs of planes (10.55).

**Cards (12):**

1. **Semiaxes.** Divide by −*c*: Ση<sub>*i*</sub>²/*a<sub>i</sub>*² = 1 with *a<sub>i</sub>*² = −*c*/λ<sub>*i*</sub>, a minus sign where λ<sub>*i*</sub> has the other sign.
2. **In the plane.** Both +: ellipse. One −: hyperbola.
3. **Where the names come from.** Apollonius of Perga, about 200 BC, named them for comparing an area with another: *ellipsis*, "falling short"; *parabolē*, "putting beside"; *hyperbolē*, "going beyond".
4. **Three in space.** +++: ellipsoid. ++−: hyperboloid of one sheet. +−−: of two sheets.
5. **Slices.** Cut by η<sub>3</sub> = *C*: ellipses that grow (one sheet), or that exist only beyond a gap (two sheets).
6. **Telling them apart without pictures.** Two sheets: two points no path joins. One sheet: a loop round the waist that can't shrink. Ellipsoid: every loop shrinks. The book carries this on to *n* dimensions, as topology.
7. **Cones.** *c* = 0: lines through the center. In *R*<sub>3</sub>, one kind.
8. **Paraboloids.** η<sub>1</sub>²/*a*<sub>1</sub>² ± η<sub>2</sub>²/*a*<sub>2</sub>² = 2η<sub>3</sub>: elliptic, or hyperbolic, the saddle.
9. **Cylinders and planes.** A missing variable stretches a conic along its axis.
10. **The center, if any.** Only central surfaces have one, and only one when nondegenerate.
11. **Counting kinds.** In *R<sub>n</sub>*: *n* kinds of proper central surface, ⌊*n*/2⌋ cones, ⌈*n*/2⌉ paraboloids. A small table for *n* = 2, 3, 4.
12. **Problem 9, worked.** *x*²/4 − *y*²/9 + *z*² = 1: one sheet, along *y*.

**Terms:** semiaxis (1), ellipse, hyperbola, parabola (2, 3), ellipsoid, hyperboloid of one and two sheets (4), cone (7), elliptic and hyperbolic paraboloid (8), cylinder (9).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `quadric-name`: What shape? | from a canonical equation in *R*<sub>3</sub> | from the signs of the λ's and *c* | from a non-canonical equation, by its λ's |
| `semiaxes`: Semiaxes | *a<sub>i</sub>*² from an equation λ<sub>1</sub>*x*² + λ<sub>2</sub>*y*² + λ<sub>3</sub>*z*² = *K* | from the λ's and *c* | the semiaxes² of a slice *z* = *C* |
| `quadric-kinds`: Counting kinds | how many proper central kinds in *R<sub>n</sub>* | how many cones | how many paraboloids |
| `quadric-slice`: Slices | the curve cut by a plane *x<sub>j</sub>* = *C* | for which *C* a slice is empty | where a slice meets a coordinate plane |

- **Concept** `c105-sheets`: which hyperboloid has a loop that can't shrink? One sheet. Other version: which is in two pieces?
- **Concept** `c105-saddle`: the hyperbolic paraboloid is made of straight lines through every point. True. Other version: the hyperboloid of one sheet too.
- **Concept** `c105-center`, **Problem 8**: the midpoints of parallel chords lie on a plane, the diametral plane. Which way does it face for a sphere? Perpendicular to the chords.
- **Concept** `c105-sign`: −*x*² − *y*² − *z*² = 1: what is drawn? Nothing.
- **Proof** `p105-center` (`proofOrder`, 5 lines): 10.51, the center of Σλη² + *c* = 0 is only the origin.
- **Proof** `p105-noncentral` (`proofOrder`, 4 lines): 10.54d, a paraboloid has no center.
- **Proof** `p105-chords`, **Problem 8** (`proofLine`, 4 lines): the midpoints *m* of chords along *y* satisfy **A**(*m*, *y*) + *L*(*y*) = 0. The wrong line has **A**(*m*, *m*).
- **Boss** `b105-nine`, **Problem 9**, with other numbers: one of its five kinds of equation per seed, to name with its axis.
- **Boss** `b105-axes`: a quadric with cross terms, as η<sub>1</sub>²/*s*<sub>1</sub> + η<sub>2</sub>²/*s*<sub>2</sub> + η<sub>3</sub>²/*s*<sub>3</sub> = 1, a negative *s* being −*a*²: the signs give the kind.
- **Boss** `b105-diametral`, **Problem 8**: the diametral plane conjugate to a given direction, as its equation.

### \*§10.6 Analysis of a Quadric Surface from Its General Equation (pp. 300–308)

The book: the canonical equation can be read without turning anything. Two things are needed: the roots of det(*A* − λ*E*), and the bordered determinant Δ = det‖*A* *b*; *b*ᵀ *c*‖ with its bordered minors (10.61). They don't change under orthogonal changes (10.62–10.63). Then *c* = Δ/δ when all roots are nonzero (10.64), and *M*² = −α<sub>*r*+2</sub>/*A<sub>r</sub>* for a paraboloid (10.65). A table sums it up (10.66).

**Cards (9):**

1. **One big matrix.** Put the linear terms and the number around *A*: ‖*A* *b*; *b*ᵀ *c*‖.
2. **It doesn't change.** An orthogonal turn of *x* is a turn of the big matrix that keeps its last row and column.
3. **Shifts don't change it either.** They add a multiple of a row to the last row, and of a column to the last column.
4. **So in canonical form** the big matrix is diagonal: λ<sub>1</sub>, …, λ<sub>*n*</sub>, *c*. Its determinant Δ = λ<sub>1</sub>⋯λ<sub>*n*</sub>·*c*.
5. **Read off *c*.** *c* = Δ/δ, δ = det *A*. Problem 10a: −2916/162 = −18.
6. **Bordered minors.** Principal minors of the big matrix that keep its last row and column. Their sums are the coefficients of Δ(λ).
7. **A paraboloid.** Δ = 0 and δ = 0. Then *M*² comes from the sum of the bordered minors of order *r* + 2.
8. **The table.** Which case, which numbers, which equation: four rows.
9. **Why bother.** Naming a surface without finding its axes: signs of δ and Δ are enough for many questions.

**Terms:** bordered determinant, bordered minor (1, 6).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `bordered-det`: The big determinant | Δ of a conic | Δ of a quadric | Δ of a conic after a given shift, unchanged |
| `invariant-c`: The constant, read off | *c* = Δ/δ for a conic | for a quadric | the semiaxes² from δ, Δ and the roots |
| `bordered-minors`: Bordered minors | the bordered 2 × 2 minors' sum | the order-3 sum | Δ, then *M* for a paraboloid |
| `type-by-signs`: Name it by signs | a conic's name, from δ, Δ and the trace | a central surface's name, from the roots and Δ | the full name, paraboloids too, from the roots and Δ |

- **Concept** `c106-zero`: Δ = 0 and δ ≠ 0. What kind? A cone (or a pair of lines).
- **Concept** `c106-shift`: does Δ change when the origin moves? No.
- **Concept** `c106-scale`: multiply the whole equation by 2. What happens to Δ for a quadric in *R*<sub>3</sub>? It becomes 16Δ, and *c* = Δ/δ becomes 2*c*.
- **Concept** `c106-paraboloid`: δ = 0, Δ ≠ 0: central or not? Not.
- **Proof** `p106-invariant`, 10.62 (`proofOrder`, 5 lines): card 2.
- **Proof** `p106-c`, 10.64 (`proofOrder`, 4 lines).
- **Proof** `p106-shift` (`proofLine`, 4 lines): card 3. The wrong line changes only the last row, not the column.
- **Boss** `b106-ten-a`, **Problem 10a** by invariants, with other numbers: δ, Δ and *k* = Δ/δ, without finding any axis. The book's δ = 162, Δ = −2916 and *k* = −18 are on a card.
- **Boss** `b106-ten-c`, **Problem 10c** by invariants, with other numbers: α<sub>3</sub>, then *M* from *M*² = −α<sub>3</sub>/λ.
- **Boss** `b106-name`: a quadric with all terms, central or a paraboloid; its name, from δ, Δ and the roots' signs.

---

## Unit 3: Complex forms again

### §10.7 Hermitian Quadratic Forms (pp. 308–310)

The book: a Hermitian form has an orthonormal canonical basis in *C<sub>n</sub>* (10.71); so a unitary change makes it Σλ<sub>*i*</sub>|η<sub>*i*</sub>|² (10.72); its values on the unit sphere are stationary at the eigenvectors, with the λ's as values (10.73); two Hermitian forms, one positive definite, share a canonical basis (10.74).

**Cards (8):**

1. **The same theorem.** A Hermitian form becomes Σλ<sub>*i*</sub>|η<sub>*i*</sub>|² with real λ's, by a unitary change.
2. **Worked.** 2|ξ<sub>1</sub>|² + 2Re((1 − *i*)ξ<sub>1</sub>ξ̄<sub>2</sub>) + 3|ξ<sub>2</sub>|²: matrix ‖2 1−*i*; 1+*i* 3‖, coefficients 1 and 4.
3. **Reading the matrix off.** The cross term's coefficient goes above the diagonal, its conjugate below.
   **Its axes** (a card of its own): *x* with the *columns* of *A* gives λ*x*. As Σ*a<sub>ik</sub>*ξ<sub>*i*</sub>ξ̄<sub>*k*</sub> puts the bar on the second place, the rows would give the conjugate axis.
4. **2*n* real variables.** Write ξ = σ + *i*τ. The form becomes a real form in 2*n* variables, with each λ twice.
5. **Max and min.** On |*x*| = 1, the largest value is λ<sub>1</sub>, at its eigenvector, and any multiple by a number of size 1 works as well.
6. **Two forms.** If **B** is positive definite, det(*A* − μ*B*) = 0 has real roots, and they give a common basis.
7. **Where it is used.** In quantum mechanics the energy of a state *x* is a Hermitian form; its least value on the unit sphere is the ground state energy.

**Terms:** Hermitian quadratic form (1), unitary change of variables (1), ground state (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `hermitian-axes`: Unitary axes | both coefficients of a Hermitian form in two variables | an axis (any complex multiple) ‡ | the coefficients in three variables, one axis given |
| `hermitian-extremes`: Max and min | on the sphere \|*x*\|² = *R* | a vector where the max or min is reached ‡ | what a given *x* is: max, min, stationary or neither (a choice) |
| `hermitian-real`: As a real form | the coefficients of σ<sub>1</sub>σ<sub>2</sub>, σ<sub>1</sub>τ<sub>2</sub> and σ<sub>2</sub>τ<sub>1</sub> | how many of the 2*n* coefficients are positive, negative and zero | the four canonical coefficients, from the real form |
| `hermitian-pencil`: Two Hermitian forms | both μ's, *B* diagonal | both μ's | a common basis vector ‡ |

- **Concept** `c107-real`: can a Hermitian form's canonical coefficient be 2 + *i*? No.
- **Concept** `c107-phase`: if *x* gives the max, so does *ix*. True, and every multiple by a number of size 1.
- **Concept** `c107-double`: written in 2*n* real variables, how many coefficients equal λ<sub>1</sub>? Two.
- **Concept** `c107-indefinite`: two Hermitian forms, neither positive definite: as in the real case, no common basis need exist.
- **Proof** `p107-basis`, 10.71 (`proofOrder`, 4 lines).
- **Proof** `p107-stationary`, 10.73 (`proofOrder`, 5 lines): derivatives in σ and τ give λ<sub>*j*</sub>η<sub>*j*</sub> = λη<sub>*j*</sub>.
- **Proof** `p107-pencil` (`proofLine`, 4 lines): 10.74. The wrong line uses *A* as the scalar product.
- **Boss** `b107-axes`: a 3 × 3 Hermitian form; its three coefficients, and the missing component of the first axis ‡ (four boxes at most).
- **Boss** `b107-pencil`: two Hermitian forms in two variables; both μ's and a common basis vector ‡.
- **Boss** `b107-energy`: a three-level system's energy form; the ground state energy and a state reaching it ‡.

---

## Chapter review

`R10.C` covers §10.1–§10.7 and needs `R10.3`. It opens Chapter 11, once that has a Lesson.

**The Problems, 10 of 11:**

| Problem | Where | Problem | Where |
|---|---|---|---|
| 1 | `b101-four`, `b101-cube` | 7 | `c103-unique` |
| 2 | `b102-saddle` | 8 | `c105-center`, `p105-chords`, `b105-diametral` |
| 3 | `b102-squeeze` | 9 | `b105-nine` |
| 4 | `c102-compare` | 10 | `b104-ten-a`, `b104-ten-c`, `b106-ten-a`, `b106-ten-c` (10b left out) |
| 5 | `b103-conjugate` | 11 | `b102-section` |
| 6 | `b103-six` (corrected) | | |

## Where the history comes from

Checked on 2026-12-21:

- Cauchy, 1829, real eigenvalues of symmetric matrices, from axes of quadrics and of spinning bodies: [MAA, Math Origins: Eigenvectors and Eigenvalues](https://old.maa.org/node/1307271), [Principal axis theorem](https://en.wikipedia.org/wiki/Principal_axis_theorem)
- Lagrange multipliers in the *Mécanique analytique*, 1788: [Lagrange's *Mécanique analytique*](https://mathshistory.st-andrews.ac.uk/Extras/Lagrange_Analytical_Mechanics/), [Wanner's slides](https://wsc.project.cwi.nl/woudschoten-conferences/2015-woudschoten-conference/Wanner1.pdf)
- Rayleigh's *Theory of Sound*, 1877: [the first edition, scanned](https://dn711009.ca.archive.org/0/items/theorysound09raylgoog/theorysound09raylgoog_text.pdf). Courant, Fischer and Weyl: [Min-max theorem](https://en.wikipedia.org/wiki/Min-max_theorem). Their years aren't confirmed, so the card gives none.
- Weierstrass, 1858, pairs of forms and small oscillations: [Brechenmacher, the secular equation 1766–1874](https://arxiv.org/pdf/0704.2931)
- Apollonius and the names of the conics: [Encyclopedia of Mathematics: Conic sections](https://encyclopediaofmath.org/wiki/Conic_sections), [MacTutor: Apollonius](https://mathshistory.st-andrews.ac.uk/Biographies/Apollonius/). That the names are his is the usual view, not a certain one, and the card says "named" only as tradition has it.

## Building it

- **One Unit at a time,** as with Chapter 9: code, `VERSIONS`, tests against `test/oracle.js`, `make check`, a browser check of every kind at 375 px and on desktop, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first,** in Unit 1:
  - forms printed from matrices: `5ξ₁² + 4ξ₁ξ₂ + 2ξ₂²`, with cross terms doubled, and read back
  - symmetric matrices made backwards from whole eigenvalues and an orthogonal *Q* with whole multiples (thirds, fifths, halves), reusing §8.9's and §9.3's makers
  - for `krein-plane` and `b102-squeeze`, a search over small whole α's for whole μ's
- **New pieces for Unit 2:** quadric equations made backwards from a canonical one, a whole center and a *Q*; a printer for `x`, `y`, `z` equations; shape names as a choice list.
- **For the oracle,** independent of the makers: eigenvalues by putting them into det(*A* − λ*E*); centers by solving *Ax* = −*b*; canonical constants by putting the center in; Δ by `O.bareissDet`; shape names from signs by a separate table.
- **`REVIEWS`** gains `R10.1`, `R10.2`, `R10.3` and `R10.C`; `CHAPTERS` gains Chapter 10's pages, 273–311.
- **Nothing in the save format changes.**

## Decisions

- **Seven Lessons, 154 stars.** Every section has enough of its own for one, §10.6 too, as it reads the shape without any turning.
- **§10.7 is a Unit alone,** rather than joined to §10.6, which it has nothing to do with.
- **No square roots typed.** The book's answers are full of √5 and ½√2. Puzzles ask for multiples, squares and coefficients instead, as Chapters 8 and 9 did.
- **Problem 6 corrected, Problem 10b left out,** for the reasons under "Slips in the book".
