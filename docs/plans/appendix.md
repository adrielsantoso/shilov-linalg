# Appendix, Categories of finite-dimensional spaces: the plan

Drafted on 2026-12-22, with Lessons of Chapter 1's size from the start. Nothing is built yet. Written from the book itself (the scan in `library/math/linear-algebra-shilov.pdf`, pp. 335–360; book page = PDF page − 12).

## The Appendix, from the book

It is starred, like Chapter 11, and it uses Chapter 11's results. It has no Problems, so every Boss is ours.

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| A.1 | Introduction | 335–338 | the book |
| A.2 | The Case of Complete Algebras | 338–340 | the book |
| A.3 | The Case of One-Dimensional Algebras | 340–345 | the book |
| A.4 | The Case of Simple Algebras | 345–352 | the book |
| A.5 | The Case of Complete Algebras of Diagonal Matrices | 353–357 | the book |
| A.6 | Categories and Direct Sums | 357–360 | the book |

**The question of the Appendix:** Chapter 11 asked which operators can act *inside* one space. Now there are several spaces, and operators *between* them too. If the algebra inside each space is known, which operators can go between them? The answer is again made of a few simple cases: all or nothing, one operator and its inverse, or operators that pass through a subspace and die on the way back.

- **Every section gets a Lesson.** §A.1 is an introduction, but it holds the definition and the one lemma that everything else uses.
- **The hard part** is that the book gives no numbers at all, and its general cases (§A.37, §A.49, §A.54) are long lists of indices. The Lessons use two or three spaces of dimension 1 to 4, and pictures of dots and arrows.

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| mapping A<sub>βα</sub> of object X<sub>α</sub> into X<sub>β</sub> | an arrow from one object to another | "arrow", *A*: **X** → **Y**; "morphism" is named once |
| **B**<sub>βα</sub>, a linear family | all the category's operators from X<sub>α</sub> to X<sub>β</sub> | "the family **B**(**X** → **Y**)", which can't be read backwards |
| **B**<sub>α</sub> | the algebra inside X<sub>α</sub> | **B**(**X**), as in Chapter 11 |
| complete algebra, complete family | all linear operators | "all operators" |
| prepartially ordered set | a relation that chains and holds from each thing to itself | **"preorder"**, as today. The card gives his word once |
| X<sub>1</sub> ~ X<sub>2</sub>, equivalent | all operators both ways, even between different dimensions | "linked both ways". Not "isomorphic": today that needs an arrow with an inverse |
| cognate spaces | round trips aren't all 0 | "related"; "cognate" once |
| types *K*<sub>1</sub>, *K*<sub>2</sub>, *K*<sub>3</sub> | the kinds of category with two spaces | "one arrow and its inverse", "through a subspace", "blocks of one matrix" |
| X × Y, A × B | tensor product | **X** ⊗ **Y**, *A* ⊗ *B*, as today |

**Two choices to keep in mind:**

- **Order of the factors.** The book lists the basis of X × Y so that the matrix of *A* × *B* has the blocks *b<sub>ij</sub>A*. Today *A* ⊗ *B* has the blocks *a<sub>ij</sub>B*. The game uses today's. So Chapter 11's repeated blocks *C*, *C*, *C* are *E* ⊗ *C*, not the book's *C* × *E*.
- **Products** are read as everywhere in the game: *BA* means first *A*, then *B*.

**Slips in the book:**

- **A.23** says that **B**<sub>12</sub> maps X<sub>1</sub> into X<sub>2</sub>. By A.12's rule it maps X<sub>2</sub> into X<sub>1</sub>, and four lines later the text uses it that way. The arrow notation avoids this.
- **A.34 and A.37** say when a category "through a subspace" is maximal: when both subspaces are nonzero, or one is {0} and the other everything. The first case also needs both to be *proper*. If X<sub>1</sub>′ is all of X<sub>1</sub>, no operator but 0 goes from X<sub>1</sub>, and the way back can be enlarged. ✓
- **A.52** sorts the rows and columns of the matrix by how many places they hold: none, one, or at least two. A row with one place, in a column with two, then breaks the picture (9). The middle group must be the places that are alone in their row *and* their column. ✓
- **A.52** also calls the resulting pair maximal without a condition. It isn't when a corner has rows but no columns, or columns but no rows. ✓ Nor when a corner is a single place: its row and column could then be a pair. ✓
- **A.61** builds a new category from pieces of spaces. It must also ask that nothing goes from one piece of a space to another piece of the same space. Otherwise round trips leave the given algebra. A.62 says so only in passing.
- **Small ones:** A.41's proof cites "Sec. 12.32" for A.32. The footnote on p. 360 cites p. 353 for the definition of *K*<sub>3</sub>, which is on p. 346. The last Remark cites Khelemski "loc. cit.", but the Appendix has not cited anything of his.

## What earlier chapters already cover, and what is missing

- **Already there:** the matrix of a product and its size (`mat-product`, `c44-size`); inverses; block matrices (§4.5); isomorphic spaces (§2.7); matrix units moving an entry of a square matrix (§11.4, `unit-moves`); patterns of places and longest paths (§11.4, §11.9); blocks and copies (§11.8); tensors as numbers with indices (§5.6).
- **So the Appendix must not ask those again.** In §A.1 products appear only as arrows in a diagram. `entry-mover` always changes the size of the matrix, which `unit-moves` never does. In §A.5 the matrices are never square blocks of one algebra: the question is always what the way back allows.
- **Missing, and taught here:** objects and arrows; orders and preorders, with their diagrams; the tensor product of spaces and of operators.
- **Left out on purpose:** functors and natural transformations. The book doesn't mention them; one card says that they came with categories. The infinite cases (A.36 with infinitely many spaces) aren't asked.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Arrows between spaces | §A.1, §A.2, §A.3 | `RA.1` |
| 2 | Arrows between pieces | §A.4, §A.5, §A.6 | `RA.2` |
| | Appendix review | §A.1–§A.6 | `RA.C` |

- **Stars:** every Lesson has 22: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Each Unit holds 66 and the Appendix **132**, like Chapter 5. The game goes from 1784 to **1916**.
- **The rules in `chapter-2.md` to `chapter-11.md` apply:** a card before every idea, short cards with a worked example, a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `VERSIONS.more` for each Concept, a `claim` and `slip` (or `fix`) for each Proof, and no card tables inside a question.
- **Every space is complex,** as in the book, but all numbers shown and asked for are whole. No puzzle needs the fraction or `i` key.
- **Checked by computer** (2026-12-22): the slips above marked ✓, for all small sizes, and the example numbers on the cards marked ✓.

---

## Unit 1: Arrows between spaces

### §A.1 Introduction (pp. 335–338)

The book: what a category is (A.11). Linear categories, and the ones studied here: spaces, algebras inside them and families of operators between them, closed under sums, multiples and products (A.12). Rectangular matrices, and a lemma: a matrix with one 1 on each side moves one entry (A.13–A.15).

**Cards (10):**

1. **Things and arrows.** A category has objects, and arrows between them. Arrows that meet can be joined, joining is associative, and each object has an arrow 1 that changes nothing.
2. **Spaces of three sizes.** Dimensions 2, 3 and 1: the arrows are matrices of sizes 3 × 2 and 1 × 3, and joining them gives 1 × 2.
3. **Where the word comes from.** Greek *katēgoría*: an accusation, then with Aristotle what can be said of a thing. In 1945 Samuel Eilenberg and Saunders Mac Lane took it for this. Mac Lane later wrote that they took such words from the philosophers with pleasure.
4. **Two ways round.** A square of arrows: the two ways round can agree. Then the diagram *commutes*.
5. **Linear categories.** Arrows between the same two objects add and take numbers in front. So **B**(**X** → **Y**) is a space, and **B**(**X**) is an algebra with a unit.
6. **One object.** A linear category with one object is just an algebra with a unit: Chapter 11's subject.
7. **Closed families.** Choose some operators for each pair. Then *A* in **B**(**X** → **Y**) and *B* in **B**(**Y** → **Z**) force *BA* into **B**(**X** → **Z**).
8. **Moving one entry.** *E*<sub>*ri*</sub>*AE*<sub>*jc*</sub> has only the entry *a<sub>ij</sub>*, now at place *r*, *c*. For *A* = ‖4 1 0; 2 5 3‖, *E*<sub>12</sub>*AE*<sub>32</sub> = ‖0 3; 0 0‖. ✓ Here the sizes can differ.
9. **Isomorphic objects.** Arrows both ways that undo each other. In a category with few arrows, two spaces of one dimension needn't be isomorphic.
10. **What people use them for.** In programming: types are objects and functions are arrows. In 1991 Eugenio Moggi used categories to describe programs with side effects, and Philip Wadler brought the idea to Haskell.

**Terms:** category, object, arrow (1), commuting diagram (4), linear category (5), isomorphic objects (9).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `arrow-join`: Which way does it go? | the size of the join of three or four arrows, given in mixed order | how many arrows go from one object to another, joined ones included | how many arrows the whole category holds, with the 1's |
| `square-commutes`: Two ways round | a missing entry that makes a square commute | the *k* with *BA* = *k*·*DC* | the arrow that closes a triangle, *XA* = *C* (two entries) |
| `entry-mover`: Move one entry | the result's entry and its place | the four indices that move a given entry to a given place | the entry of a sum of three such moves, one of which lands elsewhere |
| `closed-family`: Does it close? | the dimension of a family given by conditions on the entries | the *k* that puts a product into the family | the dimension of the smallest family that holds the products |

- **Concept** `cA1-join`: *A*: **X** → **Y**, *B*: **Y** → **Z**. Which join exists? *BA*, from **X** to **Z**.
- **Concept** `cA1-one`: a linear category with one object is …? An algebra with a unit.
- **Concept** `cA1-unit`: can an object have two arrows that both change nothing? No.
- **Concept** `cA1-iso`: two spaces of dimension 3 in a category. Isomorphic there? Only if the category holds an invertible operator between them *and its inverse*.
- **Proof** `pA1-unit` (`proofOrder`, 4 lines): 1 = 1·1′ = 1′.
- **Proof** `pA1-inverse` (`proofOrder`, 5 lines): an arrow has at most one inverse.
- **Proof** `pA1-move`, A.15 (`proofLine`, 4 lines). The wrong line swaps the row and the column of the moved entry.
- **Boss** `bA1-cube`: two squares side by side that both commute. One missing arrow, two entries.
- **Boss** `bA1-closure`: two given matrices *A*: **X** → **Y** and *B*: **Y** → **X**. The dimensions of the smallest **B**(**X**), **B**(**Y**) and **B**(**X** → **Y**), each algebra holding *E*.
- **Boss** `bA1-forced`: a diagram of five objects: how many arrows are forced, how many objects are isomorphic to the first, how many can't be reached from it.

### §A.2 The Case of Complete Algebras (pp. 338–340)

The book: if each space has all its operators, then between two spaces there are all operators or only 0 (A.21). "All" gives a preorder on the spaces (A.22–A.23). Spaces with all operators both ways are equivalent, and their classes are partially ordered. Every partially ordered set arises so (A.24).

**Cards (10):**

1. **All or nothing.** Let one operator from **X** to **Y** be nonzero. Move its entry anywhere: then all of them are there.
2. **Four cases for two spaces.** Both ways, one way, the other way, or neither.
3. **It chains.** All from **X** to **Y** and all from **Y** to **Z** give all from **X** to **Z**.
4. **Orders.** A relation that chains and holds from each thing to itself is a *preorder*. If it never holds both ways between different things, it is a *partial order*.
5. **"Partial" is honest.** Subsets of {1, 2}: {1} and {2} can't be compared. In a numbers' order any two can.
6. **Draw it.** A diagram with only the arrows that the others don't force. Called Hasse diagrams after Helmut Hasse, who by Garrett Birkhoff's account used them well.
7. **Classes.** Spaces linked both ways stand together. Between classes the preorder becomes a partial order.
8. **Worked.** Four spaces of dimensions 2, 1, 3, 1, from the arrows to the picture.
9. **Every order appears.** Start with any order and any dimensions, and put all operators where it says so.
10. **How many?** Three spaces with names: 29 preorders, and 19 of them partial orders. ✓ For four: 355 and 219. ✓

**Terms:** preorder, partial order (4), Hasse diagram (6), class (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `all-or-none`: All or nothing | the dimension of **B**(**X** → **Y**) from one operator in it | the dimension of all families together, two spaces | a missing dimension of a space, from the total |
| `order-chain`: What the arrows force | how many pairs are related, from a diagram | how many arrows can be left out of a full list | how many arrows must be added when one more is drawn |
| `order-classes`: Spaces that stand together | the number of classes | the size of the largest class and the number of classes | the dimension of all families together, from the classes |
| `order-count`: Which orders fit? | the pairs that can't be compared | the number of partial orders on three spaces under one or two conditions | in how many ways a diagram can be put in one line |

- **Concept** `cA2-one`: every **B**(**X**) is complete, and one operator **X** → **Y** isn't 0. What is **B**(**X** → **Y**)? All operators.
- **Concept** `cA2-which`: which is a preorder but not a partial order? "Has the same dimension or smaller", for spaces.
- **Concept** `cA2-both`: all operators both ways between **X** and **Y**, of dimensions 2 and 3. Isomorphic? No: they are linked both ways, but no operator between them has an inverse.
- **Concept** `cA2-zero`: what if a space {0} were allowed? The chain breaks there: everything through it is 0.
- **Proof** `pA2-all`, A.21 (`proofOrder`, 5 lines).
- **Proof** `pA2-chain`, A.23 (`proofOrder`, 4 lines): a vector **e** to **f** to **g** gives a nonzero product.
- **Proof** `pA2-classes`, A.22 (`proofLine`, 5 lines): the relation between classes doesn't depend on whom you ask. The wrong line uses *A* ≤ *B* backwards.
- **Boss** `bA2-divisors`: the divisors of a number, ordered by dividing: how many elements, how many lines in the picture, the longest chain.
- **Boss** `bA2-total`: five spaces with their dimensions and arrows: the number of classes, the pairs that can't be compared, and the dimension of all families together.
- **Boss** `bA2-most`: spaces of given dimensions, no two linked both ways. The largest dimension all families together can have.

### §A.3 The Case of One-Dimensional Algebras (pp. 340–345)

The book: inside each space only the multiples of *E*. For two spaces there are two types: one operator and its inverse, or operators through subspaces with all round trips 0 (A.31–A.32). When the second type can't be enlarged (A.33–A.34). Round trips through many spaces (A.35). Many spaces with all round trips 0: subspaces and their intersections (A.36–A.37).

**Cards (10):**

1. **Almost nothing inside.** **B**(**X**) = {λ*E*}. So every round trip **X** → **Y** → **X** is a multiple of *E*.
2. **Type 1: one arrow and its inverse.** *A* = ‖2 1; 1 1‖ and ‖1 −1; −1 2‖, with their multiples. ✓
3. **Type 2: through a subspace.** Take **X**′ in **X** and **Y**′ in **Y**. **X** → **Y** lands in **Y**′ and kills **X**′. **Y** → **X** lands in **X**′ and kills **Y**′.
4. **Worked.** **X**′ spanned by (1, 1), **Y**′ by (1, 2): the multiples of ‖1 −1; 2 −2‖ and of ‖2 −1; 2 −1‖. Both products are 0. ✓
5. **How many?** With dimensions *n*, *m* of the spaces and *p*, *q* of the subspaces: (*n* − *p*)*q* one way and (*m* − *q*)*p* back.
6. **Nothing in between.** Either all round trips are 0, or the dimensions agree and there is just one operator, up to a number.
7. **Can more fit in?** Type 2 is full when both subspaces are nonzero and not everything, or when one is {0} and the other everything. The book leaves out "not everything".
8. **Long round trips.** **X**<sub>1</sub> → **X**<sub>2</sub> → ⋯ → **X**<sub>1</sub>: if one isn't 0, all these spaces have the same dimension, and each step is one invertible operator.
9. **Three spaces, all round trips 0.** In **X**<sub>1</sub> mark what comes from **X**<sub>2</sub> and what comes from **X**<sub>3</sub>. An arrow **X**<sub>1</sub> → **X**<sub>2</sub> kills the first, and sends the second into what **X**<sub>2</sub> gets from **X**<sub>3</sub>.
10. **Still open in the book.** Shilov writes that it isn't clear which choices of subspaces are maximal. A theory isn't finished just because it is printed.

**Terms:** round trip (1), maximal (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `round-trip`: There and back | λ in *BA* = λ*E* | two entries of the way back, from *A* and λ | λ for a trip through three spaces |
| `through-sub`: Through a subspace | the dimension one way | a missing entry of an operator that kills **X**′ and lands in **Y**′ | an operator **Y** → **X** that fits a given **X** → **Y** (any multiple) |
| `full-pair`: Can more fit in? | both dimensions | *p* and *q*, from both dimensions (only one way) | how many pairs (*p*, *q*) are maximal: (*n* − 1)(*m* − 1) + 2, unless both dimensions are 1 ✓ |
| `three-marks`: Marks in one space | the dimension of what comes from both | the dimension of **B**(**X**<sub>1</sub> → **X**<sub>2</sub>), subspaces spanned by basis vectors | the dimension of what **X**<sub>2</sub> gets from both, from that of the family |

- **Concept** `cA3-back`: inside there are only multiples of *E*, and one round trip isn't 0. What about the dimensions? They are equal.
- **Concept** `cA3-two`: can such a category hold two operators **X** → **Y** that aren't multiples of each other, and a nonzero round trip? No.
- **Concept** `cA3-full`: **X**′ is all of **X** and **Y**′ is a line in a plane. Maximal? No (the slip in A.34).
- **Concept** `cA3-through`: which operators **X** → **Y** kill **X**′ = **X**? Only 0.
- **Proof** `pA3-inverse`, end of A.32 (`proofOrder`, 5 lines): *BA* = λ*E* and *AB* = μ*E* with λ ≠ 0 make *A* invertible and λ = μ.
- **Proof** `pA3-single`, A.32 (`proofOrder`, 4 lines): *A*′ = *A*′(*BA*)/λ = (*A*′*B*)*A*/λ is a multiple of *A*. Much shorter than the book's proof.
- **Proof** `pA3-zero`, A.31 (`proofLine`, 4 lines): in type 2 both round trips are 0. The wrong line says **X** → **Y** kills **Y**′.
- **Boss** `bA3-triangle`: *A*: **X**<sub>1</sub> → **X**<sub>2</sub> and *B*: **X**<sub>2</sub> → **X**<sub>3</sub> are given, and the trip round is *kE*. Find the matrix of **X**<sub>3</sub> → **X**<sub>1</sub>.
- **Boss** `bA3-subspaces`: from the general matrix one way: *p*, *q* and the largest dimension of the family back.
- **Boss** `bA3-grow`: a category of type 2 that isn't full: its dimension, and by how many it can grow at most.

---

## Unit 2: Arrows between pieces

### §A.4 The Case of Simple Algebras (pp. 345–352)

The book: each algebra repeats one block *C* down the diagonal. For two spaces, either all round trips are 0, or the operators are matrices whose blocks are all multiples of one Λ, by the entries of a fixed invertible matrix (A.41–A.42). The same said with tensor products (A.43–A.46), the invariant subspaces (A.47), and many spaces (A.48–A.49).

**Cards (11):**

1. **Repeated blocks.** Simple algebras, from §11.8: *C* repeated *k* times. What can go between two such spaces?
2. **Blocks of one matrix.** All the blocks are multiples of one Λ. The numbers in front are the same for the whole family.
3. **The tensor product of two spaces.** Pairs **x** ⊗ **y**, added up freely, with (2**x**) ⊗ **y** = **x** ⊗ (2**y**) and both brackets multiplied out. Dimension *k* times *m*.
4. **Not every vector is a pair.** **e**<sub>1</sub> ⊗ **f**<sub>1</sub> + **e**<sub>2</sub> ⊗ **f**<sub>2</sub> can't be written as one **x** ⊗ **y**. Write the coefficients as a matrix: a single pair has rank 1.
5. **The tensor product of two matrices.** *A* ⊗ *B* puts *a<sub>ij</sub>B* in place of *a<sub>ij</sub>*. ‖1 2; 3 4‖ ⊗ ‖0 5; 6 7‖, written out. ✓
6. **Whose product?** It is usually named after Kronecker. Johann Georg Zehfuss published it first, in 1858. For abstract spaces, the name "tensor products" stands in the title of Hassler Whitney's paper of 1938.
7. **It keeps products.** (*A* ⊗ *B*)(*C* ⊗ *D*) = *AC* ⊗ *BD*. ✓ So traces multiply too: 35 = 5 · 7. ✓
8. **Repeated blocks again.** They are *E* ⊗ *C*. The family between two related spaces is *S* ⊗ Λ, with *S* fixed and Λ any matrix, and the way back is *S*<sup>−1</sup> ⊗ *M*.
9. **What stays invariant.** For all *E* ⊗ *C*, the invariant subspaces are **Y**<sub>0</sub> ⊗ **X**. So they match the subspaces of the small space **Y**.
10. **Related spaces.** Two spaces are related when a round trip isn't 0. That chains, so the spaces fall into classes. Between classes it is §A.3 again, played in the small spaces.
11. **Two particles.** In quantum mechanics, the space of two systems together is the tensor product of their spaces. Two qubits: 2 · 2 = 4. The vectors that aren't a single pair are called *entangled*.

**Terms:** tensor product (3, 5), Kronecker product (6), related (10).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `kron-entry`: One entry of the product | the entry at a given place | the place of *a<sub>ij</sub>b<sub>kl</sub>* | one missing entry of each factor, from the product |
| `kron-numbers`: Rank, trace, determinant | the trace | the rank, and the dimension of what goes to **0** | the determinant: (det *A*)<sup>*m*</sup>(det *B*)<sup>*k*</sup> ✓ |
| `block-family`: Multiples of one block | the missing number in front of a block | one row of the way back, *S*<sup>−1</sup> | the round trip: *E* ⊗ *C*, one row of *C* |
| `one-pair`: A single pair? | the coefficients of **x** ⊗ **y** | the *k* that makes a sum a single pair | the dimension of the smallest invariant subspace that holds a given vector |

- **Concept** `cA4-dim`: the dimension of **X** ⊗ **Y**, for dimensions 3 and 4. 12, not 7.
- **Concept** `cA4-order`: *A* ⊗ *B* and *B* ⊗ *A*: the same matrix? Not in general, but one becomes the other when the basis is put in another order.
- **Concept** `cA4-pair`: is every vector of **X** ⊗ **Y** a single pair? No.
- **Concept** `cA4-invariant`: a line in **Y** gives an invariant subspace of which dimension? That of **X**.
- **Proof** `pA4-inverse` (`proofOrder`, 4 lines): *A* and *B* invertible make *A* ⊗ *B* invertible.
- **Proof** `pA4-pair` (`proofOrder`, 5 lines): **e**<sub>1</sub> ⊗ **f**<sub>1</sub> + **e**<sub>2</sub> ⊗ **f**<sub>2</sub> isn't a single pair.
- **Proof** `pA4-related`, A.49 (`proofLine`, 5 lines): "related" chains. The wrong line says that a product of nonzero matrices is never 0.
- **Boss** `bA4-factor`: a 4 × 4 matrix that is *A* ⊗ *B*, *A* with a corner 1: three entries of *A*.
- **Boss** `bA4-roots`: *A* and *B* with whole roots. The four roots of *A* ⊗ *B*, by size.
- **Boss** `bA4-return`: *S* ⊗ Λ given as one matrix. The way back *S*<sup>−1</sup> ⊗ *M*, for a given *M*: one block.

### §A.5 The Case of Complete Algebras of Diagonal Matrices (pp. 353–357)

The book: with all diagonal matrices inside, a family is a set of places where any number may stand (A.51). A place one way forbids most of a row and a column on the way back (A.52). For many spaces: products of sets of places, and conditions they must meet (A.53–A.55).

**Cards (10):**

1. **A family is a set of places.** Diagonal matrices on both sides pick out one entry. So a family is: any numbers at some places, 0 elsewhere.
2. **Dots and arrows.** Draw each space as a column of dots, its basis. A place in row *i*, column *j* is an arrow from dot *j* to dot *i*.
3. **The two rules.** Two arrows that meet force the arrow that joins them. And no arrow may join two different dots of the same column.
4. **The way back.** One arrow **a** → **b** leaves only **b** → **a** on the way back from **b**, and nothing else into **a**.
5. **Worked.** Two columns of three dots, with 2 → 2 and 3 → 3 drawn. Back only 1 → 1, 2 → 2 and 3 → 3 are allowed. ✓
6. **A place that spoils it.** 1 → 1, 1 → 2 and 2 → 2 allow nothing back at all. ✓ The book's picture (9) leaves this case out.
7. **The largest pairs.** Three groups of dots in each column: one only receives, one is paired both ways, one only sends.
8. **It is an order.** Together the rules say: the arrows are a preorder on all the dots, in which two dots of one column are never related. §A.2 again, now for basis vectors.
9. **Three columns.** Adding a third space: what must be there, and what can't be.
10. **An open end.** Shilov closes with "it would be interesting to describe" the maximal ones.

**Terms:** place (1), paired (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `places-join`: Joining sets of places | how many places the product can fill | how many arrows take part in no join | how many places are forced, three columns |
| `way-back`: What can come back? | how many places are allowed on the way back | the same, after one more arrow | how many arrows one way must go, so that a given one can come back |
| `diagonal-family`: One entry at a time | the dimension of the smallest family with a given matrix | the same for two matrices | the diagonal entries that turn one matrix into another |
| `largest-pair`: The largest pairs | both numbers of places, from the sizes of the groups | the sizes, from the dimensions and one number | the most places both ways together, for given dimensions |

- **Concept** `cA5-family`: a matrix with 3 nonzero entries is in the family. The family's dimension is …? At least 3.
- **Concept** `cA5-back`: **a** → **b** and **a** → **c**, with **b**, **c** in one column. Can **b** → **a** be there? No: **b** → **a** → **c**.
- **Concept** `cA5-product`: every round trip is what kind of matrix? A diagonal one.
- **Concept** `cA5-order`: which rule makes it a preorder and which keeps the columns apart?
- **Proof** `pA5-places`, A.51 (`proofOrder`, 4 lines).
- **Proof** `pA5-alone`, A.52 (`proofOrder`, 4 lines): a pair **a** ⇄ **b** means that neither has any other arrow to the other's column.
- **Proof** `pA5-three`, A.54 (`proofLine`, 5 lines): the forced arrows between columns 2 and 3 break no rule. The wrong line joins arrows that don't meet.
- **Boss** `bA5-back`: a pattern with 4 or 5 rows and columns: the number of places allowed back, how many of them are pairs, and how many places one way could still be added.
- **Boss** `bA5-closure`: three columns with some arrows: the dimensions of both families between the outer columns, and of all families together.
- **Boss** `bA5-count`: two columns of dots and some arrows fixed: how many sets of arrows back are allowed.

### §A.6 Categories and Direct Sums (pp. 357–360)

The book: categories whose spaces are direct sums of pieces, with operators as block matrices (A.61–A.62). Any semisimple algebras inside give such a category, so everything is made from §A.3 to §A.5 (A.63).

**Cards (9):**

1. **Cut the spaces.** §11.7 cuts a semisimple algebra into blocks, and the space with it. An operator between two spaces becomes a matrix of blocks.
2. **Each block by itself.** Pick out one block with the units of the pieces. It is an operator between two pieces, and it is in the category too.
3. **From pieces to spaces and back.** So a category of spaces is a category of pieces, sorted into groups.
4. **One condition.** Nothing may go from a piece to another piece *of the same space*. The book uses this without saying it when it builds one.
5. **Pieces as dots.** If each piece has all its operators, blocks are all or nothing: §A.5's picture, with a size for each dot.
6. **Worked.** **X** = 2 + 1 and **Y** = 2 + 3, one pair both ways and one arrow: the dimensions of all families.
7. **When pieces repeat.** A piece with copies is a tensor product, and its arrows are those of §A.4.
8. **The whole list.** All or nothing (§A.2), one arrow and its inverse or through a subspace (§A.3), blocks of one matrix (§A.4), places (§A.5). Every category of finite-dimensional spaces with semisimple algebras fits into one built from these.
9. **The last page.** You started with one number made from a square table. You end with spaces, and with what can go between them. That is how much of today's mathematics is written: say what the arrows are.

**Terms:** piece (1).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `block-arrows`: Blocks between pieces | the dimension of **B**(**X** → **Y**), from the filled blocks | the dimensions each way, and of both algebras together | the sizes of two pieces, from the dimensions |
| `pick-block`: Pick out a block | one row of *e<sub>Q</sub>Ae<sub>P</sub>* | one row of a block of a product, by blocks | one row of *e<sub>Q</sub>Ae<sub>P</sub>*, for pieces that don't lie along the axes |
| `pieces-order`: What the pieces allow | how many blocks may be filled on the way back | the largest dimension of the way back | how many blocks are forced, three spaces, and what dimension they add |
| `sort-type`: Which case is it? | from the algebras inside | from the matrices each way | from the dimensions of the families |

- **Concept** `cA6-inside`: why may no arrow join two pieces of one space? The operators inside would leave the given algebra.
- **Concept** `cA6-block`: an operator is in the category. Is each of its blocks? Yes.
- **Concept** `cA6-semisimple`: which algebras does the Appendix treat? Semisimple ones, with *E*.
- **Concept** `cA6-left`: which case is left open there? Nilpotent algebras; the Remark names Khelemski.
- **Proof** `pA6-block`, A.62 (`proofOrder`, 4 lines).
- **Proof** `pA6-product`, A.61 (`proofOrder`, 4 lines): a block of a product is a sum of products of blocks.
- **Proof** `pA6-inside` (`proofLine`, 4 lines): the condition of card 4. The wrong line takes the two pieces to be the same.
- **Boss** `bA6-whole`: three spaces cut into pieces, with arrows: the dimensions of the three algebras, and of all families between different spaces together.
- **Boss** `bA6-largest`: two spaces with given pieces: the largest dimension both ways together.
- **Boss** `bA6-hidden`: an operator each way, as matrices. The sizes of the pieces of **X** that receive, are paired, and send, by ranks.

---

## Appendix review

`RA.C` covers §A.1–§A.6 and needs `RA.2`. It is the last review of the book, and it is called "Appendix review" everywhere.

## Where the history comes from

Checked on 2026-12-22:

- Eilenberg and Mac Lane, *General Theory of Natural Equivalences*, Transactions of the AMS 58 (1945): [the paper at the AMS](https://www.ams.org/tran/1945-058-00/S0002-9947-1945-0013131-6/), [nLab](https://ncatlab.org/nlab/show/General+Theory+of+Natural+Equivalences)
- The word taken from philosophy, by Mac Lane's own account: [John D. Cook, quoting *Categories for the Working Mathematician*](https://www.johndcook.com/blog/?p=14515). Seen only as a quotation, so the card paraphrases. Where "functor" comes from is [disputed](https://zfn.edu.pl/index.php/zfn/article/download/512/516/), so no card says.
- *Katēgoría*, "accusation", and Aristotle: [Online Etymology Dictionary](https://www.etymonline.com/word/category), [Catholic Encyclopedia](https://www.newadvent.org/cathen/03433a.htm)
- Hasse and Vogt: [Hasse diagram](https://en.wikipedia.org/wiki/Hasse_diagram), after Birkhoff. It also names a drawing by Henri Vogt from 1895. No second source was found for that, so the card leaves Vogt out.
- Zehfuss, 1858: [MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/Zehfuss/), [Henderson, Pukelsheim and Searle, *On the history of the Kronecker product*](https://opus.bibliothek.uni-augsburg.de/opus4/files/14781/14781.pdf)
- Whitney, *Tensor Products of Abelian Groups*, 1938: [nLab](https://ncatlab.org/nlab/show/tensor+product+of+abelian+groups), [Keith Conrad's notes](https://kconrad.math.uconn.edu/blurbs/linmultialg/tensorprod.pdf)
- Moggi, *Notions of Computation and Monads*, 1991, and Wadler: [Moggi's paper](https://courses.cs.cornell.edu/cs6110/2010sp/Handouts/MoggiMonads.pdf), [Wadler, *Monads for functional programming*](https://courses.cs.cornell.edu/cs6110/2010sp/Handouts/WadlerMonads.pdf)
- Two qubits and entangled states: [Microsoft, Operations on multiple qubits](https://learn.microsoft.com/en-us/azure/quantum/concepts-multiple-qubits)
- Not confirmed, so left out: who first said "partially ordered set", and which paper of Khelemski's the book means.

## Building it

- **First, let a chapter be called "A".** The code takes chapters to be numbers. To change, with tests, before any Lesson:
  - `chapterOf` in `js/content.js` turns `'A.1'` into `NaN`; it must give `'A'`.
  - `chapterBefore` and `chapterAfter` in `js/ui.js` compare chapters with `<`; they must go by the place in `CHAPTERS`. The Appendix then opens when Chapter 11 is finished.
  - The click on a chapter in `js/ui.js` reads its id as a number.
  - `readAddress` in `js/route.js` allows only digits in `#/chapter/…` and `#/lesson/…`.
  - Labels say "Chapter 11"; the Appendix must read "the Appendix", never "Chapter A", and its heading must not say "Appendix" twice.
- **Nothing in the save format changes.** Lessons and reviews are saved under their names, and `A.1` and `RA.1` are new names. A test must show that a save with them merges, and that an older save still loads.
- **One Unit at a time,** as before: code, `VERSIONS`, tests against `test/oracle.js`, `make check`, a browser check of every kind at 375 px and on desktop, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first:**
  - a small drawing of objects and arrows, for cards and prompts, readable at 375 px. The objects stand on a circle, so no arrow runs through a third one. It also says its arrows in words, for screen readers. (Built with Unit 1 as `arrowPic`.)
  - joins of arrows (transitive closure), classes and the picture without forced arrows
  - *A* ⊗ *B* in today's order, and blocks with a number in front (built with Unit 2 as `kron`)
  - columns of dots with arrows between them, where a dot can show its number or the dimension of a piece (built with Unit 2 as `dotPic`, on top of `arrowPic`)
- **For the oracle,** independent of the makers: families by rank from general matrices, never by the formula (*n* − *p*)*q*; orders by listing every relation on up to four points; the largest pairs by trying every set of places up to 3 × 3; *A* ⊗ *B* by its action on pairs of basis vectors.
- **`REVIEWS`** gains `RA.1`, `RA.2` and `RA.C`; `CHAPTERS` gives the Appendix its pages, 335–360.

## Decisions

- **Six Lessons, 132 stars,** in two Units of three.
- **Arrows instead of double indices.** The book itself trips over them in A.23.
- **Today's words:** preorder, isomorphic, ⊗, and today's order of factors in *A* ⊗ *B*.
- **The slips are corrected,** and two of them become Concepts: `cA3-full` and `cA6-inside`.
- **The general cases** (A.36–A.37, A.49, A.54) are played with three spaces at most.
