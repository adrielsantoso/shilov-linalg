# Chapter 5, Coordinate transformations: the plan

Drafted on 2026-12-14. **Built:** Unit 1 (§5.1–§5.3) and its review `R5.1` on 2026-12-14; Unit 2 (§5.4–§5.6), its review `R5.2` and the Chapter review `R5.C` on 2026-12-15. *Filling out Chapter 5*, at the end, brought it to Chapter 1's size on 2026-12-18. Written from the book itself (the scan in `library/math/linear-algebra-shilov.pdf`, pp. 118–132).

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 5.1 | Transformation to a New Basis | 118–120 | the book |
| 5.2 | Consecutive Transformations | 120–121 | the book |
| 5.3 | Transformation of the Components of a Vector | 121–123 | the book |
| 5.4 | Transformation of the Coefficients of a Linear Form | 123–124 | the book |
| 5.5 | Transformation of the Matrix of a Linear Operator | 124–126 | the book |
| \*5.6 | Tensors | 126–131 | the book |
| | Problems (9) | 131–132 | the book |

- **§5.6 is starred** in the contents and in the text, Shilov's mark for a section that can be skipped. The game builds it all the same (see *Decisions*).
- **Bosses:** where a book Problem fits a whole-number puzzle, the Boss is that Problem with numbers chosen for it, and the plan says "Problem n". The others are classic problems for their section.

## The book's notation, and the game's

The game keeps the book's letters, written the game's way (plain subscripts, matrices between double bars ‖ ‖).

| Book | Meaning | In the game |
|---|---|---|
| **f**<sub>*j*</sub> = Σ *p*<sub>*i*</sub><sup>(*j*)</sup>**e**<sub>*i*</sub> | column *j* of *P* holds the components of **f**<sub>*j*</sub> | **f**<sub>*j*</sub> = *p*<sub>1*j*</sub>**e**<sub>1</sub> + ⋯ + *p<sub>nj</sub>***e**<sub>*n*</sub> |
| *P* | "the matrix of the transformation from the basis {**e**} to the basis {**f**}" | *P*, the change matrix |
| *Q* = *P*<sup>−1</sup> | the matrix from {**f**} back to {**e**} | *Q* |
| ξ<sub>*i*</sub>, η<sub>*k*</sub> | a vector's components in {**e**} and in {**f**} | the same |
| *l<sub>k</sub>*, λ<sub>*j*</sub> | a linear form's coefficients in {**e**} and in {**f**} | the same (§4.1 in the game calls them *a<sub>k</sub>*: see `book-check.md`) |
| *A*<sub>(*e*)</sub>, *A*<sub>(*f*)</sub> | one operator's matrices in the two bases | *A*<sub>**e**</sub>, *A*<sub>**f**</sub> |

**One sentence in the book contradicts its own formula.** §5.31 says the components change by *S* = (*P*<sup>−1</sup>)′, the transpose of the inverse. Its formula (12), η<sub>*k*</sub> = Σ *q*<sub>*k*</sub><sup>(*j*)</sup>ξ<sub>*j*</sub>, gives η = *P*<sup>−1</sup>ξ, and so does a direct check: with **f**<sub>1</sub> = **e**<sub>1</sub> + **e**<sub>2</sub>, **f**<sub>2</sub> = **e**<sub>2</sub> and **x** = (1, 2), **x** = **f**<sub>1</sub> + **f**<sub>2</sub>, so η = (1, 1) = *P*<sup>−1</sup>ξ, while (*P*<sup>−1</sup>)′ξ = (−1, 2). The game uses formula (12).

## What earlier chapters already cover

- **§2.3's `new-basis`** finds a vector's new components by matching coefficients. Chapter 5 asks for the matrix that does it every time.
- **§4.7's card "A new basis", its kind `basis-change` and the Concept `c47-similar`** teach *C*<sup>−1</sup>*AC* and the trace. In the book that is §5.5 (*P*<sup>−1</sup>*A*<sub>(*e*)</sub>*P*), and §4.7 has no change of basis at all. On 2026-12-14 they moved here under `sec: '5.5'`, renamed to *P*, and on 2026-12-15 §5.5 took them up under their old ids, so stars already earned on them still count.

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | Changing the basis | §5.1, §5.2, §5.3 | `R5.1` |
| 2 | What changes, and what stays | §5.4, §5.5, §5.6 | `R5.2` |
| | Chapter review | §5.1–§5.6 | `R5.C` |

- **Review ids:** `R5.1`, `R5.2` and `R5.C` follow the later chapters' pattern. They can't collide with the retired id `R5`, since that has no dot.

The rules learned in Chapters 1–4 (short cards, terms first, fair whole-number answers, a deeper top level, tests against `test/oracle.js`, a browser check of every kind) all apply; see `docs/plans/chapter-2.md`. Every change matrix has determinant ±1, so its inverse has whole entries and every answer stays a whole number. *P*<sub>2</sub> and *P*<sub>3</sub> below are the polynomials of degree at most 2 and 3, with the bases 1, *x*, *x*² and 1, *x*, *x*², *x*³.

---

## Unit 1: Changing the basis

### §5.1 Transformation to a New Basis (pp. 118–120)

The book: write each new basis vector through the old ones; the coefficients, as columns, make *P*; det *P* ≠ 0, since the columns are independent; conversely every nonsingular matrix makes a new basis (5.12); a diagonal *P* only rescales each vector, and *E* changes nothing (5.13).

**Cards (4)**

1. **The change matrix.** Write each new basis vector through the old ones. Their components, as columns, make *P*. Example on *K*<sub>2</sub>: **f**<sub>1</sub> = **e**<sub>1</sub> + **e**<sub>2</sub>, **f**<sub>2</sub> = **e**<sub>2</sub>.
2. **Columns, not rows.** **f**<sub>*j*</sub> goes down column *j*. The same two equations, drawn wrongly as rows, give *P*′, the transpose: a highlighted pair.
3. **Nonsingular, and only nonsingular.** The **f**'s are independent, so det *P* ≠ 0. Conversely, the columns of any *P* with det *P* ≠ 0 are a new basis.
4. **Rescaling.** **f**<sub>*k*</sub> = λ<sub>*k*</sub>**e**<sub>*k*</sub> gives a diagonal *P*; all λ<sub>*k*</sub> = 1 gives *E*, and the basis doesn't change.

**Terms and where they are introduced:** old basis **e**, new basis **f**, the change matrix *P* (card 1), nonsingular (card 3, the book's word from §4.75: det ≠ 0).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `change-matrix`: The change matrix | *P* on *K*<sub>2</sub> from **f**<sub>1</sub>, **f**<sub>2</sub> written through **e** | one column of *P* on *K*<sub>3</sub>, the **f**'s given out of order | polynomials of degree ≤ 2, to 1, *x* − *a*, (*x* − *a*)(*x* − *b*): column 3 |
| `is-basis`: A new basis? | is the 2 × 2 *P* nonsingular (yes/no) | the *k* that makes a 3 × 3 *P* singular, so its columns are no basis | the *k* for which **f**<sub>1</sub>, **f**<sub>2</sub>, **f**<sub>3</sub> on *P*<sub>2</sub> fail to be a basis |

**Concept (3):** `c51-columns` (where **f**<sub>2</sub>'s components go), `c51-nonsingular` (why det *P* can't be 0), `c51-same` (*P* when the new basis is the old one, and when each vector is only doubled).

**Proof (1):** `p51-basis` (`proofOrder`, 5 lines, the book's 5.12): det *P* ≠ 0; so the columns of *P* are independent (the game's Chapter 3 rank card); the columns are the components of the **f**'s; so the **f**'s are independent; *n* independent vectors in *K<sub>n</sub>* are a basis.

**Boss (1):** `b51-first`, **Problem 1**: **x** is given in **e**. Find **f**<sub>1</sub> so that in the basis **f**<sub>1</sub>, **e**<sub>2</sub>, **e**<sub>3</sub> the vector **x** has components (1, *c*<sub>2</sub>, *c*<sub>3</sub>), then det *P*. (As built: the book's (1, 0, 0) is the case *c*<sub>2</sub> = *c*<sub>3</sub> = 0, where **f**<sub>1</sub> = **x**; other *c*'s keep the answer from being the given vector. det *P* = ξ<sub>1</sub> ≠ 0 shows why **x** needs a first component.)

### §5.2 Consecutive Transformations (pp. 120–121)

The book: *P* takes {**e**} to {**f**}, *Q* takes {**f**} to {**g**}; then {**e**} to {**g**} is *T* = *PQ* (5.21). Going there and back is the special case {**g**} = {**e**}: then *Q* = *P*<sup>−1</sup> (5.22).

**Cards (4)**

1. **Two changes.** From **e** to **f** by *P*, then from **f** to **g** by *Q*: from **e** to **g** is *T* = *PQ*. A 2 × 2 example.
2. **Order matters.** *PQ*, not *QP*: the first change is on the left. A highlighted pair shows that the two differ.
3. **There and back.** If **g** is **e** again, *PQ* = *E*, so *Q* = *P*<sup>−1</sup>: it writes the old basis through the new.
4. **Why it works.** Put **f**<sub>*j*</sub> = Σ *p<sub>ij</sub>***e**<sub>*i*</sub> into **g**<sub>*k*</sub> = Σ *q<sub>jk</sub>***f**<sub>*j*</sub> and collect each **e**<sub>*i*</sub>: its coefficient is row *i* of *P* times column *k* of *Q*.

**Terms:** the bases **e**, **f**, **g**; *Q* for the second change and *T* for both (card 1); *Q* = *P*<sup>−1</sup> (card 3).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `two-changes`: Two changes in a row | *T* = *PQ*, 2 × 2 | one column of *T*, 3 × 3 | backwards: *Q* from *P* and *T*, 2 × 2 |
| `change-back`: Back to the old basis | **e**<sub>1</sub>, **e**<sub>2</sub> through **f**<sub>1</sub>, **f**<sub>2</sub>: the columns of *P*<sup>−1</sup>, 2 × 2 | one column of *P*<sup>−1</sup>, 3 × 3, triangular *P* | *x*² or *x*³ through 1, *x* − *a*, (*x* − *a*)², (*x* − *a*)³: its four components |

**Concept (3):** `c52-order` (*PQ* or *QP*), `c52-back` (the matrix from **f** back to **e**), `c52-det` (the determinant of a chain, from det *AB* = det *A* det *B*).

**Proof (1):** `p52-product` (`proofLine`, 5 lines): the steps of card 4. The wrong line says column *k* of *Q* times row *i* of *P*, giving *QP*.

**Boss (1):** `b52-cycle`: **e** → **f** → **g** → **e** with the first two matrices given: the third.

### §5.3 Transformation of the Components of a Vector (pp. 121–123)

The book: η = *P*<sup>−1</sup>ξ, formula (12) (see the notation note above); conversely, any nonsingular change of components comes from a new basis (5.32); two changes of components in a row: the second matrix times the first (5.33), the opposite order to the bases.

**Cards (4)**

1. **The vector stays.** Only its components change: **x** = Σ ξ<sub>*i*</sub>**e**<sub>*i*</sub> = Σ η<sub>*k*</sub>**f**<sub>*k*</sub>.
2. **New from old.** η = *P*<sup>−1</sup>ξ. Double every basis vector and every component halves. A 2 × 2 table.
3. **Why it works.** Put **e**<sub>*j*</sub> = Σ *q<sub>kj</sub>***f**<sub>*k*</sub> into Σ ξ<sub>*j*</sub>**e**<sub>*j*</sub> and collect each **f**<sub>*k*</sub>. Components are unique, so they match.
4. **Two changes of components.** The bases chain as *PQ*; the components as *Q*<sup>−1</sup>*P*<sup>−1</sup>, the other way round. A highlighted pair.

**Terms:** old components ξ, new components η (both from §2.3).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `new-components`: New from old | η = *P*<sup>−1</sup>ξ, 2 × 2, det *P* = ±1 | one component, 3 × 3 | a polynomial's coefficients in powers of (*x* − *a*), *P*<sub>3</sub> |
| `old-components`: Old from new | ξ = *P*η, 2 × 2 | 3 × 3 | through two changes: ξ = *PQ*η, 2 × 2 |

**Concept (3):** `c53-opposite` (the basis changes by *P* and the components by *P*<sup>−1</sup>: why opposite), `c53-same` (the vector itself doesn't change), `c53-double` (doubling the basis).

**Proof (1):** `p53-components` (`proofOrder`, 5 lines): the steps of card 3.

**Boss (1):** `b53-three`, **like Problem 4** (the book gives η and τ both from ξ and asks for η to τ, *BA*<sup>−1</sup>; the Boss chains them instead): in the plane, η = *A*ξ and τ = *B*η for three bases. Find the matrix that takes ξ straight to τ (*BA*), with 2 × 2 *A* and *B* given, and one entry of τ for a given ξ.

---

## Unit 2: What changes, and what stays

**As built (2026-12-15), where it differs from the plan below:**
- **§5.5's first kind is the old `basis-change`**, renamed "The matrix in a new basis", in place of `matrix-change`. Its levels: an entry of *P*<sup>−1</sup>*AP* (2 × 2), one column (3 × 3), and back to the standard matrix. Keeping its id keeps the stars players earned on it in §4.7.
- **`c47-similar` stands in for `c55-order`**, for the same reason.
- **`p55-det` has 5 lines:** "take determinants" is a line of its own, so the proof can also be asked as "which line comes next?".
- **`b54-first` is generated:** a form on *K*<sub>3</sub> with **f**<sub>2</sub>, **f**<sub>3</sub> on which it is 0, the shape of Problem 5 with new numbers each time.
- **`tensor-kind`** level 1 asks for a product's order and number of components; level 2 does the same after a contraction.
- §5.4–§5.6 hold 11 stars each, so Unit 2 has 33 and Chapter 5 has 66.

### §5.4 Transformation of the Coefficients of a Linear Form (pp. 123–124)

The book: *l<sub>k</sub>* = *L*(**e**<sub>*k*</sub>); in the new basis λ<sub>*j*</sub> = *L*(**f**<sub>*j*</sub>) = Σ *p*<sub>*ij*</sub>*l<sub>i</sub>*: "the coefficients of a linear form transform in the same way as the basis vectors".

**Cards (4)**

1. **New coefficients.** λ<sub>*j*</sub> = *L*(**f**<sub>*j*</sub>): the form's value on each new basis vector.
2. **The rule.** λ<sub>*j*</sub> = *p*<sub>1*j*</sub>*l*<sub>1</sub> + ⋯ + *p<sub>nj</sub>l<sub>n</sub>*: column *j* of *P* times the old coefficients.
3. **With the basis, against the components.** Coefficients change like the basis vectors, by *P*; components change the other way, by *P*<sup>−1</sup>. A `cases` table of the three.
4. **The value stays.** *L*(**x**) = Σ *l<sub>i</sub>*ξ<sub>*i*</sub> = Σ λ<sub>*j*</sub>η<sub>*j*</sub>, one number in any basis.

**Terms:** the coefficients *l<sub>k</sub>* of a form (§4.1), its new coefficients λ<sub>*j*</sub>.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `form-new`: New coefficients | λ from *P* and *l*, 2 × 2 | one coefficient, 3 × 3 | backwards: the old coefficients from the new, 2 × 2 |
| `form-value`: The value stays | *L*(**x**) from λ and η | *L*(**x**) from *l* and η: change one of them first | the *k* in **f**<sub>2</sub> that makes λ<sub>2</sub> = 0 |

**Concept (3):** `c54-with` (which change coefficients follow), `c54-value` (*L*(**x**) in a new basis), `c54-column` (why column *j* of *P*, not row *j*).

**Proof (1):** `p54-coeffs` (`proofNext`, the book's derivation): λ<sub>*j*</sub> = *L*(**f**<sub>*j*</sub>) = *L*(Σ *p<sub>ij</sub>***e**<sub>*i*</sub>) = Σ *p<sub>ij</sub>L*(**e**<sub>*i*</sub>) = Σ *p<sub>ij</sub>l<sub>i</sub>*.

**Boss (1):** `b54-first`, **Problem 5**: *L*(**x**) = 2ξ<sub>1</sub> + ξ<sub>2</sub> − ξ<sub>3</sub> on *K*<sub>3</sub>. With **f**<sub>2</sub> = (1, −2, 0) and **f**<sub>3</sub> = (0, 1, 1) given, find a whole-number **f**<sub>1</sub> that makes *L*(**x**) = η<sub>1</sub> for every **x** (any **f**<sub>1</sub> with *L*(**f**<sub>1</sub>) = 1 that keeps a basis is accepted).

### §5.5 Transformation of the Matrix of a Linear Operator (pp. 124–126)

The book: *PA*<sub>(*f*)</sub> = *A*<sub>(*e*)</sub>*P*, so *A*<sub>(*f*)</sub> = *P*<sup>−1</sup>*A*<sub>(*e*)</sub>*P* (5.51); the determinant doesn't depend on the basis, so an operator has a determinant (5.52); nor does det(*A* − λ*E*), so every coefficient of the characteristic polynomial is the same in every basis: the coefficient of λ<sup>*n*−1</sup> is ± the trace, of λ<sup>*n*−*k*</sup> ± the sum of the principal minors of order *k*, and the constant term the determinant (5.53).

**Cards (5)**

1. **The rule.** *A*<sub>**f**</sub> = *P*<sup>−1</sup>*A*<sub>**e**</sub>*P*. `basis-change` and `c47-similar`, moved from §4.7, belong here.
2. **Why it works.** Apply *A* to **f**<sub>*m*</sub> two ways and compare coefficients: *PA*<sub>**f**</sub> = *A*<sub>**e**</sub>*P*.
3. **The determinant of an operator.** det *A*<sub>**f**</sub> = det *P*<sup>−1</sup> det *A*<sub>**e**</sub> det *P* = det *A*<sub>**e**</sub>.
4. **The characteristic polynomial.** det(*A* − λ*E*) is the same in every basis, so each coefficient is too.
5. **Its coefficients.** For *n* = 3: −λ³ + (trace)λ² − (sum of the principal 2 × 2 minors)λ + det. A principal minor keeps the same rows as columns. A board with the three principal minors highlighted.

**Terms:** *A*<sub>**e**</sub>, *A*<sub>**f**</sub> (card 1); the determinant of an operator (card 3); the characteristic polynomial of an operator (card 4, from §4.9); trace and principal minor (card 5: the book defines the trace in a footnote here and in Chapter 4's Problem 14).

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `matrix-change`: The matrix in a new basis | one entry of *P*<sup>−1</sup>*AP*, 2 × 2, from a basis that isn't standard | the matrix of *d*/*dx* on *P*<sub>2</sub> in 1, *x* − *a*, (*x* − *a*)²: one column | backwards: the *k* in **f**<sub>2</sub> that makes *A*<sub>**f**</sub> diagonal |
| `invariants`: What every basis agrees on | trace and det of a 2 × 2: the coefficients of λ and 1 | the sum of the principal 2 × 2 minors of a 3 × 3 | which 2 × 2 matrices could be one operator in two bases (pick every one), with the trap: *E* and ‖1 1; 0 1‖ share both, but *E* is the same in every basis |

**Concept (3):** `c55-kept` (what a change of basis keeps), `c55-scalar` (λ*E* in every basis), `c55-order` (why *P*<sup>−1</sup> is on the left).

**Proof (1):** `p55-det` (`proofOrder`, 4 lines, the book's 5.52): *PA*<sub>**f**</sub> = *A*<sub>**e**</sub>*P*; take determinants, det *P* det *A*<sub>**f**</sub> = det *A*<sub>**e**</sub> det *P*; det *P* ≠ 0; so det *A*<sub>**f**</sub> = det *A*<sub>**e**</sub>.

**Boss (1):** `b55-invariant`, **Problem 6**: *A* on *K*<sub>3</sub> keeps the plane of **e**<sub>1</sub>, **e**<sub>2</sub>, so its matrix has zeros under the 2 × 2 corner. Find the characteristic polynomial of *A* on that plane, and the third root of the whole one (whole numbers).

### \*5.6 Tensors (pp. 126–131)

The book changes its notation for this section: components get upper indices, ξ<sup>*i*</sup>; coefficients of a form and basis vectors keep lower ones; an operator's entry is *a*<sub>*i*</sub><sup>*j*</sup>, upper index the row (the opposite of §4.23). A repeated index, once up and once down, is summed without Σ. New-basis quantities get primed indices: **e**<sub>*i*′</sub> = *p*<sub>*i*′</sub><sup>*i*</sup>**e**<sub>*i*</sub>, **e**<sub>*i*</sub> = *q*<sub>*i*</sub><sup>*i*′</sup>**e**<sub>*i*′</sub>, and *p*<sub>*i*′</sub><sup>*i*</sup>*q*<sub>*j*</sub><sup>*i*′</sup> = δ<sub>*j*</sub><sup>*i*</sup>. Tensors are covariant (lower indices, change by *p* like the basis), contravariant (upper, by *q*) or mixed, of an order (the number of indices). Operations: addition, multiplication (orders add) and contraction (order drops by two); contracting *a*<sub>*i*</sub><sup>*i*</sup> gives the trace, an invariant.

**Cards (5)**

1. **Upper and lower.** Components get an upper index, ξ<sup>*i*</sup>; a form's coefficients a lower one, *l<sub>i</sub>*. A repeated index, once up and once down, is summed: *L*(**x**) = *l<sub>i</sub>*ξ<sup>*i*</sup>.
2. **Primes for the new basis.** **e**<sub>*i*′</sub> = *p*<sub>*i*′</sub><sup>*i*</sup>**e**<sub>*i*</sub> and back with *q*. Then ξ<sup>*i*′</sup> = *q*<sub>*i*</sub><sup>*i*′</sup>ξ<sup>*i*</sup> and *l*<sub>*i*′</sub> = *p*<sub>*i*′</sub><sup>*i*</sup>*l<sub>i</sub>*: the index's height says which matrix.
3. **A tensor.** Numbers with indices that change by one *p* for each lower index and one *q* for each upper: covariant (all lower), contravariant (all upper) or mixed. A `cases` table: a vector's components (contravariant, order 1), a form's coefficients (covariant, order 1), an operator's matrix (mixed, order 2).
4. **Adding and multiplying.** Tensors of the same kind add entry by entry. A product's order is the sum of the orders: *T<sub>ij</sub>S<sub>k</sub><sup>l</sup>* has order 4.
5. **Contraction.** Summing an upper index against a lower one drops the order by two. *a*<sub>*i*</sub><sup>*i*</sup>, the trace, has no index left: an invariant, the same in every basis.

**Terms:** upper and lower index, the summation convention, primed index, the Kronecker symbol δ<sub>*j*</sub><sup>*i*</sup> (1 when *i* = *j*, else 0), covariant, contravariant, mixed, order, contraction, invariant: all the book's words.

**Generated (2 kinds, 3 levels each)**

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `tensor-kind`: What kind of tensor? | a vector, a form or an operator: covariant, contravariant or mixed, and its order | a product of two tensors: its order and its number of components, *n*<sup>order</sup> | after a contraction: its indices and order |
| `tensor-change`: A tensor in a new basis | one new component of a covariant tensor of order 2, *T*<sub>*i*′*j*′</sub> = *p*<sub>*i*′</sub><sup>*i*</sup>*p*<sub>*j*′</sub><sup>*j*</sup>*T<sub>ij</sub>*, 2 × 2 | a contraction before and after: the same number | backwards: the *k* in *P* that makes the new *T*<sub>1′2′</sub> = 0 |

**Concept (3):** `c56-delta` (**Problem 8**: δ<sub>*j*</sub><sup>*i*</sup> is a mixed tensor, the same in every basis), `c56-contract` (why a contraction doesn't change), `c56-count` (how many components a mixed tensor of order 3 on *K*<sub>3</sub> has).

**Proof (1):** `p56-trace` (`proofLine`, 5 lines, the book's 5.64): *T*′ = *T*<sub>*i*′</sub><sup>*i*′</sup> = *p*<sub>*i*′</sub><sup>*i*</sup>*q*<sub>*j*</sub><sup>*i*′</sup>*T*<sub>*i*</sub><sup>*j*</sup> = δ<sub>*j*</sub><sup>*i*</sup>*T*<sub>*i*</sub><sup>*j*</sup> = *T*<sub>*i*</sub><sup>*i*</sup> = *T*. The wrong line uses *p* where *q* belongs.

**Boss (1):** `b56-covariant`: the whole new matrix of a covariant tensor of order 2 on *K*<sub>3</sub> (a symmetric one, so Chapter 7's bilinear forms have a first look).

### Chapter review

`R5.C` follows `R5.2` and mixes §5.1–§5.6. Problems 2 and 3 (a subspace is the solutions of a homogeneous system, a hyperplane of a nonhomogeneous one) and Problem 7 (an eigenspace's dimension is at most the root's multiplicity) suit it as Concepts.

## Decisions

- **§5.6 is built,** though the book stars it as one that can be skipped: decided by the user on 2026-12-14. It needs the most new notation, and its cards introduce all of it.
- **The change matrix is *P*,** as in the book (§5.11 and §5.51). The book has no change of basis before §5.1, so it never uses *C*; the game's *C* in §4.7 is its own.

## Open questions

1. ~~§4.7's change of basis.~~ Decided 2026-12-14: moved to §5.5, renamed to *P*.

## Filling out Chapter 5

Planned and built on 2026-12-18, in two steps of 33 stars: Chapter 5 now holds 132 stars and the game 816. It brings every Lesson to Chapter 1's size, as `chapter-4.md` did for Chapter 4: 22 stars, from 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Read against pages 118–132 of the book, all 9 Problems included.

| Lessons | Now, each | Adds, each | Then, each |
|---|---|---|---|
| §5.1–§5.6 | 11 | 2 kinds, 1 Concept, 2 Proofs, 2 Bosses: 11 | 22 |
| **Chapter 5** | **66** | **66** | **132** |

- **Nothing existing changes:** no kind is renamed, moved or given other levels, so every star stays. The game goes from 750 to 816.
- **What the book has that the game doesn't yet:** a change between two bases that aren't standard; the operator of a change (5.11); chains and powers of changes; the theorem that any nonsingular change of components comes from a new basis (5.32); a subspace as the solutions of equations in components (Problems 2, 3); the component forms η<sub>*k*</sub>; a basis of eigenvectors as a change of basis; the multiplicity bound (Problem 7); the operations on tensors (5.64) and Problem 9.
- **Not asked again:** the equation of a plane through given points is already §2.5's `span-equation`, §2.6's `hyper-through` and §3.5's `plane-through` and `b26-plane`. Here a plane is only ever moved to a new basis.
- **Later chapters keep their ideas.** Nothing here needs the canonical form (Chapter 6) or a quadratic form (Chapter 7); `b56-covariant` stays the only look ahead.
- **The rules in `chapter-2.md` to `chapter-4.md` still apply:** a card before every idea, short cards, whole numbers (every change matrix has determinant ±1), a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `more` for each Concept, a `claim` and `slip` for each Proof, and no card tables inside a question.

### §5.1 A new basis: +11

**New cards (3):**

1. **Between two bases.** When the old basis isn't the standard one, stand both bases up as columns, *B* for the old and *C* for the new. Then *C* = *BP*, so *P* = *B*<sup>−1</sup>*C*. (Built with *B* and *C*: *E* is the identity everywhere else in the game.)
2. **The operator of the change.** *P* is also an operator: the one with *P***e**<sub>*j*</sub> = **f**<sub>*j*</sub> (the book's 5.11). Its matrix in the basis **e** is *P*.
3. **Order and sign.** Swapping two new vectors swaps two columns of *P*, and det *P* changes sign. Doubling one doubles det *P*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `change-between`: Between two bases | *P* on *K*<sub>2</sub>, both bases given in standard components | one column of *P* on *K*<sub>3</sub>, the old basis triangular | the same with any old basis of determinant ±1, and det *P* |
| `complete-basis`: Finish the basis | which **e**<sub>*k*</sub> finishes **f**<sub>1</sub> to a basis of *K*<sub>2</sub> (choice) | pick every **e**<sub>*k*</sub> that finishes **f**<sub>1</sub>, **f**<sub>2</sub> to a basis of *K*<sub>3</sub> | the *k* in **f**<sub>3</sub> that makes det *P* = 1 |

- **Concept** `c51-operator`: the matrix of the operator *P* in the basis **e**. Its other versions: its matrix in the basis **f** (also *P*, since *P*<sup>−1</sup>*PP* = *P*), and det *P* after swapping **f**<sub>1</sub> and **f**<sub>2</sub>.
- **Proof** `p51-singular` (`proofOrder`, 5 lines): if det *P* = 0, the **f**'s are no basis. Take *c* ≠ 0 with *Pc* = 0; then Σ *c<sub>j</sub>***f**<sub>*j*</sub> = Σ (*Pc*)<sub>*i*</sub>**e**<sub>*i*</sub> = **0**.
- **Proof** `p51-between` (`proofLine`, 5 lines): *C* = *BP*, column by column, then *P* = *B*<sup>−1</sup>*C*. The wrong line writes *P* = *CB*<sup>−1</sup>.
- **Boss** `b51-whole`: **f**<sub>1</sub> = (*a*, *b*) with no common factor. Find a whole-number **f**<sub>2</sub> with det *P* = 1, so that whole components stay whole both ways. (5, 3) gives (3, 2); any **f**<sub>2</sub> + *t***f**<sub>1</sub> is accepted.
- **Boss** `b51-two`, after **Problem 1**: find **f**<sub>1</sub>, **f**<sub>2</sub> on *K*<sub>2</sub> in which **x** has components (1, 0) and **y** has (1, 1). **f**<sub>1</sub> = **x** and **f**<sub>2</sub> = **y** − **x**; other component pairs are mixed in, all with determinant ±1.

### §5.2 Chains of changes: +11

**New cards (3):**

1. **A longer chain.** **e** → **f** → **g** → **h** by *P*, *Q*, *R*: from **e** to **h** is *PQR*, in that order.
2. **The same step twice.** Build **g** from **f** by the same rule that built **f** from **e**: then *T* = *P*². Shifting 1, *x*, *x*² by 1 twice shifts it by 2.
3. **Undoing two changes.** From **g** back to **e** is (*PQ*)<sup>−1</sup> = *Q*<sup>−1</sup>*P*<sup>−1</sup>: undo the last change first.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `change-chain`: A longer chain | one column of *PQR*, 2 × 2 | a column of *P<sup>n</sup>* for the same step taken *n* times, a shear, so it is *n* times the step | the least *n* that brings the basis back, *P<sup>n</sup>* = *E*, for a 3 × 3 *P* that permutes and changes signs |
| `change-undo`: Undoing a chain | one column of *Q*<sup>−1</sup>*P*<sup>−1</sup>, 2 × 2 | **e**<sub>2</sub> or **e**<sub>3</sub> through **g**<sub>1</sub>, **g**<sub>2</sub>, **g**<sub>3</sub>, two triangular steps | 1, *x*, *x*² to 1, *x* − *a*, (*x* − *a*)², then the same *P* once or twice more: column 3 of *P*² or *P*³, the shift by 2*a* or 3*a*. For *a* = 1 and *P*²: (4, −4, 1) |

- **Concept** `c52-undo`: the matrix from **g** back to **e**. Its other versions: shifting by 1 twice, and four turns of the basis by 90°.
- **Proof** `p52-undo` (`proofOrder`, 5 lines): (*PQ*)(*Q*<sup>−1</sup>*P*<sup>−1</sup>) = *P*(*QQ*<sup>−1</sup>)*P*<sup>−1</sup> = *PP*<sup>−1</sup> = *E*, so by 5.22 it is the change back.
- **Proof** `p52-grouping` (`proofOrder`, 5 lines): (*PQ*)*R* = *P*(*QR*) from bases alone. Both are the change from **e** to **h**, and the expansion of **h**<sub>*k*</sub> through **e** is unique.
- **Boss** `b52-half`: the change from **e** to **g** is *T*, made of two equal steps, **e** → **f** → **g**, by the same *P*. Find *P*: ‖1 2; 0 1‖ gives ±‖1 1; 0 1‖. `test` accepts every whole-number *P* with *P*² = *T*.
- **Boss** `b52-shift`: on the polynomials of degree at most 3, from the powers of *x* − *a* to those of *x* − *b*: column 4, (*x* − *b*)³ through powers of (*x* − *a*). For *a* = −2, *b* = 1: (−27, 27, −9, 1). (Built a degree higher than planned, so it asks more than `change-back` already does.)

### §5.3 Components and equations: +11

**New cards (4):**

1. **Any change comes from a basis.** If η = *S*ξ with det *S* ≠ 0, the basis with *P* = *S*<sup>−1</sup> gives exactly these components (the book's 5.32, with formula (12)).
2. **Components that stay.** ξ and η agree for **x** exactly when *P***x** = **x** in components: an eigenvector of *P* for 1.
3. **Subspaces by equations.** In a basis that starts with a basis of *L*, the subspace *L* is η<sub>*k*+1</sub> = ⋯ = η<sub>*n*</sub> = 0. Back in ξ, those are *n* − *k* homogeneous equations (**Problem 2**).
4. **A plane in new components.** The plane *a*<sub>1</sub>ξ<sub>1</sub> + *a*<sub>2</sub>ξ<sub>2</sub> + *a*<sub>3</sub>ξ<sub>3</sub> = *b* has, in η, the left side *aP*, a row times *P*, and the same *b* (**Problem 3**).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `components-basis`: The basis behind the numbers | η<sub>1</sub> = 2ξ<sub>1</sub> + ξ<sub>2</sub>, η<sub>2</sub> = ξ<sub>1</sub> + ξ<sub>2</sub>: **f**<sub>1</sub>, **f**<sub>2</sub> are the columns of *S*<sup>−1</sup>, (1, −1) and (−1, 2) | one **f**<sub>*k*</sub> on *K*<sub>3</sub> | two vectors with known ξ and η: *P*, from *P*[η] = [ξ] |
| `plane-new-basis`: A plane in new components | the plane η<sub>3</sub> = 0 in ξ: row 3 of *P*<sup>−1</sup> (any multiple) | the plane η<sub>1</sub> = η<sub>2</sub> in ξ | a hyperplane *a*ξ = *b* in η: its four numbers |

- **Concept** `c53-count` (**Problem 2**): how many equations a subspace of dimension *k* in *K<sub>n</sub>* needs. Its other versions: a line in *K*<sub>3</sub>, and {**0**}.
- **Proof** `p53-equations` (`proofOrder`, 5 lines, **Problem 2**): the steps of card 3.
- **Proof** `p53-converse` (`proofOrder`, 5 lines, the book's 5.32): *P* = *S*<sup>−1</sup> is nonsingular, so its columns are a basis (5.12), and the new components are *P*<sup>−1</sup>ξ = *S*ξ.
- **Boss** `b53-stay`: the vectors whose components are the same in **e** and **f**, for a 3 × 3 *P*: find one (any multiple), a solution of (*P* − *E*)ξ = **0**.
- **Boss** `b53-hyperplane`, **Problem 3**: a hyperplane *a*ξ = *b* of *K*<sub>3</sub> that misses **0**, and a basis **f** that starts with two of its directions. In η it reads *c*η<sub>3</sub> = *b*, with *c* = *a* times **f**<sub>3</sub>. Find *c*, and the point where the line through **f**<sub>3</sub> meets the hyperplane, in ξ: four boxes. **f**<sub>3</sub> is chosen so that *b*/*c* is whole.

### §5.4 Forms in a new basis: +11

**New cards (3):**

1. **Components are forms.** Reading η<sub>*k*</sub> off **x** is a linear form. In ξ, its coefficients are row *k* of *P*<sup>−1</sup>.
2. **A row and a column.** Write *L*(**x**) = *l*ξ, a row times a column. Then λ = *lP* and η = *P*<sup>−1</sup>ξ, so λη = *lPP*<sup>−1</sup>ξ = *l*ξ.
3. **Two changes.** The coefficients follow the bases: through **e** → **f** → **g** they become *lPQ*.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `component-form`: Components are forms | the coefficients of η<sub>1</sub> as a form in ξ, 2 × 2 | those of η<sub>*k*</sub>, 3 × 3 | the *k* in **f**<sub>1</sub> that makes a given *L* equal η<sub>1</sub> |
| `form-chain`: Through two changes | one new coefficient after *P* and *Q*, 2 × 2 | 3 × 3 | backwards: *l* from the coefficients in **g**, *lPQ* given |

- **Concept** `c54-dual`: what η<sub>1</sub> gives on **f**<sub>1</sub> and on **f**<sub>2</sub>. Its other versions: how many forms have new coefficients (1, 0, 0), and the coefficients of η<sub>1</sub> when *P* = *E*.
- **Proof** `p54-value` (`proofOrder`, 5 lines): Σ λ<sub>*j*</sub>η<sub>*j*</sub> = Σ<sub>*i*</sub> *l<sub>i</sub>* Σ<sub>*j*</sub> *p<sub>ij</sub>*η<sub>*j*</sub> = Σ *l<sub>i</sub>*ξ<sub>*i*</sub>, since ξ = *P*η.
- **Proof** `p54-chain` (`proofLine`, 5 lines): the coefficients through two changes are *lPQ*. The wrong line writes *lQP*.
- **Boss** `b54-two`, after **Problem 5**: two forms *L*<sub>1</sub>, *L*<sub>2</sub> on *K*<sub>3</sub>. Find **f**<sub>1</sub> in a basis where *L*<sub>1</sub> = η<sub>1</sub> and *L*<sub>2</sub> = η<sub>2</sub>: *L*<sub>1</sub>(**f**<sub>1</sub>) = 1 and *L*<sub>2</sub>(**f**<sub>1</sub>) = 0. Any whole-number answer is accepted.
- **Boss** `b54-stay`: a form whose coefficients are the same in **e** and **f**: *l*(*P* − *E*) = 0. Find one (any multiple). The pair of `b53-stay`, on the other side of *P*.

### §5.5 Choosing a good basis: +11

**New cards (3):**

1. **A basis of eigenvectors.** Put eigenvectors in the columns of *P*: then *P*<sup>−1</sup>*AP* is diagonal, with the eigenvalues in the same order.
2. **Powers through it.** *A* = *PDP*<sup>−1</sup> gives *A<sup>n</sup>* = *PD<sup>n</sup>P*<sup>−1</sup>. For ‖3 −2; 1 0‖ with eigenvalues 2 and 1, entry (1, 1) of *A<sup>n</sup>* is 2<sup>*n*+1</sup> − 1.
3. **Operators on polynomials.** *d*/*dx* has the same matrix in 1, *x* − *a*, (*x* − *a*)² as in 1, *x*, *x*²; *x*·*d*/*dx* doesn't.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `diagonalize`: A basis of eigenvectors | the diagonal of *A*<sub>**f**</sub> when the **f**'s are eigenvectors | *P* with *P*<sup>−1</sup>*AP* = ‖2 0; 0 1‖, columns in that order (any multiples) | backwards: *A* from *P* and *D* |
| `poly-operator`: Operators on polynomials | *d*/*dx* in 1, *x* − *a*, (*x* − *a*)²: the components of *q*′ from those of *q* (built so, since column 3 is (0, 2, 0) for every *a*) | *p*(*x*) ↦ *p*(*x* + *c*) in 1, *x*, …, *x<sup>n</sup>*, *n* = 2 or 3: column 3 or 4. For *c* = 1, column 3 is (1, 2, 1) | *x*·*d*/*dx* in 1, *x* − *a*, (*x* − *a*)²: column 2, (*a*, 1, 0), or column 3, (0, 2*a*, 2) |

- **Concept** `c55-eigenbasis`: what *A*<sub>**f**</sub> is when every **f**<sub>*j*</sub> is an eigenvector. Its other versions: ‖1 1; 0 1‖ has no basis of eigenvectors, and a diagonal *A*<sub>**f**</sub> means the **f**'s are eigenvectors.
- **Proof** `p55-multiplicity` (`proofOrder`, 5 lines, **Problem 7**): start a basis with *m* independent eigenvectors for λ<sub>0</sub>. The matrix is ‖λ<sub>0</sub>*E* *B*; 0 *C*‖, so (λ<sub>0</sub> − λ)<sup>*m*</sup> divides the characteristic polynomial, which is the same in every basis: *m* ≤ *r*.
- **Proof** `p55-trace` (`proofOrder`, 4 lines): tr *P*<sup>−1</sup>*AP* = tr *APP*<sup>−1</sup> = tr *A*, by §4.5's tr *XY* = tr *YX*.
- **Boss** `b55-power`: an entry of *A*<sup>10</sup> for a 2 × 2 *A* with eigenvalues among 1, −1, 2, −2, named in the prompt. ‖3 −2; 1 0‖ gives 2047.
- **Boss** `b55-same`: *A* and *B* have the same characteristic polynomial. Find a whole-number *P* with *AP* = *PB* and det *P* = ±1, so that *B* = *P*<sup>−1</sup>*AP*. `test` accepts any such *P*.

### \*5.6 Tensors at work: +11

**New cards (3):**

1. **An operator in index form.** *a*<sup>*k*′</sup><sub>*i*′</sub> = *p*<sup>*i*</sup><sub>*i*′</sub>*q*<sup>*k*′</sup><sub>*j*</sub>*a*<sup>*j*</sup><sub>*i*</sub> is the rule *P*<sup>−1</sup>*AP* of §5.5, read entry by entry (the book's 5.62).
2. **Products by contraction.** The product of two operators is a contraction: *c*<sup>*i*</sup><sub>*j*</sub> = *a*<sup>*i*</sup><sub>*k*</sub>*b*<sup>*k*</sup><sub>*j*</sub>. So is *A***x**: *a*<sup>*i*</sup><sub>*j*</sub>ξ<sup>*j*</sup>.
3. **Two invariants.** *a*<sup>*i*</sup><sub>*i*</sub> is the trace, and *a*<sup>*i*</sup><sub>*j*</sub>*a*<sup>*j*</sup><sub>*i*</sub> is tr *A*². Both are the same in every basis. On *K*<sub>2</sub>, det *A* = ((tr *A*)² − tr *A*²)/2.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `index-sum`: Reading the indices | *l<sub>i</sub>*ξ<sup>*i*</sup> on *K*<sub>3</sub> | one component of *a*<sup>*i*</sup><sub>*j*</sub>ξ<sup>*j*</sup> | *T<sub>ij</sub>*ξ<sup>*i*</sup>ξ<sup>*j*</sup> on *K*<sub>2</sub>: for ‖1 2; 0 3‖ and ξ = (1, 1) it is 6 |
| `tensor-ops`: Products and contractions | one component of *T<sub>i</sub>S*<sup>*j*</sup> | the contraction *a*<sup>*i*</sup><sub>*k*</sub>*b*<sup>*k*</sup><sub>*j*</sub> for given *i*, *j* | *T<sub>j</sub>* = *T*<sup>*i*</sup><sub>*ij*</sub> for a mixed tensor of order 3 on *K*<sub>2</sub>, shown as two 2 × 2 slices: both components |

- **Concept** `c56-product`: which matrix product *a*<sup>*i*</sup><sub>*k*</sub>*b*<sup>*k*</sup><sub>*j*</sub> is. Its other versions: δ<sup>*i*</sup><sub>*j*</sub>ξ<sup>*j*</sup>, and *a*<sup>*i*</sup><sub>*k*</sub>ξ<sup>*k*</sup> (the planned contraction of *T<sub>ij</sub>S*<sup>*jk*</sup> is already a version of `c56-contract`).
- **Proof** `p56-contraction` (`proofOrder`, 5 lines, the book's 5.64): a contraction of *T*<sup>*k*</sup><sub>*ij*</sub> is a covariant tensor of order 1.
- **Proof** `p56-inverse` (`proofOrder`, 6 lines, **Problem 9**): if *T*<sup>*ik*</sup>*S<sub>ij</sub>* = δ<sup>*k*</sup><sub>*j*</sub>, then *S<sub>ij</sub>* is covariant: the candidate *p p S* solves the equations in the new basis, and det ≠ 0 makes the solution unique.
- **Boss** `b56-invariants`: for a 3 × 3 operator, *a*<sup>*i*</sup><sub>*i*</sub> and *a*<sup>*i*</sup><sub>*j*</sub>*a*<sup>*j*</sup><sub>*i*</sub>, and from them the sum of the principal 2 × 2 minors, ((tr *A*)² − tr *A*²)/2: the λ coefficient of §5.5.
- **Boss** `b56-order-three`: a covariant tensor of order 3 on *K*<sub>2</sub>, shown as two slices, and *P* = ‖1 1; 0 1‖: two new components, *T*<sub>1′1′1′</sub> and *T*<sub>2′2′2′</sub>.

### Where the book's Problems go

| Problem | Where |
|---|---|
| 1 | §5.1: `b51-first` (built), `b51-two` |
| 2, 3 | §5.3: the cards "Subspaces by equations" and "A plane in new components", `c53-count`, `p53-equations`, `plane-new-basis`, `b53-hyperplane` |
| 4 | §5.3: `b53-three` (built) |
| 5 | §5.4: `b54-first` (built), `b54-two` |
| 6 | §5.5: `b55-invariant` (built) |
| 7 | §5.5: `p55-multiplicity` |
| 8 | §5.6: `c56-delta` (built) |
| 9 | §5.6: `p56-inverse` |

### Found while building §5.1–§5.3

- **A constant written as 24·1 read “241”.** The helper that writes a combination glued a coefficient to the basis vector 1. It showed in the answers and walkthroughs of `new-components` and `change-back` (level 3 of each), and of §2.3's `components` in its polynomial version. Fixed in `lcH`, with a test.

### Found while building §5.4–§5.6

- **Answer lines that showed a box's name.** `form-new` (level 2), `form-value` (levels 1 and 2) and `tensor-change` (levels 1 and 2) wrote their answer as "l2 = 5", "Lx = 7" or "T12 = 3". They now write λ<sub>2</sub>, *L*(**x**) and *T*<sub>1′2′</sub>.
- **`plane-new-basis` level 3 labelled its boxes ξ<sub>1</sub>, ξ<sub>2</sub>, ξ<sub>3</sub>,** where the question asks for *c*<sub>1</sub>, *c*<sub>2</sub>, *c*<sub>3</sub>. Fixed, with new box labels for §5.6's indices.

### Building it

- **Two steps, one for each Unit,** 33 stars each: §5.1–§5.3, then §5.4–§5.6. Each has its tests, `make check`, a browser check of every new puzzle, and a commit on the user's yes.
- **`R5.1`, `R5.2` and `R5.C`** cover Lessons, not kinds, so they pick the new puzzles up by themselves.
- **No new kind of board.** Every puzzle uses the keypad, choices or proof lines the page already draws. Tensor slices are two small matrices side by side, as `b56-covariant` shows its matrix.
- **Update with it:** the star totals in `test/game.test.js` and above `LADDER`, the `?v=` of changed scripts, the README's Chapter 5 line if needed, and this section's first line.
