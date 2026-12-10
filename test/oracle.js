// Independent answers, computed differently from the game, to check the game's own answers.
'use strict';

// Inversions by counting the swaps bubble sort makes.
function bubbleSwaps(p) {
  const a = p.slice(); let swaps = 0;
  for (let i = 0; i < a.length; i++) for (let j = 0; j + 1 < a.length - i; j++) if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swaps++; }
  return swaps;
}
// Sign from cycles: a permutation of n with c cycles has sign (-1)^(n-c).
function cycleSign(p) {
  const seen = new Array(p.length).fill(false); let cycles = 0;
  for (let i = 0; i < p.length; i++) if (!seen[i]) { cycles++; for (let j = i; !seen[j]; j = p[j]) seen[j] = true; }
  return (p.length - cycles) % 2 ? -1 : 1;
}
// Determinant by fraction-free (Bareiss) elimination with BigInt.
function bareissDet(M) {
  const n = M.length; const A = M.map(r => r.map(v => BigInt(v))); let s = 1n, prev = 1n;
  for (let k = 0; k < n - 1; k++) {
    if (A[k][k] === 0n) {
      const r = A.findIndex((row, i) => i > k && row[k] !== 0n);
      if (r < 0) return 0;
      [A[k], A[r]] = [A[r], A[k]]; s = -s;
    }
    for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
    prev = A[k][k];
  }
  return Number(s * A[n - 1][n - 1]);
}
// Rank by Bareiss-style elimination with BigInt.
function bigRank(M) {
  const A = M.map(r => r.map(v => BigInt(v))); const rows = A.length, cols = A[0].length; let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    const p = A.findIndex((row, i) => i >= r && row[c] !== 0n);
    if (p < 0) continue;
    [A[r], A[p]] = [A[p], A[r]];
    for (let i = 0; i < rows; i++) if (i !== r && A[i][c] !== 0n) { const f = A[i][c], g = A[r][c]; A[i] = A[i].map((v, k) => v * g - f * A[r][k]); }
    r++;
  }
  return r;
}
function classify(A, b) {
  const rA = bigRank(A), rAb = bigRank(A.map((row, i) => [...row, b[i]]));
  if (rAb > rA) return 'incompatible';
  return rA === A[0].length ? 'determinate' : 'indeterminate';
}
// Rank as the largest order of a minor that isn't 0, trying every minor: no elimination at all.
function minorRank(M) {
  const rows = M.length, cols = M[0].length;
  const pick = (n, k, from = 0) => (k === 0 ? [[]] : [...Array(Math.max(0, n - from))].flatMap((_, d) => pick(n, k - 1, from + d + 1).map(s => [from + d, ...s])));
  for (let k = Math.min(rows, cols); k > 0; k--)
    for (const R of pick(rows, k)) for (const C of pick(cols, k)) if (bareissDet(R.map(i => C.map(j => M[i][j]))) !== 0) return k;
  return 0;
}
// Whether x solves A·x = b, in BigInt.
const solves = (A, b, x) => A.every((r, i) => r.reduce((s, v, j) => s + BigInt(v) * BigInt(x[j]), 0n) === BigInt(b[i]));
// The product of two matrices, worked in BigInt (a vector is a matrix of one column).
const matMul = (A, B) => A.map(r => B[0].map((_, j) => Number(r.reduce((s, v, k) => s + BigInt(v) * BigInt(B[k][j]), 0n))));
module.exports = { bubbleSwaps, cycleSign, bareissDet, bigRank, classify, minorRank, solves, matMul };
