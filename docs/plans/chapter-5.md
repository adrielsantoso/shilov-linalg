# Chapter 5, Coordinate transformations: the plan

Drafted on 2026-12-14. **Built:** Unit 1 (§5.1–§5.3) and its review `R5.1` on 2026-12-14; Unit 2 (§5.4–§5.6), its review `R5.2` and the Chapter review `R5.C` on 2026-12-15. Written from the book itself (the scan in `library/math/Shilov_Linear_Algebra.pdf`, pp. 118–132).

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

**Boss (1):** `b53-three`, **Problem 4**: in the plane, η = *A*ξ and τ = *B*η for three bases. Find the matrix that takes ξ straight to τ (*BA*), with 2 × 2 *A* and *B* given, and one entry of τ for a given ξ.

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
