# Chapter 11, Finite-dimensional algebras and their representations: the plan

Drafted on 2026-12-22, with Lessons of Chapter 1's size from the start. All three Units and the Chapter review are built. Written from the book itself (the scan in `library/math/linear-algebra-shilov.pdf`, pp. 312–334, and its answers on pp. 376–377; book page = PDF page − 12).

## The chapter, from the book

The whole chapter is starred, Shilov's mark for what can be skipped.

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 11.1 | More on Algebras | 312–313 | the book |
| 11.2 | Representations of Abstract Algebras | 313–314 | the book |
| 11.3 | Irreducible Representations and Schur's Lemma | 314–315 | the book |
| 11.4 | Basic Types of Finite-Dimensional Algebras | 315–318 | the book |
| 11.5 | The Left Regular Representation of a Simple Algebra | 318–320 | the book |
| 11.6 | Structure of Simple Algebras | 320–322 | the book |
| 11.7 | Structure of Semisimple Algebras | 323–327 | the book |
| 11.8 | Representations of Simple and Semisimple Algebras | 327–331 | the book |
| 11.9 | Some Further Results | 331–332 | the book |
| | Problems (17) | 332–334 | the book |

**The question of the chapter:** an algebra is a space whose elements multiply. Which algebras are there, and in how many ways can one act on a space? For the semisimple ones, over the complex numbers, the answer is complete: they are rows of square matrices, and every action of one is made of a few smallest actions, repeated.

- **§11.1 has no Lesson of its own.** It is one page with one idea, adding a unit, and §11.2 uses it at once. §11.2's cards and puzzles take it in, as §8.2 did for §8.1.
- **§11.9 gets a Lesson,** though the book only quotes three results there. Problems 13–17 prove much of what stands behind them.
- **The hard part is that the book has almost no numbers.** Every proof is general, and there is one worked example in the chapter. So each Lesson works on small algebras whose elements the player can write down: 2 × 2 and 3 × 3 matrices, remainders modulo a polynomial (§6.2), quaternions, and the permutations of three things.

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| exact (or faithful) representation | different elements give different operators | "faithful", as today; "exact" once |
| morphism T: **A** → **B**(**K**) | *a* ↦ *T<sub>a</sub>*, keeping sums, products and numbers | "representation"; morphisms of algebras are §6.2's |
| **A**<sup>+</sup> | **A** with a unit added | the same |
| commutator of an algebra | all operators commuting with it | **"commutant"**, as today. A "commutator" now means *AB* − *BA*, which `b45-commutator` uses. The card says so once |
| Ā, Ā̄ | commutant, second commutant | *A*′, *A*″, as today |
| **B**(**X**<sub>1</sub>, …, **X**<sub>*n*</sub>) | rows of operators, multiplied place by place | "a row of matrices", or blocks down a diagonal |
| linear manifold spanned by | span | "span" |
| radical algebra | an algebra with no irreducible representation | the same; §11.9 shows it is what is called a nilpotent algebra |

**Slips in the book:**

- **Problem 11** asks to prove *B*″ = *B* for *every* semisimple algebra of operators. It needs the unit matrix in *B*. The matrices ‖λ 0; 0 0‖ form a simple algebra of dimension 1, but *B*′ and *B*″ are both all the diagonal matrices, of dimension 2. The game says "containing *E*".
- **Problem 12** prints *B*″ = *B* for the polynomials in one operator *A*. That always holds. The answer, one Jordan block for each root, is the condition for *B*′ = *B*, and the game asks that.
- **11.31 and 11.41:** a "minimal" invariant subspace is defined as a proper one. For **A** = *C* there is no proper one, so the proof in 11.41 finds nothing to use. The game says "smallest nonzero invariant subspace", which covers that case.

## What earlier chapters already cover, and what is missing

- **Already there:** algebras, ideals of polynomials, morphisms, kernels and remainders that multiply (§6.2); nilpotent operators and flags of null spaces (§6.1); what commutes with one operator (§6.8); invariant subspaces (§4.8); block matrices (§4.5); adjoint operators and orthogonal complements (§9.1, §9.3).
- **So Chapter 11 must not ask those again.** `commute-with` and `b68-commutant` count what commutes with *one* operator. Here it is always a whole algebra, and what is asked is its structure. `p62-kernel` already proves that a kernel is an ideal, so §11.2 only uses it. `poly-mod` already multiplies remainders, so §11.2 asks for the *matrix* of such a multiplication.
- **Missing, and taught here:** left, right and two-sided ideals told apart (§11.4, §11.5); idempotents (§11.5); trace as a tool for counting blocks (§11.8).
- **Beyond the book, but small:** quaternions, and the group algebra of three things' permutations. Both are the reason the theory was made, and both have whole numbers. Neither needs group theory: a card shows the six rearrangements.
- **Left out on purpose:** composition series as a subject (11.71). One card says "take off one simple piece at a time", which is all the proof uses.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Algebras as matrices | §11.2, §11.3 | `R11.1` |
| 2 | One solid block | §11.4, §11.5, §11.6 | `R11.2` |
| 3 | Taking an algebra apart | §11.7, §11.8, §11.9 | `R11.3` |
| | Chapter review | §11.2–§11.9 | `R11.C` |

- **Stars:** every Lesson has 22: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. The Units hold 44, 66 and 66, and Chapter 11 **176**, like Chapters 6 and 8. The game goes from 1608 to **1784**.
- **The rules in `chapter-2.md` to `chapter-10.md` apply:** a card before every idea, short cards with a worked example, a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `VERSIONS.more` for each Concept, a `claim` and `slip` (or `fix`) for each Proof, and no card tables inside a question.
- **Every space is complex** from §11.3 on, as in the book, but the numbers shown are whole.
- **Marks:** ‡ is a level with the `i` key. No puzzle needs fractions: an idempotent such as ½(1 + *g*) is asked for as twice itself.
- **Checked by computer** (sympy, 2026-12-22): the slips above and the example numbers on the cards marked ✓.

---

## Unit 1: Algebras as matrices

### §11.2 Representations of Abstract Algebras (pp. 312–314, with §11.1)

The book: an algebra without a unit can be given one (11.12). A representation sends each element to an operator, keeping the operations; its kernel is a two-sided ideal; equivalent, restricted and direct-sum representations (11.21). Left multiplication is a representation of **A** on itself, so every algebra is an algebra of matrices (11.22).

**Cards (10):**

1. **A table is enough.** An algebra is fixed by the products of its basis elements. 1 and *i* with *i*² = −1; 1 and ε with ε² = 0. Two small tables side by side.
2. **When the order counts.** The matrix unit *E<sub>jk</sub>* has a single 1, in row *j*, column *k*. *E*<sub>12</sub>*E*<sub>21</sub> = *E*<sub>11</sub> but *E*<sub>21</sub>*E*<sub>12</sub> = *E*<sub>22</sub>, and *E*<sub>12</sub>*E*<sub>12</sub> = 0.
3. **No unit? Add one.** Sums *a* + λ, multiplied out: (*a* + λ)(*b* + μ) = (*ab* + λ*b* + μ*a*) + λμ.
4. **A representation.** Each element becomes a matrix, and products stay products. *a* + *bi* ↦ ‖*a* −*b*; *b* *a*‖.
5. **Faithful or not.** The elements sent to 0 form the kernel, a two-sided ideal. Faithful means only 0 goes to 0. Shilov also says "exact".
6. **An algebra acts on itself.** *T<sub>a</sub>b* = *ab*, the left regular representation. For *a* + *b*ε in the basis 1, ε: ‖*a* 0; *b* *a*‖. ✓
7. **So every algebra is matrices.** With a unit, *T<sub>a</sub>*1 = *a*, so *a* ≠ 0 gives *T<sub>a</sub>* ≠ 0.
8. **The same in another basis.** *UT*′<sub>*a*</sub> = *T*″<sub>*a*</sub>*U* for every *a*: equivalent. Then each *T*′<sub>*a*</sub> and *T*″<sub>*a*</sub> have the same trace.
9. **Quaternions.** On 16 October 1843, walking along a canal in Dublin, Hamilton found *i*² = *j*² = *k*² = *ijk* = −1. The price was *ij* = −*ji*. ✓
10. **Where the word comes from.** *Al-jabr*, "restoring", from the title of al-Khwarizmi's book. It named a method for equations. In 1870 Benjamin Peirce's *Linear Associative Algebra* asked this chapter's question: which systems of multiplying are possible? He listed those of dimension up to 6.

**Terms:** matrix unit (2), representation (4), faithful, kernel (5), left regular representation (6), equivalent (8), quaternion (9).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `algebra-table`: Multiply by the table | the product of two elements from a full table, basis *x*, *y*, no unit | the product in an algebra that doesn't commute, basis 1, *x*, *y* | a *k* that keeps (*xx*)*y* = *x*(*xy*), when *xy* = *ky* (either is accepted) |
| `add-unit`: With a unit added | (*a* + λ)(*b* + μ) when all products in **A** are 0 | the same with a given table | the inverse of 1 + *a*, with *a*³ = 0 |
| `left-regular`: The matrix of multiplying by *a* | the matrix of *T<sub>a</sub>*, basis 1, *x* | the trace of *T<sub>a</sub>* for a basis of three | the *b* with *ab* = *c*, by solving with *T<sub>a</sub>* |
| `rep-or-not`: Fit the representation | the two missing entries of the image of *x*, from *x*² = *px* + *q* | the dimension of the kernel | the *k* that makes two representations equivalent, by traces |

- **Concept** `c112-unit`: does an algebra where every product is 0 have a unit? No. Other versions: what the unit of **A** is worth inside **A**<sup>+</sup> (an idempotent, no longer the unit).
- **Concept** `c112-kernel`: *T*<sub>*a*</sub> = 0 and *b* is any element. What of *T<sub>ab</sub>* and *T<sub>ba</sub>*? Both 0.
- **Concept** `c112-trace`: two representations give the same element traces 3 and 5. Equivalent? No.
- **Concept** `c112-self`: why does card 7 need the unit? Without one, *ab* can be 0 for every *b*.
- **Proof** `p112-regular`, 11.22 (`proofOrder`, 5 lines): *T<sub>ab</sub>* = *T<sub>a</sub>T<sub>b</sub>*, by associativity.
- **Proof** `p112-embed`, 11.22 (`proofOrder`, 5 lines): every algebra has a faithful representation: add a unit, act on **A**<sup>+</sup>, restrict.
- **Proof** `p112-ideals` (`proofLine`, 4 lines): the invariant subspaces of the left regular representation are the left ideals. The wrong line multiplies on the right.
- **Boss** `b112-quaternion`: the product of two quaternions, four components. (1 + *i*)(1 + *j*) = 1 + *i* + *j* + *k*. ✓
- **Boss** `b112-remainder`: remainders modulo a cubic *Q*. Find the last column of the matrix of multiplying by *x*, then the trace of the matrix of *x*².
- **Boss** `b112-table`: two 2 × 2 matrices *X*, *Y*. Find *YX* as α*E* + β*X* + γ*Y* + δ*XY*.

### §11.3 Irreducible Representations and Schur's Lemma (pp. 314–315)

The book: irreducible means not trivial and with no proper invariant subspace (11.31); that is so exactly when every nonzero vector is cyclic (11.32). Schur's lemma: over *C*, only the multiples of *E* commute with all of an irreducible representation (11.33).

**Cards (10):**

1. **Invariant for all of them.** A subspace that *every* *T<sub>a</sub>* keeps. For ‖1 0; 0 2‖ alone, both axes. For ‖0 1; 1 0‖ alone, both diagonals.
2. **Together, nothing is left.** Those two have no invariant line in common. The algebra they make is irreducible. ✓
3. **What is always reducible.** Upper triangular matrices: the first axis is invariant for all.
4. **Cyclic vectors.** *z* is cyclic if the *T<sub>a</sub>z* fill the space. In a row: *z* → *T<sub>a</sub>z*.
5. **Irreducible means every *z* ≠ 0 is cyclic.** All the *T<sub>a</sub>z* form an invariant subspace, so it is nothing or everything.
6. **Schur's lemma.** If *S* commutes with every *T<sub>a</sub>* of an irreducible representation, *S* = λ*E*.
7. **Why.** *S* has an eigenvector *x*. Then *S*(*T<sub>a</sub>x*) = λ*T<sub>a</sub>x*, and the *T<sub>a</sub>x* are everything.
8. **Over the real numbers it fails.** The rotations of the plane leave no real line, yet they commute with each other. The step that breaks is "*S* has an eigenvector".
9. **When everything commutes.** If the algebra commutes, each *T<sub>a</sub>* is itself such an *S*, so an irreducible representation has dimension 1.
10. **Who was Schur?** Issai Schur used the lemma in 1905 to rebuild his teacher Frobenius's theory of representations. In quantum mechanics it explains why states that symmetry turns into each other have the same energy.

**Terms:** irreducible (2), cyclic vector (4), Schur's lemma (6).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `common-line`: A line for both | a common eigenvector of two 2 × 2 matrices (any multiple) | the *k* that gives them one | a common eigenvector of two 3 × 3 matrices (any multiple) |
| `cyclic-vector`: How far does *z* reach? | *u*, *v* with (*uE* + *vA*)*z* = *y* | the dimension of all *T<sub>a</sub>z*, for a pattern of order 4 | the *k* for which *z* isn't cyclic |
| `schur-scalar`: Which multiple of *E*? | λ and det *S*, from the trace of *S* = λ*E* and its order | λ for *S* = *A*² + *B*², when *AB* = −*BA* | the *k* that makes *H*² + *k*(*XY* + *YX*) a multiple λ*E*, and λ, for ladder matrices of order 3 |
| `one-line-reps`: Commuting algebras | both numbers *x* can go to, when *x*² = *px* + *q* | what a given element goes to, *x*'s value given | how many one-line representations two commuting generators have |

- **Concept** `c113-irreducible`: *A* alone, order 2 or more, over *C*: can its algebra be irreducible? Never. Other version: two operators, yes.
- **Concept** `c113-real`: card 8's step. Which line of the proof needs complex numbers?
- **Concept** `c113-trivial`: a one-dimensional representation with every *T<sub>a</sub>* = 0 has no proper invariant subspace. Irreducible? No, by definition: trivial ones don't count.
- **Concept** `c113-cyclic`: one vector is cyclic. Is the representation irreducible? Not from one. Every nonzero vector must be.
- **Proof** `p113-cyclic`, 11.32 (`proofOrder`, 5 lines).
- **Proof** `p113-schur`, 11.33 (`proofOrder`, 5 lines).
- **Proof** `p113-two` (`proofLine`, 5 lines): *U* with *UT*′<sub>*a*</sub> = *T*″<sub>*a*</sub>*U* between two irreducible representations is 0 or an isomorphism, the form most books give today. The wrong line says the kernel is invariant for *T*″.
- **Boss** `b113-ladder`: *X* and *Y* of order 3, a 2-dimensional piece and a trivial one, hidden by a change of basis. *S* = *H*² + *k*(*XY* + *YX*), with *H* = *XY* − *YX*, commutes with both but isn't a multiple of *E*. Find its root λ ≠ 0, and a vector that both send to **0** (any multiple).
- **Boss** `b113-average`: add up *gMg*<sup>−1</sup> over *g* = *E*, diag(1, −1), the swap, and their product. The sum is λ*E* with λ = 2 tr *M*. ✓ Find it, and the missing entry of a second matrix whose sum is given.
- **Boss** `b113-pair`: two 3 × 3 matrices with a common invariant plane and no common eigenvector. Find the plane, as an equation (any multiple).

---

## Unit 2: One solid block

### §11.4 Basic Types of Finite-Dimensional Algebras (pp. 315–318)

The book: simple means no proper two-sided ideal; all matrices of order *n* are one, and every simple algebra has a faithful irreducible representation (11.41). Semisimple: the irreducible representations together tell all elements apart (11.42). Radical: no irreducible representation at all (11.43). The radical of any algebra is what all of them send to 0 (11.44).

**Cards (10):**

1. **Three kinds of ideal.** Left: *ab* stays in for *b* in it. Right: *ba* does. Two-sided: both.
2. **One entry gives all.** *E<sub>jr</sub>AE<sub>sk</sub>* = *a<sub>rs</sub>E<sub>jk</sub>*. So a two-sided ideal with one nonzero matrix has them all.
3. **Simple.** No two-sided ideals but 0 and itself, and not all products 0. All matrices of order *n*.
4. **Rows of numbers.** (*a*<sub>1</sub>, *a*<sub>2</sub>, *a*<sub>3</sub>) multiplied place by place. Not simple: *a*<sub>1</sub> = 0 is an ideal. But every nonzero element shows in some place.
5. **Semisimple.** Each nonzero element is seen by some irreducible representation.
6. **Radical algebras.** *c*<sub>1</sub>*z* + ⋯ + *c<sub>n</sub>z<sup>n</sup>* with *z*<sup>*n*+1</sup> = 0. Every element has a power that is 0, and no irreducible representation sees any.
7. **The radical.** What every irreducible representation sends to 0. A two-sided ideal.
8. **Worked: upper triangular.** ‖*a* *b*; 0 *d*‖ has two irreducible representations, *a* and *d*. So the radical is all ‖0 *b*; 0 0‖. ✓
9. **Worked: remainders.** Modulo (*x* − 1)²(*x* − 2), the irreducible representations are *x* ↦ 1 and *x* ↦ 2. The radical is the multiples of (*x* − 1)(*x* − 2), of dimension 1. ✓
10. **Four examples, side by side.** A `cases` table: 2 × 2 matrices, simple; rows of numbers, semisimple; *z*, *z*², radical; upper triangular, none of these.

**Terms:** left, right and two-sided ideal (1), simple (3), semisimple (5), radical algebra (6), radical (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `unit-moves`: Moving an entry | the one nonzero entry of *E<sub>jr</sub>AE<sub>sk</sub>*, and its place | *j*, *r*, *s*, *k* that bring a given entry to a given place | rows and columns *x*, *y* with *xAy* = 1, *A* 2 × 2 (any are accepted) |
| `ideal-size`: How big is the ideal? | the dimension of the ideal two rows of numbers make | the same in a row of matrix blocks | the same modulo a polynomial with a double root |
| `radical-size`: How big is the radical? | modulo a factored polynomial | of a block triangular algebra, from its pattern | the *k* that puts a cubic element in the radical |
| `algebra-type`: Which type? | from the shape of the matrices | the remainders that a given polynomial divides | from a table of products |

- **Concept** `c114-zero`: one dimension, all products 0. No proper ideals at all. Simple? No, by definition.
- **Concept** `c114-unit`: can a radical algebra have a unit? No. Other version: why not (*e*<sup>*n*</sup> = *e*, never 0).
- **Concept** `c114-commutes`: a simple algebra over *C* that commutes: how big? Dimension 1.
- **Concept** `c114-square`: *a* ≠ 0 and *a*² = 0. Must the algebra have a radical? No: *E*<sub>12</sub> in a simple one. Other version: if the algebra commutes, yes.
- **Proof** `p114-matrices`, 11.41 (`proofOrder`, 5 lines): card 2.
- **Proof** `p114-kernel`, 11.41 (`proofOrder`, 4 lines): in a simple algebra, every irreducible representation is faithful.
- **Proof** `p114-powers`, 11.43 (`proofLine`, 5 lines): card 6 has no irreducible representation. The wrong line says *Z* has an inverse.
- **Boss** `b114-cubic`: modulo (*x* − *a*)²(*x* − *b*), multiplied out. Find *a* and *b*, and the radical's generator, *x*² + *px* + *q*.
- **Boss** `b114-blocks`: a block triangular algebra: its dimension, its radical's, and what is left, a sum of squares. Sizes 2, 1: 7, 2 and 5. ✓
- **Boss** `b114-all`: one matrix *A* of order 3. Find *x*, *q*, *s* with *x* · *E<sub>jq</sub>AE<sub>sk</sub>* = *mE<sub>jk</sub>*: only one entry of *A* divides *m*.

### §11.5 The Left Regular Representation of a Simple Algebra (pp. 318–320)

The book: each smallest left ideal of a simple algebra carries the standard representation and has a right unit (11.51). Such ideals can be split off one at a time (11.52), so the left regular representation is a direct sum of copies of the standard one (11.53), and a simple algebra has a unit (11.54).

**Cards (9):**

1. **One column at a time.** Matrices with only column *k* nonzero form a left ideal: *AB* works on each column of *B* alone.
2. **The matrix algebra is its columns.** *n* columns, *n* left ideals of dimension *n*, each a copy of the space itself.
3. **Worked, *n* = 2.** *T<sub>A</sub>* in the basis *E*<sub>11</sub>, *E*<sub>21</sub>, *E*<sub>12</sub>, *E*<sub>22</sub> is *A* twice down the diagonal. So tr *T<sub>A</sub>* = 2 tr *A*. ✓
4. **Other left ideals.** All matrices that send given vectors to 0. If those fill *r* dimensions, the ideal has *n*(*n* − *r*).
5. **Right ideals.** All matrices whose range is inside a given subspace. Rows in place of columns.
6. **A right unit.** *be* = *b* for every *b* in the ideal. For column 1, *E*<sub>11</sub>, but ‖1 0; 5 0‖ as well.
7. **Idempotents.** Then *e*² = *e*. The word is Benjamin Peirce's, from 1870: Latin *idem*, "the same", and *potens*, "having power".
8. **An idempotent splits everything.** *a* = *ae* + (*a* − *ae*): one part in the ideal, one that *e* kills.
9. **Adding units up.** Right units that kill each other's ideals add. When the ideals fill the algebra, the sum is a unit.

**Terms:** smallest left ideal (1), right unit (6), idempotent (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `ideal-sides`: Left and right ideals | the dimension of the left ideal killing *r* given directions | of the left or right ideal one matrix makes, from its rank | of what a left and a right ideal share: (*n* − *r*)*s* |
| `right-units`: *be* = *b* | *p*, *q* that make a right unit of a smallest left ideal (any are accepted) | the idempotent with a given null space and a given fixed vector | a row of *e*<sub>2</sub> = *e*<sub>3</sub> − *e*<sub>1</sub>*e*<sub>3</sub>, as in 11.52, order 3 |
| `split-by-e`: Split by an idempotent | *ae*, for a given *a* and *e* | *a* − *ae* | one of the four parts *eae*, *ea*(1 − *e*), … |
| `regular-trace`: Copies down the diagonal | tr *T<sub>A</sub>* | det *T<sub>A</sub>* = (det *A*)<sup>*n*</sup> | the trace of *X* ↦ *AXB*: tr *A* · tr *B* |

- **Concept** `c115-one-side`: *e* is a right unit of a column ideal. Is *eb* = *b* too? Not in general.
- **Concept** `c115-copies`: why do all columns give the same representation? Each is *A* acting on a column.
- **Concept** `c115-maximal`, **Problem 3**: the largest proper left ideals of the matrices of order *n*: those that kill one vector, up to a factor. Other version: the smallest, or the right ideals.
- **Concept** `c115-complement`: *e* is idempotent. What is 1 − *e*? Idempotent too, and *e*(1 − *e*) = 0.
- **Proof** `p115-same`, 11.51 (`proofOrder`, 5 lines): *Ub* = *T<sub>b</sub>x* is an isomorphism from the ideal to the space.
- **Proof** `p115-lemma`, 11.52 (`proofOrder`, 4 lines).
- **Proof** `p115-unit`, 11.54 (`proofLine`, 5 lines): a right unit is a unit. The wrong line uses *ea* = *a* before it is proved.
- **Boss** `b115-left`, **Problem 1**: two matrices of order 3. Find the direction the left ideal they make sends to 0, and the *k* that puts a third matrix in the ideal. (The dimension is 6 each time, so the walkthrough gives it.)
- **Boss** `b115-right`, **Problem 2**: the same for a right ideal: the plane its ranges stay in, as an equation, and the *k* that puts a third matrix in it.
- **Boss** `b115-four`: an idempotent *e* of rank *r* in the matrices of order *n*: the dimensions of its four parts, *r*², *r*(*n* − *r*) twice, (*n* − *r*)². For 3 and 2: 4, 2, 2, 1. ✓ Orders 3 to 5; *e* is given as a matrix, not diagonal.

### §11.6 Structure of Simple Algebras (pp. 320–322)

The book: the commutant of an algebra (11.61). Left and right multiplications are each other's commutants (11.62). For a simple algebra in its standard representation, the second commutant is the algebra itself (11.63). With Schur's lemma this gives the first structure theorem: every simple algebra is all operators of some space (11.64).

**Cards (10):**

1. **The commutant.** *A*′ is everything that commutes with all of *A*. Shilov calls it the "commutator"; today that word means *AB* − *BA*.
2. **Worked.** The diagonal matrices of order 2 commute only with diagonal ones: *A*′ = *A*. All matrices commute only with λ*E*.
3. **The bigger, the smaller.** More operators, more conditions. A pair: *A* grows, *A*′ shrinks.
4. **Left and right.** *S*(*ab*) = *aS*(*b*) for all *a*, *b* means *S*(*a*) = *aS*(1): *S* is multiplying on the right.
5. **Copies.** All ‖*M* 0; 0 *M*‖ commute exactly with ‖λ<sub>11</sub>*E* λ<sub>12</sub>*E*; λ<sub>21</sub>*E* λ<sub>22</sub>*E*‖. *m* copies of order *n*: dimensions *n*² and *m*².
6. **Twice.** Do it again and the copies come back: *A*″ = *A*. Not for every algebra: the upper triangular matrices have *A*′ = {λ*E*}, so *A*″ is all matrices. ✓
7. **First structure theorem.** Irreducible, so *A*′ = {λ*E*} by Schur. So *A*″ is everything. But *A*″ = *A*.
8. **What it says.** A simple algebra over *C* has dimension 1, 4, 9, 16, …, and one kind for each.
9. **Over other numbers.** Quaternions are simple over the real numbers, but aren't all matrices of any order. With complex numbers let in, they become the 2 × 2 matrices: *i* ↦ ‖*i* 0; 0 −*i*‖, *j* ↦ ‖0 1; −1 0‖. ✓
10. **Who.** Theodor Molien in 1893, for complex numbers, then Élie Cartan. Joseph Wedderburn in 1907, over any field, where the entries may come from a system like the quaternions. The theorem goes by Wedderburn's name today, often with Emil Artin's.

**Terms:** commutant (1), second commutant (6), first structure theorem (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `commutant-size`: How much commutes? | the commutant's dimension for *m* copies of order *n* | for diagonal matrices with repeated places | for a row of blocks with copies, the algebra's dimension too: Σ*n<sub>k</sub>*² and Σ*m<sub>k</sub>*² |
| `commutant-entry`: Fill in the commutant | the missing entries of *X* commuting with two given matrices | of *X* commuting with every ‖*M* 0; 0 *M*‖ | the *k* for which *U* + *kV* commutes with the algebra two matrices make |
| `left-right`: Multiplying on the right | *S*(*b*), from *S*(1), when *S* commutes with all left multiplications | *S*(1), from *S*(*b*) | the trace of *S*, from *S*(*b*) |
| `second-commutant`: Twice | the dimension of *A*″, from the whole order and the dimension of *A*′ | of *A*′ and *A*″ for the polynomials in one diagonal matrix | of both for a shape, semisimple or not |

- **Concept** `c116-self`, **Problems 8 and 12**: when is the algebra of a diagonal matrix its own commutant? When all its places are different. Other version (12, corrected): for any *A*, when each root has one Jordan block.
- **Concept** `c116-larger`: *B* contains *A*. What of *B*′ and *A*′? *B*′ is inside *A*′. Other version, **Problem 10**: when *A*′ is inside *A*.
- **Concept** `c116-real`: is a simple algebra over the real numbers always all real matrices of some order? No: the quaternions.
- **Concept** `c116-dimension`: which can't be the dimension of a simple algebra over *C*: 1, 4, 8, 9? 8.
- **Proof** `p116-sides`, 11.62 (`proofOrder`, 4 lines).
- **Proof** `p116-first`, 11.64 (`proofOrder`, 5 lines).
- **Proof** `p116-copies`, **Problem 7** (`proofLine`, 5 lines): each block *S<sub>ij</sub>* commutes with every *M*, so it is λ<sub>*ij*</sub>*E*. The wrong line makes the blocks off the diagonal 0.
- **Boss** `b116-copies`, **Problem 7**: a 4 × 4 matrix with unknowns that commutes with every ‖*M* 0; 0 *M*‖, hidden in another order of the basis. Find four entries.
- **Boss** `b116-made`: two matrices of order 3. The dimension of the algebra they make, of its commutant, and of the second commutant. Their common zeros show the algebra.
- **Boss** `b116-quaternion` ‡: write a quaternion product as 2 × 2 complex matrices, and find two entries of the product.

---

## Unit 3: Taking an algebra apart

### §11.7 Structure of Semisimple Algebras (pp. 323–327)

The book: a semisimple algebra has no chain of ideals ending in one with all products 0 (11.72–11.73). An ideal of an ideal is an ideal if it is simple (11.74). An ideal with a unit splits off (11.75). So a semisimple algebra is a direct sum of simple ones: the second structure theorem (11.77–11.78). Its two-sided ideals are the sums of some of them (11.79).

**Cards (10):**

1. **An ideal with a unit splits off.** *a* = *ae* + (*a* − *ae*), and the second part is an ideal too.
2. **Worked with rows.** (*a*<sub>1</sub>, *a*<sub>2</sub>, *a*<sub>3</sub>) with *e* = (1, 0, 0): (*a*<sub>1</sub>, 0, 0) + (0, *a*<sub>2</sub>, *a*<sub>3</sub>).
3. **Second structure theorem.** Take off one simple piece, then another. What is left is a row of matrix blocks. A board with blocks of orders 2 and 1.
4. **Counting.** The dimension is Σ*n<sub>k</sub>*²: 5 = 4 + 1. In two pieces, 13 can only be 4 + 9.
5. **Central idempotents.** The unit of each piece commutes with everything, and they add up to 1.
6. **Worked: remainders.** Modulo *x*(*x* − 1): *e*<sub>1</sub> = 1 − *x* and *e*<sub>2</sub> = *x*. ✓
7. **All the ideals.** Choose which pieces to keep: 2<sup>*n*</sup> two-sided ideals.
8. **The center.** What commutes with everything: one number for each piece. So its dimension counts the pieces.
9. **Six rearrangements.** Combine the six ways to rearrange three things, with numbers in front: an algebra of dimension 6 whose center has dimension 3. So 6 = 1 + 1 + 4. ✓
10. **Why this mattered.** Heinrich Maschke proved in 1898–99 that such an algebra, from any finite group, is semisimple over *C*. So group theory became, in part, a matter of matrix blocks.

**Terms:** direct sum of algebras, simple component (3), central idempotent (5), center (8), group algebra (9).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `square-sum`: Orders of the blocks | the dimension, from the orders | the orders, from the dimension and how many (only one way) | the orders, from the dimensions of the algebra and its center, with one order given |
| `cut-off`: Cut a piece off | the second part, *a* − *ae*, of a row of numbers; the player finds *e* | the coefficients of *a* − *ae* modulo a polynomial, with *e* given | *e*, when the ideal is given by its generator |
| `central-idempotent`: The unit of a piece | *e* modulo (*x* − *a*)(*x* − *b*), *b* = *a* ± 1 | four times *e*, for one or several pieces together, for two swaps that commute | the numbers a central element gives on each piece |
| `count-ideals`: Counting ideals | how many two-sided ideals, sometimes without {0} and the whole algebra | how many of a given dimension | the dimension of the smallest and of the largest proper one, from the algebra's dimension and the number of pieces |

- **Concept** `c117-chain`, 11.74: is an ideal of an ideal always an ideal? No: *E*<sub>23</sub>'s multiples are an ideal in the span of *E*<sub>13</sub> and *E*<sub>23</sub>, but *E*<sub>12</sub>*E*<sub>23</sub> = *E*<sub>13</sub> gets out. ✓ With a unit in it, yes.
- **Concept** `c117-unit`: does every semisimple algebra have a unit? Yes: the sum of its pieces' units.
- **Concept** `c117-zero-ideal`, 11.73: can a semisimple algebra have a nonzero ideal in which all products are 0? No.
- **Concept** `c117-center`, **Problem 6**: the center is only {λ1}. How many pieces? One: it is simple.
- **Proof** `p117-cut`, 11.75 (`proofOrder`, 5 lines).
- **Proof** `p117-powers`, 11.72 (`proofOrder`, 5 lines): for *a* ≠ 0 there is *b* with no power of *ba* equal to 0.
- **Proof** `p117-ideals`, 11.79 (`proofLine`, 5 lines). The wrong line keeps part of a simple block.
- **Boss** `b117-three`: modulo three roots in a row, one of the three idempotents, doubled so it is whole. The walkthrough shows that all three add up.
- **Boss** `b117-six`: in the algebra of card 9, *w* is the sum of the turns and *s* of the swaps. *s*² = 3 + 3*w*. ✓ Multiply two central elements out. The numbers on each piece are in `central-idempotent`, level 3.
- **Boss** `b117-orders`: an algebra of matrices of order 4 to 6, by its pattern of blocks and copies: the dimension, the center's dimension and the number of ideals.

### §11.8 Representations of Simple and Semisimple Algebras (pp. 327–331)

The book: a row of *n* blocks has just *n* irreducible representations, one for each block (11.81). Every representation is a direct sum of these and a trivial one (11.82–11.84). So a semisimple algebra of matrices is, in some basis, blocks repeated down the diagonal, and perhaps zeros (11.85–11.86).

**Cards (10):**

1. **Pick a block.** (*a*<sub>1</sub>, …, *a<sub>n</sub>*) ↦ *a<sub>k</sub>*. Irreducible, and there are no others.
2. **Why no others.** The kernel is a two-sided ideal, so it is all the blocks but one.
3. **Any representation.** *m*<sub>1</sub> copies of the first block, *m*<sub>2</sub> of the second, and zeros. A board.
4. **The zeros.** *T<sub>e</sub>* for the unit *e* needn't be *E*. *x* = *T<sub>e</sub>x* + (*x* − *T<sub>e</sub>x*), and nothing acts on the second part.
5. **Counting copies by traces.** The trace of a piece's unit *e<sub>k</sub>* is *m<sub>k</sub>n<sub>k</sub>*. Traces add, so no basis is needed.
6. **It takes "semisimple".** ε ↦ ‖0 0; 1 0‖: one invariant line, and no second one beside it.
7. **A scalar product test.** If *A* in *B* always brings *A*\* with it, then the orthogonal complement of an invariant subspace is invariant. So *B* is semisimple (Problem 5), and every semisimple *B* has such a scalar product (Problem 4).
8. **Three things rearranged.** The six 3 × 3 matrices that move the coordinates: the line (1, 1, 1), and the plane of sum 0. Two irreducible pieces, dimensions 1 and 2. ✓
9. **The commutant again.** *m<sub>k</sub>* copies of order *n<sub>k</sub>*: dim *B* = Σ*n<sub>k</sub>*², dim *B*′ = Σ*m<sub>k</sub>*². The two trade places.
10. **Modules.** Emmy Noether, in 1929, treated a representation as a space the algebra multiplies: a module. Ideals and representations became one subject, and that is how it is taught now.

**Terms:** multiplicity (3), completely reducible (6), module (10).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `copies`: How many copies? | the dimension, from the copies and the zeros | the copies, from the traces of the *e<sub>k</sub>* | the copies and the zeros, from the traces of two elements and the dimension |
| `zero-part`: Where nothing acts | *T<sub>e</sub>x* and *x* − *T<sub>e</sub>x* | the dimension of the part where nothing acts | a vector of that part (any multiple) |
| `star-complement`: The complement stays | a vector orthogonal to an invariant line, for an algebra closed under *A*\* | the third invariant line, two given, order 3 | the scalar product *p*ξ<sub>1</sub>η<sub>1</sub> + *q*ξ<sub>2</sub>η<sub>2</sub> + *r*ξ<sub>3</sub>η<sub>3</sub> that makes a matrix its own adjoint (Problem 4) |
| `rep-list`: All of them | how many irreducible representations, and the largest dimension, from the dimensions of the algebra and its center | the trace of an element in a given representation | how many different representations of dimension *N*, zeros allowed |

- **Concept** `c118-split`: every representation splits into irreducible ones. For which algebra does this fail: rows of numbers, 2 × 2 matrices, 1 and ε? The last.
- **Concept** `c118-star`, **Problem 5**: *B* is closed under *A*\*. The complement of an invariant subspace is …? Invariant.
- **Concept** `c118-commutes`, **Problem 9**: a semisimple algebra of operators that commutes: in some basis, all its matrices are …? Diagonal.
- **Concept** `c118-trace`: two representations of a semisimple algebra have equal traces for every element, and the same order. Equivalent? Yes. Other version, without "semisimple": no, card 6's and the one with ε ↦ 0.
- **Proof** `p118-only`, 11.81 (`proofOrder`, 5 lines).
- **Proof** `p118-complement`, **Problem 5** (`proofOrder`, 5 lines).
- **Proof** `p118-zeros`, 11.84 (`proofLine`, 4 lines): card 4. The wrong line takes *T<sub>e</sub>* = *E*.
- **Boss** `b118-three`: a combination of the six 3 × 3 matrices, shown as one matrix. Its number on the line (1, 1, 1), and its trace and determinant on the plane of sum 0.
- **Boss** `b118-trade`: from *n<sub>k</sub>* and *m<sub>k</sub>*: the order of the matrices, dim *B*, dim *B*′ and dim(*B* ∩ *B*′).
- **Boss** `b118-traces`: a representation of the six rearrangements, by its traces for 1, a turn and a swap. The copies of each of the three irreducible ones.

### §11.9 Some Further Results (pp. 331–332, with Problems 13–17)

The book, without proof: every algebra is its radical plus a semisimple algebra, as spaces (11.91, Wedderburn). The radical's elements are nilpotent, and any product of enough of them is 0 (11.92). A radical algebra is, in some basis, matrices with zeros on and below the diagonal (11.93). The Problems: if every element is nilpotent, so is the algebra (13–15), and it moves a flag of subspaces down (16–17).

**Cards (9):**

1. **A nilpotent algebra.** *Any* product of *p* elements is 0. Strictly upper triangular of order 3: *p* = 3.
2. **Not the same as nilpotent elements.** *E*<sub>12</sub> and *E*<sub>21</sub> are nilpotent, but their sum squares to *E*. ✓ They can't be in one nilpotent algebra.
3. **For a whole algebra, it is the same.** If every element of a finite-dimensional algebra is nilpotent, the algebra is (Problem 15).
4. **The flag.** *M*<sub>1</sub>: what every operator kills. *M*<sub>2</sub>: what every operator sends into *M*<sub>1</sub>. Each is bigger than the last, up to the whole space, in exactly *p* steps.
5. **A basis along the flag.** Then every matrix has zeros on and below the diagonal.
6. **The radical, again.** It is nilpotent, and it contains every nilpotent two-sided ideal.
7. **Finding it with traces.** In an algebra with a unit, *a* is in the radical when tr *T<sub>ab</sub>* = 0 for every *b*. For ‖*a* *b*; 0 *d*‖ this gives *a* = *d* = 0, as before. ✓
8. **Wedderburn's splitting.** ‖*a* *b*; 0 *d*‖ = ‖*a* 0; 0 *d*‖ + ‖0 *b*; 0 0‖: a semisimple algebra and the radical.
9. **The end of the road.** Semisimple algebras are known completely. Nilpotent ones aren't, and there is no list like the one in §11.7.

**Terms:** nilpotent algebra, index of nilpotency (1), flag (4), Wedderburn's theorem (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `nil-index`: How many factors? | of strictly upper triangular matrices of order *n*, perhaps with more diagonals of zeros | of a pattern of places, by its longest path | of the algebra two given matrices make |
| `nil-flag`: Up the flag | dim *M*<sub>1</sub> | dim *M*<sub>1</sub>, *M*<sub>2</sub> | a vector of *M*<sub>2</sub> outside *M*<sub>1</sub> (any one) |
| `radical-trace`: The radical by traces | tr *T<sub>ab</sub>* for two elements, with *x*² given | the radical's dimension, from the table of traces | an element of the radical (any multiple) |
| `radical-split`: Semisimple plus radical | both parts of a polynomial modulo (*x* − *a*)² | both dimensions, for a shape with repeated letters | the semisimple part of *x* modulo (*x* − *a*)²(*x* − *b*), *b* = *a* ± 1 |

- **Concept** `c119-sum`: *A* and *B* are nilpotent. Is *A* + *B*? Not always: card 2. Other version: if they commute, yes.
- **Concept** `c119-all`, **Problem 13**: every element of *B* ≠ {0} is nilpotent. Can *CB* = *B* for some *C* in *B*? No.
- **Concept** `c119-idempotent`: which idempotents are in the radical? Only 0.
- **Concept** `c119-quotient`: divide an algebra by its radical. What is the radical of what is left? {0}.
- **Proof** `p119-shrink`, **Problem 13** (`proofOrder`, 4 lines): if *CB* = *B*, then *CA* = *C* for some *A*, so *C* = *CA<sup>k</sup>* = 0, so *B* = {0}.
- **Proof** `p119-flag`, **Problem 16** (`proofOrder`, 5 lines): if *M<sub>j</sub>* = *M*<sub>*j*+1</sub> isn't everything, some product of any length isn't 0.
- **Proof** `p119-ideals`, **Problem 14** (`proofLine`, 5 lines): two nilpotent right ideals have a nilpotent sum. The wrong line lets the factors change places.
- **Boss** `b119-flag`, **Problems 16 and 17**: two operators of order 4. The index *p*, and the dimensions of *M*<sub>1</sub>, *M*<sub>2</sub>, *M*<sub>3</sub>.
- **Boss** `b119-table`: an algebra of dimension 3 by its table. The dimension of its radical, and an element of it (any one).
- **Boss** `b119-pattern`: matrices with a pattern of places allowed to be nonzero: the dimensions of its semisimple part and of its radical, and the radical's index.

---

## Chapter review

`R11.C` covers §11.2–§11.9 and needs `R11.3`. It is the last review of the book's numbered chapters.

**The Problems, all 17:**

| Problem | Where | Problem | Where |
|---|---|---|---|
| 1 | `b115-left` | 10 | `c116-larger` |
| 2 | `b115-right` | 11 | card 6 of §11.6 (corrected), `second-commutant` |
| 3 | `c115-maximal` | 12 | `c116-self` (corrected) |
| 4 | card 7 of §11.8, `star-complement` | 13 | `c119-all`, `p119-shrink` |
| 5 | `c118-star`, `p118-complement` | 14 | `p119-ideals` |
| 6 | `c117-center` | 15 | card 3 of §11.9 |
| 7 | `p116-copies`, `b116-copies` | 16 | `p119-flag`, `b119-flag` |
| 8 | `c116-self` | 17 | `b119-flag` |
| 9 | `c118-commutes` | | |

## Where the history comes from

Checked on 2026-12-22:

- Al-Khwarizmi and *al-jabr*: [History of Information: Origins of the Term Algebra](https://historyofinformation.com/detail.php?id=2474), [Al-Jabr](https://www.wikipedia.org/wiki/Al-Jabr)
- Hamilton, 16 October 1843: [History of quaternions](https://en.wikipedia.org/wiki/History_of_quaternions), [Hamilton Walk](https://en.wikipedia.org/wiki/Hamilton_Walk). Today's uses: [The many modern uses of quaternions](https://www.irishtimes.com/news/science/the-many-modern-uses-of-quaternions-1.3642385)
- Peirce's *Linear Associative Algebra*, 1870, and his words "idempotent" and "nilpotent": [MacTutor: Benjamin Peirce](https://mathshistory.st-andrews.ac.uk/Biographies/Peirce_Benjamin/), [Benjamin Peirce](https://en.wikipedia.org/wiki/Benjamin_Peirce). Latin *idem* “the same” and *potens* “having power”, first used 1870: [Merriam-Webster](https://www.merriam-webster.com/dictionary/idempotents), [Wiktionary](https://en.wiktionary.org/wiki/idempotent).
- Schur's lemma, 1905, and Frobenius as his teacher: [MacTutor: Issai Schur](https://mathshistory.st-andrews.ac.uk/Biographies/Schur/), [Dictionary of Scientific Biography: Schur](https://mathshistory.st-andrews.ac.uk/DSB/Schur.pdf). Symmetry and equal energies: [Rutgers physics notes on representations](https://www.physics.rutgers.edu/grad/618/lects/reps.pdf)
- Molien's paper, *Mathematische Annalen* 41 (1893): [EuDML](https://eudml.org/doc/157609). His thesis of the same title is from 1892, and Wikipedia gives 1891 for the paper; the card uses the journal's year. Cartan's year isn't confirmed, so the card gives none.
- Wedderburn, *On Hypercomplex Numbers*, 1907: [the paper](https://zenodo.org/records/1447798/files/article.pdf), [MacTutor: Wedderburn](https://mathshistory.st-andrews.ac.uk/Biographies/Wedderburn/)
- Maschke, 1898 (a special case) and 1899: [MacTutor: Heinrich Maschke](https://mathshistory.st-andrews.ac.uk/Biographies/Maschke/), [nLab: Maschke's theorem](https://ncatlab.org/nlab/show/Maschke%27s+theorem)
- Noether, *Mathematische Zeitschrift* 30 (1929): [EuDML](https://eudml.org/doc/168145), [Roquette, on Noether and van der Waerden](https://www.mathi.uni-heidelberg.de/~roquette/hasse-noether/noether-vdw.pdf)
- Who first said "commutant" isn't confirmed, so no card says.

## Building it

- **One Unit at a time,** as with Chapter 10: code, `VERSIONS`, tests against `test/oracle.js`, `make check`, a browser check of every kind at 375 px and on desktop, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first,** in Unit 1:
  - a small algebra from its table of products: multiply, matrix of *T<sub>a</sub>*, and a check that the table is associative
  - a printer for elements such as 3 + 2*x* − *y* and for quaternions
  - a small table of products as a board, readable at 375 px (three basis elements at most)
- **New pieces for Units 2 and 3:** the span closed under products of given matrices; the commutant by elimination; block patterns with copies, drawn as a board.
- **For the oracle,** independent of the makers: dimensions of algebras, commutants and radicals by rank, never by the formulas Σ*n<sub>k</sub>*² and Σ*m<sub>k</sub>*²; representations by multiplying out every pair of basis elements.
- **`REVIEWS`** gains `R11.1`, `R11.2`, `R11.3` and `R11.C`; `CHAPTERS` gains Chapter 11's pages, 312–334.
- **Nothing in the save format changes.**

## Decisions

- **Eight Lessons, 176 stars.** §11.1 joins §11.2; every other section has a Lesson, §11.9 on the strength of its Problems.
- **"Commutant", not "commutator",** as the game already uses "commutator" for *AB* − *BA*.
- **Quaternions and the six rearrangements are added.** The book has neither. They give the theorems something to be about, and the Lessons need whole numbers from somewhere.
- **Problems 11 and 12 corrected,** for the reasons under "Slips in the book".
- **The Appendix, on categories, is a separate question.** The home screen lists it, and it uses §11.8's result. It isn't planned here.
