# Chapter 2, Linear spaces: the plan

Approved by the user on 2026-12-08, with the defaults below for what the book still has to confirm. Unit 1 is built from this plan; Unit 2 was approved and built on 2026-12-09.

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 2.1 | Definitions | 31–36 | the book |
| 2.2 | Linear Dependence | 36–38 | the book |
| 2.3 | Bases, Components, Dimension | 38–42 | the book |
| 2.4 | Subspaces | 42–49 | the book |
| 2.5 | Linear Manifolds | 49–51 | the book |
| 2.6 | Hyperplanes | 51–53 | the book |
| 2.7 | Morphisms of Linear Spaces | 53–56 | the book |
| | Problems | 56–57 | the book |

Chapter 2 runs over pages 31–57, since Chapter 3's §3.1 starts on p. 58.

- **Titles and pages:** checked against the book's contents and the first page of each section, on 2026-12-14. How the game's content compares with the book's text is in `book-check.md`.
- **Each § ends where the next begins**, which is a guess: a section may end a page earlier.
- **Unconfirmed: all page numbers.** Correct them here and in `js/content.js` once checked against the book.
- **Axioms:** no reliable source gives how Shilov numbers the linear-space axioms. The §2.1 card numbers eight in a standard order (four for +, then 1·**x** = **x**, α(β**x**) = (αβ)**x** and the two distributive laws), and every puzzle cites that card's numbering, so the game agrees with itself.
- **Bosses:** written before the book was read. Only `b21-strange` turns out to be one of the book's Problems (Problem 3); the rest are classic problems or the section's own examples. `book-check.md` lists the Problems that could replace them.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Vectors and their spaces | §2.1, §2.2, §2.3 | `R2.1` |
| 2 | Spaces inside spaces | §2.4, §2.5, §2.6 | `R2.2` |
| 3 | Maps between spaces | §2.7 | `R2.3` |
| | Chapter review | §2.1–§2.7 | `R2.C` |

- **Review ids:** they use the chapter's number, so none can collide with Chapter 1's (`R4`, `R6`–`R9`) or with the retired ids `R1`, `R2`, `R3`, `R5`.
- **§2.7 stands alone,** as §1.9 does. It is the bridge to the maps in Chapter 4.

Units 1 and 2 are built. Unit 3 is planned in full below.

## Lessons from Chapter 1, and how this plan handles each

1. **Terms first.** Each Lesson below lists the words and symbols its puzzles use, and the card that introduces each one (see *Terms* under each Lesson). Each list is checked against the puzzles by hand before the Lesson's PR.
2. **Every idea has a card.** Every idea a puzzle relies on has its own card. Where one idea leads to the next, a *Why it works* card links them: components are unique *because* the basis is independent.
3. **Short cards.** Each card is one sentence, then a formula, a `cases` table or a board, then a `rule` that adds something new. Every number on a card is checked by hand and in a test.
4. **Ideas, not § numbers.** An earlier idea is cited by what it says ("a nonzero determinant means independent columns"), never by § alone.
5. **Proof reasons say why.** A reason names the axiom, the idea or the object ("the zero of the space", "add −(0·x) to both sides"), never "line 2".
6. **Short proofs.** Each proof has 4–6 lines, with one small step per line, and its hint names the strategy ("split 0 as 0 + 0").
7. **Deeper levels, not bigger ones.** Every Generated kind has a level that runs backwards (find k, find the components) and a top level with a structure worth spotting. Most Boss patterns also come back as Generated kinds.
8. **Fair answers.** Answers are whole numbers, and 0 or other give-aways are rejected unless they are the point. The spread of answers over 400 seeds is checked before commit.
9. **Two answers, kind replies.** Two answers are accepted in either order, and a repeated root gets its own message. A wrong value is told what it gives ("With k = 2 the determinant is 6, not 0").
10. **Working before results.** A walkthrough shows each product or sum before the value it gives, with no empty lines like "k = −1 = −1".
11. **Tests.** Every answer is checked by an independent method in `test/oracle.js`. A find-the-value puzzle is checked so that no other value from −30 to 30 works. A built-in structure, such as a triangular basis, is tested to really be there.
12. **Browser check.** Each new kind is played at `#/try/<kind>`, at every level, with one right and one wrong answer, and its walkthrough is read.
13. **Star count.** The total stars go up by Chapter 2's count. The comment above `LADDER` and `ui.js?v=` are updated with them.
14. **One PR per change.** This plan, then Unit 1. Each is merged only on the user's yes.
15. **The size of a Lesson: about 22 stars,** as Chapter 1 averages (decided by the user on 2026-12-15): 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. See *Filling out Chapter 2*.

---

## Unit 1: Vectors and their spaces

Vectors here are rows of whole numbers in *K*<sub>n</sub>, and polynomials of small degree. Fractions never appear in an answer.

### §2.1 Definitions (pp. 31–36)

**Cards (4)**

1. **What a linear space is.** Vectors are things you can add and multiply by numbers from a field *K*. Both results stay in the space. A `cases` table shows *K*<sub>3</sub> rows, polynomials of degree ≤ 2 and functions on [0, 1].
2. **The eight axioms.** The rules for + and for multiplying by a number, in the same twin layout as the field axioms in Chapter 1, numbered 1–8 in the standard order above.
3. **Rows of numbers.** In *K*<sub>n</sub> you add and scale entry by entry. A board shows (1, 2, −1) + 2·(0, 1, 3) = (1, 4, 5).
4. **Facts the axioms force.** 0·**x** = **0** and (−1)·**x** = −**x**, each as a highlighted line. The Proof puzzles derive them.

**Terms and where they are introduced:** linear space, vector, the field *K* (already in §1.1), *K*<sub>n</sub>, zero vector **0**, −**x**, polynomial of degree ≤ n. The game shows only these.

**Generated (3 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `vec-combo`: Combine the vectors | α**x** + β**y** in *K*<sub>3</sub>, all entries | three vectors in *K*<sub>4</sub> | backwards: find α, β with α**x** + β**y** = **z** (one integer solution) |
| `poly-combo`: Polynomials as vectors | the coefficients of 2*p* − 3*q*, degree ≤ 2 | three polynomials, degree ≤ 3 | backwards: find k so that *p* + k*q* has no *x*² term (unique k) |
| `space-or-not`: Which are linear spaces? | tap every set that is a linear space, from 4 sets of rows with random constants, such as *x*<sub>1</sub> + *x*<sub>2</sub> = 0 against = 3 | polynomials and functions mixed in | for which c is {*x*<sub>1</sub> + c·*x*<sub>2</sub> = c − 2} a space? (answer: c = 2) |

**Concept (3)**

- `c21-one-zero`: Why can a space have only one zero vector?
- `c21-not-closed`: The rows with *x*<sub>1</sub> + *x*<sub>2</sub> = 1 aren't a space. Which rule breaks first?
- `c21-functions`: Are functions vectors? What plays the role of **0**?

**Proof (2)**

- `p21-zero-times` (`proofOrder`, 5 lines): 0·**x** = (0 + 0)·**x** = 0·**x** + 0·**x**, then add −(0·**x**) to both sides, so **0** = 0·**x**. Hint: "Split 0 as 0 + 0."
- `p21-minus-one` (`proofLine`): **x** + (−1)·**x** = (1 + (−1))·**x** = 0·**x** = **0**, so (−1)·**x** = −**x**. One line has the wrong reason.

**Boss (1):** `b21-space`, a set with a twist: are the rows (*x*<sub>1</sub>, *x*<sub>2</sub>) with the usual + and a strange scaling a linear space? Find the axiom that fails.

### §2.2 Linear Dependence (pp. 36–38)

**Cards (4)**

1. **Linear combination.** α<sub>1</sub>**x**<sub>1</sub> + … + α<sub>k</sub>**x**<sub>k</sub>, shown with numbers.
2. **Dependent and independent.** Dependent means some combination that is not all zeros gives **0**. A pair of rows shows each case.
3. **Why it works: one is a combination of the others.** Dependent means you can solve for a vector whose coefficient isn't 0. This links the definition to the picture.
4. **The determinant test.** n vectors in *K*<sub>n</sub> are independent exactly when the determinant of their columns is not 0. This is the Chapter 1 idea "rows dependent ⇔ *D* = 0", now said for vectors.

**Terms and where they are introduced:** linear combination, coefficients, the trivial combination, dependent, independent. The determinant was introduced in Chapter 1.

**Generated (3 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `dep-k`: Find k so they're dependent | two vectors in *K*<sub>2</sub>, one entry k | three in *K*<sub>3</sub>, the determinant linear in k | k twice, so two answers in either order, plus a repeated-root message |
| `find-relation`: Find the relation | **z** = α**x** + β**y** in *K*<sub>3</sub> | in *K*<sub>4</sub> | four vectors, one relation: give its coefficients with the last set to 1 |
| `dep-or-not-2`: Dependent or not | three vectors in *K*<sub>3</sub> | four in *K*<sub>4</sub> | structure to spot: one vector is the sum of two others, or a zero vector is hidden, so no determinant is needed |

**Concept (3)**

- `c22-has-zero`: A set containing **0** is always dependent. Why?
- `c22-part`: Part of an independent set is independent. Why?
- `c22-too-many`: Four vectors in *K*<sub>3</sub> are always dependent. What forces it?

**Proof (1):** `p22-solve-for-one` (`proofNext`, 4–5 lines): if α<sub>1</sub>**x**<sub>1</sub> + … + α<sub>k</sub>**x**<sub>k</sub> = **0** with α<sub>1</sub> ≠ 0, divide by α<sub>1</sub> to get **x**<sub>1</sub> as a combination of the others. Hint: "Pick a coefficient that isn't 0."

**Boss (1):** `b22-poly-dep`: for which k are 1 + *x*, *x* + *x*², k + *x*² dependent? The answer is k = −1. A Generated `dep-k` level uses the same pattern.

### §2.3 Bases, Components, Dimension (pp. 38–42)

**Cards (4)**

1. **A basis.** An independent set from which every vector is a combination. A board shows **e**<sub>1</sub>, **e**<sub>2</sub>, **e**<sub>3</sub> in *K*<sub>3</sub>.
2. **Components.** **x** = ξ<sub>1</sub>**e**<sub>1</sub> + … + ξ<sub>n</sub>**e**<sub>n</sub>, worked out in a basis that isn't **e**<sub>1</sub>, **e**<sub>2</sub>, **e**<sub>3</sub>.
3. **Why it works: components are unique.** Subtract two ways of writing **x** and you get a combination giving **0**. Independence makes every coefficient 0.
4. **Dimension.** Every basis has the same number of vectors, n. A `cases` table: *K*<sub>n</sub> has dimension n, and polynomials of degree ≤ n have n + 1.

**Terms and where they are introduced:** basis, components ξ<sub>i</sub>, dimension, the standard basis **e**<sub>i</sub>.

**Generated (3 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `components`: Find the components | forward: the vector from its components in a basis of *K*<sub>3</sub> | backwards: the components of **x** in a basis of *K*<sub>3</sub> with determinant ±1 | structure: a triangular basis of *K*<sub>4</sub> (solve from the bottom up), or 1, *x* − a, (*x* − a)² for polynomials |
| `basis-k`: When is it a basis? | find k so the vectors are *not* a basis of *K*<sub>3</sub> | the same in *K*<sub>4</sub> | backwards twice: find k for which **x** has component ξ<sub>2</sub> = given value |

**Concept (3)**

- `c23-unique`: Why can't **x** have two sets of components in one basis?
- `c23-poly-dim`: The polynomials of degree ≤ 3 have dimension 4, not 3. Why?
- `c23-enough`: Three independent vectors in a 3-dimensional space are a basis. Why?

**Proof (2):**

- `p23-unique` (`proofOrder`, 5 lines): the *Why it works* card turned into steps.
- `p23-extend` (`proofNext`, 4 lines): an independent set plus a vector outside its span stays independent.

**Boss (1):** `b23-basis`: show that given vectors are a basis of *K*<sub>3</sub>, then find the components of **x** in it. A Generated `components` level uses the same pattern.

### Unit 1 review, `R2.1`

Named *Vectors and their spaces*. It mixes §2.1–§2.3 like the other Unit reviews.

**Unit 1 adds** 27 Generated stars (9 kinds × 3 levels), 9 Concept, 5 Proof and 3 Boss: **44 stars**. The comment above `LADDER` goes from 198 to 242.

---

## Unit 2: Spaces inside spaces

Planned in full on 2026-12-09. Vectors are rows of whole numbers in *K*<sub>3</sub> and *K*<sub>4</sub>. Where many answers are right (a vector spanning a line, the coefficients of a plane), the prompt asks for one in whole numbers and `test` accepts any nonzero multiple.

### §2.4 Subspaces (pp. 42–49)

**Cards (5)**

1. **A subspace.** A part of a space that is a linear space itself: sums and multiples stay inside. The rows with *x*<sub>3</sub> = 0 are one; {**0**} and the whole space are the two extremes.
2. **The span is a subspace.** *L*(**x**<sub>1</sub>, …, **x**<sub>k</sub>), all the combinations, is the smallest subspace holding them. Its dimension is the rank (from §2.3).
3. **Sum and intersection.** *L*<sub>1</sub> + *L*<sub>2</sub> holds every **y** + **z**; *L*<sub>1</sub> ∩ *L*<sub>2</sub> what both share. Two planes of *K*<sub>3</sub> through **0**: a line in common, sum *K*<sub>3</sub>.
4. **The dimension formula.** dim(*L*<sub>1</sub> + *L*<sub>2</sub>) + dim(*L*<sub>1</sub> ∩ *L*<sub>2</sub>) = dim *L*<sub>1</sub> + dim *L*<sub>2</sub>; the two planes give 3 + 1 = 2 + 2.
5. **Direct sum.** When *L*<sub>1</sub> ∩ *L*<sub>2</sub> = {**0**}, each vector of the sum splits as **y** + **z** in only one way: *L*<sub>1</sub> ⊕ *L*<sub>2</sub>.

**Generated (3 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `sum-dim`: Sum and intersection | dim(*L*<sub>1</sub> + *L*<sub>2</sub>) for two spans in *K*<sub>4</sub> | both dim(*L*<sub>1</sub> + *L*<sub>2</sub>) and dim(*L*<sub>1</sub> ∩ *L*<sub>2</sub>), through the formula | backwards: find k so that *L*<sub>1</sub> and *L*<sub>2</sub> share more than **0** (unique k) |
| `meet`: Find the intersection | two planes of *K*<sub>3</sub> through **0**, given by equations: a vector spanning their line | one plane by an equation, one as a span | both planes as spans |
| `split`: Split the vector | *K*<sub>3</sub> = plane ⊕ line, the plane *x*<sub>3</sub> = 0: find the part in the line | a general plane ⊕ line (basis of determinant ±1) | *K*<sub>4</sub> = *L*<sub>1</sub> ⊕ *L*<sub>2</sub>, each of dimension 2 |

**Concept (3):** `c24-union` (two lines through **0** together are not a subspace: why?), `c24-meet` (why an intersection of subspaces is one), `c24-direct` (why a direct sum splits each vector only one way).

**Proof (2):** `p24-meet` (`proofOrder`, 5 lines): sums and multiples of vectors in *L*<sub>1</sub> ∩ *L*<sub>2</sub> stay in both. `p24-direct` (`proofNext`): **y** + **z** = **y**′ + **z**′ ⇒ **y** − **y**′ = **z**′ − **z** lies in both, so it is **0**.

**Boss (1):** `b24-formula`: two spans in *K*<sub>4</sub>; give dim *L*<sub>1</sub>, dim *L*<sub>2</sub>, dim of the sum and of the intersection.

### §2.5 Linear manifolds (pp. 49–51)

The book's linear manifold is the span. Until 2026-12-14 the game used the word for **x**<sub>0</sub> + *L*, the book's hyperplane; that Lesson is now §2.6, and its kinds kept their ids.

**Cards (4)**

1. **A linear manifold.** *L*(**x**<sub>1</sub>, …, **x**<sub>k</sub>): every combination of the vectors, the smallest subspace holding them. Most books today call it the span.
2. **Examples.** A basis spans the whole space; (1, 0, 0), (0, 1, 1) span a plane through **0**; 1, *x*, …, *x*<sup>k</sup> span the polynomials of degree ≤ k.
3. **Dropping a vector.** A combination of the others can be dropped without changing the linear manifold (book 2.53b).
4. **Its basis and dimension.** Drop until the rest are independent: they are a basis, and the dimension is the rank (book 2.54).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `in-span`: In the linear manifold? | α, β with **z** = α**x**<sub>1</sub> + β**x**<sub>2</sub> in *K*<sub>3</sub> | the k that puts a vector of *K*<sub>3</sub> in *L*(**x**<sub>1</sub>, **x**<sub>2</sub>) | the k that puts a vector of *K*<sub>4</sub> in *L*(**x**<sub>1</sub>, **x**<sub>2</sub>, **x**<sub>3</sub>), by a 4 × 4 determinant |
| `dim-span`: Dimension of a linear manifold (was §2.3's) | three vectors in *K*<sub>3</sub>, answer 1–3 | four in *K*<sub>4</sub> | for which k is the dimension 2? (unique integer k) |

**Concept (3):** `c25-smallest` (a subspace holding the vectors holds their linear manifold), `c25-drop` (a combination adds nothing), `c25-four` (more vectors than the dimension are dependent).

**Proof (1):** `p25-drop` (`proofOrder`, 5 lines, book 2.53b): if **x** is a combination of **y**, **z**, …, then *L*(**x**, **y**, **z**, …) = *L*(**y**, **z**, …).

**Boss (1):** `b25-basis`: four vectors of *K*<sub>4</sub> spanning dimension 2 or 3. Give the dimension, and α, β with **x**<sub>3</sub> = α**x**<sub>1</sub> + β**x**<sub>2</sub>.

### §2.6 Hyperplanes (pp. 51–53)

The book's hyperplane is **x**<sub>0</sub> + *L* of any dimension (2.61). This was the game's §2.5 until 2026-12-14; the kinds keep their ids (`on-manifold`, `c25-…`, `p25-start`, `b25-system`) so stars already earned stay. The old §2.6 (one equation, a hyperplane of dimension n − 1) moved to §3.5, where the book's 3.53 says one equation gives dimension n − 1.

**Cards (5)**

1. **A hyperplane.** **x**<sub>0</sub> + *L*: a subspace shifted by a vector. The line (1, 2, 0) + α(1, −1, 1).
2. **Lines and planes.** Its dimension is dim *L*: dimension 1 is a straight line, 2 a plane. Most books today say affine subspace.
3. **Any point can start it.** If **x**<sub>1</sub> is in **x**<sub>0</sub> + *L*, then **x**<sub>1</sub> + *L* is the same hyperplane. The difference of two of its points lies in *L*; its dimension is dim *L*.
4. **Through given points.** The smallest hyperplane through **x**<sub>0</sub>, …, **x**<sub>k</sub> is **x**<sub>0</sub> + *L*(**x**<sub>1</sub> − **x**<sub>0</sub>, …, **x**<sub>k</sub> − **x**<sub>0</sub>).
5. **Solutions of a system.** One solution plus every solution of the system with right-hand sides 0: a hyperplane.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `on-manifold`: Is the point on it? | find k so (…, k, …) lies on **x**<sub>0</sub> + *L*(**u**) in *K*<sub>3</sub> | on the line through two given points | on the plane through three given points (a determinant linear in k) |
| `same-manifold`: Same, parallel or neither | two lines of *K*<sub>3</sub>: the same, parallel but different, or not parallel | two planes of *K*<sub>3</sub> as spans | two planes of *K*<sub>4</sub> |

**Concept (3):** `c25-not-sub` (a hyperplane missing **0** is no subspace), `c25-start` (any point can serve as **x**<sub>0</sub>), `c25-diff` (the difference of two solutions solves the system with 0 on the right).

**Proof (1):** `p25-start` (`proofOrder`, 5 lines): **x**<sub>1</sub> = **x**<sub>0</sub> + **y**<sub>1</sub> gives **x**<sub>0</sub> + **y** = **x**<sub>1</sub> + (**y** − **y**<sub>1</sub>).

**Boss (1):** `b25-system`: a system of 2 equations in 4 or 5 unknowns. Give the dimension of its hyperplane of solutions, and the solution whose other unknowns are 0.

### Unit 2 review, `R2.2`

Named *Spaces inside spaces*, after §2.6, covering §2.4–§2.6.

**Unit 2 adds** 21 Generated stars (7 kinds × 3 levels), 9 Concept, 4 Proof and 3 Boss: **37 stars**. The comment above `LADDER` goes from 242 to 279. Every Concept has 3 versions and every Proof is asked 3 ways (order, wrong line, next line).

---

## Unit 3: Maps between spaces

Planned in full on 2026-12-09. §2.7 stands alone, as §1.9 does, and leads into the maps of Chapter 4. A map is written ω, as in Shilov. Its values are rows of whole numbers or polynomials with whole coefficients.

### §2.7 Morphisms of linear spaces (pp. 53–56)

**Cards (5)**

1. **A morphism.** A map ω from one space to another with ω(**x** + **y**) = ω**x** + ω**y** and ω(α**x**) = αω**x**. ω(*x*<sub>1</sub>, *x*<sub>2</sub>, *x*<sub>3</sub>) = (*x*<sub>1</sub> + *x*<sub>2</sub>, *x*<sub>2</sub> − *x*<sub>3</sub>) takes *K*<sub>3</sub> to *K*<sub>2</sub>.
2. **A basis decides it.** ω(ξ<sub>1</sub>**e**<sub>1</sub> + ⋯ + ξ<sub>n</sub>**e**<sub>n</sub>) = ξ<sub>1</sub>ω**e**<sub>1</sub> + ⋯ + ξ<sub>n</sub>ω**e**<sub>n</sub>: the images of a basis give every image.
3. **Kernel and image.** The kernel, every **x** with ω**x** = **0**, and the image, every ω**x**, are subspaces. For the map above: the kernel is the multiples of (1, −1, −1), the image all of *K*<sub>2</sub>.
4. **Counting dimensions.** dim (kernel) + dim (image) = dim of the space ω starts from: 1 + 2 = 3 above. With the map written as rows, the image’s dimension is the rank.
5. **Isomorphism.** A morphism with kernel {**0**} and image the whole target matches the two spaces one to one. Two spaces are isomorphic exactly when they have the same dimension: components make every space of dimension n isomorphic to *K*<sub>n</sub>, and *a* + *bx* + *cx*² ↦ (*a*, *b*, *c*).

**Generated (3 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `map-image`: Where does it go? | ω given by a formula: find ω**x** | ω given by the images of **e**<sub>1</sub>, **e**<sub>2</sub>, **e**<sub>3</sub> | ω given by the images of another basis: find the components first |
| `morphism-or-not`: Morphism or not? | tap every map of rows that is a morphism, such as (*x*<sub>2</sub>, 2*x*<sub>1</sub>) against (*x*<sub>1</sub> + 1, *x*<sub>2</sub>) | maps of polynomials mixed in: *p* ↦ *p*′, *p* ↦ *p*(2), *p* ↦ *p* + 1 | for which two values of k is ω(*x*<sub>1</sub>, *x*<sub>2</sub>) = (*x*<sub>1</sub> + *x*<sub>2</sub> + (k² − …), …) a morphism? |
| `kernel-dim`: Kernel and image | dim (image) of a map *K*<sub>4</sub> → *K*<sub>3</sub> given by rows | dim (kernel) and dim (image) | find k so the kernel of a map *K*<sub>3</sub> → *K*<sub>3</sub> is more than {**0**} (unique k) |

**Concept (3):** `c27-zero` (why ω**0** = **0**), `c27-one-one` (why kernel {**0**} means no two vectors share an image), `c27-iso` (*K*<sub>3</sub> and the polynomials of degree ≤ 2 are isomorphic, *K*<sub>2</sub> and *K*<sub>3</sub> are not: why).

**Proof (2):** `p27-kernel` (`proofOrder`, 5 lines): the kernel is a subspace, through ω(**x** + **y**) = ω**x** + ω**y** = **0**. `p27-one-one` (`proofNext`): kernel {**0**} and ω**x** = ω**y** give ω(**x** − **y**) = **0**, so **x** = **y**.

**Boss (1):** `b27-values`: *p* ↦ (*p*(0), *p*(1), *p*(−1)) is an isomorphism from the polynomials of degree ≤ 2 to *K*<sub>3</sub>. Find the *p* with given values (whole coefficients).

### Unit 3 review, `R2.3`, and the Chapter review, `R2.C`

`R2.3` is named *Maps between spaces*, after §2.7, covering §2.7 alone. `R2.C` follows it (`needs: 'R2.3'`) and mixes §2.1–§2.7, like Chapter 1’s `R4`.

**Unit 3 adds** 9 Generated stars, 3 Concept, 2 Proof and 1 Boss: **15 stars**. Chapter 2 then holds 96, and the game 294.

## Filling out Chapter 2

Planned on 2026-12-15. All of it was built the same day: §2.1–§2.3 first (25 stars), then §2.4–§2.7 (36). Chapter 2 holds 154 stars and the game 594. The Lessons of Chapters 2–5 were built at about half of Chapter 1's size, which no one had decided. The user asked for them to match it. **The size of a Lesson is now about 22 stars, as Chapter 1 averages: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses.**

| Lesson | Before | Adds | Now |
|---|---|---|---|
| §2.1 | 15 | 1 kind, 1 Concept, 1 Proof, 2 Bosses: 7 | 22 |
| §2.2 | 14 | 1 kind, 1 Concept, 2 Proofs, 2 Bosses: 8 | 22 |
| §2.3 | 12 | 2 kinds, 1 Concept, 1 Proof, 2 Bosses: 10 | 22 |
| §2.4 | 15 | 1 kind, 1 Concept, 1 Proof, 2 Bosses: 7 | 22 |
| §2.5 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| §2.6 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| §2.7 | 15 | 1 kind, 1 Concept, 1 Proof, 2 Bosses: 7 | 22 |
| **Chapter 2** | **93** | **61** | **154** |

- **Nothing existing changes:** no kind is renamed, moved or given other levels, so every star and finished Lesson stays. Only the totals grow, and the game goes from 533 to 594.
- **A Lesson takes no longer to play.** It always has 9 puzzles (6 of them Generated), plus up to 2 due mistakes. More kinds means less repetition inside a run.
- **Each new kind asks for a new skill,** not the same one with bigger numbers. Where a book Problem fits, the plan says "Problem n" (pp. 56–57).
- **The rules above still apply:** every idea gets a card first, short cards, whole numbers, a deeper top level, oracle tests, a browser check, two entries in `more` for each Concept, and a `claim` and `slip` for each Proof.

### §2.1 Definitions: +7

**New card (1): The zero vector needn't be 0.** On the whole number line take **x** ⊕ **y** = *x* + *y* − 3 and α ⊙ **x** = α(*x* − 3) + 3. All eight axioms hold, and the zero vector is 3: 5 ⊕ 3 = 5.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `odd-space`: An unusual space | the zero vector, and −**x** for a given **x** | (α ⊙ **x**) ⊕ (β ⊙ **y**) | **x** ⊕ **y** = *x* + *y* + *c*, α ⊙ **x** = α*x* + *k*α + *m*: the *k* and *m* that make it a space (*k* = *c*, *m* = −*c*) |

- **Concept** `c21-plane`, **Problem 2**: why the plane without the vectors parallel to a line isn't a space (two of those left can add up to one that was removed). Its other versions: two opposite quadrants, and which part of the plane is a space. Problem 1, the first quadrant, was already a version of `c21-not-closed`.
- **Proof** `p21-one-zero` (`proofOrder`, 4 lines, the book's 2.14a): if **0**<sub>1</sub> and **0**<sub>2</sub> are both zero vectors, **0**<sub>1</sub> = **0**<sub>1</sub> + **0**<sub>2</sub> = **0**<sub>2</sub> + **0**<sub>1</sub> = **0**<sub>2</sub>.
- **Boss** `b21-powers`, from **Problem 3**: in the space of positive numbers, with *xy* as the sum and *x*<sup>α</sup> as the multiple, find whole α, β with (α ⊙ 2) ⊕ (β ⊙ 3) = 72 (3 and 2).
- **Boss** `b21-sequences`: the sequences with *x*<sub>*n*+2</sub> = *x*<sub>*n*+1</sub> + *x*<sub>*n*</sub> form a space. Two of them are given by their first terms; find α, β that make a third, then its sixth term.

### §2.2 Linear dependence: +8

**New cards (2).** *Vectors you can't see:* combinations of independent vectors are dependent exactly when the rows of their coefficients are; `dep-letters` relies on it. *Functions can be dependent too:* cos² *t* + sin² *t* − 1 = 0 for every *t*, so cos² *t*, sin² *t* and 1 are dependent; 1, *t*, *t*² are independent (the book's 2.22). For functions, "gives **0**" means for every *t*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `dep-letters`: Vectors you can't see | **x**, **y** are independent: the *k* that makes *a***x** + *b***y** and *c***x** + *k***y** dependent | **x**, **y**, **z** independent: the *k* for three combinations of them | *k* twice, so two answers: **x** + *k***y**, **y** + *k***z**, … |

- **Concept** `c22-functions`: cos² *t*, sin² *t* and 5; its other versions are 2 − *t*, which is 0 at one point only, and (*t* + 1)², *t*², *t*, 1.
- **Proof** `p22-whole` (`proofOrder`, 4 lines, the book's 2.23a): if some of the vectors are dependent, all of them together are. Give the others the coefficient 0.
- **Proof** `p22-powers` (`proofOrder`, 5 lines, a case of **Problem 5**): 1, *t*, *t*² are independent. Put *t* = 0, then 1 and −1, into α + β*t* + γ*t*² = 0; add and subtract.
- **Boss** `b22-cycle`: (*k*, *a*, *a*), (*a*, *k*, *a*), (*a*, *a*, *k*): both *k* that make them dependent, *a* and −2*a*.
- **Boss** `b22-values`, **Problem 5**: three powers of *t*. Their values at *t* = 1, 2, 3 make a 3 × 3 determinant: find it, and it isn't 0, so they are independent.

### §2.3 Bases, components, dimension: +10

**New cards (3):**

1. **Components add and scale.** In one basis, the components of **x** + **y** are the sums, and those of α**x** are α times as big (the book's 2.33). A basis turns any vector into a row of numbers.
2. **Counting what's free.** A space's dimension is the number of things you can still choose: rows of *K*<sub>4</sub> with *x*<sub>1</sub> = *x*<sub>2</sub> and *x*<sub>3</sub> = 0 have 2. Each rule that doesn't follow from the others takes one away.
3. **No finite basis.** All polynomials together need 1, *x*, *x*², … without end: the space is **infinite-dimensional**.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `component-math`: Working in components | the components of α**x** + β**y** from those of **x** and **y** | from the components of *a***x** + **y** and *b***x** + **y** to those of **x** | the *k* for which **x** + *k***y** has no **f**<sub>2</sub> in it, then its other components |
| `space-dim`: How much is free? | rows with given rules (*x*<sub>1</sub> = *x*<sub>2</sub>, *x*<sub>3</sub> = 0) | polynomials of degree ≤ *n* that are 0 at given points, or equal at two | rows or polynomials with a symmetry: *x*<sub>*i*</sub> = *x*<sub>*n*+1−*i*</sub>, *p*(−*x*) = *p*(*x*), or −*p*(*x*) |

- **Concept** `c23-infinite`: why all the polynomials together have no finite basis.
- **Proof** `p23-enough` (`proofOrder`, 5 lines, the book's 2.34): in a space of dimension *n*, *n* independent vectors are a basis. Any **x** makes *n* + 1 vectors, so they are dependent; its coefficient isn't 0; solve for **x**.
- **Boss** `b23-swap`: a basis **f**<sub>1</sub>, **f**<sub>2</sub>, **f**<sub>3</sub>, and **g** = α**f**<sub>1</sub> ± **f**<sub>2</sub> + β**f**<sub>3</sub> in place of **f**<sub>2</sub>. From the components of **x** in the old basis, find the new ones.
- **Boss** `b23-positive`, **Problems 7 and 8**: the space of positive numbers again. Any number but 1 is a basis. Find the component of 64 in the basis 4 (3), and the dimension (1).

### §2.4 Subspaces: +7

This adds what the book has and the game left out: 2.46 and 2.48–2.49. Chapter 6 leans on them.

**New cards (2, built as 3: classes have a card of their own):**

1. **Finishing a basis.** A basis of *L* can always be extended to one of the whole space. The added vectors span a **complement** *M*: *K*<sub>*n*</sub> = *L* ⊕ *M*, and dim *M* = *n* − dim *L*. There are many complements.
2. **The factor space.** **x** and **y** are in one **class** when **x** − **y** lies in *L*. Classes add and scale like vectors, and make the **factor space** *K*/*L*, of dimension *n* − dim *L*. With *L* the multiples of (0, 0, 1), a class of *K*<sub>3</sub> is a vertical line, and *K*/*L* is a plane of them.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `factor-space`: Classes | dim *K*/*L*, for a span *L* in *K*<sub>4</sub> | the *k* that puts **y** in the class of **x** | in the class of **x**, the vector whose first dim *L* entries are 0 |

- **Concept** `c24-classes`: two classes share every vector or none. Its other versions: which class is the zero of *K*/*L*, and why dim *K*/*L* isn't dim *K*.
- **Proof** `p24-whole` (`proofOrder`, 5 lines, **Problem 10**): if *L* has the dimension of *K*, then *L* = *K*.
- **Boss** `b24-bounds`, the book's 2.47c: subspaces of dimension *p* and *q* in *K*<sub>*n*</sub>, *p* + *q* > *n*. Find the least and the greatest dimension their intersection can have: *p* + *q* − *n*, and the smaller of *p* and *q*.
- **Boss** `b24-three`: *K*<sub>4</sub> is the direct sum of three subspaces, of dimensions 1, 1 and 2 (the book's 2.45 has any number). Split **x** and give its part in the third.

### §2.5 Linear manifolds: +11

**New cards (1, built as 3).** Two more show the equation as a determinant and say when two sets span the same linear manifold, since `span-equation` and `same-span` rely on both.

**From vectors to an equation.** *L*((1, 0, 2), (0, 1, −1)) holds α(1, 0, 2) + β(0, 1, −1) = (α, β, 2α − β), so it is the plane *x*<sub>3</sub> = 2*x*<sub>1</sub> − *x*<sub>2</sub>. An equation checks a vector at sight.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `span-equation`: The equation of a span | *a*, *b* with *x*<sub>3</sub> = *ax*<sub>1</sub> + *bx*<sub>2</sub>, the vectors given as on the card | *ax*<sub>1</sub> + *bx*<sub>2</sub> + *cx*<sub>3</sub> = 0 for any two vectors of *K*<sub>3</sub> (any multiple accepted) | three vectors of *K*<sub>4</sub>: four coefficients |
| `same-span`: The same linear manifold? | which vectors lie in *L*(**x**<sub>1</sub>, **x**<sub>2</sub>) (pick every one) | which pairs span the same one (pick every one) | *k* and *m* that put **y**<sub>1</sub> and **y**<sub>2</sub> in *L*(**x**<sub>1</sub>, **x**<sub>2</sub>), so the two spans agree |

- **Concept** `c25-change`: replacing **x**<sub>2</sub> by **x**<sub>2</sub> + 3**x**<sub>1</sub> keeps the linear manifold. Its other versions: replacing it by 0·**x**<sub>2</sub>, and by a multiple of **x**<sub>1</sub>, don't (the vectors being independent).
- **Proof** `p25-inside` (`proofOrder`, 4 lines, the book's 2.53a): if **x**′, **y**′ lie in *L*(**x**, **y**), so does all of *L*(**x**′, **y**′).
- **Proof** `p25-most` (`proofOrder`, 5 lines, the book's 2.54): a largest independent part of the vectors is a basis of their linear manifold.
- **Boss** `b25-cycle`: **x**<sub>1</sub>, …, **x**<sub>*n*</sub> are independent. Find the dimension of the span of the differences **x**<sub>1</sub> − **x**<sub>2</sub>, …, **x**<sub>*n*</sub> − **x**<sub>1</sub> (always *n* − 1), and of the sums **x**<sub>1</sub> + **x**<sub>2</sub>, …, **x**<sub>*n*</sub> + **x**<sub>1</sub> (*n* when *n* is odd, *n* − 1 when even).
- **Boss** `b25-roots`: *p* = *x*³ + *kx*² + *mx* + *c* lies in the span of (*x* − *a*)(*x* − *b*) and *x*(*x* − *a*)(*x* − *b*). Find *k* and *m*, from *p*(*a*) = *p*(*b*) = 0.

### §2.6 Hyperplanes: +11

**New cards (2, built as 3: a shifted plane's equation, which `line-point` needs at its top level):**

1. **The line through two points.** α**x** + (1 − α)**y** runs through **x** (α = 1) and **y** (α = 0). A hyperplane holds the whole line through any two of its points.
2. **Holding two hyperplanes.** The smallest hyperplane holding **x**<sub>1</sub> + *L*<sub>1</sub> and **x**<sub>2</sub> + *L*<sub>2</sub> is **x**<sub>1</sub> + *L*<sub>1</sub> + *L*<sub>2</sub> + *L*(**x**<sub>2</sub> − **x**<sub>1</sub>). Two lines that neither meet nor are parallel need dimension 3.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `line-point`: Along a line | the point α**x** + (1 − α)**y** | the α of a given point | where the line through two points meets the plane **x**<sub>0</sub> + *L*(**u**, **v**) |
| `hyper-through`: The smallest one | the dimension of the smallest hyperplane through 3 or 4 points | the same for two lines of *K*<sub>4</sub>: 1, 2 or 3 | the *k* that puts two lines of *K*<sub>3</sub> in one plane |

- **Concept** `c26-line`, **Problem 12**: what holding α**x** + (1 − α)**y** for every α says about a set.
- **Proof** `p26-one` (`proofOrder`, 5 lines, the book's 2.63): a hyperplane is the shift of only one subspace.
- **Proof** `p26-solutions` (`proofLine`, 5 lines, the book's 2.62b): the solutions of a system are one solution plus every solution with 0 on the right.
- **Boss** `b26-smallest`, **Problems 13 and 14**: hyperplanes of dimensions *p*, *q* and *r* in a space of large dimension. What dimension is sure to hold the first two (*p* + *q* + 1), and all three (*p* + *q* + *r* + 2)?
- **Boss** `b26-meet`: two planes of *K*<sub>4</sub> can meet in a single point. Find it.

### §2.7 Morphisms of linear spaces: +7

**New cards (1, built as 2).** The second says which vectors share an image, for `b27-same`.

**Onto, and one to one.** An **epimorphism** reaches every vector of the target: the images of a basis span it. A **monomorphism** never sends two vectors to one: the images of a basis are independent. Both at once: an isomorphism. The card "Kernel and image" also gains the book's words, **null space** and **range**, which Chapter 4 uses.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `epi-mono`: Onto, one to one, both or neither | from the images of a basis: which of the four | maps between different spaces (pick every epimorphism, or every monomorphism) | the *k* for which a map from *K*<sub>4</sub> to *K*<sub>3</sub> is *not* an epimorphism |

- **Concept** `c27-sizes`: no morphism from *K*<sub>3</sub> to *K*<sub>4</sub> is an epimorphism, and none from *K*<sub>4</sub> to *K*<sub>3</sub> is a monomorphism: why.
- **Proof** `p27-images` (`proofOrder`, 5 lines, the book's 2.73c): if the images of a basis are independent, ω is a monomorphism.
- **Boss** `b27-powers`, **Problem 15**: ω takes the positive numbers of Problem 3 to the number line, an isomorphism. ω(4) = 6; find ω(2) and ω(32) (3 and 15).
- **Boss** `b27-same`: the book's 2.76b. ω goes from *K*<sub>3</sub> to *K*<sub>2</sub>, and one **x** with ω**x** = **y** is given. Find the other one whose first entry is a given number: **x** plus a vector of the null space.

### Building it

- **Two steps,** each with its tests, `make check`, a browser check of every new kind, and a commit on the user's yes: §2.1–§2.3 (25 stars), then §2.4–§2.7 (36).
- **`R2.1`, `R2.2`, `R2.3` and `R2.C`** cover Lessons, not kinds, so they pick the new puzzles up by themselves.
- **Update with it:** the star totals in `test/game.test.js` and above `LADDER`, the `?v=` of changed scripts, and `book-check.md`, whose §2.4 and §2.7 gaps close.

---

## Still to check against the book

1. **Pages:** the page ranges above.
2. **Axioms:** Shilov's own numbering of the axioms. If it differs, renumber the card and the puzzles that cite it together.
3. **Problems:** the end-of-chapter problems, which could replace or join the Bosses.
