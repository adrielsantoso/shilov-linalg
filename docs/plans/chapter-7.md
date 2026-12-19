# Chapter 7, Bilinear and quadratic forms: the plan

Drafted on 2026-12-19, at Chapter 1's size from the start. All three Units (§7.1–§7.9) and the Chapter review are built. Written from the book itself (the scan in `library/math/Shilov_Linear_Algebra.pdf`, pp. 179–213, and its answers on pp. 369–370).

## The chapter, from the book

| § | Title | Pages | Confirmed by |
|---|---|---|---|
| 7.1 | Bilinear Forms | 179–182 | the book |
| 7.2 | Quadratic Forms | 183–185 | the book |
| 7.3 | Reduction of a Quadratic Form to Canonical Form | 185–189 | the book |
| 7.4 | The Canonical Basis of a Bilinear Form | 190–192 | the book |
| 7.5 | Construction of a Canonical Basis by Jacobi's Method | 192–196 | the book |
| 7.6 | Adjoint Linear Operators | 196–199 | the book |
| 7.7 | Isomorphism of Spaces Equipped with a Bilinear Form | 199–202 | the book |
| \*7.8 | Multilinear Forms | 202–204 | the book |
| 7.9 | Bilinear and Quadratic Forms in a Real Space | 204–210 | the book |
| | Problems (18) | 210–213 | the book |

**The question of the chapter** (p. 183): 5*x*² + 8*xy* + 5*y*² is easier to understand in axes where the *xy* term is gone. Which forms can be written with squares only, in which basis, and what do all such ways have in common?

- **§7.8 is starred,** Shilov's mark for a section that can be skipped. The game builds it, as it built §5.6, §6.7 and §6.8.
- **§7.1–§7.8 work over any field;** §7.9 needs real numbers, because it uses signs.
- **Bosses:** where a book Problem fits a whole-number puzzle, the Boss is that Problem with numbers chosen for it, and the plan says "Problem *n*".

## The book's notation, and the game's

| Book | Meaning | In the game |
|---|---|---|
| **A**(*x*, *y*), **A**(*x*, *x*) | a bilinear form; its quadratic form | the same |
| ξ<sub>*i*</sub>, η<sub>*i*</sub> | the components of *x* and *y* | the same. In a reduction η and τ are new components of *x*, as in the book |
| *A*′ | a transposed matrix | *A*ᵀ, as everywhere in the game |
| **A**′ | the adjoint operator | **A**′. With ᵀ for the transpose, the mark means only this |
| *P*′*AP* | the matrix in a new basis | *P*ᵀ*AP*; the columns of *P* are the new vectors, as in §5.1 |
| *a*<sub>*m*</sub><sup>(*j*)</sup> in §7.6–§7.7 | an operator's matrix with the images in its **rows** ("in contradistinction to Sec. 4.23") | the images stay in the **columns**, as in §4.2. The book's rules then swap rows and columns (below) |
| (*x*, *y*) | a fixed nonsingular symmetric form | the same, with the matrix *G* (the game's letter) |
| λ<sub>*i*</sub>, ε<sub>*i*</sub> | canonical coefficients; those of (*x*, *y*) | the same |
| δ<sub>*m*</sub> | the descending principal minors | the same |
| **K**′, **K**″ | a subspace and its conjugate subspace | the same in §7.4–§7.6. In §7.7 the two spaces are called *K* and *L* |

**The rules of §7.6–§7.7 with images in columns.** Writing *A* for the operator's matrix:

- The form (**A***x*, *y*) has the matrix *A*ᵀ*G*, and (*x*, **B***y*) has *GB*.
- **A**′ has the matrix *G*<sup>−1</sup>*A*ᵀ*G*. In a canonical basis: transpose, multiply column *m* by ε<sub>*m*</sub>, divide row *j* by ε<sub>*j*</sub>. The book says row *m* and column *j*.
- **Q** is invariant when *Q*ᵀ*GQ* = *G*: each **column** of *Q*, squared with the coefficients ε, gives its own ε<sub>*j*</sub>, and two different columns give 0. The book's (35′) says this of rows.

**Slips in the book, checked by calculation:**

- **Problem 10's hint** gives the last row as (−1)<sup>*k*−1</sup>**A**(…). That is right only for odd *n*. The sign is (−1)<sup>*n*+*k*</sup>: for *n* = 2, the form with **A**(*e*<sub>1</sub>) = *a*<sub>2</sub> needs the last row (−**A**(*e*<sub>2</sub>), **A**(*e*<sub>1</sub>)). The game uses *n* = 3, where both agree.
- **7.98** puts (−1)<sup>*k*</sup> in front of the *matrix* Δ. Multiplying every entry gives a minor of order *m* the sign (−1)<sup>*km*</sup>, and the test fails: for *n* = 3 and one equation it was wrong for 259 of 400 random forms. The sign belongs to each *minor*; then it was right for all 400. The game uses that.
- **7.93** says the canonical coefficients can be made ±1. For a form of rank less than *n* some are 0, as the book's own formula there shows.
- **7.93** cites "the canonical form (22)"; (22) is Jacobi's system, and (23) is meant. Problem 6 prints "+ +".

**Words that differ elsewhere.** The book's "index of inertia" is just the rank. Many books call *p*, or *p* − *q*, the index or signature. The game says "rank", and "positive index" and "negative index" for *p* and *q*.

## What earlier chapters already cover, and what they left out

- **Already there:** linear forms and their values (§4.1), coefficients of a form in a new basis (§5.4), *P* and the components (§5.1–§5.3), rank 1 as column times row (`p31-rank-one`), transposes and determinants of products (§4.5), direct sums (§2.4), invariant subspaces (§4.8), eigenvectors (§4.9).
- **§5.6 looked ahead.** `b56-covariant` finds *P*ᵀ*TP* and says Chapter 7 calls such a tensor a bilinear form. §7.1 picks that up as **Problem 1**, without needing it.
- **Missing, and introduced here:** symmetric and antisymmetric matrices, principal minors, and the scalar product. §7.4 needs only one fact, that in the plane ξ<sub>1</sub>η<sub>1</sub> + ξ<sub>2</sub>η<sub>2</sub> = 0 means a right angle. A card says it; lengths and angles wait for Chapter 8.
- **Left out on purpose:** bilinear functionals on infinite-dimensional spaces (a name only), and the index of a system (the comment to Problem 15).

## Units

| Unit | Name | Lessons | Review id |
|---|---|---|---|
| 1 | From two vectors to squares | §7.1, §7.2, §7.3 | `R7.1` |
| 2 | Conjugate vectors | §7.4, §7.5, §7.6 | `R7.2` |
| 3 | What a form keeps | §7.7, §7.8, §7.9 | `R7.3` |
| | Chapter review | §7.1–§7.9 | `R7.C` |

- **Stars:** every Lesson has 22: 4 Generated kinds of 3 levels, 4 Concepts, 3 Proofs and 3 Bosses. Each Unit holds 66 and Chapter 7 **198**, taking the game from 992 to **1190**.
- **The rules in `chapter-2.md` to `chapter-6.md` apply:** a card before every idea, short cards, a deeper top level, oracle tests, a browser check at 375 px, at most four answer boxes, two entries in `VERSIONS.more` for each Concept, a `claim` and `slip` (or `fix`) for each Proof, and no card tables inside a question.
- **Whole numbers come from one choice.** A symmetric matrix is made as *A* = *U*ᵀ*DU*, with *U* whole, upper triangular and 1 on the diagonal, and *D* diagonal and whole. Then every completed square, every canonical coefficient, every vector of Jacobi's method and every δ<sub>*m*</sub> is whole.
- **Checked by computer** (sympy, 2026-12-19): the worked example of every Boss that gives one, the main card examples, and the book's slips. The plan's 126 puzzle ids are all new to the game.

---

## Unit 1: From two vectors to squares

### §7.1 Bilinear Forms (pp. 179–182)

The book: a bilinear form is linear in each argument (7.11), so it opens up over sums (2); products of linear forms are examples (7.12); in a basis it is Σ*a<sub>ik</sub>*ξ<sub>*i*</sub>η<sub>*k*</sub> with *a<sub>ik</sub>* = **A**(*e<sub>i</sub>*, *e<sub>k</sub>*) (7.13); it is symmetric when its matrix is, in any basis (7.14); in a new basis the matrix is *P*ᵀ*AP*, so the rank stays and the determinant is multiplied by (det *P*)² (7.15).

**Cards (8)**

1. **Linear in each place.** **A**(*x* + *z*, *y*) = **A**(*x*, *y*) + **A**(*z*, *y*) and **A**(α*x*, *y*) = α**A**(*x*, *y*), and the same for *y*. Example: ξ<sub>1</sub>η<sub>1</sub> + 2ξ<sub>1</sub>η<sub>2</sub>.
2. **Both places at once.** **A**(2*x*, 3*y*) = 6**A**(*x*, *y*), and **A**(*x* + *z*, *y* + *w*) has four terms.
3. **Its matrix.** *a<sub>ik</sub>* = **A**(*e<sub>i</sub>*, *e<sub>k</sub>*), so **A**(*x*, *y*) = *x*ᵀ*Ay*. A board: the row says which ξ, the column which η.
4. **A product of two linear forms.** (ξ<sub>1</sub> + 2ξ<sub>2</sub>)(3η<sub>1</sub> − η<sub>2</sub>) has the matrix ‖3 −1; 6 −2‖: column times row, rank 1.
5. **Symmetric.** **A**(*x*, *y*) = **A**(*y*, *x*) exactly when *A*ᵀ = *A*.
6. **A new basis.** *P*ᵀ*AP*. A highlighted pair with the operator's *P*<sup>−1</sup>*AP*.
7. **What stays.** The rank. The determinant is multiplied by (det *P*)². A form is nonsingular when its rank is *n*.
8. **Nonsingular, but not everywhere.** ξ<sub>1</sub>η<sub>1</sub> − ξ<sub>2</sub>η<sub>2</sub> is nonsingular on *R*<sub>2</sub>, yet 0 for all *x*, *y* on the line ξ<sub>1</sub> = ξ<sub>2</sub>.

**Terms:** bilinear form (1), matrix of the form (3), symmetric (5), rank of a form, nonsingular (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `bilinear-matrix`: The matrix of a form | from the formula, 2 × 2 | from a product of two linear forms | on polynomials *a* + *bx*, for *p*(*s*)*q*(*t*) + *p*′*q*′, in the basis 1, *x* |
| `bilinear-value`: Values of a form | **A**(*x*, *y*), 2 × 2 | **A**(*x*, *y*), 3 × 3 | **A**(α*x* + β*z*, γ*y* + δ*w*) from four values, no matrix given |
| `bilinear-change`: A form in a new basis | one entry, **A**(*f*<sub>1</sub>, *f*<sub>2</sub>) | the whole 2 × 2 | back to the old matrix from the new, det *P* = ±1 |
| `bilinear-rank`: Rank and determinant | det in the new basis, from det *A* and *P* | the *k* that makes a 3 × 3 form singular | the *k* that makes it singular on the plane of two given vectors (*k* in one entry, so the condition is linear) |

- **Concept** `c71-linear`: **A**(2*x*, 2*y*) = 4**A**(*x*, *y*). Other versions: **A**(0, *y*) = 0; ξ<sub>1</sub>η<sub>2</sub> + 1 isn't bilinear.
- **Concept** `c71-tensor`, **Problem 1**: both indices change like the basis. Asked without the word tensor: which law is it, *P*ᵀ*AP* or *P*<sup>−1</sup>*AP*?
- **Concept** `c71-symmetric`: symmetric in one basis, symmetric in all: (*P*ᵀ*AP*)ᵀ = *P*ᵀ*AP*.
- **Concept** `c71-sign`: over the real numbers no change of basis turns det *A* > 0 into det < 0, since it is multiplied by a square.
- **Proof** `p71-formula` (`proofOrder`, 5 lines): **A**(*x*, *y*) = Σ*a<sub>ik</sub>*ξ<sub>*i*</sub>η<sub>*k*</sub>.
- **Proof** `p71-change` (`proofOrder`, 5 lines): the new matrix is *P*ᵀ*AP*, from *x*ᵀ*Ay* with *x* = *P*ξ′.
- **Proof** `p71-nonsingular` (`proofLine`, 5 lines, 7.15c): for a nonsingular form and *x*<sub>0</sub> ≠ 0, some *y*<sub>0</sub> has **A**(*x*<sub>0</sub>, *y*<sub>0</sub>) ≠ 0. The wrong line makes only one entry of the first row 0.
- **Boss** `b71-values`: the matrix in *e* from the four values **A**(*f<sub>i</sub>*, *f<sub>k</sub>*). With *f*<sub>1</sub> = (1, 1), *f*<sub>2</sub> = (1, 2) the values 6, 11, 9, 17 give ‖1 2; 0 3‖.
- **Boss** `b71-product`, after **Problem 17**: ‖2 4 α; 3 β 9; γ 2 3‖ is a product of two linear forms. Find α, β, γ: 6, 6, 1.
- **Boss** `b71-singular`: a singular 3 × 3 form. Find *x*<sub>0</sub> ≠ 0 with **A**(*x*<sub>0</sub>, *y*) = 0 for **every** *y*. For ‖1 2 3; 2 5 1; 4 9 7‖ it is (−2, −1, 1). The form isn't symmetric, so solving *Ay* = 0 is the trap. Any multiple is accepted.

### §7.2 Quadratic Forms (pp. 183–185)

The book: set *y* = *x* (7.21); similar terms combine, so many bilinear forms give one quadratic form, but only one symmetric one does, with *a<sub>ik</sub>* = ½*b<sub>ik</sub>* (7.22); that symmetric matrix is the matrix of the quadratic form, and it changes by *P*ᵀ*AP* (7.23).

**Cards (7)**

1. **One vector, twice.** **A**(*x*, *x*): every term has degree 2. ξ<sub>1</sub>² + 6ξ<sub>1</sub>ξ<sub>2</sub> + 5ξ<sub>2</sub>².
2. **Many bilinear forms, one quadratic.** ‖1 6; 0 5‖, ‖1 2; 4 5‖ and ‖1 3; 3 5‖ all give it: only *a*<sub>12</sub> + *a*<sub>21</sub> shows.
3. **Take the symmetric one.** Squares go on the diagonal; half of each mixed coefficient goes on each side.
4. **The symmetric part.** ½(*A* + *A*ᵀ). What is left, ½(*A* − *A*ᵀ), is antisymmetric and gives 0 at every *x*.
5. **Back from squares.** **A**(*x*, *y*) = ½[**A**(*x* + *y*, *x* + *y*) − **A**(*x*, *x*) − **A**(*y*, *y*)].
6. **New variables.** In 5*x*² + 8*xy* + 5*y*², put *x* = *u* − *v*, *y* = *u* + *v*: 18*u*² + 2*v*². The matrix is *P*ᵀ*AP*.
7. **Rank and nonsingular** mean the same as for its symmetric matrix.

**Terms:** quadratic form (1), symmetric part, antisymmetric (4), matrix of a quadratic form (3).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `quad-matrix`: The matrix of a quadratic form | 2 variables: the three numbers | 3 variables: the three entries off the diagonal | a product (*a*ξ<sub>1</sub> + *b*ξ<sub>2</sub>)(*c*ξ<sub>1</sub> + *d*ξ<sub>2</sub>), *ad* + *bc* even |
| `quad-value`: Values of a quadratic form | at a vector, 2 variables | the *k* for a given value, 3 variables | **A**(α*x* + β*y*, α*x* + β*y*) from **A**(*x*, *x*), **A**(*x*, *y*), **A**(*y*, *y*) |
| `polar`: Two vectors from one | **A**(*x*, *y*) from the values at *x* + *y*, *x*, *y* | **A**(*x*, *y*) from the values at *x* + *y* and *x* − *y* | **A**(*x*, *y*) for given *x*, *y*, from the values at *e*<sub>1</sub>, *e*<sub>2</sub>, *e*<sub>1</sub> + *e*<sub>2</sub> |
| `quad-substitute`: New variables | the three new coefficients, 2 variables | one mixed coefficient, 3 variables (twice the entry of *P*ᵀ*AP*) | the *s* in ξ<sub>1</sub> = η<sub>1</sub> + *s*η<sub>2</sub> that removes the mixed term |

- **Concept** `c72-many`: which matrix gives a different quadratic form. Other versions: two that give the same; how many symmetric ones.
- **Concept** `c72-scale`: **A**(3*x*, 3*x*) = 9**A**(*x*, *x*), so it isn't linear. Other version: −*x*.
- **Concept** `c72-antisymmetric`: an antisymmetric matrix gives 0 at every *x*.
- **Concept** `c72-half`: why 6ξ<sub>1</sub>ξ<sub>2</sub> puts 3 in the matrix, and the rank of 2ξ<sub>1</sub>ξ<sub>2</sub> is 2.
- **Proof** `p72-polar` (`proofOrder`, 4 lines): the formula on card 5.
- **Proof** `p72-unique` (`proofLine`, 5 lines): two symmetric forms with the same quadratic form are equal. The wrong line drops symmetry.
- **Proof** `p72-part` (`proofNext`): *A* and ½(*A* + *A*ᵀ) give the same quadratic form.
- **Boss** `b72-three`: the form from its values at three vectors. At (1, 1), (1, −1), (2, 1) the values 3, −5, 10 give ξ<sub>1</sub>² + 4ξ<sub>1</sub>ξ<sub>2</sub> − 2ξ<sub>2</sub>².
- **Boss** `b72-curve`, the book's opening: with *x* = *pu* − *qv*, *y* = *qu* + *pv*, find the two new coefficients. For 6*x*² − 4*xy* + 9*y*², *p* = 2, *q* = 1: 25*u*² + 50*v*².
- **Boss** `b72-rank`: the *k* for which a form in 3 variables has rank 2. ξ<sub>1</sub>² + 4ξ<sub>1</sub>ξ<sub>2</sub> − 2ξ<sub>1</sub>ξ<sub>3</sub> + 5ξ<sub>2</sub>² + 2ξ<sub>2</sub>ξ<sub>3</sub> + *k*ξ<sub>3</sub>² needs *k* = 10. The coefficient of *k* in the determinant is never 0.

### §7.3 Reduction of a Quadratic Form to Canonical Form (pp. 185–189)

The book: every quadratic form has a basis where it is λ<sub>1</sub>η<sub>1</sub>² + ⋯ + λ<sub>*n*</sub>η<sub>*n*</sub>² (7.31). Split off one square at a time; if there are none, ξ<sub>1</sub> = τ<sub>1</sub> + τ<sub>2</sub>, ξ<sub>2</sub> = τ<sub>1</sub> − τ<sub>2</sub> makes two. A worked example in four variables (7.32). The form isn't unique, but the number of nonzero coefficients is the rank (7.33).

**Cards (8)**

1. **Squares only.** λ<sub>1</sub>η<sub>1</sub>² + ⋯ + λ<sub>*n*</sub>η<sub>*n*</sub>² is a canonical form; the λ's are its canonical coefficients.
2. **Complete one square.** ξ<sub>1</sub>² + 6ξ<sub>1</sub>ξ<sub>2</sub> + 5ξ<sub>2</sub>² = (ξ<sub>1</sub> + 3ξ<sub>2</sub>)² − 4ξ<sub>2</sub>².
3. **All the ξ<sub>1</sub> terms go in.** With three variables, the first square takes every term that has ξ<sub>1</sub>; what is left has only ξ<sub>2</sub> and ξ<sub>3</sub>.
4. **No squares?** ξ<sub>1</sub> = τ<sub>1</sub> + τ<sub>2</sub>, ξ<sub>2</sub> = τ<sub>1</sub> − τ<sub>2</sub> turns ξ<sub>1</sub>ξ<sub>2</sub> into τ<sub>1</sub>² − τ<sub>2</sub>².
5. **The book's example, start to end.** Four variables, one line for each step: η<sub>1</sub>² − η<sub>2</sub>² − 8η<sub>3</sub>² + 8η<sub>4</sub>².
6. **The basis.** If η = *U*ξ, the canonical basis is the columns of *U*<sup>−1</sup>: *f*<sub>2</sub> is the vector with η = (0, 1, 0).
7. **Not the only one.** η = ατ turns λη² into λα²τ². 3η² is also 12τ².
8. **But the count is fixed.** The number of nonzero λ's is the rank.

**Terms:** canonical form, canonical coefficients (1), canonical basis (6).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `square-one`: Complete one square | ξ<sub>1</sub>² + 2*a*ξ<sub>1</sub>ξ<sub>2</sub> + *c*ξ<sub>2</sub>² = (ξ<sub>1</sub> + *p*ξ<sub>2</sub>)² + *q*ξ<sub>2</sub>² | leading coefficient not 1 | 3 variables: the three coefficients left over |
| `square-all`: All the squares | λ<sub>2</sub>, λ<sub>3</sub>, with the first square done | λ<sub>1</sub>, λ<sub>2</sub>, λ<sub>3</sub> | the *k* that gives λ<sub>3</sub> a wanted value (λ<sub>3</sub> = 0, only two squares, is `b72-rank`) |
| `no-squares`: When there are no squares | the two coefficients of *c*ξ<sub>1</sub>ξ<sub>2</sub> | after the substitution, the coefficients of τ<sub>1</sub>ξ<sub>3</sub> and τ<sub>2</sub>ξ<sub>3</sub> | λ<sub>3</sub> for ξ<sub>1</sub>ξ<sub>2</sub> + *a*ξ<sub>1</sub>ξ<sub>3</sub> + *b*ξ<sub>2</sub>ξ<sub>3</sub>, with η<sub>3</sub> = ξ<sub>3</sub>: always −*ab* |
| `canonical-vector`: The basis behind the squares | *f*<sub>2</sub> from η, 2 variables | *f*<sub>3</sub> from η, 3 variables | *f*<sub>3</sub> from the form itself |

- **Concept** `c73-rank`: how many squares a form of rank 2 in 4 variables has.
- **Concept** `c73-scale`: which coefficients can't come from 3η². Over the rational numbers 3 becomes 12 or 27, but not 6; the prompt names the field.
- **Concept** `c73-minor`, **Problem 4**: a symmetric matrix of rank *r* has a nonzero principal minor of order *r*. ‖0 1; 0 0‖ shows why it must be symmetric.
- **Concept** `c73-swap`: why ξ<sub>1</sub> = τ<sub>1</sub> + τ<sub>2</sub>, ξ<sub>2</sub> = τ<sub>1</sub> − τ<sub>2</sub> is allowed (det −2), and ξ<sub>1</sub> = ξ<sub>2</sub> = τ<sub>1</sub> isn't.
- **Proof** `p73-square` (`proofOrder`, 4 lines): *b*ξ<sub>1</sub>² + 2ξ<sub>1</sub>*L* = *b*(ξ<sub>1</sub> + *L*/*b*)² − *L*²/*b*, and the rest has no ξ<sub>1</sub>.
- **Proof** `p73-reduce` (`proofOrder`, 5 lines): every form can be reduced, by induction on the number of variables.
- **Proof** `p73-rank` (`proofLine`, 4 lines): the number of nonzero λ's doesn't depend on the basis. The wrong line says the λ's don't.
- **Boss** `b73-products`, **Problem 2** with coefficients: for ξ<sub>1</sub>ξ<sub>2</sub> + *a*ξ<sub>1</sub>ξ<sub>3</sub> + *b*ξ<sub>2</sub>ξ<sub>3</sub>, find the canonical basis vector *f*<sub>3</sub>, whose third component is 1 (card 6), and λ<sub>3</sub>. For *a* = 2, *b* = 3: (−3, −2, 1) and −6. The book's *a* = *b* = 1 gives −1.
- **Boss** `b73-four`, the book's 7.32 with new numbers: four variables, route given, the four coefficients.
- **Boss** `b73-minor`, **Problem 4**: a symmetric matrix of rank 2 whose δ<sub>2</sub> is 0. Give two row numbers whose principal minor isn't 0. ‖1 1 2; 1 1 2; 2 2 5‖: 1 and 3, or 2 and 3.

---

## Unit 2: Conjugate vectors

Where the build differs from the plan below:

- The given basis is *e* and the canonical one *f* in all three Lessons, as in §7.3. The book swaps the letters in §7.5, and so does the plan below.
- `jacobi-coeffs` level 3 may put the *k* in *a*<sub>22</sub> or *a*<sub>33</sub>. `jacobi-vector` level 3 also asks λ<sub>3</sub>.
- `jacobi-back` level 3 gives *a*<sub>22</sub> and asks all three λ's after swapping the first two basis vectors.
- `b75-polynomial` uses several sets of points, symmetric about *c*. Five neighbouring numbers always give λ<sub>3</sub> = 14.

### §7.4 The Canonical Basis of a Bilinear Form (pp. 190–192)

The book: *x* and *y* are conjugate when **A**(*x*, *y*) = 0 (7.41); a basis of vectors conjugate in pairs makes the matrix diagonal (7.42–7.43), and exactly the symmetric forms have one; midpoints of parallel chords of a second-degree curve lie on a line (7.44); **A**(*x*, *e<sub>i</sub>*) = ε<sub>*i*</sub>ξ<sub>*i*</sub> reads off components (7.45).

**Cards (8)**

1. **Conjugate.** **A**(*x*, *y*) = 0. For ξ<sub>1</sub>η<sub>1</sub> + ξ<sub>2</sub>η<sub>2</sub> in the plane it means a right angle: (1, 2) and (2, −1).
2. **Conjugate to a whole subspace.** Conjugate to *x*<sub>1</sub> and *x*<sub>2</sub> means conjugate to every combination. So check a basis.
3. **The conjugate subspace K″.** All *y* conjugate to **K**′. One equation for each basis vector of **K**′.
4. **Its size.** For a nonsingular form, dim **K**″ = *n* − dim **K**′.
5. **A canonical basis.** Conjugate in pairs, so the matrix is diagonal and **A**(*x*, *y*) = Σλ<sub>*i*</sub>ξ<sub>*i*</sub>η<sub>*i*</sub>. The basis of §7.3 does it.
6. **Only symmetric forms have one.** A diagonal matrix is symmetric, in every basis then.
7. **Reading off components.** **A**(*x*, *e<sub>i</sub>*) = λ<sub>*i*</sub>ξ<sub>*i*</sub>. No system to solve.
8. **Chords.** For a curve **A**(*x*, *x*) + *L*(*x*) + *c* = 0, the midpoints of the chords along *e* lie on 2**A**(*x*, *e*) + *L*(*e*) = 0. For ξ<sub>1</sub>² + 2ξ<sub>1</sub>ξ<sub>2</sub> + 3ξ<sub>2</sub>² = 6 and *e* = (1, 0): ξ<sub>1</sub> + ξ<sub>2</sub> = 0.

**Terms:** conjugate (1), conjugate subspace (3), canonical basis of a bilinear form (5), chord (8).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `conjugate-k`: Make them conjugate | the *k* in *y*, 2 × 2 | the *k* in the form, 3 × 3 | a *y* conjugate to two given vectors, 3 × 3 (any multiple is accepted) |
| `conjugate-space`: Everything conjugate | dim **K**″, from *n* and vectors that may be dependent | the equation of **K**″ for a line in *K*<sub>3</sub>, up to a multiple | the vector of a given plane that lies in **K**″ for a given line |
| `read-components`: Components without a system | ξ<sub>*i*</sub> from the values **A**(*x*, *e<sub>i</sub>*) and λ<sub>*i*</sub> | **A**(*x*, *y*) from the values at the basis | the components of *x* in a given canonical basis *f*<sub>1</sub>, *f*<sub>2</sub>, *f*<sub>3</sub> |
| `chord-line`: Midpoints of chords | the line through the midpoints, no *L* | the same, with *L* | the midpoint of the chord along *e* through a given point of the curve |

- **Concept** `c74-symmetric`: which form has no canonical basis.
- **Concept** `c74-self`: a nonzero vector can be conjugate to itself: (1, 1) for ξ<sub>1</sub>η<sub>1</sub> − ξ<sub>2</sub>η<sub>2</sub>.
- **Concept** `c74-basis`: conjugate to *e*<sub>1</sub> and *e*<sub>2</sub>, so to all of their plane. Other version: to every vector, for a nonsingular form: *y* = 0.
- **Concept** `c74-singular`: for a singular form **K**″ can be larger than *n* − dim **K**′: ξ<sub>1</sub>η<sub>1</sub> on *K*<sub>3</sub> and the line of *e*<sub>2</sub>.
- **Proof** `p74-space` (`proofOrder`, 4 lines): **K**″ is a subspace.
- **Proof** `p74-dimension`, **Problem 13** (`proofOrder`, 5 lines): dim **K**″ = *n* − *r*. The *r* equations have the matrix *X*ᵀ*A*, of rank *r* because *A* is nonsingular.
- **Proof** `p74-chord` (`proofLine`, 5 lines, 7.44): put *x* + *te* and *x* − *te* in the equation, subtract, divide by 2*t*. The wrong line loses the 2 in front of **A**(*x*, *e*).
- **Boss** `b74-reduce`, **Problem 5** with new numbers: write a form with three canonical coefficients given as λ<sub>1</sub>σ<sub>1</sub>τ<sub>1</sub> + λ<sub>2</sub>σ<sub>2</sub>τ<sub>2</sub> + λ<sub>3</sub>σ<sub>3</sub>τ<sub>3</sub>: the numbers in σ<sub>1</sub> = ξ<sub>1</sub> + *p*ξ<sub>2</sub> + *q*ξ<sub>3</sub>, σ<sub>2</sub> = ξ<sub>2</sub> + *r*ξ<sub>3</sub>. The book's has *p* = 1, *q* = 0, *r* = 2.
- **Boss** `b74-centre`: the point where all the midpoint lines meet, the centre of the curve. For 2ξ<sub>1</sub>² + 2ξ<sub>1</sub>ξ<sub>2</sub> + 3ξ<sub>2</sub>² + 10ξ<sub>2</sub> = *c* it is (1, −2).
- **Boss** `b74-both`: a plane on which the form is singular. Find a nonzero vector in the plane that is conjugate to all of it. For ξ<sub>1</sub>η<sub>1</sub> + ξ<sub>2</sub>η<sub>2</sub> − ξ<sub>3</sub>η<sub>3</sub> and the plane of (1, 1, 1) and (1, −1, 1): (1, 0, 1).

### §7.5 Construction of a Canonical Basis by Jacobi's Method (pp. 192–196)

The book: if δ<sub>1</sub>, …, δ<sub>*n*−1</sub> aren't 0 (7.51), each *e*<sub>*k*+1</sub> = α<sub>1</sub>*f*<sub>1</sub> + ⋯ + α<sub>*k*</sub>*f<sub>k</sub>* + *f*<sub>*k*+1</sub> is made conjugate to *f*<sub>1</sub>, …, *f<sub>k</sub>* (7.52); the coefficients are λ<sub>*m*</sub> = δ<sub>*m*</sub>/δ<sub>*m*−1</sub> (7.53); a vector splits as *f* = *g* + *h* with *g* in **K**′ and *h* conjugate to it, when the form is nonsingular on **K**′ (7.54), so the space is **K**′ ⊕ **K**″ (7.55).

**Cards (8)**

1. **Corner minors.** δ<sub>1</sub>, δ<sub>2</sub>, …, the determinants in the top left corner. For ‖1 2 −1; 2 5 1; −1 1 3‖: 1, 1, −7. A board with the corners outlined.
2. **The coefficients at once.** λ<sub>1</sub> = δ<sub>1</sub>, λ<sub>2</sub> = δ<sub>2</sub>/δ<sub>1</sub>, λ<sub>3</sub> = δ<sub>3</sub>/δ<sub>2</sub>: here 1, 1, −7.
3. **Why.** The change of basis has ones on its diagonal and zeros on one side, so its determinant is 1 and δ<sub>*m*</sub> = λ<sub>1</sub>⋯λ<sub>*m*</sub>.
4. **The second vector.** *e*<sub>2</sub> = α*f*<sub>1</sub> + *f*<sub>2</sub> with **A**(*e*<sub>2</sub>, *f*<sub>1</sub>) = 0: 2 + α = 0, so *e*<sub>2</sub> = −2*f*<sub>1</sub> + *f*<sub>2</sub>.
5. **The third.** Two equations, with the corner of order 2: *e*<sub>3</sub> = 7*f*<sub>1</sub> − 3*f*<sub>2</sub> + *f*<sub>3</sub>.
6. **When a corner is 0,** number the basis vectors in another order.
7. **Splitting a vector.** *f* = *g* + *h*, *g* in **K**′, *h* conjugate to **K**′. For a line of *u*: *g* = (**A**(*f*, *u*)/**A**(*u*, *u*))*u*.
8. **Splitting the space.** If the form is nonsingular on **K**′, the whole space is **K**′ ⊕ **K**″.

**Terms:** descending principal minors, shown as corner minors (1), Jacobi's method (4).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `jacobi-coeffs`: Coefficients from corners | δ<sub>1</sub>, δ<sub>2</sub>, δ<sub>3</sub> | λ<sub>1</sub>, λ<sub>2</sub>, λ<sub>3</sub> | the *k* that gives a wanted λ<sub>3</sub> |
| `jacobi-vector`: The next vector | α in *e*<sub>2</sub> | α<sub>1</sub>, α<sub>2</sub> in *e*<sub>3</sub> | *e*<sub>3</sub> as a polynomial, from the matrix of a form in the basis 1, *x*, *x*² |
| `split-vector`: Split a vector | the *c* in *g* = *cu*, for a line | *h*, for a line in *K*<sub>3</sub> | *g* = *au* + *bv*, for a plane in *K*<sub>3</sub> |
| `jacobi-back`: From coefficients to the matrix | δ<sub>1</sub>, δ<sub>2</sub>, δ<sub>3</sub> from the λ's | the missing *a*<sub>22</sub> and *a*<sub>33</sub> | the determinant in the *f* basis, and λ<sub>3</sub> after swapping *f*<sub>1</sub> and *f*<sub>2</sub> |

- **Concept** `c75-zero`: what goes wrong for ‖0 1; 1 0‖, and what to do (no order helps; use §7.3's substitution).
- **Concept** `c75-product`: λ<sub>1</sub>λ<sub>2</sub>⋯λ<sub>*n*</sub> = det *A* here, because det *P* = 1; not in every canonical basis.
- **Concept** `c75-order`: another order changes the λ's, not how many are nonzero.
- **Concept** `c75-split`: why the form must be nonsingular on **K**′: ξ<sub>1</sub>η<sub>1</sub> − ξ<sub>2</sub>η<sub>2</sub> and the line of (1, 1), which is its own **K**″.
- **Proof** `p75-coeffs` (`proofOrder`, 5 lines): λ<sub>*m*</sub> = δ<sub>*m*</sub>/δ<sub>*m*−1</sub>.
- **Proof** `p75-conjugate` (`proofOrder`, 4 lines): conjugate to *f*<sub>1</sub>, …, *f<sub>k</sub>* means conjugate to *e*<sub>1</sub>, …, *e<sub>k</sub>*.
- **Proof** `p75-split` (`proofLine`, 5 lines): the split *f* = *g* + *h* is the only one. *g* − *g*′ = *h*′ − *h* is in **K**′ and conjugate to it, so it is 0. The wrong line skips "nonsingular on **K**′".
- **Boss** `b75-order`, **Problem 6** with new numbers: δ<sub>2</sub> = 0 in the given order. With the new order given, the three λ's. The book's form, taken in the order 2, 3, 1, gives 1, −3, 3.
- **Boss** `b75-polynomial`: on polynomials of degree ≤ 2, **A**(*p*, *q*) is the sum of *p*(*x*)*q*(*x*) over five neighbouring whole numbers, *c* − 2 to *c* + 2. From 1, *x*, *x*², find the third vector *x*² + *px* + *q* and λ<sub>3</sub>. For *c* = 1: *x*² − 2*x* − 1 and 14. Chapter 8's Legendre polynomials come from the same idea.
- **Boss** `b75-last`: λ<sub>4</sub> of a 4 × 4: two determinants, then divide. ‖1 1 0 0; 1 3 2 0; 0 2 3 1; 0 0 1 4‖ gives 6/2 = 3.

### §7.6 Adjoint Linear Operators (pp. 196–199)

The book: fix a nonsingular symmetric form (*x*, *y*). Every operator gives the forms (**A***x*, *y*) and (*x*, **B***y*) (7.61), and every bilinear form comes from exactly one **A** and one **B** (7.62). So there is one **A**′ with (**A***x*, *y*) = (*x*, **A**′*y*) (7.63). Its rules (7.64). If **A** keeps **K**′, then **A**′ keeps **K**″ (7.65).

**Cards (8)**

1. **One form for the whole section.** (*x*, *y*) is symmetric and nonsingular, with the matrix *G*. In a canonical basis *G* has ε<sub>1</sub>, …, ε<sub>*n*</sub> on its diagonal.
2. **An operator makes a form.** (**A***x*, *y*) is linear in each place. Its matrix is *A*ᵀ*G*.
3. **Every form comes from one operator.** Given a matrix *B*, solve *A*ᵀ*G* = *B*.
4. **The adjoint.** (**A***x*, *y*) = (*x*, **A**′*y*): the operator moves to the other side.
5. **Its matrix.** *G*<sup>−1</sup>*A*ᵀ*G*. When every ε is 1, simply *A*ᵀ.
6. **By hand.** Transpose, multiply column *m* by ε<sub>*m*</sub>, divide row *j* by ε<sub>*j*</sub>. With ε = (1, −2), ‖1 2; 3 4‖ has the adjoint ‖1 −6; −1 4‖.
7. **Rules.** (**A**′)′ = **A**, (**A** + **B**)′ = **A**′ + **B**′, (λ**A**)′ = λ**A**′, (**AB**)′ = **B**′**A**′.
8. **Subspaces.** If **A** keeps **K**′, **A**′ keeps **K**″.

**Terms:** *G* (1), adjoint (4).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `operator-form`: Operators and forms | the matrix of (**A***x*, *y*), 2 × 2 | the matrix of (*x*, **B***y*), and how it differs | the operator, from the form's matrix |
| `adjoint-matrix`: Find the adjoint | ε<sub>1</sub> = 1, ε<sub>2</sub> = −1 | one row of a 3 × 3 | a basis that isn't canonical: *G*<sup>−1</sup>*A*ᵀ*G*, det *G* = ±1 |
| `adjoint-move`: Move it across | (*x*, **A**′*y*) from *A*, *x*, *y*, without finding **A**′ | **A**′*y* | the *k* that makes **A**′ = **A** |
| `adjoint-rules`: Adjoints of sums and products | an entry of (*a***A** + *b***B**)′ | (**AB**)′ from the matrices of **A**′ and **B**′ | **B**′, from **A**′ and (**AB**)′, det ±1 |

- **Concept** `c76-order`: (**AB**)′ = **B**′**A**′. Other version: (**A**²)′ = (**A**′)².
- **Concept** `c76-turn`, **Problem 14**: the turn ‖*a* *b*; −*b* *a*‖. For ξ<sub>1</sub>η<sub>1</sub> + ξ<sub>2</sub>η<sub>2</sub> the adjoint turns back; for ξ<sub>1</sub>η<sub>1</sub> − ξ<sub>2</sub>η<sub>2</sub> it is the same operator. The adjoint depends on the form.
- **Concept** `c76-roots`: **A** and **A**′ have the same characteristic polynomial, trace and determinant.
- **Concept** `c76-kept`: **A** keeps a line; what does **A**′ keep in *K*<sub>3</sub>? A plane.
- **Proof** `p76-product` (`proofOrder`, 4 lines): (**AB**)′ = **B**′**A**′.
- **Proof** `p76-unique` (`proofLine`, 5 lines): if (**A***x*, *y*) = 0 for all *x*, *y*, then **A** = 0. The wrong line takes one *y* to be enough.
- **Proof** `p76-kept` (`proofOrder`, 4 lines): card 8.
- **Boss** `b76-itself`: ε<sub>1</sub> is given; find ε<sub>2</sub> and ε<sub>3</sub> so that **A**′ = **A**. For ‖1 2 3; 4 1 6; −3 −3 2‖ and ε<sub>1</sub> = 2: 1 and −2.
- **Boss** `b76-fredholm`, **Problem 15**: **A***x* = *b* can be solved exactly when *b* is conjugate to every solution of **A**′*y* = 0. Find such a *y* ≠ 0, and the *k* in *b*. For ‖1 2 3; 2 5 7; 3 7 10‖, every ε = 1 and *b* = (1, 4, *k*): *y* = (−1, −1, 1) and *k* = 5. Any multiple of *y* is accepted.
- **Boss** `b76-third`: **A** on *K*<sub>3</sub> with three different roots, and eigenvectors for two of them. Find an eigenvector of **A**′ for the third. It is conjugate to both given ones, so no root is needed: (λ − μ)(*x*, *y*) = 0.

---

## Unit 3: What a form keeps

Where the build differs from the plan below:

- `match-forms` level 1 asks for the form at two combinations of ω*e*<sub>1</sub> and ω*e*<sub>2</sub>, so the player goes back to *K* first.
- §7.8 has a ninth card: the determinant of an antisymmetric 4 × 4 matrix is the square of *a*<sub>12</sub>*a*<sub>34</sub> − *a*<sub>13</sub>*a*<sub>24</sub> + *a*<sub>14</sub>*a*<sub>23</sub>. `antisym-matrix` level 2 asks for the rank and that determinant.
- `antisym-det` level 3 uses two vectors in *K*<sub>2</sub>, to leave the 3 × 3 case to `b78-volume`.
- `never-negative` level 2 asks for all three principal minors of order 2. The planned "one negative minor" hardly ever happens when every corner is ≥ 0.
- `p78-det` proves 7.82 for *n* = 2, and its explanation says what changes for larger *n*.
- `p79-inertia` compares the dimensions of two subspaces instead of counting equations.

### §7.7 Isomorphism of Spaces Equipped with a Bilinear Form (pp. 199–202)

The book: two spaces with forms are **A**-isomorphic when a one-to-one linear map keeps the form's values (7.71); that happens exactly when they have the same dimension and canonical bases with the same coefficients (7.72). Operators with (**Q***x*, **Q***y*) = (*x*, *y*) are invariant: **Q**′**Q** = **E** (7.73). Inverses and products are invariant too (7.74); they take canonical bases to canonical bases with the same ε (7.75); the test on rows and columns (7.76).

**Cards (8)**

1. **The same space, with its form.** A one-to-one linear map ω from *K* to *L* with **A**(ω*x*, ω*y*) = **A**(*x*, *y*).
2. **When there is one.** The same dimension, and canonical bases with the same coefficients. Send *e<sub>i</sub>* to *f<sub>i</sub>*.
3. **Scaling can make them match.** 4η² is τ² with τ = 2η, so coefficients 1, 4 and 1, 1 can match.
4. **Invariant operators.** (**Q***x*, **Q***y*) = (*x*, *y*): **Q** moves vectors and keeps the form.
5. **The inverse is free.** **Q**′**Q** = **E**, so **Q**<sup>−1</sup> = **Q**′.
6. **The test.** *Q*ᵀ*GQ* = *G*. For ξ<sub>1</sub>η<sub>1</sub> − 2ξ<sub>2</sub>η<sub>2</sub> and ‖3 4; 2 3‖: 9 − 8 = 1, 16 − 18 = −2, 12 − 12 = 0.
7. **Products and inverses** of invariant operators are invariant.
8. **Bases.** **Q** takes a canonical basis to a canonical basis with the same coefficients.

**Terms:** **A**-isomorphic (1), invariant operator (4), a different idea from the invariant subspace of §4.8, which the card says.

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `keeps-form`: Does it keep the form? | the missing entry of *Q*, 2 × 2 | the second column from the first (both signs are accepted) | the third column of a 3 × 3 for ε = (1, 1, −1) (both signs) |
| `invariant-inverse`: The free inverse | *Q*<sup>−1</sup> = *G*<sup>−1</sup>*Q*ᵀ*G*, 2 × 2 | one row of *Q*<sup>−1</sup>, 3 × 3 | *x* from **Q***x* = *b*, 3 × 3 |
| `match-forms`: Match two spaces | the value **A**(ω*x*, ω*y*), with ω given on a basis and no values in *L* | the scales that turn coefficients *a*, *b* into *c*, *d* | an *f*<sub>1</sub> with **A**(*f*<sub>1</sub>, *f*<sub>1</sub>) = ε<sub>1</sub>, conjugate to a given *f*<sub>2</sub> |
| `invariant-product`: One after another | the first column of *QT* | (**Q**²*x*, **Q***y*) from *Q*, *x*, *y*: move one **Q** away first | the first column of *Q*<sup>3</sup> |

- **Concept** `c77-det`: det *Q* = ±1, from (det *Q*)²det *G* = det *G*.
- **Concept** `c77-sum`: the sum of two invariant operators isn't invariant: **E** + **E** multiplies the form by 4.
- **Concept** `c77-coeffs`: over the complex numbers every two nonsingular symmetric forms on *K<sub>n</sub>* match; over the real numbers ξ<sub>1</sub>² + ξ<sub>2</sub>² and ξ<sub>1</sub>² − ξ<sub>2</sub>² don't, because only one is 0 at a nonzero vector.
- **Concept** `c77-scale`: 2**E** isn't invariant, −**E** is.
- **Proof** `p77-inverse` (`proofOrder`, 4 lines): invariant exactly when **Q**′**Q** = **E**.
- **Proof** `p77-product` (`proofOrder`, 4 lines): products and inverses.
- **Proof** `p77-basis` (`proofLine`, 5 lines): an operator taking *e<sub>i</sub>* to *f<sub>i</sub>*, both canonical with the same coefficients, is invariant. The wrong line needs only that both bases are canonical.
- **Boss** `b77-squares`: *Q* = ‖3 4; 2 3‖ keeps ξ<sub>1</sub>² − 2ξ<sub>2</sub>², and (1, 0) gives 1. Use it to find whole numbers above 10 with ξ<sub>1</sub>² − 2ξ<sub>2</sub>² = 1: (17, 12). Any such pair is accepted; other versions use 3, with ‖2 3; 1 2‖.
- **Boss** `b77-triangle`: *Q* = ‖1 2 2; 2 1 2; 2 2 3‖ keeps ξ<sub>1</sub>² + ξ<sub>2</sub>² − ξ<sub>3</sub>², so it takes a right triangle with whole sides to another. Which triangle goes to (21, 20, 29)? (3, 4, 5), by the free inverse.
- **Boss** `b77-match`: a 2 × 2 form and ξ<sub>1</sub>η<sub>1</sub> − ξ<sub>2</sub>η<sub>2</sub>. Find the images of *e*<sub>1</sub> and *e*<sub>2</sub>. For ‖1 2; 2 3‖: (1, 0) and (−2, 1). Any pair with the right three values is accepted.

### \*§7.8 Multilinear Forms (pp. 202–204)

The book: forms linear in each of *k* arguments, symmetric or antisymmetric; the determinant and the triple product are antisymmetric (7.81). Every antisymmetric form of *n* vectors in *K<sub>n</sub>* is the determinant times a number, its value at the basis (7.82).

**Cards (8)**

1. **More places.** Linear in each of *k* vectors. ξ<sub>1</sub>η<sub>2</sub>ζ<sub>3</sub> is trilinear.
2. **Antisymmetric.** Swap two vectors and the sign changes. The determinant, as a function of its rows, does this.
3. **Equal vectors give 0.** The swap changes nothing and changes the sign. So dependent vectors give 0 too.
4. **Any order of the basis.** **A**(*e*<sub>3</sub>, *e*<sub>1</sub>, *e*<sub>2</sub>) = (−1)<sup>*N*</sup>**A**(*e*<sub>1</sub>, *e*<sub>2</sub>, *e*<sub>3</sub>), where *N* is the number of inversions (§1.3's word): here 2.
5. **Only the determinant.** With *n* vectors in *K<sub>n</sub>*, **A**(*x*<sub>1</sub>, …, *x<sub>n</sub>*) = λ·det, where λ = **A**(*e*<sub>1</sub>, …, *e<sub>n</sub>*).
6. **The triple product.** The signed volume of the box on three vectors is such a form, so in any basis it is the determinant of the components times the volume of the basis box.
7. **Antisymmetric bilinear forms.** *A*ᵀ = −*A*, with 0 on the diagonal. In a good basis, pairs: σ<sub>1</sub>τ<sub>2</sub> − σ<sub>2</sub>τ<sub>1</sub> + σ<sub>3</sub>τ<sub>4</sub> − σ<sub>4</sub>τ<sub>3</sub> + ⋯, so the rank is even.
8. **One vector short.** With *n* − 1 vectors, the form is a determinant with one fixed last row.

**Terms:** multilinear, trilinear (1), antisymmetric form (2), triple product (6).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `multilinear-value`: Forms of three vectors | a product of three linear forms | **A**(2*x*, −*y*, 3*z*) and **A**(*x* + *y*, *y*, *z*), antisymmetric, from **A**(*x*, *y*, *z*) | **A**(*ax* + *by*, *cx* + *dy*, *z*): the value times *ad* − *bc* |
| `antisym-sign`: Swaps and signs | a form at three basis vectors in another order | at four | at (*e*<sub>2</sub>, *e*<sub>1</sub> + *ce*<sub>2</sub>, *e*<sub>3</sub>, …), order 4 |
| `antisym-det`: Only the determinant | λ·det, 2 vectors | λ·det, 3 vectors | λ, from one value, and then another value |
| `antisym-matrix`: Antisymmetric matrices | the missing entries | the rank of a 3 × 3 or 4 × 4 | the *k* that makes a 4 × 4 singular: *a*<sub>12</sub>*a*<sub>34</sub> − *a*<sub>13</sub>*a*<sub>24</sub> + *a*<sub>14</sub>*a*<sub>23</sub> = 0 |

- **Concept** `c78-dependent`: dependent vectors give 0.
- **Concept** `c78-odd`: an antisymmetric matrix of odd order has determinant 0: det *A* = (−1)<sup>*n*</sup>det *A*.
- **Concept** `c78-dimension`: the antisymmetric forms of *n* vectors in *K<sub>n</sub>* have dimension 1. Other version: of 2 vectors in *K*<sub>3</sub>: 3.
- **Concept** `c78-both`: a form both symmetric and antisymmetric is 0.
- **Proof** `p78-det` (`proofOrder`, 5 lines, 7.82, for *n* = 2 and 3).
- **Proof** `p78-extra`, **Problem 9** (`proofOrder`, 4 lines): an antisymmetric form of *n* + 1 vectors in *K<sub>n</sub>* is 0: among *n* + 1 basis vectors, two are equal.
- **Proof** `p78-swap` (`proofLine`, 5 lines): if **A**(*x*, *x*) = 0 for every *x*, then **A** is antisymmetric. The wrong line drops one mixed term of **A**(*x* + *y*, *x* + *y*).
- **Boss** `b78-last-row`, **Problem 10** for *n* = 3: an antisymmetric form of two vectors in *K*<sub>3</sub> as a determinant. Find its last row: (**A**(*e*<sub>2</sub>, *e*<sub>3</sub>), −**A**(*e*<sub>1</sub>, *e*<sub>3</sub>), **A**(*e*<sub>1</sub>, *e*<sub>2</sub>)).
- **Boss** `b78-pairs`, **Problem 11**: a 4 × 4 antisymmetric form with **A**(*e*<sub>1</sub>, *e*<sub>2</sub>) = 1. Find α and β so that *e*<sub>3</sub> + α*e*<sub>1</sub> + β*e*<sub>2</sub> is conjugate to *e*<sub>1</sub> and *e*<sub>2</sub>, and the value left for the second pair: α = *a*<sub>23</sub>, β = −*a*<sub>13</sub>, and *a*<sub>34</sub> − *a*<sub>13</sub>*a*<sub>24</sub> + *a*<sub>14</sub>*a*<sub>23</sub>.
- **Boss** `b78-volume`: the form's value on one triple of vectors is given. Find it on another: two determinants and a ratio.

### §7.9 Bilinear and Quadratic Forms in a Real Space (pp. 204–210)

The book: the law of inertia: the numbers of positive and of negative canonical coefficients don't depend on the basis (7.91). They are the indices *p* and *q* (7.92); the coefficients can be made ±1 and 0, so *p* and *q* are the only invariants (7.93). Positive definite forms (7.92, 7.94) stay nonsingular on every subspace; a form is positive definite exactly when every δ<sub>*m*</sub> > 0 (7.96); a test on a subspace given by equations (7.98).

**Cards (9)**

1. **Signs.** Over the real numbers λη² can become ±τ², but + never becomes −.
2. **The law of inertia.** *p* positive and *q* negative coefficients, in every canonical basis. *p* + *q* is the rank.
3. **Nothing else is fixed.** Any *p* positive and *q* negative numbers can be the coefficients, in some basis.
4. **Positive definite.** **A**(*x*, *x*) > 0 for every *x* ≠ 0; *p* = *n*. ξ<sub>1</sub>² + ξ<sub>2</sub>² isn't, in *R*<sub>3</sub>: it is 0 at (0, 0, 1).
5. **Signs from the corners.** λ<sub>*m*</sub> = δ<sub>*m*</sub>/δ<sub>*m*−1</sub>, so each change of sign in 1, δ<sub>1</sub>, δ<sub>2</sub>, … is one negative coefficient.
6. **The test.** Positive definite exactly when every corner minor is positive. Negative definite: the signs go −, +, −, ….
7. **Never negative.** For **A**(*x*, *x*) ≥ 0, *all* principal minors must be ≥ 0, not only the corners: ‖0 0; 0 −1‖.
8. **On a subspace.** A positive definite form stays so on every subspace. Others can become so: put the subspace's basis in and test *X*ᵀ*AX*.
9. **From the equation.** For the plane *b*·ξ = 0, border *A* with a row and a column *b* and a corner 0. With *b*<sub>1</sub> ≠ 0, the corner minors of orders 3, …, *n* + 1 must be negative.

**Terms:** law of inertia, positive and negative index (2), positive definite (4), negative definite (6), principal minor (7).

| Kind | Level 1 | Level 2 | Level 3 (deeper) |
|---|---|---|---|
| `inertia`: Count the signs | *p* and *q* from a canonical form with zeros | *p* and *q* from a 3 × 3, by its corners | *p* and *q* when δ<sub>1</sub> = 0 |
| `definite-test`: Positive or negative? | the least whole *k* for a positive definite 2 × 2 | how many whole *k* make a 3 × 3 positive definite | the greatest whole *k* for a negative definite 3 × 3 (**Problem 7**) |
| `never-negative`: At least zero | the least whole *k* with **A**(*x*, *x*) ≥ 0, 2 × 2 | the one negative principal minor of a 3 × 3 whose corners are all ≥ 0: its rows and its value | an *x* with **A**(*x*, *x*) < 0 for such a form (any is accepted) |
| `on-subspace`: On a line or a plane | the value that decides it on a line | *X*ᵀ*AX* for a plane with a given basis: its two corner minors | the least whole *k* that makes a form positive definite on the plane *b*·ξ = 0 |

- **Concept** `c79-coeffs`, **Problem 3**: which set of coefficients can't belong to a form with *p* = 2, *q* = 1.
- **Concept** `c79-diagonal`, **Problem 8**: all corners positive, so *a*<sub>*nn*</sub> > 0: it is **A**(*e<sub>n</sub>*, *e<sub>n</sub>*). Other versions: can *a*<sub>22</sub> be 0; is a positive diagonal enough (no: ‖1 2; 2 1‖).
- **Concept** `c79-corners`, **Problem 12**: corners ≥ 0 aren't enough.
- **Concept** `c79-entries`, **Problem 18**: multiply two forms that are never negative entry by entry, and the result is never negative. Which other rule fails? The matrix product needn't even be symmetric.
- **Proof** `p79-inertia` (`proofOrder`, 5 lines): the law of inertia. If *k* < *p*, the conditions (41) are fewer than *n*, so some *x* ≠ 0 meets them; then every component of *x* in the second basis is 0.
- **Proof** `p79-corners` (`proofOrder`, 5 lines): positive definite exactly when all corners are positive.
- **Proof** `p79-sum`, **Problem 16** (`proofLine`, 4 lines): a form of rank *r* that is never negative is a sum of *r* such forms of rank 1. The wrong line allows a negative coefficient.
- **Boss** `b79-range`: the least and greatest whole *k* for a positive definite 3 × 3. ‖1 1 *k*; 1 5 1; *k* 1 6‖: −1 and 2.
- **Boss** `b79-products`: *p* and *q* of a form in 4 variables with no squares at all. ξ<sub>1</sub>ξ<sub>2</sub> + ξ<sub>3</sub>ξ<sub>4</sub>, hidden by a substitution: 2 and 2. Some versions have rank 2 or 3.
- **Boss** `b79-border`, 7.98: 3ξ<sub>1</sub>² + 3ξ<sub>2</sub>² + *k*ξ<sub>3</sub>² on the plane ξ<sub>1</sub> + ξ<sub>2</sub> + ξ<sub>3</sub> = 0. The least whole *k* that makes it positive definite there: −1, though on all of *R*<sub>3</sub> it isn't. Then *p* and *q* on the whole space.

---

## Chapter review

`R7.C` covers §7.1–§7.9 and needs `R7.3`. It opens Chapter 8, once that has a Lesson.

**The Problems, all 18:**

| Problem | Where | Problem | Where |
|---|---|---|---|
| 1 | `c71-tensor` | 10 | `b78-last-row` |
| 2 | `b73-products` | 11 | `b78-pairs` |
| 3 | `c79-coeffs` | 12 | `c79-corners`, `never-negative` |
| 4 | `c73-minor`, `b73-minor` | 13 | `p74-dimension` |
| 5 | `b74-reduce` | 14 | `c76-turn` |
| 6 | `b75-order` | 15 | `b76-fredholm` |
| 7 | `definite-test` | 16 | `p79-sum` |
| 8 | `c79-diagonal` | 17 | `b71-product` |
| 9 | `p78-extra` | 18 | `c79-entries` |

## Building it

- **One Unit at a time,** as with Chapter 6: code, `VERSIONS`, tests against `test/oracle.js`, `make check`, a browser check of every kind at 375 px and on desktop, then a commit on the user's yes. Lessons not built yet are listed with `later: true`.
- **New pieces to write first:**
  - a printer for forms: ξ<sub>1</sub>² + 6ξ<sub>1</sub>ξ<sub>2</sub> and ξ<sub>1</sub>η<sub>1</sub> − 2ξ<sub>2</sub>η<sub>2</sub>, leaving out zeros and ones
  - a maker of symmetric matrices *U*ᵀ*DU*, with a limit on the size of the entries
  - corner minors, and boards that outline the corners
  - makers of invariant matrices for ε = (1, −2), (1, −3) and (1, 1, −1): products of the matrices above, their inverses and changes of sign
- **For the oracle,** independent of those makers: *p* and *q* from the signs of the characteristic polynomial's coefficients (all roots of a symmetric matrix are real, so Descartes' rule counts them exactly), and a search over small whole vectors as a second check that a form takes the sign it should.
- **`REVIEWS`** gains `R7.1`–`R7.3` and `R7.C`; `CHAPTERS` gains Chapter 7's pages, 179–213.
- **Nothing in the save format changes.**

## Decisions

- **§7.8 is built,** though the book stars it, like the earlier starred sections.
- **Images stay in columns.** The book switches to rows for §7.6–§7.7; switching there would contradict everything since §4.2. The cards give the rules for columns.
- **ᵀ for the transpose, ′ for the adjoint,** so the two can't be confused. The book uses ′ for both.
- **"Corner minors" beside the book's name.** The card gives "descending principal minors" once and the short name after it.
- **`c76-turn` is Problem 14 without angles:** *a* and *b* in place of cos α and sin α, which the game hasn't taught.

## Build order

1. Unit 1 (§7.1–§7.3) and `R7.1`: 66 stars.
2. Unit 2 (§7.4–§7.6) and `R7.2`: 66 stars.
3. Unit 3 (§7.7–§7.9), `R7.3` and `R7.C`: 66 stars.
