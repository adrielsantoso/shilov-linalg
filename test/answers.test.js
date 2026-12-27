// The answer each Puzzle marks as right, checked from the question the player sees.
// Every test reads the prompt, the board and the choices as shown, works the answer out another way, and compares it
// with the stored answer. Reading p.data instead would miss a Puzzle whose data is right but whose answer is not.
// Run with: node --test test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/core.js');
require('../js/content.js');
const S = globalThis.Shilov;
const O = require('./oracle.js');

const SEEDS = 200;
// Calls fn(puzzle, level, label) for many seeds; levels defaults to every level of the kind.
const each = (id, fn, levels = [...Array(S.byId[id].levels).keys()]) => {
  for (const l of levels) for (let s = 1; s <= SEEDS; s++) { const seed = s * 7919 + l; fn(S.make(id, l, seed), l, `${id} level ${l} seed ${seed}`); }
};

// ---------- reading what is on the screen ----------
const text = html => String(html).replace(/<sup>/g, '^').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/−/g, '-');
const signed = (sg, digits) => (sg === '-' ? -1 : 1) * (digits === '' ? 1 : Number(digits));
const pieces = s => s.replace(/\s/g, '').split(/(?=[+-])/);
// "2 − 3i" -> [2, −3], with unit 'i' or '√2'
function pairOf(s, unit) {
  const out = [0, 0];
  for (const x of pieces(s)) {
    const u = x.endsWith(unit), m = /^([+-]?)(\d*)$/.exec(u ? x.slice(0, -unit.length) : x);
    assert.ok(m && (u || m[2]), `can’t read ${s}`);
    out[+u] += signed(m[1], m[2]);
  }
  return out;
}
// "λ^4 − 2λ + 8" -> coefficients, the constant first
function polyOf(s) {
  const out = [];
  for (const x of pieces(s)) {
    const m = /^([+-]?)(\d*)(λ?)(?:\^(\d+))?$/.exec(x);
    assert.ok(m && (m[2] || m[3]), `can’t read ${s}`);
    const d = m[3] ? Number(m[4] || 1) : 0; out[d] = (out[d] || 0) + signed(m[1], m[2]);
  }
  return Array.from(out, v => v || 0);
}
// every matrix drawn in the html
const matrices = html => [...html.matchAll(/<span class="mini[^"]*" style="--n:(\d+)">((?:<span>[^<]*<\/span>)+)<\/span>/g)].map(([, n, body]) => {
  const v = [...body.matchAll(/<span>([^<]*)<\/span>/g)].map(x => Number(text(x[1])));
  assert.ok(v.every(Number.isInteger) && v.length % n === 0, 'a matrix of whole numbers');
  return [...Array(v.length / n)].map((_, i) => v.slice(i * n, (i + 1) * n));
});
// a system of equations -> { A, b }, with as many unknowns as it shows
function systemOf(html) {
  const rows = [...html.matchAll(/<div>(.*?)<\/div>/g)].map(x => text(x[1]).split('='));
  assert.ok(rows.length && rows.every(r => r.length === 2), 'a system');
  const lefts = rows.map(([l]) => l.trim() === '0' ? [] : pieces(l).map(x => {
    const m = /^([+-]?)(\d*)x(\d)$/.exec(x); assert.ok(m, `can’t read ${l}`); return [Number(m[3]) - 1, signed(m[1], m[2])];
  }));
  const n = 1 + Math.max(...lefts.flat().map(([j]) => j));
  return { A: lefts.map(ts => { const r = Array(n).fill(0); for (const [j, c] of ts) r[j] += c; return r; }), b: rows.map(r => Number(r[1])) };
}
const termOf = html => [...html.matchAll(/<i>a<\/i><sub>(\d)(\d)<\/sub>/g)].map(m => [m[1] - 1, m[2] - 1]);
// A formula in letters or x², worked out with the values given: "(ad − bc)(mq − np)"
function valueOf(s, values) {
  let e = text(s); for (const k in values) e = e.split(k).join(`(${values[k]})`);
  e = e.replace(/(\d|\))\s*(?=\()/g, '$1*');
  assert.match(e, /^[\d\s()+*-]+$/, `can’t work out ${s}`);
  return Function(`return ${e}`)() + 0;
}

// ---------- comparing ----------
const accepts = (p, want, label) => {
  assert.deepEqual(p.solution.map(v => v + 0), want.map(v => v + 0), label);
  assert.ok(p.check(want).ok, label + ' refuses the right answer');
};
// right(option html, index) says whether that choice is right; the Puzzle must accept exactly those.
function picks(p, right, label) {
  const want = p.input.options.map((o, i) => right(o, i) ? i : -1).filter(i => i >= 0);
  assert.ok(want.length, label + ' has no right choice');
  assert.deepEqual([].concat(p.solution).slice().sort((x, y) => x - y), want, label);
  assert.ok(p.check(p.input.multi ? want : want[0]).ok, label + ' refuses the right answer');
}
const minusE = (M, r) => M.map((row, i) => row.map((v, j) => v - (i === j ? r : 0)));
const trace = M => M.reduce((s, r, i) => s + r[i], 0);
const isZero = M => M.flat().every(v => v === 0);
const only = html => { const m = matrices(html); assert.equal(m.length, 1, 'one matrix'); return m[0]; };

// ---------- Chapter 1 ----------
test('§1.1: products and reciprocals agree with 2 × 2 matrices that multiply the same way', () => {
  // a + bi is ‖a −b; b a‖ and a + b√2 is ‖a 2b; b a‖: the first column holds the number.
  const as = { i: ([x, y]) => [[x, -y], [y, x]], '√2': ([x, y]) => [[x, 2 * y], [y, x]] };
  for (const [id, unit] of [['cx-mul', 'i'], ['q2-mul', '√2']]) each(id, (p, l, label) => {
    const fs = [...text(p.prompt.split('class="big"')[1]).matchAll(/\(([^)]*)\)/g)].map(m => as[unit](pairOf(m[1], unit)));
    assert.equal(fs.length, id === 'cx-mul' && l === 2 ? 3 : 2, label);
    const M = fs.reduce(O.matMul);
    accepts(p, [M[0][0], M[1][0]], label);
  });
  each('b11-recip', (p, l, label) => {
    const x = as['√2'](pairOf(text(/<span class="big-in">(.*?)<\/span>/.exec(p.prompt)[1]), '√2'));
    assert.deepEqual(O.matMul(x, as['√2'](p.solution)).map(r => r.map(v => v + 0)), [[1, 0], [0, 1]], label);
    assert.ok(p.check(p.solution).ok, label);
  });
});

test('§1.2: the Bosses’ systems have the solutions they say', () => {
  const p = S.make('b12-fixed', 0, 1), { A, b } = systemOf(p.prompt);
  assert.equal(O.classify(A, b), 'indeterminate');
  assert.match(text(p.prompt), /solution with x3 = 1/);
  assert.ok(O.solves(A, b, [...p.solution, 1]), 'the answer solves every equation');
  assert.equal(O.bigRank(A.map(r => r.slice(0, 2))), 2, 'and is the only one with x3 = 1');
  each('b12-which', (q, l, label) => picks(q, o => { const s = systemOf(o); return O.classify(s.A, s.b) === 'incompatible'; }, label));
});

test('§1.3: terms and their signs agree with the rows, the columns and the cycles', () => {
  each('is-term', (p, l, label) => {
    const cells = termOf(p.prompt), n = Number(/of order (\d)/.exec(p.prompt)[1]);
    assert.equal(cells.length, n, label);
    const rows = new Set(cells.map(c => c[0])).size === n, cols = new Set(cells.map(c => c[1])).size === n;
    assert.ok(rows || cols, label + ' has two reasons at once');
    const want = rows && cols ? /^Yes/ : rows ? /^No.*column$/ : /^No.*row$/;
    picks(p, o => want.test(text(o)), label);
  });
  each('term-sign', (p, l, label) => {
    const perm = []; for (const [r, c] of termOf(p.prompt)) perm[c] = r;
    assert.equal(perm.length, Number(/of order (\d)/.exec(p.prompt)[1]), label);
    picks(p, o => text(o) === (O.cycleSign(perm) > 0 ? '+' : '-'), label);
  });
  // Problem 3: only one formula gives the sign of n, n − 1, …, 1 for every n
  const said = { '(-1)^n(n-1)/2': n => n * (n - 1) / 2, '(-1)^n': n => n, '(-1)^n-1': n => n - 1, 'Always +': () => 0 };
  each('b13-p3', (p, l, label) => picks(p, o => {
    const f = said[text(o)]; assert.ok(f, `can’t read ${text(o)}`);
    return [2, 3, 4, 5, 6, 7, 8, 9].every(n => (f(n) % 2 ? -1 : 1) === O.cycleSign([...Array(n).keys()].reverse()));
  }, label));
});

// Each step is found by how it starts, and must come after the steps it uses. uses: [step, the steps it needs]
function proofOrder(id, uses) {
  each(id, (p, l, label) => {
    const shown = p.input.steps.map(text), at = uses.map(([start]) => {
      const i = shown.findIndex(s => s.startsWith(start)); assert.ok(i >= 0, `${label}: no step starts “${start}”`); return p.input.ids[i];
    });
    assert.equal(shown.length, uses.length, label);
    const sound = order => uses.every(([, needs], k) => needs.every(j => order.indexOf(at[j]) < order.indexOf(at[k])));
    assert.ok(sound(p.solution), `${label}: a step comes before one it uses`);
    for (const q of S.permutations(uses.length)) if (p.check(q).ok) assert.ok(sound(q), `${label} accepts an order that uses a step too early`);
  });
}

test('§1.3, §1.4 and §1.9: in the Bosses that are proofs, no step comes before one it uses', () => {
  proofOrder('b13-p4', [
    ['Each permutation is paired', []], ['Every permutation is in exactly one pair', [0]], ['Swapping two neighbours', []],
    ['In each pair, one permutation has N even', [0, 2]], ['Exactly n!/2 terms', [1, 3]]
  ]);
  proofOrder('b14-p6', [
    ['Adding 10', []], ['Column 5 now reads', [0]], ['Every entry of column 5', [1]], ['D = 17·D', [2]], ['D′ is a whole number', [3]]
  ]);
  // what is assumed is said first
  proofOrder('b19-p14', [
    ['The rows of D are linearly dependent', []], ['D′, the transpose of D', [0]], ['D′ = 0, so D = 0', [0, 1]],
    ['A column of D is a combination', [2]], ['The columns of D are linearly dependent', [3]]
  ]);
  // the numbers in Problem 6
  const M = only(S.make('b14-p6', 0, 1).prompt);
  for (const r of M) assert.equal(Number(r.join('')) % 17, 0);
  assert.equal(O.bareissDet(M), -952);
  assert.equal(-952 % 17 + 0, 0);
});

test('§1.4 and §1.5: the Bosses’ formulas equal their determinants at many values', () => {
  const t = S.tools(5), letters = [...'abcdmnpq'];
  const tries = [...Array(12)].map(() => Object.fromEntries(letters.map(c => [c, t.nz(-7, 7)])));
  each('b14-p5', (p, l, label) => {
    const cells = [...p.prompt.matchAll(/<span>(.*?)<\/span>/g)].map(m => m[1]);
    assert.equal(cells.length, 4, label);
    picks(p, o => tries.every(v => { const [x, y, z, w] = cells.map(c => valueOf(c, v)); return O.bareissDet([[x, y], [z, w]]) === valueOf(o, v); }), label);
  });
  each('b15-p8', (p, l, label) => picks(p, o => [0, 1, 2, 3, 4, 5].every(x => {
    const v = { 'x²': x * x };
    return O.bareissDet(p.board.cells.map(r => r.map(c => valueOf(c, v)))) === valueOf(o, v);
  }), label));
});

test('§1.9: only the matrix marked right has independent columns', () => {
  each('b19-p13', (p, l, label) => picks(p, o => O.bareissDet(only(o)) !== 0, label));
});

// ---------- Chapters 2 and 3 ----------
test('§2.1: the axiom marked as failing is the only one that fails', () => {
  const nums = [0, 1, 2, 3], pairs = nums.flatMap(x => nums.map(y => [x, y])), add = (x, y) => [x[0] + y[0], x[1] + y[1]];
  const rules = [
    ['(αx1, 0)', { xs: pairs, add, by: (k, x) => [k * x[0], 0] }],
    ['(αx1, x2)', { xs: pairs, add, by: (k, x) => [k * x[0], x[1]] }],
    ['(α²x1, α²x2)', { xs: pairs, add, by: (k, x) => [k * k * x[0], k * k * x[1]] }],
    ['α⊙x = x^α', { xs: [1, 2, 3, 5], add: (x, y) => x * y, by: (k, x) => x ** k }]
  ];
  const same = (x, y) => String(x) === String(y);
  const axioms = [
    ['Scaling by 1', r => r.xs.every(x => same(r.by(1, x), x))],
    ['Scaling twice', r => r.xs.every(x => nums.every(j => nums.every(k => same(r.by(j, r.by(k, x)), r.by(j * k, x)))))],
    ['Distributivity over numbers', r => r.xs.every(x => nums.every(j => nums.every(k => same(r.by(j + k, x), r.add(r.by(j, x), r.by(k, x))))))],
    ['Distributivity over vectors', r => r.xs.every(x => r.xs.every(y => nums.every(k => same(r.by(k, r.add(x, y)), r.add(r.by(k, x), r.by(k, y))))))]
  ];
  const seen = new Set();
  each('b21-strange', (p, l, label) => {
    const said = text(p.prompt), rule = rules.find(([s]) => said.includes(s)); assert.ok(rule, `can’t read ${said}`); seen.add(rule[0]);
    const failing = axioms.filter(([, holds]) => !holds(rule[1])).map(([name]) => name);
    assert.ok(failing.length <= 1, label);
    picks(p, o => text(o).startsWith(failing[0] || 'None'), label);
  });
  assert.equal(seen.size, rules.length, 'every rule was tried');
});

test('§3.2 to §3.4: the systems and solutions marked right agree with ranks', () => {
  each('nontrivial-or-not', (p, l, label) => picks(p, (o, i) => {
    const { A } = systemOf(o);
    assert.deepEqual(A, p.data.sets[i].A, label + ' hides an unknown');
    return O.bigRank(A) < A[0].length;
  }, label));
  each('homog-k', (p, l, label) => {
    const { A, b } = systemOf(p.prompt); assert.equal(A[0].length, 3, label);
    assert.match(text(p.prompt), /the one with x3 = 1/);
    assert.ok(O.solves(A, b, [...p.solution, 1]) && b.every(v => v === 0), label);
    assert.equal(O.bigRank(A.map(r => r.slice(0, 2))), 2, label + ' has one answer');
    assert.ok(p.check(p.solution).ok, label);
  }, [2]);
  each('two-ranks', (p, l, label) => picks(p, o => { const { A, b } = systemOf(o); return O.classify(A, b) !== 'incompatible'; }, label), [2]);
  // two lines p + ty are the same when their directions, and the step from one start to the other, are all parallel
  const line = s => { const m = /\(([^)]*)\) \+ t\(([^)]*)\)/.exec(text(s)); assert.ok(m, `can’t read ${text(s)}`); return m.slice(1).map(v => v.split(',').map(Number)); };
  each('same-solutions', (p, l, label) => {
    const [x0, y] = line(p.prompt);
    picks(p, o => { const [q, z] = line(o); return z.some(v => v) && O.bigRank([y, z, q.map((v, i) => v - x0[i])]) === 1; }, label);
  }, [2]);
});

// ---------- Chapters 4 to 6 ----------
test('§4.5 and §5.5: the matrices marked right commute, or are the same operator', () => {
  each('commute', (p, l, label) => {
    const A = only(p.prompt);
    picks(p, o => { const M = only(o); return JSON.stringify(O.matMul(A, M)) === JSON.stringify(O.matMul(M, A)); }, label);
  }, [2]);
  // 2 × 2 matrices are the same operator when trace and det agree and both or neither are a multiple of E
  const multiple = M => M[0][1] === 0 && M[1][0] === 0 && M[0][0] === M[1][1];
  each('invariants', (p, l, label) => {
    const A = only(p.prompt);
    picks(p, o => { const M = only(o); return trace(M) === trace(A) && O.bareissDet(M) === O.bareissDet(A) && multiple(M) === multiple(A); }, label);
  }, [2]);
});

test('§6.3 and §6.4: Jordan blocks and equivalent matrices agree with ranks', () => {
  const blocks = (a, two, one, b, m) => {
    const n = 2 * two + one + m;
    return [...Array(n)].map((_, i) => [...Array(n)].map((__, j) => i === j ? (i < 2 * two + one ? a : b) : +(j === i + 1 && i < 2 * two && i % 2 === 0)));
  };
  each('b63-annihilated', (p, l, label) => {
    const said = text(p.prompt), [a, b] = /does (-?\d+) have, and how many times is (-?\d+) on/.exec(said).slice(1).map(Number);
    const r = Number(/rank [^=]*= (\d)/.exec(said)[1]), tr = Number(/tr A = (-?\d+)/.exec(said)[1]), fits = [];
    for (let two = 0; two <= 2; two++) for (let one = 0; one <= 4 - 2 * two; one++) {
      const m = 4 - 2 * two - one, J = blocks(a, two, one, b, m), Ja = minusE(J, a);
      assert.ok(isZero(O.matMul(O.matMul(Ja, Ja), minusE(J, b))), label);
      if (O.bigRank(Ja) === r && trace(J) === tr) fits.push([two, one, m]);
    }
    assert.equal(fits.length, 1, label + ' has one answer');
    accepts(p, fits[0], label);
  });
  // whole roots r, each with the ranks of A − rE, (A − rE)² and (A − rE)³, which fix the Jordan form
  const form = M => {
    const out = []; let size = 0;
    for (let r = -15; r <= 15; r++) {
      const N = minusE(M, r); if (O.bareissDet(N) !== 0) continue;
      const N2 = O.matMul(N, N), ranks = [N, N2, O.matMul(N2, N)].map(O.bigRank); size += M.length - ranks[2]; out.push([r, ...ranks]);
    }
    assert.equal(size, M.length, 'every root is a whole number'); return JSON.stringify(out);
  };
  each('b64-equivalent', (p, l, label) => { const A = form(only(p.prompt)); picks(p, o => form(only(o)) === A, label); });
});

test('§6.6: the two quadratics multiply to the quartic shown', () => {
  each('real-pair', (p, l, label) => {
    const said = text(p.prompt), Q = polyOf(said.split(' has the root')[0]), F = polyOf(/It is \(([^)]*)\)/.exec(said)[1]);
    const got = [0, 0, 0, 0, 0]; F.forEach((x, i) => [p.solution[1], p.solution[0], 1].forEach((y, j) => { got[i + j] += x * y; }));
    assert.deepEqual(got.map(v => v + 0), Q.map(v => v + 0), label);
    assert.ok(p.check(p.solution).ok, label);
  }, [2]);
});

// ---------- Chapter 10 ----------
test('§10.5, Problem 9: the surface marked right agrees with the signs in its equation', () => {
  const seen = new Set();
  each('b105-nine', (p, l, label) => {
    const eq = text(/<div class="big">(.*)<\/div>/.exec(p.prompt)[1]), [left, right] = eq.split(' = ');
    const squares = s => [...s.replace(/\s/g, '').matchAll(/([+-]?)([xyz])²(?:\/(\d+))?/g)].map(m => ({ s: m[1] === '-' ? -1 : 1, v: m[2], d: Number(m[3] || 1) }));
    let want;
    if (squares(left).length === 3) {
      const q = squares(left).map(x => ({ ...x, s: x.s * Number(right) })), plus = q.filter(x => x.s > 0);
      const axis = (plus.length === 1 ? plus : q.filter(x => x.s < 0))[0].v;
      // the plane through 0 across the axis cuts one sheet, and passes between two
      const cut = q.some(x => x.v !== axis && x.s > 0);
      want = `a hyperboloid of ${cut ? 'one sheet' : 'two sheets'} along the ${axis}-axis`;
    } else if (/^\d?[xyz][xyz]$/.test(right)) want = 'a hyperbolic paraboloid';
    else {
      const q = squares(right), up = /([+-]) (\d+)$/.exec(right);
      assert.ok(q.length === 2 && q.every(x => x.s > 0), `can’t read ${eq}`);
      want = `${q[0].d === q[1].d ? 'a circular' : 'an elliptic'} paraboloid along the ${left}-axis${up ? `, its vertex moved to ${left} = ${up[1] === '-' ? '-' : ''}${up[2]}` : ''}`;
    }
    seen.add(want.replace(/ along.*/, ''));
    picks(p, o => text(o) === want, `${label}: ${eq}`);
  });
  assert.equal(seen.size, 5, 'all five surfaces came up');
});
