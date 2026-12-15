/* Shilov game content: every Lesson (Chapter 1, and Chapter 2 from §2.1) and every kind of Puzzle in them.
   Each kind makes an instance from (level, seed), so the same seed always gives the same Puzzle. */
(function (root) {
  'use strict';
  const S = root.Shilov;
  const { tools, inversionPairs, inversions, sign, permutations, terms, det, classify, satisfies, gcd } = S;

  // ---------- writing maths as HTML ----------
  const neg = v => (v < 0 ? '−' + (-v) : String(v));
  const par = v => (v < 0 ? '(−' + (-v) + ')' : String(v));
  const a = (i, j) => `<i>a</i><sub>${i}${j}</sub>`;                 // 1-based
  const X = j => `<i>x</i><sub>${j + 1}</sub>`;                       // 0-based
  const II = '<i>i</i>', R2 = '√2';
  function lin(re, im, unit) {
    if (im === 0) return neg(re);
    const u = (Math.abs(im) === 1 ? '' : Math.abs(im)) + unit;
    if (re === 0) return (im < 0 ? '−' : '') + u;
    return neg(re) + (im < 0 ? ' − ' : ' + ') + u;
  }
  const term = cells => cells.map(([r, c]) => a(r + 1, c + 1)).join('');  // 0-based cells
  const seq = p => p.map(v => v + 1).join(', ');
  function eq(row, b) {
    let s = '';
    row.forEach((c, j) => {
      if (c === 0) return;
      const k = Math.abs(c) === 1 ? '' : Math.abs(c);
      s += s ? (c < 0 ? ' − ' : ' + ') + k + X(j) : (c < 0 ? '−' : '') + k + X(j);
    });
    return (s || '0') + ' = ' + neg(b);
  }
  const sys = (A, b) => `<div class="sys">${A.map((r, i) => `<div>${eq(r, b[i])}</div>`).join('')}</div>`;
  const dot = (r, x) => r.reduce((s, v, j) => s + v * x[j], 0);
  const symBoard = (n, extra = {}) => Object.assign({ n, sym: true, cells: [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => a(r + 1, c + 1))) }, extra);
  const numBoard = (M, extra = {}) => Object.assign({ n: M.length, cells: M.map(r => r.map(neg)) }, extra);
  // The field axioms in two columns, + and ×: rows are [words, [number, formula], [number, formula]?].
  // A narrow screen may break a formula only before its = sign.
  const axioms = rows => `<div class="ax"><b class="axc">Addition +</b><b class="axc">Multiplication ×</b>${rows.map(([words, ...fs]) => `<p class="axl">${words}</p>${fs.map(f => `<span class="axf${fs.length === 1 ? ' both' : ''}"><span>${f.split(' = ').map((x, i) => `<span class="nw">${i ? '= ' : ''}${x}</span>`).join(' ')}</span></span>`).join('')}`).join('')}</div>`;
  // Card layout: a highlighted key line, a display line, and short labelled rows (label, then what it says).
  const rule = t => `<div class="rule">${t}</div>`;
  const show = t => `<div class="pair"><span>${t}</span></div>`;
  // Rows of a name and what it means. A third item 'sub' indents the name, as one kind of the row above.
  const cases = rows => `<div class="cases">${rows.map(([k, v, sub]) => `<div class="ck${sub ? ' sub' : ''}">${k}</div><div class="cv">${v}</div>`).join('')}</div>`;
  /* Testing a set, side by side: for each rule, rows of the set and rows made from them, each with the value
     the rule looks at (headed col) and whether it lands inside. sets: [{ rule, col, rows: [[how, vector, value, inside]], verdict, ok }] */
  const setTest = sets => `<div class="sets">${sets.map(x => `<div class="stp ${x.ok ? 'ok' : 'bad'}"><b class="sth">Rule: ${x.rule}</b><span class="sthow"></span><span class="stcap">row</span><span class="stcap r">${x.col}</span>${x.rows.map(([how, v, val, inside]) => `<span class="sthow">${how}</span><span class="stv">${v}</span><span class="stval ${inside ? 'in' : 'out'}">${val} ${inside ? '✓' : '✗'}</span>`).join('')}<span class="stend">${x.verdict}</span></div>`).join('')}</div>`;
  const cellsOf = p => p.map((r, c) => [r, c]);                        // rows by column -> cells
  const negSegs = p => inversionPairs(p).map(([i, j]) => [[p[i], i], [p[j], j]]);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const parity = n => (n % 2 ? 'odd' : 'even');

  // ---------- instance builders ----------
  function keypad(o) {
    return Object.assign({
      // fraction: true adds a / key; the answers then arrive as typed and match any equal fraction.
      input: { type: 'keypad', fields: o.fields, fraction: !!o.fraction },
      check(ans) {
        if (o.test) return o.test(ans);
        const same = o.fraction ? S.sameAnswer : (v, w) => v === w;
        const ok = ans.length === o.answer.length && ans.every((v, i) => same(v, o.answer[i]));
        return { ok, why: ok ? '' : (o.diagnose && o.diagnose(ans)) || '' };
      },
      answerHTML: o.answerHTML || o.fields.map((f, i) => `${f} = ${neg(o.answer[i])}`).join(', '),
      solution: o.answer
    }, o);
  }
  function choice(o, seed) {
    let order = o.options.map((_, i) => i);
    if (!o.fixed) order = tools(seed ^ 0x5bd1e995).shuffle(order);
    const correct = Array.isArray(o.correct) ? o.correct : [o.correct];
    const shown = order.map(i => o.options[i]);
    const right = order.map((i, k) => correct.includes(i) ? k : -1).filter(k => k >= 0);
    return Object.assign({}, o, {
      input: { type: 'choice', options: shown, multi: !!o.multi },
      check(ans) {
        const pick = [].concat(ans).slice().sort((x, y) => x - y);
        const ok = pick.length === right.length && pick.every((v, i) => v === right[i]);
        return { ok, why: ok ? '' : (o.diagnose && o.diagnose(pick.map(k => order[k]))) || '' };
      },
      answerHTML: right.map(k => shown[k]).join('<br>'),
      solution: o.multi ? right : right[0]
    });
  }

  const KINDS = [];
  // levels: how many difficulty levels a kind has. Each level is one star of Mastery.
  const kind = d => (KINDS.push(d), d);

  // =====================================================================
  // §1.1 Number fields
  // =====================================================================
  kind({
    id: 'cx-mul', sec: '1.1', type: 'gen', name: 'Complex products', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      const f = () => level === 0 ? [t.int(1, 6), t.int(1, 6)] : level === 1 ? [t.nz(-5, 5), t.nz(-5, 5)] : [t.nz(-2, 2), t.nz(-2, 2)];
      const fs = level === 2 ? [f(), f(), f()] : [f(), f()];
      let [re, im] = fs[0]; const walk = [];
      for (let k = 1; k < fs.length; k++) {
        const [c, d] = fs[k], nre = re * c - im * d, nim = re * d + im * c;
        walk.push({ html: `(${lin(re, im, II)})(${lin(c, d, II)})<br>= (${par(re)}·${par(c)} − ${par(im)}·${par(d)}) + (${par(re)}·${par(d)} + ${par(im)}·${par(c)})${II}<br>= ${lin(nre, nim, II)}` });
        re = nre; im = nim;
      }
      walk.unshift({ html: `Multiply out and use ${II}² = −1: (<i>a</i> + <i>b</i>${II})(<i>c</i> + <i>d</i>${II}) = (<i>ac</i> − <i>bd</i>) + (<i>ad</i> + <i>bc</i>)${II}.` });
      const [[p, q], [r, s]] = fs;
      return keypad({
        prompt: `Multiply, and write the result as <i>a</i> + <i>b</i>${II}.<div class="big">${fs.map(([x, y]) => '(' + lin(x, y, II) + ')').join('')}</div>`,
        fields: ['a', 'b'], answer: [re, im], answerHTML: lin(re, im, II),
        hint: `Multiply out like (<i>x</i> + <i>y</i>)(<i>z</i> + <i>w</i>), then replace ${II}² by −1.`,
        diagnose: ans => fs.length === 2 && ans[0] === p * r + q * s ? `Your real part adds ${par(q)}·${par(s)}. Since ${II}² = −1, that product is subtracted.` : '',
        walk: () => walk
      });
    }
  });

  kind({
    id: 'q2-mul', sec: '1.1', type: 'gen', name: 'Products in a + b√2', levels: 2,
    make(level, seed) {
      const t = tools(seed), v = () => level === 0 ? t.int(1, 5) : t.nz(-4, 4);
      const [p, q, r, s] = [v(), v(), v(), v()];
      const re = p * r + 2 * q * s, im = p * s + q * r;
      return keypad({
        prompt: `Numbers <i>a</i> + <i>b</i>${R2} with rational <i>a</i>, <i>b</i> form a field. Multiply, and write the result in that form.<div class="big">(${lin(p, q, R2)})(${lin(r, s, R2)})</div>`,
        fields: ['a', 'b'], answer: [re, im], answerHTML: lin(re, im, R2),
        hint: `${R2}·${R2} = 2, so the product of the two ${R2} parts joins the plain number part, doubled.`,
        diagnose: ans => ans[0] === p * r + q * s ? `${R2}·${R2} = 2, so ${par(q)}·${par(s)} counts twice in the number part.` : '',
        walk: () => [
          { html: `(<i>a</i> + <i>b</i>${R2})(<i>c</i> + <i>d</i>${R2}) = (<i>ac</i> + 2<i>bd</i>) + (<i>ad</i> + <i>bc</i>)${R2}` },
          { html: `= (${par(p)}·${par(r)} + 2·${par(q)}·${par(s)}) + (${par(p)}·${par(s)} + ${par(q)}·${par(r)})${R2} = ${lin(re, im, R2)}` },
          { html: 'The product stayed in the set, which is part of why this set is a field.' }
        ]
      });
    }
  });

  // Which sets are number fields? Each set comes with the reason it passes or the one axiom it breaks.
  const I_ = x => `<i>${x}</i>`, CB2 = '∛2', CB4 = '∛4';
  const FIELD_SETS = [
    [ // level 0: whole sets
      { s: 'All rational numbers', f: 1, why: 'sums, differences, products and quotients of fractions are fractions' },
      { s: 'All real numbers', f: 1, why: 'this is the field R' },
      { s: 'All complex numbers', f: 1, why: 'this is the field C' },
      { s: 'All integers', f: 0, why: '2 has no reciprocal: 1/2 is not an integer (multiplicative inverse)' },
      { s: 'The natural numbers 1, 2, 3, …', f: 0, why: 'there is no 0, and 1 − 2 = −1 is missing' },
      { s: 'All positive rational numbers', f: 0, why: 'there is no 0, and 1 − 2 = −1 is missing' },
      { s: 'The even integers', f: 0, why: '1 is odd, so there is no 1 (multiplicative identity)' },
      { s: 'The multiples of 3', f: 0, why: '1 is not a multiple of 3, so there is no 1 (multiplicative identity)' },
      { s: 'The odd integers', f: 0, why: '1 + 1 = 2 is even, so a sum leaves the set, and there is no 0' },
      { s: 'All negative real numbers', f: 0, why: 'there is no 0 or 1, and (−1) · (−1) = 1 is positive' },
      { s: 'All irrational numbers', f: 0, why: `${R2} − ${R2} = 0 and ${R2} · ${R2} = 2 are rational, so they fall outside` }
    ],
    [ // level 1: a + b·(something)
      { s: `${I_('a')} + ${I_('b')}${R2}, with ${I_('a')}, ${I_('b')} rational`, f: 1, why: `products stay in, and 1/(${I_('a')} + ${I_('b')}${R2}) = (${I_('a')} − ${I_('b')}${R2})/(${I_('a')}² − 2${I_('b')}²)` },
      { s: `${I_('a')} + ${I_('b')}√3, with ${I_('a')}, ${I_('b')} rational`, f: 1, why: `products stay in, and 1/(${I_('a')} + ${I_('b')}√3) = (${I_('a')} − ${I_('b')}√3)/(${I_('a')}² − 3${I_('b')}²)` },
      { s: `${I_('a')} + ${I_('b')}${II}, with ${I_('a')}, ${I_('b')} rational`, f: 1, why: `products stay in, and 1/(${I_('a')} + ${I_('b')}${II}) = (${I_('a')} − ${I_('b')}${II})/(${I_('a')}² + ${I_('b')}²)` },
      { s: `${I_('a')} + ${I_('b')}${R2}, with ${I_('a')}, ${I_('b')} integers`, f: 0, why: `2 is in it, but 1/2 would need ${I_('a')} = 1/2 (multiplicative inverse)` },
      { s: `${I_('a')} + ${I_('b')}${II}, with ${I_('a')}, ${I_('b')} integers`, f: 0, why: `2 is in it, but 1/2 would need ${I_('a')} = 1/2 (multiplicative inverse)` },
      { s: `${I_('a')} + ${I_('b')}√3, with ${I_('a')}, ${I_('b')} integers`, f: 0, why: `2 is in it, but 1/2 would need ${I_('a')} = 1/2 (multiplicative inverse)` },
      { s: `${I_('a')} + ${I_('b')}${R2}, with ${I_('a')}, ${I_('b')} rational and ${I_('a')} ≥ 0`, f: 0, why: `1 is in it, but its negative −1 is not (additive inverse)` },
      { s: `${I_('b')}${R2}, with ${I_('b')} rational`, f: 0, why: `there is no 1, and ${R2} · ${R2} = 2 is not of this form` },
      { s: `${I_('a')} + ${I_('b')}${R2}, with ${I_('a')}, ${I_('b')} rational and ${I_('b')} ≥ 0`, f: 0, why: `${R2} is in it, but its negative −${R2} is not (additive inverse)` }
    ],
    [ // level 2: traps
      { s: `${I_('a')} + ${I_('b')}√5, with ${I_('a')}, ${I_('b')} rational`, f: 1, why: `products stay in, and 1/(${I_('a')} + ${I_('b')}√5) = (${I_('a')} − ${I_('b')}√5)/(${I_('a')}² − 5${I_('b')}²)` },
      { s: `${I_('a')} + ${I_('b')}${R2} + ${I_('c')}√3 + ${I_('d')}√6, all rational`, f: 1, why: `products of ${R2}, √3, √6 land back among them, such as ${R2} · √6 = 2√3, and reciprocals can be cleared one root at a time` },
      { s: `${I_('a')} + ${I_('b')}${CB2} + ${I_('c')}${CB4}, all rational`, f: 1, why: `${CB2} · ${CB2} = ${CB4} and ${CB2} · ${CB4} = 2 land back in the set, and reciprocals exist too, though they take more work` },
      { s: `${I_('a')} + ${I_('b')}${CB2}, with ${I_('a')}, ${I_('b')} rational`, f: 0, why: `${CB2} · ${CB2} = ${CB4}, which is not of this form` },
      { s: `${I_('a')} + ${I_('b')}${R2} + ${I_('c')}√3, all rational`, f: 0, why: `${R2} · √3 = √6, which is not of this form` },
      { s: `${I_('a')} + ${I_('b')}π, with ${I_('a')}, ${I_('b')} rational`, f: 0, why: 'π · π = π², which is not of this form' },
      { s: 'Fractions whose denominator is odd', f: 0, why: 'sums and products stay in, but 2 has no reciprocal: 1/2 has an even denominator' }
    ]
  ];
  kind({
    id: 'field-or-not', sec: '1.1', type: 'gen', name: 'Field or not', levels: 3,
    make(level, seed) {
      const t = tools(seed), pool = FIELD_SETS.slice(0, level + 1).flat(), top = FIELD_SETS[level];
      let sets;
      do {
        const fromTop = t.shuffle(top).slice(0, level ? 2 : 4);
        sets = t.shuffle(fromTop.concat(t.shuffle(pool.filter(x => !fromTop.includes(x))).slice(0, 4 - fromTop.length)));
      } while (!sets.some(x => x.f) || sets.every(x => x.f));
      return choice({
        prompt: 'With ordinary + and ×, which of these sets are number fields? Pick every one.', multi: true, fixed: true,
        options: sets.map(x => x.s), correct: sets.map((x, i) => x.f ? i : -1).filter(i => i >= 0),
        data: { sets },
        diagnose: p => { const bad = sets.find((x, i) => !x.f && p.includes(i)), miss = sets.find((x, i) => x.f && !p.includes(i)); return bad ? `${bad.s} is not a field: ${bad.why}.` : miss ? `${miss.s} is a field: ${miss.why}.` : ''; },
        hint: 'For each set, try to step outside it: add, subtract, multiply or divide two of its numbers. A field never lets you out. Check that 0 and 1 are in it too.',
        walk: () => sets.map(x => ({ html: `<b>${x.s}</b>: ${x.f ? 'a field' : 'not a field'}. ${x.why[0].toUpperCase() + x.why.slice(1)}.` }))
      }, seed);
    }
  });

  // Division by the conjugate (§1.11: β/α is β times the reciprocal of α).
  kind({
    id: 'conj-div', sec: '1.1', type: 'gen', name: 'Divide with the conjugate', levels: 3,
    make(level, seed) {
      const t = tools(seed), cx = level === 2, U = cx ? II : R2, k = cx ? -1 : 2; // U² = k
      let a, b, c, d, n;
      do {
        if (level === 0) [c, d] = t.pick([[1, 1], [3, 2], [1, -1], [3, -2], [-1, 1], [7, 5]]);
        else { c = t.nz(-4, 4); d = t.nz(-3, 3); }
        a = t.int(-4, 4); b = t.int(-4, 4); n = c * c - k * d * d;
      } while ((a === 0 && b === 0) || n === 0 || (level === 1 && Math.abs(n) === 1));
      const P = a * c + k * b * d, Q = a * d + b * c;       // top = (a + bU)(c + dU)
      const X = P * c - k * Q * d, Y = Q * c - P * d;       // top times the conjugate c − dU
      return keypad({
        prompt: `Divide, and write the result as <i>a</i> + <i>b</i>${U}.<div class="big">(${lin(P, Q, U)}) ÷ (${lin(c, d, U)})</div>`,
        fields: ['a', 'b'], answer: [a, b], answerHTML: lin(a, b, U),
        hint: `Multiply the top and the bottom by ${lin(c, -d, U)}. The bottom becomes ${par(c)}² ${cx ? '+ ' : '− 2·'}${par(d)}², a plain number.`,
        diagnose: ans => ans[0] === X && ans[1] === Y && n !== 1 ? `Close: that is the top after multiplying by the conjugate. Now divide by the bottom, ${neg(n)}.` : '',
        walk: () => [
          { html: `Multiply the top and the bottom by the conjugate ${lin(c, -d, U)}. The bottom becomes (${lin(c, d, U)})(${lin(c, -d, U)}) = ${par(c)}² ${cx ? '+ ' : '− 2·'}${par(d)}² = ${neg(n)}.` },
          { html: `The top becomes (${lin(P, Q, U)})(${lin(c, -d, U)}) = ${lin(X, Y, U)}.` },
          { html: `Divide both parts by ${neg(n)}: ${lin(a, b, U)}. Check: (${lin(a, b, U)})(${lin(c, d, U)}) = ${lin(P, Q, U)}.` }
        ]
      });
    }
  });

  /* Concept and Proof puzzles come in versions, so the same one rarely asks the very same thing twice.
     VERSIONS (filled in at the end of this file) adds to a kind by id:
     - a Concept: more, a list of further questions, each { prompt, options, correct, explain } or a function of the tools.
     - a Proof: claim (what it proves), steps (the whole proof, when the kind shows something else), fix (the right
       text of a wrong-line kind's wrong line), slip ([line, wrong text, why it is wrong]), about (what the proof does)
       and also (more wrong-line versions of a wrong-line kind, each { lines, wrong, explain }).
     Every proof line is [statement, reason] (see stepHTML). A Proof is then asked one of these ways: put the lines
     in order, find the wrong line, or choose the next line. */
  const VERSIONS = {};
  const CONCEPT_HINT = 'Try to break each choice with one small example. The one you cannot break is the answer.';
  const PROOF_HINT = {
    order: 'Find the step that needs nothing before it, then the one that builds on it.',
    line: 'Check each line against the one before it, and against what it quotes.',
    next: 'A line may only use what is already written. Which choice does that, and moves the proof on?'
  };
  /* A proof step is [statement, reason]: what is now true, and why. A statement that starts with = or ⇔
     carries on the line above, so a chain keeps one side fixed. */
  const stepHTML = s => Array.isArray(s) ? `<span class="pf${/^(=|⇔)/.test(s[0]) ? ' cont' : ''}"><span class="ps">${s[0]}</span><span class="pr">${s[1]}</span></span>` : s;
  const sofar = lines => `<ol class="sofar">${lines.map(l => `<li>${stepHTML(l)}</li>`).join('')}</ol>`;
  /* A "which line comes next" prompt, written as `Claim: …. So far:<ol class="sofar">…</ol>Which line …?`, laid out
     in three parts so it reads at a glance: the claim in a box, the lines so far, then the question. */
  const proofAsk = html => {
    const m = /^Claim: ([\s\S]*?)\. So far:(<ol class="sofar">[\s\S]*<\/ol>)([\s\S]*)$/.exec(html);
    return m ? `<p class="claim"><span class="lbl">Claim</span>${m[1]}.</p><p class="lbl">So far</p>${m[2]}<p class="ask">${m[3]}</p>` : html;
  };
  const asChoice = (d, seed) => choice(Object.assign({ walk: () => [{ html: d.explain }], hint: CONCEPT_HINT }, d), seed);
  const concept = d => kind(Object.assign({ type: 'concept', levels: 1, hint: CONCEPT_HINT, make(level, seed) {
    const all = [d].concat((VERSIONS[d.id] || {}).more || []);
    const v = all[tools(seed ^ 0x2545f491).int(0, all.length - 1)];
    return asChoice(typeof v === 'function' ? v(tools(seed ^ 0x68e31da4)) : v, seed);
  } }, d));

  function orderOf(steps, alts, seed, prompt, hint, explain) {
    steps = steps.map(stepHTML);
    const t = tools(seed); let shown;
    do shown = t.perm(steps.length); while (shown.every((v, i) => v === i));
    alts = alts || [steps.map((_, i) => i)];
    return {
      prompt, hint, explain,
      input: { type: 'order', steps: shown.map(i => steps[i]), ids: shown },
      check(ans) { const ok = alts.some(o => o.length === ans.length && o.every((v, i) => v === ans[i])); return { ok, why: '' }; },
      answerHTML: '<ol>' + steps.map(s => `<li>${s}</li>`).join('') + '</ol>',
      solution: alts[0],
      walk(ans) {
        const k = ans ? ans.findIndex((v, i) => v !== alts[0][i]) : -1;
        return [{ html: (k >= 0 ? `Your proof went off at step ${k + 1}. ` : '') + 'Here is the proof in order:' + '<ol>' + steps.map((s, i) => `<li${i === k ? ' class="off"' : ''}>${s}</li>`).join('') + '</ol>' }, { html: explain }];
      }
    };
  }
  function lineOf(lines, wrong, prompt, hint, explain) {
    lines = lines.map(stepHTML);
    return {
      prompt, hint, explain,
      input: { type: 'line', lines },
      check(ans) { return { ok: ans === wrong, why: '' }; },
      answerHTML: 'Line ' + (wrong + 1) + ': ' + lines[wrong], solution: wrong,
      walk: () => [{ html: '<ol>' + lines.map((s, i) => `<li${i === wrong ? ' class="off"' : ''}>${s}</li>`).join('') + '</ol>' }, { html: explain }]
    };
  }
  // The steps that may come at place k, given the first k: every listed order that agrees so far.
  const nextAt = (alts, k) => new Set(alts.filter(o => o.slice(0, k).every((v, i) => v === alts[0][i])).map(o => o[k]));
  // Places where "which step comes next" has one right answer and at least two later steps to offer beside it.
  const nextPlaces = (n, alts) => [...Array(n).keys()].filter(k => k > 0 && alts[0].slice(k + 1).filter(i => !nextAt(alts, k).has(i)).length >= 2);
  function nextOf(steps, alts, k, claim, about, seed) {
    steps = steps.map(stepHTML);
    const base = alts[0], ok = nextAt(alts, k);
    const later = tools(seed ^ 0x3c6ef372).shuffle(base.slice(k + 1).filter(i => !ok.has(i))).slice(0, 2);
    return choice({
      prompt: proofAsk(`Claim: ${claim}. So far:<ol class="sofar">${base.slice(0, k).map(i => `<li>${steps[i]}</li>`).join('')}</ol>Which line comes next?`),
      options: [steps[base[k]]].concat(later.map(i => steps[i])), correct: 0, hint: PROOF_HINT.next, explain: about,
      walk: () => [{ html: 'The proof in order:<ol>' + base.map((i, j) => `<li${j === k ? ' class="off"' : ''}>${steps[i]}</li>`).join('') + '</ol>' }, { html: about }]
    }, seed);
  }
  const upper = s => (/^[a-z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);
  /* One Proof kind, shown first as form ('order', 'line' or 'ask', a single next-step question).
     A seed picks the way it is asked, among those its data allows; a Boss keeps its one form. */
  function proofKind(d, form) {
    return kind(Object.assign({ type: d.boss ? 'boss' : 'proof', levels: 1, make(level, seed) {
      const v = d.boss ? {} : VERSIONS[d.id] || {};
      const steps = form === 'order' ? d.steps : form === 'line' ? (v.fix ? d.lines.map((s, i) => i === d.wrong ? v.fix : s) : null) : v.steps;
      const alts = (form === 'order' && d.alts) || v.alts || (steps && [steps.map((_, i) => i)]);
      const slip = form === 'line' ? [d.wrong, d.lines[d.wrong], d.explain] : v.slip;
      const about = form === 'order' ? d.explain : v.about || d.explain;
      const ways = [];
      if (steps) ways.push(s => orderOf(steps, alts, s, form === 'order' ? d.prompt : `Put the lines in order to prove that ${v.claim}.`, form === 'order' ? d.hint : v.hint || PROOF_HINT.order, about));
      if (form === 'line') ways.push(() => lineOf(d.lines, d.wrong, d.prompt, d.hint, d.explain));
      if (form === 'line') for (const o of v.also || []) ways.push(() => lineOf(o.lines, o.wrong, d.prompt, d.hint, o.explain));
      else if (slip && steps) ways.push(() => lineOf(steps.map((s, i) => i === slip[0] ? slip[1] : s), slip[0], `This proof that ${v.claim} has one wrong line. Tap it.`, PROOF_HINT.line, slip[2]));
      // Its walkthrough shows the proof finished, the lines so far with the right one after them, then why.
      const done = () => { const m = d.prompt.match(/<ol class="sofar">([\s\S]*?)<\/ol>/), ok = [].concat(d.correct)[0];
        return m ? [{ html: `The proof, finished:<ol>${m[1]}<li class="off">${stepHTML(d.options[ok])}</li></ol>` }, { html: d.explain }] : [{ html: d.explain }]; };
      if (form === 'ask') ways.push(s => asChoice(Object.assign({ hint: PROOF_HINT.next }, d, { prompt: proofAsk(d.prompt), options: d.options.map(stepHTML), walk: done }), s));
      const places = steps && v.claim ? nextPlaces(steps.length, alts) : [];
      if (places.length) ways.push(s => nextOf(steps, alts, tools(s ^ 0x7f4a7c15).pick(places), upper(v.claim), about, s));
      return tools(seed ^ 0x1b873593).pick(ways)(seed);
    } }, d));
  }
  const proofOrder = d => proofKind(d, 'order');
  const proofLine = d => proofKind(d, 'line');
  const proofNext = d => proofKind(d, 'ask');

  concept({
    id: 'c11-int', sec: '1.1', name: 'Integers',
    prompt: 'Do the integers …, −2, −1, 0, 1, 2, … form a number field?',
    options: ['Yes', 'No: there is no zero', 'No: 2 has no reciprocal among the integers', 'No: multiplication is not commutative'],
    correct: 2, explain: 'The multiplicative inverse axiom asks for a γ with 2γ = 1. That γ is 1/2, which is not an integer. Everything else holds.'
  });
  concept({
    id: 'c11-even', sec: '1.1', name: 'Even integers',
    prompt: 'Do the even integers …, −2, 0, 2, 4, … with ordinary + and × form a number field?',
    options: ['Yes', 'No: the sum of two even numbers can be odd', 'No: there is no 1 (multiplicative identity)', 'No: there is no 0 (additive identity)'],
    correct: 2, explain: 'Sums and products of even numbers stay even, and 0 is even. But 1 is odd, so the multiplicative identity axiom fails.'
  });
  concept({
    id: 'c11-sqrt2', sec: '1.1', name: 'a + b√2',
    prompt: `Do the numbers <i>a</i> + <i>b</i>${R2}, with <i>a</i> and <i>b</i> rational, form a number field?`,
    options: ['Yes', 'No: a product can leave the set', `No: 1 + ${R2} has no reciprocal in the set`, 'No: there is no 1'],
    correct: 0, explain: `Products stay in: (<i>a</i> + <i>b</i>${R2})(<i>c</i> + <i>d</i>${R2}) = (<i>ac</i> + 2<i>bd</i>) + (<i>ad</i> + <i>bc</i>)${R2}. Reciprocals stay in: 1/(<i>a</i> + <i>b</i>${R2}) = (<i>a</i> − <i>b</i>${R2})/(<i>a</i>² − 2<i>b</i>²), and <i>a</i>² ≠ 2<i>b</i>² because ${R2} is irrational. For example 1/(1 + ${R2}) = −1 + ${R2}.`
  });
  concept({
    id: 'c11-two', sec: '1.1', name: 'A two-element system',
    prompt: 'Take two numbers N and E with N + N = N, N + E = E, E + E = N, N times anything = N, and E · E = E. Is this a number field?',
    options: ['Yes: all nine axioms hold', 'No: E has no reciprocal', 'No: here 1 + 1 = 0, and the extra rule needs 1, 1 + 1, 1 + 1 + 1, … to be nonzero', 'No: addition is not associative'],
    correct: 2, explain: 'N plays 0 and E plays 1, and the nine axioms do hold. But E + E = N says 1 + 1 = 0. The extra rule on the axiom card rules such systems out: 1, 1 + 1, 1 + 1 + 1, … must never be 0.'
  });
  concept({
    id: 'c11-rationals', sec: '1.1', name: 'Rationals inside every field',
    prompt: 'Why does every number field contain a copy of the rational numbers?',
    options: ['It contains 1, so 1 + 1, 1 + 1 + 1, … (all nonzero), their negatives, 0, and every quotient p/q', 'Every number field is part of the real numbers', 'The axioms list the rationals by name', 'It does not: some number fields have no 1'],
    correct: 0, explain: 'The multiplicative identity axiom gives 1. Adding it to itself gives the natural numbers, nonzero by the extra rule. Negatives give the integers, and quotients give every p/q.'
  });
  concept({
    id: 'c11-roots', sec: '1.1', name: 'z² + 1 = 0',
    prompt: 'In which field does <i>z</i>² + 1 = 0 have a solution?',
    options: ['Both R and C', 'Only C', 'Only R', 'Neither'],
    correct: 1, explain: `A real square is never negative, so no real <i>z</i> works. In C, <i>z</i> = ${II} works, since ${II}² = −1. By the fundamental theorem of algebra, every such equation has a root in C.`
  });
  proofOrder({
    id: 'p11-zero', sec: '1.1', name: 'α·0 = 0',
    prompt: 'Put the lines in order to prove that α·0 = 0 for every α in a field <i>K</i>.',
    steps: [
      ['0 + 0 = 0', 'additive identity, with α = 0'],
      ['α·0 = α·(0 + 0)', 'multiply both sides of 0 + 0 = 0 by α'],
      ['= α·0 + α·0', 'distributivity'],
      ['α·0 + (−(α·0)) = (α·0 + α·0) + (−(α·0))', 'add −(α·0) to both sides of α·0 = α·0 + α·0 (additive inverse)'],
      ['0 = α·0 + (α·0 + (−(α·0)))', 'additive inverse on the left, associativity of addition on the right'],
      ['= α·0 + 0 = α·0', 'additive inverse, then additive identity']
    ],
    hint: 'Start from a fact about 0 alone, then bring α in.',
    explain: 'The trick is to write 0 as 0 + 0 and let distributivity split it. Nothing about “zero times anything” is an axiom; it has to be proved.'
  });
  proofLine({
    id: 'p11-nodiv', sec: '1.1', name: 'αβ = 0',
    prompt: 'This proof that “if αβ = 0, then α = 0 or β = 0” has one wrong line. Tap it.',
    lines: [
      ['αβ = 0 and α ≠ 0', 'assumed; we show β = 0'],
      ['α + γ = 1 for some γ', 'multiplicative inverse, since α ≠ 0'],
      ['β = 1·β', 'multiplicative identity'],
      ['= (γα)β', 'γα = αγ = 1, by commutativity of multiplication and the choice of γ'],
      ['= γ(αβ)', 'associativity of multiplication'],
      ['= γ·0 = 0', 'αβ = 0 was assumed, and γ·0 = 0 (proved before)']
    ],
    wrong: 1, hint: 'Check which axiom each line quotes, and whether it says what that axiom says.',
    explain: 'The multiplicative inverse axiom gives a reciprocal: a γ with αγ = 1. A sum α + γ is about the additive inverse, the negative, and that gives 0, not 1.'
  });
  proofNext({
    id: 'p11-unique', sec: '1.1', name: 'Only one zero',
    prompt: `Claim: a field has only one zero. So far:${sofar([['0 + α = α and 0′ + α = α for every α', 'assumed: 0 and 0′ are both additive identities'], ['0′ = 0 + 0′', 'additive identity for 0, with α = 0′']])}Which line finishes the proof?`,
    options: [['= 0′ + 0 = 0', 'commutativity of addition, then additive identity for 0′ with α = 0'], ['0 + 0′ = 0', 'zero times anything is zero'], ['0′ = 0', 'both are called zero']],
    correct: 0, explain: 'Each zero is used once on the other: 0′ = 0 + 0′ = 0′ + 0 = 0. The second choice mixes up + and ×, and the third proves nothing.'
  });
  kind({
    id: 'b11-recip', sec: '1.1', type: 'boss', name: 'A reciprocal in a + b√2', levels: 1,
    make(level, seed) {
      const [p, q] = tools(seed).pick([[3, 2], [1, 1], [7, 5], [17, 12]]);
      const nrm = p * p - 2 * q * q, re = p / nrm, im = -q / nrm;
      return keypad({
        prompt: `In the field of numbers <i>a</i> + <i>b</i>${R2}, find the reciprocal of <span class="big-in">${lin(p, q, R2)}</span>. Write it as <i>a</i> + <i>b</i>${R2}.`,
        fields: ['a', 'b'], answer: [re, im], answerHTML: lin(re, im, R2),
        hint: `Multiply top and bottom by ${lin(p, -q, R2)}.`,
        diagnose: ans => ans[0] === p && ans[1] === -q && nrm === -1 ? `Close: (${lin(p, q, R2)})(${lin(p, -q, R2)}) = ${neg(nrm)}, so divide by that too.` : '',
        walk: () => [
          { html: `1/(${lin(p, q, R2)}) = (${lin(p, -q, R2)}) / ((${lin(p, q, R2)})(${lin(p, -q, R2)}))` },
          { html: `The bottom is ${p}² − 2·${q}² = ${neg(nrm)}, a plain rational number.` },
          { html: `So the reciprocal is ${lin(re, im, R2)}. Check: (${lin(p, q, R2)})(${lin(re, im, R2)}) = 1.` }
        ]
      });
    }
  });

  // =====================================================================
  // §1.2 Systems of linear equations
  // =====================================================================
  const OUTCOMES = ['Incompatible: no solution', 'Determinate: exactly one solution', 'Indeterminate: more than one solution'];
  const OUT_KEYS = ['incompatible', 'determinate', 'indeterminate'];
  function failingEq(A, b, x) {
    const i = A.findIndex((r, k) => dot(r, x) !== b[k]);
    return i < 0 ? '' : `With your values, equation ${i + 1} gives ${neg(dot(A[i], x))}, not ${neg(b[i])}.`;
  }

  kind({
    id: 'sys-classify', sec: '1.2', type: 'gen', name: 'Classify a system', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      const want = t.pick(OUT_KEYS);
      let A, b, story;
      const twoByTwo = () => { let M; do M = [[t.nz(-5, 5), t.int(-5, 5)], [t.int(-5, 5), t.nz(-5, 5)]]; while (M[0][0] * M[1][1] - M[0][1] * M[1][0] === 0); return M; };
      if (want === 'determinate' && level < 2) {
        A = twoByTwo(); const x = [t.int(-4, 4), t.int(-4, 4)]; b = A.map(r => dot(r, x));
        story = `${a(1, 1)}${a(2, 2)} − ${a(2, 1)}${a(1, 2)} = ${neg(A[0][0] * A[1][1] - A[1][0] * A[0][1])} ≠ 0, so there is exactly one solution: ${X(0)} = ${neg(x[0])}, ${X(1)} = ${neg(x[1])}.`;
      } else if (level < 2 || (level === 2 && want !== 'determinate' && t.r() < 0.5)) {
        const base = [t.nz(-4, 4), t.nz(-4, 4)], m = level === 0 ? 1 : t.pick([1, 2, -1]), k = level === 0 ? t.pick([1, 2, 3]) : t.pick([2, 3, -2, -3]);
        const c = t.int(-6, 6), off = want === 'incompatible' ? t.nz(-3, 3) : 0;
        A = [base.map(v => v * m), base.map(v => v * k)]; b = [c * m, c * k + off];
        const g = gcd(k, m), rk = (m < 0 ? -k : k) / g, rm = Math.abs(m) / g;
        story = `The left side of equation 2 is ${rm === 1 ? neg(rk) : neg(rk) + '/' + rm} times the left side of equation 1.` +(off ? ` The right side would have to be ${neg(c * k)}, but it is ${neg(c * k + off)}: no numbers can do both.` : ' The right sides match the same way, so the equations say the same thing, and many pairs work.');
      } else if (want === 'indeterminate') {
        const r1 = [t.nz(-3, 3), t.int(-3, 3), t.nz(-3, 3)]; let r2;
        do r2 = [t.int(-3, 3), t.nz(-3, 3), t.int(-3, 3)]; while (r1[1] * r2[2] - r1[2] * r2[1] === 0 && r1[0] * r2[2] - r1[2] * r2[0] === 0 && r1[0] * r2[1] - r1[1] * r2[0] === 0);
        const x = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)]; A = [r1, r2]; b = A.map(r => dot(r, x));
        story = `Two equations, three unknowns, and the system has a solution, (${x.map(neg).join(', ')}). The equations are not multiples of each other, so one unknown can be chosen freely: there are many solutions.`;
      } else {
        const M = twoByTwo(), x = [t.int(-3, 3), t.int(-3, 3)], l = [t.nz(-2, 2), t.nz(-2, 2)];
        const r3 = [l[0] * M[0][0] + l[1] * M[1][0], l[0] * M[0][1] + l[1] * M[1][1]];
        A = [...M, r3]; b = A.map(r => dot(r, x));
        const off = want === 'incompatible' ? t.nz(-3, 3) : 0; b[2] += off;
        story = `Equations 1 and 2 alone give ${X(0)} = ${neg(x[0])}, ${X(1)} = ${neg(x[1])}. Equation 3's left side is then ${neg(dot(r3, x))}` + (off ? `, but its right side is ${neg(b[2])}. No solution.` : ', which matches. One solution.');
      }
      const out = classify(A, b);
      return Object.assign(choice({
        prompt: 'Is this system incompatible, determinate or indeterminate?' + sys(A, b),
        options: OUTCOMES, correct: OUT_KEYS.indexOf(out), fixed: true,
        hint: A.length === 2 && A[0].length === 2 ? 'Compare the two left sides. Is one a multiple of the other?' : 'Solve two of the equations, then test the rest.',
        walk: () => [{ html: story }, { html: 'So it is ' + OUTCOMES[OUT_KEYS.indexOf(out)].toLowerCase() + '.' }]
      }, seed), { data: { A, b } });
    }
  });

  kind({
    id: 'sys-solve', sec: '1.2', type: 'gen', name: 'Solve a system', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 3 : 2, lim = level === 0 ? 4 : level === 1 ? 9 : 3;
      let A; do A = [...Array(n)].map(() => [...Array(n)].map(() => t.int(-lim, lim))); while (det(A) === 0);
      const x = [...Array(n)].map(() => t.int(-5, 5)), b = A.map(r => dot(r, x));
      const D = det(A);
      const walk = n === 2 ? [
        { html: `The formulas for two unknowns: ${X(0)} = (<i>b</i><sub>1</sub>${a(2, 2)} − <i>b</i><sub>2</sub>${a(1, 2)}) / (${a(1, 1)}${a(2, 2)} − ${a(2, 1)}${a(1, 2)}), ${X(1)} = (${a(1, 1)}<i>b</i><sub>2</sub> − ${a(2, 1)}<i>b</i><sub>1</sub>) / (same).` },
        { html: `Bottom: ${par(A[0][0])}·${par(A[1][1])} − ${par(A[1][0])}·${par(A[0][1])} = ${neg(D)}.` },
        { html: `${X(0)} = (${par(b[0])}·${par(A[1][1])} − ${par(b[1])}·${par(A[0][1])}) / ${par(D)} = ${neg(b[0] * A[1][1] - b[1] * A[0][1])} / ${par(D)} = ${neg(x[0])}` },
        { html: `${X(1)} = (${par(A[0][0])}·${par(b[1])} − ${par(A[1][0])}·${par(b[0])}) / ${par(D)} = ${neg(A[0][0] * b[1] - A[1][0] * b[0])} / ${par(D)} = ${neg(x[1])}` }
      ] : [
        { html: 'Use one equation to remove ' + X(0) + ' from the other two, solve the 2-by-2 system that is left, then substitute back.' },
        { html: `The answer is ${x.map((v, j) => X(j) + ' = ' + neg(v)).join(', ')}. Check: ` + A.map((r, i) => `equation ${i + 1} gives ${neg(dot(r, x))}`).join(', ') + '.' }
      ];
      return keypad({
        prompt: 'This system is determinate. Find its solution.' + sys(A, b),
        fields: x.map((_, j) => 'x' + (j + 1)), answer: x,
        answerHTML: x.map((v, j) => X(j) + ' = ' + neg(v)).join(', '),
        hint: n === 2 ? 'Multiply the equations so one unknown has opposite coefficients, then add.' : 'Remove one unknown first, using one equation in the other two.',
        diagnose: ans => failingEq(A, b, ans), walk: () => walk, data: { A, b }
      });
    }
  });

  kind({
    id: 'sys-second', sec: '1.2', type: 'gen', name: 'Find a second solution', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      let A, b, x0, dir;
      if (level < 2) {
        const p = t.nz(-4, 4), q = t.nz(-4, 4), m = t.pick([1, 2, -1]), k = t.pick([2, 3, -2]), g = gcd(p, q);
        A = [[p * m, q * m], [p * k, q * k]];
        x0 = level === 0 ? [0, 0] : [t.int(-4, 4), t.int(-4, 4)];
        b = A.map(r => dot(r, x0)); dir = [q / g, -p / g];
      } else {
        let r1, r2, cr;
        do { r1 = [t.nz(-3, 3), t.int(-3, 3), t.int(-3, 3)]; r2 = [t.int(-3, 3), t.nz(-3, 3), t.int(-3, 3)]; cr = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]]; } while (cr.every(v => v === 0));
        const g = gcd(gcd(cr[0], cr[1]), cr[2]);
        A = [r1, r2]; x0 = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)]; b = A.map(r => dot(r, x0)); dir = cr.map(v => v / g);
      }
      const x1 = x0.map((v, j) => v + dir[j]);
      const fmt = x => '(' + x.map(neg).join(', ') + ')';
      return keypad({
        prompt: `This system has the solution ${x0.map((v, j) => X(j) + ' = ' + neg(v)).join(', ')}. Find a different one, in whole numbers.` + sys(A, b),
        fields: x0.map((_, j) => 'x' + (j + 1)), answer: x1,
        answerHTML: 'For example ' + fmt(x1) + '. Any ' + fmt(x0) + ' + <i>t</i>·' + fmt(dir) + ' works.',
        test(ans) {
          if (!satisfies(A, b, ans)) return { ok: false, why: failingEq(A, b, ans) };
          if (ans.every((v, j) => v === x0[j])) return { ok: false, why: 'That is the solution you were given. Find another.' };
          return { ok: true, why: '' };
        },
        hint: `Look for a change in the unknowns that leaves every left side the same, then add it to ${fmt(x0)}.`,
        walk: () => [
          { html: `Changing the unknowns by ${fmt(dir)} changes the left sides by ${A.map(r => neg(dot(r, dir))).join(' and ')}: nothing.` },
          { html: `So ${fmt(x0)} + ${fmt(dir)} = ${fmt(x1)} is another solution, and so is ${fmt(x0)} + <i>t</i>·${fmt(dir)} for every <i>t</i>.` }
        ], data: { A, b, x0 }
      });
    }
  });

  concept({
    id: 'c12-homog', sec: '1.2', name: 'Homogeneous systems',
    prompt: 'Every constant term <i>b</i><sub><i>i</i></sub> of a system is 0. Can the system be incompatible?',
    options: ['No: all unknowns = 0 is always a solution', 'Yes, if there are more equations than unknowns', 'Yes, if two equations contradict each other'],
    correct: 0, explain: 'Putting every unknown equal to 0 makes every left side 0, which equals every right side. So such a system always has at least that solution.'
  });
  concept({
    id: 'c12-many', sec: '1.2', name: 'Two solutions means many',
    prompt: 'A system has two different solutions. How many does it have?',
    options: ['Infinitely many', 'Exactly two', 'It depends on how many equations there are'],
    correct: 0, explain: 'If c⁽¹⁾ and c⁽²⁾ are solutions, so is c⁽¹⁾ + <i>t</i>(c⁽²⁾ − c⁽¹⁾) for every <i>t</i>. A number field contains the rationals, so there are infinitely many choices of <i>t</i>.'
  });
  concept({
    id: 'c12-tall', sec: '1.2', name: 'More equations than unknowns',
    prompt: 'A system has more equations than unknowns. Can it be determinate?',
    options: [`Yes, for example ${X(0)} = 1, ${X(1)} = 2, ${X(0)} + ${X(1)} = 3`, 'No: too many equations always contradict each other', 'No: it must be indeterminate'],
    correct: 0, explain: `In the example, the first two equations already fix ${X(0)} = 1 and ${X(1)} = 2. The third, ${X(0)} + ${X(1)} = 3, adds nothing new, since 1 + 2 = 3. So there is exactly one solution: extra equations need not contradict.`
  });
  proofOrder({
    id: 'p12-many', sec: '1.2', name: 'Two solutions give infinitely many',
    prompt: 'Put the lines in order to prove that a system with two different solutions has infinitely many.',
    steps: [
      ['c⁽¹⁾ and c⁽²⁾ are different solutions, and <i>t</i> is any number in <i>K</i>', 'assumed'],
      ['<i>x<sub>j</sub></i> = <i>c<sub>j</sub></i>⁽¹⁾ + <i>t</i>(<i>c<sub>j</sub></i>⁽²⁾ − <i>c<sub>j</sub></i>⁽¹⁾) for every <i>j</i>', 'a candidate solution for each <i>t</i>'],
      ['Σ<sub><i>j</i></sub> <i>a<sub>ij</sub>x<sub>j</sub></i> = Σ<sub><i>j</i></sub> <i>a<sub>ij</sub>c<sub>j</sub></i>⁽¹⁾ + <i>t</i>(Σ<sub><i>j</i></sub> <i>a<sub>ij</sub>c<sub>j</sub></i>⁽²⁾ − Σ<sub><i>j</i></sub> <i>a<sub>ij</sub>c<sub>j</sub></i>⁽¹⁾)', 'put these <i>x<sub>j</sub></i> into the left side of equation <i>i</i>, and expand'],
      ['= <i>b<sub>i</sub></i> + <i>t</i>(<i>b<sub>i</sub></i> − <i>b<sub>i</sub></i>) = <i>b<sub>i</sub></i>', 'c⁽¹⁾ and c⁽²⁾ both solve equation <i>i</i>'],
      ['Different <i>t</i> give different solutions, so there are infinitely many', 'c⁽²⁾ − c⁽¹⁾ is not all zeros, and <i>K</i> is infinite']
    ],
    hint: 'Build a whole line of candidate solutions first, then check one equation.',
    explain: 'The idea: the difference of two solutions changes no left side, so you can add any multiple of it.'
  });
  kind({
    id: 'b12-fixed', sec: '1.2', type: 'boss', name: 'Three equations, a free unknown', levels: 1,
    make() {
      const A = [[1, 1, 1], [1, -1, 2], [2, 0, 3]], b = [6, 5, 11];
      return keypad({
        prompt: `This system is indeterminate. Find the solution with ${X(2)} = 1.` + sys(A, b),
        fields: ['x1', 'x2'], answer: [4, 1], answerHTML: `${X(0)} = 4, ${X(1)} = 1`,
        hint: 'Equation 3 is the sum of equations 1 and 2, so it adds nothing. Put x₃ = 1 into the first two.',
        diagnose: ans => failingEq(A, b, [...ans, 1]),
        walk: () => [
          { html: 'Equation 1 + equation 2 = equation 3, so only two equations really count. That is why one unknown is free.' },
          { html: `With ${X(2)} = 1: ${X(0)} + ${X(1)} = 5 and ${X(0)} − ${X(1)} = 3. Adding gives 2${X(0)} = 8.` },
          { html: `So ${X(0)} = 4, ${X(1)} = 1. Check equation 3: 2·4 + 3·1 = 11.` }
        ]
      });
    }
  });
  kind({
    id: 'b12-which', sec: '1.2', type: 'boss', name: 'Which are incompatible', levels: 1,
    make(level, seed) {
      const S4 = [
        [[[1, 2], [2, 4]], [3, 7]],
        [[[1, 2], [2, 4]], [3, 6]],
        [[[1, 1], [1, -1], [3, 1]], [2, 0, 5]],
        [[[1, 1, 1], [1, -1, 0]], [1, 0]]
      ];
      const correct = S4.map(([A, b], i) => classify(A, b) === 'incompatible' ? i : -1).filter(i => i >= 0);
      return choice({
        prompt: 'Select every incompatible system.', multi: true, fixed: true,
        options: S4.map(([A, b]) => sys(A, b)), correct,
        hint: 'Two of the four have no solution. For the three-equation system, solve two equations and test the third.',
        walk: () => [
          { html: '(1) Doubling equation 1 gives 2x₁ + 4x₂ = 6, not 7: incompatible.' },
          { html: '(2) Equation 2 is exactly twice equation 1: indeterminate.' },
          { html: '(3) The first two give x₁ = x₂ = 1, but then 3x₁ + x₂ = 4, not 5: incompatible.' },
          { html: '(4) Two equations, three unknowns, and x₁ = x₂ = 1/2, x₃ = 0 works: indeterminate.' }
        ]
      }, seed);
    }
  });

  // =====================================================================
  // §1.3 Determinants of order n
  // =====================================================================
  function nonIdentity(t, n, minInv = 1) { let p; do p = t.perm(n); while (inversions(p) < minInv); return p; }

  kind({
    id: 'inv-count', sec: '1.3', type: 'gen', name: 'Count inversions', levels: 4,
    make(level, seed) {
      const t = tools(seed), n = t.pick([[4, 5], [5, 6], [6, 7], [7, 8]][level]), p = nonIdentity(t, n, 2), N = inversions(p);
      const each = p.map((v, i) => p.slice(i + 1).filter(w => w < v).length);
      return keypad({
        prompt: `How many inversions are there in this sequence?<div class="big seq">${seq(p)}</div>`,
        fields: ['N'], answer: [N], answerHTML: `<i>N</i>(${seq(p)}) = ${N}`,
        hint: 'For each number, count the smaller numbers to its right. Add those counts.',
        diagnose: ans => ans[0] === n * (n - 1) / 2 - N ? 'You counted the pairs that are in order. An inversion is a larger number before a smaller one.' : '',
        walk: () => [
          { html: 'For each number, the smaller numbers to its right: ' + p.map((v, i) => `${v + 1}: ${each[i]}`).join(', ') + '.' },
          { html: `<i>N</i>(${seq(p)}) = ${each.join(' + ')} = ${N}` }
        ]
      });
    }
  });

  kind({
    id: 'inv-sort', sec: '1.3', type: 'gen', name: 'Sort with fewest swaps', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = t.pick([[4, 5], [5, 6], [6]][level]), p = nonIdentity(t, n, 2), N = inversions(p);
      const best = []; const q = p.slice();
      for (let pass = 0; pass < n; pass++) for (let i = 0; i + 1 < n; i++) if (q[i] > q[i + 1]) { [q[i], q[i + 1]] = [q[i + 1], q[i]]; best.push(i); }
      return {
        prompt: `Sort this sequence into 1, 2, …, ${n} by swapping neighbours, in as few moves as possible. Tap two neighbours to swap them.`,
        input: { type: 'sort', perm: p },
        hint: 'Every useful swap puts a larger number after a smaller one. Never swap two numbers that are already in order.',
        check(ans) {
          const sorted = ans.final.every((v, i) => v === i);
          if (!sorted) return { ok: false, why: 'The sequence is not sorted yet.' };
          if (ans.moves.length > N) return { ok: false, why: `Sorted in ${ans.moves.length} moves, but ${N} is enough.` };
          return { ok: true, why: '' };
        },
        answerHTML: `${plural(N, 'move')}: the number of inversions, <i>N</i>(${seq(p)}) = ${N}.`, solution: { moves: best },
        explain: `Swapping two neighbours changes the number of inversions by exactly 1. Sorted means 0 inversions, so you need at least <i>N</i> = ${N} moves, and ${N} is enough.`,
        walk(ans) {
          const out = [];
          if (ans && ans.moves) {
            const cur = p.slice(); let k = -1;
            ans.moves.some((i, m) => { if (cur[i] < cur[i + 1]) { k = m; out.push({ html: `Your move ${m + 1} swapped ${cur[i] + 1} and ${cur[i + 1] + 1}, which were already in order. That added an inversion, which then had to be undone.` }); return true; } [cur[i], cur[i + 1]] = [cur[i + 1], cur[i]]; return false; });
          }
          const cur = p.slice(), states = [seq(cur)];
          for (const i of best) { [cur[i], cur[i + 1]] = [cur[i + 1], cur[i]]; states.push(seq(cur)); }
          out.push({ html: `A best line, ${plural(N, 'move')}:<div class="line">${states.join('<br>')}</div>` });
          out.push({ html: this.explain });
          return out;
        }
      };
    }
  });

  const IS_TERM = ['Yes: one factor from each row and each column', 'No: two factors share a row', 'No: two factors share a column'];
  kind({
    id: 'is-term', sec: '1.3', type: 'gen', name: 'Is it a term?', levels: 4,
    make(level, seed) {
      const t = tools(seed), n = [3, 4, 5, 6][level], p = t.perm(n);
      const cells = cellsOf(p), defect = t.int(0, 2);
      if (defect > 0) {
        const [i, j] = t.shuffle([...Array(n).keys()]).slice(0, 2);
        if (defect === 1) cells[j] = [cells[i][0], cells[j][1]]; else cells[j] = [cells[j][0], cells[i][1]];
      }
      const rowsOk = new Set(cells.map(c => c[0])).size === n, colsOk = new Set(cells.map(c => c[1])).size === n;
      const answer = rowsOk && colsOk ? 0 : !rowsOk ? 1 : 2;
      const shown = t.shuffle(cells);
      return Object.assign(choice({
        prompt: `Is this product a term of a determinant of order ${n}?<div class="big">${term(shown)}</div>`,
        board: level < 2 ? symBoard(n, { circles: cells }) : null,
        options: IS_TERM, correct: answer, fixed: true,
        hint: 'List the first indices (rows), then the second indices (columns). Each list must use 1 to ' + n + ' once.',
        walk: () => [
          { html: `Rows: ${shown.map(c => c[0] + 1).join(', ')}. Columns: ${shown.map(c => c[1] + 1).join(', ')}.` },
          { html: answer === 0 ? 'Each row and each column appears once, so it is a term.' : answer === 1 ? 'A row number repeats (and so another row is missing), so it is not a term.' : 'A column number repeats, so it is not a term.' }
        ]
      }, seed), {});
    }
  });

  function signWalk(p, cells, shownCells) {
    const N = inversions(p);
    return [
      { html: `Put the factors in column order: ${term(cellsOf(p))}. The rows read ${seq(p)}.` + (shownCells ? '' : '') },
      { html: `Join every two circled elements. ${plural(N, 'segment')} ${N === 1 ? 'has' : 'have'} negative slope (right end higher). That is <i>N</i>(${seq(p)}) = ${N}.`, board: symBoard(p.length, { circles: cellsOf(p), segs: negSegs(p) }) },
      { html: `${N} is ${parity(N)}, so the sign is ${N % 2 ? '−' : '+'}.` }
    ];
  }
  function signPuzzle(p, shownCells, prompt, showBoard, extra) {
    const s = sign(p);
    return choice(Object.assign({
      prompt, board: showBoard ? symBoard(p.length, { circles: cellsOf(p) }) : null,
      options: ['+', '−'], correct: s > 0 ? 0 : 1, fixed: true, pm: true,
      hint: 'Write the factors in column order and read the rows. Count the inversions: even means +, odd means −.',
      walk: () => signWalk(p, cellsOf(p), shownCells)
    }, extra || {}), 1);
  }
  kind({
    id: 'term-sign', sec: '1.3', type: 'gen', name: 'Sign of a term', levels: 4,
    make(level, seed) {
      const t = tools(seed), n = t.pick([[3, 4], [4, 5], [5], [6]][level]), p = nonIdentity(t, n, 1);
      const shown = level < 2 ? cellsOf(p) : t.shuffle(cellsOf(p));
      return signPuzzle(p, shown, `With what sign does ${term(shown)} appear in the determinant of order ${n}?`, level < 2);
    }
  });
  function shilovTerm(id, name, cells1) {
    kind({
      id, sec: '1.3', type: 'boss', name, levels: 1,
      make() {
        const cells = cells1.map(([r, c]) => [r - 1, c - 1]), p = [];
        cells.forEach(([r, c]) => { p[c] = r; });
        return signPuzzle(p, cells, `With what sign does ${term(cells)} appear in the determinant of order 6?`, false);
      }
    });
  }
  shilovTerm('b13-p1a', 'Problem 1(a)', [[2, 3], [3, 1], [4, 2], [5, 6], [1, 4], [6, 5]]);
  shilovTerm('b13-p1b', 'Problem 1(b)', [[3, 2], [4, 3], [1, 4], [5, 1], [6, 6], [2, 5]]);

  kind({
    id: 'term-build', sec: '1.3', type: 'gen', name: 'Build a term', levels: 4,
    make(level, seed) {
      const t = tools(seed), n = t.pick([[3, 4], [4, 5], [4, 5], [5]][level]), nf = [1, 1, 2, 2][level];
      const p = t.perm(n), fixed = t.shuffle(cellsOf(p)).slice(0, nf), want = t.pick([1, -1]);
      return {
        prompt: `Circle one element in each row and each column to make a term that contains ${fixed.map(([r, c]) => a(r + 1, c + 1)).join(' and ')} and has sign <b>${want > 0 ? '+' : '−'}</b>.`,
        board: symBoard(n, { fixed }), input: { type: 'rooks', n, fixed },
        hint: 'Place the rest any way you like, then check the sign. If it is wrong, swap the columns of two elements you chose: that flips the sign.',
        check(rowCol) {
          if (rowCol.some(c => c < 0)) return { ok: false, why: 'Every row needs one circled element.' };
          if (!fixed.every(([r, c]) => rowCol[r] === c)) return { ok: false, why: 'The term must contain ' + fixed.map(([r, c]) => a(r + 1, c + 1)).join(' and ') + '.' };
          const q = []; rowCol.forEach((c, r) => { q[c] = r; });
          if (sign(q) !== want) return { ok: false, why: `Your term ${term(cellsOf(q))} has ${plural(inversions(q), 'inversion')}, so its sign is ${sign(q) > 0 ? '+' : '−'}.` };
          return { ok: true, why: '' };
        },
        answerHTML: (() => { const q = p.slice(); if (sign(q) !== want) { const free = [...Array(n).keys()].filter(c => !fixed.some(f => f[1] === c)); [q[free[0]], q[free[1]]] = [q[free[1]], q[free[0]]]; } return term(cellsOf(q)); })(),
        walk(rowCol) {
          const out = [];
          if (rowCol && rowCol.every(c => c >= 0)) {
            const q = []; rowCol.forEach((c, r) => { q[c] = r; });
            out.push({ html: `Your term ${term(cellsOf(q))}: rows in column order: ${seq(q)}. That is ${plural(inversions(q), 'inversion')}, so the sign is ${sign(q) > 0 ? '+' : '−'}.`, board: symBoard(n, { circles: cellsOf(q), segs: negSegs(q), fixed }) });
          }
          const q = p.slice(); if (sign(q) !== want) { const free = [...Array(n).keys()].filter(c => !fixed.some(f => f[1] === c)); [q[free[0]], q[free[1]]] = [q[free[1]], q[free[0]]]; }
          out.push({ html: `One answer: ${term(cellsOf(q))}. Its rows in column order, ${seq(q)}, have ${plural(inversions(q), 'inversion')}, so the sign is ${sign(q) > 0 ? '+' : '−'}.`, board: symBoard(n, { circles: cellsOf(q), segs: negSegs(q), fixed }) });
          out.push({ html: 'Swapping the columns of two circled elements swaps two numbers in the row sequence, which changes the number of inversions by an odd amount. So you can always fix a wrong sign that way.' });
          return out;
        }
      };
    }
  });

  function detWalk(M) {
    const ts = terms(M);
    return [
      { html: `The ${ts.length} terms, each with its sign:<div class="line">` + ts.map(x => `${x.sign > 0 ? '+' : '−'} ${cellsOf(x.p).map(([r, c]) => par(M[r][c])).join('·')} = ${x.sign > 0 ? '' : '−'}${par(x.value)}`).join('<br>') + '</div>' },
      { html: `Sum: ${neg(det(M))}.` }
    ];
  }
  kind({
    id: 'det2', sec: '1.3', type: 'gen', name: '2 × 2 determinant', levels: 3,
    make(level, seed) {
      const t = tools(seed), lim = [6, 9, 20][level], lo = level === 0 ? 0 : -lim;
      const M = [[t.int(lo, lim), t.int(lo, lim)], [t.int(lo, lim), t.int(lo, lim)]], D = det(M);
      const [[p, q], [r, s]] = M;
      return keypad({
        prompt: 'Find the determinant.', board: numBoard(M, { bars: 'det' }),
        fields: ['det'], answer: [D],
        hint: `${a(1, 1)}${a(2, 2)} − ${a(2, 1)}${a(1, 2)}: main diagonal minus the other diagonal.`,
        diagnose: ans => ans[0] === p * s + q * r && D !== ans[0] ? 'You added the two products. The second one gets a minus sign.' : ans[0] === -D && D !== 0 ? 'The sign is flipped: it is the main diagonal minus the other one.' : '',
        walk: () => [
          { html: `A 2 × 2 determinant is the product down the main diagonal minus the product down the other one: ${a(1, 1)}${a(2, 2)} − ${a(2, 1)}${a(1, 2)}.`, board: numBoard(M, { bars: 'det', circles: [[0, 0], [1, 1]] }) },
          { html: `Main diagonal: ${par(p)}·${par(s)} = ${neg(p * s)}. Other diagonal: ${par(r)}·${par(q)} = ${neg(r * q)}.`, board: numBoard(M, { bars: 'det', circles: [[1, 0], [0, 1]] }) },
          { html: `${neg(p * s)} − ${par(r * q)} = ${neg(D)}.` }
        ]
      });
    }
  });
  kind({
    id: 'det3', sec: '1.3', type: 'gen', name: '3 × 3 determinant', levels: 3,
    make(level, seed) {
      const t = tools(seed); let M;
      if (level === 0) { M = [...Array(3)].map(() => [...Array(3)].map(() => t.int(0, 3))); t.shuffle([...Array(9).keys()]).slice(0, 3).forEach(k => { M[Math.floor(k / 3)][k % 3] = 0; }); }
      else { const lim = level === 1 ? 3 : 5; M = [...Array(3)].map(() => [...Array(3)].map(() => t.int(-lim, lim))); }
      const D = det(M), allPlus = terms(M).reduce((s, x) => s + x.value, 0);
      return keypad({
        prompt: 'Find the determinant.', board: numBoard(M, { bars: 'det', scratch: true }),
        fields: ['det'], answer: [D],
        hint: 'Six terms: one element from each row and column. Three get +, three get −. A zero entry kills every term it is in.',
        diagnose: ans => ans[0] === allPlus && allPlus !== D ? 'You gave every term a plus sign. Three of the six are subtracted.' : ans[0] === -D && D !== 0 ? 'The sign of every term is flipped.' : '',
        walk: () => detWalk(M)
      });
    }
  });
  kind({
    id: 'lone-term', sec: '1.3', type: 'gen', name: 'The one nonzero term', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = [3, 4, 5][level];
      let M, p;
      for (let tries = 0; tries < 300; tries++) {
        p = nonIdentity(t, n, 1);
        M = [...Array(n)].map(() => Array(n).fill(0));
        p.forEach((r, c) => { M[r][c] = level === 0 ? t.int(1, 5) : t.nz(-5, 5); });
        if (tries < 299) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (M[r][c] === 0 && t.r() < 0.35) M[r][c] = t.nz(-5, 5);
        if (terms(M).filter(x => x.value !== 0).length === 1) break;
      }
      const D = det(M), N = inversions(p), prod = terms(M).find(x => x.value !== 0).value;
      return keypad({
        prompt: 'Only one term of this determinant is nonzero. Find it, then give the determinant.', board: numBoard(M, { bars: 'det', scratch: true }),
        fields: ['det'], answer: [D],
        hint: 'Look for a row or column with only one nonzero entry: that element must be in the term. Cross out its row and column and repeat.',
        diagnose: ans => ans[0] === -D ? 'Right term, wrong sign. Count the inversions of its rows in column order.' : '',
        walk: () => [
          { html: `The nonzero term is ${term(cellsOf(p))} = ${cellsOf(p).map(([r, c]) => par(M[r][c])).join('·')} = ${neg(prod)}.`, board: numBoard(M, { bars: 'det', circles: cellsOf(p), segs: negSegs(p) }) },
          { html: `Rows in column order: ${seq(p)}. That is ${plural(N, 'inversion')}, so the sign is ${N % 2 ? '−' : '+'}. The determinant is ${neg(D)}.` }
        ]
      });
    }
  });

  concept({
    id: 'c13-count', sec: '1.3', name: 'How many terms',
    prompt: 'How many terms does a determinant of order 5 have?',
    options: ['120', '25', '60', '10'], correct: 0,
    explain: 'A term picks a row for column 1 (5 ways), then column 2 (4 ways left), and so on: 5·4·3·2·1 = 5! = 120.'
  });
  concept({
    id: 'c13-adj', sec: '1.3', name: 'Swapping neighbours',
    prompt: 'You swap two neighbouring numbers in a sequence. What happens to the number of inversions?',
    options: ['It goes up or down by exactly 1', 'It always goes up by 1', 'It can change by any amount', 'It does not change'],
    correct: 0, explain: 'Only the two swapped numbers change order with each other. Every other pair keeps its order, since the two were neighbours.'
  });
  concept({
    id: 'c13-diag', sec: '1.3', name: 'The diagonal term',
    prompt: `With what sign does the principal-diagonal term ${a(1, 1)}${a(2, 2)}⋯<i>a</i><sub><i>nn</i></sub> appear?`,
    options: ['Always +', 'Always −', '+ only when <i>n</i> is even'], correct: 0,
    explain: 'A term’s sign is + when its row numbers, read in column order, have an even number of inversions. Here they read 1, 2, …, <i>n</i>, already in order: 0 inversions, and 0 is even, so + for every <i>n</i>.'
  });
  concept({
    id: 'c13-zero', sec: '1.3', name: 'A row of zeros',
    prompt: 'Every element of row 2 is 0. What is the determinant?',
    options: ['0, because every term contains an element of row 2', 'It depends on the other rows', '0, but only when <i>n</i> is even'], correct: 0,
    explain: 'Each term takes exactly one element from every row, row 2 included. So every term has a factor 0.'
  });
  proofOrder({
    id: 'p13-slope', sec: '1.3', name: 'Two sign rules agree',
    prompt: 'Put the lines in order to prove that the two sign rules (inversions, and negative-slope segments) always agree.',
    steps: [
      [`The term is <i>a</i><sub>α₁1</sub><i>a</i><sub>α₂2</sub>⋯<i>a</i><sub>αₙn</sub>`, 'its factors written in column order'],
      ['Take any two of its factors, in columns <i>i</i> &lt; <i>j</i>', 'column <i>i</i> is the one on the left'],
      ['Their segment has negative slope ⇔ α<sub><i>j</i></sub> &lt; α<sub><i>i</i></sub>', 'negative slope: the right end is higher, in a row with a smaller number'],
      ['⇔ (α<sub><i>i</i></sub>, α<sub><i>j</i></sub>) is an inversion in α₁, …, αₙ', 'an inversion is a larger number before a smaller one, and <i>i</i> &lt; <i>j</i>'],
      ['Negative-slope segments = <i>N</i>(α₁, …, αₙ), so the two signs agree', 'for every pair, negative slope means an inversion and back']
    ],
    hint: 'Look at one pair of circled elements at a time.',
    explain: 'The picture and the count are the same thing, pair by pair.'
  });
  proofLine({
    id: 'p13-anti', sec: '1.3', name: 'The anti-diagonal',
    prompt: `This proof about the sign of ${a(1, '<i>n</i>')}<i>a</i><sub>2,<i>n</i>−1</sub>⋯${a('<i>n</i>', 1)} has one wrong line. Tap it.`,
    lines: [
      [`The term is ${a('<i>n</i>', 1)}<i>a</i><sub><i>n</i>−1,2</sub>⋯${a(1, '<i>n</i>')}`, 'its factors written in column order'],
      ['Its rows read <i>n</i>, <i>n</i> − 1, …, 2, 1', 'the first index of each factor'],
      ['Every pair in <i>n</i>, <i>n</i> − 1, …, 1 is an inversion', 'each pair has the larger number first'],
      ['<i>n</i> numbers make <i>n</i>²/2 pairs', '<i>n</i> choices for each of the two, and each pair counted twice'],
      ['<i>N</i> = <i>n</i>(<i>n</i> − 1)/2, and the sign is (−1)<sup><i>n</i>(<i>n</i>−1)/2</sup>', 'every pair is an inversion']
    ],
    wrong: 3, hint: 'Test each line with n = 3.',
    explain: '<i>n</i> numbers have <i>n</i>(<i>n</i> − 1)/2 pairs: <i>n</i> choices for one, <i>n</i> − 1 for the other, and each pair counted twice. For <i>n</i> = 3 that is 3, not 4.5.'
  });
  proofNext({
    id: 'p13-adj', sec: '1.3', name: 'Neighbours change N by 1',
    prompt: `Claim: swapping two neighbours α<sub><i>k</i></sub>, α<sub><i>k</i>+1</sub> changes <i>N</i> by exactly 1. So far:${sofar([['(α<sub><i>p</i></sub>, α<sub><i>q</i></sub>) is any pair other than (α<sub><i>k</i></sub>, α<sub><i>k</i>+1</sub>)', 'take a pair'], ['(α<sub><i>p</i></sub>, α<sub><i>q</i></sub>) keeps its order', 'neighbours pass no other number when they swap']])}Which line comes next?`,
    options: [['Every pair but (α<sub><i>k</i></sub>, α<sub><i>k</i>+1</sub>) counts the same, so <i>N</i> changes by exactly 1', 'that one pair flips between inversion and not'], ['<i>N</i> does not change', 'no pair changes order'], ['<i>N</i> changes by 2', 'two numbers moved']],
    correct: 0, explain: 'All the other pairs contribute the same before and after. The one swapped pair flips between inversion and not.'
  });
  kind({
    id: 'b13-p2', sec: '1.3', type: 'boss', name: 'Minus terms through a₂₃', levels: 1,
    make(level, seed) {
      const ps = permutations(4).filter(p => p[2] === 1).sort((x, y) => x.join('') < y.join('') ? -1 : 1);
      const rowOrder = p => { const cells = cellsOf(p).sort((u, v) => u[0] - v[0]); return term(cells); };
      return choice({
        prompt: `Select every term of the determinant of order 4 that contains ${a(2, 3)} and has a minus sign.`,
        multi: true, fixed: true, options: ps.map(rowOrder),
        correct: ps.map((p, i) => sign(p) < 0 ? i : -1).filter(i => i >= 0),
        hint: 'Six terms contain a₂₃. Read each one in column order, count inversions, keep the odd ones.',
        walk: () => ps.map(p => ({ html: `${rowOrder(p)}: rows in column order ${seq(p)}. That is ${plural(inversions(p), 'inversion')}, so the sign is ${sign(p) > 0 ? '+' : '−'}.` }))
      }, seed);
    }
  });
  kind({
    id: 'b13-p3', sec: '1.3', type: 'boss', name: 'The reverse diagonal’s sign', levels: 1,
    make(level, seed) {
      return choice({
        prompt: `With what sign does ${a(1, '<i>n</i>')}<i>a</i><sub>2,<i>n</i>−1</sub>⋯${a('<i>n</i>', 1)} appear in the determinant of order <i>n</i>?`,
        options: ['(−1)<sup><i>n</i>(<i>n</i>−1)/2</sup>', '(−1)<sup><i>n</i></sup>', '(−1)<sup><i>n</i>−1</sup>', 'Always +'], correct: 0,
        hint: 'Work out the sign for n = 2, 3, 4, 5 and compare the pattern with each choice.',
        walk: () => [
          { html: 'In column order the rows read <i>n</i>, <i>n</i> − 1, …, 1. Every pair is an inversion, so <i>N</i> = <i>n</i>(<i>n</i> − 1)/2.' },
          { html: 'Signs for <i>n</i> = 1 to 8: ' + [1, 2, 3, 4, 5, 6, 7, 8].map(n => (n * (n - 1) / 2) % 2 ? '−' : '+').join(' ') + '. The pattern repeats every 4. Only (−1)<sup><i>n</i>(<i>n</i>−1)/2</sup> matches it.' }
        ]
      }, seed);
    }
  });
  proofOrder({
    id: 'b13-p4', sec: '1.3', boss: true, name: 'Half the terms are plus',
    prompt: 'Put the lines in order to prove that exactly half of the <i>n</i>! terms of a determinant of order <i>n</i> ≥ 2 have a plus sign.',
    steps: [
      ['Each permutation is paired with the one made by swapping its first two numbers', 'a pairing'],
      ['Every permutation is in exactly one pair', 'swapping again gives back the original'],
      ['Swapping two neighbours changes <i>N</i> by exactly 1', 'proved before: one neighbour swap'],
      ['In each pair, one permutation has <i>N</i> even and the other <i>N</i> odd', 'its first two numbers are neighbours'],
      ['Exactly <i>n</i>!/2 terms have each sign', 'each pair gives one + term and one − term']
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4], [2, 0, 1, 3, 4]],
    hint: 'Find a way to match up the terms two by two.',
    explain: 'A matching that always flips the sign splits the terms evenly. Lines 2 and 3 can come in either order, and the fact about neighbours can even come first.'
  });

  // =====================================================================
  // §1.4 Properties of determinants
  // =====================================================================
  const cell = v => (typeof v === 'number' ? neg(v) : v);
  const mini = (M, wide) => `<span class="mini${wide ? ' wide' : ''}" style="--n:${M[0].length}">${M.flat().map(v => `<span>${cell(v)}</span>`).join('')}</span>`;
  const randM = (t, n, lo, hi) => [...Array(n)].map(() => [...Array(n)].map(() => t.int(lo, hi)));
  const copyM = M => M.map(r => r.slice());
  const cols = M => M[0].map((_, c) => M.map(r => r[c]));
  const two = (t, n) => t.shuffle([...Array(n).keys()]).slice(0, 2);
  const prop = (u, v) => u.some(x => x !== 0) && v.some(x => x !== 0) && u.every((_, i) => u.every((_, j) => u[i] * v[j] === u[j] * v[i]));
  const anyProp = M => M.some((u, i) => M.some((v, j) => i < j && prop(u, v)));
  const zeroRow = M => M.findIndex(r => r.every(v => v === 0));
  const mvText = mv => mv.type === 'swap' ? `Swap R${mv.i + 1} and R${mv.j + 1}` : `R${mv.to + 1} ${mv.k < 0 ? '−' : '+'} ${Math.abs(mv.k) === 1 ? '' : Math.abs(mv.k) + '·'}R${mv.from + 1}`;
  function combo(parts) { // [[coefficient, row index]] -> "2·R1 − R3"
    return parts.map(([c, r], k) => (k ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c) + '·') + 'R' + (r + 1)).join('');
  }
  function movesWalk(M, moves, last) {
    let cur = M, f = 1; const out = [];
    moves.forEach(mv => { const r = S.rowMove(cur, mv); cur = r.M; f *= r.f; out.push({ html: `${mvText(mv)}${mv.type === 'swap' ? ': the sign flips.' : ': the determinant does not change.'}`, board: numBoard(cur, { bars: 'det' }) }); });
    if (last) out.push({ html: last(cur, f) });
    return out;
  }

  // Follow the determinant through Moves and factors.
  const TRACK = {
    swap: (t, n) => { const [i, j] = two(t, n).sort(); return { f: -1, text: `swap rows ${i + 1} and ${j + 1}`, why: 'a swap flips the sign', apply: M => { const N = copyM(M); [N[i], N[j]] = [N[j], N[i]]; return N; } }; },
    scale: (t, n) => { const i = t.int(0, n - 1), c = t.pick([2, 3, -1, -2]); return { f: c, c, text: `multiply row ${i + 1} by ${neg(c)}`, why: `the factor ${neg(c)} of one row comes out in front`, apply: M => M.map((r, k) => k === i ? r.map(v => v * c) : r.slice()) }; },
    add: (t, n) => {
      const [i, j] = two(t, n), k = t.pick([2, 3, -1, -2]);
      const text = k < 0 ? `subtract ${k === -1 ? '' : -k + ' times '}row ${i + 1} from row ${j + 1}` : `add ${k} times row ${i + 1} to row ${j + 1}`;
      return { f: 1, k, text, why: 'adding a multiple of one row to another changes nothing', apply: M => M.map((r, x) => x === j ? r.map((v, c) => v + k * M[i][c]) : r.slice()) };
    },
    transpose: () => ({ f: 1, text: 'transpose it, so rows become columns', why: 'transposing changes nothing', apply: M => cols(M) }),
    colswap: (t, n) => { const [i, j] = two(t, n).sort(); return { f: -1, text: `swap columns ${i + 1} and ${j + 1}`, why: 'a swap of columns flips the sign too', apply: M => M.map(r => { const q = r.slice(); [q[i], q[j]] = [q[j], q[i]]; return q; }) }; },
    whole: (t, n) => { const c = t.pick([2, -1, 2]); return { f: c ** n, c, whole: true, text: `multiply every element by ${neg(c)}`, why: `that multiplies each of the ${n} rows by ${neg(c)}, a factor ${par(c)}<sup>${n}</sup> = ${neg(c ** n)}`, apply: M => M.map(r => r.map(v => v * c)) }; }
  };
  kind({
    id: 'det-track', sec: '1.4', type: 'gen', name: 'Follow the determinant', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = 3;
      let A, D;
      do { A = randM(t, n, -3, 4); D = det(A); } while (D === 0 || Math.abs(D) > 40);
      const basic = ['swap', 'scale', 'add'];
      const names = level === 0 ? [t.pick(basic)] : level === 1 ? [t.pick(basic), t.pick(basic)] : t.shuffle([t.pick(['transpose', 'colswap', 'whole']), t.pick(basic), t.pick(basic)]);
      const ops = names.map(nm => TRACK[nm](t, n));
      const B = ops.reduce((M, op) => op.apply(M), A);
      const ans = ops.reduce((v, op) => v * op.f, D);
      const prompt = level === 0
        ? `The first determinant is ${neg(D)}. The second was made from it by one step. What is the second determinant?<div class="pair">${mini(A)}<span>→</span>${mini(B)}</div>`
        : `This determinant is ${neg(D)}. Now ${ops.map((o, k) => (k ? (k === ops.length - 1 ? ', and finally ' : ', then ') : '') + o.text).join('')}. What is the determinant now?`;
      return keypad({
        prompt, board: level === 0 ? null : numBoard(A, { bars: 'det' }), data: { A, B, ops: names },
        fields: ['det'], answer: [ans],
        hint: 'A swap flips the sign. A factor of one row comes out in front. Adding a multiple of one row to another, or transposing, changes nothing.',
        diagnose: x => {
          const v = x[0], w = ops.find(o => o.whole), ad = ops.find(o => o.k);
          if (w && v === ans / w.f * w.c) return `Multiplying every element multiplies each of the ${n} rows, so the factor is ${par(w.c)}<sup>${n}</sup>, not ${neg(w.c)}.`;
          if (ops.some(o => o.f === -1) && v === -ans) return 'A swap of two rows or columns flips the sign.';
          if (ad && v === ans * ad.k) return 'Adding a multiple of one row to another does not change the determinant.';
          return '';
        },
        walk: () => {
          const out = []; let v = D;
          if (level === 0) out.push({ html: `What changed: ${ops[0].text}.` });
          ops.forEach(o => { v *= o.f; out.push({ html: `${o.text[0].toUpperCase() + o.text.slice(1)}: ${o.why}. The determinant is now ${neg(v)}.` }); });
          return out;
        }
      });
    }
  });

  // Which determinants are 0, by spotting the reason.
  const ZERO = [
    [
      t => { const M = randM(t, 3, -3, 6), [i, j] = two(t, 3).sort(); M[j] = M[i].slice(); return { M, why: `rows ${i + 1} and ${j + 1} are equal` }; },
      t => { const M = randM(t, 3, -3, 6), [i, j] = two(t, 3).sort(); M.forEach(r => { r[j] = r[i]; }); return { M, why: `columns ${i + 1} and ${j + 1} are equal` }; },
      t => { const M = randM(t, 3, -3, 6), j = t.int(0, 2); M.forEach(r => { r[j] = 0; }); return { M, why: `column ${j + 1} is all zeros` }; }
    ],
    [
      t => { const M = randM(t, 3, -3, 4), [i, j] = two(t, 3), c = t.pick([2, 3, -1, -2]); M[j] = M[i].map(v => v * c); return { M, why: `row ${j + 1} is ${neg(c)} times row ${i + 1}` }; },
      t => { const M = randM(t, 3, -3, 4), [i, j] = two(t, 3), c = t.pick([2, 3, -1, -2]); M.forEach(r => { r[j] = r[i] * c; }); return { M, why: `column ${j + 1} is ${neg(c)} times column ${i + 1}` }; }
    ],
    [
      t => { const M = randM(t, 3, -3, 4), [i, j] = two(t, 3), k = 3 - i - j, s = t.pick([1, -1]); M[k] = M[i].map((v, c) => v + s * M[j][c]); return { M, why: `row ${k + 1} = row ${i + 1} ${s < 0 ? '−' : '+'} row ${j + 1}` }; },
      t => { const M = randM(t, 3, -3, 4), [i, j] = two(t, 3), k = 3 - i - j, s = t.pick([1, -1]); M.forEach(r => { r[k] = r[i] + s * r[j]; }); return { M, why: `column ${k + 1} = column ${i + 1} ${s < 0 ? '−' : '+'} column ${j + 1}` }; },
      t => { const M = randM(t, 3, -2, 3), [i, j] = two(t, 3), k = 3 - i - j; M[k] = M[i].map((v, c) => 2 * v + M[j][c]); return { M, why: `row ${k + 1} = 2·row ${i + 1} + row ${j + 1}` }; }
    ]
  ];
  kind({
    id: 'zero-spot', sec: '1.4', type: 'gen', name: 'Spot the zero determinants', levels: 3,
    make(level, seed) {
      const t = tools(seed), z = t.int(1, 3), mats = [];
      for (let k = 0; k < z; k++) {
        let m; do m = t.pick(ZERO[level])(t); while (mats.some(x => x.M.flat().join() === m.M.flat().join()));
        mats.push(Object.assign(m, { zero: true }));
      }
      while (mats.length < 4) {
        let M;
        if (level === 2 && mats.length === 3) { const b = t.pick(ZERO[2])(t); M = b.M; M[t.int(0, 2)][t.int(0, 2)] += 1; } // a near miss
        else M = randM(t, 3, -3, 6);
        const D = det(M);
        if (D !== 0 && Math.abs(D) < 200) mats.push({ M, zero: false, why: `none of that happens here. Its value is ${neg(D)}` });
      }
      const order = t.shuffle([0, 1, 2, 3]), shown = order.map(i => mats[i]);
      return choice({
        prompt: 'Which of these determinants are 0? Look for a reason instead of computing.', multi: true, fixed: true,
        options: shown.map(m => mini(m.M)), correct: shown.map((m, i) => m.zero ? i : -1).filter(i => i >= 0),
        data: { mats: shown.map(m => m.M) },
        hint: 'A determinant is 0 when a row or column is all zeros, or is a multiple of another, or is a sum of multiples of the others.',
        walk: () => shown.map(m => ({ html: `${mini(m.M)} ${m.zero ? 'is 0' : 'is not 0'}: ${m.why}.` }))
      }, seed);
    }
  });

  // Split a column: the determinant is linear in each column, one column at a time.
  kind({
    id: 'split-col', sec: '1.4', type: 'gen', name: 'Split a column', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 1 ? 3 : 2;
      const total = terms => terms.reduce((sum, M) => sum + det(M), 0);
      const swapCols = (M, i, j) => M.map(r => { r = r.slice(); [r[i], r[j]] = [r[j], r[i]]; return r; });
      const show = terms => terms.map(M => mini(M)).join(' + ');
      const showPair = terms => terms.map((M, i) => `<span>${i ? '+ ' : ''}${mini(M)}</span>`).join(''); // keeps each + with its determinant when it wraps
      for (;;) {
        const B = randM(t, n, -3, 6);
        const js = level === 2 ? [0, 1] : [t.int(0, n - 1)];
        const U = B.map(r => r.slice()), V = B.map(r => r.slice()); // U holds the first parts, V the second parts
        for (const j of js) for (let i = 0; i < n; i++) { U[i][j] = t.int(1, 6); V[i][j] = t.int(1, 6); }
        const whole = B.map((r, i) => r.map((v, c) => js.includes(c) ? U[i][c] + V[i][c] : v));
        const shown = B.map((r, i) => r.map((v, c) => js.includes(c) ? `${U[i][c]} + ${V[i][c]}` : v));
        const D = det(whole);
        // A determinant taking, for each split column, its first parts ('u') or its second parts ('v').
        const pick = (...ps) => B.map((r, i) => r.map((v, c) => { const k = js.indexOf(c); return k < 0 ? v : (ps[k] === 'u' ? U : V)[i][c]; }));
        let opts;
        if (level < 2) {
          const j = js[0], other = j === 0 ? 1 : j - 1, P = pick('u'), Q = pick('v');
          if (det(P) === 0 || det(Q) === 0) continue;
          const moved = Q.map((r, i) => r.map((v, c) => c === j ? V[n - 1 - i][c] : v)); // the second parts in the wrong rows
          opts = [
            { terms: [P, Q], why: '' },
            { terms: [P, moved], why: 'each second part must stay in its own row, beside the same entries of the other columns. Here they are in the wrong rows.' },
            { terms: [P, Q.map(r => r.map((v, c) => c === j ? v : 0))], why: `the other column${n > 2 ? 's stay' : ' stays'} as ${n > 2 ? 'they are' : 'it is'} in both determinants. With a column of zeros, the second one is just 0.` },
            { terms: [P, swapCols(Q, j, other)], why: 'the second parts must stay in the same column. Moving them swaps two columns, and that flips the sign.' }
          ];
        } else {
          const uv = pick('u', 'v'), vu = pick('v', 'u');
          opts = [
            { terms: [pick('u', 'u'), uv, vu, pick('v', 'v')], why: '' },
            { terms: [pick('u', 'u'), pick('v', 'v')], why: 'that splits both columns at once, as if det(<i>A</i> + <i>B</i>) were det <i>A</i> + det <i>B</i>. Split column 1, then split column 2 in each piece: that makes four.' },
            { terms: [pick('u', 'u'), uv, vu], why: 'the determinant with the second parts of both columns is missing. Two splits make 2 × 2 = 4 determinants.' },
            { terms: [pick('u', 'u'), swapCols(uv, 0, 1), swapCols(vu, 0, 1), pick('v', 'v')], why: 'in the middle two, each part must stay in its own column. Moving the parts across swaps the columns, and that flips the sign.' }
          ];
        }
        const html = opts.map(o => show(o.terms));
        if (Math.abs(D) > 300 || new Set(html).size < 4 || opts.slice(1).some(o => total(o.terms) === D)) continue;
        const order = t.shuffle([0, 1, 2, 3]), seen = order.map(i => opts[i]);
        const parts = opts[0].terms.map(det);
        return choice({
          prompt: level < 2 ? `Column ${js[0] + 1} is a sum. Which determinants add up to this one?<div class="pair">${mini(shown, true)}</div>`
            : `Both columns are sums. Which determinants add up to this one?<div class="pair">${mini(shown, true)}</div>`,
          fixed: true, options: order.map(i => html[i]), correct: order.indexOf(0),
          data: { whole, opts: seen.map(o => o.terms) },
          diagnose: p => { const o = seen[p[0]]; return o && o.why ? 'Not that one: ' + o.why : ''; },
          hint: level < 2 ? 'Keep every other column as it is. One determinant gets the first part of each sum, the other gets the second part, in the same place.'
            : 'Split column 1 first: two determinants. Then split column 2 in each of them.',
          walk: () => [
            { html: `The whole determinant is ${neg(D)}. ${level < 2 ? `Keep the other column${n > 2 ? 's' : ''}, and put the first parts in one determinant and the second parts in the other:` : 'Split column 1, then column 2 in each piece. Four determinants:'}<div class="pair">${showPair(opts[0].terms)}</div>` },
            { html: `Their values are ${parts.map(neg).join(', ')}, and ${parts.map((v, i) => i ? par(v) : neg(v)).join(' + ')} = ${neg(D)}. It works because every term of a determinant takes exactly one entry from each column, so a sum in one column splits every term in two.` }
          ]
        }, seed);
      }
    }
  });

  // Make a row of zeros with Add Moves, in as few Moves as possible.
  kind({
    id: 'zero-row', sec: '1.4', type: 'gen', name: 'Make a row of zeros', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, parMoves = level === 0 ? 1 : 2;
      let M, sol, tgt, parts;
      for (;;) {
        const base = [...Array(n - 1)].map(() => [...Array(n)].map(() => t.int(-3, 3)));
        const cs = [...Array(parMoves)].map(() => t.pick(level === 0 ? [2, 3, -1, -2] : [1, -1, 2, -2]));
        const src = t.shuffle([...Array(n - 1).keys()]).slice(0, parMoves);
        const target = base[0].map((_, c) => src.reduce((s, b, k) => s + cs[k] * base[b][c], 0));
        const order = t.perm(n), rows = [...base, target];
        M = order.map(i => rows[i]);
        if (S.rank(base) < n - 1 || zeroRow(M) >= 0 || Math.max(...M.flat().map(Math.abs)) > 12) continue;
        if (parMoves > 1 && anyProp(M)) continue; // no shortcut in fewer Moves
        const pos = i => order.indexOf(i);
        tgt = pos(n - 1);
        parts = src.map((b, k) => [cs[k], pos(b)]);
        sol = parts.map(([c, r]) => ({ type: 'add', from: r, to: tgt, k: -c }));
        break;
      }
      return {
        prompt: `Show this determinant is 0: make one row all zeros, in at most ${plural(parMoves, 'Move')}.`,
        input: { type: 'rows', M, goal: 'zero', par: parMoves }, data: { M },
        hint: parMoves === 1 ? 'One row is a multiple of another. Subtract that multiple.' : 'One row is a mix of two others, like 2·R1 − R3. Subtract each part.',
        check(ans) {
          if (zeroRow(ans.M) < 0) return { ok: false, why: 'No row is all zeros yet.' };
          const ok = ans.moves <= parMoves;
          return { ok, why: ok ? '' : `You got a row of zeros in ${plural(ans.moves, 'Move')}. It can be done in ${parMoves}.` };
        },
        answerHTML: sol.map(mvText).join(', then '), solution: sol,
        walk: () => [{ html: `R${tgt + 1} = ${combo(parts)}.`, board: numBoard(M, { bars: 'det' }) }].concat(movesWalk(M, sol,
          () => `R${tgt + 1} is all zeros, so every term has a factor 0 and the determinant is 0. The Moves did not change it, so the first determinant was 0 as well.`))
      };
    }
  });

  concept({
    id: 'c14-transpose', sec: '1.4', name: 'The transpose',
    prompt: 'A determinant equals 5. You swap its rows and columns (transpose it). What does it equal now?',
    options: ['5', '−5', '1/5', 'It depends on the order <i>n</i>'], correct: 0,
    explain: 'The transpose has the same terms, and each keeps its sign, because turning the matrix over its diagonal keeps every negative-slope segment negative.'
  });
  concept({
    id: 'c14-whole', sec: '1.4', name: 'Doubling everything',
    prompt: 'A determinant of order 3 equals 2. You double every element. What does it equal now?',
    options: ['16', '4', '8', '6'], correct: 0,
    explain: 'Doubling every element doubles each of the three rows, and each row’s factor 2 comes out separately: 2·2·2·2 = 16.'
  });
  concept({
    id: 'c14-which', sec: '1.4', name: 'The harmless Move',
    prompt: 'Which of these leaves the determinant unchanged?',
    options: ['Add 5 times row 1 to row 3', 'Multiply row 3 by 5', 'Swap rows 1 and 3', 'Replace row 3 by 5 times row 3 plus row 1'], correct: 0,
    explain: 'Adding a multiple of another row changes nothing. Multiplying a row by 5 multiplies the determinant by 5, a swap flips its sign, and the last choice multiplies it by 5.'
  });
  concept({
    id: 'c14-sum', sec: '1.4', name: 'Linear, one column at a time',
    prompt: 'For matrices <i>A</i> and <i>B</i> of order 3, is det(<i>A</i> + <i>B</i>) = det <i>A</i> + det <i>B</i>?',
    options: ['Not in general: the determinant is linear in one column at a time', 'Yes, always', 'Yes, by the linear property', 'Only when <i>A</i> and <i>B</i> are triangular'], correct: 0,
    explain: 'The linear property splits one column while the others stay fixed. Adding whole matrices changes every column at once: with <i>A</i> = <i>B</i> = the identity, det(2<i>I</i>) = 8, not 2.'
  });
  proofOrder({
    id: 'p14-swap', sec: '1.4', name: 'Any swap flips the sign',
    prompt: 'Put the lines in order to prove that swapping any two columns changes the sign of a determinant.',
    steps: [
      ['Swapping neighbouring columns <i>j</i>, <i>j</i> + 1 changes the slope of exactly one segment in each term', 'each term keeps its factors; only the pair in those two columns changes order'],
      ['Each term, and so the determinant, changes sign', 'one more or one fewer negative-slope segment'],
      ['For columns <i>j</i> &lt; <i>k</i> with <i>m</i> columns between, column <i>j</i> reaches place <i>k</i> in <i>m</i> + 1 neighbour swaps', 'move it right one place at a time'],
      ['The old column <i>k</i>, now in place <i>k</i> − 1, reaches place <i>j</i> in <i>m</i> neighbour swaps', 'move it left one place at a time'],
      ['2<i>m</i> + 1 neighbour swaps in all, an odd number of sign changes, so the determinant changes sign', 'each neighbour swap flips the sign: <i>m</i> + 1 of them, then <i>m</i> more']
    ],
    hint: 'Do neighbours first, then build any swap out of neighbour swaps.',
    explain: 'Every swap is made of an odd number of neighbour swaps, and each neighbour swap flips one segment in every term.'
  });
  proofNext({
    id: 'p14-equal', sec: '1.4', name: 'Two equal columns',
    prompt: `Claim: a determinant <i>D</i> with two equal columns is 0. So far:${sofar([['Columns <i>j</i> and <i>k</i> of <i>D</i> are equal', 'assumed'], ['Swapping them gives <i>D</i> again', 'every element stays where it was']])}Which line comes next?`,
    options: [['Swapping them also gives −<i>D</i>, so <i>D</i> = −<i>D</i> and <i>D</i> = 0', 'a column swap changes the sign, and 2 ≠ 0'], ['<i>D</i> = <i>D</i>, so the terms must be compared one by one', 'nothing changed'], ['<i>D</i> &gt; 0', 'the swap kept its value']],
    correct: 0, explain: 'The same determinant is both <i>D</i> and −<i>D</i>, and only 0 is its own negative.'
  });
  proofLine({
    id: 'p14-add', sec: '1.4', name: 'Adding a multiple',
    prompt: 'This proof that adding λ times column <i>k</i> to column <i>j</i> leaves the determinant unchanged has one wrong line. Tap it.',
    lines: [
      ['Column <i>j</i> now holds <i>a<sub>ij</sub></i> + λ<i>a<sub>ik</sub></i> in row <i>i</i>', 'λ times column <i>k</i> added to column <i>j</i>'],
      ['The new determinant = <i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i>) + λ<i>D<sub>j</sub></i>(<i>a<sub>ik</sub></i>)', 'the linear property in column <i>j</i>'],
      ['<i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i>) = <i>D</i>', 'it is the original determinant'],
      ['<i>D<sub>j</sub></i>(<i>a<sub>ik</sub></i>) = 0', 'its column <i>j</i> is all zeros'],
      ['The new determinant = <i>D</i>', 'the sum is <i>D</i> + λ · 0']
    ],
    wrong: 3, hint: 'What does column j of D_j(a_ik) actually hold?',
    explain: 'In <i>D<sub>j</sub></i>(<i>a<sub>ik</sub></i>) column <i>j</i> is a copy of column <i>k</i>, not zeros. It is 0 because two of its columns are equal.'
  });

  kind({
    id: 'b14-p5', sec: '1.4', type: 'boss', name: 'Splitting both columns', levels: 1,
    make(level, seed) {
      const it = s => s.split('').map(ch => `<i>${ch}</i>`).join('');
      return choice({
        prompt: `Use the linear property to find<div class="pair">${mini([[`${it('am')} + ${it('bp')}`, `${it('an')} + ${it('bq')}`], [`${it('cm')} + ${it('dp')}`, `${it('cn')} + ${it('dq')}`]])}</div>`,
        options: [`(${it('ad')} − ${it('bc')})(${it('mq')} − ${it('np')})`, `(${it('ad')} + ${it('bc')})(${it('mq')} + ${it('np')})`, `(${it('ad')} − ${it('bc')})(${it('mq')} + ${it('np')})`, `${it('admq')} − ${it('bcnp')}`], correct: 0,
        hint: 'Column 1 is m times (a, c) plus p times (b, d). Split it, then split column 2 the same way.',
        walk: () => {
          const A = '<b>A</b>', B = '<b>B</b>', d2 = (x, y) => mini([[x, y]]), nAqB = `${it('n')}${A} + ${it('q')}${B}`;
          return [
            { html: `Call the columns of the small determinant ${A} = (${it('a')}, ${it('c')}) and ${B} = (${it('b')}, ${it('d')}). Then column 1 is ${it('m')}${A} + ${it('p')}${B}, and column 2 is ${it('n')}${A} + ${it('q')}${B}.` },
            { html: `A determinant is linear in each column: a column that is a sum splits into two determinants, and a factor comes out in front. Split column 1:<div class="pair"><span>${it('m')}${d2(A, nAqB)}</span><span>+ ${it('p')}${d2(B, nAqB)}</span></div>` },
            { html: `Split column 2 in each. Four determinants:<div class="pair"><span>${it('mn')}${d2(A, A)}</span><span>+ ${it('mq')}${d2(A, B)}</span><span>+ ${it('pn')}${d2(B, A)}</span><span>+ ${it('pq')}${d2(B, B)}</span></div>` },
            { html: `The first and last have two equal columns, so they are 0. The second is ${it('ad')} − ${it('bc')}. The third has the same columns swapped, and a swap flips the sign, so it is −(${it('ad')} − ${it('bc')}).` },
            { html: `What is left: ${it('mq')}(${it('ad')} − ${it('bc')}) − ${it('pn')}(${it('ad')} − ${it('bc')}) = (${it('ad')} − ${it('bc')})(${it('mq')} − ${it('np')}).` }
          ];
        }
      }, seed);
    }
  });
  const P6 = [[2, 0, 6, 0, 4], [5, 3, 2, 2, 7], [2, 5, 7, 5, 5], [2, 0, 9, 2, 7], [7, 8, 4, 2, 1]];
  proofOrder({
    id: 'b14-p6', sec: '1.4', boss: true, name: 'Divisible by 17', data: { M: P6 },
    prompt: `The numbers 20604, 53227, 25755, 20927 and 78421 are all divisible by 17. Put the lines in order to prove that this determinant is divisible by 17 too.<div class="pair">${mini(P6)}</div>`,
    steps: [
      ['Adding 10⁴·column 1 + 10³·column 2 + 10²·column 3 + 10·column 4 to column 5 leaves <i>D</i> unchanged', 'adding multiples of other columns'],
      ['Column 5 now reads 20604, 53227, 25755, 20927, 78421', 'each row’s five digits as one number'],
      ['Every entry of column 5 is 17 times a whole number', 'all five numbers are divisible by 17'],
      ['<i>D</i> = 17·<i>D</i>′, with <i>D</i>′ a determinant of whole numbers', 'the common factor 17 taken out of column 5'],
      ['<i>D</i>′ is a whole number, so 17 divides <i>D</i>', '<i>D</i>′ is a sum of products of whole numbers']
    ],
    hint: 'Turn each row into the five-digit number it spells.',
    explain: 'Only multiples of other columns were added to column 5, so nothing changed. In fact this determinant is −952 = 17·(−56).'
  });
  const P7A = [[246, 427, 327], [1014, 543, 443], [-342, 721, 621]];
  kind({
    id: 'b14-p7a', sec: '1.4', type: 'boss', name: 'Big numbers', levels: 1,
    make() {
      return keypad({
        prompt: 'Find this determinant. The numbers are big on purpose: use Moves, not the six terms.', board: numBoard(P7A, { bars: 'det' }),
        fields: ['det'], answer: [-29400000],
        hint: 'Subtract column 3 from column 2. Then subtract row 1 from the other rows.',
        walk: () => [
          { html: 'Subtract column 3 from column 2: column 2 becomes 100, 100, 100. Take the 100 out in front.', board: numBoard([[246, 1, 327], [1014, 1, 443], [-342, 1, 621]], { bars: 'det' }) },
          { html: 'Subtract row 1 from rows 2 and 3. Column 2 is now 1, 0, 0.', board: numBoard([[246, 1, 327], [768, 0, 116], [-588, 0, 294]], { bars: 'det' }) },
          { html: 'Every term takes one element of column 2, and only the 1 is nonzero. Two terms use it: 768·1·294 with rows 2, 1, 3 in column order (one inversion, −), and −588·1·116 with rows 3, 1, 2 (two inversions, +).' },
          { html: 'Their sum is −225792 − 68208 = −294000.' },
          { html: 'So the determinant is 100 · (−294000) = −29400000.' }
        ]
      });
    }
  });

  // =====================================================================
  // §1.5 Cofactors and minors
  // =====================================================================
  const Mij = (i, j) => `<i>M</i><sub>${i}${j}</sub>`;
  const Aij = (i, j) => `<i>A</i><sub>${i}${j}</sub>`;
  const minorOf = (M, i, j) => M.filter((_, r) => r !== i).map(row => row.filter((_, c) => c !== j));
  const cofSign = (i, j) => ((i + j) % 2 ? -1 : 1);
  const checker = (n, circles) => ({ n, sym: true, cells: [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => cofSign(r, c) > 0 ? '+' : '−')), circles });
  const det2Text = m => `${par(m[0][0])}·${par(m[1][1])} − ${par(m[1][0])}·${par(m[0][1])} = ${neg(det(m))}`;
  const triProd = M => M.map((r, i) => par(r[i])).join('·');
  // A 3 × 3 determinant expanded along its first row, each element times its 2 × 2 minor, signs + − +.
  const exp3 = A => { const m = [0, 1, 2].map(c => det(subM(A, [1, 2], others(3, [c])))); return `${par(A[0][0])}·${par(m[0])} − ${par(A[0][1])}·${par(m[1])} + ${par(A[0][2])}·${par(m[2])} = ${neg(det(A))}`; };
  // How a determinant was found, for a walkthrough: the products for 2 × 2, row 1 expanded for 3 × 3.
  const detHow = A => A.length === 2 ? `Main diagonal minus the other: ${det2Text(A)}` : A.length === 3 ? `Expand along row 1: ${exp3(A)}` : `Reduce it to a triangle, as in §1.6: it comes to ${neg(det(A))}`;

  kind({
    id: 'cof-sign', sec: '1.5', type: 'gen', name: 'Sign of a cofactor', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = t.pick([[4, 5], [5, 6], [6]][level]), i = t.int(0, n - 1), j = t.int(0, n - 1), s = cofSign(i, j);
      return choice({
        prompt: `The cofactor of the circled element is ${Aij(i + 1, j + 1)} = ±${Mij(i + 1, j + 1)}. Which sign?`,
        board: symBoard(n, { circles: [[i, j]] }),
        options: ['+', '−'], correct: s > 0 ? 0 : 1, fixed: true, pm: true,
        hint: '(−1) to the power row + column: + when the row and column numbers add up to an even number.',
        walk: () => [
          { html: `A cofactor carries the sign (−1)<sup>row + column</sup>: + when row + column is even, − when it is odd. The circled element is in row ${i + 1}, column ${j + 1}.`, board: symBoard(n, { circles: [[i, j]] }) },
          { html: `${i + 1} + ${j + 1} = ${i + j + 2}, which is ${parity(i + j)}, so the sign is ${s > 0 ? '+' : '−'}. The signs make a checkerboard with + in the top-left corner.`, board: checker(n, [[i, j]]) }
        ]
      }, 1);
    }
  });

  kind({
    id: 'cofactor', sec: '1.5', type: 'gen', name: 'Minors and cofactors', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3;
      let M;
      if (level === 2) { M = randM(t, 4, -3, 5); M.forEach(r => r.forEach((_, c) => { if (t.r() < 0.4) r[c] = 0; })); }
      else M = randM(t, 3, -4, 6);
      const i = t.int(0, n - 1), j = t.int(0, n - 1), s = cofSign(i, j), mn = minorOf(M, i, j), m = det(mn);
      const askMinor = level === 0, want = askMinor ? m : s * m;
      const field = (askMinor ? 'M' : 'A') + (i + 1) + (j + 1);
      return keypad({
        prompt: askMinor
          ? `Find the minor ${Mij(i + 1, j + 1)} of the circled element: cross out its row and column and take the determinant of what is left.`
          : `Find the cofactor ${Aij(i + 1, j + 1)} of the circled element.`,
        board: numBoard(M, { bars: 'det', circles: [[i, j]] }),
        fields: [field], answer: [want],
        hint: askMinor ? `Cross out row ${i + 1} and column ${j + 1}. What is left is a 2 × 2 determinant.` : 'Cross out its row and column, take the determinant of what is left, then multiply by (−1) to the power row + column.',
        diagnose: x => !askMinor && s < 0 && x[0] === m && m !== 0 ? `That is the minor. The cofactor is (−1)<sup>${i + 1}+${j + 1}</sup> times it, which flips the sign here.` : x[0] === -want && want !== 0 ? 'The sign is off.' : '',
        walk: () => {
          const out = [{ html: `Cross out row ${i + 1} and column ${j + 1}.`, board: numBoard(M, { bars: 'det', circles: [[i, j]], dim: { r: i, c: j } }) }];
          out.push({ html: `${Mij(i + 1, j + 1)} = ${n === 3 ? det2Text(mn) : neg(m)}`, board: numBoard(mn, { bars: 'det' }) });
          if (n === 4) out.push(...detWalk(mn));
          if (!askMinor) out.push({ html: `${Aij(i + 1, j + 1)} = (−1)<sup>${i + 1}+${j + 1}</sup>${Mij(i + 1, j + 1)} = ${s > 0 ? '' : '−'}${par(m)} = ${neg(want)}` });
          return out;
        }
      });
    }
  });

  kind({
    id: 'expand', sec: '1.5', type: 'gen', name: 'Expand along a line', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, byRow = t.r() < 0.5, line = t.int(0, n - 1);
      const zeros = level === 0 ? 2 : level === 1 ? 1 : 3;
      let M, D;
      do {
        M = randM(t, n, -3, 5);
        if (level === 2) M.forEach(r => r.forEach((_, c) => { if (t.r() < 0.3) r[c] = 0; })); // zeros inside the 3 × 3 minor too
        const at = t.shuffle([...Array(n).keys()]);
        for (let k = 0; k < n; k++) { const [r, c] = byRow ? [line, at[k]] : [at[k], line]; M[r][c] = k < zeros ? 0 : t.nz(-4, 5); }
        D = det(M);
      } while (D === 0 && t.r() < 0.8);
      const cells = [...Array(n).keys()].map(k => byRow ? [line, k] : [k, line]).filter(([r, c]) => M[r][c] !== 0);
      const parts = cells.map(([r, c]) => ({ r, c, v: M[r][c], s: cofSign(r, c), m: det(minorOf(M, r, c)) }));
      const lineName = (byRow ? 'row ' : 'column ') + (line + 1);
      return keypad({
        prompt: 'Find the determinant by expanding along a row or column.', board: numBoard(M, { bars: 'det', scratch: true }),
        fields: ['det'], answer: [D],
        hint: 'Expand along the row or column with the most zeros: a 0 wipes out its whole term of the expansion.',
        diagnose: x => x[0] === -D && D !== 0 ? 'A sign is off. Each cofactor carries (−1) to the power row + column: check the checkerboard.' : '',
        walk: () => {
          const out = [{ html: `${lineName[0].toUpperCase() + lineName.slice(1)} has ${plural(n - cells.length, 'zero')}, so expand along it. Only the circled elements count.`, board: numBoard(M, { bars: 'det', circles: cells }) }];
          parts.forEach(p => out.push({ html: `${par(p.v)} at row ${p.r + 1}, column ${p.c + 1}: sign ${p.s > 0 ? '+' : '−'}, minor ${n === 3 ? det2Text(minorOf(M, p.r, p.c)) : neg(p.m)}. Term: ${p.s > 0 ? '' : '−'}${par(p.v)}·${par(p.m)} = ${neg(p.s * p.v * p.m)}.`, board: numBoard(minorOf(M, p.r, p.c), { bars: 'det' }) }));
          out.push({ html: `Sum: ${parts.map(p => neg(p.s * p.v * p.m)).join(' + ').replace(/\+ −/g, '− ')} = ${neg(D)}.` });
          return out;
        }
      });
    }
  });

  kind({
    id: 'triangular', sec: '1.5', type: 'gen', name: 'Triangular determinants', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 1 ? 5 : 4;
      const U = [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => c === r ? t.pick(level === 0 ? [1, 2, 3, -1] : [1, -1, 2, -2, 3]) : (level === 0 ? c < r : c > r) ? t.int(-5, 6) : 0));
      let M = U, swap = null;
      if (level === 2) { swap = two(t, n).sort(); M = copyM(U); [M[swap[0]], M[swap[1]]] = [M[swap[1]], M[swap[0]]]; }
      const P = U.reduce((s, r, i) => s * r[i], 1), D = swap ? -P : P;
      return keypad({
        prompt: 'Find the determinant.', board: numBoard(M, { bars: 'det' }),
        fields: ['det'], answer: [D],
        hint: 'If everything on one side of the diagonal is 0, only the diagonal term survives. If a swap of two rows would make it so, the swap flips the sign.',
        diagnose: x => swap && x[0] === P ? `It is triangular only after swapping rows ${swap[0] + 1} and ${swap[1] + 1}, and that swap flips the sign.` : '',
        walk: () => {
          const out = [];
          if (swap) out.push({ html: `Swap rows ${swap[0] + 1} and ${swap[1] + 1}: now it is triangular, and the sign flips.`, board: numBoard(U, { bars: 'det' }) });
          const along = level === 0 ? 'first row' : 'first column';
          out.push({ html: `Everything ${level === 0 ? 'above' : 'below'} the diagonal is 0. Expand along the ${along}: its only entry that isn’t 0 is ${neg(U[0][0])}, so the determinant is ${par(U[0][0])} times the smaller determinant left over.`, board: numBoard(U, { bars: 'det', circles: [[0, 0]] }) });
          out.push({ html: `That smaller one is triangular too, so doing it again and again leaves the product of the diagonal: ${triProd(U)} = ${neg(P)}.${swap ? ` With the swap’s sign flip: ${neg(D)}.` : ''}`, board: numBoard(U, { bars: 'det', circles: U.map((_, k) => [k, k]) }) });
          return out;
        }
      });
    }
  });

  // Reduce with Moves until triangular, then multiply the diagonal.
  kind({
    id: 'row-reduce', sec: '1.5', type: 'gen', name: 'Reduce, then multiply', levels: 4,
    make(level, seed) {
      // Level 4 is order 5 with many zeros already in place: a few well-chosen Moves finish it.
      const t = tools(seed), n = level === 3 ? 5 : level === 2 ? 4 : 3, big = level === 3;
      let M, U, L, sw;
      for (;;) {
        U = [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => c < r ? 0 : c === r ? t.pick(big ? [1, -1, 2, -2, 1, -1] : [1, 2, -1, 3, -2]) : big && t.r() < 0.5 ? 0 : t.int(-2, 2)));
        L = [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => c > r ? 0 : c === r ? 1 : big ? (t.r() < 0.35 ? t.pick([1, -1, 2, -2]) : 0) : t.int(-2, 2)));
        sw = level === 1 || (big && t.r() < 0.4) ? t.int(1, n - 1) : 0;
        if (sw) L[sw][0] = 0;
        const LU = L.map(row => U[0].map((_, c) => row.reduce((s, v, k) => s + v * U[k][c], 0)));
        M = copyM(LU); if (sw) [M[0], M[sw]] = [M[sw], M[0]];
        const moves = L.flat().filter((v, k) => v !== 0 && k % n < Math.floor(k / n)).length;
        if (Math.max(...M.flat().map(Math.abs)) <= 12 && moves >= (big ? 4 : 1)) break;
      }
      const sol = [];
      if (sw) sol.push({ type: 'swap', i: 0, j: sw });
      for (let c = 0; c < n; c++) for (let r = c + 1; r < n; r++) if (L[r][c]) sol.push({ type: 'add', from: c, to: r, k: -L[r][c] });
      const P = U.reduce((s, r, i) => s * r[i], 1), D = sw ? -P : P;
      return {
        prompt: 'Use Moves to make zeros below the diagonal, then give the determinant.',
        input: { type: 'rows', M, goal: 'det', fields: ['det'] }, data: { M },
        hint: 'Use the top-left entry to clear the entries below it, then move to the next column. Adding never changes the determinant; a swap flips its sign. Then multiply the diagonal.',
        check(ans) {
          const ok = ans.vals[0] === D;
          return { ok, why: ok ? '' : ans.vals[0] === -D ? 'Check your swaps: each one flips the sign.' : '' };
        },
        answerHTML: `det = ${neg(D)}`, solution: { moves: sol, vals: [D] },
        walk: () => movesWalk(M, sol, (cur, f) => `Triangular. The diagonal gives ${triProd(cur)} = ${neg(P)}${sw ? `, and the one swap flips it: ${neg(D)}` : ''}.`)
      };
    }
  });

  concept({
    id: 'c15-alien', sec: '1.5', name: 'Mismatched cofactors',
    prompt: 'Multiply each element of row 1 by the cofactor of the element below it in row 2, and add up. What do you get?',
    options: ['0', 'The determinant', 'Minus the determinant', 'The minor <i>M</i><sub>12</sub>'], correct: 0,
    explain: 'That sum is the expansion along row 2 of the determinant whose row 2 has been replaced by row 1. It has two equal rows, so it is 0.'
  });
  concept({
    id: 'c15-six', sec: '1.5', name: 'How many expansions',
    prompt: 'In how many ways can you expand a determinant of order 3 along a single row or column?',
    options: ['6', '3', '9', '2'], correct: 0,
    explain: 'You may expand along any row or any column. Order 3 has 3 rows and 3 columns: 3 + 3 = 6 ways, and all six give the same value.'
  });
  concept({
    id: 'c15-own', sec: '1.5', name: 'What a cofactor ignores',
    prompt: `Does the cofactor ${Aij('<i>i</i>', '<i>j</i>')} depend on the elements of row <i>i</i>?`,
    options: ['No: it uses only the other rows and columns', 'Yes, on the whole of row <i>i</i>', 'Only on <i>a<sub>ij</sub></i> itself', 'Only on whether the elements of row <i>i</i> are positive or negative'], correct: 0,
    explain: `${Aij('<i>i</i>', '<i>j</i>')} = ±${Mij('<i>i</i>', '<i>j</i>')}, and the minor is what is left after crossing out row <i>i</i> and column <i>j</i>. The ± comes from the place (<i>i</i>, <i>j</i>), not from the elements. That is why the expansion stays true when row <i>i</i> is replaced by other numbers.`
  });
  proofOrder({
    id: 'p15-sign', sec: '1.5', name: 'Cofactor from minor',
    prompt: `Put the lines in order to prove ${Aij('<i>i</i>', '<i>j</i>')} = (−1)<sup><i>i</i>+<i>j</i></sup>${Mij('<i>i</i>', '<i>j</i>')}.`,
    steps: [
      [`Each term of <i>D</i> containing ${a(1, 1)} is ${a(1, 1)} times a term of ${Mij(1, 1)}`, 'cross out row 1 and column 1'],
      [`${Aij(1, 1)} = ${Mij(1, 1)}`, `${a(1, 1)} makes no negative-slope segment with the other factors, so no term changes sign`],
      [`${a('<i>i</i>', '<i>j</i>')} reaches the top-left corner in <i>i</i> − 1 neighbour row swaps and <i>j</i> − 1 neighbour column swaps`, 'move it up, then left'],
      ['The determinant is multiplied by (−1)<sup><i>i</i>+<i>j</i>−2</sup> = (−1)<sup><i>i</i>+<i>j</i></sup>, and the other rows and columns keep their order', 'each neighbour swap changes the sign'],
      [`${Aij('<i>i</i>', '<i>j</i>')} = (−1)<sup><i>i</i>+<i>j</i></sup>${Mij('<i>i</i>', '<i>j</i>')}`, `the corner minor is now ${Mij('<i>i</i>', '<i>j</i>')}, and a corner cofactor equals its minor`]
    ],
    hint: 'Prove the corner case first, then bring any element to the corner.',
    explain: 'The corner is easy because nothing slopes down to it; every other place costs one sign change per neighbour swap.'
  });
  proofNext({
    id: 'p15-alien', sec: '1.5', name: 'Why the mismatched sum is 0',
    prompt: `Claim: <i>a</i><sub>1<i>k</i></sub>${Aij(1, '<i>j</i>')} + ⋯ + <i>a</i><sub><i>nk</i></sub>${Aij('<i>n</i>', '<i>j</i>')} = 0 for <i>k</i> ≠ <i>j</i>. So far:${sofar([[`<i>D</i> = <i>a</i><sub>1<i>j</i></sub>${Aij(1, '<i>j</i>')} + ⋯ + <i>a<sub>nj</sub></i>${Aij('<i>n</i>', '<i>j</i>')}`, 'expand along column <i>j</i>'], ['No cofactor in this expansion uses column <i>j</i>', 'a cofactor is ± the minor without its own row and column'], ['The expansion stays true whatever numbers stand in column <i>j</i>', 'they appear only as the <i>a</i>’s on the right']])}Which line comes next?`,
    options: [['With column <i>k</i> copied into column <i>j</i>, the left side of the expansion is 0 and the right side is the sum in the claim', 'two equal columns'], ['With zeros in column <i>j</i>, both sides of the expansion are 0', 'a column of zeros'], ['Swapping columns <i>j</i> and <i>k</i> changes the sign of the sum, so it is 0', 'a column swap changes the sign']],
    correct: 0, explain: 'The identity holds whatever sits in column <i>j</i>; choosing a copy of column <i>k</i> makes the determinant vanish.'
  });
  proofLine({
    id: 'p15-tri', sec: '1.5', name: 'The triangular determinant',
    prompt: 'This proof that a triangular determinant (zeros above the diagonal) is the product of its diagonal has one wrong line. Tap it.',
    lines: [
      [`Row 1 is ${a(1, 1)}, 0, …, 0`, 'zeros above the diagonal'],
      [`<i>D<sub>n</sub></i> = ${a(1, 1)}${Aij(1, 1)}`, 'expand along row 1; its other elements are 0'],
      [`${Mij(1, 1)} = <i>D</i><sub><i>n</i>−1</sub>, a triangular determinant of order <i>n</i> − 1`, 'crossing out row 1 and column 1 keeps the zeros above the diagonal'],
      [`<i>D<sub>n</sub></i> = −${a(1, 1)}<i>D</i><sub><i>n</i>−1</sub>`, `${Aij(1, 1)} = −${Mij(1, 1)}, from the sign of the cofactor`],
      [`<i>D<sub>n</sub></i> = ${a(1, 1)}${a(2, 2)}⋯<i>a<sub>nn</sub></i>`, 'expand <i>D</i><sub><i>n</i>−1</sub> the same way, down to order 1']
    ],
    wrong: 3, hint: 'What is (−1)^(1+1)?',
    explain: `The cofactor of a corner element has sign (−1)<sup>1+1</sup> = +1, so no sign ever appears.`
  });

  // ---------- a letter in the matrix: find the value that makes D = 0 ----------
  // A cell is a number, or { c } for the letter plus c. D is then a polynomial in the letter of degree at most 2.
  const pent = (c, L) => c === 0 ? L : `${L} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`;
  const atP = (T, v) => T.map(r => r.map(e => typeof e === 'object' ? v + e.c : e));
  const polyOf = T => { const d0 = det(atP(T, 0)), d1 = det(atP(T, 1)), dm = det(atP(T, -1)); return [(d1 + dm) / 2 - d0, (d1 - dm) / 2, d0]; };
  function polyText([A, B, C], L) {
    const parts = [];
    if (A) parts.push([A, L + '²']);
    if (B) parts.push([B, L]);
    if (C || !parts.length) parts.push([C, '']);
    return parts.map(([k, u], i) => (i ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + (Math.abs(k) === 1 && u ? '' : Math.abs(k)) + u).join('');
  }
  const factorText = (A, rs, L) => (A === 1 ? '' : A === -1 ? '−' : neg(A)) + rs.map(r => r === 0 ? L : `(${pent(-r, L)})`).join('');
  function intRoots([A, B, C]) {
    if (A === 0) return B !== 0 && C % B === 0 ? [-C / B || 0] : [];
    const disc = B * B - 4 * A * C, s = Math.round(Math.sqrt(Math.max(disc, 0)));
    if (disc <= 0 || s * s !== disc || (-B - s) % (2 * A) || (-B + s) % (2 * A)) return [];
    return [(-B - s) / (2 * A), (-B + s) / (2 * A)].sort((x, y) => x - y);
  }
  const letterCells = (T, L) => T.map(r => r.map(e => typeof e === 'object' ? pent(e.c, L) : neg(e)));
  // Check typed values against the roots: one value, or two different ones in either order.
  function rootTest(roots, D, L, what) {
    return ans => {
      const bad = ans.find(v => !roots.includes(v));
      if (bad !== undefined) return { ok: false, why: `With ${L} = ${neg(bad)}, ${what} = ${neg(D(bad))}, not 0.` };
      if (roots.length === 2 && ans[0] === ans[1]) return { ok: false, why: `That is one of the values. There is a second.` };
      return { ok: true, why: '' };
    };
  }
  // Place the letter: in one line (a linear D) or in two cells off each other's row and column (a quadratic D).
  function placeLetter(t, n, level) {
    if (level < 2) {
      const byRow = t.r() < 0.5, l = t.int(0, n - 1), k = level === 0 ? 1 : t.int(2, Math.min(3, n));
      return { line: { byRow, l }, at: t.shuffle([...Array(n).keys()]).slice(0, k).map(p => byRow ? [l, p] : [p, l]) };
    }
    const [r1, r2] = two(t, n), c1 = t.int(0, n - 1), c2 = t.pick(others(n, [c1]));
    return { line: null, at: [[r1, c1], [r2, c2]] };
  }
  function letterPuzzle(t, n, level, lo, hi) {
    for (;;) {
      const { line, at } = placeLetter(t, n, level), T = randM(t, n, lo, hi);
      at.forEach(([r, c]) => { T[r][c] = { c: level === 0 ? 0 : t.int(-3, 3) }; });
      const P = polyOf(T), roots = intRoots(P);
      const ok = level < 2 ? P[0] === 0 && roots.length === 1 : P[0] !== 0 && roots.length === 2;
      if (ok && roots.every(v => v !== 0 && Math.abs(v) <= 8)) return { T, at, line, P, roots };
    }
  }
  // "D = (x + 2)·(−3) + 4·5 + …": the expansion along the line that holds the letter.
  function lineExpansion(T, line, L) {
    const n = T.length;
    return [...Array(n).keys()].map(p => {
      const [r, c] = line.byRow ? [line.l, p] : [p, line.l], e = T[r][c];
      const A = cofSign(r, c) * det(minorOf(atP(T, 0), r, c));
      return `${typeof e === 'object' ? (e.c ? `(${pent(e.c, L)})` : L) : par(e)} · ${par(A)}`;
    }).join(' + ');
  }

  kind({
    id: 'det-param', sec: '1.5', type: 'gen', name: 'Find x', levels: 3,
    make(level, seed) {
      const t = tools(seed), L = '<i>x</i>', { T, at, line, P, roots } = letterPuzzle(t, 3, level, -3, 4);
      const D = v => det(atP(T, v)), board = { n: 3, cells: letterCells(T, L), bars: 'det', circles: at };
      return keypad({
        prompt: level < 2 ? `For which ${L} is this determinant 0?` : `For which two values of ${L} is this determinant 0?`,
        board, fields: roots.map(() => 'x'), answer: roots,
        answerHTML: roots.map(r => `${L} = ${neg(r)}`).join(' or '),
        test: rootTest(roots, D, L, '<i>D</i>'),
        hint: level < 2 ? `Expand along the ${line.byRow ? 'row' : 'column'} that holds ${L}. Its cofactors are plain numbers.` : `Expand along a row and keep ${L} as a letter. You get a quadratic: factor it.`,
        walk: () => level < 2 ? [
          { html: `Expand along ${line.byRow ? 'row' : 'column'} ${line.l + 1}:${show(`<i>D</i> = ${lineExpansion(T, line, L)} = ${polyText(P, L)}`)}`, board },
          { html: `<i>D</i> = 0 when ${L} = ${neg(roots[0])}.` }
        ] : [
          { html: `With ${L} kept as a letter:${show(`<i>D</i> = ${polyText(P, L)} = ${factorText(P[0], roots, L)}`)}`, board },
          { html: `<i>D</i> = 0 when ${L} = ${neg(roots[0])} or ${L} = ${neg(roots[1])}.` }
        ],
        data: { T }
      });
    }
  });

  kind({
    id: 'b15-vander', sec: '1.5', type: 'boss', name: 'The Vandermonde determinant', levels: 1,
    make(level, seed) {
      const t = tools(seed), xs = t.shuffle([-2, -1, 0, 1, 2, 3, 4]).slice(0, 4).sort((p, q) => p - q);
      const M = [0, 1, 2, 3].map(e => xs.map(x => x ** e));
      const diffs = []; for (let m = 1; m < 4; m++) for (let i = 0; i < m; i++) diffs.push(xs[m] - xs[i]);
      const W = diffs.reduce((s, d) => s * d, 1);
      return keypad({
        prompt: `Each column is 1, <i>x</i>, <i>x</i>², <i>x</i>³ for <i>x</i> = ${xs.map(neg).join(', ')}. Find the determinant.`, board: numBoard(M, { bars: 'det' }),
        fields: ['det'], answer: [W],
        hint: 'If two of the x were equal, two columns would be equal. So every difference of two x is a factor.',
        walk: () => [
          { html: 'If two of the <i>x</i> were equal, two columns would be equal and the determinant 0. So it is divisible by every difference <i>x<sub>m</sub></i> − <i>x<sub>i</sub></i>, and it is exactly their product, later minus earlier.' },
          { html: `${[...Array(3)].map((_, m) => [...Array(m + 1)].map((_, i) => `(${neg(xs[m + 1])} − ${par(xs[i])})`).join('')).join('')} = ${diffs.map(par).join('·')} = ${neg(W)}` }
        ]
      });
    }
  });
  const P7B = [[2, 1, 1, 1, 1], [1, 3, 1, 1, 1], [1, 1, 4, 1, 1], [1, 1, 1, 5, 1], [1, 1, 1, 1, 6]];
  kind({
    id: 'b15-p7b', sec: '1.5', type: 'boss', name: 'Big numbers again', levels: 1,
    make() {
      return keypad({
        prompt: 'Find this determinant.', board: numBoard(P7B, { bars: 'det' }),
        fields: ['det'], answer: [394],
        hint: 'Subtract row 1 from every other row. Then clear column 1 using the other columns.',
        walk: () => [
          { html: 'Subtract row 1 from rows 2 to 5. Each of those rows is now −1, then one nonzero entry on the diagonal.', board: numBoard([[2, 1, 1, 1, 1], [-1, 2, 0, 0, 0], [-1, 0, 3, 0, 0], [-1, 0, 0, 4, 0], [-1, 0, 0, 0, 5]], { bars: 'det' }) },
          { html: 'Add ½ of column 2, ⅓ of column 3, ¼ of column 4 and ⅕ of column 5 to column 1. The −1s become 0, and the top-left entry becomes 2 + ½ + ⅓ + ¼ + ⅕ = 197/60.' },
          { html: 'Now it is triangular: (197/60)·2·3·4·5 = 197·2 = 394.' }
        ]
      });
    }
  });
  kind({
    id: 'b15-p8', sec: '1.5', type: 'boss', name: 'A polynomial determinant', levels: 1,
    make(level, seed) {
      const x2 = '<i>x</i>²';
      return choice({
        prompt: `Find <i>P</i>(<i>x</i>), the determinant below.`,
        board: { n: 4, sym: true, cells: [['1', '1', '2', '3'], ['1', `2−${x2}`, '2', '3'], ['2', '3', '1', '5'], ['2', '3', '1', `9−${x2}`]], bars: 'det' },
        options: [`−3(${x2} − 1)(${x2} − 4)`, `3(${x2} − 1)(${x2} − 4)`, `−3(${x2} − 1)(${x2} − 9)`, `(${x2} − 1)(${x2} − 4)`], correct: 0,
        hint: 'For which x do two rows become equal?',
        walk: () => [
          { html: `When ${x2} = 1, rows 1 and 2 are equal, so <i>P</i>(±1) = 0.` },
          { html: `When ${x2} = 4, 9 − ${x2} = 5 and rows 3 and 4 are equal, so <i>P</i>(±2) = 0.` },
          { html: `<i>x</i> appears only in two diagonal entries, so <i>P</i> has degree 4 and <i>P</i> = <i>c</i>(${x2} − 1)(${x2} − 4). The <i>x</i>⁴ part comes from (2 − ${x2})(9 − ${x2}) times the minor left by rows and columns 1 and 3:<div class="pair">${mini([[1, 2], [2, 1]])}<span>= −3</span></div>So <i>c</i> = −3.` }
        ]
      }, seed);
    }
  });

  // =====================================================================
  // §1.6 Practical evaluation
  // =====================================================================
  const subM = (M, rs, cs) => rs.map(r => cs.map(c => M[r][c]));
  const others = (n, xs) => [...Array(n).keys()].filter(i => !xs.includes(i));
  const sortN = xs => xs.slice().sort((p, q) => p - q);

  kind({
    id: 'multiplier', sec: '1.6', type: 'gen', name: 'The multiplier', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, byCol = level === 2;
      const M = randM(t, n, -4, 6), [p, q] = two(t, n), line = t.int(0, n - 1);
      const piv = level === 0 ? t.pick([1, -1]) : t.pick([1, -1, 2, -2, 3, -3]);
      const k = t.nz(-4, 4), tgt = -k * piv; // tgt + k·piv = 0
      const P = byCol ? [line, p] : [p, line], Q = byCol ? [line, q] : [q, line];
      M[P[0]][P[1]] = piv; M[Q[0]][Q[1]] = tgt;
      const what = byCol ? 'column' : 'row', W = byCol ? 'C' : 'R';
      const after = byCol ? M.map(r => r.map((v, c) => c === q ? v + k * r[p] : v)) : M.map((r, i) => i === q ? r.map((v, c) => v + k * M[p][c]) : r.slice());
      return keypad({
        prompt: `Add <i>k</i> times ${what} ${p + 1} to ${what} ${q + 1} so that the circled ${neg(tgt)} in ${what} ${q + 1} becomes 0. What is <i>k</i>?`,
        board: numBoard(M, { bars: 'det', circles: [P, Q] }),
        fields: ['k'], answer: [k],
        hint: `The ${neg(tgt)} becomes ${neg(tgt)} + <i>k</i>·${par(piv)}. Which <i>k</i> makes that 0?`,
        diagnose: x => x[0] === -k ? 'The sign is off: the two numbers have to cancel.' : '',
        walk: () => [
          { html: `Adding <i>k</i> times ${what} ${p + 1} to ${what} ${q + 1} adds <i>k</i> times each entry of ${what} ${p + 1} to the matching entry of ${what} ${q + 1}. So the circled ${neg(tgt)} becomes ${neg(tgt)} + <i>k</i>·${par(piv)}, where ${neg(piv)} is the circled entry of ${what} ${p + 1}.`, board: numBoard(M, { bars: 'det', circles: [P, Q] }) },
          { html: `For it to become 0: ${neg(tgt)} + <i>k</i>·${par(piv)} = 0, so <i>k</i>·${par(piv)} = ${neg(-tgt)} and <i>k</i> = ${neg(-tgt)} ÷ ${par(piv)} = ${neg(k)}.` },
          { html: `Check: after ${W}${q + 1} ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k) + '·'}${W}${p + 1} the entry is 0. Adding a multiple of one ${what} to another never changes the determinant.`, board: numBoard(after, { bars: 'det', circles: [Q] }) }
        ]
      });
    }
  });

  // Clear one column down to a single ±1 with Moves, then expand along it.
  kind({
    id: 'clear-expand', sec: '1.6', type: 'gen', name: 'Clear a column, then expand', levels: 4,
    make(level, seed) {
      const t = tools(seed), n = level === 0 ? 3 : level === 3 ? 5 : 4;
      let M, p, c;
      // Level 4: build the cleared matrix first, with a second column of one element hidden in what is left,
      // then undo the clearing by adding multiples of the pivot row to the other rows.
      if (level === 3) for (;;) {
        const C = randM(t, n, -3, 4); p = t.int(0, n - 1); c = t.int(0, n - 1);
        C[p][c] = t.pick([1, -1]);
        const r2 = t.pick(others(n, [p])), c2 = t.pick(others(n, [c]));
        others(n, [p]).forEach(r => { C[r][c] = 0; C[r][c2] = r === r2 ? t.pick([1, -1, 2, -2]) : 0; });
        const ks = others(n, [p]).map(() => t.r() < 0.75 ? t.nz(-2, 2) : 0);
        if (ks.filter(k => k).length < 3) continue;
        M = C.map((row, r) => r === p ? row.slice() : row.map((v, j) => v + ks[others(n, [p]).indexOf(r)] * C[p][j] * C[p][c]));
        if (det(M) !== 0 && Math.max(...M.flat().map(Math.abs)) <= 12) break;
      }
      else for (;;) {
        M = randM(t, n, -3, 4); p = t.int(0, n - 1); c = t.int(0, n - 1);
        M[p][c] = t.pick([1, -1]);
        if (level === 1) M[t.pick(others(n, [p]))][c] = 0;
        const rest = others(n, [p]).filter(r => M[r][c] !== 0).length;
        if (rest >= (level === 0 ? 1 : 2) && det(M) !== 0) break;
      }
      const D = det(M), piv = M[p][c];
      const sol = others(n, [p]).filter(r => M[r][c] !== 0).map(r => ({ type: 'add', from: p, to: r, k: -M[r][c] * piv }));
      return {
        prompt: 'Use Moves to clear a column down to one element, then give the determinant.',
        input: { type: 'rows', M, goal: 'det', fields: ['det'] }, data: { M },
        hint: `Column ${c + 1} has a ${neg(piv)} in row ${p + 1}. Use that row to make the rest of column ${c + 1} zero, then expand along the column.${level === 3 ? ' In the order-4 minor that is left, look for a column with one element.' : ''}`,
        check(ans) {
          const ok = ans.vals[0] === D;
          return { ok, why: ok ? '' : ans.vals[0] === -D ? 'A sign is off: the last element carries (−1) to the power row + column.' : '' };
        },
        answerHTML: `det = ${neg(D)}`, solution: { moves: sol, vals: [D] },
        walk: () => movesWalk(M, sol, cur => {
          const mn = minorOf(cur, p, c), m = det(mn), s = cofSign(p, c);
          let inner = '';
          if (level === 3) {
            const j = mn[0].findIndex((_, k) => mn.filter(r => r[k] !== 0).length === 1), i = mn.findIndex(r => r[j] !== 0), e = mn[i][j];
            const m3 = det(minorOf(mn, i, j));
            inner = `In it, column ${j + 1} has only the ${neg(e)} in row ${i + 1}:<div class="pair"><span>${Mij(p + 1, c + 1)} = ${par(e)}·(−1)<sup>${i + 1}+${j + 1}</sup>·</span>${mini(minorOf(mn, i, j))}<span>= ${par(e)}·${cofSign(i, j) > 0 ? '' : '(−1)·'}${par(m3)} = ${neg(m)}</span></div>`;
          }
          return `Column ${c + 1} is now 0 except the ${neg(piv)} in row ${p + 1}, so <i>D</i> = ${neg(piv)}·(−1)<sup>${p + 1}+${c + 1}</sup>·${Mij(p + 1, c + 1)}:<div class="pair">${mini(mn)}${level === 3 ? '' : `<span>= ${neg(m)}</span>`}</div>${inner}<i>D</i> = ${neg(piv)}·${s > 0 ? '' : '(−1)·'}${par(m)} = ${neg(D)}.`;
        })
      };
    }
  });

  concept({
    id: 'c16-pivot', sec: '1.6', name: 'The best pivot',
    prompt: 'You will clear a column by hand, adding whole-number multiples of one row to the others. Which element of the column makes the best pivot?',
    options: ['A 1 or a −1', 'The largest element', 'The element on the diagonal', 'Any element: it makes no difference'], correct: 0,
    explain: 'To clear an entry <i>b</i> with a pivot <i>p</i>, you add −<i>b</i>/<i>p</i> times the pivot’s row. With <i>p</i> = ±1 that is always a whole number, so no fractions appear.'
  });
  concept({
    id: 'c16-work', sec: '1.6', name: 'Why clear first',
    prompt: 'A determinant of order 5 has 120 terms. After clearing one column down to a single element, how many terms are left to work out?',
    options: ['24: one determinant of order 4', '120: the value did not change, so neither did the work', '96', '5 determinants of order 4, so 120'], correct: 0,
    explain: 'Expanding along the cleared column leaves one element times its cofactor: a determinant of order 4, with 4! = 24 terms. Clear again and it drops to 3! = 6.'
  });
  proofOrder({
    id: 'p16-method', sec: '1.6', name: 'Clear, then expand',
    prompt: 'Put the lines of the clear-then-expand method in order.',
    steps: [
      [`${a('<i>i</i>', '<i>k</i>')} ≠ 0`, 'pick a nonzero element in row <i>i</i>'],
      [`Column <i>j</i> becomes column <i>j</i> − λ·column <i>k</i>, with λ = ${a('<i>i</i>', '<i>j</i>')}/${a('<i>i</i>', '<i>k</i>')}`, `for another nonzero ${a('<i>i</i>', '<i>j</i>')} in row <i>i</i>`],
      ['<i>D</i> is unchanged, and row <i>i</i> has 0 in column <i>j</i>', `a Move, and ${a('<i>i</i>', '<i>j</i>')} − λ${a('<i>i</i>', '<i>k</i>')} = 0`],
      [`${a('<i>i</i>', '<i>k</i>')} is the only nonzero element of row <i>i</i>`, 'clear each other nonzero element the same way'],
      [`<i>D</i> = ${a('<i>i</i>', '<i>k</i>')}${Aij('<i>i</i>', '<i>k</i>')}, and ${Aij('<i>i</i>', '<i>k</i>')} has order <i>n</i> − 1`, 'expand along row <i>i</i>']
    ],
    hint: 'Choose the element first; expand last.',
    explain: 'Each Move puts one more zero in the row without changing <i>D</i>. Once one element is left, the expansion has a single term.'
  });
  proofLine({
    id: 'p16-slip', sec: '1.6', name: 'A slip in the working',
    prompt: 'This working for an order-five determinant has one wrong line. Tap it.',
    lines: [
      ['After R2 + 3·R5 and R4 − 4·R5, <i>D</i> is unchanged', 'adding multiples of one row to another'],
      ['Column 3 has one nonzero element, −1, in row 5', 'the two Moves cleared the rest of it'],
      [`<i>D</i> = (−1)<sup>5+3</sup>·(−1)·<i>M</i><sub>53</sub> = −<i>M</i><sub>53</sub>`, 'expand along column 3'],
      ['After R1 + 2·R2, <i>M</i><sub>53</sub> is doubled', 'twice a row was added'],
      ['The common factor 2 of one row comes out in front of <i>M</i><sub>53</sub>', 'a common factor comes out in front']
    ],
    wrong: 3, hint: 'Which Moves never change a determinant?',
    explain: 'Adding a multiple of one row to another never changes the determinant, whatever the multiple. Only multiplying a row by a number does.'
  });

  const E162 = [[-2, 5, 0, -1, 3], [1, 0, 3, 7, -2], [3, -1, 0, 5, -5], [2, 6, -4, 1, 2], [0, -3, -1, 2, 3]];
  kind({
    id: 'diag-const', sec: '1.6', type: 'gen', name: 'x on the diagonal', levels: 3,
    make(level, seed) {
      // x on the diagonal and a everywhere else: D = (x + (n − 1)a)(x − a)^(n − 1).
      const t = tools(seed), n = level === 0 ? 3 : level === 1 ? t.pick([4, 5]) : t.pick([3, 4, 5]), L = '<i>x</i>';
      let x, a;
      do { a = level === 2 ? t.nz(-3, 3) : t.pick([1, 2, -1, 3, -2]); x = level === 2 ? 0 : a + t.pick(level === 0 ? [1, 2, 3, -1, -2] : [1, 2, -1, -2]); } while (level < 2 && x + (n - 1) * a === 0);
      const sum = `${L} + ${n - 1}·${par(a)} = ${pent((n - 1) * a, L)}`, clear = `${a < 0 ? 'Add' : 'Subtract'} ${Math.abs(a)} times row 1 ${a < 0 ? 'to' : 'from'} each other row`, form = `(${L} + ${n - 1}<i>a</i>)(${L} − <i>a</i>)<sup>${n - 1}</sup>`;
      if (level === 2) {
        const roots = [a, -(n - 1) * a].sort((u, v) => u - v);
        const T = [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => r === c ? { c: 0 } : a)), D = v => det(atP(T, v));
        const board = { n, cells: letterCells(T, L), bars: 'det' };
        return keypad({
          prompt: `For which two values of ${L} is this determinant 0?`, board, fields: ['x', 'x'], answer: roots,
          answerHTML: roots.map(r => `${L} = ${neg(r)}`).join(' or '),
          test: rootTest(roots, D, L, '<i>D</i>'),
          hint: 'Every row has the same sum. Add every row to row 1 and take that sum out in front.',
          walk: () => [
            { html: `Every row adds up to ${sum}. Add every row to row 1, then take ${pent((n - 1) * a, L)} out in front, leaving a row of 1s.`, board },
            { html: `${clear}: they become 0 off the diagonal and ${pent(-a, L)} on it. So <i>D</i> = (${pent((n - 1) * a, L)})(${pent(-a, L)})<sup>${n - 1}</sup>.` },
            { html: `<i>D</i> = 0 when ${L} = ${neg(-(n - 1) * a)} or ${L} = ${neg(a)}.` }
          ],
          data: { T }
        });
      }
      const M = [...Array(n)].map((_, r) => [...Array(n)].map((_, c) => r === c ? x : a)), top = x + (n - 1) * a, D = top * (x - a) ** (n - 1);
      return keypad({
        prompt: 'Find the determinant.', board: numBoard(M, { bars: 'det' }), fields: ['det'], answer: [D],
        hint: 'Every row has the same sum. Add every row to row 1 and take that sum out in front.',
        diagnose: v => v[0] === top * (x - a) ** n || v[0] === (x - a) ** (n - 1) ? 'Check the power of the diagonal difference, and the factor taken out in front.' : '',
        walk: () => [
          { html: `Every row adds up to ${neg(x)} + ${n - 1}·${par(a)} = ${neg(top)}. Add every row to row 1, then take ${neg(top)} out in front, leaving a row of 1s.` },
          { html: `${clear}: they become 0 off the diagonal and ${neg(x)} − ${par(a)} = ${neg(x - a)} on it. The rest is triangular.` },
          { html: `<i>D</i> = ${par(top)}·${par(x - a)}<sup>${n - 1}</sup> = ${neg(D)}. In general ${form}.` }
        ]
      });
    }
  });

  kind({
    id: 'b16-example', sec: '1.6', type: 'boss', name: 'An order-five determinant', levels: 1,
    make() {
      const sol = [{ type: 'add', from: 4, to: 1, k: 3 }, { type: 'add', from: 4, to: 3, k: -4 }];
      return {
        prompt: 'Find this determinant of order five: use Moves to make zeros, then expand.',
        input: { type: 'rows', M: E162, goal: 'det', fields: ['det'] }, data: { M: E162 },
        hint: 'Column 3 already has two zeros, and a −1 in row 5. Clear the rest of column 3 using row 5.',
        check(ans) { const ok = ans.vals[0] === -1032; return { ok, why: ok ? '' : ans.vals[0] === 1032 ? 'A sign is off somewhere.' : '' }; },
        answerHTML: 'det = −1032', solution: { moves: sol, vals: [-1032] },
        walk: () => [
          ...movesWalk(E162, sol),
          { html: `Column 3 has only the −1 in row 5: <i>D</i> = (−1)<sup>5+3</sup>·(−1)·<i>M</i><sub>53</sub>:<div class="pair"><span><i>D</i> = −</span>${mini([[-2, 5, -1, 3], [1, -9, 13, 7], [3, -1, 5, -5], [2, 18, -7, -10]])}</div>` },
          { html: 'In that one, R1 + 2·R2, R3 − 3·R2 and R4 − 2·R2 clear column 1 down to the 1 in row 2. Expanding leaves minus a determinant of order 3. Take 2 and 3 out of its rows 2 and 3, add row 2 to row 1, take 4 out of row 1: what is left is −43. So <i>M</i><sub>53</sub> = −(6·4·(−43)) = 1032 and <i>D</i> = −1032.' }
        ]
      };
    }
  });
  kind({
    id: 'b16-p9', sec: '1.6', type: 'boss', name: 'x on the diagonal', levels: 1,
    make(level, seed) {
      const t = tools(seed), n = 4, x = t.pick([4, 5, 6, -2]), c = t.pick([1, 2, -1]);
      const M = [...Array(n)].map((_, r) => [...Array(n)].map((_, k) => r === k ? x : c));
      const top = x + (n - 1) * c, D = top * (x - c) ** (n - 1);
      return keypad({
        prompt: `Order 4, with <i>x</i> = ${neg(x)} on the diagonal and <i>a</i> = ${neg(c)} everywhere else. Find the determinant.`,
        board: numBoard(M, { bars: 'det' }), fields: ['det'], answer: [D],
        hint: 'Add every row to the first: each entry of row 1 becomes the same number. Take it out in front.',
        walk: () => [
          { html: `Add rows 2, 3 and 4 to row 1. Every entry of row 1 becomes ${neg(x)} + 3·${par(c)} = ${neg(top)}. Take it out in front, leaving a row of 1s.` },
          { html: `Subtract ${neg(c)} times row 1 from each other row. Off the diagonal they become 0, and on it ${neg(x)} − ${par(c)} = ${neg(x - c)}: the rest is triangular.` },
          { html: `<i>D</i> = ${par(top)}·${par(x - c)}³ = ${neg(D)}. In general the answer is (<i>x</i> + (<i>n</i> − 1)<i>a</i>)(<i>x</i> − <i>a</i>)<sup><i>n</i>−1</sup>.` }
        ]
      });
    }
  });

  // =====================================================================
  // §1.7 Cramer's rule
  // =====================================================================
  const Dj = j => `<i>D</i><sub>${j}</sub>`;
  const withCol = (A, j, b) => A.map((r, i) => r.map((v, c) => c === j ? b[i] : v));
  // A square system with D ≠ 0 and a whole-number solution.
  function cramerSystem(t, n, lim, xlim) {
    for (;;) {
      const A = randM(t, n, -lim, lim + 1), D = det(A);
      if (D === 0 || Math.abs(D) > (n === 2 ? 30 : 60) || A.some(r => r.every(v => v === 0))) continue;
      const x = [...Array(n)].map(() => t.int(-xlim, xlim)), b = A.map(r => dot(r, x));
      if (Math.max(...b.map(Math.abs)) <= 40) return { A, b, x, D };
    }
  }

  kind({
    id: 'cramer-d', sec: '1.7', type: 'gen', name: 'D and its replacements', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 0 ? 2 : 3, { A, b } = cramerSystem(t, n, level === 2 ? 5 : 3, 3), j = t.int(0, n - 1);
      const D = det(A), DJ = det(withCol(A, j, b)), byRow = det(A.map((r, i) => i === j ? b.slice() : r));
      const show = M => n === 2 ? det2Text(M) : neg(det(M));
      return keypad({
        data: { A, b, j }, prompt: `Find <i>D</i>, the determinant of this system’s coefficients, and ${Dj(j + 1)}, the same determinant with column ${j + 1} replaced by the right-hand sides.${sys(A, b)}`,
        fields: ['D', 'D' + (j + 1)], answer: [D, DJ],
        hint: `Write the coefficients as a square: column ${j + 1} holds the coefficients of ${X(j)}. For ${Dj(j + 1)}, put the numbers after the = signs in that column instead.`,
        diagnose: x => x[1] === byRow && byRow !== DJ ? `That ${Dj(j + 1)} replaces row ${j + 1}. Replace column ${j + 1} instead.` : '',
        walk: () => [
          { html: `<i>D</i> = ${show(A)}`, board: numBoard(A, { bars: 'det' }) },
          { html: `${Dj(j + 1)}: column ${j + 1} becomes ${b.map(neg).join(', ')}. ${Dj(j + 1)} = ${show(withCol(A, j, b))}`, board: numBoard(withCol(A, j, b), { bars: 'det', circles: b.map((_, i) => [i, j]) }) }
        ]
      });
    }
  });
  kind({
    id: 'cramer-x', sec: '1.7', type: 'gen', name: 'Solve by Cramer’s rule', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 0 ? 2 : 3, { A, b, x, D } = cramerSystem(t, n, level === 2 ? 5 : 3, level === 0 ? 4 : 3);
      const Ds = x.map((_, j) => det(withCol(A, j, b)));
      return keypad({
        prompt: `Solve the system.${sys(A, b)}`, data: { A, b },
        fields: x.map((_, j) => 'x' + (j + 1)), answer: x,
        hint: `Find <i>D</i> first. Then ${X(0)} = ${Dj(1)}/<i>D</i>, where ${Dj(1)} has column 1 replaced by the right-hand sides, and so on.`,
        diagnose: v => v.every((y, j) => y === -x[j]) && x.some(y => y !== 0) ? 'Every sign is flipped: check the sign of <i>D</i>.' : '',
        walk: () => [
          { html: `<i>D</i> = ${neg(D)}, which is not 0, so there is exactly one solution.`, board: numBoard(A, { bars: 'det' }) },
          ...x.map((_, j) => ({ html: `${Dj(j + 1)} = ${neg(Ds[j])}, so ${X(j)} = ${neg(Ds[j])}/${par(D)} = ${neg(x[j])}.`, board: numBoard(withCol(A, j, b), { bars: 'det', circles: b.map((_, i) => [i, j]) }) })),
          { html: `Check the first equation: ${A[0].map((v, j) => `${par(v)}·${par(x[j])}`).join(' + ')} = ${neg(b[0])}.` }
        ]
      });
    }
  });
  // A system whose coefficients may hold the letter a: "(a + 2)x₁ − 3x₂ = 5".
  function eqLetter(row, b, L) {
    let s = '';
    row.forEach((e, j) => {
      if (typeof e === 'object') { s += (s ? ' + ' : '') + (e.c ? `(${pent(e.c, L)})` : L) + X(j); return; }
      if (e === 0) return;
      const k = Math.abs(e) === 1 ? '' : Math.abs(e);
      s += s ? (e < 0 ? ' − ' : ' + ') + k + X(j) : (e < 0 ? '−' : '') + k + X(j);
    });
    return (s || '0') + ' = ' + neg(b);
  }
  const sysLetter = (T, b, L) => `<div class="sys">${T.map((r, i) => `<div>${eqLetter(r, b[i], L)}</div>`).join('')}</div>`;

  kind({
    id: 'cramer-param', sec: '1.7', type: 'gen', name: 'When Cramer’s rule fails', levels: 3,
    make(level, seed) {
      const t = tools(seed), L = '<i>a</i>', n = level === 1 ? 3 : 2;
      let p;
      do p = letterPuzzle(t, n, level === 1 ? 0 : level, -3, 4); while (p.T.some(r => r.every(e => e === 0)));
      const { T, at, P, roots } = p, b = [...Array(n)].map(() => t.int(-6, 6));
      const D = v => det(atP(T, v)), board = { n, cells: letterCells(T, L), bars: 'det', circles: at };
      return keypad({
        prompt: `${roots.length === 1 ? `For which ${L} does Cramer’s rule fail for this system?` : `For which two values of ${L} does Cramer’s rule fail for this system?`}${sysLetter(T, b, L)}`,
        fields: roots.map(() => 'a'), answer: roots,
        answerHTML: roots.map(r => `${L} = ${neg(r)}`).join(' or '),
        test: rootTest(roots, D, L, '<i>D</i>'),
        hint: `The rule fails exactly when <i>D</i> = 0. Work out <i>D</i> with ${L} kept as a letter; the right-hand sides don’t matter.`,
        walk: () => [
          { html: `The determinant of the coefficients, with ${L} as a letter:${show(`<i>D</i> = ${polyText(P, L)}${roots.length === 2 ? ' = ' + factorText(P[0], roots, L) : ''}`)}`, board },
          { html: `Cramer’s rule needs <i>D</i> ≠ 0, so it fails at ${roots.map(r => `${L} = ${neg(r)}`).join(' and ')}.` }
        ],
        data: { T, b }
      });
    }
  });

  kind({
    id: 'cramer-when', sec: '1.7', type: 'gen', name: 'Does Cramer’s rule apply?', levels: 2,
    make(level, seed) {
      const t = tools(seed), n = level === 0 ? 2 : 3, zero = t.r() < 0.5;
      let A, how = '';
      for (;;) {
        A = randM(t, n, -3, 4);
        if (zero) {
          const [i, j] = two(t, n), k = t.nz(-2, 2);
          if (n === 2) { A[j] = A[i].map(v => v * k); how = `row ${j + 1} is ${neg(k)} times row ${i + 1}`; }
          else { const l = others(3, [i, j])[0], m = t.nz(-2, 2); A[j] = A[i].map((v, c) => k * v + m * A[l][c]); how = `row ${j + 1} = ${combo([[k, i], [m, l]])}`; }
        }
        if (A.some(r => r.every(v => v === 0))) continue;
        if ((det(A) === 0) === zero) break;
      }
      const b = [...Array(n)].map(() => t.int(-6, 6)), D = det(A);
      return choice({
        prompt: `Can Cramer’s rule solve this system?${sys(A, b)}`, data: { A, b },
        options: ['Yes: <i>D</i> ≠ 0, so there is exactly one solution', 'No: <i>D</i> = 0, so the rule does not apply'], correct: zero ? 1 : 0, fixed: true,
        hint: 'Find the determinant of the coefficients. The right-hand sides don’t matter for this.',
        walk: () => [
          { html: 'Cramer’s rule works exactly when the determinant <i>D</i> of the coefficients is not 0. The right-hand sides don’t matter for this.', board: numBoard(A, { bars: 'det' }) },
          { html: zero && n === 3 ? `Here ${how}, so the rows are dependent and <i>D</i> = 0.` : `${detHow(A)}.${zero ? ` (It is 0 because ${how}.)` : ''}` },
          { html: zero ? '<i>D</i> = 0, so Cramer’s rule does not apply. This system has no solution or infinitely many; Chapter 3 tells which.' : `<i>D</i> = ${neg(D)} ≠ 0, so Cramer’s rule applies and gives exactly one solution.` }
        ]
      }, seed);
    }
  });

  concept({
    id: 'c17-homog', sec: '1.7', name: 'All right-hand sides zero',
    prompt: 'A square system has <i>D</i> ≠ 0, and every right-hand side is 0. What are its solutions?',
    options: ['Only <i>x</i><sub>1</sub> = ⋯ = <i>x<sub>n</sub></i> = 0', 'Infinitely many', 'None', 'It depends on the sign of <i>D</i>'], correct: 0,
    explain: 'Each <i>D<sub>j</sub></i> has a column of zeros, so <i>D<sub>j</sub></i> = 0 and <i>x<sub>j</sub></i> = 0/<i>D</i> = 0. With <i>D</i> ≠ 0 that is the only solution.'
  });
  concept({
    id: 'c17-scale', sec: '1.7', name: 'Tripled right-hand sides',
    prompt: 'In a square system with <i>D</i> ≠ 0, every right-hand side is multiplied by 3. What happens to the solution?',
    options: ['Every <i>x<sub>j</sub></i> is multiplied by 3', 'Nothing changes', 'Every <i>x<sub>j</sub></i> is divided by 3', 'Every <i>x<sub>j</sub></i> is multiplied by 27'], correct: 0,
    explain: '<i>D</i> keeps the same coefficients. Each <i>D<sub>j</sub></i> has one column multiplied by 3, and a factor of one column comes out in front, so <i>D<sub>j</sub></i> triples and so does <i>x<sub>j</sub></i>.'
  });
  concept({
    id: 'c17-vector', sec: '1.7', name: 'Vectors on the right',
    prompt: '<div class="sys"><div><i>x</i><sub>1</sub> + <i>x</i><sub>2</sub> = <b>i</b> − 3<b>j</b></div><div><i>x</i><sub>1</sub> − <i>x</i><sub>2</sub> = <b>i</b> + 5<b>j</b></div></div>The right-hand sides are vectors. What is <i>x</i><sub>1</sub>?',
    options: ['<b>i</b> + <b>j</b>', '−4<b>j</b>', '2<b>i</b> + 2<b>j</b>', '<b>i</b> − 4<b>j</b>'], correct: 0,
    explain: 'Cramer’s rule still works, with vectors in place of numbers. <i>D</i> = −2 and <i>D</i><sub>1</sub> = −(<b>i</b> − 3<b>j</b>) − (<b>i</b> + 5<b>j</b>) = −2<b>i</b> − 2<b>j</b>, so <i>x</i><sub>1</sub> = <b>i</b> + <b>j</b> (and <i>x</i><sub>2</sub> = −4<b>j</b>).'
  });
  proofOrder({
    id: 'p17-unique', sec: '1.7', name: 'Only one solution',
    prompt: `Put the lines in order to show that a solution must have <i>c</i><sub>1</sub> = ${Dj(1)}/<i>D</i>.`,
    steps: [
      ['<i>c</i><sub>1</sub>, …, <i>c<sub>n</sub></i> solve the system', 'assumed'],
      [`(Σ<sub><i>k</i></sub> <i>a</i><sub><i>k</i>1</sub>${Aij('<i>k</i>', 1)})<i>c</i><sub>1</sub> + ⋯ + (Σ<sub><i>k</i></sub> <i>a<sub>kn</sub></i>${Aij('<i>k</i>', 1)})<i>c<sub>n</sub></i> = Σ<sub><i>k</i></sub> <i>b<sub>k</sub></i>${Aij('<i>k</i>', 1)}`, `multiply equation <i>k</i> by ${Aij('<i>k</i>', 1)}, and add them all`],
      ['The coefficient of <i>c</i><sub>1</sub> is <i>D</i>', 'its own cofactors: the expansion along column 1'],
      ['The coefficient of every other <i>c<sub>j</sub></i> is 0', 'column <i>j</i> with column 1’s cofactors'],
      [`<i>D</i><i>c</i><sub>1</sub> = ${Dj(1)}`, `the right side, Σ<sub><i>k</i></sub> <i>b<sub>k</sub></i>${Aij('<i>k</i>', 1)}, is ${Dj(1)} expanded along column 1`]
    ],
    hint: 'Start from a solution; the cofactors are the multipliers.',
    explain: 'Theorems 1.51 and 1.52 do the work: own cofactors give <i>D</i>, mismatched ones give 0.'
  });
  proofNext({
    id: 'p17-exists', sec: '1.7', name: 'A solution exists',
    prompt: `Claim: the numbers <i>c<sub>j</sub></i> = <i>D<sub>j</sub></i>/<i>D</i> really solve the system. So far:${sofar([['If a solution exists, it is <i>c<sub>j</sub></i> = <i>D<sub>j</sub></i>/<i>D</i>', 'shown just before']])}Which line shows they do?`,
    options: [
      ['The left side of equation <i>i</i>, with <i>c<sub>j</sub></i> = <i>D<sub>j</sub></i>/<i>D</i>, is <i>b<sub>i</sub></i>', 'expand each <i>D<sub>j</sub></i> along column <i>j</i> and group by the <i>b</i>’s: only <i>b<sub>i</sub></i> keeps a coefficient, <i>D</i>'],
      ['A solution exists', 'it is unique'],
      ['Every equation holds', 'multiply the system by <i>D</i>']
    ], correct: 0,
    explain: 'Uniqueness alone doesn’t give existence: the substitution does. The same cofactor sums appear, and they give <i>D</i> or 0.'
  });

  const P11A = [[1, 2, 3, 4, 5], [2, 1, 2, 3, 4], [2, 2, 1, 2, 3], [2, 2, 2, 1, 2], [2, 2, 2, 2, 1]], P11B = [13, 10, 11, 6, 3];
  kind({
    id: 'b17-p11', sec: '1.7', type: 'boss', name: 'A system to solve', levels: 1,
    make() {
      return keypad({
        prompt: `Solve the system.${sys(P11A, P11B)}`,
        fields: ['x1', 'x2', 'x3', 'x4', 'x5'], answer: [0, 2, -2, 0, 3],
        hint: 'Subtract each equation from the one above it. The differences are short, and subtracting them again is shorter still.',
        walk: () => [
          { html: `Subtract each equation from the one above:<div class="sys"><div>−${X(0)} + ${X(1)} + ${X(2)} + ${X(3)} + ${X(4)} = 3</div><div>−${X(1)} + ${X(2)} + ${X(3)} + ${X(4)} = −1</div><div>−${X(2)} + ${X(3)} + ${X(4)} = 5</div><div>−${X(3)} + ${X(4)} = 3</div></div>` },
          { html: `Subtract those in turn: −${X(0)} + 2${X(1)} = 4, −${X(1)} + 2${X(2)} = −6, −${X(2)} + 2${X(3)} = 2. So everything follows from ${X(3)}: ${X(4)} = 3 + ${X(3)}, ${X(2)} = 2${X(3)} − 2, ${X(1)} = 4${X(3)} + 2, ${X(0)} = 8${X(3)}.` },
          { html: `Put these into the last equation: 31${X(3)} + 3 = 3, so ${X(3)} = 0, and then (${X(0)}, …, ${X(4)}) = (0, 2, −2, 0, 3). The 31 is <i>D</i>: Cramer’s rule gives the same.` }
        ]
      });
    }
  });

  // =====================================================================
  // §1.8 Minors of arbitrary order. Laplace's theorem
  // =====================================================================
  const setText = xs => xs.map(v => v + 1).join(', ');
  const MB = '<span class="ov"><i>M</i></span>';
  const lapSum = (rs, cs) => rs.reduce((s, v) => s + v + 1, 0) + cs.reduce((s, v) => s + v + 1, 0);
  const lapSign = (rs, cs) => (lapSum(rs, cs) % 2 ? -1 : 1);
  const crossCells = (rs, cs) => rs.flatMap(r => cs.map(c => [r, c]));
  function subsets(n, k, from = 0) { if (k === 0) return [[]]; const out = []; for (let i = from; i <= n - k; i++) for (const s of subsets(n, k - 1, i + 1)) out.push([i, ...s]); return out; }
  const pick = (t, n, k) => sortN(t.shuffle([...Array(n).keys()]).slice(0, k));

  kind({
    id: 'lap-sign', sec: '1.8', type: 'gen', name: 'Sign of a minor’s cofactor', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = t.pick([[4, 5], [5, 6], [5, 6]][level]), k = level === 2 ? 3 : 2, rs = pick(t, n, k), cs = pick(t, n, k);
      const s = lapSign(rs, cs), i = rs.reduce((x, v) => x + v + 1, 0), j = cs.reduce((x, v) => x + v + 1, 0);
      return choice({
        prompt: `The circled elements form a minor of order ${k}: rows ${setText(rs)}, columns ${setText(cs)}. Its cofactor is ± its complementary minor ${MB}. Which sign?`,
        board: symBoard(n, { circles: crossCells(rs, cs) }),
        options: ['+', '−'], correct: s > 0 ? 0 : 1, fixed: true, pm: true,
        hint: 'Add up all the row numbers and all the column numbers. Even: +. Odd: −.',
        walk: () => [
          { html: `A minor’s cofactor carries the sign (−1) to the power: all its row numbers plus all its column numbers. Even gives +, odd gives −. Here the rows are ${setText(rs)} and the columns ${setText(cs)}.`, board: symBoard(n, { circles: crossCells(rs, cs) }) },
          { html: `Rows: ${rs.map(v => v + 1).join(' + ')} = ${i}. Columns: ${cs.map(v => v + 1).join(' + ')} = ${j}. ${i} + ${j} = ${i + j}, which is ${parity(i + j)}, so the sign is ${s > 0 ? '+' : '−'}.` }
        ]
      }, 1);
    }
  });
  kind({
    id: 'comp-minor', sec: '1.8', type: 'gen', name: 'Complementary minors', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = 4, M = randM(t, n, -4, 6), rs = pick(t, n, 2), cs = pick(t, n, 2);
      const rb = others(n, rs), cb = others(n, cs), A = subM(M, rs, cs), B = subM(M, rb, cb);
      const m = det(A), mb = det(B), s = lapSign(rs, cs), want = [m, mb, s * mb][level];
      const where = `Rows ${setText(rs)} and columns ${setText(cs)} cross at the circled elements.`;
      return keypad({
        prompt: [
          `${where} Find the minor <i>M</i> they form.`,
          `${where} Find the complementary minor ${MB}: cross out those rows and columns and take the determinant of what is left.`,
          `${where} Find the cofactor <i>A</i> of the minor they form: ${MB} with the sign (−1)<sup><i>i</i>+<i>j</i></sup>, where <i>i</i> adds the row numbers and <i>j</i> the column numbers.`
        ][level],
        board: numBoard(M, { bars: 'det', circles: crossCells(rs, cs) }),
        fields: [['M', 'Mc', 'A'][level]], answer: [want],
        hint: ['Keep only the circled elements, in their order. They make a 2 × 2 determinant.', 'Cross out rows ' + setText(rs) + ' and columns ' + setText(cs) + '. Four elements are left.', 'Find ' + MB + ' first, then the sign.'][level],
        diagnose: x => level === 1 && x[0] === m && m !== mb ? `That is the minor at the crossings. ${MB} is what is left after crossing them out.` : level === 2 && x[0] === mb && s < 0 && mb !== 0 ? `That is ${MB}. The cofactor carries the sign (−1)<sup>${lapSum(rs, cs)}</sup> = −1.` : '',
        walk: () => {
          const out = [];
          if (level === 0) {
            out.push({ html: `The minor is the determinant of the elements where rows ${setText(rs)} and columns ${setText(cs)} cross, kept in their places:<div class="pair">${mini(A)}</div>` });
            out.push({ html: `A 2 × 2 determinant: main diagonal minus the other one.<div class="pair"><span>${det2Text(A)}</span></div>` });
          } else {
            out.push({ html: `The complementary minor is what is left after crossing out rows ${setText(rs)} and columns ${setText(cs)}. The four elements left, in their places:<div class="pair">${mini(B)}</div>`, board: numBoard(M, { bars: 'det', circles: crossCells(rb, cb) }) });
            out.push({ html: `A 2 × 2 determinant: main diagonal minus the other one.<div class="pair"><span>${MB} = ${det2Text(B)}</span></div>` });
          }
          if (level === 2) out.push({ html: `${rs.map(v => v + 1).join(' + ')} + ${cs.map(v => v + 1).join(' + ')} = ${lapSum(rs, cs)}, ${parity(lapSum(rs, cs))}, so <i>A</i> = ${s > 0 ? '' : '−'}${par(mb)} = ${neg(want)}.` });
          return out;
        }
      });
    }
  });
  kind({
    id: 'quasi-tri', sec: '1.8', type: 'gen', name: 'Quasi-triangular determinants', levels: 3,
    make(level, seed) {
      const t = tools(seed), [n, k] = [[4, 2], [5, 3], [5, 2]][level], upper = level === 2;
      let M, P, Q;
      const top = [...Array(k).keys()], bot = others(n, top);
      do {
        M = randM(t, n, -3, 5);
        for (const r of (upper ? bot : top)) for (const c of (upper ? top : bot)) M[r][c] = 0;
        P = det(subM(M, top, top)); Q = det(subM(M, bot, bot));
      } while (P === 0 || Q === 0);
      const D = P * Q, lines = upper ? `the first ${k} columns` : `the first ${k} rows`;
      return keypad({
        prompt: 'Find the determinant.', board: numBoard(M, { bars: 'det' }),
        fields: ['det'], answer: [D],
        hint: 'A whole corner block is zero. Expand along the lines that run through it (Laplace): only one minor survives.',
        diagnose: x => x[0] === -D && D !== 0 ? 'The sign is +: the corner minor’s row and column numbers add up to an even number.' : x[0] === P + Q ? 'Multiply the two corner determinants: don’t add them.' : '',
        walk: () => [
          { html: `The ${upper ? 'bottom-left' : 'top-right'} block is all zeros. Expanding along ${lines}, every minor there except the top-left one has a line of zeros, so one term is left, with sign (−1)<sup>2(1 + ⋯ + ${k})</sup> = +.`, board: numBoard(M, { bars: 'det', circles: [...crossCells(top, top), ...crossCells(bot, bot)] }) },
          { html: `<div class="pair">${mini(subM(M, top, top))}<span>·</span>${mini(subM(M, bot, bot))}<span>= ${par(P)}·${par(Q)} = ${neg(D)}</span></div>` }
        ]
      });
    }
  });
  // Two rows with zeros outside a few columns: Laplace's expansion along those rows has few terms.
  kind({
    id: 'laplace-rows', sec: '1.8', type: 'gen', name: 'Expand along two rows', levels: 4,
    make(level, seed) {
      const t = tools(seed), n = level === 3 ? 5 : 4, rs = level === 3 ? t.pick(subsets(5, 2)) : level === 2 ? t.pick([[0, 2], [1, 3], [0, 3]]) : [0, 1], width = level === 0 ? 2 : 3;
      let M, D, cs;
      do {
        M = randM(t, n, level === 3 ? -2 : -3, level === 3 ? 3 : 5); cs = pick(t, n, width);
        for (const r of rs) for (let c = 0; c < n; c++) if (!cs.includes(c)) M[r][c] = 0;
        D = det(M);
      } while (D === 0 && t.r() < 0.8);
      const rb = others(n, rs);
      const parts = subsets(n, 2).filter(C => C.every(c => cs.includes(c))).map(C => ({ C, s: lapSign(rs, C), m: det(subM(M, rs, C)), mb: det(subM(M, rb, others(n, C))) }));
      return keypad({
        prompt: 'Find the determinant.', board: numBoard(M, { bars: 'det', scratch: true }),
        fields: ['det'], answer: [D],
        hint: `Rows ${setText(rs)} are zero outside ${width} columns. Expand along those two rows (Laplace): only minors inside those columns count.`,
        diagnose: x => parts.length > 1 && x[0] === parts.reduce((s, p) => s + p.m * p.mb, 0) && x[0] !== D ? 'Each product needs its sign (−1)<sup><i>i</i>+<i>j</i></sup>.' : '',
        walk: () => [
          { html: `Expand along rows ${setText(rs)}. They are zero outside columns ${setText(cs)}, so only ${plural(parts.length, 'pair')} of columns can give a minor that is not 0.`, board: numBoard(M, { bars: 'det', circles: crossCells(rs, cs) }) },
          ...parts.map(p => ({ html: `Columns ${setText(p.C)}: minor ${neg(p.m)}, ${MB} = ${neg(p.mb)}, sign (−1)<sup>${lapSum(rs, p.C)}</sup> = ${p.s > 0 ? '+' : '−'}. Term: ${neg(p.s * p.m * p.mb)}.`, board: numBoard(M, { bars: 'det', circles: crossCells(rs, p.C), dim: null }) })),
          { html: `Sum: ${parts.map(p => neg(p.s * p.m * p.mb)).join(' + ').replace(/\+ −/g, '− ')} = ${neg(D)}.` }
        ]
      });
    }
  });

  concept({
    id: 'c18-k1', sec: '1.8', name: 'Laplace with one row',
    prompt: 'What is Laplace’s theorem when you fix just one row (<i>k</i> = 1)?',
    options: ['The expansion along that row, from §1.5', 'The definition of the determinant', 'Cramer’s rule', 'Nothing: it needs at least two rows'], correct: 0,
    explain: 'A minor of order 1 is a single element, its complementary minor is <i>M<sub>ij</sub></i>, and its cofactor is <i>A<sub>ij</sub></i>. So the sum is the row expansion.'
  });
  concept({
    id: 'c18-count', sec: '1.8', name: 'How many products',
    prompt: 'Expanding a determinant of order 4 along rows 1 and 2 by Laplace’s theorem, how many products “minor × cofactor” are in the sum?',
    options: ['6', '4', '2', '24'], correct: 0,
    explain: 'Laplace’s sum has one product for each minor in rows 1 and 2, and a minor there picks 2 of the 4 columns. Pairs of columns: 1–2, 1–3, 1–4, 2–3, 2–4, 3–4. That is 4·3/2 = 6.'
  });
  concept({
    id: 'c18-alien', sec: '1.8', name: 'Mismatched cofactors again',
    prompt: 'Fix rows 1 and 2 of a determinant of order 4. Multiply each of their minors by the cofactor that belongs to the minor in rows 3 and 4 with the same columns, and add up. What do you get? (Problem 12)',
    options: ['0', '<i>D</i>', '−<i>D</i>', '<i>D</i>²'], correct: 0,
    explain: 'That sum is Laplace’s expansion, along rows 3 and 4, of a determinant whose rows 3 and 4 have been replaced by copies of rows 1 and 2. It has two equal rows, so it is 0, just as a row with another row’s cofactors gives 0.'
  });
  proofOrder({
    id: 'p18-laplace', sec: '1.8', name: 'Laplace’s theorem',
    prompt: 'Put the lines of the proof of Laplace’s theorem in order.',
    steps: [
      ['<i>M</i><sub>1</sub> is the minor in the first <i>k</i> rows and columns, and <i>M</i><sub>2</sub> its complementary minor', 'start in the corner'],
      ['A term’s sign = its sign in <i>M</i><sub>1</sub> × its sign in <i>M</i><sub>2</sub>', 'no negative-slope segment joins <i>M</i><sub>1</sub> to <i>M</i><sub>2</sub>'],
      ['The terms of <i>D</i> made of a term of <i>M</i><sub>1</sub> and one of <i>M</i><sub>2</sub> add up to <i>M</i><sub>1</sub><i>M</i><sub>2</sub>', 'multiply out; the signs multiply too'],
      ['For any other minor <i>M</i> in the fixed rows, its terms in <i>D</i> add up to <i>MA</i>', 'move <i>M</i> to the corner by (<i>i</i><sub>1</sub> − 1) + ⋯ + (<i>j<sub>k</sub></i> − <i>k</i>) neighbour swaps, a sign (−1)<sup><i>i</i>+<i>j</i></sup>, then multiply out as in the corner'],
      ['<i>D</i> = Σ <i>M A</i>', 'each term of <i>D</i> belongs to exactly one minor in the fixed rows']
    ],
    hint: 'The corner case first, then move any minor to the corner, then add up.',
    explain: 'It is the proof of row expansion for one element, done for a whole block of rows and columns at once.'
  });
  proofLine({
    id: 'p18-quasi', sec: '1.8', name: 'The quasi-triangular determinant',
    prompt: 'This working for a quasi-triangular determinant (zeros in the first <i>k</i> rows and last <i>n</i> − <i>k</i> columns) has one wrong line. Tap it.',
    lines: [
      ['<i>D</i> = Σ <i>M A</i> over the minors in the first <i>k</i> rows', 'Laplace’s theorem along the first <i>k</i> rows'],
      ['Every such minor that uses one of the last <i>n</i> − <i>k</i> columns is 0', 'it has a column of zeros'],
      ['<i>D</i> = <i>M A</i> for the minor <i>M</i> in the first <i>k</i> columns', 'it is the only minor left in the sum'],
      ['<i>A</i> = −(the bottom-right determinant) when <i>k</i> is odd', 'its sign is (−1)<sup>(1 + ⋯ + <i>k</i>) + (1 + ⋯ + <i>k</i>)</sup>'],
      ['<i>D</i> = (the top-left determinant)·(the bottom-right determinant)', '<i>M</i> is the top-left determinant; put in its cofactor <i>A</i>']
    ],
    wrong: 3, hint: 'What is any number added to itself?',
    explain: 'The exponent is twice 1 + ⋯ + <i>k</i>, always even, so the sign is always +.'
  });
  kind({
    id: 'b18-block', sec: '1.8', type: 'boss', name: 'A determinant of order six', levels: 1,
    make(level, seed) {
      const t = tools(seed), top = [0, 1, 2], bot = [3, 4, 5];
      let M, P, Q;
      do {
        M = randM(t, 6, -2, 3);
        for (const r of top) for (const c of bot) M[r][c] = 0;
        P = det(subM(M, top, top)); Q = det(subM(M, bot, bot));
      } while (P === 0 || Q === 0);
      return keypad({
        prompt: 'Find this determinant of order six: it has 720 terms, but Laplace’s theorem needs only two small ones.',
        board: numBoard(M, { bars: 'det' }), fields: ['det'], answer: [P * Q],
        hint: 'Rows 1–3 are zero in columns 4–6. Expand along rows 1–3.',
        walk: () => [
          { html: 'Rows 1–3 are zero in columns 4–6, so the determinant is quasi-triangular: the top-left 3 × 3 determinant times the bottom-right one.', board: numBoard(M, { bars: 'det', circles: [...crossCells(top, top), ...crossCells(bot, bot)] }) },
          { html: `<div class="pair">${mini(subM(M, top, top))}<span>= ${neg(P)},</span>${mini(subM(M, bot, bot))}<span>= ${neg(Q)}</span></div><i>D</i> = ${par(P)}·${par(Q)} = ${neg(P * Q)}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §1.9 Linear dependence between columns
  // =====================================================================
  const colv = v => mini(v.map(x => [x]));
  const lam = j => `λ<sub>${j}</sub>`;
  const colCombo = parts => parts.map(([c, j], k) => (k ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c) + '·') + 'column ' + (j + 1)).join('');

  kind({
    id: 'lin-combo', sec: '1.9', type: 'gen', name: 'Find the coefficients', levels: 3,
    make(level, seed) {
      const t = tools(seed), m = level === 2 ? 3 : 2, len = 3;
      let A;
      do A = [...Array(m)].map(() => [...Array(len)].map(() => t.int(-3, 4))); while (S.rank(A) < m);
      const L = [...Array(m)].map(() => level === 0 ? t.int(1, 3) : t.nz(-3, 3));
      const C = [...Array(len)].map((_, i) => A.reduce((s, col, j) => s + L[j] * col[i], 0));
      return keypad({
        data: { A, C }, prompt: `Find the coefficients:<div class="pair">${A.map((col, j) => `<span>${lam(j + 1)}</span>${colv(col)}`).join('<span>+</span>')}<span>=</span>${colv(C)}</div>`,
        fields: L.map((_, j) => 'l' + (j + 1)), answer: L,
        hint: 'Each row gives one equation in the λ’s. Start with a row that has a 0 or a 1 in it.',
        walk: () => [
          { html: 'Row by row:<div class="sys">' + C.map((c, i) => `<div>${A.map((col, j) => `${par(col[i])}${lam(j + 1)}`).join(' + ')} = ${neg(c)}</div>`).join('') + '</div>' },
          { html: `So ${L.map((v, j) => `${lam(j + 1)} = ${neg(v)}`).join(', ')}. The columns on the left are independent, so no other coefficients work.` }
        ]
      });
    }
  });
  kind({
    id: 'rank-of', sec: '1.9', type: 'gen', name: 'Find the rank', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, r = level === 0 ? t.int(1, 2) : level === 1 ? t.pick([1, 2, 2, 3]) : t.pick([1, 2, 2, 3, 3, 4]);
      let M;
      for (;;) {
        const base = [...Array(r)].map(() => [...Array(n)].map(() => t.int(-3, 4)));
        if (S.rank(base) < r) continue;
        const rows = base.slice();
        while (rows.length < n) {
          const co = base.map(() => t.int(-2, 2));
          if (co.every(c => c === 0)) continue;
          rows.push(base[0].map((_, c) => base.reduce((s, b, k) => s + co[k] * b[c], 0)));
        }
        M = t.shuffle(rows);
        if (Math.max(...M.flat().map(Math.abs)) <= 15 && S.rank(M) === r) break;
      }
      let basis = null;
      for (const R of subsets(n, r)) { for (const C of subsets(n, r)) if (det(subM(M, R, C)) !== 0) { basis = { R, C }; break; } if (basis) break; }
      return keypad({
        prompt: 'Find the rank of this matrix.', board: numBoard(M), fields: ['r'], answer: [r],
        hint: 'The rank is the largest order of a minor that is not 0. Look for rows that are multiples or sums of others.',
        walk: () => [
          { html: `The minor in rows ${setText(basis.R)} and columns ${setText(basis.C)} is ${neg(det(subM(M, basis.R, basis.C)))}, not 0, so the rank is at least ${r}.`, board: numBoard(M, { circles: crossCells(basis.R, basis.C) }) },
          { html: r < n ? `Every minor of order ${r + 1} is 0: the other rows are combinations of rows ${setText(basis.R)}. So the rank is ${r}.` : `That minor is the whole determinant, so the rank is ${n}.` }
        ]
      });
    }
  });
  kind({
    id: 'rank-param', sec: '1.9', type: 'gen', name: 'Find k for the rank', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, r = n - 1, L = '<i>k</i>';
      let base, co, row, kc;
      for (;;) {
        base = [...Array(r)].map(() => [...Array(n)].map(() => t.int(-3, 4)));
        if (level === 0) { co = base.map(() => 0); co[t.int(0, r - 1)] = t.pick([2, 3, -1, -2]); }
        else co = base.map(() => level === 1 ? t.nz(-2, 2) : t.int(-2, 2));
        if (co.filter(c => c !== 0).length < (level === 0 ? 1 : 2)) continue;
        row = base[0].map((_, c) => base.reduce((s, bRow, k) => s + co[k] * bRow[c], 0));
        kc = t.int(0, n - 1);
        if (row[kc] === 0 || [...base.flat(), ...row].some(v => Math.abs(v) > 12)) continue;
        if (det(subM(base, [...Array(r).keys()], others(n, [kc]))) !== 0) break;
      }
      const order = t.shuffle([...Array(n).keys()]), M = order.map(i => (i < r ? base[i] : row).slice());
      const kr = order.indexOf(r), baseRows = order.map((_, p) => p).filter(p => p !== kr), v = row[kc];
      const T = copyM(M); T[kr][kc] = { c: 0 };
      const keep = others(n, [kc]), board = { n, cells: letterCells(T, L), circles: [[kr, kc]] };
      const parts = baseRows.map(p => [co[order[p]], p]).filter(([c]) => c !== 0);
      const sum = parts.map(([c, p]) => `${par(c)} · ${par(M[p][kc])}`).join(' + ');
      return keypad({
        prompt: `For which ${L} is the rank of this matrix ${r}?`, board, fields: ['k'], answer: [v],
        test: ans => ans[0] === v ? { ok: true, why: '' } : { ok: false, why: `With ${L} = ${neg(ans[0])}, the determinant is ${neg(det(atP(T, ans[0])))}, not 0, so the rank is ${n}.` },
        hint: `For rank ${r}, the row with ${L} must be a combination of the other rows. Find its coefficients from the columns without ${L}.`,
        walk: () => [
          { html: `The other rows are independent: their minor in columns ${setText(keep)} is ${neg(det(subM(M, baseRows, keep)))}, not 0.`, board: Object.assign({}, board, { circles: crossCells(baseRows, keep) }) },
          { html: `So for rank ${r}, row ${kr + 1} must be ${combo(parts)}. The columns without ${L} match that. Column ${kc + 1} then gives ${L} = ${sum} = ${neg(v)}.`, board }
        ],
        data: { T }
      });
    }
  });

  kind({
    id: 'dep-or-not', sec: '1.9', type: 'gen', name: 'Dependent or not', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, dep = t.r() < 0.5;
      let M, how = '', check = '';
      for (;;) {
        M = randM(t, n, -3, 4);
        if (dep) {
          const [q, j] = two(t, n), k = level === 0 ? t.pick([2, 3, -1, -2]) : t.nz(-2, 2);
          const l = level === 0 && t.r() < 0.5 ? null : t.pick(others(n, [q, j])), m = l === null ? 0 : t.nz(-2, 2);
          M.forEach(r => { r[q] = k * r[j] + (l === null ? 0 : m * r[l]); });
          how = `column ${q + 1} = ${colCombo(l === null ? [[k, j]] : [[k, j], [m, l]])}`;
          const r0 = M[0]; check = `In row 1: ${neg(r0[q])} = ${neg(k)}·${par(r0[j])}${l === null ? '' : ` ${m < 0 ? '−' : '+'} ${Math.abs(m)}·${par(r0[l])}`}`;
        }
        if (cols(M).some(c => c.every(v => v === 0))) continue;
        if ((det(M) === 0) === dep) break;
      }
      const D = det(M);
      return choice({
        prompt: 'Are the columns of this matrix linearly dependent?', board: numBoard(M),
        options: ['Yes: they are linearly dependent', 'No: they are linearly independent'], correct: dep ? 0 : 1, fixed: true,
        hint: 'Is one column a combination of the others? The same question: is the determinant 0?',
        walk: () => [
          { html: 'Columns are dependent exactly when one of them is a combination of the others. The same test: the determinant is 0.', board: numBoard(M) },
          dep ? { html: `Here ${how}. ${check}, and the other rows agree the same way.`, board: numBoard(M) }
            : { html: `No column is a plain multiple or sum of the others, so find the determinant. ${detHow(M)}.`, board: numBoard(M, { bars: 'det' }) },
          { html: dep ? 'One column is a combination of the others, so <b>yes</b>, they are dependent, and the determinant is 0.' : `The determinant is ${neg(D)}, not 0, so <b>no</b>: no column is a combination of the others, and they are independent.` }
        ]
      }, seed);
    }
  });

  concept({
    id: 'c19-zero', sec: '1.9', name: 'The zero column',
    prompt: 'A set of columns includes the column of all zeros. Are the columns linearly dependent?',
    options: ['Yes, always', 'No, never', 'Only if another column is 0 too', 'Only if there are more columns than rows'], correct: 0,
    explain: 'Give the zero column the coefficient 1 and every other column 0. That combination is the zero column, and not all coefficients are 0.'
  });
  concept({
    id: 'c19-rows', sec: '1.9', name: 'Rows too',
    prompt: 'A determinant is 0. What can you say about its rows?',
    options: ['One row is a combination of the others', 'Two rows are equal', 'One row is all zeros', 'Nothing: the theorem is only about columns'], correct: 0,
    explain: 'Transposing doesn’t change the value, and it turns rows into columns. So <i>D</i> = 0 exactly when the rows are linearly dependent. Equal rows or a zero row are only special cases.'
  });
  concept({
    id: 'c19-rank', sec: '1.9', name: 'What rank 2 means',
    prompt: 'A 4 × 4 matrix has rank 2. Which is true?',
    options: ['Some minor of order 2 is not 0, and every minor of order 3 is 0', 'Every minor of order 2 is not 0', 'Exactly two of its entries are not 0', 'Its determinant is 2'], correct: 0,
    explain: 'Rank <i>r</i> means: some minor of order <i>r</i> is not 0, and every minor of order <i>r</i> + 1 is 0. With <i>r</i> = 2 that is the first choice. The rank says nothing about how many entries are 0, and with rank 2 < 4 the determinant is 0, not 2.'
  });
  proofOrder({
    id: 'p19-combo', sec: '1.9', name: 'A combination gives 0',
    prompt: 'Put the lines in order to prove: if one column of <i>D</i> is a linear combination of the others, then <i>D</i> = 0.',
    steps: [
      ['Column <i>q</i> = λ<sub><i>j</i></sub>·column <i>j</i> + λ<sub><i>k</i></sub>·column <i>k</i> + ⋯', 'assumed'],
      ['After column <i>q</i> − λ<sub><i>j</i></sub>·column <i>j</i>, <i>D</i> is unchanged', 'subtracting a multiple of another column'],
      ['After the same with column <i>k</i> and each of the rest, <i>D</i> is still unchanged', 'adding a multiple again'],
      ['Column <i>q</i> is now all zeros', 'the whole combination has been subtracted'],
      ['<i>D</i> = 0', 'a column of zeros, and <i>D</i> never changed']
    ],
    hint: 'Undo the combination one column at a time.',
    explain: 'Each subtraction adds a multiple of one column to another, which never changes a determinant; a column of zeros makes it 0.'
  });
  proofNext({
    id: 'p19-converse', sec: '1.9', name: 'And the other way',
    prompt: `Claim: if <i>D</i> = 0, one column is a combination of the others. So far:${sofar([['<i>D</i> = 0', 'assumed'], ['The basis minor has order <i>r</i> &lt; <i>n</i>', 'the only minor of order <i>n</i> is <i>D</i>, and it is 0']])}Which line comes next?`,
    options: [
      ['Some column lies outside the basis minor, so it is a combination of the basis columns', 'the basis minor theorem'],
      ['Some column is all zeros', '<i>r</i> &lt; <i>n</i>'],
      ['Two columns are equal', '<i>D</i> = 0']
    ], correct: 0,
    explain: 'The basis minor theorem makes every column a combination of the basis columns; with <i>r</i> &lt; <i>n</i> there is a column outside them.'
  });
  proofLine({
    id: 'p19-every', sec: '1.9', name: 'Which column?',
    prompt: 'This argument has one wrong line. Tap it.',
    lines: [
      ['λ<sub>1</sub><i>A</i><sub>1</sub> + ⋯ + λ<sub><i>m</i></sub><i>A<sub>m</sub></i> = 0, with λ<sub><i>m</i></sub> ≠ 0', 'assumed'],
      ['λ<sub><i>m</i></sub><i>A<sub>m</sub></i> = −λ<sub>1</sub><i>A</i><sub>1</sub> − ⋯ − λ<sub><i>m</i>−1</sub><i>A</i><sub><i>m</i>−1</sub>', 'move the other terms across'],
      ['<i>A<sub>m</sub></i> = −(λ<sub>1</sub>/λ<sub><i>m</i></sub>)<i>A</i><sub>1</sub> − ⋯ − (λ<sub><i>m</i>−1</sub>/λ<sub><i>m</i></sub>)<i>A</i><sub><i>m</i>−1</sub>', 'divide by λ<sub><i>m</i></sub>, allowed since λ<sub><i>m</i></sub> ≠ 0'],
      ['Every one of the columns is a combination of the others', 'the same division, done for each column']
    ],
    wrong: 3, hint: 'Which coefficients do you know are not 0?',
    explain: 'Only a column whose coefficient is not 0 can be solved for. In 2<i>A</i><sub>1</sub> − <i>A</i><sub>2</sub> + 0·<i>A</i><sub>3</sub> = 0, the column <i>A</i><sub>3</sub> is not a combination of the others.'
  });

  // Problem 13: which of these has four linearly independent columns?
  kind({
    id: 'b19-p13', sec: '1.9', type: 'boss', name: 'Independent columns', levels: 1,
    make(level, seed) {
      const t = tools(seed), mats = [];
      let good;
      do good = randM(t, 4, -2, 3); while (det(good) === 0);
      const shapes = [
        M => { const [q, j] = two(t, 4); M.forEach(r => { r[q] = r[j]; }); return `column ${q + 1} = column ${j + 1}`; },
        M => { const [q, j] = two(t, 4), l = others(4, [q, j])[0]; M.forEach(r => { r[q] = r[j] + r[l]; }); return `column ${q + 1} = column ${j + 1} + column ${l + 1}`; },
        M => { const [q, j] = two(t, 4), l = others(4, [q, j])[1], k = t.pick([2, -1]); M.forEach(r => { r[q] = k * r[j] - r[l]; }); return `column ${q + 1} = ${colCombo([[k, j], [-1, l]])}`; }
      ];
      for (const shape of shapes) {
        let M, how;
        do { M = randM(t, 4, -2, 3); how = shape(M); } while (cols(M).some(c => c.every(v => v === 0)));
        mats.push({ M, how });
      }
      const opts = [good, ...mats.map(x => x.M)];
      return choice({
        prompt: 'Four linearly independent columns of four numbers each. Which matrix has them?',
        options: opts.map(M => mini(M)), correct: 0, data: { mats: opts },
        hint: 'In three of them one column is a simple combination of the others. Look for a repeated column or a sum.',
        walk: () => [{ html: mats.map(x => `${mini(x.M)}: ${x.how}, so dependent.`).join('<br>') }, { html: `${mini(good)} has determinant ${neg(det(good))}, not 0, so its columns are independent.` }]
      }, seed);
    }
  });
  proofOrder({
    id: 'b19-p14', sec: '1.9', boss: true, name: 'Dependent rows, dependent columns',
    prompt: 'Put the lines in order to show: if the rows of a determinant are linearly dependent, so are its columns.',
    steps: [
      ['The rows of <i>D</i> are linearly dependent', 'assumed'],
      ['<i>D</i>′, the transpose of <i>D</i>, equals <i>D</i>, and its columns are the rows of <i>D</i>', 'transposing does not change a determinant'],
      ['<i>D</i>′ = 0, so <i>D</i> = 0', 'the columns of <i>D</i>′ are dependent'],
      ['A column of <i>D</i> is a combination of the others', 'a determinant equal to 0 makes one column a combination of the others'],
      ['The columns of <i>D</i> are linearly dependent', 'that column minus its combination is the zero column, and its coefficient 1 is not 0']
    ],
    hint: 'Go through the value of the determinant: dependent rows make it 0, and 0 makes the columns dependent.',
    explain: 'The determinant is the bridge: rows dependent ⇔ <i>D</i> = 0 ⇔ columns dependent.'
  });

  // =====================================================================
  // Chapter 2, Linear spaces. Vectors are rows of whole numbers, or polynomials with whole coefficients.
  // =====================================================================
  const bv = n => `<b>${n}</b>`, ZV = bv('0'), KK = '<i>k</i>';                  // a vector's name, the zero vector, the letter k
  const xv = j => `${bv('x')}<sub>${j + 1}</sub>`;                                // 0-based: x₁, x₂, …
  const vecH = v => '(' + v.map(cell).join(', ') + ')';
  const lcV = (cs, vs) => vs[0].map((_, i) => cs.reduce((s, c, j) => s + c * vs[j][i], 0));
  // α·u + β·v written out: a coefficient 1 or −1 shows as a sign, 0 drops out.
  function lcH(cs, names) {
    let s = '';
    cs.forEach((c, j) => {
      if (c === 0) return;
      const k = Math.abs(c) === 1 ? '' : Math.abs(c);
      s += s ? (c < 0 ? ' − ' : ' + ') + k + names[j] : (c < 0 ? '−' : '') + k + names[j];
    });
    return s || ZV;
  }
  // A polynomial c₀ + c₁x + c₂x² + …, from its coefficients.
  function polyH(c, v = '<i>x</i>') {
    let s = '';
    c.forEach((a, i) => {
      if (a === 0) return;
      const mon = i === 0 ? '' : i === 1 ? v : `${v}<sup>${i}</sup>`;
      const k = i === 0 || Math.abs(a) !== 1 ? String(Math.abs(a)) : '';
      s += s ? (a < 0 ? ' − ' : ' + ') + k + mon : (a < 0 ? '−' : '') + k + mon;
    });
    return s || '0';
  }
  const kPoly = c => polyH(c, KK);
  // One equation per entry: the i-th entries of the vectors, as coefficients of the unknowns.
  const entryEqs = (vs, unknowns, rhs) => `<div class="sys">${rhs.map((v, i) => `<div>${lcH(vs.map(u => u[i]), unknowns)} = ${neg(v)}</div>`).join('')}</div>`;
  // The six terms of a 3 × 3 determinant whose entries may hold k, each with its sign.
  const sixTerms = M => S.permutations(3).map((p, i) => { const sg = S.sign(p); return `${i ? (sg < 0 ? ' − ' : ' + ') : sg < 0 ? '−' : ''}${p.map((r, c) => (typeof M[r][c] === 'number' ? par(M[r][c]) : M[r][c])).join('·')}`; }).join('');
  const kFactor = r => `(${KK} ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
  // One entry of a combination, worked out: 2·1 + (−3)·4 = −10.
  const entryH = (cs, vs, i) => `${cs.map((c, j) => `${par(c)}·${par(vs[j][i])}`).join(' + ')} = ${neg(lcV(cs, vs)[i])}`;
  // The first entry of a typed vector that is wrong, and how that entry is worked out.
  function vecWrong(ans, want, how) {
    const i = want.findIndex((v, k) => ans[k] !== v);
    return i < 0 ? '' : `Entry ${i + 1}: ${how(i)}, not ${neg(ans[i])}.`;
  }
  // A square matrix of determinant ±1 with small entries: whole-number components in it come out whole.
  function unimod(t, n, lim = 5) {
    for (;;) {
      const L = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (i === j ? 1 : j < i ? t.int(-2, 2) : 0)));
      const U = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (i === j ? 1 : j > i ? t.int(-2, 2) : 0)));
      const M = L.map(r => U[0].map((_, j) => r.reduce((s, v, k) => s + v * U[k][j], 0)));
      if (M.flat().every(v => Math.abs(v) <= lim) && M.flat().filter(v => v !== 0).length >= 2 * n) return t.shuffle(M);
    }
  }
  // Two answers in either order. A value typed twice, or one that doesn't work, gets its own message.
  const twoRoots = (roots, what) => ans => {
    const [p, q] = ans;
    if (roots.includes(p) && roots.includes(q) && p !== q) return { ok: true, why: '' };
    if (p === q && roots.includes(p)) return { ok: false, why: 'That is one of the values. There is a second.' };
    return { ok: false, why: what([p, q].find(v => !roots.includes(v))) };
  };
  const nzRow = (t, n, lo, hi) => { let v; do v = [...Array(n)].map(() => t.int(lo, hi)); while (v.every(x => x === 0)); return v; };
  // r independent rows of length n, and the others combinations of them: rows of a given rank.
  function rankRows(t, n, m, r, lo = -3, hi = 4) {
    for (;;) {
      const base = [...Array(r)].map(() => [...Array(n)].map(() => t.int(lo, hi)));
      if (S.rank(base) < r) continue;
      const rows = base.map((v, src) => ({ v, how: null, src }));
      while (rows.length < m) {
        const co = base.map(() => t.int(-2, 2));
        if (co.every(c => c === 0)) continue;
        rows.push({ v: lcV(co, base), how: co });
      }
      if (rows.some(x => x.v.every(v => v === 0)) || rows.some(x => x.v.some(v => Math.abs(v) > 12))) continue;
      const order = t.shuffle([...Array(m).keys()]);
      return { base, rows: order.map(i => rows[i]), order };
    }
  }
  // Where base row j landed after the shuffle, so a combination of base rows can name the rows on screen.
  const baseAt = rows => rows.map(r => r.src).reduce((out, src, pos) => (src === undefined ? out : (out[src] = pos, out)), []);

  // =====================================================================
  // §2.1 Definitions
  // =====================================================================
  kind({
    id: 'vec-combo', sec: '2.1', type: 'gen', name: 'Combine the vectors', levels: 3,
    make(level, seed) {
      const t = tools(seed), names = [bv('x'), bv('y'), bv('z')];
      if (level === 2) { // backwards: solve α·x + y = z for x
        const al = t.pick([2, 3, -2, -3, 4]);
        let x, y, z;
        do { x = nzRow(t, 3, -3, 4); y = nzRow(t, 3, -4, 4); z = lcV([al, 1], [x, y]); } while (z.some(v => Math.abs(v) > 25) || z.every(v => v === 0));
        const d = z.map((v, i) => v - y[i]);
        return keypad({
          data: { al, y, z }, prompt: `Find the vector ${bv('x')} in <i>K</i><sub>3</sub> with<div class="big">${lcH([al, 1], [bv('x'), bv('y')])} = ${bv('z')}</div>${bv('y')} = ${vecH(y)}, &nbsp; ${bv('z')} = ${vecH(z)}`,
          fields: ['x1', 'x2', 'x3'], answer: x, answerHTML: `${bv('x')} = ${vecH(x)}`,
          hint: `Undo the steps: first take ${bv('y')} away from both sides, then divide by ${neg(al)}.`,
          diagnose: ans => ans.every((v, i) => v === d[i]) ? `That is ${neg(al)}${bv('x')} = ${bv('z')} − ${bv('y')}. Now divide by ${neg(al)}.`
            : ans.every((v, i) => al * v === z[i] + y[i]) ? `Take ${bv('y')} away from ${bv('z')}: adding it gives ${neg(al)}${bv('x')} + 2${bv('y')}.`
            : `With ${bv('x')} = ${vecH(ans)}, ${neg(al)}${bv('x')} + ${bv('y')} = ${vecH(lcV([al, 1], [ans, y]))}, not ${vecH(z)}.`,
          walk: () => [
            { html: `Add −${bv('y')} to both sides (additive inverse): ${neg(al)}${bv('x')} = ${bv('z')} − ${bv('y')}, entry by entry:<div class="sys">${z.map((v, i) => `<div>${neg(v)} − ${par(y[i])} = ${neg(d[i])}</div>`).join('')}</div>` },
            { html: `Divide each entry by ${neg(al)}: ${bv('x')} = ${vecH(x)}. Check: ${neg(al)}·${vecH(x)} + ${vecH(y)} = ${vecH(z)}.` }
          ]
        });
      }
      const n = level ? 4 : 3, m = level ? 3 : 2;
      let vs, cs, w;
      do { vs = [...Array(m)].map(() => nzRow(t, n, -3, 4)); cs = vs.map(() => t.nz(-3, 3)); w = lcV(cs, vs); }
      while (w.every(v => v === 0) || w.some(v => Math.abs(v) > 30));
      return keypad({
        data: { vs, cs }, prompt: `Find ${bv('w')} = ${lcH(cs, names.slice(0, m))}.<div class="sys">${vs.map((v, j) => `<div>${names[j]} = ${vecH(v)}</div>`).join('')}</div>`,
        fields: w.map((_, i) => 'w' + (i + 1)), answer: w, answerHTML: `${bv('w')} = ${vecH(w)}`,
        hint: 'Scale each vector entry by entry, then add the first entries, the second entries, and so on.',
        diagnose: ans => vecWrong(ans, w, i => entryH(cs, vs, i)),
        walk: () => [
          { html: `Entry by entry:<div class="sys">${w.map((_, i) => `<div>${entryH(cs, vs, i)}</div>`).join('')}</div>` },
          { html: `So ${bv('w')} = ${vecH(w)}.` }
        ]
      });
    }
  });

  kind({
    id: 'poly-combo', sec: '2.1', type: 'gen', name: 'Polynomials as vectors', levels: 3,
    make(level, seed) {
      const t = tools(seed), P = ['<i>p</i>', '<i>q</i>', '<i>r</i>'];
      if (level === 2) { // backwards: the k that removes one power of x
        const deg = 3, j = t.int(1, 3), k = t.nz(-4, 4), qj = t.nz(-3, 3);
        let p, q;
        do { p = [...Array(deg + 1)].map(() => t.int(-4, 4)); q = [...Array(deg + 1)].map(() => t.int(-3, 3)); q[j] = qj; p[j] = -k * qj; }
        while (p.filter(v => v !== 0).length < 3 || q.filter(v => v !== 0).length < 2 || Math.abs(p[j]) > 12);
        const mon = j === 1 ? '<i>x</i>' : `<i>x</i><sup>${j}</sup>`, r = p.map((v, i) => v + k * q[i]);
        return keypad({
          data: { p, q, j }, prompt: `For which ${KK} does <i>p</i> + ${KK}<i>q</i> have no ${mon} term?<div class="sys"><div><i>p</i> = ${polyH(p)}</div><div><i>q</i> = ${polyH(q)}</div></div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the ${mon} coefficient is ${neg(p[j])} + ${par(ans[0])}·${par(qj)} = ${neg(p[j] + ans[0] * qj)}, not 0.` },
          hint: `Only the ${mon} coefficients matter: the one in <i>p</i>, plus ${KK} times the one in <i>q</i>, must be 0.`,
          walk: () => [
            { html: `The ${mon} coefficient of <i>p</i> + ${KK}<i>q</i> is ${neg(p[j])} + ${KK}·${par(qj)}.` },
            { html: `${neg(p[j])} + ${par(qj)}${KK} = 0 gives ${par(qj)}${KK} = ${neg(-p[j])}, so ${KK} = ${neg(-p[j])} ÷ ${par(qj)} = ${neg(k)}.` },
            { html: `Then <i>p</i> + ${par(k)}<i>q</i> = ${polyH(r)}.` }
          ]
        });
      }
      const deg = level ? 3 : 2, m = level ? 3 : 2;
      let ps, cs, w;
      do { ps = [...Array(m)].map(() => [...Array(deg + 1)].map(() => t.int(-3, 4))); cs = ps.map(() => t.nz(-3, 3)); w = lcV(cs, ps); }
      while (ps.some(p => p.filter(v => v !== 0).length < 2) || w.filter(v => v !== 0).length < 2 || w.some(v => Math.abs(v) > 30));
      const shape = [...Array(deg + 1)].map((_, i) => `<i>a</i><sub>${i}</sub>${i === 0 ? '' : i === 1 ? '<i>x</i>' : `<i>x</i><sup>${i}</sup>`}`).join(' + ');
      const pow = i => (i === 0 ? 'number' : i === 1 ? '<i>x</i>' : `<i>x</i><sup>${i}</sup>`);
      return keypad({
        data: { ps, cs }, prompt: `Write ${lcH(cs, P.slice(0, m))} as ${shape}.<div class="sys">${ps.map((p, j) => `<div>${P[j]} = ${polyH(p)}</div>`).join('')}</div>`,
        fields: w.map((_, i) => 'a' + i), answer: w, answerHTML: polyH(w),
        hint: 'Polynomials add and scale like rows of numbers: work on the coefficients of each power of x separately.',
        diagnose: ans => vecWrong(ans, w, i => `the ${pow(i)} coefficients give ${entryH(cs, ps, i)}`),
        walk: () => [
          { html: `Power by power:<div class="sys">${w.map((_, i) => `<div>${pow(i)}: ${entryH(cs, ps, i)}</div>`).join('')}</div>` },
          { html: `So ${lcH(cs, P.slice(0, m))} = ${polyH(w)}.` }
        ]
      });
    }
  });

  // Sets with the usual + and multiplying by real numbers: which are linear spaces? Each says why.
  const SPACE_SETS = [
    [ // level 0: rows of R3
      t => { const a = t.nz(-4, 4), b = t.int(-3, 3); return { s: `rows with ${eq([1, a, b], 0)}`, f: 1, why: 'sums and multiples of solutions are solutions, and (0, 0, 0) is one' }; },
      t => { const a = t.nz(-4, 4), c = t.nz(-5, 5); return { s: `rows with ${eq([1, a, 0], c)}`, f: 0, why: `(0, 0, 0) fails it: 0 ≠ ${neg(c)}` }; },
      () => ({ s: `rows with ${X(0)} = ${X(1)} = ${X(2)}`, f: 1, why: 'these are the multiples of (1, 1, 1), and sums and multiples of those are multiples too' }),
      () => ({ s: `rows with ${X(0)} ≥ 0`, f: 0, why: '(1, 0, 0) is in it, but (−1)·(1, 0, 0) = (−1, 0, 0) is not' }),
      () => ({ s: `rows with ${X(0)}${X(1)} = 0`, f: 0, why: '(1, 0, 0) and (0, 1, 0) are in it, but their sum (1, 1, 0) is not' }),
      () => ({ s: 'rows of whole numbers', f: 0, why: '(1, 0, 0) is in it, but ½·(1, 0, 0) is not' }),
      () => ({ s: `rows with ${X(2)} = 0`, f: 1, why: 'sums and multiples of rows that end in 0 end in 0' }),
      t => { const c = t.nz(-5, 5); return { s: `rows with ${X(0)} = ${neg(c)}`, f: 0, why: `(0, 0, 0) is missing, and the sum of two such rows has ${X(0)} = ${neg(2 * c)}` }; }
    ],
    [ // level 1: polynomials and functions
      () => ({ s: 'polynomials of degree at most 3', f: 1, why: 'sums and multiples have degree at most 3, and 0 is one' }),
      () => ({ s: 'polynomials of degree exactly 3', f: 0, why: '<i>x</i>³ + <i>x</i> and −<i>x</i>³ are in it, but their sum <i>x</i> has degree 1; the zero polynomial is missing too' }),
      t => { const a = t.nz(-3, 3); return { s: `polynomials <i>p</i> with <i>p</i>(${neg(a)}) = 0`, f: 1, why: `if <i>p</i>(${neg(a)}) = 0 and <i>q</i>(${neg(a)}) = 0, then (<i>p</i> + <i>q</i>)(${neg(a)}) = 0 and (α<i>p</i>)(${neg(a)}) = 0` }; },
      t => { const a = t.nz(-4, 4); return { s: `polynomials <i>p</i> with <i>p</i>(0) = ${neg(a)}`, f: 0, why: `the zero polynomial is missing: its value at 0 is 0, not ${neg(a)}` }; },
      () => ({ s: 'polynomials with whole-number coefficients', f: 0, why: '1 is in it, but ½·1 is not' }),
      () => ({ s: 'functions <i>f</i> on [0, 1] with <i>f</i>(0) = 0', f: 1, why: 'sums and multiples still have the value 0 at 0, and the zero function is one' }),
      () => ({ s: 'functions <i>f</i> on [0, 1] with <i>f</i>(<i>t</i>) ≥ 0 everywhere', f: 0, why: 'the function 1 is in it, but (−1)·1 is not' }),
      () => ({ s: 'functions <i>f</i> on [0, 1] with <i>f</i>(1) = 2<i>f</i>(0)', f: 1, why: 'the condition survives sums and multiples, and the zero function meets it' }),
      t => { const a = t.nz(-3, 3); return { s: `functions <i>f</i> on [0, 1] with <i>f</i>(1) = ${neg(a)}`, f: 0, why: `the zero function is missing: its value at 1 is 0, not ${neg(a)}` }; }
    ]
  ];
  kind({
    id: 'space-or-not', sec: '2.1', type: 'gen', name: 'Which are linear spaces?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: the set has to hold the zero vector
        let r1, r2;
        do { r1 = t.nz(-6, 6); r2 = t.nz(-6, 6); } while (r1 === r2 || Math.abs(r1 * r2) > 30);
        const right = [r1 * r2, -(r1 + r2), 1], at = k => k * k - (r1 + r2) * k + r1 * r2;
        return keypad({
          data: { roots: [r1, r2], right }, prompt: `For which two values of ${KK} are these rows of R<sub>3</sub> a linear space?<div class="big">${X(0)} + ${KK}${X(1)} = ${kPoly(right)}</div>`,
          fields: ['k1', 'k2'], answer: [Math.min(r1, r2), Math.max(r1, r2)],
          test: twoRoots([r1, r2], v => `With ${KK} = ${neg(v)}, the right side is ${neg(at(v))}, not 0, so (0, 0, 0) is missing.`),
          hint: 'A linear space always holds the zero vector. Put (0, 0, 0) into the equation.',
          walk: () => [
            { html: `A linear space holds ${ZV} = (0, 0, 0), so 0 = ${kPoly(right)}.` },
            { html: `${kPoly(right)} = ${kFactor(r1)}${kFactor(r2)}, which is 0 for ${KK} = ${neg(Math.min(r1, r2))} and ${KK} = ${neg(Math.max(r1, r2))}.` },
            { html: `For those, the rows with ${X(0)} + ${KK}${X(1)} = 0 do form a space: sums and multiples of solutions are solutions.` }
          ]
        });
      }
      const make = list => list.map(f => f(t));
      let sets;
      do {
        const top = make(t.shuffle(SPACE_SETS[level]).slice(0, level ? 3 : 4));
        sets = t.shuffle(level ? top.concat(make(t.shuffle(SPACE_SETS[0]).slice(0, 1))) : top);
      } while (!sets.some(x => x.f) || sets.every(x => x.f));
      return choice({
        prompt: 'Numbers are real, and + and multiplying by a number are the usual ones. Which sets are linear spaces? Pick every one.', multi: true, fixed: true,
        options: sets.map(x => upper(x.s)), correct: sets.map((x, i) => (x.f ? i : -1)).filter(i => i >= 0), data: { sets },
        diagnose: p => { const bad = sets.find((x, i) => !x.f && p.includes(i)), miss = sets.find((x, i) => x.f && !p.includes(i)); return bad ? `${upper(bad.s)}: not a space, since ${bad.why}.` : miss ? `${upper(miss.s)}: a space, since ${miss.why}.` : ''; },
        hint: 'Try to step outside each set: add two of its vectors, or multiply one by −1 or ½. Check that the zero vector is in it.',
        walk: () => sets.map(x => ({ html: `<b>${upper(x.s)}</b>: ${x.f ? 'a linear space' : 'not a linear space'}, since ${x.why}.` }))
      }, seed);
    }
  });

  concept({
    id: 'c21-one-zero', sec: '2.1', name: 'Only one zero vector',
    prompt: 'Why can a linear space have only one zero vector?',
    options: [`If ${ZV} and ${ZV}′ are both zeros, then ${ZV}′ = ${ZV}′ + ${ZV} = ${ZV} + ${ZV}′ = ${ZV} (additive identity, then commutativity of addition)`, 'The additive identity axiom says there is exactly one', `Because 0·${bv('x')} = ${ZV} for every ${bv('x')}`, 'It can have two: one for each direction'],
    correct: 0, explain: `Use each zero on the other. The additive identity axiom only says a zero exists; that there is just one has to be proved.`
  });
  concept({
    id: 'c21-not-closed', sec: '2.1', name: 'A set that isn’t a space',
    prompt: `Why are the rows of R<sub>3</sub> with ${X(0)} + ${X(1)} = 1 not a linear space?`,
    options: ['The zero vector (0, 0, 0) is not in the set', 'Adding rows is not commutative there', 'A row has three entries but the condition uses two', 'Scaling by 1 fails: 1·x ≠ x'],
    correct: 0, explain: `0 + 0 = 0, not 1, so ${ZV} is missing. Sums leave the set too: (1, 0, 0) + (0, 1, 0) = (1, 1, 0) has ${X(0)} + ${X(1)} = 2.`
  });
  concept({
    id: 'c21-functions', sec: '2.1', name: 'Functions as vectors',
    prompt: 'The real functions on [0, 1] form a linear space, added and scaled point by point. What is its zero vector?',
    options: ['The function that is 0 at every point', 'The number 0', 'The function <i>f</i>(<i>t</i>) = <i>t</i>', 'There is none: functions are not vectors'],
    correct: 0, explain: 'The zero vector must leave every <i>f</i> unchanged when added: (<i>f</i> + <i>z</i>)(<i>t</i>) = <i>f</i>(<i>t</i>) at every <i>t</i>, so <i>z</i>(<i>t</i>) = 0 at every <i>t</i>.'
  });
  proofOrder({
    id: 'p21-zero-times', sec: '2.1', name: '0·x = 0',
    prompt: `Put the lines in order to prove that 0·${bv('x')} = ${ZV} for every vector ${bv('x')}.`,
    steps: [
      ['0 + 0 = 0', 'adding the number 0 changes nothing'],
      [`0·${bv('x')} = (0 + 0)·${bv('x')}`, 'write the number 0 as 0 + 0'],
      [`= 0·${bv('x')} + 0·${bv('x')}`, 'distributivity over numbers'],
      [`${ZV} = 0·${bv('x')}`, `add −(0·${bv('x')}) to both sides (additive inverse)`]
    ],
    hint: 'Split the number 0 as 0 + 0, then let distributivity over numbers split the product.',
    explain: `0·${bv('x')} equals itself added to itself. The only vector with that property is ${ZV}: take it away from both sides.`
  });
  proofLine({
    id: 'p21-minus-one', sec: '2.1', name: '(−1)·x = −x',
    prompt: `This proof that (−1)·${bv('x')} = −${bv('x')} has one wrong line. Tap it.`,
    lines: [
      [`${bv('x')} + (−1)·${bv('x')} = 1·${bv('x')} + (−1)·${bv('x')}`, 'scaling by 1'],
      [`= (1 + (−1))·${bv('x')}`, 'distributivity over numbers'],
      [`= 0·${bv('x')} = ${bv('x')}`, `1 + (−1) = 0, and 0·${bv('x')} = ${bv('x')}`],
      [`(−1)·${bv('x')} = −${bv('x')}`, `it adds to ${bv('x')} to give ${ZV}, and a vector has only one negative`]
    ],
    wrong: 2, hint: 'Check what each line computes, not only the reason it gives.',
    explain: `0·${bv('x')} is the zero vector, not ${bv('x')}: 0·${bv('x')} = ${ZV} was proved on its own. So the sum comes to ${ZV}, which is what makes (−1)·${bv('x')} the negative of ${bv('x')}.`
  });
  // A Boss: a strange way to multiply by numbers. Which axiom breaks, if any?
  /* A strange multiplication: a pair, triple or set with + or · changed. s says what it is, c is the axiom that
     fails (an index into the options: 0 = scaling by 1 … 3 = distributivity over vectors, 4 = none), and walk explains it in steps: what the
     rule does, which axioms survive, then the failing one worked out, its left side against its right. */
  const STRANGE = [
    { s: `pairs (${X(0)}, ${X(1)}) of real numbers, the usual +, and α·(${X(0)}, ${X(1)}) = (α${X(0)}, 0)`, c: 0, walk: [
      `The rule scales ${X(0)} as usual, but throws ${X(1)} away: every product ends in 0.`,
      `Scaling by 1 asks that 1·${bv('x')} = ${bv('x')}. Take ${bv('x')} = (1,&nbsp;1): the rule gives 1·(1,&nbsp;1) = (1·1,&nbsp;0) = (1,&nbsp;0).`,
      `(1,&nbsp;0) ≠ (1,&nbsp;1), so <b>scaling by 1 fails</b>.`,
      `Scaling twice and both distributive laws still hold: on both sides of each, the first entries scale as usual and the second is 0.`] },
    { s: `pairs (${X(0)}, ${X(1)}) of real numbers, the usual +, and α·(${X(0)}, ${X(1)}) = (α${X(0)}, ${X(1)})`, c: 2, walk: [
      `The rule scales ${X(0)} as usual, but leaves ${X(1)} as it is.`,
      `Scaling by 1 and scaling twice hold: 1·(${X(0)},&nbsp;${X(1)}) = (${X(0)},&nbsp;${X(1)}), and α·(β·${bv('x')}) = (αβ${X(0)},&nbsp;${X(1)}) = (αβ)·${bv('x')}.`,
      `Distributivity over numbers asks that (α + β)${bv('x')} = α${bv('x')} + β${bv('x')}. Take α = β = 1 and ${bv('x')} = (0,&nbsp;1). Left side: (1&nbsp;+&nbsp;1)·(0,&nbsp;1) = 2·(0,&nbsp;1) = (0,&nbsp;1), since ${X(1)} is left as it is.`,
      `Right side: 1·(0,&nbsp;1) + 1·(0,&nbsp;1) = (0,&nbsp;1) + (0,&nbsp;1) = (0,&nbsp;2). The sides differ, so <b>distributivity over numbers fails</b>: scaling never touches ${X(1)}, but adding does.`] },
    { s: `pairs (${X(0)}, ${X(1)}) of real numbers, the usual +, and α·(${X(0)}, ${X(1)}) = (α²${X(0)}, α²${X(1)})`, c: 2, walk: [
      `The rule multiplies each entry by α² instead of α.`,
      `Scaling by 1, scaling twice and distributivity over vectors hold: 1² = 1, α²β² = (αβ)², and α² spreads over a sum just as α does.`,
      `Distributivity over numbers asks that (α + β)${bv('x')} = α${bv('x')} + β${bv('x')}. Take α = β = 1 and ${bv('x')} = (1,&nbsp;0). Left side: (1&nbsp;+&nbsp;1)·(1,&nbsp;0) = 2·(1,&nbsp;0) = (2²·1,&nbsp;0) = (4,&nbsp;0).`,
      `Right side: 1·(1,&nbsp;0) + 1·(1,&nbsp;0) = (1,&nbsp;0) + (1,&nbsp;0) = (2,&nbsp;0). 4 ≠ 2, so <b>distributivity over numbers fails</b>, because (α + β)² ≠ α² + β².`] },
    { s: `positive real numbers, with “sum” <i>x</i> ⊕ <i>y</i> = <i>xy</i> and α⊙<i>x</i> = <i>x</i><sup>α</sup>`, c: 4, walk: [
      `Here “adding” means multiplying, and “scaling” by α means raising to the power α. Both give a positive number again.`,
      `The addition axioms: commutativity, since <i>xy</i> = <i>yx</i>, and associativity: grouping doesn’t matter. The zero vector is the number 1, since <i>x</i> ⊕ 1 = <i>x</i>. The negative of <i>x</i> is 1/<i>x</i>, since <i>x</i> ⊕ 1/<i>x</i> = 1.`,
      `Scaling by 1 and scaling twice: <i>x</i><sup>1</sup> = <i>x</i>, and (<i>x</i><sup>β</sup>)<sup>α</sup> = <i>x</i><sup>αβ</sup>.`,
      `Both distributive laws: <i>x</i><sup>α+β</sup> = <i>x</i><sup>α</sup><i>x</i><sup>β</sup>, and (<i>xy</i>)<sup>α</sup> = <i>x</i><sup>α</sup><i>y</i><sup>α</sup>. Every axiom holds, so <b>it is a linear space</b>.`] }
  ];
  kind({
    id: 'b21-strange', sec: '2.1', type: 'boss', name: 'A strange multiplication', levels: 1,
    make(level, seed) {
      const v = tools(seed).pick(STRANGE);
      return choice({
        prompt: `Take ${v.s}. Which axiom fails?`, fixed: true,
        options: [`Scaling by 1: 1·${bv('x')} = ${bv('x')}`, `Scaling twice: α(β${bv('x')}) = (αβ)${bv('x')}`, `Distributivity over numbers: (α + β)${bv('x')} = α${bv('x')} + β${bv('x')}`, `Distributivity over vectors: α(${bv('x')} + ${bv('y')}) = α${bv('x')} + α${bv('y')}`, 'None: it is a linear space'],
        correct: v.c, data: { v },
        hint: 'Try each axiom on a simple vector, such as (1, 0) or (0, 1), with α = β = 1.',
        walk: () => v.walk.map(html => ({ html }))
      }, seed);
    }
  });

  /* Filling out §2.1 (docs/plans/chapter-2.md). The number line with another sum and another multiple:
     x ⊕ y = x + y − z and α ⊙ x = α(x − z) + z. All eight axioms hold, and the zero vector is z. */
  const minusH = (v, c) => `${v} ${c < 0 ? '+' : '−'} ${Math.abs(c)}`, plusH = (v, c) => minusH(v, -c), NX = '<i>x</i>', NY = '<i>y</i>';
  const oddRules = z => `${NX} ⊕ ${NY} = ${minusH(`${NX} + ${NY}`, z)}<br>α ⊙ ${NX} = ${plusH(`α(${minusH(NX, z)})`, z)}`;
  kind({
    id: 'odd-space', sec: '2.1', type: 'gen', name: 'An unusual space', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // which multiple goes with this sum? Scaling by 1 and by 0 decide it
        const c = t.nz(-9, 9), sum = `${NX} ⊕ ${NY} = ${plusH(`${NX} + ${NY}`, c)}`;
        return keypad({
          data: { c }, prompt: `The real numbers are to be a linear space with a new sum and a new multiple:<div class="big">${sum}<br>α ⊙ ${NX} = α${NX} + ${KK}α + <i>m</i></div>Find ${KK} and <i>m</i>.`,
          fields: ['k', 'm'], answer: [c, -c],
          hint: `Two facts hold in every space: 1 ⊙ ${NX} = ${NX}, and 0 ⊙ ${NX} is the zero vector. Find the zero vector of ⊕ first.`,
          diagnose: ans => ans[0] + ans[1] !== 0 ? `Then 1 ⊙ ${NX} = ${plusH(NX, ans[0] + ans[1])}, not ${NX}: scaling by 1 fails.`
            : `Then 0 ⊙ ${NX} = ${neg(ans[1])}, but the zero vector is ${neg(-c)}: ${NX} ⊕ ${par(-c)} = ${NX}.`,
          walk: () => [
            { html: `The zero vector <i>z</i> has ${NX} ⊕ <i>z</i> = ${NX}, so <i>z</i> ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0 and <i>z</i> = ${neg(-c)}.` },
            { html: `0 ⊙ ${NX} must be the zero vector: 0 + 0 + <i>m</i> = ${neg(-c)}, so <i>m</i> = ${neg(-c)}.` },
            { html: `Scaling by 1: 1 ⊙ ${NX} = ${NX} + ${KK} + <i>m</i> must be ${NX}, so ${KK} = −<i>m</i> = ${neg(c)}.` },
            { html: `Then α ⊙ ${NX} = ${minusH(`α(${plusH(NX, c)})`, c)}, and all eight axioms hold.` }
          ]
        });
      }
      const z = t.nz(-6, 6);
      let x, y;
      do { x = t.int(-9, 9); y = t.int(-9, 9); } while (x === z || y === z || x === y || x === 0 || y === 0);
      const intro = `Take the real numbers with a new sum and a new multiple:<div class="big">${oddRules(z)}</div>`;
      if (level === 0) return keypad({
        data: { z, x }, prompt: `${intro}They form a linear space. Find its zero vector <i>z</i>, and the negative <i>n</i> of the vector ${neg(x)}.`,
        fields: ['z', 'n'], answer: [z, 2 * z - x],
        hint: `The zero vector changes nothing: ${NX} ⊕ <i>z</i> = ${NX}. The negative of ${neg(x)} adds to it to give <i>z</i>, not 0.`,
        diagnose: ans => ans[0] !== z ? `${neg(x)} ⊕ ${par(ans[0])} = ${neg(x + ans[0] - z)}, not ${neg(x)}, so ${neg(ans[0])} is not the zero vector.`
          : `${neg(x)} ⊕ ${par(ans[1])} = ${neg(x + ans[1] - z)}, but it must be the zero vector, ${neg(z)}.`,
        walk: () => [
          { html: `Zero vector: ${NX} ⊕ <i>z</i> = ${minusH(`${NX} + <i>z</i>`, z)} must be ${NX}, so <i>z</i> = ${neg(z)}.` },
          { html: `Negative: ${neg(x)} ⊕ <i>n</i> must be the zero vector: ${minusH(`${neg(x)} + <i>n</i>`, z)} = ${neg(z)}, so <i>n</i> = ${neg(2 * z - x)}.` },
          { html: `Check: (−1) ⊙ ${par(x)} = ${plusH(`(−1)·(${minusH(neg(x), z)})`, z)} = ${neg(2 * z - x)}, the same.` }
        ]
      });
      const al = t.nz(-3, 4), be = t.nz(-3, 4), u = al * (x - z) + z, v = be * (y - z) + z, w = u + v - z;
      return keypad({
        data: { z, x, y, al, be }, prompt: `${intro}Find <i>w</i> = (${neg(al)} ⊙ ${par(x)}) ⊕ (${neg(be)} ⊙ ${par(y)}).`,
        fields: ['w'], answer: [w],
        hint: 'Work out the two multiples first, each with the second rule. Then add them with the first.',
        diagnose: ans => ans[0] === al * x + be * y ? `That is ${neg(al)}·${par(x)} + ${par(be)}·${par(y)}, with the usual sum and multiple. Use the new rules.`
          : ans[0] === u + v ? `The multiples are ${neg(u)} and ${neg(v)}, but ⊕ also ${z < 0 ? 'adds' : 'takes away'} ${Math.abs(z)}.`
          : `The multiples are ${neg(u)} and ${neg(v)}. Now put them into ⊕.`,
        walk: () => [
          { html: `${neg(al)} ⊙ ${par(x)} = ${plusH(`${par(al)}·(${minusH(neg(x), z)})`, z)} = ${neg(u)}.` },
          { html: `${neg(be)} ⊙ ${par(y)} = ${plusH(`${par(be)}·(${minusH(neg(y), z)})`, z)} = ${neg(v)}.` },
          { html: `${neg(u)} ⊕ ${par(v)} = ${minusH(`${neg(u)} + ${par(v)}`, z)} = ${neg(w)}.` }
        ]
      });
    }
  });
  concept({ // Problem 2; Problem 1 is a version of c21-not-closed
    id: 'c21-plane', sec: '2.1', name: 'Part of the plane',
    prompt: `From the vectors of the plane R<sub>2</sub>, take away every vector parallel to one given line. Do the rest form a linear space?`,
    options: [`No: ${ZV} is gone, and two of the rest can add up to a vector along the line`, 'Yes: what is left still fills almost the whole plane', 'Yes: multiplying by a number never changes a direction', 'No: vectors of the rest can’t be added at all'],
    correct: 0, explain: `Take the line ${X(1)} = 0. Then (1, 1) and (1, −1) are left, but their sum (2, 0) was taken away. So was ${ZV}, which is parallel to every line.`
  });
  proofOrder({
    id: 'p21-one-zero', sec: '2.1', name: 'One zero vector',
    prompt: `Put the lines in order to prove that a linear space has only one zero vector.`,
    steps: [
      [`${ZV}<sub>1</sub> and ${ZV}<sub>2</sub> are both zero vectors`, `suppose there are two: adding either to any ${bv('x')} gives ${bv('x')}`],
      [`${ZV}<sub>1</sub> = ${ZV}<sub>1</sub> + ${ZV}<sub>2</sub>`, `additive identity: adding ${ZV}<sub>2</sub> changes nothing`],
      [`= ${ZV}<sub>2</sub> + ${ZV}<sub>1</sub>`, 'commutativity of addition'],
      [`= ${ZV}<sub>2</sub>`, `additive identity: adding ${ZV}<sub>1</sub> changes nothing`]
    ],
    hint: 'Suppose there are two, and add them to each other.',
    explain: `Each zero is used on the other: ${ZV}<sub>1</sub> + ${ZV}<sub>2</sub> is ${ZV}<sub>1</sub> seen one way and ${ZV}<sub>2</sub> seen the other.`
  });
  // Problem 3's space: the positive numbers, where the sum is xy and the multiple is x to the power α.
  const POWER_RULES = `${NX} ⊕ ${NY} = ${NX}${NY}<br>α ⊙ ${NX} = ${NX}<sup>α</sup>`;
  kind({
    id: 'b21-powers', sec: '2.1', type: 'boss', name: 'Combining positive numbers', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let p, q, al, be, N;
      do { [p, q] = t.pick([[2, 3], [2, 5], [3, 5], [2, 6], [3, 6], [2, 10], [5, 10], [6, 3]]); al = t.nz(-3, 5); be = t.nz(-2, 4); N = p ** al * q ** be; }
      while (Math.abs(N - Math.round(N)) > 1e-9 || N < 2 || N > 1000);
      N = Math.round(N);
      const pw = (b, e) => `${b}<sup>${neg(e)}</sup>`, primes = n => { const out = []; for (let d = 2; n > 1; d++) while (n % d === 0) { out.push(d); n /= d; } return out; };
      return keypad({
        data: { p, q, N }, prompt: `The positive numbers form a linear space with<div class="big">${POWER_RULES}</div>In it, find whole numbers α, β with<div class="big">(α ⊙ ${p}) ⊕ (β ⊙ ${q}) = ${N}</div>`,
        fields: ['al', 'be'], answer: [al, be], answerHTML: `α = ${neg(al)}, β = ${neg(be)}`,
        hint: `With the usual signs this says ${p}<sup>α</sup>·${q}<sup>β</sup> = ${N}. Split ${N} into primes.`,
        diagnose: ans => `${pw(p, ans[0])}·${pw(q, ans[1])} is not ${N}.`,
        walk: () => [
          { html: `In the usual signs: ${p}<sup>α</sup>·${q}<sup>β</sup> = ${N}.` },
          { html: `In primes, ${[p, q].filter(n => primes(n).length > 1).map(n => `${n} = ${primes(n).join('·')} and `).join('')}${N} = ${primes(N).join('·')}. Match the number of times each prime appears.` },
          { html: `α = ${neg(al)} and β = ${neg(be)}: ${pw(p, al)}·${pw(q, be)} = ${N}. So ${N} is a linear combination of ${p} and ${q} in this space.` }
        ]
      });
    }
  });
  const fibs = ([a, b], n) => { const s = [a, b]; while (s.length < n) s.push(s[s.length - 1] + s[s.length - 2]); return s; };
  kind({
    id: 'b21-sequences', sec: '2.1', type: 'boss', name: 'Sequences as vectors', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let a, b, al, be, c;
      do { a = [t.int(-2, 3), t.int(-2, 4)]; b = [t.int(-2, 3), t.int(-2, 4)]; al = t.nz(-3, 4); be = t.nz(-3, 4); c = lcV([al, be], [a, b]); }
      while (a[0] * b[1] === a[1] * b[0] || [a, b].some(v => v.filter(x => x === 0).length) || c.some(v => v === 0 || Math.abs(v) > 15));
      const A = fibs(a, 6), B = fibs(b, 6), C = fibs(c, 6), seq4 = s => `(${s.slice(0, 4).map(neg).join(', ')}, …)`;
      return keypad({
        data: { a, b, c }, prompt: `Take all sequences in which each term, from the third on, is the sum of the two before it. Added and scaled term by term, they form a linear space. Three of them:<div class="sys"><div>${bv('x')} = ${seq4(A)}</div><div>${bv('y')} = ${seq4(B)}</div><div>${bv('w')} = (${neg(c[0])}, ${neg(c[1])}, …)</div></div>Find α, β with ${bv('w')} = α${bv('x')} + β${bv('y')}, then the sixth term of ${bv('w')}.`,
        fields: ['al', 'be', 'w6'], answer: [al, be, C[5]], answerHTML: `α = ${neg(al)}, β = ${neg(be)}; the sixth term is ${neg(C[5])}`,
        hint: 'The first two terms decide the whole sequence, so α and β only have to match those two.',
        diagnose: ans => { const g = lcV(ans.slice(0, 2), [a, b]); return g.some((v, i) => v !== c[i]) ? `With these α and β the first two terms are ${neg(g[0])} and ${neg(g[1])}, not ${neg(c[0])} and ${neg(c[1])}.` : `α and β are right. The terms run ${C.slice(0, 5).map(neg).join(', ')}: add the last two.`; },
        walk: () => [
          { html: `Match the first two terms:<div class="sys">${c.map((v, i) => `<div>${lcH([a[i], b[i]], ['α', 'β'])} = ${neg(v)}</div>`).join('')}</div>So α = ${neg(al)} and β = ${neg(be)}.` },
          { html: `The other terms then match by themselves: both sides obey the same rule, so equal first terms make equal sequences.` },
          { html: `${bv('w')} = (${C.map(neg).join(', ')}, …), so its sixth term is ${neg(C[5])}. Check: ${par(al)}·${par(A[5])} + ${par(be)}·${par(B[5])} = ${neg(C[5])}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §2.2 Linear dependence
  // =====================================================================
  kind({
    id: 'dep-k', sec: '2.2', type: 'gen', name: 'Find k so they’re dependent', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) { // two vectors: one a multiple of the other
        let x, m, j;
        do { x = nzRow(t, 3, -4, 4); m = t.pick([2, 3, -1, -2, -3]); j = t.int(0, 2); } while (x[j] === 0 || x.filter(v => v !== 0).length < 2);
        const y = x.map((v, i) => (i === j ? KK : m * v)), k = m * x[j], ref = [0, 1, 2].find(i => i !== j && x[i] !== 0);
        return keypad({
          data: { x, m, j }, prompt: `For which ${KK} are these two vectors linearly dependent?<div class="sys"><div>${bv('x')} = ${vecH(x)}</div><div>${bv('y')} = ${vecH(y)}</div></div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, ${bv('y')} = ${vecH(x.map((v, i) => (i === j ? ans[0] : m * v)))} is not a multiple of ${bv('x')}: entry ${ref + 1} is ${neg(m)} times that of ${bv('x')}, but entry ${j + 1} isn’t.` },
          hint: 'Two vectors are dependent exactly when one is a multiple of the other. Find the multiple from an entry without k.',
          walk: () => [
            { html: `Entry ${ref + 1}: ${neg(m * x[ref])} = ${neg(m)}·${par(x[ref])}, so ${bv('y')} must be ${neg(m)}·${bv('x')}.` },
            { html: `Entry ${j + 1} then gives ${KK} = ${neg(m)}·${par(x[j])} = ${neg(k)}.` }
          ]
        });
      }
      let M, cellsK, roots, Dk;
      if (level === 1) { // three vectors, k once: D is linear in k
        for (;;) {
          const { rows } = rankRows(t, 3, 3, 2, -3, 4);
          M = rows.map(r => r.v.slice());
          const i = rows.findIndex(r => r.how), j = t.int(0, 2), k = M[i][j];
          cellsK = [[i, j]];
          Dk = v => det(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x))));
          if (k !== 0 && Math.abs(k) <= 15 && Dk(k + 1) !== Dk(k)) { roots = [k]; break; }
        }
      } else { // k twice: D is a quadratic in k with two whole roots
        for (;;) {
          M = [...Array(3)].map(() => [...Array(3)].map(() => t.int(-3, 3)));
          const [r1, r2] = two(t, 3), [c1, c2] = two(t, 3);
          cellsK = [[r1, c1], [r2, c2]];
          Dk = v => det(M.map((r, a) => r.map((x, b) => (cellsK.some(([p, q]) => p === a && q === b) ? v : x))));
          const c = Dk(0), s = Dk(1), d = Dk(-1), A = (s + d) / 2 - c, B = (s - d) / 2;
          if (A === 0) continue;
          const disc = B * B - 4 * A * c, sq = Math.round(Math.sqrt(disc));
          if (disc <= 0 || sq * sq !== disc || (-B + sq) % (2 * A) !== 0 || (-B - sq) % (2 * A) !== 0) continue;
          roots = [(-B - sq) / (2 * A), (-B + sq) / (2 * A)].sort((p, q) => p - q);
          if (roots.every(r => r !== 0 && Math.abs(r) <= 9)) break;
        }
      }
      const shown = M.map((r, a) => r.map((x, b) => (cellsK.some(([p, q]) => p === a && q === b) ? KK : x)));
      const c0 = Dk(0), c1 = (Dk(1) - Dk(-1)) / 2, c2 = (Dk(1) + Dk(-1)) / 2 - c0, D = [c0, c1, c2];
      const names = [0, 1, 2].map(xv);
      const why = v => `With ${KK} = ${neg(v)}, the determinant is ${neg(Dk(v))}, not 0, so the vectors are independent.`;
      return keypad({
        data: { M, cellsK }, prompt: `For which ${level === 2 ? 'two values of ' : ''}${KK} are these vectors linearly dependent?<div class="sys">${shown.map((r, a) => `<div>${names[a]} = ${vecH(r)}</div>`).join('')}</div>`,
        fields: level === 2 ? ['k1', 'k2'] : ['k'], answer: roots,
        test: level === 2 ? twoRoots(roots, why) : ans => (ans[0] === roots[0] ? { ok: true, why: '' } : { ok: false, why: why(ans[0]) }),
        hint: 'Three vectors of K<sub>3</sub> are dependent exactly when the determinant with them as rows is 0. Write it out in k.',
        walk: () => [
          { html: 'Put the vectors as the rows of a determinant. They are dependent exactly when it is 0.', board: { n: 3, cells: shown.map(r => r.map(cell)), bars: 'det' } },
          { html: `Its six terms: <i>D</i> = ${sixTerms(shown)} = ${kPoly(D)}.` },
          { html: level === 2 ? `${kPoly(D)} = ${c2 === 1 ? '' : c2 === -1 ? '−' : neg(c2)}${kFactor(roots[0])}${kFactor(roots[1])}, which is 0 for ${KK} = ${neg(roots[0])} and ${KK} = ${neg(roots[1])}.`
            : `${kPoly(D)} = 0 gives ${par(c1)}${KK} = ${neg(-c0)}, so ${KK} = ${neg(roots[0])}.` }
        ]
      });
    }
  });

  kind({
    id: 'find-relation', sec: '2.2', type: 'gen', name: 'Find the relation', levels: 3,
    make(level, seed) {
      const t = tools(seed), m = level === 0 ? 2 : 3, n = level === 1 ? 4 : 3;
      let vs, cs, z;
      for (;;) {
        vs = level === 2 ? unimod(t, 3) : [...Array(m)].map(() => [...Array(n)].map(() => t.int(-3, 4)));
        if (S.rank(vs) < m) continue;
        cs = vs.map(() => t.nz(-3, 3)); z = lcV(cs, vs);
        if (!z.some(v => Math.abs(v) > 20) && !z.every(v => v === 0)) break;
      }
      const names = level === 2 ? [0, 1, 2].map(xv) : [bv('x'), bv('y'), bv('w')].slice(0, m), last = level === 2 ? xv(3) : bv('z');
      const greek = ['α', 'β', 'γ'].slice(0, m);
      return keypad({
        data: { vs, z }, prompt: (level === 2 ? `Four vectors in <i>K</i><sub>3</sub> are always dependent. Find ${greek.join(', ')} with` : `These vectors are dependent. Find ${greek.join(', ')} with`)
          + `<div class="big">${last} = ${greek.map((g, j) => g + names[j]).join(' + ')}</div><div class="sys">${vs.map((v, j) => `<div>${names[j]} = ${vecH(v)}</div>`).join('')}<div>${last} = ${vecH(z)}</div></div>`,
        fields: ['al', 'be', 'ga'].slice(0, m), answer: cs, answerHTML: `${last} = ${lcH(cs, names)}`,
        hint: 'Each entry gives one equation in the coefficients. Start with an entry that has a 0 or a 1 in it.',
        diagnose: ans => `With these, ${lcH(ans, names)} = ${vecH(lcV(ans, vs))}, not ${vecH(z)}.`,
        walk: () => [
          { html: `Entry by entry:${entryEqs(vs, greek, z)}` },
          { html: `So ${cs.map((c, j) => `${greek[j]} = ${neg(c)}`).join(', ')}. Check: ${z.map((_, i) => entryH(cs, vs, i)).join(', ')}.` }
        ]
      });
    }
  });

  // Sets of vectors whose dependence can be seen without a determinant.
  const QUICK_SETS = [
    t => { const u = nzRow(t, 3, -3, 3), w = nzRow(t, 3, -3, 3); return { vs: t.shuffle([u, [0, 0, 0], w]), dep: 1, why: `it holds ${ZV}: 1·${ZV} is a combination giving ${ZV} with a coefficient that isn’t 0` }; },
    t => { const u = nzRow(t, 3, -3, 3), m = t.pick([2, -2, 3, -1]), w = nzRow(t, 3, -3, 3); return { vs: t.shuffle([u, u.map(v => m * v), w]), dep: 1, why: `one vector is ${neg(m)} times another` }; },
    t => ({ vs: [nzRow(t, 2, -4, 4), nzRow(t, 2, -4, 4), nzRow(t, 2, -4, 4)], dep: 1, why: `three vectors in <i>K</i><sub>2</sub> are too many: the rank of their rows is at most 2` }),
    t => { const u = nzRow(t, 3, -3, 3), w = nzRow(t, 3, -3, 3); return { vs: t.shuffle([u, w, u.map((v, i) => v + w[i])]), dep: 1, why: 'one vector is the sum of the other two' }; },
    t => { const a = t.nz(-3, 3), b = t.int(-3, 3), c = t.int(-3, 3), d = t.nz(-3, 3), e = t.int(-3, 3), f = t.nz(-3, 3); return { vs: [[a, b, c], [0, d, e], [0, 0, f]], dep: 0, why: `the determinant with them as rows is the product down the diagonal, ${par(a)}·${par(d)}·${par(f)} = ${neg(a * d * f)}, not 0` }; },
    t => { let u, w; do { u = nzRow(t, 3, -3, 3); w = nzRow(t, 3, -3, 3); } while (S.rank([u, w]) < 2); return { vs: [u, w], dep: 0, why: 'two vectors are dependent only when one is a multiple of the other, and these aren’t' }; }
  ];
  kind({
    id: 'dep-or-not-2', sec: '2.2', type: 'gen', name: 'Dependent or not', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) {
        let sets;
        do sets = t.shuffle(QUICK_SETS).slice(0, 4).map(f => f(t)); while (sets.every(s => s.dep) || !sets.some(s => s.dep));
        const show = s => s.vs.map(vecH).join(', ');
        return choice({
          prompt: 'Which of these sets of vectors are linearly dependent? Pick every one. Each can be seen without computing.', multi: true, fixed: true,
          options: sets.map(show), correct: sets.map((s, i) => (s.dep ? i : -1)).filter(i => i >= 0), data: { sets },
          diagnose: p => { const bad = sets.find((s, i) => !s.dep && p.includes(i)), miss = sets.find((s, i) => s.dep && !p.includes(i)); return bad ? `${show(bad)} is independent: ${bad.why}.` : miss ? `${show(miss)} is dependent: ${miss.why}.` : ''; },
          hint: 'Look for the zero vector, a multiple, a sum, or more vectors than entries.',
          walk: () => sets.map(s => ({ html: `${show(s)}: ${s.dep ? 'dependent' : 'independent'}, since ${s.why}.` }))
        }, seed);
      }
      const n = level ? 4 : 3, dep = t.r() < 0.5;
      let M, how = '';
      for (;;) {
        if (dep) {
          const { rows } = rankRows(t, n, n, n - 1, -3, 4);
          M = rows.map(r => r.v);
          const i = rows.findIndex(r => r.how);
          how = `${xv(i)} = ${lcH(rows[i].how, baseAt(rows).map(xv))}`;
        } else M = [...Array(n)].map(() => nzRow(t, n, -3, 4));
        if ((det(M) === 0) === dep && !M.some(r => r.every(v => v === 0))) break;
      }
      return choice({
        prompt: `Are these vectors linearly dependent?<div class="sys">${M.map((r, i) => `<div>${xv(i)} = ${vecH(r)}</div>`).join('')}</div>`,
        options: ['Yes: they are linearly dependent', 'No: they are linearly independent'], correct: dep ? 0 : 1, fixed: true, data: { M },
        hint: `${n} vectors of <i>K</i><sub>${n}</sub> are dependent exactly when the determinant with them as rows is 0. Look for a combination first.`,
        walk: () => [
          { html: `${n} vectors of <i>K</i><sub>${n}</sub> are dependent exactly when one of them is a combination of the others. The same test: the determinant with them as rows is 0.`, board: numBoard(M, { bars: 'det' }) },
          dep ? { html: `Here ${how}: check it entry by entry.` }
            : { html: `None is a plain multiple or sum of the others, so find the determinant. ${detHow(M)}.` },
          { html: dep ? 'One vector is a combination of the others, so <b>yes</b>, they are dependent, and the determinant is 0.' : `The determinant is ${neg(det(M))}, not 0, so <b>no</b>: they are independent.` }
        ]
      }, seed);
    }
  });

  concept({
    id: 'c22-has-zero', sec: '2.2', name: 'A set with 0 in it',
    prompt: `A set of vectors includes the zero vector ${ZV}. Is the set linearly dependent?`,
    options: ['Yes, always', 'No, never', 'Only if another vector is a multiple of it', 'Only in <i>K</i><sub>1</sub>'], correct: 0,
    explain: `Give ${ZV} the coefficient 1 and every other vector 0. The combination is ${ZV}, and not every coefficient is 0.`
  });
  concept({
    id: 'c22-part', sec: '2.2', name: 'Part of an independent set',
    prompt: `${bv('x')}, ${bv('y')}, ${bv('z')} are linearly independent. Are ${bv('x')} and ${bv('y')}?`,
    options: [`Yes: if α${bv('x')} + β${bv('y')} = ${ZV}, then α${bv('x')} + β${bv('y')} + 0·${bv('z')} = ${ZV}, so α = β = 0`, 'Not always: it depends on the vectors', `Only if ${bv('z')} ≠ ${ZV}`, 'Only in <i>K</i><sub>3</sub>'], correct: 0,
    explain: 'A relation among some of the vectors is a relation among all of them, with 0 for the rest. Independence of all rules it out.'
  });
  concept({
    id: 'c22-too-many', sec: '2.2', name: 'Too many vectors',
    prompt: 'Four vectors in <i>K</i><sub>3</sub> are always linearly dependent. What forces it?',
    options: ['The matrix with them as rows is 4 × 3, so its rank is at most 3, and some row is a combination of the rows through a basis minor', 'One of them must be the zero vector', 'Two of them must be equal', 'Nothing: four vectors can be independent'], correct: 0,
    explain: 'A minor can’t be bigger than 3 × 3 here, so the rank is at most 3. A row outside the basis minor is a combination of the rows through it.'
  });
  proofNext({
    id: 'p22-solve', sec: '2.2', name: 'One is a combination',
    prompt: `Claim: if ${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub> are linearly dependent, one of them is a combination of the others. So far:${sofar([
      [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${bv('x')}<sub><i>k</i></sub> = ${ZV}, with some α ≠ 0`, 'dependent'],
      ['Say α<sub>1</sub> ≠ 0', 'renumber the vectors if needed']])}Which line comes next?`,
    options: [
      [`${xv(0)} = −(α<sub>2</sub>/α<sub>1</sub>)${xv(1)} − ⋯ − (α<sub><i>k</i></sub>/α<sub>1</sub>)${bv('x')}<sub><i>k</i></sub>`, 'move the other terms across, then divide by α<sub>1</sub>, which isn’t 0'],
      [`${xv(0)} = ${ZV}`, 'α<sub>1</sub> ≠ 0'],
      ['Each of the vectors is a combination of the others', 'the same division for each']
    ], correct: 0, hint: 'Pick a coefficient that isn’t 0, and solve for its vector.',
    explain: 'Only a vector whose coefficient isn’t 0 can be solved for. In 2' + xv(0) + ' − ' + xv(1) + ' + 0·' + xv(2) + ' = ' + ZV + ', the vector ' + xv(2) + ' may be no combination of the others.'
  });
  kind({
    id: 'b22-poly-dep', sec: '2.2', type: 'boss', name: 'Dependent polynomials', levels: 1,
    make(level, seed) {
      const t = tools(seed), a = t.nz(-5, 5), b = t.pick([1, -1]), k = -a * b; // dependent exactly when a + bk = 0
      const ps = [[a, 1, 0], [0, 1, b]];
      const D = v => det([[a, 1, 0], [0, 1, b], [v, 0, 1]]);
      const p3 = `${KK} + <i>x</i><sup>2</sup>`;
      return keypad({
        data: { a, b }, prompt: `For which ${KK} are these polynomials linearly dependent?<div class="sys"><div><i>p</i><sub>1</sub> = ${polyH(ps[0])}</div><div><i>p</i><sub>2</sub> = ${polyH(ps[1])}</div><div><i>p</i><sub>3</sub> = ${p3}</div></div>`,
        fields: ['k'], answer: [k],
        test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the determinant of the coefficients is ${neg(D(ans[0]))}, not 0, so they are independent.` },
        hint: 'A polynomial a + bx + cx² is the row (a, b, c) of its coefficients. Then it is three vectors of K<sub>3</sub>.',
        walk: () => [
          { html: 'Write each polynomial as the row of its coefficients of 1, <i>x</i>, <i>x</i>²:', board: { n: 3, cells: [[a, 1, 0], [0, 1, b], [KK, 0, 1]].map(r => r.map(cell)), bars: 'det' } },
          { html: `Expanding along the first column: <i>D</i> = ${neg(a)}·(1·1 − ${par(b)}·0) + ${KK}·(1·${par(b)} − 0·1) = ${kPoly([a, b])}.` },
          { html: `<i>D</i> = ${kPoly([a, b])} = 0 gives ${KK} = ${neg(k)}. Then <i>p</i><sub>3</sub> = ${polyH([k, 0, 1])} = ${b === 1 ? '<i>p</i><sub>2</sub> − <i>p</i><sub>1</sub>' : '<i>p</i><sub>1</sub> − <i>p</i><sub>2</sub>'}, a combination of the others.` }
        ]
      });
    }
  });

  /* Filling out §2.2. Combinations of x, y, z, whose own entries are never shown: with x, y, z independent, the
     combinations are dependent exactly when the rows of their coefficients are. */
  kind({
    id: 'dep-letters', sec: '2.2', type: 'gen', name: 'Vectors you can’t see', levels: 3,
    make(level, seed) {
      const t = tools(seed), names = [bv('x'), bv('y'), bv('z')], given = (n, two) => `${names.slice(0, n).join(', ')} are linearly independent. For which ${two ? 'two values of ' : ''}${KK} are these dependent?`;
      const comb = (r, n) => { let s = ''; r.forEach((c, j) => { if (c === 0) return; const k = typeof c === 'string' ? c : Math.abs(c) === 1 ? '' : Math.abs(c); s += (s ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + k + n[j]; }); return s; };
      const uvw = [bv('u'), bv('v'), bv('w')];
      let M, at, roots;
      if (level === 0) { // a x + b y and c x + k y
        let a, b, m;
        do { a = t.nz(-4, 4); b = t.nz(-5, 5); m = t.pick([2, 3, -1, -2, -3, 4]); } while (Math.abs(a) === Math.abs(b));
        M = [[a, b], [m * a, KK]]; at = [1, 1]; roots = [m * b];
        const k = m * b;
        return keypad({
          data: { M: [[a, b], [m * a, null]] }, prompt: `${given(2)}<div class="sys">${M.map((r, i) => `<div>${uvw[i]} = ${comb(r, names)}</div>`).join('')}</div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, ${uvw[1]} has ${neg(m)} times the ${names[0]} of ${uvw[0]}, but not ${neg(m)} times its ${names[1]}, so it is no multiple of ${uvw[0]}.` },
          hint: `You don’t need to know ${names[0]} and ${names[1]}. Compare the coefficients: one combination must be a multiple of the other.`,
          walk: () => [
            { html: `Two vectors are dependent exactly when one is a multiple of the other. The ${names[0]} coefficients give the multiple: ${neg(m * a)} = ${neg(m)}·${par(a)}.` },
            { html: `Since ${names[0]} and ${names[1]} are independent, the ${names[1]} coefficients must match as well: ${KK} = ${neg(m)}·${par(b)} = ${neg(k)}.` }
          ]
        });
      }
      let holes;
      if (level === 1) for (;;) { // three combinations, k once
        const { rows } = rankRows(t, 3, 3, 2, -2, 3);
        M = rows.map(r => r.v.slice());
        const i = t.int(0, 2), j = t.int(0, 2), k = M[i][j];
        if (k === 0 || Math.abs(k) > 12 || M.flat().some(v => Math.abs(v) > 9)) continue;
        at = v => det(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x))));
        if (at(k + 1) !== at(k)) { holes = [[i, j]]; roots = [k]; break; }
      } else { // x + k y, b y + k z, x + d y + e z: the determinant is k² − d k + b e
        let r1, r2, b;
        do { r1 = t.nz(-5, 5); r2 = t.nz(-5, 5); b = t.pick([1, 1, 2, -1, 3]); } while (r1 === r2 || (r1 * r2) % b !== 0);
        M = [[1, 0, 0], [0, b, 0], [1, r1 + r2, r1 * r2 / b]]; holes = [[0, 1], [1, 2]]; roots = [Math.min(r1, r2), Math.max(r1, r2)];
        at = v => v * v - (r1 + r2) * v + r1 * r2;
      }
      const shown = M.map((r, a) => r.map((x, b) => (holes.some(([p, q]) => p === a && q === b) ? KK : x)));
      const D = level === 1 ? [at(0), at(1) - at(0)] : [roots[0] * roots[1], -(roots[0] + roots[1]), 1];
      const why = v => `With ${KK} = ${neg(v)}, the determinant of the coefficients is ${neg(at(v))}, not 0, so the three are independent.`;
      return keypad({
        data: { M, holes }, prompt: `${given(3, level === 2)}<div class="sys">${shown.map((r, i) => `<div>${uvw[i]} = ${comb(r, names)}</div>`).join('')}</div>`,
        fields: level === 2 ? ['k1', 'k2'] : ['k'], answer: roots,
        test: level === 2 ? twoRoots(roots, why) : ans => (ans[0] === roots[0] ? { ok: true, why: '' } : { ok: false, why: why(ans[0]) }),
        hint: `You don’t need to know ${names.join(', ')}. Write the coefficients as three rows, and test those rows.`,
        walk: () => [
          { html: `Since ${names.join(', ')} are independent, the three combinations are dependent exactly when the rows of their coefficients are.`, board: { n: 3, cells: shown.map(r => r.map(cell)), bars: 'det' } },
          { html: `<i>D</i> = ${sixTerms(shown)} = ${kPoly(D)}.` },
          { html: level === 2 ? `${kPoly(D)} = ${kFactor(roots[0])}${kFactor(roots[1])}, which is 0 for ${KK} = ${neg(roots[0])} and ${KK} = ${neg(roots[1])}.`
            : `${kPoly(D)} = 0 gives ${KK} = ${neg(roots[0])}.` }
        ]
      });
    }
  });
  const TT = '<i>t</i>', tPow = p => (p === 0 ? '1' : p === 1 ? TT : `${TT}<sup>${p}</sup>`);
  concept({
    id: 'c22-functions', sec: '2.2', name: 'Dependent functions',
    prompt: `Are the functions cos² ${TT}, sin² ${TT} and 5 linearly dependent?`,
    options: [`Yes: 5cos² ${TT} + 5sin² ${TT} − 5 = 0 for every ${TT}`, 'No: none of them is a multiple of another', `Only at the points where cos ${TT} = 0`, 'No: 5 is a number, not a function'],
    correct: 0, explain: `cos² ${TT} + sin² ${TT} = 1 at every ${TT}, so 5 times the sum takes away the constant function 5. The coefficients 5, 5, −1 are not all 0.`
  });
  const XK = `${bv('x')}<sub><i>k</i></sub>`, XM = `${bv('x')}<sub><i>m</i></sub>`;
  proofOrder({
    id: 'p22-whole', sec: '2.2', name: 'A dependent part',
    prompt: `Put the lines in order to prove that if ${xv(0)}, …, ${XK} are dependent, so are ${xv(0)}, …, ${XK}, …, ${XM}, whatever vectors are added.`,
    steps: [
      [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${XK} = ${ZV}, with some α ≠ 0`, `${xv(0)}, …, ${XK} are dependent`],
      [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${XK} + 0·${bv('x')}<sub><i>k</i>+1</sub> + ⋯ + 0·${XM} = ${ZV}`, `each added term is ${ZV}, since 0·${bv('x')} = ${ZV}`],
      ['In this longer combination, some coefficient is not 0', 'the α from before is still there'],
      [`${xv(0)}, …, ${XM} are dependent`, `a non-trivial combination of them gives ${ZV}`]
    ],
    hint: 'Start from the relation you are given, and give every added vector the coefficient 0.',
    explain: 'The old relation still works: the added vectors join it with the coefficient 0.'
  });
  proofOrder({
    id: 'p22-powers', sec: '2.2', name: '1, t, t² are independent',
    prompt: `Put the lines in order to prove that the functions 1, ${TT}, ${TT}² are linearly independent.`,
    steps: [
      [`α + β${TT} + γ${TT}² = 0 for every ${TT}`, 'suppose a combination is the zero function'],
      ['α = 0', `put ${TT} = 0`],
      ['β + γ = 0 and −β + γ = 0', `put ${TT} = 1, then ${TT} = −1, with α = 0`],
      ['2γ = 0, so γ = 0', 'add the two equations'],
      ['β = 0 too, so only the trivial combination works', 'β + γ = 0 with γ = 0']
    ],
    hint: `The relation holds for every ${TT}, so you may put in any number you like. Start with the easiest.`,
    explain: `Each value of ${TT} gives one equation in α, β, γ. Three values are enough to make all three 0.`
  });
  kind({
    id: 'b22-cycle', sec: '2.2', type: 'boss', name: 'One letter down the diagonal', levels: 1,
    make(level, seed) {
      const t = tools(seed), a = t.nz(-6, 6), rows = t.shuffle([0, 1, 2]).map(i => [0, 1, 2].map(j => (i === j ? KK : a)));
      const roots = [Math.min(a, -2 * a), Math.max(a, -2 * a)], D = k => (k - a) ** 2 * (k + 2 * a);
      return keypad({
        data: { a }, prompt: `For which two values of ${KK} are these vectors linearly dependent?<div class="sys">${rows.map((r, i) => `<div>${xv(i)} = ${vecH(r)}</div>`).join('')}</div>`,
        fields: ['k1', 'k2'], answer: roots,
        test: twoRoots(roots, v => `With ${KK} = ${neg(v)}, the determinant of ${vecH([KK, a, a])}, ${vecH([a, KK, a])}, ${vecH([a, a, KK])} is ${neg(D(v))}, not 0.`),
        hint: `One value makes the three vectors equal. For the other, add all three vectors together.`,
        walk: () => [
          { html: `With ${KK} = ${neg(a)} all three vectors are (${neg(a)}, ${neg(a)}, ${neg(a)}), so they are dependent.` },
          { html: `The sum of the three has every entry ${plusH(KK, 2 * a)}. With ${KK} = ${neg(-2 * a)} that sum is ${ZV}, a combination with coefficients 1, 1, 1.` },
          { html: `There are no others: in the order ${vecH([KK, a, a])}, ${vecH([a, KK, a])}, ${vecH([a, a, KK])}, the determinant is (${minusH(KK, a)})²(${plusH(KK, 2 * a)}).` }
        ]
      });
    }
  });
  kind({
    id: 'b22-values', sec: '2.2', type: 'boss', name: 'Powers of t', levels: 1, // a case of Problem 5
    make(level, seed) {
      const t = tools(seed);
      let ps;
      do ps = t.shuffle([0, 1, 2, 3, 4]).slice(0, 3).sort((p, q) => p - q); while (ps.join() === '0,1,2' && t.r() < 0.7);
      if (t.r() < 0.5) ps = t.shuffle(ps);
      const M = [1, 2, 3].map(v => ps.map(p => v ** p)), D = det(M);
      return keypad({
        data: { ps }, prompt: `Show that the functions ${ps.map(tPow).join(', ')} are linearly independent. Put ${TT} = 1, 2, 3 into each, and find the determinant of the values: row 1 for ${TT} = 1, row 2 for ${TT} = 2, row 3 for ${TT} = 3, with the functions as the columns in this order.`,
        fields: ['det'], answer: [D],
        hint: `If α, β, γ give the zero function, they solve three equations, one for each value of ${TT}. A determinant that isn’t 0 leaves only α = β = γ = 0.`,
        diagnose: ans => ans[0] === -D ? 'The size is right. Check the order of the columns, or the signs of the terms.' : '',
        walk: () => [
          { html: `The values at ${TT} = 1, 2, 3:`, board: numBoard(M, { bars: 'det' }) },
          { html: `${detHow(M)}. So <i>D</i> = ${neg(D)}.` },
          { html: `If ${['α', 'β', 'γ'].map((g, i) => (ps[i] ? g + tPow(ps[i]) : g)).join(' + ')} = 0 for every ${TT}, it holds at 1, 2 and 3. Those three equations have the determinant ${neg(D)} ≠ 0, so α = β = γ = 0: the functions are independent.` }
        ]
      });
    }
  });

  // =====================================================================
  // §2.3 Bases, components, dimension
  // =====================================================================
  const fv = j => `${bv('f')}<sub>${j + 1}</sub>`, ev = j => `${bv('e')}<sub>${j + 1}</sub>`;
  const xi = j => `ξ<sub>${j + 1}</sub>`, eta = j => `η<sub>${j + 1}</sub>`;
  /* The basis vectors stood up as columns, each headed by its component, and x worked out row by row:
     cols are the basis vectors, cs their components; row i adds up entry i of each. */
  const colTable = (cols, cs) => {
    const n = cols[0].length, x = lcV(cs, cols);
    return `<div class="ct" style="--n:${cols.length}"><span></span>${cols.map((_, j) => `<span class="cth">${fv(j)}</span>`).join('')}<span class="cth ctxh">${bv('x')} = ${lcH(cs, cols.map((_, j) => fv(j)))}</span>${
      [...Array(n)].map((_, i) => `<span class="ctk">entry ${i + 1}</span>${cols.map(c => `<span class="ctc">${neg(c[i])}</span>`).join('')}<span class="ctx">${entryH(cs, cols, i)}</span>`).join('')}</div>`;
  };
  kind({
    id: 'components', sec: '2.3', type: 'gen', name: 'Find the components', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2 && t.r() < 0.5) { // polynomials in the basis 1, x − a, (x − a)²
        const a = t.nz(-3, 3), c = [t.nz(-4, 4), t.nz(-4, 4), t.nz(-3, 3)];
        const p = [c[0] - a * c[1] + a * a * c[2], c[1] - 2 * a * c[2], c[2]];
        const xa = `(<i>x</i> ${a < 0 ? '+' : '−'} ${Math.abs(a)})`, basis = ['1', xa, `${xa}<sup>2</sup>`];
        return keypad({
          data: { a, p, kind: 'poly' }, prompt: `Find the components of <i>p</i> = ${polyH(p)} in the basis 1, ${xa}, ${xa}²:<div class="big"><i>p</i> = ${xi(0)} + ${xi(1)}${xa} + ${xi(2)}${xa}²</div>`,
          fields: ['c1', 'c2', 'c3'], answer: c, answerHTML: `<i>p</i> = ${lcH(c, basis)}`,
          hint: 'Only the last basis vector has an x². Start there, then work down to the plain number.',
          diagnose: ans => { const q = [ans[0] - a * ans[1] + a * a * ans[2], ans[1] - 2 * a * ans[2], ans[2]]; return `With these, the sum is ${polyH(q)}, not ${polyH(p)}.`; },
          walk: () => [
            { html: `The <i>x</i>² coefficient comes only from ${xi(2)}${xa}²: ${xi(2)} = ${neg(c[2])}.` },
            { html: `The <i>x</i> coefficient: ${xi(1)} + ${xi(2)}·${par(-2 * a)} = ${neg(p[1])}, so ${xi(1)} = ${neg(p[1])} − ${par(c[2])}·${par(-2 * a)} = ${neg(c[1])}.` },
            { html: `At <i>x</i> = ${neg(a)} the other terms vanish: ${xi(0)} = <i>p</i>(${neg(a)}) = ${neg(c[0])}.` }
          ]
        });
      }
      const n = level === 2 ? 4 : 3;
      let B;
      if (level === 2) { // triangular: each f starts one place later with a 1
        B = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (j < i ? 0 : j === i ? 1 : t.int(-2, 2))));
        while (B.flat().filter(v => v !== 0).length < n + 3) B[t.int(0, n - 2)][n - 1] = t.nz(-2, 2);
      } else B = unimod(t, n);
      let c, x;
      do { c = [...Array(n)].map(() => t.nz(-3, 3)); x = lcV(c, B); } while (x.some(v => Math.abs(v) > 20) || x.every(v => v === 0));
      const names = B.map((_, j) => fv(j)), list = `<div class="sys">${B.map((v, j) => `<div>${names[j]} = ${vecH(v)}</div>`).join('')}</div>`;
      if (level === 0) return keypad({
        data: { B, c }, prompt: `In the basis ${names.join(', ')}, the vector ${bv('x')} has components ${vecH(c)}. Find ${bv('x')}.${list}`,
        fields: ['x1', 'x2', 'x3'], answer: x, answerHTML: `${bv('x')} = ${vecH(x)}`,
        hint: `The components are the coefficients: ${bv('x')} = ${lcH(c, names)}.`,
        diagnose: ans => vecWrong(ans, x, i => entryH(c, B, i)),
        walk: () => [
          { html: `${bv('x')} = ${lcH(c, names)}, entry by entry:<div class="sys">${x.map((_, i) => `<div>${entryH(c, B, i)}</div>`).join('')}</div>` },
          { html: `So ${bv('x')} = ${vecH(x)}.` }
        ]
      });
      return keypad({
        data: { B, x }, prompt: `Find the components of ${bv('x')} = ${vecH(x)} in the basis below: ${bv('x')} = ${B.map((_, j) => xi(j) + names[j]).join(' + ')}.${list}`,
        fields: B.map((_, j) => 'c' + (j + 1)), answer: c, answerHTML: `${bv('x')} = ${lcH(c, names)}`,
        hint: level === 2 ? `Only ${names[0]} has a first entry. Read ${xi(0)} from it, then move one entry along.` : 'Each entry gives one equation in the components. Start with an entry that has a 0 or a 1 in it.',
        diagnose: ans => `With these, ${lcH(ans, names)} = ${vecH(lcV(ans, B))}, not ${vecH(x)}.`,
        walk: () => [
          { html: (level === 2 ? `The basis is triangular: entry 1 involves only ${xi(0)}, entry 2 only ${xi(0)} and ${xi(1)}, and so on. Solve from the top:` : 'Entry by entry:')
            + entryEqs(B, B.map((_, j) => xi(j)), x) },
          { html: `So ${c.map((v, j) => `${xi(j)} = ${neg(v)}`).join(', ')}. Check: ${x.map((_, i) => entryH(c, B, i)).join(', ')}.` }
        ]
      });
    }
  });

  kind({
    id: 'new-basis', sec: '2.3', type: 'gen', name: 'Components in a new basis', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = 3, I = () => [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (i === j ? 1 : 0)));
      // U: column j holds f_j in terms of e₁, e₂, e₃. New components η satisfy U·η = ξ.
      let U, h, x;
      for (;;) {
        U = I();
        if (level === 0) { const i = t.int(0, 2); U[i][i] = t.pick([2, 3, -1, -2, -3]); }
        else if (level === 1) { const [i, j] = two(t, n); U[j][i] = t.nz(-3, 3); }
        else { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) U[i][j] = t.int(-2, 2); if (U.flat().filter(v => v !== 0).length < n + 2) continue; }
        h = [...Array(n)].map(() => t.nz(-4, 4));
        x = U.map(r => r.reduce((s, v, j) => s + v * h[j], 0));
        if (x.every(v => v !== 0) && x.every(v => Math.abs(v) <= 20)) break;
      }
      const es = [0, 1, 2].map(ev), fdef = j => `${fv(j)} = ${lcH(U.map(r => r[j]), es)}`;
      const inE = ans => U.map(r => r.reduce((s, v, j) => s + v * ans[j], 0));
      return keypad({
        data: { U, x, h }, prompt: `${bv('x')} = ${lcH(x, es)}. Find its components in the new basis:<div class="sys">${[0, 1, 2].map(j => `<div>${fdef(j)}</div>`).join('')}</div><div class="big">${bv('x')} = ${eta(0)}${fv(0)} + ${eta(1)}${fv(1)} + ${eta(2)}${fv(2)}</div>`,
        fields: ['h1', 'h2', 'h3'], answer: h, answerHTML: `${bv('x')} = ${lcH(h, [0, 1, 2].map(fv))}`,
        hint: `Put each ${bv('f')} in terms of the ${bv('e')}’s, then match the coefficients of ${es.join(', ')}.`,
        diagnose: ans => `With these, ${lcH(ans, [0, 1, 2].map(fv))} = ${lcH(inE(ans), es)}, not ${lcH(x, es)}.`,
        walk: () => [
          { html: `${eta(0)}${fv(0)} + ${eta(1)}${fv(1)} + ${eta(2)}${fv(2)}, written with the ${bv('e')}’s, must match ${lcH(x, es)}. Coefficient by coefficient:<div class="sys">${x.map((v, i) => `<div>${es[i]}: ${lcH(U[i], [0, 1, 2].map(eta))} = ${neg(v)}</div>`).join('')}</div>` },
          { html: `So ${h.map((v, j) => `${eta(j)} = ${neg(v)}`).join(', ')}: ${bv('x')} = ${lcH(h, [0, 1, 2].map(fv))}.` }
        ]
      });
    }
  });

  concept({
    id: 'c23-unique', sec: '2.3', name: 'One set of components',
    prompt: `Why can’t a vector ${bv('x')} have two different sets of components in one basis?`,
    options: ['Subtracting the two would give a combination of the basis equal to 0 with a coefficient that isn’t 0, but a basis is independent', 'Because the basis spans the space', `Because ${bv('x')} ≠ ${ZV}`, 'It can: components depend on the order of adding'],
    correct: 0, explain: `If ${bv('x')} = Σξ<sub><i>i</i></sub>${bv('e')}<sub><i>i</i></sub> = Ση<sub><i>i</i></sub>${bv('e')}<sub><i>i</i></sub>, then Σ(ξ<sub><i>i</i></sub> − η<sub><i>i</i></sub>)${bv('e')}<sub><i>i</i></sub> = ${ZV}. Independence makes every ξ<sub><i>i</i></sub> − η<sub><i>i</i></sub> = 0.`
  });
  concept({
    id: 'c23-poly-dim', sec: '2.3', name: 'Dimension of polynomials',
    prompt: 'What is the dimension of the space of polynomials of degree at most 3?',
    options: ['4: the basis 1, <i>x</i>, <i>x</i>², <i>x</i>³ has four vectors', '3: the highest power is 3', '1: it is one set of polynomials', 'Infinite: there are infinitely many polynomials'],
    correct: 0, explain: 'Every such polynomial is <i>a</i><sub>0</sub> + <i>a</i><sub>1</sub><i>x</i> + <i>a</i><sub>2</sub><i>x</i>² + <i>a</i><sub>3</sub><i>x</i>³ in exactly one way, so 1, <i>x</i>, <i>x</i>², <i>x</i>³ is a basis. The constant 1 counts too.'
  });
  concept({
    id: 'c23-enough', sec: '2.3', name: 'Enough vectors',
    prompt: 'In a space of dimension 3, three linearly independent vectors are given. Are they a basis?',
    options: ['Yes: adding any fourth vector would make four independent vectors, more than the dimension allows, so every vector is a combination of the three', 'Only if they are the standard vectors', 'Not always: they might not span the space', 'Only in <i>K</i><sub>3</sub>'],
    correct: 0, explain: 'In dimension 3 any four vectors are dependent. With the three independent, the fourth must be a combination of them, so they span, and they are a basis.'
  });
  proofOrder({
    id: 'p23-unique', sec: '2.3', name: 'Components are unique',
    prompt: 'Put the lines in order to prove that a vector has only one set of components in a basis.',
    steps: [
      [`${bv('x')} = ξ<sub>1</sub>${ev(0)} + ⋯ + ξ<sub><i>n</i></sub>${bv('e')}<sub><i>n</i></sub> and ${bv('x')} = η<sub>1</sub>${ev(0)} + ⋯ + η<sub><i>n</i></sub>${bv('e')}<sub><i>n</i></sub>`, 'two ways of writing the same vector'],
      [`${ZV} = (ξ<sub>1</sub> − η<sub>1</sub>)${ev(0)} + ⋯ + (ξ<sub><i>n</i></sub> − η<sub><i>n</i></sub>)${bv('e')}<sub><i>n</i></sub>`, 'take the second from the first, and group each basis vector (distributivity over numbers)'],
      ['ξ<sub>1</sub> − η<sub>1</sub> = 0, …, ξ<sub><i>n</i></sub> − η<sub><i>n</i></sub> = 0', `the basis is independent, so only the combination with all coefficients 0 gives ${ZV}`],
      ['ξ<sub>1</sub> = η<sub>1</sub>, …, ξ<sub><i>n</i></sub> = η<sub><i>n</i></sub>', 'add each η to both sides']
    ],
    hint: 'Suppose there are two, and take one from the other.',
    explain: 'Two sets of components differ by a combination giving the zero vector, and independence of the basis makes that difference 0.'
  });
  proofNext({
    id: 'p23-extend', sec: '2.3', name: 'Adding a new vector',
    prompt: `Claim: if ${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub> are independent and ${bv('y')} is not a combination of them, then ${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub>, ${bv('y')} are independent. So far:${sofar([
      [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${bv('x')}<sub><i>k</i></sub> + β${bv('y')} = ${ZV}`, 'suppose a combination gives the zero vector']])}Which line comes next?`,
    options: [
      ['β = 0', `otherwise ${bv('y')} = −(α<sub>1</sub>/β)${xv(0)} − ⋯ − (α<sub><i>k</i></sub>/β)${bv('x')}<sub><i>k</i></sub>, a combination, which ${bv('y')} is not`],
      ['α<sub>1</sub> = ⋯ = α<sub><i>k</i></sub> = 0', `${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub> are independent`],
      [`${bv('y')} = ${ZV}`, `${bv('y')} is not a combination of the others`]
    ], correct: 0, hint: 'Deal with the new vector’s coefficient first.',
    explain: `First β = 0, or ${bv('y')} would be a combination. Then the rest is a relation among the independent ${bv('x')}’s, so every α is 0. The second choice skips β: the α’s can only be shown 0 once β${bv('y')} has gone.`
  });
  const CLASSIC_BASES = [[[1, 1, 1], [1, 1, 0], [1, 0, 0]], [[1, 2, 3], [0, 1, 2], [0, 0, 1]], [[2, 1, 0], [1, 2, 1], [0, 1, 2]], [[1, 1, 0], [0, 1, 1], [1, 0, 1]], [[1, -1, 0], [0, 1, -1], [1, 1, 1]]];
  kind({
    id: 'b23-basis', sec: '2.3', type: 'boss', name: 'A basis and its components', levels: 1,
    make(level, seed) {
      const t = tools(seed), B = t.pick(CLASSIC_BASES), D = det(B);
      let c, x;
      do { c = [t.nz(-3, 3), t.nz(-3, 3), t.nz(-3, 3)]; x = lcV(c, B); } while (x.every(v => v === 0));
      const names = [0, 1, 2].map(fv);
      return keypad({
        data: { B, x }, prompt: `Show that ${names.join(', ')} are a basis of <i>K</i><sub>3</sub>: find the determinant with them as rows. Then find the components of ${bv('x')} = ${vecH(x)} in this basis.<div class="sys">${B.map((v, j) => `<div>${names[j]} = ${vecH(v)}</div>`).join('')}</div>`,
        fields: ['det', 'c1', 'c2', 'c3'], answer: [D, ...c], answerHTML: `det = ${neg(D)}; ${bv('x')} = ${lcH(c, names)}`,
        hint: 'A nonzero determinant means three independent vectors, and three independent vectors in K<sub>3</sub> are a basis. Then solve entry by entry.',
        diagnose: ans => ans[0] !== D ? `The determinant is ${neg(D)}.` : `With these, ${lcH(ans.slice(1), names)} = ${vecH(lcV(ans.slice(1), B))}, not ${vecH(x)}.`,
        walk: () => [
          { html: `The determinant is ${neg(D)}, not 0, so the vectors are independent, and three independent vectors in <i>K</i><sub>3</sub> are a basis.`, board: numBoard(B, { bars: 'det' }) },
          { html: `Entry by entry:${entryEqs(B, [0, 1, 2].map(xi), x)}So ${c.map((v, j) => `${xi(j)} = ${neg(v)}`).join(', ')}.` }
        ]
      });
    }
  });

  // Filling out §2.3: calculating with components alone, and dimension as the number of free choices.
  kind({
    id: 'component-math', sec: '2.3', type: 'gen', name: 'Working in components', levels: 3,
    make(level, seed) {
      const t = tools(seed), fs = [0, 1, 2].map(fv), basis = `In a basis ${fs.join(', ')} of a space,`, row = () => [t.nz(-5, 6), t.nz(-5, 6), t.nz(-5, 6)];
      if (level === 0) {
        let x, y, al, be, w;
        do { x = row(); y = row(); al = t.nz(-4, 4); be = t.nz(-4, 4); w = lcV([al, be], [x, y]); } while (w.every(v => v === 0) || al === 1 && be === 1);
        return keypad({
          data: { x, y, al, be }, prompt: `${basis} ${bv('x')} has components ${vecH(x)} and ${bv('y')} has components ${vecH(y)}. Find the components of ${lcH([al, be], [bv('x'), bv('y')])}.`,
          fields: ['c1', 'c2', 'c3'], answer: w, answerHTML: lcH(w, fs),
          hint: 'You don’t need to know the basis. Components add and scale like the entries of a row.',
          diagnose: ans => vecWrong(ans, w, i => entryH([al, be], [x, y], i)).replace('Entry', 'Component'),
          walk: () => [
            { html: `Component by component:<div class="sys">${w.map((_, i) => `<div>${xi(i)} = ${entryH([al, be], [x, y], i)}</div>`).join('')}</div>` },
            { html: `So ${lcH([al, be], [bv('x'), bv('y')])} = ${lcH(w, fs)}, whatever the basis vectors are.` }
          ]
        });
      }
      if (level === 1) { // p = a x + y and q = b x + y: take one from the other
        let x, y, a, b;
        do { x = row(); y = row(); a = t.int(1, 4); b = t.int(-3, 3); } while (a === b || Math.abs(a - b) === 1);
        const p = lcV([a, 1], [x, y]), q = lcV([b, 1], [x, y]), n1 = lcH([a, 1], [bv('x'), bv('y')]), n2 = lcH([b, 1], [bv('x'), bv('y')]), m = a - b;
        return keypad({
          data: { a, b, p, q }, prompt: `${basis} two vectors have these components:<div class="sys"><div>${n1}: ${vecH(p)}</div><div>${n2}: ${vecH(q)}</div></div>Find the components of ${bv('x')}.`,
          fields: ['c1', 'c2', 'c3'], answer: x, answerHTML: `${bv('x')} = ${lcH(x, fs)}`,
          hint: `Take the second from the first: ${bv('y')} drops out.`,
          diagnose: ans => ans.every((v, i) => v === m * x[i]) ? `Those are the components of ${lcH([m], [bv('x')])}. Divide by ${neg(m)}.` : ans.every((v, i) => v === y[i]) ? `Those are the components of ${bv('y')}.` : '',
          walk: () => [
            { html: `The first vector minus the second is ${lcH([m], [bv('x')])}: ${bv('y')} drops out.` },
            { html: `Its components:<div class="sys">${p.map((v, i) => `<div>${neg(v)} − ${par(q[i])} = ${neg(v - q[i])}</div>`).join('')}</div>` },
            { html: `Divide by ${neg(m)}: ${bv('x')} = ${lcH(x, fs)}.` }
          ]
        });
      }
      let x, y, j, k, w;
      do { x = row(); y = row(); j = t.int(0, 2); k = t.nz(-5, 5); x[j] = -k * y[j]; w = lcV([1, k], [x, y]); } while (Math.abs(x[j]) > 15 || Math.abs(y[j]) === 1 && t.r() < 0.6);
      const rest = [0, 1, 2].filter(i => i !== j);
      return keypad({
        data: { x, y, j }, prompt: `${basis} ${bv('x')} has components ${vecH(x)} and ${bv('y')} has components ${vecH(y)}. For which ${KK} is ${bv('x')} + ${KK}${bv('y')} a combination of ${fs[rest[0]]} and ${fs[rest[1]]} alone? Find ${KK}, then the components ${xi(rest[0])} and ${xi(rest[1])} of ${bv('x')} + ${KK}${bv('y')}.`,
        fields: ['k', 'c' + (rest[0] + 1), 'c' + (rest[1] + 1)], answer: [k, w[rest[0]], w[rest[1]]], answerHTML: `${KK} = ${neg(k)}; ${bv('x')} ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${bv('y')} = ${lcH(w, fs)}`,
        hint: `A combination without ${fs[j]} has ${xi(j)} = 0. Write ${xi(j)} of ${bv('x')} + ${KK}${bv('y')}.`,
        diagnose: ans => ans[0] !== k ? `With ${KK} = ${neg(ans[0])}, ${xi(j)} = ${neg(x[j])} + ${par(ans[0])}·${par(y[j])} = ${neg(x[j] + ans[0] * y[j])}, not 0.` : `${KK} is right. Now ${rest.map(i => `${xi(i)} = ${neg(x[i])} + ${par(k)}·${par(y[i])}`).join(' and ')}.`,
        walk: () => [
          { html: `${fs[j]} must not appear, so ${xi(j)} = 0: ${neg(x[j])} + ${KK}·${par(y[j])} = 0, and ${KK} = ${neg(k)}.` },
          { html: `The others:<div class="sys">${rest.map(i => `<div>${xi(i)} = ${neg(x[i])} + ${par(k)}·${par(y[i])} = ${neg(w[i])}</div>`).join('')}</div>` }
        ]
      });
    }
  });

  /* Each puzzle is a space of rows (or of coefficients) cut down by equations E: the dimension is n − rank E.
     free says which choices are left. */
  kind({
    id: 'space-dim', sec: '2.3', type: 'gen', name: 'How much is free?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      let n, E, what, walk, hint;
      if (level === 0) { // rows of K_n with two or three rules
        const unit = (i, v = 1) => [...Array(n)].map((_, j) => (j === i ? v : 0)), m = t.int(2, 3);
        n = t.int(m + 2, 6);
        const RULES = [
          () => { const [i, j] = two(t, n).sort((p, q) => p - q); return { r: subV(unit(i), unit(j)), s: `${X(i)} = ${X(j)}` }; },
          () => { const i = t.int(0, n - 1); return { r: unit(i), s: `${X(i)} = 0` }; },
          () => { const [i, j] = two(t, n), c = t.pick([2, 3, -1]); return { r: subV(unit(i), unit(j, c)), s: `${X(i)} = ${c === -1 ? '−' : c}${X(j)}` }; },
          () => ({ r: Array(n).fill(1), s: `${X(0)} + ${X(1)} + ⋯ + ${X(n - 1)} = 0` })
        ];
        let rules;
        do rules = t.shuffle(RULES.concat([RULES[0], RULES[1]])).slice(0, m).map(f => f()); while (S.rank(rules.map(x => x.r)) < m);
        E = rules.map(x => x.r); what = `the rows of <i>K</i><sub>${n}</sub> with ${rules.slice(0, -1).map(x => x.s).join(', ')} and ${rules[m - 1].s}`;
        hint = 'Count the entries you can still choose freely. Each rule settles one more entry.';
        walk = [{ html: `A row of <i>K</i><sub>${n}</sub> has ${n} entries to choose.` }, { html: `Each of the ${m} rules settles one entry once the others are chosen, and none of them follows from the rest. That leaves ${n} − ${m} = ${n - m}.` }];
      } else if (level === 1) { // polynomials of degree ≤ d that are 0 at given points, or equal at two
        const m = t.int(1, 3), d = t.int(m + 2, 8), pts = t.shuffle([-3, -2, -1, 0, 1, 2, 3, 4]), at = v => [...Array(d + 1)].map((_, j) => v ** j);
        n = d + 1;
        const eqv = t.r() < 0.4, zs = pts.slice(0, m).sort((p, q) => p - q), [u, v] = pts.slice(m, m + 2);
        E = zs.map(at).concat(eqv ? [subV(at(u), at(v))] : []);
        if (S.rank(E) < E.length) { E = zs.map(at); }
        const both = E.length > m, c = E.length;
        what = `the polynomials <i>p</i> of degree at most ${d} with ${zs.map(z => `<i>p</i>(${neg(z)}) = 0`).concat(both ? [`<i>p</i>(${neg(u)}) = <i>p</i>(${neg(v)})`] : []).join(' and ')}`;
        hint = `Without the conditions there are ${d} + 1 coefficients to choose. Each condition is one equation in them.`;
        walk = [{ html: `A polynomial of degree at most ${d} has ${d + 1} coefficients to choose: the number, and those of <i>x</i>, …, <i>x</i><sup>${d}</sup>.` },
          { html: `${c === 1 ? 'The condition is one equation' : `The ${c} conditions are ${c} equations`} in the coefficients${c === 1 ? '' : ', and none follows from the rest'}. That leaves ${d + 1} − ${c} = ${d + 1 - c}.` }];
        if (!both) walk.push({ html: `Another way to see it: each <i>p</i> is ${zs.map(z => (z === 0 ? '<i>x</i>' : `(${minusH(NX, z)})`)).join('')} times any polynomial of degree at most ${d - m}, and those have ${d - m + 1} coefficients.` });
      } else { // a symmetry
        const poly = t.r() < 0.5, odd = t.r() < 0.5;
        n = t.int(4, 10);
        if (poly) {
          const d = n - 1, keep = [...Array(n).keys()].filter(i => (i % 2 === 1) === odd);
          E = [...Array(n).keys()].filter(i => !keep.includes(i)).map(i => [...Array(n)].map((_, j) => (j === i ? 1 : 0)));
          what = `the polynomials <i>p</i> of degree at most ${d} with <i>p</i>(−<i>x</i>) = ${odd ? '−' : ''}<i>p</i>(<i>x</i>) for every <i>x</i>`;
          hint = `Compare <i>p</i>(−<i>x</i>) with <i>p</i>(<i>x</i>) power by power: which powers change sign?`;
          walk = [{ html: `Putting −<i>x</i> for <i>x</i> changes the sign of the odd powers and keeps the even ones.` },
            { html: `So the condition allows only the ${odd ? 'odd' : 'even'} powers: a basis is ${keep.map(i => polyH([...Array(n)].map((_, j) => (j === i ? 1 : 0)))).join(', ')}. That is ${keep.length}.` }];
        } else {
          const half = Math.floor(n / 2);
          E = [...Array(half)].map((_, i) => [...Array(n)].map((_, j) => (j === i ? 1 : j === n - 1 - i ? (odd ? 1 : -1) : 0)));
          if (odd && n % 2) E.push([...Array(n)].map((_, j) => (j === half ? 1 : 0)));
          what = `the rows of <i>K</i><sub>${n}</sub> that ${odd ? 'change sign when read backwards' : 'read the same backwards'}: ${X(0)} = ${odd ? '−' : ''}${X(n - 1)}, ${X(1)} = ${odd ? '−' : ''}${X(n - 2)}, and so on`;
          hint = `Choose the first half of the row. What does that settle?${n % 2 ? ' Look at the middle entry on its own.' : ''}`;
          walk = [{ html: `The first ${half} entries are free, and they settle the last ${half}.` },
            { html: n % 2 === 0 ? `There is no middle entry, so the dimension is ${half}.` : odd ? `The middle entry would need ${X(half)} = −${X(half)}, so it is 0. The dimension is ${half}.` : `The middle entry pairs with itself, so it is free as well: ${half} + 1 = ${half + 1}.` }];
        }
      }
      const dim = n - S.rank(E);
      return keypad({
        data: { n, E }, prompt: `What is the dimension of this space?<div class="big">${upper(what)}</div>`,
        fields: ['dim'], answer: [dim], hint,
        diagnose: ans => ans[0] === n ? `That is the dimension before the ${E.length === 1 ? 'condition' : 'conditions'}.` : '',
        walk: () => walk
      });
    }
  });
  concept({
    id: 'c23-infinite', sec: '2.3', name: 'No finite basis',
    prompt: 'Why have all the polynomials together, of every degree, no finite basis?',
    options: ['Finitely many polynomials have a highest degree <i>N</i>, so no combination of them is <i>x</i><sup><i>N</i>+1</sup>', 'Because there are infinitely many polynomials', 'Because some polynomials have fractions as coefficients', 'They have one: 1, <i>x</i>, <i>x</i>²'],
    correct: 0, explain: 'A combination never has a higher degree than its parts, so some polynomial is always out of reach. Having infinitely many vectors is not the reason: <i>K</i><sub>1</sub> has infinitely many too, and its dimension is 1.'
  });
  proofOrder({
    id: 'p23-enough', sec: '2.3', name: 'Enough to be a basis',
    prompt: `Put the lines in order to prove that in a space of dimension <i>n</i>, any <i>n</i> independent vectors ${xv(0)}, …, ${bv('x')}<sub><i>n</i></sub> are a basis.`,
    steps: [
      [`${xv(0)}, …, ${bv('x')}<sub><i>n</i></sub>, ${bv('y')} are dependent, for any vector ${bv('y')}`, `they are <i>n</i> + 1 vectors in a space of dimension <i>n</i>`],
      [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>n</i></sub>${bv('x')}<sub><i>n</i></sub> + β${bv('y')} = ${ZV}, with some coefficient not 0`, 'what dependent means'],
      ['β ≠ 0', `with β = 0 this would be a relation among ${xv(0)}, …, ${bv('x')}<sub><i>n</i></sub>, which are independent`],
      [`${bv('y')} = −(α<sub>1</sub>/β)${xv(0)} − ⋯ − (α<sub><i>n</i></sub>/β)${bv('x')}<sub><i>n</i></sub>`, 'move the other terms across and divide by β'],
      [`${xv(0)}, …, ${bv('x')}<sub><i>n</i></sub> are a basis`, 'they are independent, and every vector is a combination of them']
    ],
    hint: `Take any vector ${bv('y')} and put it beside the <i>n</i> you have. That is one too many.`,
    explain: `One more vector always makes them dependent, and the relation can be solved for the new vector. So the <i>n</i> vectors reach everything.`
  });
  kind({
    id: 'b23-swap', sec: '2.3', type: 'boss', name: 'Replacing a basis vector', levels: 1,
    make(level, seed) {
      const t = tools(seed), j = t.int(0, 2);
      let g, h, x;
      do {
        g = [t.nz(-3, 3), t.nz(-3, 3), t.nz(-3, 3)]; g[j] = t.pick([1, -1, 1, -1, 2]); h = [t.nz(-4, 4), t.nz(-4, 4), t.nz(-4, 4)];
        x = [0, 1, 2].map(i => (i === j ? h[j] * g[j] : h[i] + h[j] * g[i]));
      } while (x.some(v => v === 0));
      const fs = [0, 1, 2].map(fv), G = bv('g'), now = fs.map((f, i) => (i === j ? G : f)), back = a => [0, 1, 2].map(i => (i === j ? a[j] * g[j] : a[i] + a[j] * g[i])), rest = [0, 1, 2].filter(i => i !== j);
      return keypad({
        data: { g, x, j }, prompt: `In the basis ${fs.join(', ')}, the vector ${bv('x')} has components ${vecH(x)}. Now ${fs[j]} is replaced by<div class="big">${G} = ${lcH(g, fs)}</div>Find the components of ${bv('x')} in the new basis ${now.join(', ')}:<div class="big">${bv('x')} = ${now.map((f, i) => eta(i) + f).join(' + ')}</div>`,
        fields: ['h1', 'h2', 'h3'], answer: h, answerHTML: `${bv('x')} = ${lcH(h, now)}`,
        hint: `Only ${G} holds ${fs[j]} now, so ${eta(j)} comes first. Then see how much ${fs[rest[0]]} and ${fs[rest[1]]} ${G} has already brought.`,
        diagnose: ans => `With these, the sum is ${lcH(back(ans), fs)}, not ${lcH(x, fs)}.`,
        walk: () => [
          { html: `Match ${fs[j]}: it comes only from ${G}, so ${lcH([g[j]], [eta(j)])} = ${neg(x[j])} and ${eta(j)} = ${neg(h[j])}.` },
          { html: `Match the other two:<div class="sys">${rest.map(i => `<div>${fs[i]}: ${eta(i)} + ${par(h[j])}·${par(g[i])} = ${neg(x[i])}, so ${eta(i)} = ${neg(h[i])}</div>`).join('')}</div>` },
          { html: `${G} could replace ${fs[j]} because its ${fs[j]} coefficient, ${neg(g[j])}, isn’t 0. Otherwise ${G} would be a combination of the two that stayed.` }
        ]
      });
    }
  });
  kind({
    id: 'b23-positive', sec: '2.3', type: 'boss', name: 'A basis of the positive numbers', levels: 1, // Problems 7 and 8
    make(level, seed) {
      const t = tools(seed);
      let b, inv, m, N;
      do { b = t.int(2, 10); inv = t.r() < 0.35; m = t.int(2, 6); N = b ** m; } while (N > 1100);
      const xiV = inv ? -m : m, B = inv ? `1/${b}` : String(b), up = [...Array(m)].map((_, i) => b ** (i + 1)).join(', ');
      return keypad({
        data: { b, inv, N }, prompt: `The positive numbers form a linear space with<div class="big">${POWER_RULES}</div>The single vector ${B} is a basis of it. Find the component ξ of the vector ${N} in this basis, and the dimension of the space.`,
        fields: ['xi', 'dim'], answer: [xiV, 1], answerHTML: `ξ = ${neg(xiV)}, dimension 1`,
        hint: `The component is the number with ${N} = ξ ⊙ ${inv ? `(${B})` : B}. What does ⊙ do?`,
        diagnose: ans => ans[1] !== 1 ? 'The dimension is the number of vectors in a basis.' : ans[0] === -xiV ? `${inv ? `(${B})` : B}<sup>${neg(ans[0])}</sup> is 1/${N}, not ${N}.` : `ξ ⊙ ${inv ? `(${B})` : B} is ${inv ? `(${B})` : B} to the power ξ, not a product.`,
        walk: () => [
          { html: `ξ ⊙ ${inv ? `(${B})` : B} means ${inv ? `(${B})` : B}<sup>ξ</sup>, so we need ${inv ? `(${B})` : B}<sup>ξ</sup> = ${N}.` },
          { html: `The powers of ${b} are ${up}, so ${N} = ${b}<sup>${m}</sup>${inv ? ` = (1/${b})<sup>−${m}</sup>` : ''} and ξ = ${neg(xiV)}.` },
          { html: `One vector is a basis, so the dimension is 1. Any positive number but 1 would do: 1 is the zero vector here, and every power of it is 1.` }
        ]
      });
    }
  });

  // =====================================================================
  // §2.4 Subspaces
  // =====================================================================
  const subV = (p, q) => p.map((v, i) => v - q[i]), addV = (p, q) => p.map((v, i) => v + q[i]);
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  // The smallest whole-number multiple of a vector, its first entry that isn't 0 made positive.
  const gcdOf = v => v.reduce((a, x) => { let b = Math.abs(x); a = Math.abs(a); while (b) [a, b] = [b, a % b]; return a; }, 0);
  const prim = v => { const g = gcdOf(v) || 1, f = v.find(x => x !== 0) < 0 ? -g : g; return v.map(x => x / f + 0); };
  const isZero = v => v.every(x => x === 0);
  const multipleOf = (ans, w) => !isZero(ans) && S.rank([ans, w]) < 2;
  const inSpan = (vs, x) => S.rank(vs.concat([x])) === S.rank(vs);
  const av = j => `${bv('a')}<sub>${j + 1}</sub>`, bw = j => `${bv('b')}<sub>${j + 1}</sub>`;
  const L1 = '<i>L</i><sub>1</sub>', L2 = '<i>L</i><sub>2</sub>', ZS = `{${ZV}}`;
  const Lof = names => `<i>L</i>(${names.join(', ')})`;
  const vecList = (vs, name) => `<div class="sys">${vs.map((v, j) => `<div>${name(j)} = ${vecH(v)}</div>`).join('')}</div>`;
  // m vectors spanning the same subspace as the independent rows of base: a matrix of determinant ±1 mixes them, then
  // the extra ones are combinations. Entries stay small, and none of the vectors is 0.
  function spanOf(t, base, m, lim = 9) {
    const r = base.length;
    for (;;) {
      const T = r === 1 ? [[t.pick([1, -1, 2])]] : unimod(t, r, 3);
      const vs = T.map(c => lcV(c, base));
      while (vs.length < m) { const c = base.map(() => t.int(-1, 1)); if (c.some(x => x)) vs.push(lcV(c, base)); }
      if (!vs.some(isZero) && vs.flat().every(v => Math.abs(v) <= lim)) return t.shuffle(vs);
    }
  }
  // Spanning vectors for base, none of them a multiple of a vector in a, so two spans never look alike.
  function apart(t, a, base, m) { for (;;) { const b = spanOf(t, base, m); if (!b.some(v => a.some(w => S.rank([v, w]) < 2))) return b; } }
  // Independent rows of K_n with small entries: [common to both subspaces, only in L1, only in L2].
  function splitBase(t, n, d, e1, e2) {
    for (;;) {
      const all = [...Array(d + e1 + e2)].map(() => [...Array(n)].map(() => t.int(-2, 2)));
      if (S.rank(all) === all.length) return [all.slice(0, d), all.slice(d, d + e1), all.slice(d + e1)];
    }
  }
  // A 4 × 4 determinant written D(0) + k·A, where A is the cofactor of the entry holding k.
  const kLinear = (M, i, j) => { const at = v => det(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x)))); return [at(0), at(1) - at(0)]; };

  kind({
    id: 'sum-dim', sec: '2.4', type: 'gen', name: 'Sum and intersection', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: the k that makes L1 and L2 meet in more than 0
        for (;;) {
          const [, ex] = splitBase(t, 4, 0, 4, 0), a = spanOf(t, ex.slice(0, 2), 2), b1 = spanOf(t, [ex[2]], 1)[0];
          const co = [t.int(-1, 1), t.int(-1, 1), t.nz(-2, 2)];
          if (!co[0] && !co[1]) continue;
          const b2 = lcV(co, [a[0], a[1], b1]);
          const j = t.int(0, 3), k = b2[j];
          if (k === 0 || Math.abs(k) > 12 || b2.some(v => Math.abs(v) > 12) || b2.every((v, c) => c === j || v === 0)) continue;
          const M = [a[0], a[1], b1, b2], [D0, A] = kLinear(M, 3, j);
          if (A === 0) continue;
          const meets = v => { const w = b2.map((x, c) => (c === j ? v : x)); return S.rank([a[0], a[1]]) + S.rank([b1, w]) > S.rank([a[0], a[1], b1, w]); };
          if ([...Array(61)].some((_, s) => s - 30 !== k && meets(s - 30))) continue;
          const shown = b2.map((x, c) => (c === j ? KK : x));
          const comb = lcH(co, [av(0), av(1), bw(0)]);
          return keypad({
            data: { a, b1, b2, j }, prompt: `For which ${KK} do ${L1} = ${Lof([av(0), av(1)])} and ${L2} = ${Lof([bw(0), bw(1)])} share a vector other than ${ZV}?<div class="sys"><div>${av(0)} = ${vecH(a[0])}</div><div>${av(1)} = ${vecH(a[1])}</div><div>${bw(0)} = ${vecH(b1)}</div><div>${bw(1)} = ${vecH(shown)}</div></div>`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the four vectors have determinant ${neg(D0 + A * ans[0])}, not 0: they are independent, so dim(${L1} + ${L2}) = 4 = 2 + 2 and the intersection is ${ZS}.` },
            hint: `By the dimension formula, ${L1} ∩ ${L2} is more than ${ZS} exactly when dim(${L1} + ${L2}) &lt; 4: when the four vectors are dependent.`,
            walk: () => [
              { html: `dim ${L1} = dim ${L2} = 2. They share more than ${ZV} exactly when dim(${L1} + ${L2}) &lt; 4, so when the four vectors, as rows, have determinant 0.`, board: { n: 4, cells: [a[0], a[1], b1, shown].map(r => r.map(cell)), bars: 'det' } },
              { html: `With ${KK} = 0 the determinant is ${neg(D0)}, and the cofactor of ${KK} is ${neg(A)}, so <i>D</i> = ${kPoly([D0, A])}. <i>D</i> = 0 gives ${KK} = ${neg(k)}.` },
              { html: `Then ${bw(1)} = ${comb}, so ${lcH([1, -co[2]], [bw(1), bw(0)])} = ${lcH(co.slice(0, 2), [av(0), av(1)])} is a vector of both.` }
            ]
          });
        }
      }
      const d = t.pick([0, 1, 2]), [c, e1, e2] = splitBase(t, 4, d, 2 - d, 2 - d);
      const a = spanOf(t, c.concat(e1), 2), b = apart(t, a, c.concat(e2), 2), sum = 4 - d;
      const list = `<div class="sys">${a.map((v, j) => `<div>${av(j)} = ${vecH(v)}</div>`).join('')}${b.map((v, j) => `<div>${bw(j)} = ${vecH(v)}</div>`).join('')}</div>`;
      const pair = `${L1} = ${Lof([av(0), av(1)])} and ${L2} = ${Lof([bw(0), bw(1)])}`;
      const walk = () => [
        { html: `${av(0)}, ${av(1)} are independent, and so are ${bw(0)}, ${bw(1)}: dim ${L1} = dim ${L2} = 2.` },
        { html: `${L1} + ${L2} is spanned by all four. The rank of the four rows is ${sum}, so dim(${L1} + ${L2}) = ${sum}.`, board: numBoard(a.concat(b)) },
        { html: `The formula: dim(${L1} ∩ ${L2}) = 2 + 2 − ${sum} = ${d}.${d === 0 ? ` The intersection is ${ZS}.` : d === 2 ? ` ${L1} and ${L2} are the same plane.` : ''}` }
      ];
      if (level === 0) return keypad({
        data: { a, b }, prompt: `What is dim(${L1} + ${L2}), for ${pair} in <i>K</i><sub>4</sub>?${list}`,
        fields: ['d'], answer: [sum],
        diagnose: ans => ans[0] > sum ? `The four vectors are dependent: their rank is only ${sum}.` : `Four vectors of rank ${sum} span a space of dimension ${sum}.`,
        hint: `${L1} + ${L2} is spanned by all four vectors together. Its dimension is their rank.`, walk
      });
      return keypad({
        data: { a, b }, prompt: `${pair}. Find dim(${L1} + ${L2}) and dim(${L1} ∩ ${L2}).${list}`,
        fields: ['sum', 'meet'], answer: [sum, d], answerHTML: `dim(${L1} + ${L2}) = ${sum}, dim(${L1} ∩ ${L2}) = ${d}`,
        diagnose: ans => ans[0] !== sum ? `The rank of the four vectors is ${sum}, so dim(${L1} + ${L2}) = ${sum}.` : `dim(${L1} ∩ ${L2}) = dim ${L1} + dim ${L2} − dim(${L1} + ${L2}) = 2 + 2 − ${sum}.`,
        hint: `First the sum: the rank of all four vectors. Then dim(${L1} + ${L2}) + dim(${L1} ∩ ${L2}) = dim ${L1} + dim ${L2}.`, walk
      });
    }
  });

  kind({
    id: 'meet', sec: '2.4', type: 'gen', name: 'Find the intersection', levels: 3,
    make(level, seed) {
      const t = tools(seed), r3 = () => nzRow(t, 3, -3, 3);
      let p, q, u, v, u2, v2, w, raw, first, second, inFirst, inSecond, steps;
      for (;;) {
        if (level === 0) { p = r3(); q = r3(); raw = cross(p, q); }
        else if (level === 1) { p = r3(); u = r3(); v = r3(); if (S.rank([u, v]) < 2 || !dot(p, u) || !dot(p, v)) continue; raw = subV(u.map(x => x * dot(p, v)), v.map(x => x * dot(p, u))); }
        else { u = r3(); v = r3(); u2 = r3(); v2 = r3(); if (S.rank([u, v]) < 2 || S.rank([u2, v2]) < 2 || !det([u, u2, v2]) || !det([v, u2, v2])) continue; raw = subV(u.map(x => x * det([v, u2, v2])), v.map(x => x * det([u, u2, v2]))); }
        if (isZero(raw)) continue;
        w = prim(raw);
        if (w.some(x => Math.abs(x) > 9) || w.filter(x => x).length < 2) continue;
        break;
      }
      if (level === 0) {
        first = `the plane ${eq(p, 0)}`; second = `the plane ${eq(q, 0)}`;
        inFirst = x => dot(p, x) === 0; inSecond = x => dot(q, x) === 0;
        const m = (i, j) => p[i] * q[j] - p[j] * q[i];
        steps = [
          { html: `Two equations, three unknowns. Cross out one column at a time: the 2 × 2 minors left, with signs +, −, +, give a solution: (${neg(m(1, 2))}, ${neg(-m(0, 2))}, ${neg(m(0, 1))}).<div class="pair">${mini([p, q])}</div>` },
          { html: `Why: these are the cofactors of a row put on top of the two. Another row’s cofactors give 0, so both equations hold.` },
          { html: `Any nonzero multiple spans the same line, such as ${vecH(w)}.` }
        ];
      } else if (level === 1) {
        first = `the plane ${eq(p, 0)}`; second = `${Lof([bv('u'), bv('v')])}, with ${bv('u')} = ${vecH(u)}, ${bv('v')} = ${vecH(v)}`;
        inFirst = x => dot(p, x) === 0; inSecond = x => inSpan([u, v], x);
        const pu = dot(p, u), pv = dot(p, v);
        steps = [
          { html: `A vector of ${Lof([bv('u'), bv('v')])} is α${bv('u')} + β${bv('v')}. Put it into ${eq(p, 0)}: α·${par(pu)} + β·${par(pv)} = 0, since ${bv('u')} gives ${neg(pu)} and ${bv('v')} gives ${neg(pv)}.` },
          { html: `Take α = ${neg(pv)}, β = ${neg(-pu)}: ${lcH([pv, -pu], [bv('u'), bv('v')])} = ${vecH(raw)}.` },
          { html: `Any nonzero multiple spans the same line, such as ${vecH(w)}.` }
        ];
      } else {
        first = `${Lof([bv('u'), bv('v')])}`; second = `${Lof([bv('y'), bv('z')])}`;
        inFirst = x => inSpan([u, v], x); inSecond = x => inSpan([u2, v2], x);
        const du = det([u, u2, v2]), dv = det([v, u2, v2]);
        steps = [
          { html: `A vector of ${Lof([bv('u'), bv('v')])} is α${bv('u')} + β${bv('v')}. It lies in ${Lof([bv('y'), bv('z')])} exactly when it, ${bv('y')} and ${bv('z')} are dependent: when the determinant with them as rows is 0.` },
          { html: `Split the first row: that determinant is α·${par(du)} + β·${par(dv)}, the determinants of ${bv('u')}, ${bv('y')}, ${bv('z')} and of ${bv('v')}, ${bv('y')}, ${bv('z')}.` },
          { html: `Take α = ${neg(dv)}, β = ${neg(-du)}: ${lcH([dv, -du], [bv('u'), bv('v')])} = ${vecH(raw)}, or any nonzero multiple, such as ${vecH(w)}.` }
        ];
      }
      const given = level === 2 ? `<div class="sys"><div>${bv('u')} = ${vecH(u)}, ${bv('v')} = ${vecH(v)}</div><div>${bv('y')} = ${vecH(u2)}, ${bv('z')} = ${vecH(v2)}</div></div>` : '';
      return keypad({
        data: { p, q, u, v, u2, v2, w }, prompt: `Two planes of <i>K</i><sub>3</sub> through ${ZV} meet in a line: ${first}, and ${second}. Find a vector spanning that line, in whole numbers.${given}`,
        fields: ['x1', 'x2', 'x3'], answer: w, answerHTML: `${vecH(w)}, or any nonzero multiple`,
        test: ans => multipleOf(ans, w) ? { ok: true, why: '' }
          : { ok: false, why: isZero(ans) ? `${ZV} lies in every subspace. The line needs a vector other than ${ZV}.` : !inFirst(ans) ? `${vecH(ans)} is not in ${first}.` : `${vecH(ans)} is in ${first}, but not in ${level === 2 ? second : 'the second plane'}.` },
        hint: level === 0 ? 'A vector on both planes solves both equations: two equations in three unknowns.' : level === 1 ? 'Write a vector of the span as αu + βv, and put it into the equation.' : 'Write a vector of the first plane as αu + βv. It lies in the second when it, y and z are dependent.',
        walk: () => steps
      });
    }
  });

  kind({
    id: 'split', sec: '2.4', type: 'gen', name: 'Split the vector', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3;
      let B, c, x;
      if (level === 0) {
        let u; do u = nzRow(t, 3, -3, 3); while (u[2] === 0);
        B = [[1, 0, 0], [0, 1, 0], u];
        do { c = [t.int(-5, 5), t.int(-5, 5), t.nz(-3, 3)]; x = lcV(c, B); } while (x.some(v => Math.abs(v) > 15) || c[0] === 0 && c[1] === 0);
      } else {
        do { B = unimod(t, n); c = [...Array(n)].map(() => t.nz(-3, 3)); x = lcV(c, B); } while (x.some(v => Math.abs(v) > 20) || isZero(x));
      }
      const k = 2, inL1 = lcV(c.slice(0, k), B.slice(0, k)), inL2 = lcV(c.slice(k), B.slice(k));
      const names = B.map((_, j) => fv(j)), ask = level === 2 ? 1 : 2; // which part is asked: 1 = the part in L1, 2 = the part in L2
      const want = ask === 1 ? inL1 : inL2, other = ask === 1 ? inL2 : inL1;
      const L1def = level === 0 ? `the plane ${X(2)} = 0` : Lof(names.slice(0, k)), L2def = Lof(names.slice(k));
      const list = level === 0 ? `<div class="sys"><div>${fv(2)} = ${vecH(B[2])}</div></div>` : vecList(B, fv);
      const inAsked = ans => S.rank((ask === 1 ? B.slice(0, k) : B.slice(k)).concat([ans])) === (ask === 1 ? k : n - k);
      return keypad({
        data: { B, x, c, ask }, prompt: `<i>K</i><sub>${n}</sub> = ${L1} ⊕ ${L2}, with ${L1} = ${L1def} and ${L2} = ${L2def}. Split ${bv('x')} = ${vecH(x)} as ${bv('y')} + ${bv('z')}, with ${bv('y')} in ${L1} and ${bv('z')} in ${L2}, and give ${ask === 1 ? bv('y') : bv('z')}.${list}`,
        fields: want.map((_, i) => (ask === 1 ? 'y' : 'z') + (i + 1)), answer: want, answerHTML: `${ask === 1 ? bv('y') : bv('z')} = ${vecH(want)}`,
        hint: level === 0 ? `Every vector of the plane has third entry 0, so all of ${bv('x')}’s third entry comes from ${bv('z')} = γ${fv(2)}.` : `Find the components of ${bv('x')} in the basis ${names.join(', ')}. The terms in ${L1} make ${bv('y')}, the rest make ${bv('z')}.`,
        diagnose: ans => ans.every((v, i) => v === other[i]) ? `That is the part in ${ask === 1 ? L2 : L1}. The question asks for the other part.`
          : !inAsked(ans) ? `${vecH(ans)} is not in ${ask === 1 ? L1 : L2}.` : `${vecH(x)} − ${vecH(ans)} = ${vecH(subV(x, ans))} is not in ${ask === 1 ? L2 : L1}.`,
        walk: () => level === 0 ? [
          { html: `${bv('z')} = γ${fv(2)}, and ${bv('y')} has third entry 0. So the third entries give γ·${par(B[2][2])} = ${neg(x[2])}, and γ = ${neg(c[2])}.` },
          { html: `${bv('z')} = ${neg(c[2])}·${vecH(B[2])} = ${vecH(inL2)}, and ${bv('y')} = ${bv('x')} − ${bv('z')} = ${vecH(inL1)}, which is in the plane.` }
        ] : [
          { html: `The components of ${bv('x')}, entry by entry:${entryEqs(B, B.map((_, j) => xi(j)), x)}So ${c.map((v, j) => `${xi(j)} = ${neg(v)}`).join(', ')}.` },
          { html: `${bv('y')} = ${lcH(c.slice(0, k), names.slice(0, k))} = ${vecH(inL1)}, and ${bv('z')} = ${lcH(c.slice(k), names.slice(k))} = ${vecH(inL2)}. Components are unique, so the split is too.` }
        ]
      });
    }
  });

  concept({
    id: 'c24-union', sec: '2.4', name: 'Two lines together',
    prompt: `${L1} and ${L2} are two different lines through ${ZV} in <i>K</i><sub>2</sub>. Is the set of vectors on one line or the other a subspace?`,
    options: ['No: a vector from each line adds up to one on neither line', 'Yes: each line is a subspace', `No: ${ZV} is not in it`, 'Only if the lines are at right angles'],
    correct: 0, explain: `(1, 0) and (0, 1) lie on the two axes, but (1, 1) lies on neither. The smallest subspace holding both lines is ${L1} + ${L2}, the whole plane.`
  });
  concept({
    id: 'c24-meet', sec: '2.4', name: 'The intersection is a subspace',
    prompt: `Why is ${L1} ∩ ${L2}, the vectors two subspaces share, a subspace itself?`,
    options: [`If ${bv('x')} and ${bv('y')} lie in both, then ${bv('x')} + ${bv('y')} and α${bv('x')} lie in ${L1}, and in ${L2}, so in both`, `Because it holds ${ZV}`, `Because ${L1} + ${L2} is a subspace`, 'It isn’t always one'],
    correct: 0, explain: `Holding ${ZV} is needed but not enough. Each subspace keeps sums and multiples inside, so vectors that lie in both stay in both.`
  });
  concept({
    id: 'c24-direct', sec: '2.4', name: 'Splitting only one way',
    prompt: `${L1} ∩ ${L2} = ${ZS}. Why does each vector of ${L1} + ${L2} split as ${bv('y')} + ${bv('z')}, with ${bv('y')} in ${L1} and ${bv('z')} in ${L2}, in only one way?`,
    options: [`Two splits ${bv('y')} + ${bv('z')} = ${bv('y')}′ + ${bv('z')}′ give ${bv('y')} − ${bv('y')}′ = ${bv('z')}′ − ${bv('z')}, a vector of both, so it is ${ZV}`, `Because ${L1} and ${L2} are subspaces`, `Because ${bv('y')} and ${bv('z')} are independent`, 'It can split in many ways'],
    correct: 0, explain: `The difference of two splits lies in ${L1} and in ${L2}. Only ${ZV} does, so the two splits are the same.`
  });
  proofOrder({
    id: 'p24-meet', sec: '2.4', name: 'An intersection of subspaces',
    prompt: `Put the lines in order to prove that ${L1} ∩ ${L2} is a subspace when ${L1} and ${L2} are.`,
    steps: [
      [`${bv('x')}, ${bv('y')} lie in ${L1} ∩ ${L2}, and α is a number`, 'take any two of its vectors and any number'],
      [`${bv('x')} + ${bv('y')} and α${bv('x')} lie in ${L1}`, `${bv('x')}, ${bv('y')} lie in ${L1}, a subspace`],
      [`${bv('x')} + ${bv('y')} and α${bv('x')} lie in ${L2}`, `${bv('x')}, ${bv('y')} lie in ${L2}, a subspace`],
      [`${bv('x')} + ${bv('y')} and α${bv('x')} lie in ${L1} ∩ ${L2}`, 'they lie in both'],
      [`${L1} ∩ ${L2} is a subspace`, 'sums and multiples stay inside it']
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4]],
    hint: 'Take two vectors of the intersection, and look at each subspace in turn.',
    explain: 'What lies in both subspaces is kept inside each by that subspace’s own rules, so it stays in both.'
  });
  proofNext({
    id: 'p24-direct', sec: '2.4', name: 'A direct sum splits one way',
    prompt: `Claim: if ${L1} ∩ ${L2} = ${ZS}, each vector of ${L1} + ${L2} splits as ${bv('y')} + ${bv('z')} in only one way. So far:${sofar([
      [`${bv('x')} = ${bv('y')} + ${bv('z')} = ${bv('y')}′ + ${bv('z')}′, with ${bv('y')}, ${bv('y')}′ in ${L1} and ${bv('z')}, ${bv('z')}′ in ${L2}`, 'suppose two splits'],
      [`${bv('y')} − ${bv('y')}′ = ${bv('z')}′ − ${bv('z')}`, `add −${bv('y')}′ and −${bv('z')} to both sides`],
      [`${bv('y')} − ${bv('y')}′ lies in ${L1}, and ${bv('z')}′ − ${bv('z')} lies in ${L2}`, 'each subspace holds the differences of its vectors']])}Which line comes next?`,
    options: [
      [`${bv('y')} − ${bv('y')}′ = ${bv('z')}′ − ${bv('z')} lies in ${L1} ∩ ${L2}, so it is ${ZV}`, `it lies in both, and only ${ZV} does`],
      [`${bv('y')} − ${bv('y')}′ = ${ZV}`, `${L1} is a subspace, so it holds ${ZV}`],
      [`${bv('y')} = ${bv('z')}`, `both sides of the equation are equal`]
    ], correct: 0, hint: 'The two differences are equal. Where does that one vector lie?',
    explain: `A subspace holds ${ZV}, but that says nothing about which vector ${bv('y')} − ${bv('y')}′ is. What pins it down is lying in both ${L1} and ${L2}.`
  });
  kind({
    id: 'b24-formula', sec: '2.4', type: 'boss', name: 'The dimension formula', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      const [r1, d] = t.pick([[3, 1], [3, 2], [2, 0], [2, 1], [3, 1]]), r2 = 2;
      const [c, e1, e2] = splitBase(t, 4, d, r1 - d, r2 - d);
      const a = spanOf(t, c.concat(e1), 3), b = apart(t, a, c.concat(e2), 2), sum = r1 + r2 - d;
      return keypad({
        data: { a, b }, prompt: `${L1} = ${Lof([0, 1, 2].map(av))} and ${L2} = ${Lof([bw(0), bw(1)])} in <i>K</i><sub>4</sub>. Find dim ${L1}, dim ${L2}, dim(${L1} + ${L2}) and dim(${L1} ∩ ${L2}).<div class="sys">${a.map((v, j) => `<div>${av(j)} = ${vecH(v)}</div>`).join('')}${b.map((v, j) => `<div>${bw(j)} = ${vecH(v)}</div>`).join('')}</div>`,
        fields: ['L1', 'L2', 'sum', 'meet'], answer: [r1, r2, sum, d], answerHTML: `dim ${L1} = ${r1}, dim ${L2} = ${r2}, dim(${L1} + ${L2}) = ${sum}, dim(${L1} ∩ ${L2}) = ${d}`,
        hint: 'Each dimension of a span is a rank. The intersection comes last, from the formula.',
        diagnose: ans => ans[0] !== r1 ? `The rank of ${av(0)}, ${av(1)}, ${av(2)} is ${r1}.` : ans[1] !== r2 ? `${bw(0)}, ${bw(1)} are independent.` : ans[2] !== sum ? `The rank of all five vectors is ${sum}.` : `dim(${L1} ∩ ${L2}) = ${r1} + ${r2} − ${sum}.`,
        walk: () => [
          { html: `The rank of ${av(0)}, ${av(1)}, ${av(2)} is ${r1}${r1 === 2 ? ': one of them is a combination of the other two' : ''}, so dim ${L1} = ${r1}. ${bw(0)}, ${bw(1)} are independent: dim ${L2} = 2.<div class="pair">${mini(a)}</div>` },
          { html: `All five vectors span ${L1} + ${L2}; their rank is ${sum}.<div class="pair">${mini(a.concat(b))}</div>` },
          { html: `dim(${L1} ∩ ${L2}) = ${r1} + 2 − ${sum} = ${d}.` }
        ]
      });
    }
  });

  // Filling out §2.4 (docs/plans/chapter-2.md): complements, classes and the factor space, and sums of several subspaces.
  const KN = n => `<i>K</i><sub>${n}</sub>`, LL = '<i>L</i>', KoverL = n => `${KN(n)}/${LL}`;
  kind({
    id: 'factor-space', sec: '2.4', type: 'gen', name: 'Classes', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const r = t.pick([1, 2, 2, 3]);
        let M;
        do M = rankRows(t, 4, 3, r, -3, 3).rows.map(x => x.v); while (new Set(M.map(String)).size < 3);
        return keypad({
          data: { M }, prompt: `${LL} = ${Lof([0, 1, 2].map(av))} in ${KN(4)}. What is the dimension of the factor space ${KoverL(4)}?${vecList(M, av)}`,
          fields: ['dim'], answer: [4 - r],
          hint: `First find dim ${LL}, a rank. The factor space has what is left of the dimension of ${KN(4)}.`,
          diagnose: ans => ans[0] === r && r !== 2 ? `That is dim ${LL}. The factor space has dimension 4 − dim ${LL}.` : `dim ${LL} is the rank of the three vectors, ${r}.`,
          walk: () => [
            { html: `The rank of ${av(0)}, ${av(1)}, ${av(2)} is ${r}, so dim ${LL} = ${r}.<div class="pair">${mini(M)}</div>` },
            { html: `dim ${KoverL(4)} = 4 − ${r} = ${4 - r}: a basis of ${LL} needs ${4 - r} more ${4 - r === 1 ? 'vector' : 'vectors'} to become one of ${KN(4)}, and the classes of those are a basis of ${KoverL(4)}.` }
          ]
        });
      }
      if (level === 1) for (;;) { // the k that puts y in the class of x
        const a = [nzRow(t, 3, -3, 3), nzRow(t, 3, -3, 3)], x = nzRow(t, 3, -4, 4), co = [t.nz(-2, 2), t.nz(-2, 2)];
        if (S.rank(a) < 2) continue;
        const n = cross(a[0], a[1]), y = addV(x, lcV(co, a)), j = t.int(0, 2), k = y[j];
        if (n[j] === 0 || k === 0 || y.some(v => Math.abs(v) > 12)) continue;
        const shown = y.map((v, i) => (i === j ? KK : v)), o = [0, 1, 2].filter(i => i !== j), d = subV(y, x);
        return keypad({
          data: { a, x, y, j }, prompt: `${LL} = ${Lof([av(0), av(1)])} in ${KN(3)}. For which ${KK} are ${bv('x')} and ${bv('y')} in the same class of ${KoverL(3)}?<div class="sys"><div>${av(0)} = ${vecH(a[0])}, ${av(1)} = ${vecH(a[1])}</div><div>${bv('x')} = ${vecH(x)}</div><div>${bv('y')} = ${vecH(shown)}</div></div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, ${bv('y')} − ${bv('x')} = ${vecH(d.map((v, i) => (i === j ? ans[0] - x[j] : v)))} is not a combination of ${av(0)} and ${av(1)}.` },
          hint: `They share a class exactly when ${bv('y')} − ${bv('x')} lies in ${LL}. Find the combination from the two entries without ${KK}.`,
          walk: () => [
            { html: `${bv('y')} − ${bv('x')} must be α${av(0)} + β${av(1)}. The entries without ${KK}:<div class="sys">${o.map(i => `<div>${lcH([a[0][i], a[1][i]], ['α', 'β'])} = ${neg(d[i])}</div>`).join('')}</div>` },
            { html: `So α = ${neg(co[0])}, β = ${neg(co[1])}. Entry ${j + 1}: ${KK} − ${par(x[j])} = ${neg(d[j])}, so ${KK} = ${neg(k)}.` }
          ]
        });
      }
      for (;;) { // the vector of x's class that starts with 0, 0
        const top = unimod(t, 2, 4), a = top.map(r => r.concat([t.int(-3, 3), t.int(-3, 3)])), co = [t.nz(-3, 3), t.nz(-3, 3)], z = [0, 0, t.nz(-6, 6), t.nz(-6, 6)], x = addV(z, lcV(co, a));
        if (x.some(v => Math.abs(v) > 12) || x[0] === 0 && x[1] === 0 || isZero(a[0].slice(2)) || isZero(a[1].slice(2))) continue;
        return keypad({
          data: { a, x }, prompt: `${LL} = ${Lof([av(0), av(1)])} in ${KN(4)}. The class of ${bv('x')} in ${KoverL(4)} holds one vector that starts with 0, 0. Find it: (0, 0, <i>z</i><sub>3</sub>, <i>z</i><sub>4</sub>).<div class="sys"><div>${av(0)} = ${vecH(a[0])}</div><div>${av(1)} = ${vecH(a[1])}</div><div>${bv('x')} = ${vecH(x)}</div></div>`,
          fields: ['z3', 'z4'], answer: z.slice(2), answerHTML: vecH(z),
          hint: `The class holds every ${bv('x')} − α${av(0)} − β${av(1)}. Choose α and β so the first two entries become 0.`,
          diagnose: ans => `${bv('x')} − (0, 0, ${neg(ans[0])}, ${neg(ans[1])}) = ${vecH(subV(x, [0, 0, ...ans]))} is not in ${LL}, so that vector is in another class.`,
          walk: () => [
            { html: `Take α${av(0)} + β${av(1)} away from ${bv('x')}. For the first two entries to vanish:<div class="sys">${[0, 1].map(i => `<div>${lcH([a[0][i], a[1][i]], ['α', 'β'])} = ${neg(x[i])}</div>`).join('')}</div>So α = ${neg(co[0])} and β = ${neg(co[1])}.` },
            { html: `The other two entries:<div class="sys">${[2, 3].map(i => `<div>${neg(x[i])} − ${par(co[0])}·${par(a[0][i])} − ${par(co[1])}·${par(a[1][i])} = ${neg(z[i])}</div>`).join('')}</div>` },
            { html: `So each class has one vector of the form (0, 0, <i>z</i><sub>3</sub>, <i>z</i><sub>4</sub>). Those vectors are a complement of ${LL}, of dimension 4 − 2 = 2, and that is the dimension of ${KoverL(4)}.` }
          ]
        });
      }
    }
  });
  concept({
    id: 'c24-classes', sec: '2.4', name: 'Two classes',
    prompt: `Two classes of ${KoverL(3)} share one vector. What follows?`,
    options: ['They are the same class', `They share only that vector`, `Both are ${LL}`, `The shared vector is ${ZV}`],
    correct: 0, explain: `If ${bv('z')} is in the class of ${bv('x')} and in that of ${bv('y')}, then ${bv('x')} − ${bv('y')} = (${bv('x')} − ${bv('z')}) + (${bv('z')} − ${bv('y')}) lies in ${LL}. So two classes are equal or have nothing in common.`
  });
  const XNs = `${xv(0)}, …, ${bv('x')}<sub><i>n</i></sub>`, KNn = '<i>K</i><sub><i>n</i></sub>';
  proofOrder({
    id: 'p24-whole', sec: '2.4', name: 'A subspace of full dimension', // Problem 10
    prompt: `Put the lines in order to prove that a subspace ${LL} of ${KNn} with dimension <i>n</i> is all of ${KNn}.`,
    steps: [
      [`${LL} has a basis ${XNs}`, `${LL} has dimension <i>n</i>`],
      [`${XNs} are independent vectors of ${KNn}`, `${LL} lies in ${KNn}, and independence is the same in both`],
      [`${XNs} are a basis of ${KNn}`, `in a space of dimension <i>n</i>, <i>n</i> independent vectors are a basis`],
      [`Every vector of ${KNn} is a combination of ${XNs}`, 'that is what a basis gives'],
      [`Every vector of ${KNn} lies in ${LL}, so ${LL} = ${KNn}`, `${LL} holds every combination of its own vectors`]
    ],
    hint: `Start with a basis of ${LL}, and look at it inside the whole space.`,
    explain: `A basis of ${LL} already has enough independent vectors to be a basis of the whole space, so ${LL} leaves nothing out.`
  });
  kind({
    id: 'b24-bounds', sec: '2.4', type: 'boss', name: 'How much must they share?', levels: 1,
    make(level, seed) {
      const t = tools(seed), n = t.int(5, 12);
      let p, q;
      do { p = t.int(2, n - 1); q = t.int(2, n - 1); } while (p + q <= n);
      const lo = p + q - n, hi = Math.min(p, q);
      return keypad({
        data: { n, p, q }, prompt: `${L1} and ${L2} are subspaces of ${KN(n)}, with dim ${L1} = ${p} and dim ${L2} = ${q}. What are the least and the greatest dimension ${L1} ∩ ${L2} can have?`,
        fields: ['least', 'greatest'], answer: [lo, hi], answerHTML: `least ${lo}, greatest ${hi}`,
        hint: `Use the dimension formula. How large can dim(${L1} + ${L2}) be, and how small?`,
        diagnose: ans => ans[0] !== lo ? `${ans[0] < lo ? `Then dim(${L1} + ${L2}) would be ${p} + ${q} − ${par(ans[0])} = ${neg(p + q - ans[0])}, more than ${n}.` : `It can be smaller: dim(${L1} + ${L2}) may be as large as ${n}.`}` : `One of the subspaces may lie inside the other. Then the intersection is the smaller one.`,
        walk: () => [
          { html: `The formula: dim(${L1} ∩ ${L2}) = ${p} + ${q} − dim(${L1} + ${L2}).` },
          { html: `The sum lies in ${KN(n)}, so its dimension is at most ${n}. The intersection has at least ${p} + ${q} − ${n} = ${lo}.` },
          { html: `The sum holds both, so its dimension is at least ${Math.max(p, q)}. The intersection has at most ${p} + ${q} − ${Math.max(p, q)} = ${hi}: the smaller subspace lies inside the other.` }
        ]
      });
    }
  });
  kind({
    id: 'b24-three', sec: '2.4', type: 'boss', name: 'Three subspaces', levels: 1,
    make(level, seed) {
      const t = tools(seed), L3 = '<i>L</i><sub>3</sub>';
      let B, c, x, z;
      do { B = unimod(t, 4, 4); c = [...Array(4)].map(() => t.nz(-3, 3)); x = lcV(c, B); z = lcV(c.slice(2), B.slice(2)); } while (x.some(v => Math.abs(v) > 20) || isZero(x) || isZero(z));
      const names = B.map((_, j) => fv(j)), parts = [c[0], c[1]].map((v, j) => B[j].map(e => v * e));
      return keypad({
        data: { B, x }, prompt: `${KN(4)} = ${L1} ⊕ ${L2} ⊕ ${L3}: each vector is a sum of one vector from each, in only one way. Here ${L1} = ${Lof([fv(0)])}, ${L2} = ${Lof([fv(1)])} and ${L3} = ${Lof([fv(2), fv(3)])}. Find the part ${bv('z')} of ${bv('x')} = ${vecH(x)} in ${L3}.${vecList(B, fv)}`,
        fields: ['z1', 'z2', 'z3', 'z4'], answer: z, answerHTML: `${bv('z')} = ${vecH(z)}`,
        hint: `Find the components of ${bv('x')} in the basis ${names.join(', ')}. The last two make ${bv('z')}.`,
        diagnose: ans => parts.some(v => v.every((e, i) => e === ans[i])) ? 'That is the part in another of the three subspaces.' : !inSpan(B.slice(2), ans) ? `${vecH(ans)} is not in ${L3}.` : `${vecH(x)} − ${vecH(ans)} is not in ${L1} + ${L2}.`,
        walk: () => [
          { html: `The components of ${bv('x')}, entry by entry:${entryEqs(B, B.map((_, j) => xi(j)), x)}So ${c.map((v, j) => `${xi(j)} = ${neg(v)}`).join(', ')}.` },
          { html: `The parts are ${lcH([c[0]], [fv(0)])} in ${L1}, ${lcH([c[1]], [fv(1)])} in ${L2}, and ${bv('z')} = ${lcH(c.slice(2), names.slice(2))} = ${vecH(z)} in ${L3}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §2.5 Linear manifolds: Shilov's name for the span L(x, y, z, …), every combination of the vectors.
  // =====================================================================
  kind({
    id: 'in-span', sec: '2.5', type: 'gen', name: 'In the linear manifold?', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, m = n - 1;
      for (;;) {
        const vs = [...Array(m)].map(() => nzRow(t, n, -3, 3));
        if (S.rank(vs) < m) continue;
        const cs = vs.map(() => t.nz(-3, 3)), z = lcV(cs, vs);
        if (z.some(x => Math.abs(x) > 15) || z.filter(x => x).length < 2) continue;
        const names = vs.map((_, a) => xv(a)), span = Lof(names), list = `<div class="sys">${vs.map((v, a) => `<div>${xv(a)} = ${vecH(v)}</div>`).join('')}</div>`;
        if (level === 0) {
          const pick = [0, 1, 2].filter(c => det([0, 1].map(a => [vs[a][c], vs[a][(c + 1) % 3]])) !== 0)[0];
          if (pick === undefined) continue;
          const c1 = pick, c2 = (pick + 1) % 3, c3 = 3 - c1 - c2;
          const eqn = c => `${lcH([vs[0][c], vs[1][c]], ['α', 'β'])} = ${neg(z[c])}`;
          return keypad({
            data: { vs, z }, prompt: `${bv('z')} = ${vecH(z)} lies in ${span}. Find the α and β with ${bv('z')} = α${xv(0)} + β${xv(1)}.${list}`,
            fields: ['al', 'be'], answer: cs, answerHTML: `${bv('z')} = ${lcH(cs, names)}`,
            hint: 'Each entry gives one equation in α and β. Two of them fix both, and the third checks.',
            diagnose: ans => `${lcH(ans, names)} = ${vecH(lcV(ans, vs))}, not ${vecH(z)}.`,
            walk: () => [
              { html: `Entry by entry, α${xv(0)} + β${xv(1)} = ${bv('z')} is three equations. Take entries ${c1 + 1} and ${c2 + 1}:<div class="sys"><div>${eqn(c1)}</div><div>${eqn(c2)}</div></div>` },
              { html: `They give α = ${neg(cs[0])} and β = ${neg(cs[1])}. Entry ${c3 + 1} agrees: ${entryH(cs, vs, c3)}.` }
            ]
          });
        }
        // levels 1 and 2: the k that puts the vector in the linear manifold
        const j = t.int(0, n - 1), k = z[j], e = z.map((_, c) => (c === j ? 1 : 0)), A = det([e, ...vs]);
        if (!A || !k || Math.abs(k) > 15) continue;
        const w0 = z.map((x, c) => (c === j ? 0 : x)), D0 = det([w0, ...vs]), shown = z.map((x, c) => (c === j ? KK : x));
        const at = v => det([z.map((x, c) => (c === j ? v : x)), ...vs]);
        let walk;
        if (level === 1) {
          const others = [0, 1, 2].filter(c => c !== j);
          if (det(others.map(c => [vs[0][c], vs[1][c]])) === 0) continue;
          const eqn = c => `${lcH([vs[0][c], vs[1][c]], ['α', 'β'])} = ${neg(z[c])}`;
          walk = [
            { html: `The vector lies in ${span} when it is α${xv(0)} + β${xv(1)}. The entries without ${KK} fix α and β:<div class="sys">${others.map(c => `<div>${eqn(c)}</div>`).join('')}</div>So α = ${neg(cs[0])}, β = ${neg(cs[1])}.` },
            { html: `Entry ${j + 1} must match too: ${KK} = ${entryH(cs, vs, j)}.` }
          ];
        } else {
          walk = [
            { html: `${names.join(', ')} are independent, so the vector lies in ${span} exactly when all four are dependent: when the determinant with them as rows is 0.`, board: { n: 4, cells: [shown, ...vs], bars: 'det' } },
            { html: `Along row 1, ${KK} is multiplied by its cofactor ${neg(A)}, and the rest gives ${neg(D0)}: <i>D</i> = ${neg(D0)} + ${par(A)}·${KK}.` },
            { html: `<i>D</i> = 0 gives ${KK} = ${neg(k)}. Indeed the vector is ${lcH(cs, names)}.` }
          ];
        }
        return keypad({
          data: { vs, z, j }, prompt: `For which ${KK} does ${vecH(shown)} lie in ${span}?${list}`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the ${n} vectors are independent: the determinant with them as rows is ${neg(at(ans[0]))}, not 0.` }),
          hint: level === 1 ? `Write the vector as α${xv(0)} + β${xv(1)}. The entries without ${KK} fix α and β.` : `${names.join(', ')} are independent. The vector joins them in a linear manifold of dimension 3 exactly when the four are dependent.`,
          walk: () => walk
        });
      }
    }
  });

  kind({
    id: 'dim-span', sec: '2.5', type: 'gen', name: 'Dimension of a linear manifold', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level ? 4 : 3;
      if (level === 2) { // backwards: the k that drops the dimension to 2
        for (;;) {
          const { base, rows } = rankRows(t, n, n, 2, -3, 4);
          const i = rows.findIndex(r => r.how), j = t.int(0, n - 1), k = rows[i].v[j], e = [...Array(n)].map((_, c) => (c === j ? 1 : 0));
          if (k === 0 || Math.abs(k) > 15 || S.rank([...base, e]) < 3) continue;
          const M = rows.map(r => r.v), at = v => S.rank(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x))));
          const shown = M.map((r, a) => r.map((x, b) => (a === i && b === j ? KK : x)));
          const others = baseAt(rows);
          return keypad({
            data: { M, i, j }, prompt: `For which ${KK} do these vectors span a space of dimension 2?<div class="sys">${shown.map((r, a) => `<div>${xv(a)} = ${vecH(r)}</div>`).join('')}</div>`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the rank of the rows is ${at(ans[0])}, so the dimension is ${at(ans[0])}, not 2.` },
            hint: `Two of the vectors are independent. For dimension 2, the vector with ${KK} must be a combination of them: find it from the entries without ${KK}.`,
            walk: () => [
              { html: `${xv(others[0])} and ${xv(others[1])} are independent, so the dimension is at least 2.` },
              { html: `For exactly 2, ${xv(i)} must be ${lcH(rows[i].how, others.map(xv))}: the entries without ${KK} match. Entry ${j + 1} gives ${KK} = ${entryH(rows[i].how, base, j)}.` }
            ]
          });
        }
      }
      const r = t.pick(level ? [1, 2, 3, 4] : [1, 2, 3]);
      const { base, rows } = rankRows(t, n, n, r, -3, 4), M = rows.map(x => x.v);
      const free = baseAt(rows), dep = rows.map((x, a) => a).filter(a => rows[a].how), sorted = free.slice().sort((p, q) => p - q);
      return keypad({
        data: { M }, prompt: `What is the dimension of the space spanned by these vectors?<div class="sys">${M.map((v, a) => `<div>${xv(a)} = ${vecH(v)}</div>`).join('')}</div>`,
        fields: ['d'], answer: [r],
        diagnose: ans => ans[0] > r ? (dep.length ? `${xv(dep[0])} is a combination of the others, so it adds nothing new.` : `There are only ${n} vectors, so the dimension is at most ${n}.`) : `${sorted.map(xv).join(', ')} ${free.length === 1 ? 'is not 0' : 'are independent'}, so the dimension is at least ${r}.`,
        hint: 'The dimension of the span is the rank of the matrix with these rows. Look for rows that are combinations of others.',
        walk: () => [
          { html: dep.length ? `${dep.map(a => `${xv(a)} = ${lcH(rows[a].how, free.map(xv))}`).join(', ')}, so ${dep.length === 1 ? 'it adds' : 'they add'} nothing new.` : 'No vector is a combination of the others.' },
          { html: `${sorted.map(xv).join(', ')} ${free.length === 1 ? 'is not 0' : 'are independent'}: the rank of the rows is ${r}, so the dimension is ${r}.`, board: numBoard(M) }
        ]
      });
    }
  });

  concept({
    id: 'c25-smallest', sec: '2.5', name: 'The smallest subspace',
    prompt: `<i>M</i> is a subspace that holds ${xv(0)} and ${xv(1)}. Does it hold all of ${Lof([xv(0), xv(1)])}?`,
    options: [`Yes: a subspace keeps sums and multiples, so it holds every α${xv(0)} + β${xv(1)}`, `Only if ${xv(0)} and ${xv(1)} are independent`, `No: it need only hold ${xv(0)}, ${xv(1)} and ${ZV}`, '<i>M</i> must be the whole space'],
    correct: 0, explain: `So ${Lof([xv(0), xv(1)])} lies inside every subspace that holds ${xv(0)} and ${xv(1)}: it is the smallest one.`
  });
  concept({
    id: 'c25-drop', sec: '2.5', name: 'A vector that adds nothing',
    prompt: `${xv(2)} = 2${xv(0)} − ${xv(1)}. How does ${Lof([xv(0), xv(1), xv(2)])} compare with ${Lof([xv(0), xv(1)])}?`,
    options: [`They are equal: ${xv(2)} can be dropped`, 'The first has one more dimension', 'The first is smaller', `They share only ${ZV}`],
    correct: 0, explain: `α${xv(0)} + β${xv(1)} + γ${xv(2)} = (α + 2γ)${xv(0)} + (β − γ)${xv(1)}, so every combination of the three is one of the first two. The other way, take γ = 0.`
  });
  concept({
    id: 'c25-four', sec: '2.5', name: 'More vectors than the dimension',
    prompt: 'Five vectors span a linear manifold of dimension 3. Can four of them be independent?',
    options: ['No: any 4 vectors of a space of dimension 3 are dependent', 'Yes: drop the one that depends on the others', 'Only if no two of them are multiples', 'Yes: dimension 3 needs four vectors'],
    correct: 0, explain: 'In a space of dimension 3, any 3 + 1 vectors are dependent. Some 3 of the five are independent, and they are a basis of it.'
  });
  proofOrder({
    id: 'p25-drop', sec: '2.5', name: 'Dropping a vector',
    prompt: `Put the lines in order to prove that if ${bv('x')} is a combination of ${bv('y')}, ${bv('z')}, …, then <i>L</i>(${bv('x')}, ${bv('y')}, ${bv('z')}, …) = <i>L</i>(${bv('y')}, ${bv('z')}, …).`,
    steps: [
      [`${bv('x')} = β${bv('y')} + γ${bv('z')} + ⋯`, `${bv('x')} is a combination of the others`],
      [`α${bv('x')} + β′${bv('y')} + γ′${bv('z')} + ⋯ = (αβ + β′)${bv('y')} + (αγ + γ′)${bv('z')} + ⋯`, 'put in line 1 and collect'],
      [`<i>L</i>(${bv('x')}, ${bv('y')}, ${bv('z')}, …) lies in <i>L</i>(${bv('y')}, ${bv('z')}, …)`, `by line 2, each combination of ${bv('x')}, ${bv('y')}, ${bv('z')}, … is one of ${bv('y')}, ${bv('z')}, …`],
      [`<i>L</i>(${bv('y')}, ${bv('z')}, …) lies in <i>L</i>(${bv('x')}, ${bv('y')}, ${bv('z')}, …)`, `a combination of ${bv('y')}, ${bv('z')}, … is one of all of them, with 0 for ${bv('x')}`],
      [`<i>L</i>(${bv('x')}, ${bv('y')}, ${bv('z')}, …) = <i>L</i>(${bv('y')}, ${bv('z')}, …)`, 'each holds the other']
    ],
    alts: [[0, 1, 2, 3, 4], [3, 0, 1, 2, 4], [0, 3, 1, 2, 4], [0, 1, 3, 2, 4]],
    hint: `Write ${bv('x')} through the others, then put that into any combination that uses ${bv('x')}.`,
    explain: `Every use of ${bv('x')} can be rewritten through ${bv('y')}, ${bv('z')}, …, so ${bv('x')} adds nothing to the linear manifold.`
  });
  kind({
    id: 'b25-basis', sec: '2.5', type: 'boss', name: 'A basis of a linear manifold', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const x1 = nzRow(t, 4, -3, 3), x2 = nzRow(t, 4, -3, 3);
        if (S.rank([x1, x2]) < 2) continue;
        const al = t.nz(-2, 2), be = t.nz(-2, 2), x3 = lcV([al, be], [x1, x2]), r = t.pick([2, 3]);
        const ga = t.nz(-2, 2), de = t.nz(-2, 2), x4 = r === 2 ? lcV([ga, de], [x1, x2]) : nzRow(t, 4, -3, 3);
        const M = [x1, x2, x3, x4];
        if (S.rank(M) !== r || M.some(v => v.some(x => Math.abs(x) > 12)) || x3.filter(x => x).length < 3) continue;
        const names = M.map((_, a) => xv(a)), kept = r === 2 ? [xv(0), xv(1)] : [xv(0), xv(1), xv(3)];
        return keypad({
          data: { M }, prompt: `Find the dimension of ${Lof(names)}, and the α and β with ${xv(2)} = α${xv(0)} + β${xv(1)}.<div class="sys">${M.map((v, a) => `<div>${xv(a)} = ${vecH(v)}</div>`).join('')}</div>`,
          fields: ['d', 'al', 'be'], answer: [r, al, be], answerHTML: `dimension ${r}; ${xv(2)} = ${lcH([al, be], [xv(0), xv(1)])}`,
          hint: `Find α and β from two entries of ${xv(2)}. Then drop every vector that is a combination of the others: the rest are a basis.`,
          diagnose: ans => (ans[1] !== al || ans[2] !== be ? `${lcH([ans[1], ans[2]], [xv(0), xv(1)])} = ${vecH(lcV([ans[1], ans[2]], [x1, x2]))}, not ${vecH(x3)}.` : `After dropping ${xv(2)}${r === 2 ? ` and ${xv(3)} = ${lcH([ga, de], [xv(0), xv(1)])}` : ''}, ${kept.join(', ')} are independent: dimension ${r}.`),
          walk: () => [
            { html: `${xv(2)} = ${lcH([al, be], [xv(0), xv(1)])}: drop it, and the linear manifold stays the same.` },
            { html: r === 2 ? `${xv(3)} = ${lcH([ga, de], [xv(0), xv(1)])}: drop it too.` : `${xv(3)} is no combination of ${xv(0)} and ${xv(1)}: the rank of the three is 3.` },
            { html: `${kept.join(', ')} are independent, so they are a basis, and the dimension is ${r}.`, board: numBoard(M) }
          ]
        });
      }
    }
  });

  // Filling out §2.5: a span as an equation, and when two spans are the same.
  const ABCD = ['<i>a</i>', '<i>b</i>', '<i>c</i>', '<i>d</i>'];
  kind({
    id: 'span-equation', sec: '2.5', type: 'gen', name: 'The equation of a span', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const a = t.nz(-5, 5), b = t.nz(-5, 5), s = t.pick([1, -1, 2]), m = t.nz(-3, 3), vs = [[s, 0, s * a], [m, 1, m * a + b]];
        if (t.r() < 0.5) { vs[0] = [0, s, s * b]; vs[1] = [1, m, a + m * b]; }
        const z = vs[0][0] === 0 ? 1 : 0, one = z ? 'b' : 'a', two_ = z ? 'a' : 'b';
        return keypad({
          data: { vs }, prompt: `${Lof([xv(0), xv(1)])} is the plane ${X(2)} = <i>a</i>${X(0)} + <i>b</i>${X(1)} of ${KN(3)}. Find <i>a</i> and <i>b</i>.${vecList(vs, xv)}`,
          fields: ['a', 'b'], answer: [a, b], answerHTML: `${X(2)} = ${linH([a, b])}`,
          hint: `Both vectors must fit the equation. Start with ${xv(0)}: it has a 0 in it.`,
          diagnose: ans => { const i = vs.findIndex(v => ans[0] * v[0] + ans[1] * v[1] !== v[2]); return `${xv(i)} doesn’t fit: ${par(ans[0])}·${par(vs[i][0])} + ${par(ans[1])}·${par(vs[i][1])} = ${neg(ans[0] * vs[i][0] + ans[1] * vs[i][1])}, not ${neg(vs[i][2])}.`; },
          walk: () => [
            { html: `${xv(0)} fits: ${lcH([vs[0][z]], [`<i>${one}</i>`])} = ${neg(vs[0][2])}, so <i>${one}</i> = ${neg(z ? b : a)}.` },
            { html: `${xv(1)} fits: ${lcH(vs[1].slice(0, 2), ABCD.slice(0, 2))} = ${neg(vs[1][2])}, so <i>${two_}</i> = ${neg(z ? a : b)}.` },
            { html: `The plane is ${X(2)} = ${linH([a, b])}. Both vectors lie on it, so all their combinations do.` }
          ]
        });
      }
      const n = level + 2;
      for (;;) { // the cofactors of a row put on top of the vectors are the coefficients
        const vs = [...Array(n - 1)].map(() => nzRow(t, n, -3, 3));
        if (S.rank(vs) < n - 1 || level === 2 && vs.flat().filter(v => v === 0).length < 3) continue;
        const raw = [...Array(n)].map((_, j) => (j % 2 ? -1 : 1) * det(vs.map(r => r.filter((_, c) => c !== j)))), w = prim(raw);
        if (w.some(v => Math.abs(v) > 9) || w.filter(v => v).length < n - 1) continue;
        const names = vs.map((_, j) => xv(j)), form = ABCD.slice(0, n).map((c, j) => c + X(j)).join(' + ');
        return keypad({
          data: { vs }, prompt: `Every vector of ${Lof(names)} in ${KN(n)} fits one equation ${form} = 0. Find ${ABCD.slice(0, n - 1).join(', ')} and ${ABCD[n - 1]}, in whole numbers and not all 0.${vecList(vs, xv)}`,
          fields: ['a', 'b', 'c', 'd'].slice(0, n), answer: w, answerHTML: `${eq(w, 0)}, or any nonzero multiple`,
          test: ans => multipleOf(ans, w) ? { ok: true, why: '' } : { ok: false, why: isZero(ans) ? 'With every coefficient 0, every vector fits, not only those of the span.' : (i => `${names[i]} doesn’t fit: the left side is ${neg(dot(ans, vs[i]))}, not 0.`)(vs.findIndex(v => dot(ans, v) !== 0)) },
          hint: `A vector is in the span when it and the given ones have determinant 0. Put (${[...Array(n)].map((_, j) => X(j)).join(', ')}) on top of them.`,
          walk: () => [
            { html: `(${[...Array(n)].map((_, j) => X(j)).join(', ')}) lies in the span exactly when this determinant is 0:`, board: { n, cells: [[...Array(n)].map((_, j) => X(j))].concat(vs.map(r => r.map(neg))), bars: 'det' } },
            { html: `Expand along the top row. The coefficients are its cofactors: ${raw.map((v, j) => `${ABCD[j]} = ${neg(v)}`).join(', ')}.` },
            { html: `${raw.join() === w.join() ? 'So the equation is' : 'Divided by a common factor or sign, the equation is'} ${eq(w, 0)}. Any nonzero multiple says the same.` }
          ]
        });
      }
    }
  });
  kind({
    id: 'same-span', sec: '2.5', type: 'gen', name: 'The same linear manifold?', levels: 3,
    make(level, seed) {
      const t = tools(seed), small = v => v.every(x => Math.abs(x) <= 9);
      let vs, w;
      for (;;) {
        vs = [nzRow(t, 3, -2, 3), nzRow(t, 3, -2, 3)];
        if (S.rank(vs) < 2) continue;
        w = prim(cross(vs[0], vs[1]));
        if (w.every(v => Math.abs(v) <= 6) && w.filter(v => v).length >= 2) break;
      }
      const names = [xv(0), xv(1)], span = Lof(names), given = vecList(vs, xv), fits = v => dot(w, v) === 0;
      const inside = () => { let c, v; do { c = [t.nz(-2, 3), t.nz(-2, 2)]; v = lcV(c, vs); } while (isZero(v) || !small(v)); return { v, c }; };
      const outside = () => { let v; do { v = inside().v.slice(); v[t.int(0, 2)] += t.pick([1, -1, 2]); } while (fits(v) || !small(v)); return { v }; };
      const eqn = `Both vectors fit ${eq(w, 0)}, so ${span} is that plane.`;
      if (level === 2) for (;;) { // k in y₁ and m in y₂
        const ys = [inside(), inside()], js = [t.int(0, 2), t.int(0, 2)], ans = ys.map((y, i) => y.v[js[i]]), L = [KK, '<i>m</i>'], yv = i => `${bv('y')}<sub>${i + 1}</sub>`;
        if (S.rank(ys.map(y => y.v)) < 2 || js.some(j => w[j] === 0) || ans.some(v => v === 0)) continue;
        const shown = ys.map((y, i) => y.v.map((v, c) => (c === js[i] ? L[i] : v)));
        return keypad({
          data: { vs, ys: ys.map(y => y.v), js }, prompt: `Find ${KK} and <i>m</i> so that ${Lof([yv(0), yv(1)])} = ${span}.<div class="sys"><div>${xv(0)} = ${vecH(vs[0])}, ${xv(1)} = ${vecH(vs[1])}</div><div>${yv(0)} = ${vecH(shown[0])}</div><div>${yv(1)} = ${vecH(shown[1])}</div></div>`,
          fields: ['k', 'm'], answer: ans,
          hint: `Both ${yv(0)} and ${yv(1)} must lie in ${span}. Find the equation of that plane and put them in.`,
          diagnose: a => { const i = a[0] !== ans[0] ? 0 : 1; return `With ${L[i]} = ${neg(a[i])}, ${yv(i)} = ${vecH(ys[i].v.map((v, c) => (c === js[i] ? a[i] : v)))} is not in ${span}.`; },
          walk: () => [
            { html: eqn },
            ...[0, 1].map(i => ({ html: `${yv(i)} must fit it: ${w.map((c, j) => `${par(c)}·${j === js[i] ? L[i] : par(ys[i].v[j])}`).join(' + ')} = 0, so ${L[i]} = ${neg(ans[i])}.` })),
            { html: `Now ${yv(0)} and ${yv(1)} lie in the plane and neither is a multiple of the other. Two independent vectors of a space of dimension 2 are a basis of it, so they span all of it.` }
          ]
        });
      }
      let sets;
      if (level === 0) {
        do sets = [inside(), outside(), t.r() < 0.5 ? inside() : outside(), t.r() < 0.5 ? inside() : outside()].map(x => ({ s: vecH(x.v), vs: [x.v], f: fits(x.v) ? 1 : 0,
          why: x.c ? `it is ${lcH(x.c, names)}` : `the left side of ${eq(w, 0)} is ${neg(dot(w, x.v))} for it` })); while (new Set(sets.map(x => x.s)).size < 4);
      } else {
        const pair = kindOf => { for (;;) {
          const a = inside().v, b = kindOf === 'out' ? outside().v : kindOf === 'line' ? a.map(v => v * t.pick([-1, 2, -2])) : inside().v;
          if (!small(b) || kindOf === 'in' && S.rank([a, b]) < 2 || kindOf === 'line' && S.rank([a, b]) > 1) continue;
          const two2 = kindOf === 'out' && t.r() < 0.5 ? [b, a] : [a, b];
          return { s: two2.map(vecH).join(', '), vs: two2, f: kindOf === 'in' ? 1 : 0, why: kindOf === 'in' ? `both fit ${eq(w, 0)}, and neither is a multiple of the other` : kindOf === 'line' ? 'one is a multiple of the other, so they span only a line' : `${vecH(b)} doesn’t fit ${eq(w, 0)}` };
        } };
        do sets = ['in', t.pick(['in', 'out']), 'line', 'out'].map(pair); while (new Set(sets.map(x => x.s)).size < 4);
      }
      sets = t.shuffle(sets);
      return choice({
        prompt: level === 0 ? `Which vectors lie in ${span}? Pick every one.${given}` : `Which pairs of vectors span ${span}? Pick every one.${given}`, multi: true, fixed: true,
        options: sets.map(x => x.s), correct: sets.map((x, i) => (x.f ? i : -1)).filter(i => i >= 0), data: { vs, sets },
        diagnose: p => { const bad = sets.find((x, i) => !x.f && p.includes(i)), miss = sets.find((x, i) => x.f && !p.includes(i)); return bad ? `${bad.s}: no, since ${bad.why}.` : miss ? `${miss.s}: yes, since ${miss.why}.` : ''; },
        hint: level === 0 ? 'Find the equation of the plane the two vectors span. Then each vector takes one check.' : 'A pair works when both vectors lie in the plane and neither is a multiple of the other.',
        walk: () => [{ html: eqn }].concat(sets.map(x => ({ html: `${x.s}: ${x.f ? 'yes' : 'no'}, since ${x.why}.` })))
      }, seed);
    }
  });
  concept({
    id: 'c25-change', sec: '2.5', name: 'Changing a spanning vector',
    prompt: `In ${Lof([xv(0), xv(1)])}, replace ${xv(1)} by ${xv(1)} + 3${xv(0)}. How does the linear manifold change?`,
    options: ['It stays the same', 'It grows: a new vector came in', 'It shrinks: the old ' + xv(1) + ' is lost', `It depends on the vectors`],
    correct: 0, explain: `The new vector is a combination of the old two. And ${xv(1)} = (${xv(1)} + 3${xv(0)}) − 3${xv(0)} is a combination of the new two. So each linear manifold holds the other.`
  });
  const XP = `${bv('x')}′`, YP = `${bv('y')}′`;
  proofOrder({
    id: 'p25-inside', sec: '2.5', name: 'A span inside a span',
    prompt: `Put the lines in order to prove that if ${XP} and ${YP} lie in ${Lof([bv('x'), bv('y')])}, so does all of ${Lof([XP, YP])}.`,
    steps: [
      [`${XP} = α${bv('x')} + β${bv('y')} and ${YP} = γ${bv('x')} + δ${bv('y')}`, `they lie in ${Lof([bv('x'), bv('y')])}`],
      [`${bv('z')} = λ${XP} + μ${YP}`, `take any vector ${bv('z')} of ${Lof([XP, YP])}`],
      [`= λ(α${bv('x')} + β${bv('y')}) + μ(γ${bv('x')} + δ${bv('y')})`, `put in what ${XP} and ${YP} are`],
      [`= (λα + μγ)${bv('x')} + (λβ + μδ)${bv('y')}, which lies in ${Lof([bv('x'), bv('y')])}`, `group the terms with ${bv('x')} and with ${bv('y')}: a combination of them`]
    ],
    hint: `Take any combination of ${XP} and ${YP}, and write it with ${bv('x')} and ${bv('y')}.`,
    explain: 'A combination of combinations is a combination.'
  });
  const XR = `${bv('x')}<sub><i>r</i></sub>`, XMs = `${bv('x')}<sub><i>m</i></sub>`, XJ = `${bv('x')}<sub><i>j</i></sub>`;
  proofOrder({
    id: 'p25-most', sec: '2.5', name: 'A largest independent part',
    prompt: `Of ${xv(0)}, …, ${XMs}, at most <i>r</i> are independent together, and ${xv(0)}, …, ${XR} are. Put the lines in order to prove that ${xv(0)}, …, ${XR} are a basis of ${Lof([xv(0), '…', XMs])}.`,
    steps: [
      [`${xv(0)}, …, ${XR} are independent, and any <i>r</i> + 1 of the vectors are dependent`, '<i>r</i> is the largest number of independent ones'],
      [`${xv(0)}, …, ${XR}, ${XJ} are dependent, for each other ${XJ}`, 'they are <i>r</i> + 1 of the vectors'],
      [`${XJ} is a combination of ${xv(0)}, …, ${XR}`, 'otherwise adding it would have kept them independent'],
      [`${Lof([xv(0), '…', XMs])} = ${Lof([xv(0), '…', XR])}`, 'a combination of the others can be dropped'],
      [`${xv(0)}, …, ${XR} are a basis of it`, 'they are independent and they span it']
    ],
    hint: `Put one more vector ${XJ} beside the independent ones. What does that force?`,
    explain: 'Every vector left out is a combination of the largest independent part, so leaving it out loses nothing.'
  });
  kind({
    id: 'b25-cycle', sec: '2.5', type: 'boss', name: 'Round in a circle', levels: 1,
    make(level, seed) {
      const t = tools(seed), n = t.int(4, 9), last = `${bv('x')}<sub>${n}</sub>`, odd = n % 2 === 1;
      return keypad({
        data: { n }, prompt: `${xv(0)}, …, ${last} are independent. Find the dimensions <i>d</i><sub>1</sub> and <i>d</i><sub>2</sub> of the linear manifolds spanned by:<div class="sys"><div><i>d</i><sub>1</sub>: &nbsp;${xv(0)} − ${xv(1)}, ${xv(1)} − ${xv(2)}, …, ${last} − ${xv(0)}</div><div><i>d</i><sub>2</sub>: &nbsp;${xv(0)} + ${xv(1)}, ${xv(1)} + ${xv(2)}, …, ${last} + ${xv(0)}</div></div>`,
        fields: ['d1', 'd2'], answer: [n - 1, odd ? n : n - 1], answerHTML: `<i>d</i><sub>1</sub> = ${n - 1}, <i>d</i><sub>2</sub> = ${odd ? n : n - 1}`,
        hint: 'Add all the differences together. For the sums, add them with signs +, −, +, −, … instead.',
        diagnose: ans => ans[0] !== n - 1 ? (ans[0] === n ? `The ${n} differences add up to ${ZV}, so they are dependent.` : `Without the last one, the differences are independent.`) : odd ? `With signs +, −, +, …, the ${n} sums give 2${xv(0)}, not ${ZV}. Is any sum a combination of the others?` : `With signs +, −, +, −, …, the ${n} sums give ${ZV}, so they are dependent.`,
        walk: () => [
          { html: `The differences add up to ${ZV}, so one can be dropped. In the ${n - 1} left, ${xv(0)} appears only in the first, so its coefficient in a relation is 0. Then ${xv(1)} appears only in the second, and so on: they are independent, and <i>d</i><sub>1</sub> = ${n - 1}.` },
          { html: `Take the sums with signs +, −, +, −, …: everything cancels but the two ends, ${xv(0)} and ${odd ? '+' : '−'}${xv(0)}.` },
          { html: odd ? `${n} is odd, so that gives 2${xv(0)}. So ${xv(0)} is in the linear manifold, then ${xv(1)}, and then every ${bv('x')}: <i>d</i><sub>2</sub> = ${n}.` : `${n} is even, so that gives ${ZV}: one sum can be dropped. The ${n - 1} left are independent, as before, so <i>d</i><sub>2</sub> = ${n - 1}.` }
        ]
      });
    }
  });
  kind({
    id: 'b25-roots', sec: '2.5', type: 'boss', name: 'A polynomial in a span', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let a, b, r;
      do { a = t.nz(-3, 3); b = t.nz(-3, 3); r = t.nz(-4, 4); } while (a >= b || Math.abs(a * b * r) > 24);
      const k = -(a + b + r), m = a * b + r * (a + b), c = -a * b * r, f = v => `(${minusH(NX, v)})`, q = f(a) + f(b), X3 = `${NX}<sup>3</sup>`, X2 = `${NX}<sup>2</sup>`;
      const at = (v, K, M) => v ** 3 + K * v * v + M * v + c, line = v => `${neg(v ** 3)} + ${v * v === 1 ? '' : v * v}${KK} ${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}<i>m</i> ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0`;
      return keypad({
        data: { a, b, c }, prompt: `<i>p</i> = ${X3} + ${KK}${X2} + <i>m</i>${NX} ${c < 0 ? '−' : '+'} ${Math.abs(c)} lies in the linear manifold spanned by <i>q</i> = ${q} and ${NX}<i>q</i>. Find ${KK} and <i>m</i>.`,
        fields: ['k', 'm'], answer: [k, m],
        hint: `<i>q</i> and ${NX}<i>q</i> are both 0 at ${NX} = ${neg(a)} and at ${NX} = ${neg(b)}. What does that say about <i>p</i>?`,
        diagnose: ans => { const v = [a, b].find(u => at(u, ans[0], ans[1]) !== 0); return `Then <i>p</i>(${neg(v)}) = ${neg(at(v, ans[0], ans[1]))}, but every combination of <i>q</i> and ${NX}<i>q</i> is 0 at ${NX} = ${neg(v)}.`; },
        walk: () => [
          { html: `Every combination of <i>q</i> and ${NX}<i>q</i> is 0 at ${neg(a)} and ${neg(b)}, so <i>p</i>(${neg(a)}) = 0 and <i>p</i>(${neg(b)}) = 0:<div class="sys"><div>${line(a)}</div><div>${line(b)}</div></div>` },
          { html: `So ${KK} = ${neg(k)} and <i>m</i> = ${neg(m)}.` },
          { html: `Check: <i>p</i> = ${f(r)}<i>q</i> = ${NX}<i>q</i> ${r < 0 ? '+' : '−'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}<i>q</i>, a combination of the two.` }
        ]
      });
    }
  });

  // =====================================================================
  // §2.6 Hyperplanes: a subspace L shifted by a vector, x₀ + L, of any dimension. These kinds were §2.5's
  // while the game called x₀ + L a linear manifold; they keep their ids, so stars already earned stay.
  // =====================================================================
  const pt = j => `<i>${'PQRS'[j]}</i>`;
  const lineH = (x0, u) => `${vecH(x0)} + α${vecH(u)}`;
  kind({
    id: 'on-manifold', sec: '2.6', type: 'gen', name: 'Is the point on it?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const P = [...Array(3)].map(() => t.int(-3, 3)), u = nzRow(t, 3, -3, 3), v = level === 2 ? nzRow(t, 3, -3, 3) : null;
        if (level === 2 && S.rank([u, v]) < 2) continue;
        const al = t.nz(-3, 3), be = level === 2 ? t.nz(-2, 2) : 0;
        const Y = addV(P, level === 2 ? lcV([al, be], [u, v]) : u.map(x => al * x)), j = t.int(0, 2), k = Y[j];
        if (k === 0 || Math.abs(k) > 15 || Y.some(x => Math.abs(x) > 15)) continue;
        const shown = Y.map((x, c) => (c === j ? KK : x));
        const dirs = level === 2 ? [u, v] : [u], on = val => { const W = Y.map((x, c) => (c === j ? val : x)); return inSpan(dirs, subV(W, P)); };
        if ([...Array(61)].some((_, s) => s - 30 !== k && on(s - 30))) continue;
        const Q = addV(P, u), R = v && addV(P, v);
        let prompt, walk, hint;
        if (level === 2) {
          const e = [0, 1, 2].map(c => (c === j ? 1 : 0)), D0 = det([subV(Y, P).map((x, c) => (c === j ? 0 : x)), u, v]), A = det([e, u, v]);
          if (A === 0) continue;
          const kP = P[j] === 0 ? KK : `${KK} ${P[j] < 0 ? '+' : '−'} ${Math.abs(P[j])}`;
          const dshown = shown.map((x, c) => (c === j ? kP : neg(x - P[c])));
          prompt = `For which ${KK} does the point ${vecH(shown)} lie on the plane through ${pt(0)} = ${vecH(P)}, ${pt(1)} = ${vecH(Q)}, ${pt(2)} = ${vecH(R)}?`;
          hint = `The plane is ${pt(0)} + ${Lof([`${pt(1)} − ${pt(0)}`, `${pt(2)} − ${pt(0)}`])}. The point is on it when its difference from ${pt(0)} is a combination of those two: three dependent vectors.`;
          walk = [
            { html: `${pt(1)} − ${pt(0)} = ${vecH(u)} and ${pt(2)} − ${pt(0)} = ${vecH(v)} span the plane’s subspace. The point minus ${pt(0)} is (${dshown.join(', ')}).` },
            { html: `The three are dependent exactly when their determinant is 0. Splitting the first row: <i>D</i> = ${neg(D0)} + ${par(A)}·(${kP}).`, board: { n: 3, cells: [dshown, u.map(neg), v.map(neg)], bars: 'det' } },
            { html: `<i>D</i> = 0 gives ${kP} = ${neg(k - P[j])}, so ${KK} = ${neg(k)}: the point is ${pt(0)} + ${lcH([al, be], [`(${pt(1)} − ${pt(0)})`, `(${pt(2)} − ${pt(0)})`])}.` }
          ];
        } else {
          const i = [0, 1, 2].find(c => c !== j && u[c] !== 0);
          if (i === undefined || u[j] === 0) continue;
          const dir = level === 0 ? vecH(u) : `${pt(1)} − ${pt(0)} = ${vecH(u)}`;
          prompt = level === 0 ? `For which ${KK} does the point ${vecH(shown)} lie on the line ${lineH(P, u)}?`
            : `For which ${KK} does the point ${vecH(shown)} lie on the line through ${pt(0)} = ${vecH(P)} and ${pt(1)} = ${vecH(Q)}?`;
          hint = level === 0 ? 'The point must be (start) + α(direction) for one α. Find α from an entry without k.' : `The line is ${pt(0)} + α(${pt(1)} − ${pt(0)}). Find α from an entry without k.`;
          walk = [
            { html: `${level ? `The line is ${pt(0)} + α(${pt(1)} − ${pt(0)}), with ${dir}. ` : ''}Entry ${i + 1}: ${neg(Y[i])} = ${neg(P[i])} + α·${par(u[i])}, so α = ${neg(al)}.` },
            { html: `Entry ${j + 1}: ${KK} = ${neg(P[j])} + ${par(al)}·${par(u[j])} = ${neg(k)}.${level ? '' : ` The other entry agrees: ${neg(Y[3 - i - j])} = ${neg(P[3 - i - j])} + ${par(al)}·${par(u[3 - i - j])}.`}` }
          ];
        }
        return keypad({
          data: { P, dirs, X: Y, j }, prompt, fields: ['k'], answer: [k], hint, walk: () => walk,
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the point minus ${level ? pt(0) : vecH(P)} is ${vecH(subV(Y.map((x, c) => (c === j ? ans[0] : x)), P))}, which is not ${level === 2 ? 'a combination of the two directions' : `a multiple of ${vecH(u)}`}.` }
        });
      }
    }
  });

  const SAME = ['The same hyperplane', 'Parallel: the same subspace, but no point in common', 'Not parallel: their subspaces differ'];
  kind({
    id: 'same-manifold', sec: '2.6', type: 'gen', name: 'Same, parallel or neither', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level === 2 ? 4 : 3, m = level ? 2 : 1, ans = t.int(0, 2);
      let U, V, x0, y0;
      for (;;) {
        const [base, , other] = splitBase(t, n, m, 0, 1);
        U = spanOf(t, base, m, 6);
        V = ans === 2 ? spanOf(t, base.slice(0, m - 1).concat(other), m, 6) : spanOf(t, base, m, 6);
        x0 = [...Array(n)].map(() => t.int(-3, 3));
        const c = t.nz(-2, 2), shift = ans === 0 ? lcV(base.map(() => t.int(-2, 2)), base) : addV(lcV(base.map(() => t.int(-1, 1)), base), other[0].map(x => x * c));
        y0 = addV(x0, shift);
        if (y0.some(x => Math.abs(x) > 9) || y0.every((x, i) => x === x0[i])) continue;
        break;
      }
      const g = ['α', 'β'], H = (x, D) => `${vecH(x)} + ${D.map((d, i) => g[i] + vecH(d)).join(' + ')}`;
      const word = m === 1 ? 'line' : 'plane', sameL = S.rank(U.concat(V)) === m, diff = subV(y0, x0);
      return choice({
        prompt: `Two ${word}s in <i>K</i><sub>${n}</sub>. How do they lie?<div class="sys"><div><i>M</i><sub>1</sub> = ${H(x0, U)}</div><div><i>M</i><sub>2</sub> = ${H(y0, V)}</div></div>`,
        options: SAME, correct: ans, fixed: true, data: { U, V, x0, y0 },
        hint: 'First compare their subspaces: is each direction of one a combination of the other’s? Then ask whether the difference of the starting points lies in that subspace.',
        walk: () => [
          { html: m === 1 ? 'Two lines are the same or parallel only when they run the same way: they have the same subspace, so their direction vectors are multiples of each other. If they are, also check the starting points.'
            : 'Two planes are the same or parallel only when they have the same subspace: all four direction vectors lie in one plane through 0, so their rank is 2. If it is, also check the starting points.' },
          { html: m === 1 ? `${vecH(U[0])} and ${vecH(V[0])} ${sameL ? 'are multiples of each other: both lines have the same subspace.' : 'are not multiples of each other: the subspaces differ, so the lines are not parallel.'}`
            : sameL ? `The rank of all four direction vectors is 2: both ${word}s have the same subspace.` : `The rank of all four direction vectors is ${S.rank(U.concat(V))}, more than 2: the subspaces differ, so the ${word}s are not parallel.` },
          ...(sameL ? [{ html: `The starting points differ by ${vecH(diff)}, which ${ans === 0 ? 'lies' : 'does not lie'} in that subspace${ans === 0 ? `, so ${vecH(y0)} is a point of <i>M</i><sub>1</sub> and can start it: the same ${word}` : `, so the ${word}s have no point in common: parallel`}.` }] : [])
        ]
      }, seed);
    }
  });

  concept({
    id: 'c25-not-sub', sec: '2.6', name: 'A hyperplane that misses 0',
    prompt: 'Is the line (1, 2, 0) + α(1, −1, 1) of <i>K</i><sub>3</sub> a subspace?',
    options: [`No: it misses ${ZV}, since (−1, −2, 0) is not a multiple of (1, −1, 1)`, 'Yes: every line is a subspace', 'Yes: the multiples of (1, −1, 1) are a subspace', 'No: a hyperplane is never a subspace'],
    correct: 0, explain: `${ZV} would need (1, 2, 0) + α(1, −1, 1) = (0, 0, 0): the first entry gives α = −1, the third α = 0. A hyperplane through ${ZV} would be a subspace.`
  });
  concept({
    id: 'c25-start', sec: '2.6', name: 'Any point can start it',
    prompt: `${bv('x')}<sub>1</sub> is a point of the hyperplane ${bv('x')}<sub>0</sub> + <i>L</i>. Is ${bv('x')}<sub>1</sub> + <i>L</i> the same hyperplane?`,
    options: [`Yes: ${bv('x')}<sub>1</sub> = ${bv('x')}<sub>0</sub> + ${bv('y')}<sub>1</sub> with ${bv('y')}<sub>1</sub> in <i>L</i>, and ${bv('x')}<sub>0</sub> + ${bv('y')} = ${bv('x')}<sub>1</sub> + (${bv('y')} − ${bv('y')}<sub>1</sub>)`, `Only if ${bv('x')}<sub>1</sub> = ${bv('x')}<sub>0</sub>`, 'No: it is parallel, but shifted', `Only if ${bv('x')}<sub>0</sub> lies in <i>L</i>`],
    correct: 0, explain: `${bv('y')} − ${bv('y')}<sub>1</sub> lies in <i>L</i>, so every point ${bv('x')}<sub>0</sub> + ${bv('y')} is ${bv('x')}<sub>1</sub> plus a vector of <i>L</i>, and the other way round.`
  });
  concept({
    id: 'c25-diff', sec: '2.6', name: 'Two solutions',
    prompt: `${bv('x')} and ${bv('x')}′ both solve a system of linear equations. Which system does ${bv('x')} − ${bv('x')}′ solve?`,
    options: ['The same system with every right-hand side 0', 'The same system', 'The same system with every right-hand side doubled', 'None: the difference of two solutions solves nothing in particular'],
    correct: 0, explain: 'Each equation gives the same right-hand side for both, so for the difference it gives that number minus itself: 0.'
  });
  proofOrder({
    id: 'p25-start', sec: '2.6', name: 'Any point can start a hyperplane',
    prompt: `Put the lines in order to prove that if ${bv('x')}<sub>1</sub> lies on ${bv('x')}<sub>0</sub> + <i>L</i>, then ${bv('x')}<sub>1</sub> + <i>L</i> = ${bv('x')}<sub>0</sub> + <i>L</i>.`,
    steps: [
      [`${bv('x')}<sub>1</sub> = ${bv('x')}<sub>0</sub> + ${bv('y')}<sub>1</sub>, with ${bv('y')}<sub>1</sub> in <i>L</i>`, `${bv('x')}<sub>1</sub> lies on ${bv('x')}<sub>0</sub> + <i>L</i>`],
      [`${bv('x')}<sub>0</sub> + ${bv('y')} = ${bv('x')}<sub>1</sub> + (${bv('y')} − ${bv('y')}<sub>1</sub>), for each ${bv('y')} in <i>L</i>`, `put ${bv('x')}<sub>0</sub> = ${bv('x')}<sub>1</sub> − ${bv('y')}<sub>1</sub>`],
      [`${bv('y')} − ${bv('y')}<sub>1</sub> lies in <i>L</i>`, '<i>L</i> is a subspace'],
      [`Every point of ${bv('x')}<sub>0</sub> + <i>L</i> lies on ${bv('x')}<sub>1</sub> + <i>L</i>`, `it is ${bv('x')}<sub>1</sub> plus a vector of <i>L</i>`],
      [`${bv('x')}<sub>1</sub> + ${bv('z')} = ${bv('x')}<sub>0</sub> + (${bv('y')}<sub>1</sub> + ${bv('z')}), so every point of ${bv('x')}<sub>1</sub> + <i>L</i> lies on ${bv('x')}<sub>0</sub> + <i>L</i>`, 'the same, the other way round'],
      [`${bv('x')}<sub>1</sub> + <i>L</i> = ${bv('x')}<sub>0</sub> + <i>L</i>`, 'each holds the other']
    ],
    hint: `Write ${bv('x')}<sub>1</sub> as ${bv('x')}<sub>0</sub> plus a vector of L, and use it to trade one start for the other.`,
    explain: `Moving the start from ${bv('x')}<sub>0</sub> to ${bv('x')}<sub>1</sub> only shifts each vector of <i>L</i> by ${bv('y')}<sub>1</sub>, and <i>L</i> is closed under that.`
  });
  kind({
    id: 'b25-system', sec: '2.6', type: 'boss', name: 'A hyperplane of solutions', levels: 1,
    make(level, seed) {
      const t = tools(seed), n = t.pick([4, 5]), free = [...Array(n - 2)].map((_, i) => X(i + 2));
      let A, b, s;
      do {
        const B = unimod(t, 2, 4), C = [0, 1].map(() => [...Array(n - 2)].map(() => t.int(-3, 3)));
        A = B.map((r, i) => r.concat(C[i])); s = [t.nz(-4, 4), t.nz(-4, 4)]; b = B.map(r => r[0] * s[0] + r[1] * s[1]);
      } while (b.some(v => Math.abs(v) > 20) || A.some(r => r.slice(2).every(v => v === 0)));
      const zeros = free.join(' = ') + ' = 0', tail = ', 0'.repeat(n - 2);
      return keypad({
        data: { A, b, n }, prompt: `The solutions of this system form a hyperplane in <i>K</i><sub>${n}</sub>. Find its dimension, and the solution with ${zeros}.${sys(A, b)}`,
        fields: ['dim', 'x1', 'x2'], answer: [n - 2, s[0], s[1]], answerHTML: `dimension ${n - 2}; (${s.map(neg).join(', ')}${tail})`,
        hint: `The dimension is that of its subspace: the solutions with 0 on the right. Rank 2 in ${n} unknowns leaves ${n - 2} free.`,
        diagnose: ans => ans[0] !== n - 2 ? `The rank is 2 and there are ${n} unknowns: ${n} − 2 = ${n - 2} can be chosen freely.` : `With ${zeros}, (${neg(ans[1])}, ${neg(ans[2])}${tail}) gives left sides ${A.map(r => neg(r[0] * ans[1] + r[1] * ans[2])).join(' and ')}, not ${b.map(neg).join(' and ')}.`,
        walk: () => [
          { html: `The minor in ${X(0)}, ${X(1)} is ${neg(det(A.map(r => r.slice(0, 2))))}, not 0: the rank is 2. Choose ${free.join(', ')} freely and ${X(0)}, ${X(1)} follow, so the subspace has dimension ${n} − 2 = ${n - 2}.` },
          { html: `With ${zeros}:${sys(A.map(r => r.slice(0, 2)), b)}So ${X(0)} = ${neg(s[0])}, ${X(1)} = ${neg(s[1])}: the hyperplane is (${s.map(neg).join(', ')}${tail}) + <i>L</i>, with dim <i>L</i> = ${n - 2}.` }
        ]
      });
    }
  });

  // Filling out §2.6: the line through two points, and the smallest hyperplane holding what is given.
  const X0 = `${bv('x')}<sub>0</sub>`, LINE2 = `α${bv('x')} + (1 − α)${bv('y')}`;
  kind({
    id: 'line-point', sec: '2.6', type: 'gen', name: 'Along a line', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level < 2) for (;;) {
        const x = nzRow(t, 3, -4, 5), y = nzRow(t, 3, -4, 5), al = t.pick([-3, -2, -1, 2, 3, 4]), z = lcV([al, 1 - al], [x, y]), e = subV(x, y);
        if (e.filter(v => v).length < 2 || z.some(v => Math.abs(v) > 25)) continue;
        const given = `<div class="sys"><div>${bv('x')} = ${vecH(x)}</div><div>${bv('y')} = ${vecH(y)}</div></div>`, i = e.findIndex(v => v !== 0);
        if (level === 0) return keypad({
          data: { x, y, al }, prompt: `Find the point ${LINE2} of the line through ${bv('x')} and ${bv('y')}, for α = ${neg(al)}.${given}`,
          fields: ['z1', 'z2', 'z3'], answer: z, answerHTML: vecH(z),
          hint: `1 − α = ${neg(1 - al)}. Then combine the two points entry by entry.`,
          diagnose: ans => vecWrong(ans, z, j => entryH([al, 1 - al], [x, y], j)),
          walk: () => [
            { html: `With α = ${neg(al)}, 1 − α = ${neg(1 - al)}: the point is ${lcH([al, 1 - al], [bv('x'), bv('y')])}.` },
            { html: `Entry by entry:<div class="sys">${z.map((_, j) => `<div>${entryH([al, 1 - al], [x, y], j)}</div>`).join('')}</div>So the point is ${vecH(z)}.` }
          ]
        });
        return keypad({
          data: { x, y, z }, prompt: `${bv('z')} lies on the line through ${bv('x')} and ${bv('y')}. Find the α with ${bv('z')} = ${LINE2}.<div class="sys"><div>${bv('x')} = ${vecH(x)}</div><div>${bv('y')} = ${vecH(y)}</div><div>${bv('z')} = ${vecH(z)}</div></div>`,
          fields: ['al'], answer: [al], answerHTML: `α = ${neg(al)}`,
          hint: `${LINE2} = ${bv('y')} + α(${bv('x')} − ${bv('y')}). Compare ${bv('z')} − ${bv('y')} with ${bv('x')} − ${bv('y')}.`,
          diagnose: ans => ans[0] === 1 - al ? `That is 1 − α, the number that goes with ${bv('y')}.` : `With α = ${neg(ans[0])} the point is ${vecH(lcV([ans[0], 1 - ans[0]], [x, y]))}.`,
          walk: () => [
            { html: `${bv('z')} = ${bv('y')} + α(${bv('x')} − ${bv('y')}), so ${bv('z')} − ${bv('y')} = ${vecH(subV(z, y))} is α times ${bv('x')} − ${bv('y')} = ${vecH(e)}.` },
            { html: `Entry ${i + 1}: ${neg(z[i] - y[i])} = α·${par(e[i])}, so α = ${neg(al)}. The other entries agree.` }
          ]
        });
      }
      for (;;) { // where the line meets the plane x₀ + L(u, v)
        const u = nzRow(t, 3, -2, 2), v = nzRow(t, 3, -2, 2);
        if (S.rank([u, v]) < 2) continue;
        const n = prim(cross(u, v)), e = nzRow(t, 3, -3, 3), al = t.pick([-2, -1, 2, 3]), z = [t.int(-5, 5), t.int(-5, 5), t.int(-5, 5)], ne = dot(n, e);
        const y = subV(z, e.map(c => al * c)), x = addV(y, e), x0 = addV(z, lcV([t.nz(-2, 2), t.nz(-2, 2)], [u, v]));
        if (ne === 0 || isZero(z) || [x, y, x0].flat().some(c => Math.abs(c) > 10) || n.some(c => Math.abs(c) > 5)) continue;
        const r = dot(n, x0), ny = dot(n, y);
        return keypad({
          data: { x, y, x0, u, v }, prompt: `Where does the line through ${bv('x')} and ${bv('y')} meet the plane ${X0} + ${Lof([bv('u'), bv('v')])}?<div class="sys"><div>${bv('x')} = ${vecH(x)}, ${bv('y')} = ${vecH(y)}</div><div>${X0} = ${vecH(x0)}</div><div>${bv('u')} = ${vecH(u)}, ${bv('v')} = ${vecH(v)}</div></div>`,
          fields: ['z1', 'z2', 'z3'], answer: z, answerHTML: vecH(z),
          hint: `Find the equation of ${Lof([bv('u'), bv('v')])}. On the plane its left side always has the value it has at ${X0}.`,
          diagnose: ans => !inSpan([e], subV(ans, y)) ? `${vecH(ans)} is not on the line: its difference from ${bv('y')} is not a multiple of ${vecH(e)}.` : `${vecH(ans)} is on the line, but not on the plane: the left side of ${eq(n, r)} is ${neg(dot(n, ans))} there.`,
          walk: () => [
            { html: `${Lof([bv('u'), bv('v')])} is the plane ${eq(n, 0)}. At ${X0} its left side is ${neg(r)}, and adding a vector of the span doesn’t change it, so the shifted plane is ${eq(n, r)}.` },
            { html: `The line is ${bv('y')} + α(${bv('x')} − ${bv('y')}) = ${vecH(y)} + α${vecH(e)}. The left side is ${neg(ny)} at ${bv('y')} and ${neg(ne)} for ${bv('x')} − ${bv('y')}, so ${neg(ny)} + α·${par(ne)} = ${neg(r)} and α = ${neg(al)}.` },
            { html: `The point is ${vecH(y)} + ${par(al)}·${vecH(e)} = ${vecH(z)}.` }
          ]
        });
      }
    }
  });
  kind({
    id: 'hyper-through', sec: '2.6', type: 'gen', name: 'The smallest hyperplane', levels: 3,
    make(level, seed) {
      const t = tools(seed), big = v => v.some(c => Math.abs(c) > 9);
      if (level === 0) for (;;) {
        const m = t.pick([3, 4]), r = t.int(1, m - 1), { rows } = rankRows(t, 4, m - 1, r, -2, 3), ds = rows.map(x => x.v), P = nzRow(t, 4, -3, 3), Ps = [P, ...ds.map(d => addV(P, d))];
        if (Ps.some(big) || new Set(Ps.map(String)).size < m) continue;
        return keypad({
          data: { Ps }, prompt: `What is the dimension of the smallest hyperplane through these ${m} points of ${KN(4)}?<div class="sys">${Ps.map((v, i) => `<div>${pt(i)} = ${vecH(v)}</div>`).join('')}</div>`,
          fields: ['dim'], answer: [r],
          hint: `Start at ${pt(0)}. The differences from ${pt(0)} span the subspace: find their rank.`,
          diagnose: ans => ans[0] === m ? 'The points themselves don’t span it: take differences.' : `The differences from ${pt(0)} have rank ${r}.`,
          walk: () => [
            { html: `The differences from ${pt(0)}:<div class="sys">${ds.map((d, i) => `<div>${pt(i + 1)} − ${pt(0)} = ${vecH(d)}</div>`).join('')}</div>` },
            { html: `Their rank is ${r}, so the smallest hyperplane is ${pt(0)} + ${LL} with dim ${LL} = ${r}${r === 1 ? ': the points lie on one line' : r === 2 ? ': a plane' : ''}.` }
          ]
        });
      }
      const two3 = (x0, u, y0, v) => `<div class="sys"><div><i>M</i><sub>1</sub> = ${vecH(x0)} + α${vecH(u)}</div><div><i>M</i><sub>2</sub> = ${vecH(y0)} + β${vecH(v)}</div></div>`;
      if (level === 1) { // two lines of K_4: the same, in one plane, or neither
        const want = t.pick([1, 2, 2, 3, 3]), par_ = want === 2 && t.r() < 0.5;
        for (;;) {
          const u = nzRow(t, 4, -2, 2), f = nzRow(t, 4, -2, 2), g = nzRow(t, 4, -2, 2), x0 = nzRow(t, 4, -3, 3);
          const v = want === 1 || par_ ? u.map(c => c * t.pick([-1, 2, -2])) : f;
          const v2 = want === 1 || par_ ? u.map(c => -2 * c) : v, sh = want === 1 ? u.map(c => 2 * c) : par_ ? f : want === 2 ? lcV([t.nz(-2, 2), t.nz(-2, 2)], [u, f]) : g, y0 = addV(x0, sh);
          if (big(y0) || big(v2) || S.rank([u, v2, sh]) !== want || S.rank([u, v2]) !== (want === 1 || par_ ? 1 : 2)) continue;
          const same = S.rank([u, v2]) === 1;
          return keypad({
            data: { x0, u, y0, v: v2 }, prompt: `What is the dimension of the smallest hyperplane of ${KN(4)} holding both lines?${two3(x0, u, y0, v2)}`,
            fields: ['dim'], answer: [want],
            hint: 'It needs both directions, and the difference of the starting points. Find the rank of the three.',
            diagnose: ans => ans[0] < want ? 'It must hold both directions and also a step from one line to the other.' : `The two directions and the difference of the starting points have rank ${want}.`,
            walk: () => [
              { html: `The subspace must hold both directions and the difference of the starting points, ${vecH(sh)}:<div class="pair">${mini([u, v2, sh])}</div>` },
              { html: `The rank of the three is ${want}. ${want === 1 ? 'The two lines are the same line.' : same ? 'The lines are parallel, so they lie in one plane.' : want === 2 ? 'The lines meet, so they lie in one plane.' : 'The lines neither meet nor are parallel: no plane holds both.'}` }
            ]
          });
        }
      }
      for (;;) { // the k that puts two lines of K_3 in one plane
        const u = nzRow(t, 3, -3, 3), v = nzRow(t, 3, -3, 3);
        if (S.rank([u, v]) < 2) continue;
        const n = cross(u, v), w = prim(n), x0 = nzRow(t, 3, -4, 4), y0 = addV(x0, lcV([t.nz(-2, 2), t.nz(-2, 2)], [u, v])), j = t.int(0, 2), k = y0[j];
        if (w[j] === 0 || k === 0 || big(y0)) continue;
        const shown = y0.map((c, i) => (i === j ? KK : c)), d = subV(y0, x0), rest = w.reduce((s, c, i) => s + (i === j ? 0 : c * d[i]), 0), kd = x0[j] === 0 ? KK : minusH(KK, x0[j]);
        return keypad({
          data: { x0, u, y0, v, j }, prompt: `For which ${KK} does one plane of ${KN(3)} hold both lines?${two3(x0, u, shown, v)}`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the difference of the starting points is no combination of the two directions: the lines neither meet nor are parallel.` },
          hint: 'The difference of the starting points must be a combination of the two directions.',
          walk: () => [
            { html: `The directions span the plane ${eq(w, 0)} through ${ZV}. One plane holds both lines exactly when the difference of the starting points fits that equation.` },
            { html: `The difference is (${d.map((c, i) => (i === j ? kd : neg(c))).join(', ')}).` },
            { html: `Put it in: ${neg(rest)} + ${par(w[j])}·(${kd}) = 0, so ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });
  concept({ // Problem 12
    id: 'c26-line', sec: '2.6', name: 'Whole lines',
    prompt: `A set of vectors isn’t empty. Whenever it holds two points ${bv('x')} and ${bv('y')}, it holds ${LINE2} for every number α. What can it be?`,
    options: ['Any hyperplane, and nothing else', `Only a subspace`, 'Only a straight line', 'Any set at all'],
    correct: 0, explain: `${LINE2} runs through the whole line through ${bv('x')} and ${bv('y')}. The sets that hold the whole line through any two of their points are exactly the hyperplanes. They need not hold ${ZV}, so a subspace is only one case.`
  });
  const X0P = `${bv('x')}<sub>0</sub>′`, LP = '<i>L</i>′';
  proofOrder({
    id: 'p26-one', sec: '2.6', name: 'Only one subspace',
    prompt: `Put the lines in order to prove that a hyperplane is the shift of only one subspace: if ${X0} + ${LL} = ${X0P} + ${LP}, then ${LL} = ${LP}.`,
    steps: [
      [`${X0} + ${LL} = ${X0P} + ${LP}`, 'suppose one hyperplane comes from two subspaces'],
      [`${X0} = ${X0P} + ${bv('y')}′, with ${bv('y')}′ in ${LP}`, `${X0} = ${X0} + ${ZV} lies on the hyperplane`],
      [`For each ${bv('y')} in ${LL}: ${X0} + ${bv('y')} = ${X0P} + ${bv('z')}′, with ${bv('z')}′ in ${LP}`, `${X0} + ${bv('y')} lies on the hyperplane`],
      [`${bv('y')} = ${bv('z')}′ − ${bv('y')}′, so ${bv('y')} lies in ${LP}`, `take ${X0} from ${X0} + ${bv('y')}; ${LP} is a subspace`],
      [`${LL} = ${LP}`, `each vector of ${LL} lies in ${LP}, and in the same way each of ${LP} in ${LL}`]
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4]],
    hint: `Write ${X0} and ${X0} + ${bv('y')} with ${X0P} and ${LP}. Then take one from the other.`,
    explain: `A vector of ${LL} is the difference of two points of the hyperplane, and those differences always lie in ${LP} too.`
  });
  proofLine({
    id: 'p26-solutions', sec: '2.6', name: 'One solution plus the rest',
    prompt: `${X0} solves a system. This proof that its solutions are ${X0} plus the solutions of the system with every right side 0 has one wrong line. Tap it.`,
    lines: [
      [`If ${bv('y')} makes every left side 0, then at ${X0} + ${bv('y')} each left side is <i>b</i> + 0 = <i>b</i>`, `left sides add, and ${X0} gives each its right side <i>b</i>`],
      [`So ${X0} + ${bv('y')} is a solution`, 'every equation holds'],
      [`If ${bv('x')} is any solution, then at ${bv('x')} − ${X0} each left side is <i>b</i> − <i>b</i> = 0`, `${bv('x')} and ${X0} both give <i>b</i>`],
      [`So ${bv('x')} − ${X0} solves the system itself`, 'it is a difference of two solutions'],
      [`The solutions are exactly ${X0} plus the solutions with every right side 0`, `${bv('x')} = ${X0} + (${bv('x')} − ${X0}), and every such sum is a solution`]
    ],
    wrong: 3, hint: 'Check what each line gets on the left sides, and which system that solves.',
    explain: `At ${bv('x')} − ${X0} every left side is 0, so it solves the system with every right side 0, not the system itself.`
  });
  kind({
    id: 'b26-smallest', sec: '2.6', type: 'boss', name: 'Room for them all', levels: 1, // Problems 13 and 14
    make(level, seed) {
      const t = tools(seed), p = t.int(1, 6), q = t.int(1, 6), r = t.int(1, 6), H = j => `<i>H</i><sub>${j}</sub>`;
      return keypad({
        data: { p, q, r }, prompt: `In a space of very large dimension, the hyperplanes ${H(1)}, ${H(2)}, ${H(3)} have dimensions ${p}, ${q} and ${r}. However they lie, some hyperplane of dimension <i>d</i><sub>1</sub> holds both ${H(1)} and ${H(2)}, and one of dimension <i>d</i><sub>2</sub> holds all three. Find the smallest numbers <i>d</i><sub>1</sub> and <i>d</i><sub>2</sub> that are sure to be enough.`,
        fields: ['d1', 'd2'], answer: [p + q + 1, p + q + r + 2], answerHTML: `<i>d</i><sub>1</sub> = ${p + q + 1}, <i>d</i><sub>2</sub> = ${p + q + r + 2}`,
        hint: `The smallest hyperplane holding two others needs both subspaces, and one more vector: the step from the first to the second.`,
        diagnose: ans => ans[0] === p + q ? 'That holds both subspaces, but not yet the step from one hyperplane to the other.' : ans[0] !== p + q + 1 ? `Count the vectors needed for ${H(1)} and ${H(2)}: ${p} and ${q} for the subspaces, and one step between them.` : `The third hyperplane brings its ${r === 1 ? 'one direction' : `${r} directions`} and one more step.`,
        walk: () => [
          { html: `${H(1)} = ${xv(0)} + ${L1} and ${H(2)} = ${xv(1)} + ${L2}. The smallest hyperplane holding both is ${xv(0)} + ${L1} + ${L2} + ${Lof([`${xv(1)} − ${xv(0)}`])}.` },
          { html: `Its subspace is spanned by ${p} + ${q} + 1 vectors. In a large enough space they can all be independent, so <i>d</i><sub>1</sub> = ${p + q + 1}.` },
          { html: `The third adds ${r} more and the step ${xv(2)} − ${xv(0)}: <i>d</i><sub>2</sub> = ${p + q + 1} + ${r} + 1 = ${p + q + r + 2}.` }
        ]
      });
    }
  });
  kind({
    id: 'b26-meet', sec: '2.6', type: 'boss', name: 'Two planes, one point', levels: 1,
    make(level, seed) {
      const t = tools(seed), s = () => t.int(-3, 3);
      for (;;) { // plane i is (0, 0, s, t) + α(1, 0, a, b) + β(0, 1, c, d), so α and β are the first two entries
        const M1 = [[s(), s()], [s(), s()]], M2 = [[s(), s()], [s(), s()]], D = M1.map((r, i) => subV(r, M2[i])), ab = [t.nz(-4, 4), t.nz(-4, 4)], s1 = [s(), s()];
        const dt = det(D), val = (b, M) => [0, 1].map(i => b[i] + ab[0] * M[0][i] + ab[1] * M[1][i]), e = val(s1, M1), s2 = subV(e, [0, 1].map(i => ab[0] * M2[0][i] + ab[1] * M2[1][i]));
        if (dt === 0 || Math.abs(dt) > 12 || [e, s2].flat().some(v => Math.abs(v) > 12) || isZero(s1) || isZero(s2) || D.flat().some(v => v === 0)) continue;
        const z = [...ab, ...e], pl = (b, M, g) => `(0, 0, ${b.map(neg).join(', ')}) + ${g[0]}(1, 0, ${M[0].map(neg).join(', ')}) + ${g[1]}(0, 1, ${M[1].map(neg).join(', ')})`;
        const side = (b, M, i) => [[b[i], ''], [M[0][i], 'α'], [M[1][i], 'β']].filter(([c]) => c).map(([c, g], j) => (j ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + (g && Math.abs(c) === 1 ? '' : Math.abs(c)) + g).join('') || '0';
        const on = (ans, b, M) => [0, 1].every(i => ans[i + 2] === b[i] + ans[0] * M[0][i] + ans[1] * M[1][i]);
        return keypad({
          data: { M1, M2, s1, s2 }, prompt: `In ${KN(4)} two planes can meet in a single point. Find the point these two share.<div class="sys"><div>${pl(s1, M1, ['α', 'β'])}</div><div>${pl(s2, M2, ['γ', 'δ'])}</div></div>`,
          fields: ['x1', 'x2', 'x3', 'x4'], answer: z, answerHTML: vecH(z),
          hint: 'The first two entries say α = γ and β = δ. Then the last two entries give two equations in α and β.',
          diagnose: ans => `${vecH(ans)} is not on the ${on(ans, s1, M1) ? 'second' : 'first'} plane.`,
          walk: () => [
            { html: `Entries 1 and 2 are (α, β) on the first plane and (γ, δ) on the second, so γ = α and δ = β.` },
            { html: `Entries 3 and 4 must agree:<div class="sys">${[0, 1].map(i => `<div>${side(s1, M1, i)} = ${side(s2, M2, i)}</div>`).join('')}</div>That is:<div class="sys">${[0, 1].map(i => `<div>${lcH([D[0][i], D[1][i]], ['α', 'β'])} = ${neg(s2[i] - s1[i])}</div>`).join('')}</div>` },
            { html: `So α = ${neg(ab[0])} and β = ${neg(ab[1])}, the only solution, since the determinant is ${neg(dt)}, not 0. The point is ${vecH(z)}.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §2.7 Morphisms of linear spaces. A map is ω, written out as rows: entry i of ω(x) is row i times x.
  // =====================================================================
  const OM = 'ω';
  // A linear expression a₁x₁ + a₂x₂ + …, whose coefficients may be the letter k.
  function linH(row) {
    let s = '';
    row.forEach((c, j) => {
      if (c === 0) return;
      if (typeof c === 'string') { s += (s ? ' + ' : '') + c + X(j); return; }
      const k = Math.abs(c) === 1 ? '' : Math.abs(c);
      s += s ? (c < 0 ? ' − ' : ' + ') + k + X(j) : (c < 0 ? '−' : '') + k + X(j);
    });
    return s || '0';
  }
  const mapH = (M, n) => `${OM}(${[...Array(n)].map((_, j) => X(j)).join(', ')}) = (${M.map(linH).join(', ')})`;
  const mulMV = (M, x) => M.map(r => dot(r, x));
  const columns = M => M[0].map((_, j) => M.map(r => r[j]));

  kind({
    id: 'map-image', sec: '2.7', type: 'gen', name: 'Where does it go?', levels: 3,
    make(level, seed) {
      const t = tools(seed), m = t.pick([2, 3]), n = 3;
      let M, x, y, B, c;
      for (;;) {
        M = [...Array(m)].map(() => nzRow(t, n, -3, 3));
        if (level === 2) { B = unimod(t, n, 4); c = [...Array(n)].map(() => t.nz(-3, 3)); x = lcV(c, B); }
        else x = nzRow(t, n, -4, 4);
        y = level === 2 ? lcV(c, B.map(f => mulMV(M, f))) : mulMV(M, x);
        if (y.every(v => Math.abs(v) <= 25) && y.filter(v => v).length >= 2 && (level < 2 || B.map(f => mulMV(M, f)).flat().every(v => Math.abs(v) <= 12))) break;
      }
      const cols = columns(M), names = [0, 1, 2].map(ev), imgs = level === 2 ? B.map(f => mulMV(M, f)) : cols;
      const yH = vecH(y);
      if (level === 0) return keypad({
        data: { M, x }, prompt: `${mapH(M, n)} takes <i>K</i><sub>3</sub> to <i>K</i><sub>${m}</sub>. Find ${OM}${vecH(x)}.`,
        fields: y.map((_, i) => 'y' + (i + 1)), answer: y, answerHTML: `${OM}${vecH(x)} = ${yH}`,
        hint: `Put ${X(0)} = ${neg(x[0])}, ${X(1)} = ${neg(x[1])}, ${X(2)} = ${neg(x[2])} into each entry of the formula.`,
        diagnose: ans => vecWrong(ans, y, i => `${M[i].map((a, j) => `${par(a)}·${par(x[j])}`).join(' + ')} = ${neg(y[i])}`),
        walk: () => [
          { html: `Put ${X(0)} = ${neg(x[0])}, ${X(1)} = ${neg(x[1])}, ${X(2)} = ${neg(x[2])} into the formula. Each entry of the result uses one line of it.` },
          { html: `Entry by entry:<div class="sys">${y.map((v, i) => `<div>${M[i].map((a, j) => `${par(a)}·${par(x[j])}`).join(' + ')} = ${neg(v)}</div>`).join('')}</div>` },
          { html: `So ${OM}${vecH(x)} = ${yH}.` }
        ]
      });
      const list = level === 1 ? `<div class="sys">${cols.map((v, j) => `<div>${OM}${names[j]} = ${vecH(v)}</div>`).join('')}</div>`
        : `<div class="sys">${B.map((f, j) => `<div>${fv(j)} = ${vecH(f)}, &nbsp; ${OM}${fv(j)} = ${vecH(imgs[j])}</div>`).join('')}</div>`;
      return keypad({
        data: { M, x, B, c }, prompt: level === 1 ? `A morphism ${OM} from <i>K</i><sub>3</sub> to <i>K</i><sub>${m}</sub> sends the standard basis as below. Find ${OM}${vecH(x)}.${list}`
          : `A morphism ${OM} from <i>K</i><sub>3</sub> to <i>K</i><sub>${m}</sub> sends the basis ${fv(0)}, ${fv(1)}, ${fv(2)} as below. Find ${OM}${vecH(x)}.${list}`,
        fields: y.map((_, i) => 'y' + (i + 1)), answer: y, answerHTML: `${OM}${vecH(x)} = ${yH}`,
        hint: level === 1 ? `${vecH(x)} = ${lcH(x, names)}, and ${OM} keeps sums and multiples.` : `First find the components of ${vecH(x)} in the basis ${fv(0)}, ${fv(1)}, ${fv(2)}. Then ${OM} keeps sums and multiples.`,
        diagnose: ans => vecWrong(ans, y, i => entryH(level === 1 ? x : c, imgs, i)),
        walk: () => level === 1 ? [
          { html: `${vecH(x)} = ${lcH(x, names)}, so ${OM}${vecH(x)} = ${lcH(x, names.map(e => OM + e))}. Entry by entry:<div class="sys">${y.map((_, i) => `<div>${entryH(x, imgs, i)}</div>`).join('')}</div>` },
          { html: `So ${OM}${vecH(x)} = ${yH}.` }
        ] : [
          { html: `The components of ${vecH(x)}, entry by entry:${entryEqs(B, B.map((_, j) => xi(j)), x)}So ${vecH(x)} = ${lcH(c, [0, 1, 2].map(fv))}.` },
          { html: `${OM}${vecH(x)} = ${lcH(c, [0, 1, 2].map(j => OM + fv(j)))}:<div class="sys">${y.map((_, i) => `<div>${entryH(c, imgs, i)}</div>`).join('')}</div>So ${OM}${vecH(x)} = ${yH}.` }
        ]
      });
    }
  });

  // Maps with the usual + and multiplying by numbers: which are morphisms? Each says why.
  const MAP_SETS = [
    [ // level 0: maps of rows
      t => { const a = t.nz(-3, 3); return { s: `(${X(1)}, ${a === 1 ? '' : a === -1 ? '−' : neg(a)}${X(0)})`, f: 1, why: 'each entry is a fixed combination of the entries, so sums and multiples go through' }; },
      t => { const c = t.nz(-4, 4); return { s: `(${X(0)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}, ${X(1)})`, f: 0, why: `${OM}(0, 0) = (${neg(c)}, 0), but a morphism sends ${ZV} to ${ZV}` }; },
      () => ({ s: `(${X(0)}${X(1)}, ${X(0)})`, f: 0, why: `${OM}(1, 1) = (1, 1), but ${OM}(2, 2) = (4, 2), not 2·(1, 1)` }),
      t => { const a = t.nz(-3, 3), b = t.nz(-3, 3); return { s: `(${linH([a, b])}, ${linH([1, -1])})`, f: 1, why: 'each entry is a fixed combination of the entries, so sums and multiples go through' }; },
      () => ({ s: `(${X(0)}², ${X(1)})`, f: 0, why: `${OM}(1, 0) = (1, 0), but ${OM}(2, 0) = (4, 0), not 2·(1, 0)` }),
      () => ({ s: `(|${X(0)}|, ${X(1)})`, f: 0, why: `${OM}(−1, 0) = (1, 0), not −${OM}(1, 0) = (−1, 0)` }),
      () => ({ s: '(0, 0)', f: 1, why: `the zero map: both sides of each rule are ${ZV}` })
    ],
    [ // level 1: maps of polynomials of degree at most 2
      () => ({ s: '<i>p</i> ↦ <i>p</i>′, its derivative', f: 1, why: '(<i>p</i> + <i>q</i>)′ = <i>p</i>′ + <i>q</i>′ and (α<i>p</i>)′ = α<i>p</i>′' }),
      t => { const a = t.nz(-3, 3); return { s: `<i>p</i> ↦ <i>p</i>(${neg(a)}), a number`, f: 1, why: `(<i>p</i> + <i>q</i>)(${neg(a)}) = <i>p</i>(${neg(a)}) + <i>q</i>(${neg(a)}), and the same for multiples` }; },
      () => ({ s: '<i>p</i> ↦ <i>p</i> + 1', f: 0, why: 'the zero polynomial goes to 1, not to 0' }),
      () => ({ s: '<i>p</i> ↦ <i>xp</i>, into degree at most 3', f: 1, why: '<i>x</i>(<i>p</i> + <i>q</i>) = <i>xp</i> + <i>xq</i> and <i>x</i>(α<i>p</i>) = α<i>xp</i>' }),
      () => ({ s: '<i>p</i> ↦ <i>p</i>², into degree at most 4', f: 0, why: '1 goes to 1, but 2 goes to 4, not 2' }),
      () => ({ s: '<i>p</i> ↦ (<i>p</i>(0), <i>p</i>(1)), in <i>K</i><sub>2</sub>', f: 1, why: 'each entry is a value of <i>p</i>, and values add and scale' }),
      () => ({ s: '<i>p</i> ↦ <i>p</i>(0)·<i>p</i>(1), a number', f: 0, why: 'the polynomial 1 goes to 1, but 2 goes to 4, not 2' })
    ]
  ];
  kind({
    id: 'morphism-or-not', sec: '2.7', type: 'gen', name: 'Morphism or not?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: a morphism sends 0 to 0
        let r1, r2;
        do { r1 = t.nz(-6, 6); r2 = t.nz(-6, 6); } while (r1 === r2 || Math.abs(r1 * r2) > 30);
        const right = [r1 * r2, -(r1 + r2), 1], at = k => k * k - (r1 + r2) * k + r1 * r2;
        return keypad({
          data: { roots: [r1, r2], right }, prompt: `For which two values of ${KK} is this map from <i>K</i><sub>2</sub> to <i>K</i><sub>2</sub> a morphism?<div class="big">${OM}(${X(0)}, ${X(1)}) = (${X(0)} + ${X(1)} + (${kPoly(right)}), 2${X(1)})</div>`,
          fields: ['k1', 'k2'], answer: [Math.min(r1, r2), Math.max(r1, r2)],
          test: twoRoots([r1, r2], v => `With ${KK} = ${neg(v)}, ${OM}(0, 0) = (${neg(at(v))}, 0), not ${ZV}.`),
          hint: `A morphism sends ${ZV} to ${ZV}: ${OM}${ZV} = ${OM}(0·${ZV}) = 0·${OM}${ZV} = ${ZV}. Put (0, 0) in.`,
          walk: () => [
            { html: `${OM}(0, 0) = (${kPoly(right)}, 0) must be ${ZV}, so ${kPoly(right)} = 0.` },
            { html: `${kPoly(right)} = ${kFactor(r1)}${kFactor(r2)}, which is 0 for ${KK} = ${neg(Math.min(r1, r2))} and ${KK} = ${neg(Math.max(r1, r2))}.` },
            { html: `For those, ${OM}(${X(0)}, ${X(1)}) = (${X(0)} + ${X(1)}, 2${X(1)}): each entry a fixed combination, so a morphism.` }
          ]
        });
      }
      const make = list => list.map(f => f(t));
      let sets;
      do {
        const top = make(t.shuffle(MAP_SETS[level]).slice(0, level ? 3 : 4));
        sets = t.shuffle(level ? top.concat(make(t.shuffle(MAP_SETS[0]).slice(0, 1)).map(x => Object.assign(x, { s: `${OM}(${X(0)}, ${X(1)}) = ${x.s}` }))) : top.map(x => Object.assign(x, { s: `${OM}(${X(0)}, ${X(1)}) = ${x.s}` })));
      } while (!sets.some(x => x.f) || sets.every(x => x.f));
      return choice({
        prompt: `Which maps are morphisms${level ? '' : ' from <i>K</i><sub>2</sub>'}? Pick every one.${level ? ' Polynomials have degree at most 2.' : ''}`, multi: true, fixed: true,
        options: sets.map(x => x.s), correct: sets.map((x, i) => (x.f ? i : -1)).filter(i => i >= 0), data: { sets },
        diagnose: p => { const bad = sets.find((x, i) => !x.f && p.includes(i)), miss = sets.find((x, i) => x.f && !p.includes(i)); return bad ? `${bad.s}: not a morphism, since ${bad.why}.` : miss ? `${miss.s}: a morphism, since ${miss.why}.` : ''; },
        hint: `Check ${ZV} first: a morphism sends it to ${ZV}. Then try doubling a vector, or adding two.`,
        walk: () => sets.map(x => ({ html: `<b>${x.s}</b>: ${x.f ? 'a morphism' : 'not a morphism'}, since ${x.why}.` }))
      }, seed);
    }
  });

  kind({
    id: 'kernel-dim', sec: '2.7', type: 'gen', name: 'Kernel and image', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: the k that gives the kernel a vector other than 0
        for (;;) {
          const { rows } = rankRows(t, 3, 3, 2, -3, 3), M = rows.map(r => r.v.slice());
          const i = rows.findIndex(r => r.how), j = t.int(0, 2), k = M[i][j];
          const Dk = v => det(M.map((r, a) => r.map((x, b) => (a === i && b === j ? v : x))));
          if (k === 0 || Math.abs(k) > 12 || Dk(k + 1) === Dk(k)) continue;
          const A = Dk(1) - Dk(0), D0 = Dk(0), shown = M.map((r, a) => r.map((x, b) => (a === i && b === j ? KK : x)));
          return keypad({
            data: { M, i, j }, prompt: `For which ${KK} does ${OM} send some vector other than ${ZV} to ${ZV}?<div class="big">${mapH(shown, 3)}</div>`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the determinant of the rows is ${neg(Dk(ans[0]))}, not 0: the rank is 3, so the kernel has dimension 3 − 3 = 0.` },
            hint: 'The kernel is more than {0} exactly when the image has dimension less than 3: when the rows have determinant 0.',
            walk: () => [
              { html: `dim (kernel) = 3 − dim (image), and dim (image) is the rank of the rows. The kernel is more than ${ZS} exactly when that rank is below 3, so when the determinant is 0.`, board: { n: 3, cells: shown.map(r => r.map(cell)), bars: 'det' } },
              { html: `With ${KK} = 0 the determinant is ${neg(D0)}, and the cofactor of ${KK} is ${neg(A)}, so <i>D</i> = ${kPoly([D0, A])}. <i>D</i> = 0 gives ${KK} = ${neg(k)}.` }
            ]
          });
        }
      }
      const r = t.pick([1, 2, 3]), { rows } = rankRows(t, 4, 3, r, -3, 3), M = rows.map(x => x.v), ker = 4 - r;
      const walk = () => [
        { html: `The image is spanned by ${OM}${ev(0)}, …, ${OM}${bv('e')}<sub>4</sub>, the columns of the rows below. Its dimension is their rank, which is the rank of the rows: ${r}.<div class="pair">${mini(M)}</div>` },
        { html: `The kernel is the solutions of ${OM}${bv('x')} = ${ZV}: 4 unknowns, rank ${r}, so dim (kernel) = 4 − ${r} = ${ker}. Check: ${ker} + ${r} = 4.` }
      ];
      if (level === 0) return keypad({
        data: { M }, prompt: `${mapH(M, 4)} takes <i>K</i><sub>4</sub> to <i>K</i><sub>3</sub>. What is the dimension of its image?`,
        fields: ['d'], answer: [r],
        diagnose: ans => `The rows have rank ${r}${ans[0] > r ? ': some are combinations of the others' : ''}.`,
        hint: 'The image is spanned by the images of the basis vectors. Its dimension is the rank of the rows of the formula.', walk
      });
      return keypad({
        data: { M }, prompt: `${mapH(M, 4)} takes <i>K</i><sub>4</sub> to <i>K</i><sub>3</sub>. Find the dimensions of its kernel and its image.`,
        fields: ['ker', 'im'], answer: [ker, r], answerHTML: `dim (kernel) = ${ker}, dim (image) = ${r}`,
        diagnose: ans => ans[1] !== r ? `The rows have rank ${r}, so the image has dimension ${r}.` : `dim (kernel) + dim (image) = 4, the dimension of <i>K</i><sub>4</sub>.`,
        hint: 'The image’s dimension is the rank of the rows. The two dimensions add up to 4.', walk
      });
    }
  });

  concept({
    id: 'c27-zero', sec: '2.7', name: 'Where 0 goes',
    prompt: `Why does every morphism send ${ZV} to ${ZV}?`,
    options: [`${OM}${ZV} = ${OM}(0·${ZV}) = 0·${OM}${ZV} = ${ZV}`, `Because ${ZV} has no entries to change`, `Because ${OM}(${bv('x')} + ${bv('y')}) = ${OM}${bv('x')} + ${OM}${bv('y')} only for ${bv('x')} ≠ ${ZV}`, 'It need not: a morphism may move ' + ZV],
    correct: 0, explain: `${ZV} is the number 0 times any vector, for example ${ZV} = 0·${ZV}. A morphism lets numbers come out in front: ${OM}(0·${ZV}) = 0·${OM}${ZV}, and 0 times any vector is ${ZV}. So a rule that moves ${ZV}, such as (${X(0)} + 1, ${X(1)}), is no morphism.`
  });
  concept({
    id: 'c27-one-one', sec: '2.7', name: 'A kernel of just 0',
    prompt: `The kernel of ${OM} is ${ZS}. Can two different vectors have the same image?`,
    options: [`No: ${OM}${bv('x')} = ${OM}${bv('y')} gives ${OM}(${bv('x')} − ${bv('y')}) = ${ZV}, so ${bv('x')} − ${bv('y')} = ${ZV}`, 'Yes, if the target is smaller', `Only if one of them is ${ZV}`, 'Yes: the kernel only says where 0 goes'],
    correct: 0, explain: `Two vectors with one image differ by a vector of the kernel. With the kernel ${ZS}, they are equal.`
  });
  concept({
    id: 'c27-iso', sec: '2.7', name: 'Isomorphic spaces',
    prompt: '<i>K</i><sub>3</sub> and the polynomials of degree at most 2: are they isomorphic?',
    options: ['Yes: both have dimension 3, and <i>a</i> + <i>bx</i> + <i>cx</i>² ↦ (<i>a</i>, <i>b</i>, <i>c</i>) matches them one to one', 'No: polynomials are not rows', 'No: there are more polynomials than rows', 'Only over the real numbers'],
    correct: 0, explain: 'Taking components in the basis 1, <i>x</i>, <i>x</i>² is a morphism with kernel {0} and image all of <i>K</i><sub>3</sub>. Same dimension is all it takes.'
  });
  proofOrder({
    id: 'p27-kernel', sec: '2.7', name: 'The kernel is a subspace',
    prompt: `Put the lines in order to prove that the kernel of a morphism ${OM} is a subspace.`,
    steps: [
      [`${OM}${bv('x')} = ${ZV} and ${OM}${bv('y')} = ${ZV}, and α is a number`, 'take two vectors of the kernel'],
      [`${OM}(${bv('x')} + ${bv('y')}) = ${OM}${bv('x')} + ${OM}${bv('y')}`, `${OM} is a morphism`],
      [`= ${ZV} + ${ZV} = ${ZV}`, `${bv('x')} and ${bv('y')} are in the kernel`],
      [`${OM}(α${bv('x')}) = α${OM}${bv('x')} = α${ZV} = ${ZV}`, `${OM} is a morphism, and α times ${ZV} is ${ZV}`],
      ['The kernel is a subspace', `${bv('x')} + ${bv('y')} and α${bv('x')} are in it`]
    ],
    alts: [[0, 1, 2, 3, 4], [0, 3, 1, 2, 4]],
    hint: 'Take two vectors the map sends to 0. Where do their sum and a multiple go?',
    explain: `${OM} keeps sums and multiples, so it sends sums and multiples of vectors of the kernel to sums and multiples of ${ZV}.`
  });
  proofNext({
    id: 'p27-one-one', sec: '2.7', name: 'A kernel of 0 means one to one',
    prompt: `Claim: if the kernel of ${OM} is ${ZS}, two vectors with the same image are equal. So far:${sofar([
      [`${OM}${bv('x')} = ${OM}${bv('y')}`, 'suppose two vectors share an image'],
      [`${OM}(${bv('x')} − ${bv('y')}) = ${OM}${bv('x')} − ${OM}${bv('y')} = ${ZV}`, `${OM} is a morphism`]])}Which line comes next?`,
    options: [
      [`${bv('x')} − ${bv('y')} lies in the kernel, so ${bv('x')} − ${bv('y')} = ${ZV}`, `the kernel is ${ZS}`],
      [`${bv('x')} − ${bv('y')} = ${ZV}`, `${OM}${ZV} = ${ZV}`],
      [`${OM}${bv('x')} = ${ZV}`, `${OM}${bv('x')} = ${OM}${bv('y')}`]
    ], correct: 0, hint: `Which vector does ${OM} send to ${ZV}?`,
    explain: `${OM}${ZV} = ${ZV} says ${ZV} is in the kernel, not that nothing else is. What makes ${bv('x')} − ${bv('y')} = ${ZV} is that the kernel is ${ZS}.`
  });
  kind({
    id: 'b27-values', sec: '2.7', type: 'boss', name: 'A polynomial from its values', levels: 1,
    make(level, seed) {
      const t = tools(seed), c = [t.int(-5, 5), t.nz(-4, 4), t.nz(-3, 3)], val = x => c[0] + c[1] * x + c[2] * x * x, v = [val(0), val(1), val(-1)];
      return keypad({
        data: { c, v }, prompt: `<i>p</i> ↦ (<i>p</i>(0), <i>p</i>(1), <i>p</i>(−1)) is an isomorphism from the polynomials of degree at most 2 onto <i>K</i><sub>3</sub>. Find the <i>p</i> = <i>a</i> + <i>bx</i> + <i>cx</i>² that goes to ${vecH(v)}.`,
        fields: ['a', 'b', 'c'], answer: c, answerHTML: `<i>p</i> = ${polyH(c)}`,
        hint: '<i>p</i>(0) gives <i>a</i> at once. Then <i>p</i>(1) and <i>p</i>(−1) differ only in the sign of <i>b</i>.',
        diagnose: ans => { const w = [ans[0], ans[0] + ans[1] + ans[2], ans[0] - ans[1] + ans[2]]; return `${polyH(ans)} goes to ${vecH(w)}, not ${vecH(v)}.`; },
        walk: () => [
          { html: `<i>p</i>(0) = <i>a</i> = ${neg(v[0])}. <i>p</i>(1) = <i>a</i> + <i>b</i> + <i>c</i> = ${neg(v[1])}, and <i>p</i>(−1) = <i>a</i> − <i>b</i> + <i>c</i> = ${neg(v[2])}.` },
          { html: `Take the second from the first: 2<i>b</i> = ${neg(v[1] - v[2])}, so <i>b</i> = ${neg(c[1])}. Add them: 2<i>a</i> + 2<i>c</i> = ${neg(v[1] + v[2])}, so <i>c</i> = ${neg((v[1] + v[2]) / 2)} − ${par(c[0])} = ${neg(c[2])}.` },
          { html: `<i>p</i> = ${polyH(c)}. The map is an isomorphism, so it is the only one.` }
        ]
      });
    }
  });

  // Filling out §2.7: epimorphisms and monomorphisms.
  const EPI = [ // each map says whether it is onto (e) and one to one (m), and why
    t => { const a = t.nz(-3, 3); return { s: `(${X(0)}, ${X(1)}) ↦ (${X(0)}, ${X(1)}, ${lcH([a], [X(0)])}), from ${KN(2)} to ${KN(3)}`, e: 0, m: 1, we: 'two images can’t span a space of dimension 3', wm: `${X(0)} and ${X(1)} can be read off the image` }; },
    t => { const a = t.nz(-3, 3); return { s: `(${X(0)}, ${X(1)}, ${X(2)}) ↦ (${X(0)}, ${linH([0, 1, a])}), from ${KN(3)} to ${KN(2)}`, e: 1, m: 0, we: `(1, 0, 0) and (0, 1, 0) go to a basis of ${KN(2)}`, wm: `${vecH([0, -a, 1])} goes to ${ZV}` }; },
    () => ({ s: '<i>p</i> ↦ <i>p</i>′, from degree at most 3 to degree at most 2', e: 1, m: 0, we: '<i>x</i>, <i>x</i>², <i>x</i>³ go to 1, 2<i>x</i>, 3<i>x</i>², a basis of the target', wm: 'every number goes to 0' }),
    () => ({ s: '<i>p</i> ↦ <i>xp</i>, from degree at most 2 to degree at most 3', e: 0, m: 1, we: 'the polynomial 1 is never reached', wm: '<i>xp</i> = 0 only for <i>p</i> = 0' }),
    () => ({ s: `<i>p</i> ↦ (<i>p</i>(0), <i>p</i>(1)), from degree at most 2 to ${KN(2)}`, e: 1, m: 0, we: '1 − <i>x</i> goes to (1, 0) and <i>x</i> to (0, 1)', wm: `<i>x</i>² − <i>x</i> goes to ${ZV}` }),
    () => ({ s: `<i>p</i> ↦ (<i>p</i>(0), <i>p</i>(1), <i>p</i>(2)), from degree at most 1 to ${KN(3)}`, e: 0, m: 1, we: 'two images can’t span a space of dimension 3', wm: 'a polynomial of degree at most 1 that is 0 at two points is 0' }),
    () => ({ s: '<i>p</i>(<i>x</i>) ↦ <i>p</i>(−<i>x</i>), degree at most 3 to itself', e: 1, m: 1, we: 'doing it twice gives <i>p</i> back, so every <i>p</i> is reached', wm: 'doing it twice gives <i>p</i> back, so the image settles <i>p</i>' }),
    t => { const a = t.nz(-3, 3); return { s: `(${X(0)}, ${X(1)}) ↦ (${linH([1, a])}, ${X(1)}), from ${KN(2)} to itself`, e: 1, m: 1, we: `the images (1, 0) and (${neg(a)}, 1) are a basis`, wm: `the images (1, 0) and (${neg(a)}, 1) are independent` }; },
    t => { const a = t.pick([2, 3, -1, -2]); return { s: `(${X(0)}, ${X(1)}) ↦ (${linH([1, 1])}, ${linH([a, a])}), from ${KN(2)} to itself`, e: 0, m: 0, we: `every image is a multiple of (1, ${neg(a)})`, wm: `(1, −1) goes to ${ZV}` }; },
    () => ({ s: '<i>p</i> ↦ <i>p</i>′, degree at most 2 to itself', e: 0, m: 0, we: '<i>x</i>² is never reached', wm: 'every number goes to 0' })
  ];
  const EM = ['An isomorphism: both', 'An epimorphism only', 'A monomorphism only', 'Neither'];
  kind({
    id: 'epi-mono', sec: '2.7', type: 'gen', name: 'Onto, one to one, both or neither', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const want = t.int(0, 3), [s, d, r] = want === 0 ? t.pick([[2, 2, 2], [3, 3, 3]]) : want === 1 ? [3, 2, 2] : want === 2 ? [2, 3, 2] : t.pick([[2, 2, 1], [3, 3, 2], [3, 2, 1], [2, 3, 1]]);
        const { rows } = rankRows(t, d, s, r, -3, 4), M = rows.map(x => x.v), img = j => `${OM}${ev(j)}`, all = [...Array(s).keys()].map(img).join(', ');
        return choice({
          prompt: `A morphism ${OM} from ${KN(s)} to ${KN(d)} sends the standard basis as below. What is ${OM}?<div class="sys">${M.map((v, j) => `<div>${img(j)} = ${vecH(v)}</div>`).join('')}</div>`,
          options: EM, correct: want, fixed: true, data: { M, d },
          hint: `Two questions. Do the images span ${KN(d)}? Are they independent?`,
          diagnose: p => { const e = p[0] < 2, m = p[0] === 0 || p[0] === 2; return e !== (r === d) ? `The images have rank ${r}, so they ${r === d ? `do span` : `don’t span`} ${KN(d)}.` : m !== (r === s) ? `The ${s} images have rank ${r}, so they are ${r === s ? 'independent' : 'dependent'}.` : ''; },
          walk: () => [
            { html: `The rank of ${all} is ${r}.<div class="pair">${mini(M)}</div>` },
            { html: `Onto? The images span a space of dimension ${r}, and ${KN(d)} has dimension ${d}: ${r === d ? 'yes, an epimorphism' : 'no'}.` },
            { html: `One to one? ${s} vectors of rank ${r} are ${r === s ? 'independent: yes, a monomorphism' : 'dependent: no'}.` }
          ]
        }, seed);
      }
      if (level === 1) {
        const e = t.r() < 0.5, word = e ? 'epimorphisms' : 'monomorphisms', one = e ? 'an epimorphism' : 'a monomorphism';
        let sets;
        do sets = t.shuffle(EPI).slice(0, 4).map(f => f(t)).map(x => ({ s: x.s, f: e ? x.e : x.m, why: e ? x.we : x.wm })); while (!sets.some(x => x.f) || sets.every(x => x.f));
        return choice({
          prompt: `Which of these morphisms are ${word}? Pick every one.`, multi: true, fixed: true,
          options: sets.map(x => x.s), correct: sets.map((x, i) => (x.f ? i : -1)).filter(i => i >= 0), data: { sets, e },
          diagnose: p => { const bad = sets.find((x, i) => !x.f && p.includes(i)), miss = sets.find((x, i) => x.f && !p.includes(i)); return bad ? `${bad.s}: not ${one}, since ${bad.why}.` : miss ? `${miss.s}: ${one}, since ${miss.why}.` : ''; },
          hint: e ? 'Is every vector of the target reached? Compare the dimensions first.' : `Does anything but ${ZV} go to ${ZV}? Compare the dimensions first.`,
          walk: () => sets.map(x => ({ html: `${x.s}: ${x.f ? one : `not ${one}`}, since ${x.why}.` }))
        }, seed);
      }
      for (;;) { // the k for which a map from K_4 to K_3 stops being onto
        const { rows } = rankRows(t, 4, 3, 2, -3, 3), M = rows.map(r => r.v.slice()), i = rows.findIndex(r => r.how), co = rows[i].how, at = baseAt(rows), j = t.int(0, 3), k = M[i][j];
        const base = at.map(p => M[p]), e = [0, 1, 2, 3].map(c => (c === j ? 1 : 0)), o = [0, 1, 2, 3].filter(c => c !== j);
        if (k === 0 || Math.abs(k) > 12 || co.some(c => c === 0) || S.rank(base.concat([e])) < 3) continue;
        const shown = M.map((r, a) => r.map((x, b) => (a === i && b === j ? KK : x))), row = p => `row ${p + 1}`;
        return keypad({
          data: { M, i, j }, prompt: `For which ${KK} is this morphism from ${KN(4)} to ${KN(3)} <b>not</b> an epimorphism?<div class="big">${mapH(shown, 4)}</div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])} the three rows are independent: the rank is 3, so the images span ${KN(3)}.` },
          hint: 'The dimension of the image is the rank of the three rows. When is it less than 3?',
          walk: () => [
            { html: `The image has the dimension of the rank of the rows. It is less than 3 exactly when the rows are dependent.<div class="pair">${mini(shown)}</div>` },
            { html: `${upper(row(i))} must be α·(${row(at[0])}) + β·(${row(at[1])}). The columns without ${KK}:<div class="sys">${o.map(c => `<div>${lcH([base[0][c], base[1][c]], ['α', 'β'])} = ${neg(M[i][c])}</div>`.replace(ZV, '0')).join('')}</div>So α = ${neg(co[0])}, β = ${neg(co[1])}.` },
            { html: `Column ${j + 1}: ${KK} = ${entryH(co, base, j)}.` }
          ]
        });
      }
    }
  });
  concept({
    id: 'c27-sizes', sec: '2.7', name: 'Too small, too big',
    prompt: `Can a morphism from ${KN(3)} to ${KN(4)} be an epimorphism?`,
    options: [`No: three images span a space of dimension at most 3, not all of ${KN(4)}`, `Yes, if the three images are independent`, `Yes, if its kernel is ${ZS}`, 'No: there is no morphism between spaces of different dimension'],
    correct: 0, explain: `The images of a basis span the whole image. Three vectors never span a space of dimension 4. Independent images make ${OM} a monomorphism, not an epimorphism.`
  });
  const sumE = (g, w) => `${g}<sub>1</sub>${w}${ev(0)} + ⋯ + ${g}<sub><i>n</i></sub>${w}${bv('e')}<sub><i>n</i></sub>`, OME = `${OM}${ev(0)}, …, ${OM}${bv('e')}<sub><i>n</i></sub>`;
  proofOrder({
    id: 'p27-images', sec: '2.7', name: 'Independent images',
    prompt: `${ev(0)}, …, ${bv('e')}<sub><i>n</i></sub> is a basis, and ${OME} are independent. Put the lines in order to prove that ${OM} is a monomorphism.`,
    steps: [
      [`${OM}${bv('x')} = ${OM}${bv('y')}, with ${bv('x')} = ${sumE('ξ', '')} and ${bv('y')} = ${sumE('η', '')}`, 'suppose two vectors share an image, and write them in the basis'],
      [`${sumE('ξ', OM)} = ${sumE('η', OM)}`, `${OM} keeps sums and multiples`],
      [`(ξ<sub>1</sub> − η<sub>1</sub>)${OM}${ev(0)} + ⋯ + (ξ<sub><i>n</i></sub> − η<sub><i>n</i></sub>)${OM}${bv('e')}<sub><i>n</i></sub> = ${ZV}`, 'take the right side from both sides'],
      ['ξ<sub>1</sub> = η<sub>1</sub>, …, ξ<sub><i>n</i></sub> = η<sub><i>n</i></sub>', `${OME} are independent, so every coefficient is 0`],
      [`${bv('x')} = ${bv('y')}, so ${OM} is a monomorphism`, 'they have the same components']
    ],
    hint: 'Suppose two vectors have the same image. Write both in the basis.',
    explain: `The images being independent, the image of ${bv('x')} settles every component of ${bv('x')}.`
  });
  kind({
    id: 'b27-powers', sec: '2.7', type: 'boss', name: 'From products to sums', levels: 1, // Problem 15
    make(level, seed) {
      const t = tools(seed), b = t.pick([2, 2, 3, 5, 10]), c = t.nz(-5, 6), top = { 2: 7, 3: 5, 5: 4, 10: 4 }[b];
      const i = t.int(2, top - 1), l = t.pick([...Array(top + 1).keys()].filter(v => v > 1 && v !== i));
      return keypad({
        data: { b, i, l, c }, prompt: `The positive numbers are a linear space with<div class="big">${POWER_RULES}</div>${OM} is a morphism from it to the real numbers with their usual + and ×, and ${OM}(${b ** i}) = ${neg(i * c)}. Find ${OM}(${b}) and ${OM}(${b ** l}).`,
        fields: ['y1', 'y2'], answer: [c, l * c], answerHTML: `${OM}(${b}) = ${neg(c)}, ${OM}(${b ** l}) = ${neg(l * c)}`,
        hint: `${OM} keeps multiples: ${OM}(α ⊙ ${NX}) = α${OM}(${NX}). Which multiple of ${b} is ${b ** i}?`,
        diagnose: ans => ans[0] !== c ? `${b ** i} = ${i} ⊙ ${b}, so ${OM}(${b ** i}) = ${i}${OM}(${b}). With ${OM}(${b}) = ${neg(ans[0])} that would be ${neg(i * ans[0])}.` : `${b ** l} = ${l} ⊙ ${b}, since ${b}<sup>${l}</sup> = ${b ** l}.`,
        walk: () => [
          { html: `${b ** i} = ${b}<sup>${i}</sup> = ${i} ⊙ ${b}. ${OM} keeps multiples, so ${neg(i * c)} = ${i}${OM}(${b}) and ${OM}(${b}) = ${neg(c)}.` },
          { html: `${b ** l} = ${b}<sup>${l}</sup> = ${l} ⊙ ${b}, so ${OM}(${b ** l}) = ${l}·${par(c)} = ${neg(l * c)}.` },
          { html: `${OM} turns products into sums: it is a logarithm. Both spaces have dimension 1, and not everything goes to 0, so it is an isomorphism.` }
        ]
      });
    }
  });
  kind({
    id: 'b27-same', sec: '2.7', type: 'boss', name: 'The same image', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const M = [nzRow(t, 3, -3, 3), nzRow(t, 3, -3, 3)], x = nzRow(t, 3, -4, 4), s = t.pick([-3, -2, 2, 3, 1, -1]);
        if (S.rank(M) < 2) continue;
        const raw = cross(M[0], M[1]), w = prim(raw), z = addV(x, w.map(v => s * v)), y = mulMV(M, x);
        if (w[0] === 0 || w.slice(1).some(v => v === 0) || w.some(v => Math.abs(v) > 6) || z.concat(y).some(v => Math.abs(v) > 20)) continue;
        return keypad({
          data: { M, x, z1: z[0] }, prompt: `${mapH(M, 3)} sends ${bv('x')} = ${vecH(x)} to ${vecH(y)}. One other vector that starts with ${neg(z[0])} has the same image. Find it: (${neg(z[0])}, <i>z</i><sub>2</sub>, <i>z</i><sub>3</sub>).`,
          fields: ['z2', 'z3'], answer: z.slice(1), answerHTML: vecH(z),
          hint: `Two vectors with one image differ by a vector of the kernel. Find a vector spanning the kernel first.`,
          diagnose: ans => `${OM}(${neg(z[0])}, ${neg(ans[0])}, ${neg(ans[1])}) = ${vecH(mulMV(M, [z[0], ...ans]))}, not ${vecH(y)}.`,
          walk: () => [
            { html: `The kernel: ${M.map(r => eq(r, 0)).join(' and ')}. The rank is 2, so it is a line. Cross out one column at a time: the 2 × 2 minors, with signs +, −, +, give ${vecH(raw)}, and the kernel is the multiples of ${vecH(w)}.` },
            { html: `Every vector with the image ${vecH(y)} is ${vecH(x)} + α${vecH(w)}. The first entry: ${neg(x[0])} + α·${par(w[0])} = ${neg(z[0])}, so α = ${neg(s)}.` },
            { html: `The vector is ${vecH(x)} + ${par(s)}·${vecH(w)} = ${vecH(z)}. The vectors with one image are a class: ${vecH(x)} plus the kernel.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // Chapter 3, Systems of linear equations. A is the matrix of coefficients, B the augmented matrix.
  // §3.1 More on the rank of a matrix
  // =====================================================================
  // "2·row 1 − row 3": parts are [coefficient, index], 0-based; a 0 coefficient drops out.
  const lineCombo = (parts, w) => parts.filter(([c]) => c !== 0).map(([c, j], k) => (k ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c) + '·') + w + ' ' + (j + 1)).join('');
  // The first basis minor found: its rows, its columns and its value.
  function basisMinor(M, r, rows) {
    for (const R of rows ? [rows] : subsets(M.length, r)) for (const C of subsets(M[0].length, r)) { const d = det(subM(M, R, C)); if (d !== 0) return { R, C, d }; }
    return null;
  }
  // A 3 × 4 matrix of rank 2 whose basis minor sits in rows 1, 2 and columns 1, 2:
  // row 3 = α·row 1 + β·row 2, and column 4 = γ·column 1 + δ·column 2. All whole numbers.
  function rank2Wide(t) {
    for (;;) {
      const P = [[t.int(-3, 3), t.int(-3, 3)], [t.int(-3, 3), t.int(-3, 3)]];
      if (det(P) === 0) continue;
      const al = t.nz(-2, 2), be = t.nz(-2, 2), g3 = [t.int(-2, 2), t.int(-2, 2)], g = [t.nz(-2, 2), t.nz(-2, 2)];
      const top = P.map(r => [r[0], r[1], g3[0] * r[0] + g3[1] * r[1], g[0] * r[0] + g[1] * r[1]]), M = [top[0], top[1], lcV([al, be], top)];
      if (M.flat().some(v => Math.abs(v) > 12) || M.some(r => r.every(v => v === 0)) || columns(M).some(c => c.every(v => v === 0)) || M[2][3] === 0) continue;
      return { M, al, be, g };
    }
  }

  kind({
    id: 'wide-rank', sec: '3.1', type: 'gen', name: 'Rows or columns?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // a sum of r products column × row: every row is a combination of r fixed rows
        for (;;) {
          const r = t.pick([1, 2, 3]), us = [...Array(r)].map(() => nzRow(t, 4, -2, 2)), vs = [...Array(r)].map(() => nzRow(t, 4, -2, 3));
          const M = [0, 1, 2, 3].map(i => lcV(us.map(u => u[i]), vs));
          if (S.rank(M) !== r || M.flat().some(v => Math.abs(v) > 15) || M.some(x => x.every(v => v === 0))) continue;
          const names = vs.map(vecH);
          return keypad({
            data: { M, us, vs }, prompt: 'Find the rank of this matrix.', board: numBoard(M), fields: ['r'], answer: [r],
            hint: `Look for ${r === 1 ? 'one row that every row is a multiple of' : 'a few rows that every row is a combination of'}.`,
            diagnose: ans => `Every row is a combination of ${plural(r, 'fixed row')}, so the rank is at most ${r}${ans[0] < r ? `, and those ${r} rows are independent, so it is exactly ${r}` : ''}.`,
            walk: () => [
              { html: `Every row is a combination of ${r === 1 ? 'one row' : `${r} rows`}:<div class="sys">${M.map((row, i) => `<div>row ${i + 1} = ${lcH(us.map(u => u[i]), names)}</div>`).join('')}</div>`, board: numBoard(M) },
              { html: r === 1 ? `So every row is a multiple of ${names[0]}, and the rank is 1.` : `So the rows span at most ${r} dimensions, and ${names.join(', ')} are independent: the rank is ${r}.` }
            ]
          });
        }
      }
      const m = t.pick([2, 3]), r = t.int(1, m), { rows } = rankRows(t, 5, m, r, -3, 3), M = rows.map(x => x.v);
      const at = baseAt(rows), R = at.slice().sort((x, y) => x - y), bm = basisMinor(M, r, R);
      const deps = rows.map((x, i) => [x, i]).filter(([x]) => x.how).map(([x, i]) => `row ${i + 1} = ${lineCombo(x.how.map((c, j) => [c, at[j]]), 'row')}`);
      const walk = () => [
        { html: `The minor in rows ${setText(bm.R)} and columns ${setText(bm.C)} is ${neg(bm.d)}, not 0, so the rank is at least ${r}.<div class="pair">${mini(M)}</div>` },
        { html: r < m ? `The other ${r < m - 1 ? 'rows are combinations' : 'row is a combination'} of these: ${deps.join(', ')}. So the rank is ${r}.` : `There are only ${m} rows, so the rank is ${m}.` },
        { html: level === 0 ? `The rank is the largest number of independent rows: ${r}.` : `Rows and columns give the same number, the rank. So ${r} of the 5 columns are independent, and every other column is a combination of them.` }
      ];
      return keypad({
        data: { M }, prompt: `${level === 0 ? 'What is the largest number of linearly independent rows' : 'What is the largest number of linearly independent columns'} of this ${m} × 5 matrix?<div class="pair">${mini(M)}</div>`,
        fields: ['r'], answer: [r],
        hint: level === 0 ? 'That number is the rank. Is one row a combination of the others?' : `Count rows instead: the rank counts both. There are only ${m} rows.`,
        diagnose: ans => ans[0] > r ? `The rank is ${r}: ${r < m ? deps[0] : `there are only ${m} rows`}.` : `The minor in rows ${setText(bm.R)} and columns ${setText(bm.C)} is ${neg(bm.d)}, not 0, so the rank is at least ${r}.`,
        walk
      });
    }
  });

  kind({
    id: 'through-basis', sec: '3.1', type: 'gen', name: 'Through the basis minor', levels: 3,
    make(level, seed) {
      const t = tools(seed), { M, al, be, g } = rank2Wide(t), cs = columns(M), d = det(subM(M, [0, 1], [0, 1]));
      const given = `The minor in rows 1, 2 and columns 1, 2 is ${neg(d)}, not 0${level < 2 ? ', and the rank is 2' : ''}.`;
      if (level === 0) return keypad({
        data: { M, al, be }, prompt: `${given} Write row 3 as α·row 1 + β·row 2.<div class="pair">${mini(M)}</div>`,
        fields: ['al', 'be'], answer: [al, be], answerHTML: `row 3 = ${lineCombo([[al, 0], [be, 1]], 'row')}`,
        hint: 'Columns 1 and 2 give two equations in α and β.',
        diagnose: ans => `${lineCombo([[ans[0], 0], [ans[1], 1]], 'row') || '0'} = ${vecH(lcV(ans, [M[0], M[1]]))}, not row 3 = ${vecH(M[2])}.`,
        walk: () => [
          { html: `Row 3 = α·row 1 + β·row 2, entry by entry:${entryEqs([M[0], M[1]], ['α', 'β'], M[2])}` },
          { html: `Columns 1 and 2 alone decide α and β, since their minor is not 0: α = ${neg(al)}, β = ${neg(be)}. Columns 3 and 4 agree, as the rank 2 promises.` }
        ]
      });
      if (level === 1) return keypad({
        data: { M, g }, prompt: `${given} Write column 4 as α·column 1 + β·column 2.<div class="pair">${mini(M)}</div>`,
        fields: ['al', 'be'], answer: g, answerHTML: `column 4 = ${lineCombo([[g[0], 0], [g[1], 1]], 'column')}`,
        hint: 'Rows 1 and 2 give two equations in α and β.',
        diagnose: ans => `${lineCombo([[ans[0], 0], [ans[1], 1]], 'column') || '0'} = ${vecH(lcV(ans, [cs[0], cs[1]]))}, not column 4 = ${vecH(cs[3])}.`,
        walk: () => [
          { html: `Column 4 = α·column 1 + β·column 2, entry by entry:${entryEqs([cs[0], cs[1]], ['α', 'β'], cs[3])}` },
          { html: `Rows 1 and 2 alone decide α and β, since their minor is not 0: α = ${neg(g[0])}, β = ${neg(g[1])}. Row 3 agrees: it is a combination of rows 1 and 2.` }
        ]
      });
      const k = M[2][3], at = v => M.map((r, i) => r.map((x, j) => (i === 2 && j === 3 ? v : x))), shown = M.map((r, i) => r.map((x, j) => (i === 2 && j === 3 ? KK : x)));
      const left = [M[0], M[1], M[2]].map(r => r.slice(0, 3));
      return keypad({
        data: { M }, prompt: `${given} For which ${KK} is the rank 2?<div class="pair">${mini(shown)}</div>`,
        fields: ['k'], answer: [k],
        test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the minor in rows 1, 2, 3 and columns 1, 2, 4 is ${neg(det(subM(at(ans[0]), [0, 1, 2], [0, 1, 3])))}, not 0, so the rank is 3.` },
        hint: `For rank 2, row 3 must be α·row 1 + β·row 2. Find α and β from the columns without ${KK}.`,
        walk: () => [
          { html: `For rank 2, row 3 must be a combination of rows 1 and 2, the rows of the basis minor. Columns 1 to 3:${entryEqs([left[0], left[1]], ['α', 'β'], left[2])}Columns 1 and 2 give α = ${neg(al)}, β = ${neg(be)}, and column 3 agrees.` },
          { html: `Column 4 then gives ${KK} = ${par(al)}·${par(M[0][3])} + ${par(be)}·${par(M[1][3])} = ${neg(k)}.` }
        ]
      });
    }
  });

  concept({
    id: 'c31-tall', sec: '3.1', name: 'How big can the rank be?',
    prompt: 'A matrix has 5 rows and 2 columns. What is the largest its rank can be?',
    options: ['2: a minor is square, so it has at most 2 columns', '5: there are 5 rows', '3', 'It can’t be told without the entries'],
    correct: 0, explain: 'A minor picks as many rows as columns, so its order is at most the smaller of 5 and 2. And 2 columns can’t hold more than 2 independent columns.'
  });
  concept({
    id: 'c31-rows-cols', sec: '3.1', name: 'Rows count too',
    prompt: 'A matrix has 6 rows, 4 columns and rank 3. What is the largest number of independent rows it has?',
    options: ['3', '4', '6', '1'],
    correct: 0, explain: 'The rank counts rows and columns alike: 3 independent rows, and the other 3 rows are combinations of them.'
  });
  concept({
    id: 'c31-zero', sec: '3.1', name: 'Rank 0',
    prompt: 'Which matrices have rank 0?',
    options: ['Only the zero matrix', 'Every matrix with <i>D</i> = 0', 'Every matrix with a zero row', 'Every matrix with more rows than columns'],
    correct: 0, explain: 'Any entry that isn’t 0 is a nonzero minor of order 1. So rank 0 means every entry is 0.'
  });
  proofOrder({
    id: 'p31-rows', sec: '3.1', name: 'Rows count like columns',
    prompt: 'Put the lines in order to prove that the largest number of independent rows of a matrix <i>A</i> is its rank.',
    steps: [
      ['<i>A</i> has rank <i>r</i>', 'its largest nonzero minor has order <i>r</i>'],
      ['Each minor of <i>A</i>ᵀ is a minor of <i>A</i>, transposed', '<i>A</i>ᵀ swaps rows and columns'],
      ['<i>A</i>ᵀ has rank <i>r</i> too', 'transposing keeps a determinant’s value, so the nonzero minors have the same orders'],
      ['The largest number of independent columns of <i>A</i>ᵀ is <i>r</i>', 'the rank counts independent columns'],
      ['The largest number of independent rows of <i>A</i> is <i>r</i>', 'the columns of <i>A</i>ᵀ are the rows of <i>A</i>']
    ],
    alts: [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4]],
    hint: 'Transpose: rows become columns, and you already know how rank counts columns.',
    explain: 'Transposing keeps every minor’s value, so it keeps the rank, and turns the rows into columns.'
  });
  kind({
    id: 'b31-formula', sec: '3.1', type: 'boss', name: 'A matrix from a formula', levels: 1,
    make(level, seed) {
      const t = tools(seed), n = t.pick([4, 5]), J = p => [...Array(n)].map((_, j) => (j + 1) ** p), I = '<i>i</i>', Jn = '<i>j</i>';
      const ones = vecH(J(0)), lin = vecH(J(1)), sq = vecH(J(2));
      const F = t.pick([
        { s: `${I} + ${Jn}`, f: (i, j) => i + j, r: 2, how: `${I}·${ones} + ${lin}`, rows: [ones, lin] },
        { s: `${I}${Jn}`, f: (i, j) => i * j, r: 1, how: `${I}·${lin}`, rows: [lin] },
        { s: `${I}² + ${Jn}²`, f: (i, j) => i * i + j * j, r: 2, how: `${I}²·${ones} + ${sq}`, rows: [ones, sq] },
        { s: `(${I} + ${Jn})²`, f: (i, j) => (i + j) ** 2, r: 3, how: `${I}²·${ones} + 2${I}·${lin} + ${sq}`, rows: [ones, lin, sq] },
        { s: `${I} − ${Jn}`, f: (i, j) => i - j, r: 2, how: `${I}·${ones} − ${lin}`, rows: [ones, lin] }
      ]);
      const M = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => F.f(i + 1, j + 1)));
      return keypad({
        data: { M }, prompt: `This ${n} × ${n} matrix has the entry <i>a</i><sub>${I}${Jn}</sub> = ${F.s} in row ${I}, column ${Jn}. Find its rank.`, board: numBoard(M),
        fields: ['r'], answer: [F.r],
        hint: `Write ${F.s} as a sum of terms, each a number depending on ${I} times a number depending on ${Jn}. Then each row is a combination of a few fixed rows.`,
        diagnose: ans => `Row ${I} is ${F.how}, so every row is a combination of ${plural(F.r, 'fixed row')}${ans[0] < F.r ? `, and they are independent` : ''}.`,
        walk: () => [
          { html: `Split the formula so ${I} and ${Jn} sit in separate factors. Row ${I} is then:${show(F.how)}`, board: numBoard(M) },
          { html: `So every row is a combination of ${F.r === 1 ? `the one row ${lin}` : `the ${F.r} rows ${F.rows.join(', ')}`}. ${F.r === 1 ? 'The rank is 1.' : `Those rows are independent, so the rank is ${F.r}.`}` }
        ]
      });
    }
  });

  // Filling out §3.1: which columns can go, matrices of rank 1, and a matrix from its minors.
  const colsH = js => js.map(j => `column ${j + 1}`).join(' and ');
  // A 3 × 4 matrix of rank 3: its columns have one relation, Σ rel[j]·column j = 0, with some coefficients 0.
  function oneRelation(t) {
    for (;;) {
      const B = [0, 1, 2].map(() => nzRow(t, 3, -3, 3)); // three independent columns
      if (det(B) === 0) continue;
      const co = t.shuffle(t.r() < 0.5 ? [t.nz(-2, 2), 0, 0] : [t.nz(-2, 2), t.nz(-2, 2), 0]), order = t.perm(4);
      const cs = B.concat([lcV(co, B)]), rel = co.concat(-1);
      if (cs[3].some(v => Math.abs(v) > 9) || cs[3].join() === cs[co.findIndex(c => c)].join()) continue;
      const M = [0, 1, 2].map(i => order.map(j => cs[j][i])), R = order.map(j => rel[j]), f = R.find(v => v) < 0 ? -1 : 1;
      if (M.some(r => isZero(r))) continue;
      return { M, rel: R.map(v => v * f + 0) };
    }
  }
  kind({
    id: 'drop-column', sec: '3.1', type: 'gen', name: 'Which can go?', levels: 3,
    make(level, seed) {
      const t = tools(seed), dropped = (M, js) => M.map(r => r.filter((_, j) => !js.includes(j)));
      if (level === 2) { // how many pairs of columns are independent, when some columns are multiples of each other
        for (;;) {
          const sizes = t.pick([[2, 1, 1, 1], [2, 2, 1], [3, 1, 1], [3, 2], [2, 2, 1], [2, 1, 1], [3, 1]]), zero = sizes.reduce((s, v) => s + v, 0) < 5;
          const dirs = sizes.map(() => prim(nzRow(t, 2, -3, 3)));
          if (subsets(dirs.length, 2).some(([i, j]) => det([dirs[i], dirs[j]]) === 0)) continue;
          const cols = [];
          sizes.forEach((n, g) => t.shuffle([1, -1, 2, -2, 3]).slice(0, n).forEach(m => cols.push({ g, v: dirs[g].map(x => x * m + 0) })));
          if (zero) cols.push({ g: -1, v: [0, 0] });
          const C = t.shuffle(cols), M = [0, 1].map(i => C.map(c => c.v[i])), good = subsets(5, 2).filter(([i, j]) => det([C[i].v, C[j].v]) !== 0).length;
          const groups = sizes.map((_, g) => C.map((c, j) => (c.g === g ? j : -1)).filter(j => j >= 0)), z = C.findIndex(c => c.g < 0);
          const lost = groups.filter(x => x.length > 1).map(x => `${subsets(x.length, 2).length} in columns ${setText(x)}`).concat(zero ? [`4 with column ${z + 1}`] : []);
          return keypad({
            data: { M }, prompt: `This matrix has rank 2. In how many ways can two of its columns be chosen as the basis columns?<div class="pair">${mini(M)}</div>`,
            fields: ['n'], answer: [good],
            hint: 'Any two independent columns will do. Count all the pairs, then take away those where one is a multiple of the other.',
            diagnose: ans => ans[0] === 10 ? 'There are 10 pairs in all, but some hold a column and a multiple of it.' : ans[0] === 20 ? 'The order of the two columns doesn’t matter.' : 'Sort the columns into groups of multiples. A pair works when its columns come from different groups.',
            walk: () => [
              { html: `Two columns can be the basis columns when they are independent: neither is a multiple of the other. There are 5·4/2 = 10 pairs in all.` },
              { html: `Sort the columns into groups of multiples: ${groups.map(x => `{${setText(x)}}`).join(', ')}${zero ? `. Column ${z + 1} is all zeros, a multiple of every column` : ''}.` },
              { html: `Pairs that fail: ${lost.join('; ')}. So 10 − ${10 - good} = ${good} pairs work.` }
            ]
          });
        }
      }
      if (level === 0) {
        const { M, rel } = oneRelation(t), said = `${lcH(rel, [0, 1, 2, 3].map(j => `·column ${j + 1}`)).replace(/(^|[ −])·/g, '$1')} = 0`;
        const how = j => (rel[j] ? `column ${j + 1} has a coefficient that isn’t 0 in ${said}, so it is a combination of the others` : `column ${j + 1} isn’t in the only relation, ${said}, so without it the rank drops to 2`);
        return choice({
          prompt: `This matrix has rank 3. Which columns can be dropped, one at a time, so that the rank stays 3? Pick every one.<div class="pair">${mini(M)}</div>`, multi: true, fixed: true,
          options: [0, 1, 2, 3].map(j => `Column ${j + 1}`), correct: rel.map((v, j) => (v ? j : -1)).filter(j => j >= 0), data: { M },
          diagnose: p => { const j = rel.findIndex((v, i) => !!v !== p.includes(i)); return `${how(j)[0].toUpperCase()}${how(j).slice(1)}.`; },
          hint: 'A column can go when it is a combination of the others. Find the one relation between the columns.',
          walk: () => [
            { html: `Four columns of length 3 are always dependent. Here the relation is<div class="pair"><span>${said.replace(/ = 0$/, '<br>= 0')}</span></div>With rank 3, it is the only one, up to a multiple.` },
            ...rel.map((v, j) => ({ html: `<b>Column ${j + 1}</b>: ${v ? 'it is in the relation, so it is a combination of the others and can go' : 'it isn’t in the relation, so it must stay'}.` }))
          ]
        }, seed);
      }
      for (;;) { // drop one column, then another too
        let M, r;
        if (t.r() < 0.6) { M = oneRelation(t).M; r = 3; } else {
          const u = nzRow(t, 3, -3, 3), w = nzRow(t, 3, -3, 3), m = t.shuffle([1, 2, -1, -2, 3]);
          if (S.rank([u, w]) < 2) continue;
          const cs = t.shuffle([u.map(v => v * m[0] + 0), u.map(v => v * m[1] + 0), u.map(v => v * m[2] + 0), w]);
          M = [0, 1, 2].map(i => cs.map(c => c[i])); r = 2;
          if (M.some(x => isZero(x))) continue;
        }
        const [p, q] = t.perm(4), r1 = S.rank(dropped(M, [p])), r2 = S.rank(dropped(M, [p, q]));
        if (r1 === r && r2 === r && t.r() < 0.5) continue;
        const left = js => [0, 1, 2, 3].filter(j => !js.includes(j));
        const seen = (js, v) => { const N = dropped(M, js), bm = basisMinor(N, v), cs = left(js); return `Columns ${setText(cs)} are left. ${v === 1 ? `The entry in row ${bm.R[0] + 1}, column ${cs[bm.C[0]] + 1}` : `The minor in rows ${setText(bm.R)} and columns ${setText(bm.C.map(j => cs[j]))}`} is ${neg(bm.d)}, not 0${v < Math.min(3, cs.length) ? ', and every larger minor is 0' : ''}: rank ${v}.`; };
        return keypad({
          data: { M, p, q }, prompt: `This matrix has rank ${r}. Column ${p + 1} is dropped: find the rank <i>r</i><sub>1</sub>. Then column ${q + 1} goes too: find the rank <i>r</i><sub>2</sub>.<div class="pair">${mini(M)}</div>`,
          fields: ['r1', 'r2'], answer: [r1, r2],
          hint: 'Each drop keeps the rank if the column is a combination of those still there. Otherwise it costs 1.',
          diagnose: ans => ans[0] !== r1 ? seen([p], r1) : seen([p, q], r2),
          walk: () => [
            { html: `<b>Without column ${p + 1}.</b> ${seen([p], r1)} So column ${p + 1} was ${r1 === r ? 'a combination of the others, and the rank stays' : 'no combination of the others, and the rank falls by 1'}.` },
            { html: `<b>Without column ${q + 1} too.</b> ${seen([p, q], r2)} ${r2 === r1 ? 'The rank stays' : 'The rank falls by 1'}.` }
          ]
        });
      }
    }
  });
  kind({
    id: 'rank-one', sec: '3.1', type: 'gen', name: 'Column times row', levels: 3,
    make(level, seed) {
      const t = tools(seed), an = i => `<i>a</i><sub>${i + 1}</sub>`, bn = j => `<i>b</i><sub>${j + 1}</sub>`, MN = '<i>M</i>', NN = '<i>N</i>';
      const nzV = (n, lim) => { let v; do v = [...Array(n)].map(() => t.nz(-lim, lim)); while (new Set(v.map(Math.abs)).size < 2); return v; };
      const outer = (u, v) => u.map(x => v.map(y => x * y));
      if (level === 0) {
        const u = nzV(3, 3), v = nzV(3, 4), M = outer(u, v), [i, p] = t.perm(3), [j, q] = t.perm(3), l = 3 - i - p, c = 3 - j - q, mm = '<i>m</i>';
        const shown = M.map((r, a2) => r.map((x, b2) => (a2 === i && b2 === j ? KK : a2 === p && b2 === q ? mm : x))), want = [M[i][j], M[p][q]];
        const minorOfK = (a2, b2, name) => `${name}·${par(M[l][c])} − ${par(M[a2][c])}·${par(M[l][b2])} = 0`;
        return keypad({
          data: { M, at: [[i, j], [p, q]] }, prompt: `This matrix has rank 1. Find ${KK} and ${mm}.<div class="pair">${mini(shown)}</div>`,
          fields: ['k', 'm'], answer: want,
          hint: 'In a matrix of rank 1, every row is a multiple of every other row, and every minor of order 2 is 0.',
          diagnose: ans => { const b = ans[0] !== want[0] ? [i, j, KK, ans[0]] : [p, q, mm, ans[1]]; return `With ${b[2]} = ${neg(b[3])}, the minor in rows ${setText([b[0], l].sort())} and columns ${setText([b[1], c].sort())} isn’t 0.`; },
          walk: () => [
            { html: `Rank 1 makes every minor of order 2 equal to 0. Row ${l + 1} and column ${c + 1} are complete, so use them.` },
            { html: `${KK} with row ${l + 1} and column ${c + 1}: ${minorOfK(i, j, KK)}, so ${KK} = ${neg(want[0])}.` },
            { html: `${mm} with row ${l + 1} and column ${c + 1}: ${minorOfK(p, q, mm)}, so ${mm} = ${neg(want[1])}.` }
          ]
        });
      }
      if (level === 1) {
        let u, v, i; do { u = nzV(3, 4); v = nzV(2, 4); i = t.int(0, 2); } while (Math.abs(u[i]) === 1);
        const M = outer(u, v), rest = [0, 1, 2].filter(x => x !== i);
        return keypad({
          data: { M, i, ai: u[i] }, prompt: `Every entry of this matrix is <i>a<sub>ij</sub></i> = <i>a<sub>i</sub>b<sub>j</sub></i>, and ${an(i)} = ${neg(u[i])}. Find the other numbers.<div class="pair">${mini(M)}</div>`,
          fields: rest.map(x => 'a' + (x + 1)).concat(['b1', 'b2']), answer: rest.map(x => u[x]).concat(v),
          hint: `Row ${i + 1} is ${an(i)} times (${bn(0)}, ${bn(1)}). Start there.`,
          diagnose: ans => { const a2 = []; a2[i] = u[i]; rest.forEach((x, n) => { a2[x] = ans[n]; }); for (const x of [0, 1, 2]) for (const j of [0, 1]) if (a2[x] * ans[2 + j] !== M[x][j]) return `Row ${x + 1}, column ${j + 1}: ${par(a2[x])}·${par(ans[2 + j])} = ${neg(a2[x] * ans[2 + j])}, not ${neg(M[x][j])}.`; return ''; },
          walk: () => [
            { html: `Row ${i + 1} is ${neg(u[i])}·(${bn(0)}, ${bn(1)}) = ${vecH(M[i])}, so (${bn(0)}, ${bn(1)}) = ${vecH(v)}.` },
            ...rest.map(x => ({ html: `Row ${x + 1} is ${an(x)}·${vecH(v)} = ${vecH(M[x])}, so ${an(x)} = ${neg(u[x])}.` })),
            { html: 'A matrix of rank 1 is always a column times a row, like this.' }
          ]
        });
      }
      for (;;) { // M − kN has rank 1 for one k only
        const u = nzRow(t, 3, -2, 3), v = nzRow(t, 3, -3, 3), p = nzRow(t, 3, -2, 2), q = nzRow(t, 3, -2, 2), k = t.nz(-5, 5);
        if (S.rank([u, p]) < 2 || S.rank([v, q]) < 2 || isZero(u.slice(0, 2))) continue;
        const N = outer(p, q), M = outer(u, v).map((r, i) => r.map((x, j) => x + k * N[i][j]));
        if (M.flat().some(x => Math.abs(x) > 15) || N.flat().filter(x => x).length < 4) continue;
        const at = x => M.map((r, i) => r.map((y, j) => y - x * N[i][j]));
        const pick = subsets(3, 2).flatMap(R => subsets(3, 2).map(C => ({ R, C }))).filter(({ R, C }) => det(subM([u, p].map(x => R.map(i => x[i])), [0, 1], [0, 1])) * det([v, q].map(x => C.map(j => x[j]))) !== 0);
        const { R, C } = pick[0], f = x => det(subM(at(x), R, C)), one = at(k), lead = one.findIndex(r => !isZero(r)), sub = subM(M, R, C).map((r, i) => r.map((x, j) => { const n = N[R[i]][C[j]]; return n === 0 ? neg(x) : `${x ? neg(x) : ''}${n > 0 ? (x ? ' − ' : '−') : (x ? ' + ' : '')}${Math.abs(n) === 1 ? '' : Math.abs(n)}${KK}`; }));
        if (!subM(N, R, C).flat().some(x => x)) continue;
        return keypad({
          data: { M, N }, prompt: `Take ${KK} times each entry of ${NN} away from the same entry of ${MN}. For which ${KK} does ${MN} − ${KK}${NN} have rank 1?<div class="pair"><span>${MN} =</span>${mini(M)}<span>${NN} =</span>${mini(N)}</div>`,
          fields: ['k'], answer: [k],
          test: ans => { const r = S.rank(at(ans[0])); return ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the minor in rows ${setText(R)} and columns ${setText(C)} is ${neg(f(ans[0]))}, not 0, so the rank is ${r}.` }; },
          hint: `Every minor of order 2 must be 0. Try one: ${NN} has rank 1 itself, so ${KK}² cancels.`,
          walk: () => [
            { html: `Rank 1 needs every minor of order 2 to be 0. Take rows ${setText(R)} and columns ${setText(C)} of ${MN} − ${KK}${NN}:`, board: { n: 2, cells: sub, bars: 'det' } },
            { html: `It is ${kPoly([f(0), f(1) - f(0)])}, which is 0 only for ${KK} = ${neg(k)}. The ${KK}² terms cancel, since the same minor of ${NN} is 0.` },
            { html: `Check the whole matrix: with ${KK} = ${neg(k)} every row is a multiple of ${vecH(prim(one[lead]))}.<div class="pair">${mini(one)}</div>` }
          ]
        });
      }
    }
  });
  concept({
    id: 'c31-some', sec: '3.1', name: 'Some, not any',
    prompt: 'A matrix with 5 columns has rank 3. What does that say about its columns?',
    options: ['Some 3 of them are independent, and any 4 are dependent', 'Any 3 of them are independent', 'The first 3 are independent', 'Any 2 of them are independent'],
    correct: 0, explain: 'The rank is the largest number of independent columns. That promises one such set of 3, not that every set works: two of the columns could even be equal.'
  });
  proofOrder({
    id: 'p31-basis', sec: '3.1', name: 'Why “basis” columns',
    prompt: 'Put the lines in order to prove that the basis columns of a matrix are a basis of the span of its columns.',
    steps: [
      ['Suppose the basis columns were dependent', 'to see what goes wrong'],
      ['Then the basis minor would be 0', 'its columns are parts of these, with the same relation, and dependent columns make a determinant 0'],
      ['It isn’t 0, so the basis columns are independent', 'a basis minor is never 0'],
      ['Every other column is a combination of the basis columns', 'the basis minor theorem'],
      ['The basis columns are a basis of the span of all the columns', 'they are independent, and dropping combinations of them loses nothing']
    ],
    alts: [[0, 1, 2, 3, 4], [3, 0, 1, 2, 4], [0, 3, 1, 2, 4], [0, 1, 3, 2, 4]],
    hint: 'A basis must be independent and must span. Prove the first by supposing the opposite.',
    explain: 'A minor that isn’t 0 makes its columns independent, and the basis minor theorem makes them enough. So the rank is the dimension of the span.'
  });
  const aij = '<i>a<sub>ij</sub></i>', aI = '<i>a<sub>i</sub></i>', bJ = '<i>b<sub>j</sub></i>', rowPn = 'row <i>p</i>', rowIn = 'row <i>i</i>', b1n = '(<i>b</i><sub>1</sub>, …, <i>b<sub>n</sub></i>)';
  proofOrder({
    id: 'p31-rank-one', sec: '3.1', name: 'Rank 1 is a product',
    prompt: `Put the lines in order to prove that a matrix of rank 1 has entries ${aij} = ${aI}${bJ}.`,
    steps: [
      ['Some row, say row <i>p</i>, isn’t all zeros', 'the rank is 1, not 0'],
      [`Each ${rowIn} is a number ${aI} times ${rowPn}`, `with rank 1, ${rowIn} and ${rowPn} are dependent, and ${rowPn} isn’t 0`],
      [`Write ${rowPn} as ${b1n}`, 'a name for its entries'],
      [`R${rowIn.slice(1)} is ${aI}${b1n}`, `${aI} times ${rowPn}`],
      [`${aij} = ${aI}${bJ}`, `entry <i>j</i> of ${rowIn}`]
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4]],
    hint: 'Pick one row that isn’t 0. What do all the others look like?',
    explain: `Rank 1 leaves room for only one independent row. Its entries are the ${bJ}, and the multiples are the ${aI}.`
  });
  kind({
    id: 'b31-minors', sec: '3.1', type: 'boss', name: 'A matrix from its minors', levels: 1,
    make(level, seed) {
      const t = tools(seed), P = t.pick([1, -1, 2, -2, 3]), g = t.nz(-3, 3), R = -g * P, Q = t.nz(-6, 6), names = ['<i>P</i>', '<i>Q</i>', '<i>R</i>'], want = [P, Q, R];
      const sol = [1, 0, g, 0, P, Q], pairs = [[0, 1], [0, 2], [1, 2]], ms = v => pairs.map(([i, j]) => v[i] * v[3 + j] - v[j] * v[3 + i]);
      const e = (i, j) => `<i>a</i><sub>${i}${j}</sub>`, sym = [[e(1, 1), e(1, 2), e(1, 3)], [e(2, 1), e(2, 2), e(2, 3)]];
      return keypad({
        data: { want }, prompt: `Find a 2 × 3 matrix with these minors, in whole numbers:${cases([['Columns 1, 2', neg(P)], ['Columns 1, 3', neg(Q)], ['Columns 2, 3', neg(R)]])}<div class="pair">${mini(sym, true)}</div>`,
        fields: ['a11', 'a12', 'a13', 'a21', 'a22', 'a23'], answer: sol, answerHTML: `rows ${vecH(sol.slice(0, 3))} and ${vecH(sol.slice(3))}, among others`,
        test: ans => { const m = ms(ans), i = m.findIndex((v, n) => v !== want[n]); return i < 0 ? { ok: true, why: '' } : { ok: false, why: `The minor in columns ${setText(pairs[i])} is ${par(ans[pairs[i][0]])}·${par(ans[3 + pairs[i][1]])} − ${par(ans[pairs[i][1]])}·${par(ans[3 + pairs[i][0]])} = ${neg(m[i])}, not ${neg(want[i])}.` }; },
        hint: 'Many matrices work. Start simply: let the first column be 1, 0 and let the first row be 1, 0, and one more number.',
        walk: () => [
          { html: `There is room to choose. Take ${e(1, 1)} = 1, ${e(2, 1)} = 0 and ${e(1, 2)} = 0.` },
          { html: `Columns 1, 2: 1·${e(2, 2)} − 0·0 = ${neg(P)}, so ${e(2, 2)} = ${neg(P)}. Columns 1, 3: 1·${e(2, 3)} − ${e(1, 3)}·0 = ${neg(Q)}, so ${e(2, 3)} = ${neg(Q)}.` },
          { html: `Columns 2, 3: 0·${par(Q)} − ${e(1, 3)}·${par(P)} = ${neg(R)}, so ${e(1, 3)} = ${neg(g)}.` },
          { html: `One matrix that works:<div class="pair">${mini([sol.slice(0, 3), sol.slice(3)])}</div>` }
        ]
      });
    }
  });
  kind({
    id: 'b31-replace', sec: '3.1', type: 'boss', name: 'New columns', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let m, n, r, c, hi;
      do { m = t.int(4, 8); n = t.int(4, 8); r = t.int(2, Math.min(m, n) - 1); c = t.int(1, 4); hi = Math.min(m, n, r + c); } while (c > r || c >= n);
      const lim = hi === r + c ? `${r} + ${c} = ${r + c}` : `${hi}, the number of ${m === hi ? 'rows' : 'columns'}, since ${r} + ${c} = ${r + c} is too many`;
      return keypad({
        data: { m, n, r, c }, prompt: `A ${m} × ${n} matrix (${m} rows, ${n} columns) has rank ${r}. Then ${c === 1 ? 'one of its columns is replaced by a new one' : `${c} of its columns are replaced by new ones`}. Find the least rank <i>r</i><sub>1</sub> and the greatest rank <i>r</i><sub>2</sub> the new matrix could have.`,
        fields: ['r1', 'r2'], answer: [r - c, hi],
        hint: 'Take the old columns out first, then put the new ones in. How much can each single column change the rank?',
        diagnose: ans => ans[0] !== r - c ? `Taking out a column lowers the rank by at most 1, so ${plural(c, 'column')} can lower it by ${c}, and new columns of zeros add nothing.` : hi < r + c ? `The rank can’t pass the smaller of ${m} and ${n}.` : `If the old columns weren’t needed, taking them out costs nothing, and each new one can add 1.`,
        walk: () => [
          { html: `<b>Least.</b> Taking out a column lowers the rank by 1 at most. If every old column was needed, the rank falls to ${r} − ${c} = ${r - c}, and columns of zeros keep it there.` },
          { html: `<b>Greatest.</b> Adding a column raises the rank by 1 at most. If the old columns weren’t needed, the rank can reach ${lim}.` },
          { html: `So the rank lies between ${r - c} and ${hi}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §3.2 Nontrivial compatibility of a homogeneous linear system
  // =====================================================================
  const homog = A => sys(A, A.map(() => 0));
  const homogK = A => `<div class="sys">${A.map(r => `<div>${linH(r)} = 0</div>`).join('')}</div>`;
  // One homogeneous system of a given sort, with whether it has a nontrivial solution and why.
  function homogOf(t, sort) {
    for (;;) {
      if (sort === 'dep2') {
        const u = nzRow(t, 2, -4, 4), p = t.nz(-2, 2), q = t.nz(-3, 3);
        if (p === q || u.some(v => v === 0)) continue;
        const A = [u.map(v => p * v), u.map(v => q * v)];
        return { A, nt: 1, why: `<i>D</i> = ${par(A[0][0])}·${par(A[1][1])} − ${par(A[0][1])}·${par(A[1][0])} = 0, so the rank is 1, less than 2 unknowns` };
      }
      if (sort === 'ind2') {
        const A = [nzRow(t, 2, -4, 4), nzRow(t, 2, -4, 4)], d = det(A);
        if (d === 0 || A.flat().filter(v => v).length < 3) continue;
        return { A, nt: 0, why: `<i>D</i> = ${par(A[0][0])}·${par(A[1][1])} − ${par(A[0][1])}·${par(A[1][0])} = ${neg(d)}, not 0, so the rank is 2 and only zeros solve it` };
      }
      if (sort === 'dep3') {
        const { rows } = rankRows(t, 3, 3, 2, -3, 3), A = rows.map(x => x.v), at = baseAt(rows), i = rows.findIndex(x => x.how);
        return { A, nt: 1, why: `equation ${i + 1} is ${lineCombo(rows[i].how.map((c, j) => [c, at[j]]), 'equation')}, so <i>D</i> = 0 and the rank is less than 3` };
      }
      if (sort === 'ind3') {
        const A = [0, 1, 2].map(() => nzRow(t, 3, -3, 3)), d = det(A);
        if (d === 0) continue;
        return { A, nt: 0, why: `<i>D</i> = ${neg(d)}, not 0, so the rank is 3 and only zeros solve it` };
      }
      if (sort === 'fewer') return { A: [nzRow(t, 3, -3, 3), nzRow(t, 3, -3, 3)], nt: 1, why: 'two equations in three unknowns: the rank is at most 2, less than 3' };
      if (sort === 'same') {
        const A = [nzRow(t, 3, -3, 3), nzRow(t, 3, -3, 3)];
        return { A: t.shuffle([A[0], A[1], A[0].slice()]), nt: 1, why: 'two equations are the same, so <i>D</i> = 0 and the rank is less than 3' };
      }
    }
  }
  kind({
    id: 'nontrivial-or-not', sec: '3.2', type: 'gen', name: 'Only zeros?', levels: 3,
    make(level, seed) {
      const t = tools(seed), pool = [['dep2', 'ind2'], ['dep3', 'ind3'], ['fewer', 'same', 'dep3', 'ind3', 'ind2']][level];
      let sets;
      do sets = [0, 1, 2, 3].map(() => homogOf(t, t.pick(pool)));
      while (!sets.some(x => x.nt) || sets.every(x => x.nt) || new Set(sets.map(x => JSON.stringify(x.A))).size < 4);
      const first = x => eq(x.A[0], 0);
      return choice({
        prompt: 'Which systems have a solution other than all zeros? Pick every one.', multi: true, fixed: true,
        options: sets.map(x => homog(x.A)), correct: sets.map((x, i) => (x.nt ? i : -1)).filter(i => i >= 0), data: { sets },
        diagnose: p => { const bad = sets.find((x, i) => !x.nt && p.includes(i)), miss = sets.find((x, i) => x.nt && !p.includes(i)); const x = bad || miss; return x ? `The system starting ${first(x)}: ${x.nt ? 'another solution' : 'only zeros'}, since ${x.why}.` : ''; },
        hint: `A homogeneous system has another solution exactly when its rank is less than the number of unknowns.${level === 2 ? ' Some need no determinant.' : ''}`,
        walk: () => sets.map(x => ({ html: `<b>${first(x)}, …</b>: ${x.nt ? 'another solution' : 'only zeros'}, since ${x.why}.` }))
      }, seed);
    }
  });

  kind({
    id: 'homog-k', sec: '3.2', type: 'gen', name: 'Find k for another solution', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // the solution itself, with x₃ = 1
        for (;;) {
          const p = t.int(-3, 3), q = t.int(-3, 3), sol = [p, q, 1];
          if (p === 0 && q === 0) continue;
          const mk = () => { const a = t.int(-3, 3), b = t.int(-3, 3); return [a, b, -(a * p + b * q)]; };
          const r1 = mk(), r2 = mk(), c = [t.nz(-2, 2), t.nz(-2, 2)], A = t.shuffle([r1, r2, lcV(c, [r1, r2])]);
          if (S.rank(A) !== 2 || A.flat().some(v => Math.abs(v) > 12) || A.some(r => r.filter(v => v).length < 2)) continue;
          const pair = subsets(3, 2).find(([i, j]) => det(subM(A, [i, j], [0, 1])) !== 0), [i, j] = pair, D = det(subM(A, pair, [0, 1]));
          const rhs = [-A[i][2], -A[j][2]];
          return keypad({
            data: { A, sol }, prompt: `This system has a solution other than all zeros. Find the one with ${X(2)} = 1.${homog(A)}`,
            fields: ['x1', 'x2'], answer: [p, q], answerHTML: `(${X(0)}, ${X(1)}, ${X(2)}) = ${vecH(sol)}`,
            hint: `Put ${X(2)} = 1, and solve two of the equations for ${X(0)} and ${X(1)}.`,
            diagnose: ans => { const w = [ans[0], ans[1], 1], e = A.findIndex(r => dot(r, w) !== 0); return e < 0 ? '' : `Equation ${e + 1} gives ${A[e].map((a, k) => `${par(a)}·${par(w[k])}`).join(' + ')} = ${neg(dot(A[e], w))}, not 0.`; },
            walk: () => [
              { html: `Put ${X(2)} = 1 into equations ${i + 1} and ${j + 1}:${sys([A[i].slice(0, 2), A[j].slice(0, 2)], rhs)}` },
              { html: `Cramer’s rule: <i>D</i> = ${neg(D)}, so ${X(0)} = ${neg(rhs[0] * A[j][1] - A[i][1] * rhs[1])}/${par(D)} = ${neg(p)} and ${X(1)} = ${neg(A[i][0] * rhs[1] - rhs[0] * A[j][0])}/${par(D)} = ${neg(q)}.` },
              { html: `The other equation agrees, since it is a combination of these two. So ${vecH(sol)}, and every multiple of it, solves the system.` }
            ]
          });
        }
      }
      for (;;) {
        let A, i, js;
        if (level === 0) {
          const u = [t.nz(-4, 4), t.nz(-4, 4)], m = t.nz(-3, 3);
          A = t.shuffle([u, u.map(v => m * v)]); i = t.int(0, 1); js = [t.int(0, 1)];
        } else { // k twice in one row: that row must be a combination of the other two
          const { rows } = rankRows(t, 3, 3, 2, -3, 3);
          A = rows.map(x => x.v.slice()); i = rows.findIndex(x => x.how);
          js = subsets(3, 2).find(([a, b]) => A[i][a] === A[i][b]);
          if (!js) continue;
        }
        const k = A[i][js[0]], at = v => A.map((r, a) => r.map((x, b) => (a === i && js.includes(b) ? v : x)));
        const D0 = det(at(0)), Dc = det(at(1)) - D0;
        if (Dc === 0 || k === 0 || Math.abs(k) > 12) continue;
        const shown = A.map((r, a) => r.map((x, b) => (a === i && js.includes(b) ? KK : x)));
        return keypad({
          data: { A, i, js }, prompt: `For which ${KK} does this system have a solution other than all zeros?${homogK(shown)}`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, <i>D</i> = ${neg(det(at(ans[0])))}, not 0: the rank is ${A.length}, so only all zeros solves it.` },
          hint: `With as many equations as unknowns, another solution exists exactly when <i>D</i> = 0.${level ? ` ${KK} sits in one row, so <i>D</i> is linear in ${KK}.` : ''}`,
          walk: () => [
            { html: `Another solution exists exactly when the rank is below ${A.length}, so when <i>D</i> = 0.`, board: { n: A.length, cells: shown.map(r => r.map(cell)), bars: 'det' } },
            { html: `With ${KK} = 0, <i>D</i> = ${neg(D0)}, and each step up in ${KK} adds ${neg(Dc)}: <i>D</i> = ${kPoly([D0, Dc])}. <i>D</i> = 0 gives ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c32-fewer', sec: '3.2', name: 'Fewer equations',
    prompt: '2 equations, 3 unknowns, every constant term 0. Must the system have a solution other than all zeros?',
    options: ['Yes: its rank is at most 2, less than 3 unknowns', 'No: it depends on the coefficients', 'Only if the two equations are the same', 'No: all zeros is the only one'],
    correct: 0, explain: 'The rank is at most the number of equations, 2. With 3 unknowns that leaves a column outside the basis minor, which gives another solution.'
  });
  concept({
    id: 'c32-square', sec: '3.2', name: 'When D isn’t 0',
    prompt: '<i>n</i> equations, <i>n</i> unknowns, every constant term 0, and <i>D</i> ≠ 0. What are the solutions?',
    options: ['Only all zeros', 'Infinitely many', 'None', 'Exactly <i>n</i>'],
    correct: 0, explain: '<i>D</i> ≠ 0 means rank <i>n</i>, not less than <i>n</i>, so there is no other solution. Cramer’s rule agrees: each unknown is a determinant with a zero column, over <i>D</i>.'
  });
  concept({
    id: 'c32-multiple', sec: '3.2', name: 'Multiples of a solution',
    prompt: `${bv('x')} is a nontrivial solution of a homogeneous system. Is 5${bv('x')} one too?`,
    options: ['Yes: each left side gets multiplied by 5, and 5·0 = 0', 'No: 5' + bv('x') + ' changes the constant terms', 'Only if 5 is one of the coefficients', 'Only if <i>D</i> ≠ 0'],
    correct: 0, explain: 'Each left side is a combination of the unknowns. Multiply every unknown by 5 and the left side is multiplied by 5, and 5·0 = 0.'
  });
  proofNext({
    id: 'p32-fewer', sec: '3.2', name: 'Fewer equations than unknowns',
    prompt: `Claim: a homogeneous system of <i>m</i> equations in <i>n</i> &gt; <i>m</i> unknowns has a nontrivial solution. So far:${sofar([
      ['The rank <i>r</i> is at most <i>m</i>', 'a minor has at most <i>m</i> rows'],
      ['<i>r</i> ≤ <i>m</i> &lt; <i>n</i>', 'there are fewer equations than unknowns'],
      [`Some column ${bv('a')}<sub><i>j</i></sub> lies outside the basis minor`, 'the basis minor uses only <i>r</i> &lt; <i>n</i> columns']])}Which line comes next?`,
    options: [
      [`${bv('a')}<sub><i>j</i></sub> is a combination of the basis columns`, 'the basis minor theorem'],
      [`${bv('a')}<sub><i>j</i></sub> is the zero column`, 'it lies outside the basis minor'],
      ['All zeros is a solution', 'every constant term is 0']
    ], correct: 0, hint: 'What do you know about a column outside the basis minor?',
    explain: 'A column outside the basis minor needn’t be 0: it is a combination of the basis columns. Moving it to the other side, with coefficient −1, gives a nontrivial solution.'
  });
  kind({
    id: 'b32-lambda', sec: '3.2', type: 'boss', name: 'Two values of λ', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const a = t.int(-3, 4), c = t.int(-3, 4), b = t.nz(-3, 3), disc = (a - c) ** 2 + 4 * b * b, s = Math.round(Math.sqrt(disc));
        if (s * s !== disc || (a + c + s) % 2) continue;
        const l1 = (a + c - s) / 2, l2 = (a + c + s) / 2, D = v => (a - v) * (c - v) - b * b, L = 'λ';
        const lamT = d => (d === 0 ? `−${L}` : `(${neg(d)} − ${L})`), bT = (v, lead) => (lead ? (v === 1 ? '' : v === -1 ? '−' : neg(v)) : `${v < 0 ? ' − ' : ' + '}${Math.abs(v) === 1 ? '' : Math.abs(v)}`);
        const fac = r => `(${L} ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
        return keypad({
          data: { a, b, c, roots: [l1, l2] }, prompt: `For which two values of ${L} does this system have a solution other than all zeros?<div class="sys"><div>${lamT(a)}${X(0)}${bT(b)}${X(1)} = 0</div><div>${bT(b, true)}${X(0)} + ${lamT(c)}${X(1)} = 0</div></div>`,
          fields: ['l1', 'l2'], answer: [l1, l2], answerHTML: `${L} = ${neg(l1)} or ${L} = ${neg(l2)}`,
          test: twoRoots([l1, l2], v => `With ${L} = ${neg(v)}, <i>D</i> = ${neg(D(v))}, not 0: only all zeros solves it.`),
          hint: `Another solution exists exactly when <i>D</i> = 0. <i>D</i> is a quadratic in ${L}.`,
          walk: () => [
            { html: `Another solution exists exactly when <i>D</i> = 0:${show(`<i>D</i> = ${lamT(a)}${lamT(c)} − ${par(b)}² = ${polyH([a * c - b * b, -(a + c), 1], L)}`)}` },
            { html: `${polyH([a * c - b * b, -(a + c), 1], L)} = ${l1 === 0 ? L : fac(l1)}${l2 === 0 ? L : fac(l2)}, which is 0 for ${L} = ${neg(l1)} and ${L} = ${neg(l2)}.` }
          ]
        });
      }
    }
  });

  // Filling out §3.2: solutions from minors and cofactors, and systems with more equations than unknowns.
  const solFields = n => [...Array(n)].map((_, j) => 'x' + (j + 1));
  // A typed solution of a homogeneous system: any one but all zeros.
  const homTest = A => ans => isZero(ans) ? { ok: false, why: 'All zeros always solves it. Find another solution.' } : mulMV(A, ans).every(v => v === 0) ? { ok: true, why: '' } : { ok: false, why: failingEq(A, A.map(() => 0), ans) };
  const twoByTwoH = (p, q, r, s) => `${par(p)}·${par(s)} − ${par(q)}·${par(r)}`;
  // The cofactors of row i of a 3 × 3 matrix, each said with its sign and its minor.
  function cofRow(A, i) {
    const R = [0, 1, 2].filter(r => r !== i), c = [0, 1, 2].map(j => cofSign(i, j) * det(minorOf(A, i, j)));
    const line = j => { const C = [0, 1, 2].filter(x => x !== j); return `<div>${X(j)} = ${cofSign(i, j) < 0 ? '−(' : ''}${twoByTwoH(A[R[0]][C[0]], A[R[0]][C[1]], A[R[1]][C[0]], A[R[1]][C[1]])}${cofSign(i, j) < 0 ? ')' : ''} = ${neg(c[j])}</div>`; };
    return { c, html: `<div class="sys">${[0, 1, 2].map(line).join('')}</div>` };
  }
  kind({
    id: 'cofactor-solution', sec: '3.2', type: 'gen', name: 'A solution from minors', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const A = [nzRow(t, 3, -3, 4), nzRow(t, 3, -3, 4)], w = cross(A[0], A[1]).map(v => v + 0);
          if (S.rank(A) < 2 || w.filter(v => v).length < 2 || w.some(v => Math.abs(v) > 20)) continue;
          const all = [[0, 0, 0], ...A], cf = cofRow(all, 0);
          return keypad({
            data: { A }, prompt: `Find a solution of this system other than all zeros, in whole numbers.${homog(A)}`,
            fields: solFields(3), answer: w, answerHTML: `${vecH(w)}, or any multiple but 0`, test: homTest(A),
            hint: 'Cover each column of the coefficients in turn, and take the minor that is left. The signs go +, −, +.',
            walk: () => [
              { html: `The coefficients are two rows. Cover column 1, then 2, then 3, with signs +, −, +:<div class="pair">${mini(A)}</div>${cf.html}` },
              { html: `So ${vecH(w)} solves it. Check equation 1: ${A[0].map((a1, j) => `${par(a1)}·${par(w[j])}`).join(' + ')} = 0.` },
              { html: `Every multiple solves it too${prim(w).join() !== w.join() ? `, such as the smaller ${vecH(prim(w))}` : ''}.` }
            ]
          });
        }
        const { rows } = rankRows(t, 3, 3, 2, -3, 3), A = rows.map(x => x.v), w = prim(cross(...subsets(3, 2).map(([a1, b1]) => [A[a1], A[b1]]).find(p => S.rank(p) === 2)));
        if (w.filter(v => v).length < 2 || w.some(v => Math.abs(v) > 12)) continue;
        const i = [0, 1, 2].find(r => !isZero(cofRow(A, r).c)), cf = cofRow(A, i), c = cf.c.map(v => v + 0);
        if (level === 1) return keypad({
          data: { A }, prompt: `Here <i>D</i> = 0, so there are solutions other than all zeros. Find one, in whole numbers.${homog(A)}`,
          fields: solFields(3), answer: c, answerHTML: `${vecH(c)}, or any multiple but 0`, test: homTest(A),
          hint: 'When <i>D</i> = 0, the cofactors of any row solve the system, unless they are all 0.',
          walk: () => [
            { html: `The cofactors of row ${i + 1}, the minors without row ${i + 1} and with the signs of that row:<div class="pair">${mini(A)}</div>${cf.html}` },
            { html: `In equation ${i + 1} they give row ${i + 1} times its own cofactors, which is <i>D</i> = 0. In the others they give a row times another row’s cofactors, always 0.` },
            { html: `So ${vecH(c)} is a solution, and so is every multiple${c.join() !== w.join() ? `, such as ${vecH(w)}` : ''}.` }
          ]
        });
        // k in one place: first D = 0 gives k, then the solution
        const r = t.int(0, 2), col = t.int(0, 2), cof = cofSign(r, col) * det(minorOf(A, r, col)), k = A[r][col];
        if (cof === 0 || k === 0) continue;
        const at = v => A.map((x, a1) => x.map((y, b1) => (a1 === r && b1 === col ? v : y))), shown = at(KK), D0 = det(at(0)), cr = cofRow(A, r);
        const other = A.findIndex((_, a1) => a1 !== r);
        return keypad({
          data: { A, r, col }, prompt: `For one ${KK} this system has solutions other than all zeros. Find ${KK}, and one such solution in whole numbers.${homogK(shown)}`,
          fields: ['k'].concat(solFields(3)), answer: [k, ...cr.c.map(v => v + 0)], answerHTML: `${KK} = ${neg(k)}, and ${vecH(w)} or any multiple but 0`,
          test: ans => ans[0] !== k ? { ok: false, why: `With ${KK} = ${neg(ans[0])}, <i>D</i> = ${neg(det(at(ans[0])))}, not 0: only all zeros solves it.` } : homTest(A)(ans.slice(1)),
          hint: `Expand <i>D</i> along row ${r + 1}, where ${KK} is. Its cofactors don’t hold ${KK}, and they are a solution too.`,
          walk: () => [
            { html: `The cofactors of row ${r + 1}, where ${KK} is, don’t depend on ${KK}:<div class="pair">${mini(shown)}</div>${cr.html}` },
            { html: `<i>D</i> is row ${r + 1} times these: <i>D</i> = ${kPoly([D0, cof])}. <i>D</i> = 0 gives ${KK} = ${neg(k)}.` },
            { html: `With <i>D</i> = 0 the same cofactors solve the system: ${vecH(cr.c)}, and every multiple. Check equation ${other + 1}: ${A[other].map((a1, j) => `${par(a1)}·${par(cr.c[j])}`).join(' + ')} = 0.` }
          ]
        });
      }
    }
  });
  kind({
    id: 'tall-system', sec: '3.2', type: 'gen', name: 'More equations than unknowns', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const one = ok => { for (;;) {
          const u = [t.nz(-3, 3), t.nz(-3, 3)], ms = t.shuffle([1, 2, -1, -2, 3, -3]);
          const A = [0, 1, 2].map(i => u.map(v => v * ms[i]));
          if (!ok) { const i = t.int(0, 2); A[i] = t.r() < 0.5 ? [A[i][0], -A[i][1]] : [A[i][0] + t.pick([1, -1]), A[i][1]]; if (A[i][0] === 0 || S.rank(A) < 2) continue; }
          const bad = subsets(3, 2).find(([i, j]) => det([A[i], A[j]]) !== 0);
          return { A, ok, why: ok ? 'every equation is a multiple of the first, so the rank is 1, less than 2' : `the minor in rows ${setText(bad)} is ${neg(det(bad.map(i => A[i])))}, not 0, so the rank is 2 and only zeros solves it` };
        } };
        let sets; do sets = [one(true), one(false), one(t.r() < 0.5), one(t.r() < 0.5)]; while (new Set(sets.map(x => x.A.join())).size < 4);
        sets = t.shuffle(sets); const first = x => eq(x.A[0], 0);
        return choice({
          prompt: 'Which systems have a solution other than all zeros? Pick every one.', multi: true, fixed: true,
          options: sets.map(x => homog(x.A)), correct: sets.map((x, i) => (x.ok ? i : -1)).filter(i => i >= 0), data: { sets },
          diagnose: p => { const x = sets.find((y, i) => y.ok !== p.includes(i)); return x ? `The system starting ${first(x)}: ${x.why}.` : ''; },
          hint: 'With 2 unknowns, one minor of order 2 that isn’t 0 is enough to leave only all zeros.',
          walk: () => sets.map(x => ({ html: `<b>${first(x)}, …</b>: ${x.why}.` }))
        }, seed);
      }
      if (level === 1) for (;;) { // 4 equations in 3 unknowns, k in an equation that must follow from two others
        const { rows } = rankRows(t, 3, 4, 2, -3, 3), A = rows.map(x => x.v), i = t.pick(rows.map((x, j) => (x.how ? j : -1)).filter(j => j >= 0)), kc = t.int(0, 2), k = A[i][kc];
        const base = [0, 1, 2, 3].filter(j => !rows[j].how), keep = [0, 1, 2].filter(c => c !== kc), sub = base.map(j => keep.map(c => A[j][c]));
        if (k === 0 || det(sub) === 0 || new Set(A.map(r => prim(r).join())).size < 4) continue;
        const at = v => A.map((r, a1) => r.map((x, c) => (a1 === i && c === kc ? v : x))), co = rows[i].how, al = baseAt(rows), cs = base.map(j => co[al.indexOf(j)]);
        const rest = [0, 1, 2, 3].find(j => j !== i && !base.includes(j)), rc = base.map(j => rows[rest].how[al.indexOf(j)]), dd = v => det([A[base[0]], A[base[1]], at(v)[i]]);
        return keypad({
          data: { A, i, kc }, prompt: `For which ${KK} does this system have a solution other than all zeros?${homogK(at(KK))}`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the minor in rows ${setText([...base, i].sort())} is ${neg(Math.abs(dd(ans[0])) * Math.sign(det([...base, i].sort().map(j => at(ans[0])[j]))))}, not 0: the rank is 3, so only all zeros solves it.` },
          hint: `The rank must be less than 3, so every minor of order 3 must be 0. Start with the one equation that has no ${KK} and follows from two others.`,
          walk: () => [
            { html: `Another solution needs rank below 3: only two independent equations. Without ${KK}, equation ${rest + 1} = ${lineCombo(rc.map((c, n) => [c, base[n]]), 'equation')}, so equations ${setText(base)} are the two.` },
            { html: `Equation ${i + 1} must be α·equation ${base[0] + 1} + β·equation ${base[1] + 1}. The columns without ${KK}:${entryEqs(sub, ['α', 'β'], keep.map(c => A[i][c]))}so α = ${neg(cs[0])}, β = ${neg(cs[1])}.` },
            { html: `The column of ${KK} then gives ${KK} = ${par(cs[0])}·${par(A[base[0]][kc])} + ${par(cs[1])}·${par(A[base[1]][kc])} = ${neg(k)}.` }
          ]
        });
      }
      for (;;) { // rows (a, k), (k, b) with ab = s², and a third that only k = s allows
        const [a1, b1, s0] = t.pick([[1, 4, 2], [4, 1, 2], [1, 9, 3], [9, 1, 3], [2, 8, 4], [8, 2, 4], [4, 9, 6], [9, 4, 6], [1, 16, 4], [1, 25, 5], [3, 12, 6], [2, 18, 6]]), s = t.pick([1, -1]) * s0;
        const p = prim([a1, s]), m = t.nz(-3, 3), third = p.map(v => v * m), rows = [[a1, KK], [KK, b1], third];
        if (third.some(v => Math.abs(v) > 12) || (third[0] === a1 && third[1] === s)) continue;
        const order = t.perm(3), A = v => order.map(i => rows[i].map(x => (x === KK ? v : x))), D12 = v => a1 * b1 - v * v, D13 = v => a1 * third[1] - v * third[0], at = i => order.indexOf(i) + 1, two = (i, j) => [at(i), at(j)].sort().join(', ');
        return keypad({
          data: { a1, b1, third }, prompt: `For which ${KK} does this system have a solution other than all zeros?${homogK(A(KK))}`,
          fields: ['k'], answer: [s],
          test: ans => ans[0] === s ? { ok: true, why: '' } : { ok: false, why: ans[0] === -s ? `With ${KK} = ${neg(-s)}, equations ${two(0, 1)} are multiples of each other, but equation ${at(2)} isn’t: the rank is 2.` : `With ${KK} = ${neg(ans[0])}, ${a1}·${b1} − ${par(ans[0])}² = ${neg(D12(ans[0]))}, not 0, so the rank is 2 and only all zeros solves it.` },
          hint: 'Two unknowns: all three equations must be multiples of one. One pair gives two values. Then test the third equation.',
          walk: () => [
            { html: `The rank must be 1, so every minor of order 2 must be 0. Equations ${two(0, 1)}: ${a1}·${b1} − ${KK}² = 0, so ${KK} = ${neg(s0)} or ${neg(-s0)}.` },
            { html: `Equation ${at(2)} against equation ${at(0)}: ${a1}·${par(third[1])} − ${KK}·${par(third[0])} = 0, so ${KK} = ${neg(s)} only.` },
            { html: `With ${KK} = ${neg(s)} every equation is a multiple of ${eq(p, 0)}, so there are other solutions, such as ${vecH([p[1], -p[0]])}.` }
          ]
        });
      }
    }
  });
  concept({
    id: 'c32-relation', sec: '3.2', name: 'What a solution says',
    prompt: '(2, −1, 3) solves a homogeneous system in 3 unknowns. What does that say about the columns of its matrix?',
    options: ['2·column 1 − column 2 + 3·column 3 = 0, so they are dependent', 'They are 2, −1 and 3', 'They are independent', 'One of them is all zeros'],
    correct: 0, explain: 'Equation <i>i</i> is entry <i>i</i> of that line. So a solution other than all zeros is the same thing as a relation between the columns.'
  });
  const anc = `${bv('a')}<sub><i>n</i></sub>`, acol = j => `${bv('a')}<sub>${j}</sub>`, xnn = '<i>x<sub>n</sub></i>', cofI = j => `<i>A</i><sub><i>i</i>${j}</sub>`, Ain = '<i>A<sub>in</sub></i>', aRow = (i, j) => `<i>a</i><sub><i>${i}</i>${j}</sub>`, aRn = i => `<i>a<sub>${i}n</sub></i>`;
  proofOrder({
    id: 'p32-columns', sec: '3.2', name: 'Solutions and the rank',
    prompt: 'Put the lines in order to prove that a homogeneous system in <i>n</i> unknowns has another solution than all zeros exactly when its rank <i>r</i> is less than <i>n</i>.',
    steps: [
      [`The system says ${X(0)}${acol(1)} + ⋯ + ${xnn}${anc} = ${ZV}, for the columns of <i>A</i>`, 'equation <i>i</i> is entry <i>i</i> of this'],
      ['Another solution exists exactly when the columns are dependent', `dependent means such a combination gives ${ZV} with some coefficient not 0`],
      ['At most <i>r</i> of the <i>n</i> columns are independent together', 'the rank is the largest number of independent columns'],
      ['The <i>n</i> columns are dependent exactly when <i>r</i> &lt; <i>n</i>', 'all <i>n</i> are independent only when <i>r</i> = <i>n</i>'],
      ['Another solution exists exactly when <i>r</i> &lt; <i>n</i>', 'both say that the columns are dependent']
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4], [0, 2, 3, 1, 4], [2, 0, 1, 3, 4], [2, 0, 3, 1, 4], [2, 3, 0, 1, 4]],
    hint: 'Read the system as one line about columns. When can a combination of columns give 0?',
    explain: 'A solution is a relation between the columns, and the rank says whether all <i>n</i> columns can be free of relations.'
  });
  proofLine({
    id: 'p32-cofactors', sec: '3.2', name: 'Cofactors solve it',
    prompt: `<i>n</i> equations, <i>n</i> unknowns, constants 0, and <i>D</i> = 0. This proof that the cofactors ${cofI(1)}, …, ${Ain} of row <i>i</i> solve the system has one wrong line. Tap it.`,
    lines: [
      [`Put ${X(0)} = ${cofI(1)}, …, ${xnn} = ${Ain}`, 'the values to test'],
      [`Equation <i>i</i> gives ${aRow('i', 1)}${cofI(1)} + ⋯ + ${aRn('i')}${Ain} = <i>D</i>`, '<i>D</i>, expanded along row <i>i</i>'],
      ['= 0', '<i>D</i> = 0 is given'],
      [`Any other equation <i>k</i> gives ${aRow('k', 1)}${cofI(1)} + ⋯ + ${aRn('k')}${Ain} = <i>D</i>`, '<i>D</i>, expanded along row <i>k</i>'],
      ['The cofactors of row <i>i</i> solve the system', 'every equation gives 0']
    ], wrong: 3, hint: 'Which line uses the cofactors of one row with the entries of another?',
    explain: 'Expanding along row <i>k</i> needs the cofactors of row <i>k</i>. A row times another row’s cofactors is always 0: it is the determinant of a matrix with two equal rows.'
  });
  // A formula such as C3H8: its atoms, and how it is written.
  const atomsIn = f => { const out = {}; f.replace(/([A-Z][a-z]?)(\d*)/g, (_, e, n) => { out[e] = (out[e] || 0) + (+n || 1); return ''; }); return out; };
  const chemH = f => f.replace(/(\d+)/g, '<sub>$1</sub>');
  const REACTIONS = [
    ['C3H8 O2', 'CO2 H2O', [1, 5, 3, 4]], ['C2H6 O2', 'CO2 H2O', [2, 7, 4, 6]], ['C2H4 O2', 'CO2 H2O', [1, 3, 2, 2]], ['C2H2 O2', 'CO2 H2O', [2, 5, 4, 2]],
    ['C4H10 O2', 'CO2 H2O', [2, 13, 8, 10]], ['C2H6O O2', 'CO2 H2O', [1, 3, 2, 3]], ['Fe2O3 CO', 'Fe CO2', [1, 3, 2, 3]], ['NH3 O2', 'NO H2O', [4, 5, 4, 6]],
    ['NH3 O2', 'N2 H2O', [4, 3, 2, 6]], ['H2S O2', 'SO2 H2O', [2, 3, 2, 2]], ['Al HCl', 'AlCl3 H2', [2, 6, 2, 3]], ['FeS2 O2', 'Fe2O3 SO2', [4, 11, 2, 8]]
  ];
  kind({
    id: 'b32-balance', sec: '3.2', type: 'boss', name: 'Balance the reaction', levels: 1,
    make(level, seed) {
      const t = tools(seed), [l, r, sol] = t.pick(REACTIONS), L = l.split(' '), R = r.split(' '), fs = L.concat(R), at = fs.map(atomsIn);
      const els = [...new Set(at.flatMap(x => Object.keys(x)))], A = els.map(e => at.map((x, j) => (x[e] || 0) * (j < L.length ? 1 : -1) + 0));
      const side = (xs, o) => xs.map((f, j) => `${X(j + o)} ${chemH(f)}`).join(' + '), full = (xs, o) => xs.map((f, j) => `${sol[j + o] === 1 ? '' : sol[j + o] + ' '}${chemH(f)}`).join(' + ');
      return keypad({
        data: { A, els }, prompt: `Balance this reaction: each element must have as many atoms before as after. Find the smallest positive whole numbers.${show(`${side(L, 0)} →<br>${side(R, L.length)}`)}<p class="note">The small numbers count atoms: ${chemH('H2O')} holds 2 of hydrogen, H, and 1 of oxygen, O.</p>`,
        fields: solFields(fs.length), answer: sol, answerHTML: `${full(L, 0)} → ${full(R, L.length)}`,
        test: ans => {
          if (ans.join() === sol.join()) return { ok: true, why: '' };
          if (isZero(ans)) return { ok: false, why: 'All zeros balances everything, but then nothing reacts.' };
          const i = A.findIndex(row => dot(row, ans) !== 0);
          if (i < 0) return { ok: false, why: ans.some(v => v < 0) ? 'It balances, but amounts must be positive.' : 'It balances, but smaller whole numbers do too: divide out the common factor.' };
          const n = (a1, b1) => fs.slice(a1, b1).reduce((s, _, j) => s + (at[a1 + j][els[i]] || 0) * ans[a1 + j], 0);
          return { ok: false, why: `${els[i]}: ${neg(n(0, L.length))} before, ${neg(n(L.length, fs.length))} after.` };
        },
        hint: 'Write one equation for each element. It is a homogeneous system with more unknowns than its rank.',
        walk: () => [
          { html: `One equation for each element, with what comes after on the left as minus:${cases(els.map((e, i) => [e, eq(A[i], 0)]))}` },
          { html: `The rank is ${S.rank(A)} and there are ${fs.length} unknowns, so every solution is a multiple of one. ${sol[0] === 1 ? `Put ${X(0)} = 1` : `Try ${X(0)} = 1, 2, …: the first that keeps every amount whole is ${X(0)} = ${sol[0]}`}, and the equations give ${fs.slice(1).map((_, j) => `${X(j + 1)} = ${sol[j + 1]}`).join(', ')}.` },
          { html: `These share no factor, so they are the smallest:${show(`${full(L, 0)} → ${full(R, L.length)}`)}` }
        ]
      });
    }
  });
  kind({
    id: 'b32-ring', sec: '3.2', type: 'boss', name: 'Round and back', levels: 1,
    make(level, seed) {
      const t = tools(seed), s = t.pick([2, 3, 4, 5, 6]);
      let cs; // four coefficients whose product is s⁴
      const ds = [...Array(s * s)].map((_, i) => i + 1).filter(d => (s * s) % d === 0 && d <= 12), d1 = t.pick(ds), d2 = t.pick(ds);
      cs = [d1, s * s / d1, d2, s * s / d2];
      if (cs.some(v => v > 12)) cs = [s, s, s, s];
      cs = t.shuffle(cs);
      const D = v => s ** 4 - v ** 4, kX = j => KK + X(j), one = (c, j) => `${c === 1 ? '' : c}${X(j)}`;
      return keypad({
        data: { cs }, prompt: `For which two real numbers ${KK} does this system have a solution other than all zeros?<div class="sys">${cs.map((c, i) => `<div>${one(c, i)} + ${kX((i + 1) % 4)} = 0</div>`).join('')}</div>`,
        fields: ['k1', 'k2'], answer: [s, -s], answerHTML: `${KK} = ${s} or ${KK} = ${neg(-s)}`,
        test: twoRoots([s, -s], v => `With ${KK} = ${neg(v)}, <i>D</i> = ${cs.join('·')} − ${par(v)}<sup>4</sup> = ${neg(D(v))}, not 0: only all zeros solves it.`),
        hint: `Expand <i>D</i> along column 1, where only two entries aren’t 0. Both minors are triangular.`,
        walk: () => [
          { html: 'Another solution exists exactly when <i>D</i> = 0.', board: { n: 4, cells: cs.map((c, i) => cs.map((_, j) => (j === i ? String(c) : j === (i + 1) % 4 ? KK : '0'))), bars: 'det' } },
          { html: `Along column 1 only ${cs[0]} and the ${KK} in row 4 count, and both minors are triangular: ${cs.slice(1).join('·')} and ${KK}<sup>3</sup>. The place in row 4, column 1 has the sign −, so<div class="pair"><span><i>D</i> = ${cs.join('·')} − ${KK}<sup>4</sup> = ${s ** 4} − ${KK}<sup>4</sup></span></div>` },
          { html: `${KK}<sup>4</sup> = ${s ** 4} for ${KK} = ${s} and ${KK} = ${neg(-s)}. With 3 unknowns the sign would be +, and <i>D</i> = 0 would leave only one real ${KK}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §3.3 The compatibility condition for a general linear system
  // =====================================================================
  const aug = (A, b) => A.map((r, i) => r.concat(b[i]));
  // A system of m equations in n unknowns whose A has rank rA, compatible or not; incompatible raises rank B by 1.
  function sysRanks(t, m, n, rA, compat) {
    for (;;) {
      const { rows } = rankRows(t, n, m, rA, -3, 3), A = rows.map(x => x.v.slice()), x0 = [...Array(n)].map(() => t.int(-2, 2));
      const b = mulMV(A, x0);
      if (!compat) b[t.int(0, m - 1)] += t.nz(-3, 3);
      const rB = S.rank(aug(A, b));
      if (rB !== rA + (compat ? 0 : 1) || b.some(v => Math.abs(v) > 15) || columns(A).some(col => col.every(v => v === 0))) continue;
      return { A, b, rA, rB, x0: compat ? x0 : null };
    }
  }
  // The ranks of A and B, said with the minors that show them.
  function ranksWalk(A, b, rA, rB, x0) {
    const B = aug(A, b), mA = basisMinor(A, rA), mB = rB > rA ? basisMinor(B, rB) : null;
    return [
      { html: `<i>B</i> is <i>A</i> with the constant terms as a last column:<div class="pair">${mini(B)}</div>The minor of <i>A</i> in rows ${setText(mA.R)} and columns ${setText(mA.C)} is ${neg(mA.d)}, and ${rA < Math.min(A.length, A[0].length) ? 'every larger minor of <i>A</i> is 0' : `no minor of <i>A</i> is larger`}: rank <i>A</i> = ${rA}.` },
      { html: rB > rA ? `The minor of <i>B</i> in rows ${setText(mB.R)} and columns ${setText(mB.C)} uses the constant column and is ${neg(mB.d)}, not 0: rank <i>B</i> = ${rB}, so the system is incompatible.`
        : `${vecH(x0)} solves the system, so the constant column is a combination of the columns of <i>A</i>, and adds nothing: rank <i>B</i> = ${rB}.` }
    ];
  }
  kind({
    id: 'two-ranks', sec: '3.3', type: 'gen', name: 'Rank of A, rank of B', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) {
        let sets;
        do {
          sets = [0, 1, 2].map(() => { const m = t.pick([2, 3]), rA = t.int(1, m - 1), compat = t.r() < 0.5, s = sysRanks(t, m, 3, rA, compat); return Object.assign(s, { ok: compat, why: `rank <i>A</i> = ${s.rA}, rank <i>B</i> = ${s.rB}` }); });
          const r = nzRow(t, 3, -3, 3), c = t.int(-5, 5), d = t.nz(-3, 3);
          sets.push({ A: [r, r.slice()], b: [c, c + d], ok: false, why: `the same left side can’t equal both ${neg(c)} and ${neg(c + d)}` });
          sets = t.shuffle(sets);
        } while (!sets.some(x => x.ok) || new Set(sets.map(x => JSON.stringify([x.A, x.b]))).size < 4);
        return choice({
          prompt: 'Which systems are compatible? Pick every one.', multi: true, fixed: true,
          options: sets.map(x => sys(x.A, x.b)), correct: sets.map((x, i) => (x.ok ? i : -1)).filter(i => i >= 0), data: { sets },
          diagnose: p => { const x = sets.find((y, i) => !y.ok && p.includes(i)) || sets.find((y, i) => y.ok && !p.includes(i)); return x ? `The system starting ${eq(x.A[0], x.b[0])}: ${x.why}, so it is ${x.ok ? 'compatible' : 'incompatible'}.` : ''; },
          hint: 'Compatible exactly when rank <i>A</i> = rank <i>B</i>. Two equal left sides with different right sides need no minors.',
          walk: () => sets.map(x => ({ html: `<b>${eq(x.A[0], x.b[0])}, …</b>: ${x.why}, so ${x.ok ? 'compatible' : 'incompatible'}.` }))
        }, seed);
      }
      const m = level === 0 ? 2 : 3, n = level === 0 ? t.pick([2, 3]) : t.pick([3, 4]), rA = level === 0 ? t.pick([1, 2]) : t.pick([1, 2, 2, 3]);
      const { A, b, rB, x0 } = sysRanks(t, m, n, rA, rA === m || t.r() < 0.5);
      return keypad({
        data: { A, b }, prompt: `Find the rank of the matrix of coefficients <i>A</i>, and of the augmented matrix <i>B</i>.${sys(A, b)}`,
        fields: ['rA', 'rB'], answer: [rA, rB], answerHTML: `rank <i>A</i> = ${rA}, rank <i>B</i> = ${rB}`,
        hint: '<i>B</i> adds the constant terms as one more column. Its rank is rank <i>A</i> or one more.',
        diagnose: ans => ans[0] !== rA ? `rank <i>A</i> is ${rA}: ${rA < m ? 'some equation’s left side is a combination of the others' : 'the left sides are independent'}.` : rB > rA ? 'The constant terms don’t follow the combination the left sides do, so rank <i>B</i> is one more.' : `${vecH(x0)} solves the system, so the constants add nothing: rank <i>B</i> = rank <i>A</i>.`,
        walk: () => ranksWalk(A, b, rA, rB, x0)
      });
    }
  });

  kind({
    id: 'compat-k', sec: '3.3', type: 'gen', name: 'Find the constant that fits', levels: 3,
    make(level, seed) {
      const t = tools(seed), eqK = (r, c) => `<div>${linH(r)} = ${c}</div>`;
      if (level === 2) { // k on both sides: one k makes D = 0, and then the constants don't fit
        for (;;) {
          const p = t.nz(-3, 3), q = t.int(-3, 3), m = t.nz(-2, 2), c2 = t.int(-4, 4), s = t.int(-4, 4), k0 = m * q;
          if (k0 + s === m * c2 || k0 === 0) continue;
          const D = v => m * p * q - v * p, swap = t.r() < 0.5, rowK = [m * p, KK], rowP = [p, q], cK = kPoly([s, 1]);
          const lines = [eqK(rowK, cK), eqK(rowP, neg(c2))];
          return keypad({
            data: { p, q, m, c2, s }, prompt: `For which ${KK} is this system incompatible?<div class="sys">${(swap ? lines.reverse() : lines).join('')}</div>`,
            fields: ['k'], answer: [k0],
            test: ans => ans[0] === k0 ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, <i>D</i> = ${neg(D(ans[0]))}, not 0: rank <i>A</i> = rank <i>B</i> = 2, and there is exactly one solution.` },
            hint: `If <i>D</i> ≠ 0 the system is compatible. So first find the ${KK} with <i>D</i> = 0, then check the constants.`,
            walk: () => [
              { html: `<i>D</i> = ${par(m * p)}·${par(q)} − ${KK}·${par(p)} = ${kPoly([m * p * q, -p])}, which is 0 only for ${KK} = ${neg(k0)}. Any other ${KK} gives rank <i>A</i> = 2 and one solution.` },
              { html: `At ${KK} = ${neg(k0)} the left side with ${KK} is ${neg(m)} times the other: rank <i>A</i> = 1. Its constant is ${neg(k0 + s)}, but ${neg(m)}·${par(c2)} = ${neg(m * c2)}: they differ, so rank <i>B</i> = 2 and the system is incompatible.` }
            ]
          });
        }
      }
      for (;;) {
        let A, c, i, k, how;
        if (level === 0) {
          const u = [t.nz(-4, 4), t.nz(-4, 4)], m = t.pick([2, 3, -1, -2, -3]), c1 = t.nz(-5, 5);
          i = t.int(0, 1); A = []; c = [];
          A[1 - i] = u; A[i] = u.map(v => m * v); c[1 - i] = neg(c1); c[i] = KK; k = m * c1;
          how = { parts: [[m, 1 - i]], vals: [[m, c1]] };
        } else {
          const b1 = nzRow(t, 3, -3, 3), b2 = nzRow(t, 3, -3, 3), al = t.nz(-2, 2), be = t.nz(-2, 2), c1 = t.int(-5, 5), c2 = t.int(-5, 5);
          if (S.rank([b1, b2]) < 2) continue;
          i = t.int(0, 2); const [j1, j2] = [0, 1, 2].filter(x => x !== i);
          A = []; c = []; A[j1] = b1; A[j2] = b2; A[i] = lcV([al, be], [b1, b2]); c[j1] = neg(c1); c[j2] = neg(c2); c[i] = KK; k = al * c1 + be * c2;
          how = { parts: [[al, j1], [be, j2]], vals: [[al, c1], [be, c2]] };
          if (A[i].every(v => v === 0)) continue;
        }
        if (A.flat().some(v => Math.abs(v) > 12) || Math.abs(k) > 20 || columns(A).some(col => col.every(v => v === 0))) continue;
        const nums = c.map((x, j) => (j === i ? null : how.vals.find((_, q) => how.parts[q][1] === j)[1]));
        const rB = v => S.rank(aug(A, nums.map((x, j) => (j === i ? v : x))));
        return keypad({
          data: { A, i, nums }, prompt: `For which constant ${KK} is this system compatible?<div class="sys">${A.map((r, j) => eqK(r, c[j])).join('')}</div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, rank <i>A</i> = ${A.length - 1} but rank <i>B</i> = ${rB(ans[0])}: incompatible.` },
          hint: `The left side of equation ${i + 1} is a combination of the others. For rank <i>B</i> = rank <i>A</i>, its constant must follow the same combination.`,
          walk: () => [
            { html: `On the left, equation ${i + 1} = ${lineCombo(how.parts, 'equation')}. So rank <i>A</i> = ${A.length - 1}.` },
            { html: `For rank <i>B</i> = ${A.length - 1} too, the constants must follow the same combination: ${KK} = ${how.vals.map(([x, y]) => `${par(x)}·${par(y)}`).join(' + ')} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c33-homog', sec: '3.3', name: 'Homogeneous systems pass',
    prompt: 'By the rank test, why is every homogeneous system compatible?',
    options: ['<i>B</i> is <i>A</i> with a zero column, which can’t raise the rank', 'Its <i>D</i> is always 0', 'It always has more unknowns than equations', 'It isn’t always compatible'],
    correct: 0, explain: 'A minor that uses the zero column is 0, so <i>B</i> has no larger nonzero minor than <i>A</i>: rank <i>B</i> = rank <i>A</i>. And indeed all zeros solves it.'
  });
  concept({
    id: 'c33-square', sec: '3.3', name: 'When D isn’t 0, again',
    prompt: '<i>n</i> equations in <i>n</i> unknowns with <i>D</i> ≠ 0. Why is the system compatible, whatever the constant terms?',
    options: ['rank <i>A</i> = <i>n</i>, and <i>B</i> has only <i>n</i> rows, so rank <i>B</i> = <i>n</i> too', '<i>D</i> ≠ 0 makes the constant terms 0', 'Because it is homogeneous', 'It isn’t: some constants make it incompatible'],
    correct: 0, explain: 'A minor can’t have more rows than <i>B</i> has, so rank <i>B</i> ≤ <i>n</i> = rank <i>A</i>. The ranks are equal, and Cramer’s rule finds the solution.'
  });
  concept({
    id: 'c33-gap', sec: '3.3', name: 'How far apart?',
    prompt: 'Can rank <i>B</i> be rank <i>A</i> + 2?',
    options: ['No: <i>B</i> has one more column, and one column adds at most one independent column', 'Yes, if the constant terms are large', 'Yes, with enough equations', 'Only if <i>A</i> is the zero matrix'],
    correct: 0, explain: 'The rank counts independent columns. <i>B</i> has the columns of <i>A</i> and one more, so at most one more independent column.'
  });
  proofLine({
    id: 'p33-compatible', sec: '3.3', name: 'A solution keeps the rank',
    prompt: 'This proof that a compatible system has rank <i>B</i> = rank <i>A</i> has one wrong line. Tap it.',
    lines: [
      ['<i>c</i><sub>1</sub>, …, <i>c<sub>n</sub></i> solve the system, and rank <i>A</i> = <i>r</i>', 'assumed'],
      [`<i>c</i><sub>1</sub>${bv('a')}<sub>1</sub> + ⋯ + <i>c<sub>n</sub></i>${bv('a')}<sub><i>n</i></sub> = ${bv('b')}`, 'equation <i>i</i> is entry <i>i</i> of this'],
      [`Every column of <i>B</i>, ${bv('b')} too, is a combination of the basis columns of <i>A</i>`, 'the columns of <i>A</i> are, and so is a combination of them'],
      ['Every minor of <i>B</i> of order <i>r</i> + 1 is 0', '<i>B</i> has only one more column than <i>A</i>'],
      ['rank <i>B</i> = <i>r</i> = rank <i>A</i>', 'the basis minor of <i>A</i> is a nonzero minor of <i>B</i> of order <i>r</i>']
    ], wrong: 3, hint: 'One more column could still raise the rank. What actually stops it?',
    explain: 'One extra column can raise the rank, as it does for an incompatible system. What makes those minors 0 is that their columns are combinations of only <i>r</i> columns, so they are dependent.'
  });
  kind({
    id: 'b33-lambda', sec: '3.3', type: 'boss', name: 'Which λ breaks it?', levels: 1,
    make(level, seed) {
      const t = tools(seed), a = t.pick([1, 2, -1]), L = 'λ', hit = t.r() < 0.5 ? -2 * a : a;
      let b;
      if (hit === -2 * a) { const v = t.nz(-4, 4); b = [v, v, v]; }
      else do b = [t.int(-4, 4), t.int(-4, 4)], b.push(-b[0] - b[1]); while (b[0] === b[1] && b[1] === b[2]);
      const rows = [[L, a, a], [a, L, a], [a, a, L]], D = v => (v - a) ** 2 * (v + 2 * a);
      const at = v => rows.map(r => r.map(x => (x === L ? v : x))), fac = r => `(${L} ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
      return keypad({
        data: { a, b, hit }, prompt: `For which ${L} is this system incompatible?<div class="sys">${rows.map((r, i) => `<div>${linH(r)} = ${neg(b[i])}</div>`).join('')}</div>`,
        fields: ['l1'], answer: [hit], answerHTML: `${L} = ${neg(hit)}`,
        test: ans => {
          const v = ans[0];
          if (v === hit) return { ok: true, why: '' };
          if (D(v) !== 0) return { ok: false, why: `With ${L} = ${neg(v)}, <i>D</i> = ${neg(D(v))}, not 0: exactly one solution.` };
          return { ok: false, why: `With ${L} = ${neg(v)}, rank <i>A</i> = rank <i>B</i> = ${S.rank(at(v))}: compatible, with many solutions.` };
        },
        hint: `Only a ${L} with <i>D</i> = 0 can break it. Adding all three rows of <i>D</i> helps factor it.`,
        walk: () => [
          { html: `Add rows 2 and 3 to row 1: every entry becomes ${L} + ${neg(2 * a)}. Take that out and subtract:${show(`<i>D</i> = ${fac(a)}²${fac(-2 * a)}`)}So <i>D</i> ≠ 0, and the system compatible, unless ${L} = ${neg(a)} or ${L} = ${neg(-2 * a)}.` },
          { html: `${L} = ${neg(a)}: every left side is ${neg(a)}(${X(0)} + ${X(1)} + ${X(2)}), so the constants must be equal. They are ${b.map(neg).join(', ')}: ${b[0] === b[1] && b[1] === b[2] ? 'equal, so compatible' : 'not equal, so incompatible'}.` },
          { html: `${L} = ${neg(-2 * a)}: the three left sides add up to 0, so the constants must too. Their sum is ${neg(b[0] + b[1] + b[2])}: ${b[0] + b[1] + b[2] === 0 ? 'compatible' : 'incompatible'}.` },
          { html: `So it is incompatible only for ${L} = ${neg(hit)}.` }
        ]
      });
    }
  });

  // Filling out §3.3: one equation too many, how many solutions, and Fredholm's alternative.
  const rkA = 'rank <i>A</i>', rkB = 'rank <i>B</i>';
  kind({
    id: 'one-too-many', sec: '3.3', type: 'gen', name: 'One equation too many', levels: 3,
    make(level, seed) {
      const t = tools(seed), line = (l, c) => `<div>${l} = ${c}</div>`;
      for (;;) {
        const r1 = [t.nz(-4, 4), t.nz(-4, 4)], r2 = [t.nz(-4, 4), t.nz(-4, 4)], D = det([r1, r2]);
        if (D === 0) continue;
        if (level === 2) { // the constants are letters: b₃ = αb₁ + βb₂
          const al = t.nz(-3, 3), be = t.nz(-3, 3), r3 = lcV([al, be], [r1, r2]), bb = j => `<i>b</i><sub>${j}</sub>`;
          if (r3.some(v => v === 0 || Math.abs(v) > 12)) continue;
          return keypad({
            data: { r1, r2, r3 }, prompt: `This system is compatible exactly when ${bb(3)} = α${bb(1)} + β${bb(2)}. Find α and β.<div class="sys">${[r1, r2, r3].map((r, i) => line(linH(r), bb(i + 1))).join('')}</div>`,
            fields: ['al', 'be'], answer: [al, be], answerHTML: `${bb(3)} = ${lcH([al, be], [bb(1), bb(2)])}`,
            hint: 'Write the third left side as a combination of the first two. The constants must follow the same combination.',
            diagnose: ans => `${par(ans[0])}·${vecH(r1)} + ${par(ans[1])}·${vecH(r2)} = ${vecH(lcV(ans, [r1, r2]))}, not the third left side ${vecH(r3)}.`,
            walk: () => [
              { html: `The first two left sides are independent (<i>D</i> = ${neg(D)}), so the third is a combination of them:${entryEqs([r1, r2], ['α', 'β'], r3)}` },
              { html: `That gives α = ${neg(al)}, β = ${neg(be)}.` },
              { html: `So adding the equations with these multiples gives the third left side, and the right sides must agree:${show(`${bb(3)} = ${lcH([al, be], [bb(1), bb(2)])}`)}Then ${rkB} = ${rkA} = 2.` }
            ]
          });
        }
        const x0 = [t.nz(-4, 4), t.nz(-4, 4)], r3 = [t.nz(-4, 4), t.nz(-4, 4)], b = [r1, r2, r3].map(r => dot(r, x0));
        if (b.some(v => Math.abs(v) > 20) || det([r1, r3]) === 0 || det([r2, r3]) === 0) continue;
        const cr = cramer2([r1, r2], b.slice(0, 2)), pt = vecH(x0);
        if (level === 0) {
          const i = t.int(0, 2), rows = [r1, r2], k = b[2];
          if (k === 0) continue;
          rows.splice(i, 0, r3); const cs = [b[0], b[1]]; cs.splice(i, 0, KK);
          return keypad({
            data: { rows, cs: cs.map(c => (c === KK ? null : c)), i }, prompt: `For which ${KK} is this system compatible?<div class="sys">${rows.map((r, j) => line(linH(r), typeof cs[j] === 'number' ? neg(cs[j]) : cs[j])).join('')}</div>`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `The other two equations have only the solution ${pt}, and it makes the left side of equation ${i + 1} ${neg(k)}, not ${neg(ans[0])}.` },
            hint: `Two equations without ${KK} already settle both unknowns. What does the other one say then?`,
            walk: () => [
              { html: `Solve the two equations without ${KK}.${sys([r1, r2], b.slice(0, 2))}${cr.html}` },
              { html: `A solution of all three must be this one. So ${KK} = ${par(r3[0])}·${par(x0[0])} + ${par(r3[1])}·${par(x0[1])} = ${neg(k)}.` },
              { html: `Any other ${KK} gives ${rkB} = 3, while ${rkA} = 2.` }
            ]
          });
        }
        const c = t.int(0, 1), k = r3[c], o = 1 - c, shown = r3.map((v, j) => (j === c ? KK : v));
        return keypad({
          data: { r1, r2, r3, b, c }, prompt: `Three lines of the plane. For which ${KK} does the third go through the point where the first two meet?<div class="sys">${line(linH(r1), neg(b[0]))}${line(linH(r2), neg(b[1]))}${line(c ? `${linH([r3[0], 0])} + ${KK}${X(1)}` : linH(shown), neg(b[2]))}</div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `The first two meet at ${pt}. There the third left side is ${neg(ans[0] * x0[c] + r3[o] * x0[o])}, not ${neg(b[2])}.` },
          hint: 'Find the point where the first two meet, and put it into the third equation.',
          walk: () => [
            { html: `The first two meet where both equations hold. ${cr.html}` },
            { html: `The third line must hold ${pt}: ${KK}·${par(x0[c])} + ${par(r3[o])}·${par(x0[o])} = ${neg(b[2])}, so ${KK} = ${neg(k)}.` },
            { html: `Then the three equations are compatible: ${rkA} = ${rkB} = 2.` }
          ]
        });
      }
    }
  });
  kind({
    id: 'how-many', sec: '3.3', type: 'gen', name: 'None, one or many', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const one = w => { const n = t.int(2, 6), rA = w === 'one' ? n : w === 'many' ? t.int(1, n - 1) : t.int(1, n), rB = w === 'none' ? rA + 1 : rA; return { n, rA, rB, w, s: `${rkA} = ${rA}, ${rkB} = ${rB}, ${n} unknowns` }; };
        let sets; do sets = ['many', t.pick(['many', 'one']), 'none', t.pick(['one', 'none'])].map(one); while (new Set(sets.map(x => x.s)).size < 4);
        sets = t.shuffle(sets);
        const why = x => x.w === 'none' ? 'the ranks differ, so there is no solution' : x.w === 'one' ? `the ranks agree and equal the ${x.n} unknowns, so there is exactly one solution` : `the ranks agree, and ${x.rA} is less than ${x.n}, so there are infinitely many`;
        return choice({
          prompt: 'Which systems have infinitely many solutions? Pick every one.', multi: true, fixed: true,
          options: sets.map(x => x.s), correct: sets.map((x, i) => (x.w === 'many' ? i : -1)).filter(i => i >= 0), data: { sets },
          diagnose: p => { const x = sets.find((y, i) => (y.w === 'many') !== p.includes(i)); return x ? `${x.s}: ${why(x)}.` : ''; },
          hint: 'Two checks: are the ranks equal, and are they less than the number of unknowns?',
          walk: () => sets.map(x => ({ html: `<b>${x.s}</b>: ${why(x)}.` }))
        }, seed);
      }
      if (level === 1) { // kx₁ + ax₂ = p, ax₁ + kx₂ = ±p
        const a1 = t.nz(-6, 6), p = t.nz(-5, 5), s = t.pick([1, -1]), many = s * a1, none = -many, A = v => [[v, a1], [a1, v]], b = [p, s * p];
        const D = v => v * v - a1 * a1, rows = v => A(v).map((r, i) => eq(r, b[i])).join(' and ');
        return keypad({
          data: { a: a1, b }, prompt: `For which ${KK} has this system no solution (${KK}<sub>1</sub>), and for which infinitely many (${KK}<sub>2</sub>)?<div class="sys"><div>${linH([KK, a1])} = ${neg(b[0])}</div><div>${linH([a1, 0])} + ${KK}${X(1)} = ${neg(b[1])}</div></div>`,
          fields: ['k1', 'k2'], answer: [none, many],
          diagnose: ans => {
            const i = ans[0] !== none ? 0 : 1, v = ans[i];
            return D(v) !== 0 ? `With ${KK} = ${neg(v)}, <i>D</i> = ${par(v)}² − ${par(a1)}² = ${neg(D(v))}, not 0: exactly one solution.` : `With ${KK} = ${neg(v)} the equations are ${rows(v)}: ${v === many ? 'one is a multiple of the other, constants too, so there are infinitely many solutions' : 'the left sides are multiples of each other but the constants don’t follow, so there is none'}.`;
          },
          hint: `<i>D</i> ≠ 0 gives exactly one solution. Find the two values with <i>D</i> = 0 and put each back in.`,
          walk: () => [
            { html: `<i>D</i> = ${KK}² − ${par(a1)}², which is 0 for ${KK} = ${Math.abs(a1)} and ${KK} = ${neg(-Math.abs(a1))}. Any other ${KK} gives exactly one solution.` },
            { html: `${KK} = ${neg(many)}:${sys(A(many), b)}The second equation is ${s === 1 ? 'the same as the first' : '−1 times the first'}, constant too: ${rkA} = ${rkB} = 1, infinitely many.` },
            { html: `${KK} = ${neg(none)}:${sys(A(none), b)}The second left side is ${s === 1 ? '−1 times the first' : 'the same as the first'}, but its constant is ${neg(b[1])}, not ${neg(-b[1])}: ${rkB} = 2, none.` }
          ]
        });
      }
      for (;;) { // k on the left, m on the right
        const { rows } = rankRows(t, 3, 3, 2, -3, 3), A = rows.map(x => x.v), i = rows.findIndex(x => x.how), at0 = baseAt(rows), x0 = [t.int(-2, 3), t.int(-2, 3), t.int(-2, 3)], b = mulMV(A, x0), c = t.int(0, 2), k = A[i][c], m = b[i];
        const base = [0, 1, 2].filter(j => j !== i), co = base.map(j => rows[i].how[at0.indexOf(j)]), keep = [0, 1, 2].filter(j => j !== c), sub = base.map(j => keep.map(h => A[j][h])), ds = det(sub);
        if (k === 0 || m === 0 || ds === 0 || co.some(v => v === 0) || b.some(v => Math.abs(v) > 15)) continue;
        const at = v => A.map((r, j) => r.map((x, h) => (j === i && h === c ? v : x))), mm = '<i>m</i>';
        return keypad({
          data: { A, b, i, c }, prompt: `Find the ${KK} and ${mm} for which this system has infinitely many solutions.<div class="sys">${at(KK).map((r, j) => `<div>${linH(r)} = ${j === i ? mm : neg(b[j])}</div>`).join('')}</div>`,
          fields: ['k', 'm'], answer: [k, m],
          diagnose: ans => ans[0] !== k ? `With ${KK} = ${neg(ans[0])}, <i>D</i> = ${neg(det(at(ans[0])))}, not 0: exactly one solution, whatever ${mm} is.` : `With ${KK} = ${neg(k)} the left sides are dependent, but with ${mm} = ${neg(ans[1])} the constants don’t follow: no solution.`,
          hint: `Equation ${i + 1} must follow from the other two, constant and all.`,
          walk: () => [
            { html: `Infinitely many needs ${rkA} = ${rkB}, less than 3. So equation ${i + 1} = α·equation ${base[0] + 1} + β·equation ${base[1] + 1}. The columns without ${KK}:${entryEqs(sub, ['α', 'β'], keep.map(h => A[i][h]))}give α = ${neg(co[0])}, β = ${neg(co[1])}.` },
            { html: `The column of ${KK}: ${KK} = ${par(co[0])}·${par(A[base[0]][c])} + ${par(co[1])}·${par(A[base[1]][c])} = ${neg(k)}. Any other ${KK} makes <i>D</i> ≠ 0.` },
            { html: `The constants: ${mm} = ${par(co[0])}·${par(b[base[0]])} + ${par(co[1])}·${par(b[base[1]])} = ${neg(m)}. Any other ${mm} gives no solution.` }
          ]
        });
      }
    }
  });
  concept({
    id: 'c33-alternative', sec: '3.3', name: 'One or the other',
    prompt: 'A system of <i>n</i> equations in <i>n</i> unknowns has no solution for some choice of constants. What about the homogeneous system with the same left sides?',
    options: ['It has solutions other than all zeros', 'It has no solution either', 'It has only all zeros', 'It can’t be told'],
    correct: 0, explain: 'If <i>D</i> were not 0, Cramer’s rule would solve it for every choice of constants. So <i>D</i> = 0, the rank is less than <i>n</i>, and the homogeneous system has another solution.'
  });
  proofOrder({
    id: 'p33-converse', sec: '3.3', name: 'Equal ranks are enough',
    prompt: 'Put the lines in order to prove that a system with rank <i>A</i> = rank <i>B</i> is compatible.',
    steps: [
      ['rank <i>A</i> = rank <i>B</i> = <i>r</i>', 'assumed'],
      ['A basis minor of <i>A</i> is a basis minor of <i>B</i> too', 'it is a minor of <i>B</i>, not 0, and of order <i>r</i>'],
      [`The constant column ${bv('b')} is a combination of the basis columns of <i>A</i>`, 'the basis minor theorem, for <i>B</i>'],
      [`${bv('b')} = <i>c</i><sub>1</sub>${acol(1)} + ⋯ + <i>c<sub>n</sub></i>${anc}`, 'give every other column of <i>A</i> the coefficient 0'],
      ['<i>c</i><sub>1</sub>, …, <i>c<sub>n</sub></i> solve the system', 'entry <i>i</i> of this line is equation <i>i</i>']
    ],
    hint: 'Use the basis minor theorem on the larger matrix. What does it say about the last column?',
    explain: 'With equal ranks, the constant column is just another column outside the basis minor. So it is a combination of the basis columns, and the coefficients are a solution.'
  });
  proofOrder({
    id: 'p33-alternative', sec: '3.3', name: 'Fredholm’s alternative',
    prompt: 'Take <i>n</i> equations in <i>n</i> unknowns. Put the lines in order to prove that either every choice of constants gives exactly one solution, or the homogeneous system has another solution than all zeros, never both.',
    steps: [
      ['Either <i>D</i> ≠ 0 or <i>D</i> = 0', '<i>D</i> is a number'],
      ['If <i>D</i> ≠ 0, every choice of constants gives exactly one solution', 'Cramer’s rule'],
      ['If <i>D</i> = 0, the rank is less than <i>n</i>', 'the only minor of order <i>n</i> is <i>D</i>'],
      ['In that case the homogeneous system has another solution', 'its rank is less than its number of unknowns'],
      ['One of the two always happens, and never both', 'with exactly one solution for every choice, constants 0 give only all zeros']
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 3, 1, 4]],
    hint: 'Everything hangs on one number. Split into two cases.',
    explain: '<i>D</i> decides: not 0 gives exactly one solution each time, and 0 gives the homogeneous system more than all zeros.'
  });
  kind({
    id: 'b33-study', sec: '3.3', type: 'boss', name: 'One system for every λ', levels: 1,
    make(level, seed) {
      const t = tools(seed), L = 'λ', s = t.pick([1, -1]), [m0, c0] = t.pick([[-3, 1], [-3, 2], [2, 4], [3, 5], [-4, 2], [-5, 3]]), c = c0 * t.pick([1, -1]), l0 = s * m0;
      // With λ = sμ this is s times the system μ, 1, 1 | sc, scμ, scμ²: solution (−(μ+1), 1, (μ+1)²)·sc/(μ+2).
      const b = v => [c, s * c * v, c * v * v], A = v => [[v, s, s], [s, v, s], [s, s, v]], x = [-(m0 + 1), 1, (m0 + 1) ** 2].map(v => v * s * c / (m0 + 2) + 0), none = -2 * s, many = s;
      const D = v => det(A(v)), co = v => (v === 1 ? '' : v === -1 ? '−' : neg(v)), fac = r => `(${L} ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
      const rhs = [neg(c), `${co(s * c)}${L}`, `${co(c)}${L}²`], sg = s < 0 ? ' − ' : ' + ', f = s < 0 ? '−' : '';
      const lhs = [`${L}${X(0)}${sg}${X(1)}${sg}${X(2)}`, `${f}${X(0)} + ${L}${X(1)}${sg}${X(2)}`, `${f}${X(0)}${sg}${X(1)} + ${L}${X(2)}`];
      return keypad({
        data: { c, s, l0 }, prompt: `Find the ${L}<sub>1</sub> for which this system has no solution, the ${L}<sub>2</sub> for which it has infinitely many, and its solution when ${L} = ${neg(l0)}.<div class="sys">${lhs.map((l, i) => `<div>${l} = ${rhs[i]}</div>`).join('')}</div>`,
        fields: ['l1', 'l2', 'x1', 'x2', 'x3'], answer: [none, many, ...x], answerHTML: `${L}<sub>1</sub> = ${neg(none)}, ${L}<sub>2</sub> = ${neg(many)}, and ${vecH(x)} for ${L} = ${neg(l0)}`,
        diagnose: ans => {
          for (const [i, want] of [[0, none], [1, many]]) if (ans[i] !== want) return D(ans[i]) !== 0 ? `With ${L} = ${neg(ans[i])}, <i>D</i> = ${neg(D(ans[i]))}, not 0: exactly one solution.` : `With ${L} = ${neg(ans[i])}, ${rkA} = ${S.rank(A(ans[i]))} and ${rkB} = ${S.rank(aug(A(ans[i]), b(ans[i])))}: ${i ? 'no solution' : 'infinitely many solutions'}.`;
          return failingEq(A(l0), b(l0), ans.slice(2));
        },
        hint: `Factor <i>D</i> first: ${s > 0 ? 'add all three rows' : 'add all three rows, and look for a common factor'}. Then put each ${L} with <i>D</i> = 0 back in.`,
        walk: () => [
          { html: `Adding the rows of <i>D</i> takes out ${L} ${s > 0 ? '+' : '−'} 2, and subtracting rows gives the rest:${show(`<i>D</i> = ${fac(many)}²${fac(none)}`)}So only ${L} = ${neg(many)} and ${L} = ${neg(none)} need a look.` },
          { html: `${L} = ${neg(many)}:${sys(A(many), b(many))}All three say the same: infinitely many solutions.` },
          { html: `${L} = ${neg(none)}:${sys(A(none), b(none))}The left sides add up to 0, but the constants add up to ${neg(b(none).reduce((p, q) => p + q, 0))}: no solution.` },
          { html: `${L} = ${neg(l0)}:${sys(A(l0), b(l0))}Adding all three: ${kc(l0 + 2 * s)}(${X(0)} + ${X(1)} + ${X(2)}) = ${neg(b(l0).reduce((p, q) => p + q, 0))}, so the sum of the unknowns is ${neg(x[0] + x[1] + x[2])}.` },
          { html: `Take ${s < 0 ? '−1 times ' : ''}that sum from each equation: ${[0, 1, 2].map(i => `${kc(l0 - s)}${X(i)} = ${neg(b(l0)[i] - s * (x[0] + x[1] + x[2]))}`).join(', ')}. So the solution is ${vecH(x)}.` }
        ]
      });
    }
  });
  kind({
    id: 'b33-lines', sec: '3.3', type: 'boss', name: 'Three lines, one point', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let s, c, k, q; // x₁ + kx₂ = q, kx₁ + x₂ = sq, x₁ + sx₂ = c
      do { s = t.pick([1, -1]); c = t.nz(-5, 5); k = t.int(-7, 7); q = s === 1 ? c * (k + 1) / 2 : c * (1 - k) / 2; } while (Math.abs(k) <= 1 || q % 1 || q === 0);
      const flat = s, B = v => [[1, v, q], [v, 1, s * q], [1, s, c]], D = v => det(B(v)), A = v => B(v).map(r => r.slice(0, 2));
      const sum = s === 1 ? `${X(0)} + ${X(1)}` : `${X(0)} − ${X(1)}`, kf = s === 1 ? `(1 + ${KK})` : `(1 − ${KK})`;
      return keypad({
        data: { s, c, q }, prompt: `The determinant of <i>B</i> is 0 for two values of ${KK}. For ${KK}<sub>1</sub> these three lines meet in one point. For ${KK}<sub>2</sub> they only have the same direction. Find both.<div class="sys"><div>${X(0)} + ${KK}${X(1)} = ${neg(q)}</div><div>${KK}${X(0)} + ${X(1)} = ${neg(s * q)}</div><div>${eq([1, s], c)}</div></div>`,
        fields: ['k1', 'k2'], answer: [k, flat],
        diagnose: ans => {
          const i = ans[0] !== k ? 0 : 1, v = ans[i];
          if (D(v) !== 0) return `With ${KK} = ${neg(v)}, det <i>B</i> = ${neg(D(v))}, not 0: ${rkB} = 3.`;
          return i ? `With ${KK} = ${neg(v)} the three lines meet in one point. Which ${KK} gives them one direction?` : `With ${KK} = ${neg(v)} every left side is a multiple of ${sum}, so the lines have one direction and no common point.`;
        },
        hint: `${s === 1 ? 'Add' : 'Subtract'} the first two equations, and compare with the third. And when are the left sides multiples of each other?`,
        walk: () => [
          { html: `${s === 1 ? 'Add' : 'Subtract'} the first two equations: ${kf}(${sum}) = ${neg(2 * q)}. The third says ${sum} = ${neg(c)}.` },
          { html: `In a common point both hold: ${kf}·${par(c)} = ${neg(2 * q)}, so ${KK} = ${neg(k)}. Then <i>D</i> of the first two lines is 1 − ${par(k)}² = ${neg(1 - k * k)}, not 0: they do meet, and ${rkA} = ${rkB} = 2.` },
          { html: `${KK} = ${neg(flat)} makes every left side a multiple of ${sum}:${sys(A(flat), [q, s * q, c])}The first two are one line, and the third is parallel to it. ${rkA} = 1 but ${rkB} = 2: det <i>B</i> = 0, and still no common point.` }
        ]
      });
    }
  });

  // =====================================================================
  // §3.4 The general solution of a linear system
  // =====================================================================
  // An affine expression c₀ + c₁·name₁ + …, such as 2 − 3x₃.
  function affH(c0, cs, names) {
    let s = c0 ? neg(c0) : '';
    cs.forEach((c, j) => {
      if (c === 0) return;
      const k = Math.abs(c) === 1 ? '' : Math.abs(c);
      s += s ? (c < 0 ? ' − ' : ' + ') + k + names[j] : (c < 0 ? '−' : '') + k + names[j];
    });
    return s || '0';
  }
  const addAll = (x0, cs, ys) => x0.map((v, i) => v + cs.reduce((s, c, j) => s + c * ys[j][i], 0));
  /* A system of rank 2 in n unknowns, m equations, whose solutions are whole: x0 + x₃·y₁ + x₄·y₂ + …, where yⱼ has 1 in
     free place j + 2 and 0 in the other free places. Basic unknowns x₁, x₂; the rows are built so that A·yⱼ = 0.
     Two rows are the basis rows (basis, their positions after the shuffle); any others are combinations of them (deps). */
  function freeSystem(t, n, m, homog) {
    for (;;) {
      const ys = [...Array(n - 2)].map((_, j) => { const y = [t.int(-3, 3), t.int(-3, 3)].concat(Array(n - 2).fill(0)); y[2 + j] = 1; return y; });
      const x0 = homog ? Array(n).fill(0) : [t.int(-4, 4), t.int(-4, 4)].concat(Array(n - 2).fill(0));
      const row = () => { const a = t.int(-3, 3), b = t.int(-3, 3); return [a, b].concat(ys.map(y => -(a * y[0] + b * y[1]))); };
      const r1 = row(), r2 = row();
      if (det([r1.slice(0, 2), r2.slice(0, 2)]) === 0) continue;
      const rows = [{ v: r1, src: 0 }, { v: r2, src: 1 }];
      while (rows.length < m) rows.push({ v: lcV([t.nz(-2, 2), t.nz(-2, 2)], [r1, r2]), how: null });
      const order = t.shuffle([...Array(m).keys()]), A = order.map(i => rows[i].v), b = mulMV(A, x0);
      if (A.flat().some(v => Math.abs(v) > 12) || b.some(v => Math.abs(v) > 20) || A.some(r => r.every(v => v === 0))) continue;
      if (columns(A).some(c => c.every(v => v === 0)) || ys.some(y => y[0] === 0 && y[1] === 0) || (!homog && x0[0] === 0 && x0[1] === 0)) continue;
      const basis = [order.indexOf(0), order.indexOf(1)].sort((p, q) => p - q);
      const deps = A.map((r, i) => i).filter(i => !basis.includes(i)).map(i => ({ i, co: comboOf(A[basis[0]], A[basis[1]], A[i]) }));
      return { A, b, x0, ys, basis, deps };
    }
  }
  // The α, β with α·p + β·q = w, for independent p, q: solved in two entries where their minor isn't 0.
  function comboOf(p, q, w) {
    const [a, b] = subsets(p.length, 2).find(([i, j]) => p[i] * q[j] - p[j] * q[i] !== 0), d = p[a] * q[b] - p[b] * q[a];
    return [(w[a] * q[b] - w[b] * q[a]) / d, (p[a] * w[b] - p[b] * w[a]) / d];
  }
  // Where a vector fails a system: "equation 2 gives 5, not 3", or '' if it solves it.
  function eqMiss(A, b, v) {
    const i = A.findIndex((r, k) => dot(r, v) !== b[k]);
    return i < 0 ? '' : `equation ${i + 1} gives ${neg(dot(A[i], v))}, not ${neg(b[i])}`;
  }
  // Cramer's rule on two equations in x₁, x₂, said with the numbers: "x₁ = −6/(−2) = 3 and x₂ = …".
  function cramer2(P, r) {
    const D = det(P), D1 = det([[r[0], P[0][1]], [r[1], P[1][1]]]), D2 = det([[P[0][0], r[0]], [P[1][0], r[1]]]);
    return { x: [D1 / D, D2 / D], html: `Cramer’s rule: <i>D</i> = ${neg(D)}, so ${X(0)} = ${neg(D1)}/${par(D)} = ${neg(D1 / D)} and ${X(1)} = ${neg(D2)}/${par(D)} = ${neg(D2 / D)}.` };
  }
  // The two basis equations, with the free unknowns set and moved to the right.
  function basisAt(A, b, basis, free) {
    const P = basis.map(i => A[i].slice(0, 2)), r = basis.map(i => b[i] - A[i].slice(2).reduce((s, v, j) => s + v * free[j], 0));
    return { P, r, html: sys(P, r) };
  }
  const dropLine = (deps, basis) => `Equation ${deps[0].i + 1} = ${lineCombo([[deps[0].co[0], basis[0]], [deps[0].co[1], basis[1]]], 'equation')}, constants too, so drop it.`;

  kind({
    id: 'free-unknowns', sec: '3.4', type: 'gen', name: 'Choose the free unknowns', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // which pairs can be the basic unknowns: those whose minor isn't 0
        for (;;) {
          const ca = [t.nz(-3, 3), t.int(-3, 3)], cc = [t.int(-3, 3), t.nz(-3, 3)], m1 = t.pick([2, -1, -2, 3]), m2 = t.pick([2, -1, -2, 3]);
          if (ca[0] * cc[1] - ca[1] * cc[0] === 0) continue;
          const place = t.perm(4), cols = [];
          cols[place[0]] = ca; cols[place[1]] = ca.map(v => m1 * v); cols[place[2]] = cc; cols[place[3]] = cc.map(v => m2 * v);
          const A = [0, 1].map(i => cols.map(c => c[i])), x0 = [t.int(-2, 2), t.int(-2, 2), t.int(-2, 2), t.int(-2, 2)], b = mulMV(A, x0);
          if (A.flat().some(v => Math.abs(v) > 12) || A.some(r => r.filter(v => v).length < 3)) continue;
          const pairs = t.shuffle(subsets(4, 2)).slice(0, 4), minor = ([p, q]) => det(subM(A, [0, 1], [p, q]));
          if (!pairs.some(pq => minor(pq) === 0) || !pairs.some(pq => minor(pq) !== 0)) continue;
          const name = ([p, q]) => `${X(p)} and ${X(q)}`;
          const why = pq => `the minor in ${name(pq)} is ${par(A[0][pq[0]])}·${par(A[1][pq[1]])} − ${par(A[0][pq[1]])}·${par(A[1][pq[0]])} = ${neg(minor(pq))}`;
          return choice({
            prompt: 'Which pairs of unknowns can be the basic ones, with the other two free? Pick every one.' + sys(A, b), multi: true, fixed: true,
            options: pairs.map(name), correct: pairs.map((pq, i) => (minor(pq) !== 0 ? i : -1)).filter(i => i >= 0), data: { A, pairs },
            diagnose: p => { const pq = pairs.find((x, i) => (minor(x) !== 0) !== p.includes(i)); return pq ? `${upper(name(pq))}: ${why(pq)}, so they ${minor(pq) ? 'can' : 'can’t'} be basic.` : ''; },
            hint: 'Basic unknowns need a basis minor in their columns: a 2 × 2 minor that isn’t 0.',
            walk: () => [{ html: 'The basic unknowns are the unknowns of a basis minor. The rank is 2, so a pair can be basic exactly when its 2 × 2 minor isn’t 0.' }]
              .concat(pairs.map(pq => ({ html: `<b>${name(pq)}</b>: ${why(pq)}, so ${minor(pq) ? 'they can be basic' : 'they can’t'}.` })))
          }, seed);
        }
      }
      const n = level === 0 ? 3 : 4, { A, b, x0, ys, basis, deps } = freeSystem(t, n, n - 1);
      const free = [...Array(n - 2)].map(() => t.nz(-3, 3)), sol = addAll(x0, free, ys), names = free.map((_, j) => X(j + 2));
      const at = basisAt(A, b, basis, free), cr = cramer2(at.P, at.r), set = free.map((v, j) => `${names[j]} = ${neg(v)}`).join(', ');
      const minorD = det(at.P);
      return keypad({
        data: { A, b, free, sol }, prompt: `${n === 3 ? `Take ${X(2)} as the free unknown.` : `Take ${X(2)} and ${X(3)} as the free unknowns.`} Find the solution with ${set}.${sys(A, b)}`,
        fields: ['x1', 'x2'], answer: sol.slice(0, 2), answerHTML: vecH(sol),
        hint: `${deps.length ? `One equation is a combination of the other two, so it can go. ` : ''}Put in ${set}, move ${n === 3 ? 'it' : 'them'} to the right, and solve for ${X(0)} and ${X(1)}.`,
        diagnose: ans => failingEq(A, b, ans.concat(free)),
        walk: () => [
          { html: `The basic unknowns are those of a basis minor: here ${X(0)}, ${X(1)}, whose minor in equations ${setText(basis)} is ${neg(minorD)}.${deps.length ? ' ' + dropLine(deps, basis) : ''} Move the free ${n === 3 ? 'unknown' : 'unknowns'} to the right.` },
          { html: `With ${set}:${at.html}` },
          { html: `${cr.html} The solution is ${vecH(sol)}.` }
        ]
      });
    }
  });

  kind({
    id: 'general-solution', sec: '3.4', type: 'gen', name: 'The general solution', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: the whole line solves the equation, so find its missing coefficient and constant
        for (;;) {
          const al = t.nz(-4, 4), be = t.nz(-4, 4), y = [t.nz(-3, 3), t.nz(-3, 3), 1], x0 = [t.int(-3, 3), t.int(-3, 3), t.nz(-3, 3)];
          const k = -(al * y[0] + be * y[1]), m = al * x0[0] + be * x0[1] + k * x0[2];
          if (k === 0 || Math.abs(k) > 12 || Math.abs(m) > 30 || m === 0) continue;
          const T = '<i>t</i>', M = '<i>m</i>';
          return keypad({
            data: { al, be, x0, y }, prompt: `Every vector ${vecH(x0)} + ${T}${vecH(y)} solves this equation. Find ${KK} and ${M}.<div class="sys"><div>${linH([al, be, KK])} = ${M}</div></div>`,
            fields: ['k', 'm'], answer: [k, m], answerHTML: `${KK} = ${neg(k)}, ${M} = ${neg(m)}`,
            hint: `At ${T} = 0 the vector ${vecH(x0)} solves it. Each step in ${T} adds ${vecH(y)}, which mustn’t change the left side.`,
            diagnose: ans => ans[0] !== k ? `Each step in ${T} adds ${vecH(y)}, so ${par(al)}·${par(y[0])} + ${par(be)}·${par(y[1])} + ${KK}·1 must be 0: ${KK} = ${neg(k)}.` : `${T} = 0 gives ${vecH(x0)}: ${par(al)}·${par(x0[0])} + ${par(be)}·${par(x0[1])} + ${par(k)}·${par(x0[2])} = ${neg(m)}, not ${neg(ans[1])}.`,
            walk: () => [
              { html: `A general solution is one solution plus solutions of the equation with 0 on the right. So ${vecH(x0)} solves the equation, and ${vecH(y)} solves it with 0 on the right.` },
              { html: `${vecH(y)} with 0 on the right: ${par(al)}·${par(y[0])} + ${par(be)}·${par(y[1])} + ${KK}·1 = 0, so ${KK} = ${neg(k)}.` },
              { html: `${vecH(x0)}: ${M} = ${par(al)}·${par(x0[0])} + ${par(be)}·${par(x0[1])} + ${par(k)}·${par(x0[2])} = ${neg(m)}. The equation is ${linH([al, be, k])} = ${neg(m)}.` }
            ]
          });
        }
      }
      const { A, b, x0, ys, basis } = freeSystem(t, 3, level === 0 ? t.pick([2, 3]) : 2), y = ys[0];
      if (level === 0) { // two solutions given: find a third
        let t1, t2;
        do { t1 = t.int(-2, 2); t2 = t.int(-2, 2); } while (t1 === t2);
        const x = addAll(x0, [t1], ys), x2 = addAll(x0, [t2], ys), d = subV(x, x2), third = addV(x, d);
        const given = v => [x, x2].some(w => w.every((u, i) => u === v[i])), P = `${bv('x')}′`;
        return keypad({
          data: { A, b, x, x2 }, prompt: `${bv('x')} = ${vecH(x)} and ${P} = ${vecH(x2)} both solve this system. Find another solution, in whole numbers.${sys(A, b)}`,
          fields: ['x1', 'x2', 'x3'], answer: third, answerHTML: vecH(third),
          test: ans => given(ans) ? { ok: false, why: 'That is one of the two solutions given. Find a new one.' } : satisfies(A, b, ans) ? { ok: true, why: '' } : { ok: false, why: failingEq(A, b, ans) },
          hint: `${bv('x')} − ${P} solves the system with 0 on the right. Add it to ${bv('x')}.`,
          walk: () => [
            { html: `Two solutions differ by a solution of the homogeneous system, the same left sides with 0 on the right. Adding one of those to a solution gives another solution.` },
            { html: `${bv('x')} − ${P} = ${vecH(d)} gives 0 on every left side. So ${bv('x')} + (${bv('x')} − ${P}) = ${vecH(third)} is a solution.` },
            { html: `Check equation 1: ${A[0].map((a, j) => `${par(a)}·${par(third[j])}`).join(' + ')} = ${neg(dot(A[0], third))} ✓. Any ${bv('x')} + <i>t</i>(${bv('x')} − ${P}) works, too.` }
          ]
        });
      }
      const at0 = basisAt(A, b, basis, [0]), atY = { P: at0.P, r: basis.map(i => -A[i][2]) }, ans = [x0[0], y[0], x0[1], y[1]];
      const shape = `<div class="sys"><div>${X(0)} = <i>a</i> + <i>b</i>${X(2)}</div><div>${X(1)} = <i>c</i> + <i>d</i>${X(2)}</div></div>`;
      return keypad({
        data: { A, b, x0, y }, prompt: `Write the general solution of this system with ${X(2)} free:${sys(A, b)}in this form:${shape}`,
        fields: ['a', 'b', 'c', 'd'], answer: ans, answerHTML: `${X(0)} = ${affH(x0[0], [y[0]], [X(2)])}, ${X(1)} = ${affH(x0[1], [y[1]], [X(2)])}`,
        hint: `Put ${X(2)} = 0 to find <i>a</i> and <i>c</i>. Then <i>b</i>, <i>d</i> are what one step in ${X(2)} adds: (<i>b</i>, <i>d</i>, 1) solves the system with 0 on the right.`,
        diagnose: a2 => { const v = [a2[0], a2[2], 0], w = [a2[1], a2[3], 1], miss = eqMiss(A, b, v); return miss ? `${X(2)} = 0 must give a solution, but for ${vecH(v)} ${miss}.` : `${vecH(w)} must give 0 on every left side, but ${eqMiss(A, A.map(() => 0), w)}.`; },
        walk: () => [
          { html: `The minor in ${X(0)}, ${X(1)} is ${neg(det(at0.P))}, so they are basic. Every solution is one solution plus a solution with 0 on the right: find the one at ${X(2)} = 0, then what one step in ${X(2)} adds.` },
          { html: `${X(2)} = 0:${at0.html}${cramer2(at0.P, at0.r).html}` },
          { html: `${X(2)} = 1, with 0 on the right:${sys(atY.P, atY.r)}${cramer2(atY.P, atY.r).html}` },
          { html: `So ${X(0)} = ${affH(x0[0], [y[0]], [X(2)])} and ${X(1)} = ${affH(x0[1], [y[1]], [X(2)])}: every solution is ${vecH(x0)} + ${X(2)}${vecH(y)}.` }
        ]
      });
    }
  });

  concept({
    id: 'c34-one', sec: '3.4', name: 'Exactly one solution',
    prompt: 'A compatible system in 4 unknowns has exactly one solution. What is the rank of <i>A</i>?',
    options: ['4: no unknown is free', '1', '0', 'It can’t be told'],
    correct: 0, explain: 'Rank <i>r</i> leaves 4 − <i>r</i> free unknowns, and each free unknown gives infinitely many solutions. Exactly one means none is free: <i>r</i> = 4.'
  });
  concept({
    id: 'c34-drop', sec: '3.4', name: 'Dropping an equation',
    prompt: 'In a compatible system, the left side of equation 3 is equation 1 + equation 2. Why can equation 3 be dropped?',
    options: ['Its constant is the sum of theirs too, since rank <i>B</i> = rank <i>A</i>, so every solution of 1 and 2 solves it', 'It can’t: every equation must be kept', 'Only if its constant is 0', 'Only if the system is homogeneous'],
    correct: 0, explain: 'Compatible means rank <i>B</i> = rank <i>A</i>, so the constants follow the same combination. Then equations 1 and 2 hold, and adding them gives equation 3.'
  });
  concept({
    id: 'c34-free', sec: '3.4', name: 'How many free?',
    prompt: 'A compatible system in 5 unknowns has rank 2. How many unknowns can be chosen freely?',
    options: ['3', '2', '5', '0'],
    correct: 0, explain: 'The 2 unknowns of a basis minor are basic, found from the others. The other 5 − 2 = 3 are free.'
  });
  proofOrder({
    id: 'p34-general', sec: '3.4', name: 'One solution plus the homogeneous',
    prompt: `Put the lines in order to prove that every solution ${bv('x')} of a system is ${bv('x')}<sub>0</sub> + ${bv('y')}, where ${bv('x')}<sub>0</sub> is one solution and ${bv('y')} solves the homogeneous system.`,
    steps: [
      [`${bv('x')}<sub>0</sub> and ${bv('x')} both solve the system`, 'assumed'],
      [`Put ${bv('y')} = ${bv('x')} − ${bv('x')}<sub>0</sub>`, 'the difference'],
      [`Left side <i>i</i> at ${bv('y')} = left side <i>i</i> at ${bv('x')} − left side <i>i</i> at ${bv('x')}<sub>0</sub>`, 'each left side is a combination of the unknowns'],
      ['= <i>b<sub>i</sub></i> − <i>b<sub>i</sub></i> = 0', `${bv('x')} and ${bv('x')}<sub>0</sub> both give <i>b<sub>i</sub></i>`],
      [`${bv('y')} solves the homogeneous system, and ${bv('x')} = ${bv('x')}<sub>0</sub> + ${bv('y')}`, 'every left side gives 0; add back']
    ],
    alts: [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4]],
    hint: 'Take the difference of two solutions, and look at one left side.',
    explain: 'Each left side is linear, so it turns a difference of solutions into <i>b<sub>i</sub></i> − <i>b<sub>i</sub></i> = 0.'
  });
  kind({
    id: 'b34-general', sec: '3.4', type: 'boss', name: 'Two free unknowns', levels: 1,
    make(level, seed) {
      const t = tools(seed), { A, b, x0, ys, basis, deps } = freeSystem(t, 4, 3), names = [X(2), X(3)];
      const ans = [x0[0], ys[0][0], ys[1][0], x0[1], ys[0][1], ys[1][1]], at0 = basisAt(A, b, basis, [0, 0]);
      const hom = j => ({ P: at0.P, r: basis.map(i => -A[i][2 + j]) });
      const L = ['a', 'b', 'c', 'd', 'e', 'f'].map(c => `<i>${c}</i>`);
      const shape = `<div class="sys"><div>${X(0)} = ${L[0]} + ${L[1]}${X(2)} + ${L[2]}${X(3)}</div><div>${X(1)} = ${L[3]} + ${L[4]}${X(2)} + ${L[5]}${X(3)}</div></div>`;
      const formula = `${X(0)} = ${affH(ans[0], [ans[1], ans[2]], names)}, ${X(1)} = ${affH(ans[3], [ans[4], ans[5]], names)}`;
      return keypad({
        data: { A, b, x0, ys }, prompt: `Write the general solution of this system with ${X(2)}, ${X(3)} free:${sys(A, b)}in this form:${shape}`,
        fields: ['a', 'b', 'c', 'd', 'e', 'f'], answer: ans, answerHTML: formula,
        hint: `One equation follows from the others. Then ${X(2)} = ${X(3)} = 0 gives <i>a</i>, <i>d</i>; each free unknown at 1 alone, with 0 on the right, gives its coefficients.`,
        diagnose: a2 => { const v = [a2[0], a2[3], 0, 0]; if (eqMiss(A, b, v)) return `${X(2)} = ${X(3)} = 0 must give a solution, but for ${vecH(v)} ${eqMiss(A, b, v)}.`; for (const j of [0, 1]) { const w = [a2[1 + j], a2[4 + j], 1 - j, j], miss = eqMiss(A, A.map(() => 0), w); if (miss) return `One step in ${names[j]} mustn’t change the left sides, so ${vecH(w)} must give 0, but ${miss}.`; } return ''; },
        walk: () => [
          { html: `${dropLine(deps, basis)} In equations ${setText(basis)} the minor in ${X(0)}, ${X(1)} is ${neg(det(at0.P))}, so ${X(0)}, ${X(1)} are basic and ${X(2)}, ${X(3)} free.` },
          { html: `${X(2)} = ${X(3)} = 0:${at0.html}${cramer2(at0.P, at0.r).html}` },
          { html: `${X(2)} = 1, ${X(3)} = 0, with 0 on the right:${sys(hom(0).P, hom(0).r)}${cramer2(hom(0).P, hom(0).r).html}` },
          { html: `${X(2)} = 0, ${X(3)} = 1, with 0 on the right:${sys(hom(1).P, hom(1).r)}${cramer2(hom(1).P, hom(1).r).html}` },
          { html: `So ${formula}: every solution is ${vecH(x0)} + ${X(2)}${vecH(ys[0])} + ${X(3)}${vecH(ys[1])}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §3.5 Geometric properties of the solution space
  // =====================================================================
  // The rank of rows made by rankRows, said with a basis minor and the rows that are combinations.
  function rankSaid(rows, r) {
    const M = rows.map(x => x.v), at = baseAt(rows), R = at.slice().sort((p, q) => p - q), bm = basisMinor(M, r, R);
    const deps = rows.map((x, i) => [x, i]).filter(([x]) => x.how).map(([x, i]) => `equation ${i + 1} = ${lineCombo(x.how.map((c, j) => [c, at[j]]), 'equation')}`);
    return `The minor in equations ${setText(bm.R)} and the columns of ${bm.C.map(X).join(', ')} is ${neg(bm.d)}, not 0${deps.length ? `, and on the left ${deps.join(', ')}` : ''}: the rank is ${r}.`;
  }
  kind({
    id: 'solution-dim', sec: '3.5', type: 'gen', name: 'How big is the solution space?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: the k that drops the rank to 2, so the solutions form a plane
        for (;;) {
          const { rows } = rankRows(t, 4, 3, 2, -3, 3), A = rows.map(x => x.v.slice()), i = rows.findIndex(x => x.how), kc = t.int(0, 3);
          const others = [0, 1, 2].filter(j => j !== i), k0 = A[i][kc], keep = [0, 1, 2, 3].filter(c => c !== kc);
          const at = v => A.map((r, a) => r.map((x, c) => (a === i && c === kc ? v : x)));
          if (k0 === 0 || S.rank(subM(A, others, keep)) < 2 || S.rank(at(k0 + 1)) !== 3 || columns(A).some(c => c.every(v => v === 0))) continue;
          const shown = A.map((r, a) => r.map((x, c) => (a === i && c === kc ? KK : x)));
          const sub = others.map(j => keep.map(c => A[j][c])), co = comboOf(sub[0], sub[1], keep.map(c => A[i][c]));
          return keypad({
            data: { A, i, kc }, prompt: `For which ${KK} do the solutions of this system form a plane, a subspace of dimension 2?${homogK(shown)}`,
            fields: ['k'], answer: [k0],
            test: ans => ans[0] === k0 ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])} the rank is ${S.rank(at(ans[0]))}, so the solutions have dimension 4 − ${S.rank(at(ans[0]))} = ${4 - S.rank(at(ans[0]))}.` },
            hint: `Dimension 2 in 4 unknowns needs rank 2: the equation with ${KK} must be a combination of the other two.`,
            walk: () => [
              { html: `The solutions have dimension 4 − rank. Dimension 2 needs rank 2, so equation ${i + 1} must be α·equation ${others[0] + 1} + β·equation ${others[1] + 1}.` },
              { html: `The coefficients without ${KK}:${entryEqs(sub, ['α', 'β'], keep.map(c => A[i][c]))}They give α = ${neg(co[0])}, β = ${neg(co[1])}.` },
              { html: `Then the coefficient of ${X(kc)}: ${KK} = ${par(co[0])}·${par(A[others[0]][kc])} + ${par(co[1])}·${par(A[others[1]][kc])} = ${neg(k0)}. Any other ${KK} gives rank 3, a line.` }
            ]
          });
        }
      }
      const n = t.pick([4, 5]), m = level === 0 ? 3 : t.pick([3, 4]), r = t.int(1, 3);
      let rows; // every unknown shows: no column is all zeros
      do rows = rankRows(t, n, m, r, -3, 3).rows; while (columns(rows.map(x => x.v)).some(c => c.every(v => v === 0)));
      const A = rows.map(x => x.v);
      const x0 = [...Array(n)].map(() => t.int(-2, 2)), b = level === 0 ? A.map(() => 0) : mulMV(A, x0);
      return keypad({
        data: { A, b }, prompt: level === 0 ? `The solutions of this system form a subspace of <i>K</i><sub>${n}</sub>. Find its dimension.${homog(A)}` : `This system is compatible, and its solutions form a hyperplane in <i>K</i><sub>${n}</sub>. Find its dimension.${sys(A, b)}`,
        fields: ['dim'], answer: [n - r],
        hint: `Find the rank <i>r</i> of <i>A</i>. The dimension is the number of free unknowns, ${n} − <i>r</i>.`,
        diagnose: ans => `The rank is ${r}, so ${n} − ${r} = ${n - r} unknowns are free${ans[0] === r ? ': the rank counts the basic unknowns, not the free ones' : ''}.`,
        walk: () => [
          { html: level === 0 ? `The solutions of a homogeneous system form a subspace of dimension <i>n</i> − <i>r</i>: one for each free unknown.` : `The solutions are ${bv('x')}<sub>0</sub> + <i>L</i>, where <i>L</i> holds the solutions with 0 on the right. Its dimension is that of <i>L</i>: <i>n</i> − <i>r</i>.` },
          { html: rankSaid(rows, r) },
          { html: `So ${n} − ${r} = ${n - r} unknowns are free, and the dimension is ${n - r}.` }
        ]
      });
    }
  });

  kind({
    id: 'fundamental', sec: '3.5', type: 'gen', name: 'A fundamental system', levels: 3,
    make(level, seed) {
      const t = tools(seed), { A, ys, basis, deps } = freeSystem(t, 4, level === 0 ? 2 : t.pick([2, 3]), true), [y1, y2] = ys;
      const yv = j => `${bv('y')}<sub>${j + 1}</sub>`, P0 = basis.map(i => A[i].slice(0, 2));
      const hom = j => ({ P: P0, r: basis.map(i => -A[i][2 + j]) });
      const dropped = deps.length ? ' ' + dropLine(deps, basis) : '';
      const rule = `${X(0)}, ${X(1)} are basic: their minor in equations ${setText(basis)} is ${neg(det(P0))}.${dropped} A fundamental system sets one free unknown to 1 and the other to 0.`;
      if (level === 2) { // which pairs are fundamental systems
        for (;;) {
          const c = t.nz(-2, 2), e = t.pick([2, -1, -2, 3]), bump = [0, 0, 0, 0];
          bump[t.int(0, 1)] = t.nz(-2, 2);
          const pool = t.shuffle([
            { vs: [y1, y2], ok: true, why: 'both solve it, and they are independent' },
            { vs: [addV(y1, y2.map(v => c * v)), y2], ok: true, why: 'both solve it (sums and multiples of solutions do), and they are independent' },
            { vs: [y1, y1.map(v => e * v)], ok: false, why: `the second is ${neg(e)} times the first: dependent, so they span only a line` },
            { vs: [addV(y1, bump), y2], ok: false, why: '' },
            { vs: [addV(y1, y2)], ok: false, why: 'one vector spans only a line, and the solutions form a plane' }
          ]).slice(0, 4);
          if (!pool.some(x => x.ok) || pool.every(x => x.ok)) continue;
          for (const x of pool) if (!x.ok && !x.why) { const k = A.findIndex(r => dot(r, x.vs[0]) !== 0); x.why = `${vecH(x.vs[0])} gives ${neg(dot(A[k], x.vs[0]))} in equation ${k + 1}, not 0: it isn’t a solution`; }
          if (pool.some(x => x.vs.flat().some(v => Math.abs(v) > 12))) continue;
          const opt = x => x.vs.map(vecH).join(', ');
          return choice({
            prompt: `The solutions of this system form a plane. Which of these are fundamental systems of solutions? Pick every one.${homog(A)}`, multi: true, fixed: true,
            options: pool.map(opt), correct: pool.map((x, i) => (x.ok ? i : -1)).filter(i => i >= 0), data: { A, sets: pool },
            diagnose: p => { const x = pool.find((y, i) => y.ok !== p.includes(i)); return x ? `${opt(x)}: ${x.why}.` : ''; },
            hint: 'A fundamental system is a basis of the solutions: 2 vectors here, each a solution, not multiples of each other.',
            walk: () => [{ html: `The rank is 2 in 4 unknowns, so the solutions form a plane. A fundamental system is a basis of it: 2 independent solutions.` }]
              .concat(pool.map(x => ({ html: `<b>${opt(x)}</b>: ${x.why}, so ${x.ok ? 'yes' : 'no'}.` })))
          }, seed);
        }
      }
      const shape = level === 0 ? '' : `<div class="sys"><div>${yv(0)} = (<i>a</i><sub>1</sub>, <i>b</i><sub>1</sub>, 1, 0)</div><div>${yv(1)} = (<i>a</i><sub>2</sub>, <i>b</i><sub>2</sub>, 0, 1)</div></div>`;
      const steps = (level === 0 ? [0] : [0, 1]).map(j => ({ html: `${X(2)} = ${1 - j}, ${X(3)} = ${j}:${sys(hom(j).P, hom(j).r)}${cramer2(hom(j).P, hom(j).r).html} So ${yv(j)} = ${vecH(ys[j])}.` }));
      return keypad({
        data: { A, ys }, prompt: level === 0 ? `Find the solution of this system with ${X(2)} = 1 and ${X(3)} = 0.${homog(A)}` : `Find the fundamental system of solutions of this system, with ${X(2)}, ${X(3)} the free unknowns:${homog(A)}in this form:${shape}`,
        fields: level === 0 ? ['x1', 'x2'] : ['a1', 'b1', 'a2', 'b2'], answer: level === 0 ? y1.slice(0, 2) : [y1[0], y1[1], y2[0], y2[1]],
        answerHTML: level === 0 ? vecH(y1) : `${yv(0)} = ${vecH(y1)}, ${yv(1)} = ${vecH(y2)}`,
        hint: `Put the free unknowns in, move them to the right, and solve two equations for ${X(0)}, ${X(1)}.`,
        diagnose: ans => { const ws = level === 0 ? [[ans[0], ans[1], 1, 0]] : [[ans[0], ans[1], 1, 0], [ans[2], ans[3], 0, 1]]; const w = ws.find(v => mulMV(A, v).some(x => x !== 0)); if (!w) return ''; const k = A.findIndex(r => dot(r, w) !== 0); return `${vecH(w)} gives ${neg(dot(A[k], w))} in equation ${k + 1}, not 0.`; },
        walk: () => [{ html: rule }].concat(steps, level ? [{ html: `Every solution is ${X(2)}${yv(0)} + ${X(3)}${yv(1)}: the solutions form a plane with basis ${yv(0)}, ${yv(1)}.` }] : [])
      });
    }
  });

  concept({
    id: 'c35-dim', sec: '3.5', name: 'What the solutions form',
    prompt: 'A homogeneous system in 5 unknowns has rank 3. What do its solutions form?',
    options: ['A subspace of dimension 2', 'A subspace of dimension 3', 'A hyperplane that misses 0', 'Only the zero vector'],
    correct: 0, explain: 'The 3 basic unknowns follow from the 5 − 3 = 2 free ones, so the solutions form a subspace of dimension 2.'
  });
  concept({
    id: 'c35-manifold', sec: '3.5', name: 'Not a subspace',
    prompt: `Do the solutions of ${X(0)} + ${X(1)} = 1 form a subspace of <i>K</i><sub>2</sub>?`,
    options: ['No: 0 isn’t a solution. They form a line that misses 0, a hyperplane', 'Yes: a line', 'Yes: the whole plane', 'No: there are no solutions'],
    correct: 0, explain: `A subspace holds 0, but 0 + 0 ≠ 1. The solutions are (1, 0) + <i>t</i>(−1, 1): a line through (1, 0), parallel to the solutions of ${X(0)} + ${X(1)} = 0.`
  });
  concept({
    id: 'c35-count', sec: '3.5', name: 'Counting a fundamental system',
    prompt: 'A fundamental system of a homogeneous system in 6 unknowns holds 2 vectors. What is the rank?',
    options: ['4', '2', '6', '3'],
    correct: 0, explain: 'A fundamental system has <i>n</i> − <i>r</i> vectors: 6 − <i>r</i> = 2, so <i>r</i> = 4.'
  });
  const yj = j => `${bv('y')}<sub>${j}</sub>`, nr = '<i>n</i> − <i>r</i>';
  proofLine({
    id: 'p35-basis', sec: '3.5', name: 'A fundamental system is a basis',
    prompt: `This proof that a homogeneous system of rank <i>r</i> in <i>n</i> unknowns has solutions of dimension ${nr} has one wrong line. Tap it.`,
    lines: [
      [`${yj(1)}, …, ${yj('<i>n</i>−<i>r</i>')} solve the system, ${yj('<i>j</i>')} with free unknown <i>j</i> at 1 and the others at 0`, 'choose the free unknowns, and the basic ones follow'],
      ['They are independent', 'in the free places each has its 1 where the others have 0'],
      [`For a solution ${bv('x')} with free values <i>c</i><sub>1</sub>, …, <i>c</i><sub><i>n</i>−<i>r</i></sub>, ${bv('z')} = ${bv('x')} − <i>c</i><sub>1</sub>${yj(1)} − ⋯ solves the system`, 'the solutions form a subspace'],
      [`Every free unknown of ${bv('z')} is 0`, 'the <i>c</i>’s were taken off exactly'],
      [`${bv('z')} = ${ZV}`, 'every solution of a homogeneous system is 0'],
      [`${bv('x')} = <i>c</i><sub>1</sub>${yj(1)} + ⋯, so the ${bv('y')}’s are a basis of ${nr} vectors`, 'they are independent, and every solution is a combination of them']
    ], wrong: 4, hint: 'Which line claims more than a homogeneous system gives?',
    explain: `A homogeneous system can have other solutions: that is the point. ${bv('z')} = ${ZV} because its free unknowns are 0, and then the basic ones solve a system with <i>D</i> ≠ 0 and 0 on the right.`
  });
  kind({
    id: 'b35-lambda', sec: '3.5', type: 'boss', name: 'A line or a space?', levels: 1,
    make(level, seed) {
      const t = tools(seed), a = t.pick([1, 2, -1]), L = 'λ', rows = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => (i === j ? L : a)));
      const at = v => rows.map(r => r.map(x => (x === L ? v : x))), D = v => (v - a) ** 3 * (v + 3 * a), pairs = [[a, 3], [-3 * a, 1]];
      const fac = r => `(${L} ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
      return keypad({
        data: { a, pairs }, prompt: `For two values of ${L} this system has solutions other than all zeros. Find them, λ<sub>1</sub> and λ<sub>2</sub>, with the dimensions <i>d</i><sub>1</sub> and <i>d</i><sub>2</sub> of their solutions.<div class="sys">${rows.map(r => `<div>${linH(r)} = 0</div>`).join('')}</div>`,
        fields: ['l1', 'd1', 'l2', 'd2'], answer: [a, 3, -3 * a, 1], answerHTML: `${L} = ${neg(a)}, dimension 3; ${L} = ${neg(-3 * a)}, dimension 1`,
        test: ans => {
          const got = [[ans[0], ans[1]], [ans[2], ans[3]]];
          for (const [v, d] of got) {
            const p = pairs.find(q => q[0] === v);
            if (!p) return { ok: false, why: `With ${L} = ${neg(v)}, <i>D</i> = ${neg(D(v))}, not 0: only all zeros solves it.` };
            if (d !== p[1]) return { ok: false, why: `At ${L} = ${neg(v)} the rank is ${4 - p[1]}, so the dimension is 4 − ${4 - p[1]} = ${p[1]}.` };
          }
          return got[0][0] === got[1][0] ? { ok: false, why: 'That is one of the values. There is a second.' } : { ok: true, why: '' };
        },
        hint: `Other solutions need <i>D</i> = 0: add every row of <i>D</i> to row 1 to factor it. Then the dimension is 4 − rank.`,
        walk: () => [
          { html: `Other solutions exist when <i>D</i> = 0, and then they have dimension 4 − rank. Add rows 2, 3, 4 to row 1: every entry is ${L} + ${neg(3 * a)}. Take it out and subtract:${show(`<i>D</i> = ${fac(-3 * a)}${fac(a)}³`)}` },
          { html: `${L} = ${neg(a)}: every row is ${neg(a)}·(1, 1, 1, 1), so the rank is 1 and the dimension 4 − 1 = 3.` },
          { html: `${L} = ${neg(-3 * a)}: the minor in rows 1–3 and columns 1–3 is ${neg(det(subM(at(-3 * a), [0, 1, 2], [0, 1, 2])))}, not 0, and <i>D</i> = 0, so the rank is 3 and the dimension 4 − 3 = 1.` }
        ]
      });
    }
  });

  // =====================================================================
  // §3.5, one equation: its solutions are a hyperplane of dimension n − 1. These kinds were §2.6's while the
  // game kept "hyperplane" for dimension n − 1 alone; they keep their ids, so stars already earned stay.
  // =====================================================================
  const hypH = (a, b) => eq(a, b), kTimes = c => (c === 1 ? KK : c === -1 ? '−' + KK : neg(c) + KK);
  // The coefficients of the hyperplane through n points of K_n: a ⟂ every difference, from the minors; then b.
  function hyperThrough(Ps) {
    const D = Ps.slice(1).map(p => subV(p, Ps[0])), n = Ps[0].length;
    const raw = n === 2 ? [D[0][1], -D[0][0]] : [...Array(n)].map((_, i) => (i % 2 ? -1 : 1) * det(D.map(r => r.filter((_, c) => c !== i))));
    return { D, raw, b: dot(raw, Ps[0]) };
  }
  kind({
    id: 'plane-through', sec: '3.5', type: 'gen', name: 'An equation through the points', levels: 3,
    make(level, seed) {
      const t = tools(seed), n = level + 2;
      let Ps, H, w;
      for (;;) {
        Ps = [...Array(n)].map(() => [...Array(n)].map(() => t.int(level === 2 ? -2 : -3, level === 2 ? 2 : 4)));
        H = hyperThrough(Ps);
        if (isZero(H.raw)) continue;
        w = prim(H.raw.concat([H.b]));
        if (w.some(x => Math.abs(x) > 12) || w.slice(0, n).filter(x => x).length < 2) continue;
        break;
      }
      const names = [...Array(n)].map((_, i) => `<i>a</i><sub>${i + 1}</sub>`), what = ['line', 'plane', 'hyperplane of dimension 3'][level];
      const on = (ans, P) => dot(ans.slice(0, n), P) === ans[n];
      return keypad({
        data: { Ps, w }, prompt: `Find the ${what} of <i>K</i><sub>${n}</sub> through these points, as ${names.map((a, i) => a + X(i)).join(' + ')} = <i>b</i>, in whole numbers.<div class="sys">${Ps.map((P, j) => `<div>${pt(j)} = ${vecH(P)}</div>`).join('')}</div>`,
        fields: names.map((_, i) => 'a' + (i + 1)).concat(['b']), answer: w, answerHTML: `${hypH(w.slice(0, n), w[n])}, or the same times any number other than 0`,
        test: ans => multipleOf(ans, w) ? { ok: true, why: '' }
          : { ok: false, why: ans.slice(0, n).every(x => x === 0) ? 'The <i>a</i>’s can’t all be 0.' : (j => `${pt(j)} gives ${neg(dot(ans.slice(0, n), Ps[j]))}, not ${neg(ans[n])}.`)(Ps.findIndex(P => !on(ans, P))) },
        hint: `The differences ${pt(1)} − ${pt(0)}, … lie in the subspace, so the <i>a</i>’s make each of them give 0. Find the <i>a</i>’s first, then <i>b</i> from ${pt(0)}.`,
        walk: () => [
          { html: `The differences from ${pt(0)}: ${H.D.map((d, j) => `${pt(j + 1)} − ${pt(0)} = ${vecH(d)}`).join(', ')}. Each must give 0 in ${names.map((a, i) => a + X(i)).join(' + ')}.<div class="pair">${mini(H.D)}</div>` },
          { html: n === 2 ? `For one difference (<i>p</i>, <i>q</i>), take <i>a</i><sub>1</sub> = <i>q</i>, <i>a</i><sub>2</sub> = −<i>p</i>: (${H.raw.map(neg).join(', ')}).`
            : `The ${n === 3 ? '2 × 2' : '3 × 3'} minors of these rows, crossing out one column at a time with signs +, −, +${n === 4 ? ', −' : ''}, give a solution: (${H.raw.map(neg).join(', ')}). Another row’s cofactors give 0, which is why it works.` },
          { html: `<i>b</i> is what ${pt(0)} gives: ${neg(H.b)}. Divided by a common factor: ${hypH(w.slice(0, n), w[n])}.` }
        ]
      });
    }
  });

  kind({
    id: 'plane-k', sec: '3.5', type: 'gen', name: 'Find the missing number', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) { // the point with k lies on the hyperplane
          const a = nzRow(t, 3, -3, 3), P = [...Array(3)].map(() => t.int(-4, 4)), j = t.int(0, 2), k = P[j];
          if (a[j] === 0 || k === 0 || a.filter(x => x).length < 2) continue;
          const b = dot(a, P), shown = P.map((x, c) => (c === j ? KK : x)), rest = b - a[j] * k;
          return keypad({
            data: { a, b, P, j }, prompt: `For which ${KK} does the point ${vecH(shown)} lie on the plane ${hypH(a, b)}?`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the left side is ${neg(rest + a[j] * ans[0])}, not ${neg(b)}.` },
            hint: 'Put the point into the equation: one equation in k.',
            walk: () => [
              { html: `Put the point in: ${a.map((x, c) => `${par(x)}·${c === j ? KK : par(P[c])}`).join(' + ')} = ${neg(b)}.` },
              { html: `The known terms give ${neg(rest)}, so ${kTimes(a[j])} = ${neg(b)} − ${par(rest)} = ${neg(b - rest)}, and ${KK} = ${neg(k)}.` }
            ]
          });
        }
        if (level === 1) { // two hyperplanes of K4 are parallel
          const a = nzRow(t, 4, -3, 3), m = t.pick([2, 3, -1, -2]), j = t.int(0, 3), k = m * a[j], b = t.int(-5, 5);
          let b2 = t.int(-9, 9);
          if (a[j] === 0 || a.filter(x => x).length < 3 || b2 === m * b) continue;
          const a2 = a.map(x => m * x), shown = a2.map((x, c) => (c === j ? KK : x)), ref = [0, 1, 2, 3].find(c => c !== j && a[c] !== 0);
          const eqK = shown.map((c, i) => ({ c, i })).filter(o => o.c !== 0).map((o, idx) => { const s = typeof o.c === 'number' ? (idx ? (o.c < 0 ? ' − ' : ' + ') : o.c < 0 ? '−' : '') + (Math.abs(o.c) === 1 ? '' : Math.abs(o.c)) : (idx ? ' + ' : '') + KK; return s + X(o.i); }).join('');
          return keypad({
            data: { a, a2, j, m }, prompt: `For which ${KK} are these two hyperplanes of dimension 3 in <i>K</i><sub>4</sub> parallel?<div class="sys"><div>${hypH(a, b)}</div><div>${eqK} = ${neg(b2)}</div></div>`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the second left side is not a multiple of the first: coefficient ${ref + 1} is ${neg(m)} times the first’s, but coefficient ${j + 1} isn’t.` },
            hint: 'Parallel hyperplanes have the same subspace, so their left sides are multiples of each other. Find the multiple from a coefficient without k.',
            walk: () => [
              { html: `Their subspaces are given by the left sides with 0 on the right. The same subspace needs one left side to be a multiple of the other: coefficient ${ref + 1} gives ${neg(a2[ref])} = ${neg(m)}·${par(a[ref])}, so the multiple is ${neg(m)}.` },
              { html: `Coefficient ${j + 1}: ${KK} = ${neg(m)}·${par(a[j])} = ${neg(k)}. The right sides, ${neg(b2)} and ${neg(m)}·${par(b)} = ${neg(m * b)}, differ, so the two are parallel and not the same.` }
            ]
          });
        }
        // level 2: the line's direction lies in the hyperplane's subspace
        const a = nzRow(t, 3, -3, 3), u = nzRow(t, 3, -3, 3), j = t.int(0, 2);
        if (a[j] === 0 || a.filter(x => x).length < 2) continue;
        const rest = dot(a, u) - a[j] * u[j];
        if (rest % a[j] !== 0) continue;
        const k = -rest / a[j];
        if (k === 0 || Math.abs(k) > 9) continue;
        const uk = u.map((x, c) => (c === j ? k : x)), x0 = [...Array(3)].map(() => t.int(-3, 3)), b = t.int(-6, 6);
        if (dot(a, x0) === b) continue;
        const shown = uk.map((x, c) => (c === j ? KK : x));
        return keypad({
          data: { a, uk, j }, prompt: `For which ${KK} is the line ${vecH(x0)} + α${vecH(shown)} parallel to the plane ${hypH(a, b)}: its direction lies in the plane’s subspace?`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the direction gives ${neg(rest + a[j] * ans[0])} in the left side, not 0: the line crosses the plane.` },
          hint: `The plane’s subspace is the left side = 0. Put the direction into it, not the starting point.`,
          walk: () => [
            { html: `The subspace of ${hypH(a, b)} is ${hypH(a, 0)}. The direction must satisfy it: ${uk.map((x, c) => `${par(a[c])}·${c === j ? KK : par(x)}`).join(' + ')} = 0.` },
            { html: `The known terms give ${neg(rest)}, so ${kTimes(a[j])} = ${neg(-rest)} and ${KK} = ${neg(k)}. The start ${vecH(x0)} gives ${neg(dot(a, x0))}, not ${neg(b)}, so the line runs beside the plane and never meets it.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c26-scale', sec: '3.5', name: 'Two equations, one plane',
    prompt: `Do ${eq([1, 2, -1], 3)} and ${eq([2, 4, -2], 6)} describe the same plane of <i>K</i><sub>3</sub>?`,
    options: ['Yes: the second is the first times 2, and dividing by 2 turns it back', 'No: their coefficients differ', 'No: they are parallel, with no point in common', 'Only over the real numbers'],
    correct: 0, explain: 'A point satisfies one exactly when it satisfies the other. An equation fixes a hyperplane only up to a factor other than 0.'
  });
  concept({
    id: 'c26-zero', sec: '3.5', name: 'A hyperplane through 0',
    prompt: `When is the hyperplane <i>a</i><sub>1</sub>${X(0)} + ⋯ + <i>a<sub>n</sub>x<sub>n</sub></i> = <i>b</i> a subspace?`,
    options: [`Exactly when <i>b</i> = 0: then it holds ${ZV}, and sums and multiples of solutions are solutions`, 'Always: a hyperplane is a subspace', 'Never: a hyperplane is not a subspace', 'When every <i>a</i> is 1'],
    correct: 0, explain: `${ZV} gives 0 on the left, so it lies on the hyperplane only when <i>b</i> = 0. With <i>b</i> ≠ 0 the hyperplane is its subspace shifted away from ${ZV}.`
  });
  concept({
    id: 'c26-count', sec: '3.5', name: 'How many equations',
    prompt: 'How many equations does it take to describe a line of <i>K</i><sub>4</sub>?',
    options: ['3: a hyperplane of dimension <i>k</i> in <i>K<sub>n</sub></i> is where <i>n</i> − <i>k</i> equations meet', '1: one equation gives a line', '2: one for each of its points', '4: one per entry'],
    correct: 0, explain: 'Each independent equation lowers the dimension by one: 4 − 3 = 1. In <i>K</i><sub>2</sub> one equation gives a line, but in <i>K</i><sub>4</sub> it gives a hyperplane of dimension 3.'
  });
  proofOrder({
    id: 'p26-equation', sec: '3.5', name: 'One equation, one hyperplane',
    prompt: `Put the lines in order to prove that the solutions of <i>a</i><sub>1</sub>${X(0)} + ⋯ + <i>a<sub>n</sub>x<sub>n</sub></i> = <i>b</i>, with <i>a</i><sub>1</sub> ≠ 0, form a hyperplane of dimension <i>n</i> − 1.`,
    steps: [
      [`${bv('x')}<sub>0</sub> = (<i>b</i>/<i>a</i><sub>1</sub>, 0, …, 0) is a solution`, 'put it in: <i>a</i><sub>1</sub> · <i>b</i>/<i>a</i><sub>1</sub> = <i>b</i>'],
      [`${bv('x')} is a solution ⇔ ${bv('y')} = ${bv('x')} − ${bv('x')}<sub>0</sub> solves <i>a</i><sub>1</sub><i>y</i><sub>1</sub> + ⋯ + <i>a<sub>n</sub>y<sub>n</sub></i> = 0`, `take the equation for ${bv('x')}<sub>0</sub> from the one for ${bv('x')}`],
      ['Those ' + bv('y') + ' form a subspace <i>L</i>', 'sums and multiples of solutions with 0 on the right are solutions'],
      ['dim <i>L</i> = <i>n</i> − 1', 'one equation, of rank 1: <i>y</i><sub>2</sub>, …, <i>y<sub>n</sub></i> are free, and <i>y</i><sub>1</sub> follows'],
      [`The solutions are ${bv('x')}<sub>0</sub> + <i>L</i>, a hyperplane of dimension <i>n</i> − 1`, `the subspace <i>L</i> shifted by ${bv('x')}<sub>0</sub>`]
    ],
    hint: 'Find one solution first, then look at what the others differ from it by.',
    explain: 'All solutions are one solution plus the solutions with 0 on the right, and one equation leaves n − 1 unknowns free.'
  });
  kind({
    id: 'b26-plane', sec: '3.5', type: 'boss', name: 'A plane through three points', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let al, be, ga, Ps, D;
      do {
        al = t.nz(-3, 3); be = t.nz(-3, 3); ga = t.int(-5, 5);
        Ps = [...Array(3)].map(() => { const x = t.int(-3, 3), y = t.int(-3, 3); return [x, y, al * x + be * y + ga]; });
        D = det(Ps.map(([x, y]) => [x, y, 1]));
      } while (D === 0 || Ps.some(p => Math.abs(p[2]) > 20));
      const [P, Q, R] = Ps, d1 = subV(Q, P), d2 = subV(R, P), Dm = d1[0] * d2[1] - d1[1] * d2[0];
      return keypad({
        data: { Ps }, prompt: `The plane through ${pt(0)} = ${vecH(P)}, ${pt(1)} = ${vecH(Q)}, ${pt(2)} = ${vecH(R)} can be written ${X(2)} = α${X(0)} + β${X(1)} + γ. Find α, β and γ.`,
        fields: ['al', 'be', 'ga'], answer: [al, be, ga], answerHTML: `${X(2)} = ${lcH([al, be], [X(0), X(1)])}${ga ? ` ${ga < 0 ? '−' : '+'} ${Math.abs(ga)}` : ''}`,
        hint: 'Each point gives one equation in α, β, γ. Subtract the first from the others and γ drops out.',
        diagnose: ans => (j => j < 0 ? '' : `${pt(j)}: ${par(ans[0])}·${par(Ps[j][0])} + ${par(ans[1])}·${par(Ps[j][1])} + ${par(ans[2])} = ${neg(ans[0] * Ps[j][0] + ans[1] * Ps[j][1] + ans[2])}, not ${neg(Ps[j][2])}.`)(Ps.findIndex(p => ans[0] * p[0] + ans[1] * p[1] + ans[2] !== p[2])),
        walk: () => [
          { html: `Take ${pt(0)} from the other two, and γ drops out:<div class="sys"><div>${lcH([d1[0], d1[1]], ['α', 'β'])} = ${neg(d1[2])}</div><div>${lcH([d2[0], d2[1]], ['α', 'β'])} = ${neg(d2[2])}</div></div>` },
          { html: `Cramer’s rule: <i>D</i> = ${neg(Dm)}, so α = ${neg(d1[2] * d2[1] - d1[1] * d2[2])}/${par(Dm)} = ${neg(al)} and β = ${neg(d1[0] * d2[2] - d1[2] * d2[0])}/${par(Dm)} = ${neg(be)}.` },
          { html: `From ${pt(0)}: γ = ${neg(P[2])} − ${par(al)}·${par(P[0])} − ${par(be)}·${par(P[1])} = ${neg(ga)}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §3.6 Methods for calculating the rank of a matrix
  // =====================================================================
  // Row Moves that bring M to echelon form using only ±1 leading entries: { moves, M }, or null if some leading entry isn't ±1.
  function echelonMoves(M) {
    let cur = M.map(r => r.slice()), row = 0; const moves = [];
    for (let c = 0; c < cur[0].length && row < cur.length; c++) {
      const p = cur.findIndex((r, i) => i >= row && Math.abs(r[c]) === 1);
      if (p < 0) { if (cur.some((r, i) => i >= row && r[c] !== 0)) return null; continue; }
      if (p !== row) { const mv = { type: 'swap', i: row, j: p }; moves.push(mv); cur = S.rowMove(cur, mv).M; }
      for (let i = row + 1; i < cur.length; i++) if (cur[i][c]) { const mv = { type: 'add', from: row, to: i, k: -cur[i][c] * cur[row][c] }; if (Math.abs(mv.k) > 9) return null; moves.push(mv); cur = S.rowMove(cur, mv).M; }
      row++;
    }
    return { moves, M: cur };
  }
  // An m × n matrix of rank r that clears to echelon form in whole-number Moves.
  function reducible(t, m, n, r, swap, least = r) {
    for (;;) {
      const piv = [0].concat(t.shuffle([...Array(n - 1)].map((_, i) => i + 1)).slice(0, r - 1).sort((p, q) => p - q));
      const E = [...Array(m)].map((_, i) => [...Array(n)].map((_, c) => (i >= r || c < piv[i] ? 0 : c === piv[i] ? t.pick([1, -1]) : t.int(-3, 3))));
      const Lm = [...Array(m)].map((_, i) => [...Array(m)].map((_, j) => (i === j ? 1 : j < i ? t.int(-2, 2) : 0)));
      let M = Lm.map(row => E[0].map((_, c) => row.reduce((s, v, k) => s + v * E[k][c], 0)));
      if (swap) { const s = t.int(1, m - 1); [M[0], M[s]] = [M[s], M[0]]; }
      const red = echelonMoves(M);
      if (!red || M.flat().some(v => Math.abs(v) > 12) || M.some(x => x.every(v => v === 0)) || columns(M).some(c => c.every(v => v === 0))) continue;
      if (red.moves.length < least || red.M.filter(x => x.some(v => v)).length !== r) continue;
      return { M, red };
    }
  }
  const isEchelon = M => { let last = -1, zero = false; for (const r of M) { const c = r.findIndex(v => v !== 0); if (c < 0) { zero = true; continue; } if (zero || c <= last) return false; last = c; } return true; };
  function rankByMoves(M, red, r, boss) {
    return {
      prompt: `${boss ? `Find the rank of this ${M.length} × ${M[0].length} matrix.` : 'Find the rank of this matrix.'} Use Moves to clear the entries below each leading entry, then count the rows that aren’t all zeros.`,
      input: { type: 'rows', M, goal: 'rank', fields: ['r'] }, data: { M },
      hint: 'Use a leading entry of 1 or −1 to clear the entries below it, then go to the next column. Moves never change the rank.',
      check(ans) {
        const ok = ans.vals[0] === r;
        if (ok) return { ok, why: '' };
        return { ok, why: isEchelon(ans.M) ? 'Your board is in echelon form. Count its rows that aren’t all zeros: the Moves kept the rank.' : 'Keep going: clear below each leading entry, then count the rows that aren’t all zeros.' };
      },
      answerHTML: `rank = ${r}`, solution: { moves: red.moves, vals: [r] },
      walk: () => {
        let cur = M; const out = [{ html: `Moves never change the rank, and in echelon form the rank is the number of rows that aren’t all zeros.<div class="pair">${mini(M)}</div>` }];
        // One step per leading entry: a swap, or the Moves that clear below one row.
        const groups = [];
        red.moves.forEach(mv => { const from = mv.type === 'swap' ? -1 : mv.from, g = groups[groups.length - 1]; if (!g || from < 0 || g.from !== from) groups.push({ from, mvs: [] }); groups[groups.length - 1].mvs.push(mv); });
        for (const g of groups) { g.mvs.forEach(mv => { cur = S.rowMove(cur, mv).M; }); out.push({ html: `${g.mvs.map(mvText).join(', ')}:<div class="pair">${mini(cur)}</div>` }); }
        out.push({ html: `Echelon form, with ${plural(r, 'row')} that ${r === 1 ? 'isn’t' : 'aren’t'} all zeros: the rank is ${r}.` });
        return out;
      }
    };
  }
  kind({
    id: 'echelon-rank', sec: '3.6', type: 'gen', name: 'Rank by elimination', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // which changes keep the rank
        for (;;) {
          const { rows } = rankRows(t, 4, 3, 2, -3, 3), M = rows.map(x => x.v), r0 = S.rank(M);
          const [i, j] = t.shuffle([0, 1, 2]), c = t.pick([2, 3, -1, -2]), [p, q] = t.shuffle([0, 1, 2, 3]);
          const keep = t.shuffle([
            { text: `Swap rows ${i + 1} and ${j + 1}`, N: S.rowMove(M, { type: 'swap', i, j }).M, why: 'a swap is elementary' },
            { text: `Multiply row ${i + 1} by ${neg(c)}`, N: M.map((x, k) => (k === i ? x.map(v => v * c) : x)), why: `${neg(c)} isn’t 0, so this is elementary` },
            { text: `Add ${lineCombo([[c, i]], 'row')} to row ${j + 1}`, N: S.rowMove(M, { type: 'add', from: i, to: j, k: c }).M, why: 'adding a multiple of another row is elementary' },
            { text: `Swap columns ${p + 1} and ${q + 1}`, N: M.map(x => { const y = x.slice(); [y[p], y[q]] = [y[q], y[p]]; return y; }), why: 'a swap of columns is elementary' },
            { text: `Add ${lineCombo([[c, p]], 'column')} to column ${q + 1}`, N: M.map(x => x.map((v, k) => (k === q ? v + c * x[p] : v))), why: 'adding a multiple of another column is elementary' }
          ]).slice(0, 2);
          const change = t.shuffle([
            { text: `Multiply row ${i + 1} by 0`, N: M.map((x, k) => (k === i ? x.map(() => 0) : x)) },
            { text: `Add 1 to every entry of row ${i + 1}`, N: M.map((x, k) => (k === i ? x.map(v => v + 1) : x)) },
            { text: `Copy row ${i + 1} over row ${j + 1}`, N: M.map((x, k) => (k === j ? M[i].slice() : x)) },
            { text: `Add 1 to the entry in row ${i + 1}, column ${p + 1}`, N: M.map((x, k) => (k === i ? x.map((v, l) => (l === p ? v + 1 : v)) : x)) }
          ]).filter(o => S.rank(o.N) !== r0).slice(0, 2);
          if (change.length < 2) continue;
          change.forEach(o => { o.why = `it isn’t elementary, and here the rank becomes ${S.rank(o.N)}`; });
          const opts = t.shuffle(keep.map(o => Object.assign(o, { ok: true })).concat(change.map(o => Object.assign(o, { ok: false }))));
          return choice({
            prompt: `This matrix has rank ${r0}. Which of these changes keep its rank? Pick every one.<div class="pair">${mini(M)}</div>`, multi: true, fixed: true,
            options: opts.map(o => o.text), correct: opts.map((o, k) => (o.ok ? k : -1)).filter(k => k >= 0), data: { M, opts },
            diagnose: pk => { const o = opts.find((x, k) => x.ok !== pk.includes(k)); return o ? `${o.text}: ${o.why}.` : ''; },
            hint: 'Elementary operations keep the rank: swap, multiply by a number that isn’t 0, add a multiple of another row, and the same on columns.',
            walk: () => [{ html: 'Elementary operations keep the rank: swapping two rows, multiplying one by a number that isn’t 0, adding a multiple of one to another, and the same three on columns. Other changes may not.' }]
              .concat(opts.map(o => ({ html: `<b>${o.text}</b>: ${o.ok ? `${o.why}, so the rank stays ${r0}` : o.why}.` })))
          }, seed);
        }
      }
      const m = level === 0 ? 3 : 4, n = level === 0 ? 4 : 5, r = level === 0 ? t.pick([2, 3]) : t.pick([2, 3, 3]);
      const { M, red } = reducible(t, m, n, r, t.r() < 0.3);
      return rankByMoves(M, red, r);
    }
  });

  const choose = (n, k) => (k < 0 || k > n ? 0 : k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
  kind({
    id: 'border', sec: '3.6', type: 'gen', name: 'Bordering minors', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // counting: the bordering minors against all minors of the next order
        const m = t.pick([3, 4, 5]), n = t.pick([4, 5, 6]), r = t.int(1, Math.min(2, m - 1)), b1 = (m - r) * (n - r), b2 = choose(m, r + 1) * choose(n, r + 1);
        return keypad({
          data: { m, n, r }, prompt: `A ${m} × ${n} matrix has a minor of order ${r} that isn’t 0. How many minors of order ${r + 1} border it (<i>n</i><sub>1</sub>), and how many minors of order ${r + 1} does the matrix have in all (<i>n</i><sub>2</sub>)?`,
          fields: ['n1', 'n2'], answer: [b1, b2],
          hint: `A bordering minor adds one row and one column that the minor doesn’t use. Any minor of order ${r + 1} picks ${r + 1} of the ${m} rows and ${r + 1} of the ${n} columns.`,
          diagnose: ans => ans[0] !== b1 ? `There are ${m} − ${r} = ${m - r} rows and ${n} − ${r} = ${n - r} columns to add, one of each: ${m - r}·${n - r} = ${b1}.` : `${r + 1} of ${m} rows can be picked in ${choose(m, r + 1)} ways, and ${r + 1} of ${n} columns in ${choose(n, r + 1)}: ${choose(m, r + 1)}·${choose(n, r + 1)} = ${b2}.`,
          walk: () => [
            { html: `A bordering minor keeps the minor’s ${r} rows and ${r} columns and adds one more of each. Any minor of order ${r + 1} picks ${r + 1} rows and ${r + 1} columns.` },
            { html: `Bordering: ${m - r} rows to add, times ${n - r} columns: ${b1}. All: ${choose(m, r + 1)} ways to pick the rows, times ${choose(n, r + 1)} for the columns: ${b2}.` },
            { html: `So bordering checks ${b1} minors instead of ${b2}. If all ${b1} are 0, the rank is ${r}.` }
          ]
        });
      }
      for (;;) {
        const n = level === 0 ? 4 : 5, top = [nzRow(t, n, -3, 3), nzRow(t, n, -3, 3)], d = det(subM(top, [0, 1], [0, 1]));
        if (d === 0) continue;
        const low = t.r() < (level === 0 ? 0.15 : 0.5), third = low ? lcV([t.nz(-2, 2), t.nz(-2, 2)], top) : [...Array(n)].map(() => t.int(-3, 3));
        const M = [top[0], top[1], third], r = S.rank(M);
        if (low !== (r === 2) || M.flat().some(v => Math.abs(v) > 12) || third.every(v => v === 0)) continue;
        const bs = [...Array(n - 2)].map((_, j) => det(subM(M, [0, 1, 2], [0, 1, j + 2])));
        if (level === 1 && r === 3 && bs[0] !== 0 && t.r() < 0.5) continue; // often the first border is 0, so all must be checked
        const given = `The minor in rows 1, 2 and columns 1, 2 is ${neg(d)}, not 0.`;
        const bwalk = bs.map((v, j) => `adding row 3 and column ${j + 3}: ${neg(v)}`).join('; ');
        const verdict = r === 2 ? 'Every bordering minor is 0, so the rank is 2.' : `A bordering minor isn’t 0, so the rank is 3, as large as 3 rows allow.`;
        if (level === 0) return keypad({
          data: { M, bs }, prompt: `${given} Find its two bordering minors of order 3: <i>D</i><sub>1</sub> adds row 3 and column 3, <i>D</i><sub>2</sub> adds row 3 and column 4.<div class="pair">${mini(M)}</div>`,
          fields: ['D1', 'D2'], answer: bs,
          hint: 'Each is a 3 × 3 determinant: columns 1, 2 and one more, all three rows.',
          diagnose: ans => { const j = ans.findIndex((v, k) => v !== bs[k]); return `<i>D</i><sub>${j + 1}</sub> is the determinant of columns 1, 2, ${j + 3}: ${neg(bs[j])}.`; },
          walk: () => [
            { html: `A bordering minor adds one row and one column to the minor. Here the only row left is row 3, and the columns left are 3 and 4.` },
            { html: `<i>D</i><sub>1</sub>, columns 1, 2, 3:<div class="pair">${mini(subM(M, [0, 1, 2], [0, 1, 2]))}<span>= ${neg(bs[0])}</span></div><i>D</i><sub>2</sub>, columns 1, 2, 4:<div class="pair">${mini(subM(M, [0, 1, 2], [0, 1, 3]))}<span>= ${neg(bs[1])}</span></div>` },
            { html: verdict }
          ]
        });
        return keypad({
          data: { M, bs }, prompt: `${given} Find the rank by checking only the minors that border it.<div class="pair">${mini(M)}</div>`,
          fields: ['r'], answer: [r],
          hint: 'The bordering minors use rows 1, 2, 3, columns 1, 2 and one more column. If all of them are 0, the rank is 2.',
          diagnose: () => `The bordering minors are ${bs.map(neg).join(', ')}. ${verdict}`,
          walk: () => [
            { html: 'If every minor bordering a nonzero minor of order 2 is 0, the rank is 2. Here they add row 3 and one of columns 3, 4, 5.' },
            { html: `The bordering minors: ${bwalk}.` },
            { html: verdict }
          ]
        });
      }
    }
  });

  concept({
    id: 'c36-zero', sec: '3.6', name: 'Times 0',
    prompt: 'Is multiplying a row by 0 an elementary operation?',
    options: ['No: the number must not be 0, or the step can’t be undone and the rank can drop', 'Yes: any number will do', 'Yes, but only for the last row', 'Only in a square matrix'],
    correct: 0, explain: 'A row times 0 is lost for good, and with it maybe an independent row: the rank can fall. Multiplying by <i>c</i> ≠ 0 is undone by multiplying by 1/<i>c</i>.'
  });
  concept({
    id: 'c36-cols', sec: '3.6', name: 'Columns too',
    prompt: 'Do elementary operations on columns keep the rank too?',
    options: ['Yes: they are row operations on the transpose, which has the same rank', 'No: only row operations do', 'Only swaps do', 'Only in a square matrix'],
    correct: 0, explain: 'Transposing keeps the rank, and turns column operations into row operations, which keep it.'
  });
  concept({
    id: 'c36-echelon', sec: '3.6', name: 'Reading the echelon form',
    prompt: 'An echelon form of a 4 × 6 matrix has 3 rows that aren’t all zeros. What is the rank?',
    options: ['3', '4', '6', 'It can’t be told without the entries'],
    correct: 0, explain: 'The 3 leading entries make a triangular minor of order 3 with nothing 0 on its diagonal, and with a zero row every minor of order 4 is 0. The Moves kept the rank, so it is 3.'
  });
  const rowI = '<i>i</i>', rowJ = '<i>j</i>';
  proofNext({
    id: 'p36-keep', sec: '3.6', name: 'Adding a row keeps the rank',
    prompt: `Claim: adding <i>c</i> times row ${rowJ} to row ${rowI} keeps the rank. So far:${sofar([
      [`Row ${rowI} becomes row ${rowI} + <i>c</i>·row ${rowJ}, and every other row stays`, 'the operation'],
      ['Every new row is a combination of the old rows', 'line 1'],
      ['Every old row is a combination of the new rows', `row ${rowI} = (row ${rowI} + <i>c</i>·row ${rowJ}) − <i>c</i>·row ${rowJ}`]])}Which line comes next?`,
    options: [
      ['The old rows and the new rows span the same subspace', 'each span holds the other'],
      ['The new rows are independent', 'line 2'],
      ['The rows are unchanged', 'only row <i>i</i> moved']
    ], correct: 0, hint: 'Lines 2 and 3 go both ways. What do they say about the spans?',
    explain: 'Each set of rows is made of combinations of the other, so they span the same subspace. Its dimension is the rank, so the rank is unchanged.'
  });
  kind({
    id: 'b36-reduce', sec: '3.6', type: 'boss', name: 'A big elimination', levels: 1,
    make(level, seed) {
      const t = tools(seed), r = t.pick([3, 4]), { M, red } = reducible(t, 5, 5, r, true, 7);
      return rankByMoves(M, red, r, true);
    }
  });

  // =====================================================================
  // Chapter 4, Linear functions of a vector argument. L is a linear form, A and B linear operators.
  // P₂ is the polynomials of degree at most 2, with the basis 1, x, x²; a polynomial is its list of coefficients.
  // §4.1 Linear forms
  // =====================================================================
  const LF = '<i>L</i>', OA = '<i>A</i>', OB = '<i>B</i>', OE = '<i>E</i>', OD = '<i>D</i>', OX = '<i>X</i>', OP = '<i>P</i>';
  const P2 = '<i>P</i><sub>2</sub>', PX = ['1', '<i>x</i>', '<i>x</i><sup>2</sup>', '<i>x</i><sup>3</sup>'];
  const pk = k => `<i>p</i><sub>${k}</sub>`, qk = k => `<i>q</i><sub>${k}</sub>`, ak = k => `<i>a</i><sub>${k}</sub>`;
  const pAt = (c, x) => c.reduce((s, v, i) => s + v * x ** i, 0);
  const dP = c => c.slice(1).map((v, i) => v * (i + 1)).concat([0]);                // the derivative, same length
  const kc = c => (c === 1 ? '' : c === -1 ? '−' : neg(c));                           // a coefficient in front of a letter
  const plusK = (c, s) => `${c < 0 ? '−' : '+'} ${kc(Math.abs(c))}${s}`;               // "+ 3s" or "− s", after a first term
  const sh = a => `(<i>x</i> ${a < 0 ? '−' : '+'} ${Math.abs(a)})`;                   // (x + a)
  const P2DEF = `${P2}, the polynomials of degree at most 2`;
  const dotV = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
  const crossR = (u, v) => { const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], g = w.reduce((s, x) => gcd(s, Math.abs(x)), 0) || 1; return w.map(x => x / g); };
  // The inverse of a matrix of determinant ±1, by cofactors: its entries are whole.
  const invU = M => { const d = det(M); return M.length === 1 ? [[1 / d]] : M.map((_, i) => M.map((_, j) => (cofSign(j, i) * det(minorOf(M, j, i))) / d)); };
  const mulMM = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const tr = M => M[0].map((_, j) => M.map(r => r[j]));
  const matField = (i, j) => `a${i + 1}${j + 1}`;
  const formH = row => `${LF}(${bv('x')}) = ${linH(row)}`;
  // A matrix, between double bars as in the book; a determinant keeps the single bars of mini.
  const matx = M => mini(M).replace('class="mini', 'class="mini mat');

  kind({
    id: 'form-coeffs', sec: '4.1', type: 'gen', name: 'A form in a basis', levels: 3,
    make(level, seed) {
      const t = tools(seed), fields = ['a1', 'a2', 'a3'];
      if (level === 2) { // a form on K₃ known on another basis: one equation per basis vector
        for (;;) {
          const F = unimod(t, 3, 4), a = nzRow(t, 3, -3, 3), v = F.map(f => dotV(f, a));
          if (a.filter(x => x).length < 2 || v.some(x => Math.abs(x) > 20) || v.filter(x => x).length < 2) continue;
          const us = [1, 2, 3].map(ak);
          return keypad({
            data: { F, a, v }, prompt: `A linear form ${LF} on <i>K</i><sub>3</sub> takes these values on the basis ${fv(0)}, ${fv(1)}, ${fv(2)}. Find its coefficients: ${LF}(${bv('x')}) = ${ak(1)}${X(0)} + ${ak(2)}${X(1)} + ${ak(3)}${X(2)}.<div class="sys">${F.map((f, j) => `<div>${fv(j)} = ${vecH(f)}, &nbsp; ${LF}(${fv(j)}) = ${neg(v[j])}</div>`).join('')}</div>`,
            fields, answer: a, answerHTML: formH(a),
            hint: `Put each basis vector into ${ak(1)}${X(0)} + ${ak(2)}${X(1)} + ${ak(3)}${X(2)}: three equations in ${ak(1)}, ${ak(2)}, ${ak(3)}.`,
            diagnose: ans => { const j = F.findIndex((f, k) => dotV(f, ans) !== v[k]); return j < 0 ? '' : `With these, ${LF}(${fv(j)}) = ${F[j].map((x, i) => `${par(ans[i])}·${par(x)}`).join(' + ')} = ${neg(dotV(F[j], ans))}, not ${neg(v[j])}.`; },
            walk: () => [
              { html: `${LF}(${bv('x')}) = ${ak(1)}${X(0)} + ${ak(2)}${X(1)} + ${ak(3)}${X(2)}, so each value gives one equation in the coefficients:${entryEqs(columns(F), us, v)}` },
              { html: `Solving: ${us.map((u, i) => `${u} = ${neg(a[i])}`).join(', ')}. Check ${fv(0)}: ${F[0].map((x, i) => `${par(a[i])}·${par(x)}`).join(' + ')} = ${neg(v[0])}.` },
              { html: `So ${formH(a)}.` }
            ]
          });
        }
      }
      let desc, val, spec;   // val(k): the form's value on the basis polynomial x^k, worked out; spec: the form, for the tests
      if (level === 0) {
        const r = t.pick([-3, -2, 2, 3]);
        spec = { al: 1, be: 0, r, s: 0 };
        if (t.r() < 0.5) { desc = `<i>p</i>(${neg(r)})`; val = k => [r ** k, k === 0 ? '1' : k === 1 ? neg(r) : `${par(r)}²`]; }
        else { spec = { al: 0, be: 1, r: 0, s: r }; desc = `<i>p</i>′(${neg(r)})`; val = k => [k * r ** Math.max(k - 1, 0), k === 0 ? '(1)′ = 0' : k === 1 ? '(<i>x</i>)′ = 1' : `2<i>x</i> at ${neg(r)}: 2·${par(r)}`]; }
      } else {
        const al = t.nz(-3, 3), be = t.nz(-3, 3), r = t.nz(-2, 2), s = t.nz(-2, 2);
        spec = { al, be, r, s };
        desc = `${kc(al)}<i>p</i>(${neg(r)}) ${plusK(be, `<i>p</i>′(${neg(s)})`)}`;
        val = k => { const u = r ** k, w = k * s ** Math.max(k - 1, 0); return [al * u + be * w, `${par(al)}·${par(u)} + ${par(be)}·${par(w)}`]; };
      }
      const ans = [0, 1, 2].map(k => val(k)[0]);
      return keypad({
        data: { spec, ans }, prompt: `${LF}(<i>p</i>) = ${desc} is a linear form on ${P2DEF}. In the basis 1, <i>x</i>, <i>x</i>², find its coefficients:<div class="big">${LF}(${pk(0)} + ${pk(1)}<i>x</i> + ${pk(2)}<i>x</i>²) = ${ak(1)}${pk(0)} + ${ak(2)}${pk(1)} + ${ak(3)}${pk(2)}</div>`,
        fields, answer: ans, answerHTML: `${LF}(<i>p</i>) = ${lcH(ans, [0, 1, 2].map(pk))}`,
        hint: `Each coefficient is the form’s value on a basis vector: ${ak(1)} = ${LF}(1), ${ak(2)} = ${LF}(<i>x</i>), ${ak(3)} = ${LF}(<i>x</i>²).`,
        diagnose: ans2 => { const k = ans.findIndex((v, i) => ans2[i] !== v); return k < 0 ? '' : `${ak(k + 1)} = ${LF}(${PX[k]}) = ${val(k)[1] === neg(ans[k]) ? '' : val(k)[1] + ' = '}${neg(ans[k])}, not ${neg(ans2[k])}.`; },
        walk: () => [
          { html: `The coefficients are the values on the basis: ${ak(1)} = ${LF}(1), ${ak(2)} = ${LF}(<i>x</i>), ${ak(3)} = ${LF}(<i>x</i>²).` },
          { html: `${LF}(<i>p</i>) = ${desc}:${cases([0, 1, 2].map(k => [`${LF}(${PX[k]})`, val(k)[1] === neg(ans[k]) ? val(k)[1] : `${val(k)[1]} = ${neg(ans[k])}`]))}` },
          { html: `So ${LF}(<i>p</i>) = ${lcH(ans, [0, 1, 2].map(pk))}.` }
        ]
      });
    }
  });

  kind({
    id: 'form-null', sec: '4.1', type: 'gen', name: 'Where a form is zero', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      const form = () => { let a; do a = nzRow(t, 3, -3, 3); while (a.filter(x => x).length < 2); return a; };
      if (level === 0) {
        for (;;) {
          const a = form(), nGood = t.int(1, 3), good = [], bad = [];
          for (let tries = 0; tries < 400 && (good.length < nGood || bad.length < 4 - nGood); tries++) {
            const x = nzRow(t, 3, -3, 3), d = dotV(a, x), key = vecH(x);
            if (good.concat(bad).some(y => vecH(y) === key)) continue;
            if (d === 0 && good.length < nGood) good.push(x); else if (d !== 0 && bad.length < 4 - nGood) bad.push(x);
          }
          if (good.length < nGood || bad.length < 4 - nGood) continue;
          const opts = t.shuffle(good.map(x => ({ x, ok: true })).concat(bad.map(x => ({ x, ok: false }))));
          const how = x => `${a.map((c, i) => `${par(c)}·${par(x[i])}`).join(' + ')} = ${neg(dotV(a, x))}`;
          return choice({
            prompt: `Which vectors does ${formH(a)} send to 0? Pick every one.`, multi: true, fixed: true,
            options: opts.map(o => vecH(o.x)), correct: opts.map((o, k) => (o.ok ? k : -1)).filter(k => k >= 0), data: { a, opts },
            diagnose: pick => { const o = opts.find((y, k) => y.ok !== pick.includes(k)); return o ? `${LF}${vecH(o.x)} = ${how(o.x)}.` : ''; },
            hint: 'Put each vector into the form. The ones that give 0 lie in its null set.',
            walk: () => [{ html: `${LF} sends ${bv('x')} to 0 when ${linH(a)} = 0: one equation, a plane through ${ZV}.` }]
              .concat(opts.map(o => ({ html: `${LF}${vecH(o.x)} = ${how(o.x)}: ${o.ok ? 'in the null set' : 'not 0'}.` })))
          }, seed);
        }
      }
      if (level === 1) {
        for (;;) {
          const a = form(), j = t.pick([0, 1, 2].filter(i => a[i] !== 0)), x = [...Array(3)].map(() => t.int(-4, 4));
          const rest = dotV(a, x) - a[j] * x[j];
          if (rest % a[j] !== 0) continue;
          const k = -rest / a[j];
          if (k === 0 || Math.abs(k) > 12) continue;
          x[j] = k;
          const shown = x.map((v, i) => (i === j ? KK : neg(v))), at = v => dotV(a, x.map((y, i) => (i === j ? v : y)));
          const others = a.map((c, i) => (i === j ? '' : `${par(c)}·${par(x[i])}`)).filter(s => s).join(' + ');
          return keypad({
            data: { a, x, j }, prompt: `For which ${KK} does ${formH(a)} send (${shown.join(', ')}) to 0?`,
            fields: ['k'], answer: [k],
            test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, ${LF} gives ${neg(at(ans[0]))}, not 0.` },
            hint: `Put the vector into the form: one equation in ${KK}.`,
            walk: () => [
              { html: `The vector is in the null set when ${LF} of it is 0: ${others} + ${par(a[j])}·${KK} = 0.` },
              { html: `That is ${neg(rest)} ${plusK(a[j], KK)} = 0, so ${KK} = ${neg(k)}.` }
            ]
          });
        }
      }
      for (;;) { // two forms: a vector both send to 0
        const a = form(), b = form();
        if (S.rank([a, b]) < 2) continue;
        const w = crossR(a, b);
        if (w.some(v => Math.abs(v) > 15) || w.filter(v => v).length < 2) continue;
        const L1f = `${LF}<sub>1</sub>`, L2f = `${LF}<sub>2</sub>`, m = [subM([a, b], [0, 1], [1, 2]), subM([a, b], [0, 1], [0, 2]), subM([a, b], [0, 1], [0, 1])].map(det);
        return keypad({
          data: { a, b, w }, prompt: `Find a vector other than ${ZV} that both forms send to 0. Give one in whole numbers.<div class="sys"><div>${L1f}(${bv('x')}) = ${linH(a)}</div><div>${L2f}(${bv('x')}) = ${linH(b)}</div></div>`,
          fields: ['x1', 'x2', 'x3'], answer: w, answerHTML: `${vecH(w)}, or any nonzero multiple`,
          test: ans => isZero(ans) ? { ok: false, why: `Every form sends ${ZV} to 0. The question asks for another vector.` }
            : dotV(a, ans) !== 0 ? { ok: false, why: `${L1f}${vecH(ans)} = ${neg(dotV(a, ans))}, not 0.` }
              : dotV(b, ans) !== 0 ? { ok: false, why: `${L2f}${vecH(ans)} = ${neg(dotV(b, ans))}, not 0.` } : { ok: true, why: '' },
          hint: 'Both forms 0 is a homogeneous system: two equations in three unknowns, so it has a solution other than 0.',
          walk: () => [
            { html: `Both null sets are planes through ${ZV}, and they meet in a line: two equations of rank 2 in three unknowns leave 3 − 2 = 1 free.` },
            { html: `One solution comes from the 2 × 2 minors of the coefficients, leaving out each column in turn, with signs + − +: (${neg(m[0])}, ${neg(-m[1])}, ${neg(m[2])})${w.some((v, i) => v !== [m[0], -m[1], m[2]][i]) ? `, or ${vecH(w)} after dividing out the common factor` : ''}.` },
            { html: `Check: ${L1f}${vecH(w)} = ${a.map((c, i) => `${par(c)}·${par(w[i])}`).join(' + ')} = 0, and ${L2f}${vecH(w)} = ${b.map((c, i) => `${par(c)}·${par(w[i])}`).join(' + ')} = 0.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c41-basis', sec: '4.1', name: 'A form from a basis',
    prompt: `${LF} is a linear form on <i>K</i><sub>3</sub> with ${LF}(${ev(0)}) = 2, ${LF}(${ev(1)}) = 0 and ${LF}(${ev(2)}) = −1. What is ${LF}(${bv('x')})?`,
    options: [`2${X(0)} − ${X(2)}`, `2${X(0)} + ${X(1)} − ${X(2)}`, `${X(0)} + ${X(1)} + ${X(2)}`, 'It can’t be told from three values'],
    correct: 0, explain: `${bv('x')} = ${X(0)}${ev(0)} + ${X(1)}${ev(1)} + ${X(2)}${ev(2)}, and ${LF} keeps sums and multiples: ${LF}(${bv('x')}) = 2${X(0)} + 0·${X(1)} − ${X(2)}.`
  });
  concept({
    id: 'c41-null', sec: '4.1', name: 'Where a form is zero',
    prompt: `${LF} is a linear form on <i>K</i><sub>4</sub>, and not the zero form. What do the vectors with ${LF}(${bv('x')}) = 0 form?`,
    options: ['A hyperplane through 0, of dimension 3', 'A line through 0', `Only ${ZV}`, 'All of <i>K</i><sub>4</sub>'],
    correct: 0, explain: `${LF}(${bv('x')}) = 0 is one homogeneous equation in 4 unknowns, of rank 1: its solutions have dimension 4 − 1 = 3.`
  });
  concept({
    id: 'c41-space', sec: '4.1', name: 'Adding forms',
    prompt: `${LF}<sub>1</sub> and ${LF}<sub>2</sub> are linear forms. Is ${LF}(${bv('x')}) = ${LF}<sub>1</sub>(${bv('x')}) + ${LF}<sub>2</sub>(${bv('x')}) one too?`,
    options: ['Yes: it keeps sums and multiples, since each part does', 'No: only one form at a time is linear', 'Only if they agree on a basis', 'Only on <i>K</i><sub>1</sub>'],
    correct: 0, explain: `${LF}(${bv('x')} + ${bv('y')}) = ${LF}<sub>1</sub>(${bv('x')}) + ${LF}<sub>1</sub>(${bv('y')}) + ${LF}<sub>2</sub>(${bv('x')}) + ${LF}<sub>2</sub>(${bv('y')}) = ${LF}(${bv('x')}) + ${LF}(${bv('y')}), and multiples come out the same way. In a basis, the coefficients add.`
  });
  const xin = 'ξ<sub><i>n</i></sub>', ein = `${bv('e')}<sub><i>n</i></sub>`, aki = '<i>a<sub>k</sub></i>', ekI = `${bv('e')}<sub><i>k</i></sub>`;
  proofOrder({
    id: 'p41-formula', sec: '4.1', name: 'A form is its coefficients',
    prompt: `Put the lines in order to prove that a linear form ${LF} is ${LF}(${bv('x')}) = ${ak(1)}${xi(0)} + ⋯ + <i>a<sub>n</sub></i>${xin}, with ${aki} = ${LF}(${ekI}).`,
    steps: [
      [`${bv('x')} = ${xi(0)}${ev(0)} + ⋯ + ${xin}${ein}`, `the components of ${bv('x')} in the basis`],
      [`${LF}(${bv('x')}) = ${LF}(${xi(0)}${ev(0)}) + ⋯ + ${LF}(${xin}${ein})`, `${LF} keeps sums`],
      [`= ${xi(0)}${LF}(${ev(0)}) + ⋯ + ${xin}${LF}(${ein})`, `${LF} keeps multiples`],
      [`= ${ak(1)}${xi(0)} + ⋯ + <i>a<sub>n</sub></i>${xin}`, `write ${aki} for ${LF}(${ekI})`],
      [`${LF} is fixed by its <i>n</i> values on the basis`, 'line 4 uses nothing else']
    ],
    hint: `Write ${bv('x')} in the basis first, then let ${LF} work on each term.`,
    explain: `${LF} keeps sums and multiples, so it goes through the combination term by term. What is left is the <i>n</i> numbers ${LF}(${ekI}).`
  });
  kind({
    id: 'b41-values', sec: '4.1', type: 'boss', name: 'A form from three values', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      let w;
      do w = [t.int(-4, 4), t.int(-4, 4), t.int(-4, 4)]; while (w.filter(v => v).length < 2);
      const [a, b, c] = w, tv = [a + b + c, c - a, a + c], T = `<i>T</i>`;
      return keypad({
        data: { w, tv }, prompt: `${T}(${pk(0)} + ${pk(1)}<i>x</i> + ${pk(2)}<i>x</i>²) = ${lcH(tv, [0, 1, 2].map(pk))} is a linear form on ${P2DEF}. Find the numbers <i>a</i>, <i>b</i>, <i>c</i> with<div class="big">${T}(<i>p</i>) = <i>a</i>·<i>p</i>(−1) + <i>b</i>·<i>p</i>(0) + <i>c</i>·<i>p</i>(1) for every <i>p</i>.</div>`,
        fields: ['a', 'b', 'c'], answer: w, answerHTML: `${T}(<i>p</i>) = ${lcH(w, ['<i>p</i>(−1)', '<i>p</i>(0)', '<i>p</i>(1)'])}`,
        hint: `Two linear forms are equal when they agree on a basis. Try <i>p</i> = 1, <i>x</i> and <i>x</i>².`,
        diagnose: ans => { const got = [ans[0] + ans[1] + ans[2], ans[2] - ans[0], ans[0] + ans[2]], k = got.findIndex((v, i) => v !== tv[i]); return k < 0 ? '' : `On <i>p</i> = ${PX[k]} that gives ${neg(got[k])}, but ${T}(${PX[k]}) = ${neg(tv[k])}.`; },
        walk: () => [
          { html: `Both sides are linear forms, so they are equal when they agree on the basis 1, <i>x</i>, <i>x</i>²:${cases([
            ['<i>p</i> = 1', `<i>a</i> + <i>b</i> + <i>c</i> = ${neg(tv[0])}`],
            ['<i>p</i> = <i>x</i>', `−<i>a</i> + <i>c</i> = ${neg(tv[1])}`],
            ['<i>p</i> = <i>x</i>²', `<i>a</i> + <i>c</i> = ${neg(tv[2])}`]])}` },
          { html: `Add the last two: 2<i>c</i> = ${neg(tv[1] + tv[2])}, so <i>c</i> = ${neg(c)} and <i>a</i> = ${neg(tv[2])} − ${par(c)} = ${neg(a)}. Then <i>b</i> = ${neg(tv[0])} − ${par(tv[2])} = ${neg(b)}.` },
          { html: `So ${T}(<i>p</i>) = ${lcH(w, ['<i>p</i>(−1)', '<i>p</i>(0)', '<i>p</i>(1)'])}.` }
        ]
      });
    }
  });

  // =====================================================================
  // §4.2 Linear operators. Column k of the matrix of A holds the components of A applied to basis vector k.
  // =====================================================================
  // Operators on P₂, each with what it does to a list of coefficients.
  const POLY_OPS = [
    () => ({ id: 'd', s: '<i>p</i> ↦ <i>p</i>′', f: c => dP(c) }),
    t => { const a = t.nz(-3, 3); return { id: 'shift', a, s: `<i>p</i>(<i>x</i>) ↦ <i>p</i>${sh(a)}`, f: c => [c[0] + c[1] * a + c[2] * a * a, c[1] + 2 * a * c[2], c[2]] }; },
    () => ({ id: 'xd', s: '<i>p</i> ↦ <i>xp</i>′', f: c => [0, c[1], 2 * c[2]] }),
    t => { const a = t.nz(-3, 3); return { id: 'pd', a, s: `<i>p</i> ↦ <i>p</i> ${plusK(a, '<i>p</i>′')}`, f: c => c.map((v, i) => v + a * dP(c)[i]) }; },
    t => { const a = t.pick([-3, -2, 2, 3]); return { id: 'scale', a, s: `<i>p</i>(<i>x</i>) ↦ <i>p</i>(${neg(a)}<i>x</i>)`, f: c => c.map((v, i) => v * a ** i) }; },
    t => { const a = t.nz(-3, 3); return { id: 'xad', a, s: `<i>p</i> ↦ ${sh(a)}<i>p</i>′`, f: c => { const d = dP(c); return [a * d[0], d[0] + a * d[1], d[1]]; } }; }
  ];
  const E3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const opH = (name, M) => `${name}(${M[0].map((_, j) => X(j)).join(', ')}) = (${M.map(linH).join(', ')})`;
  const colWrong = (ans, M, k, how) => { const i = M.findIndex((r, a) => ans[a] !== r[k]); return i < 0 ? '' : how(i); };
  kind({
    id: 'op-matrix', sec: '4.2', type: 'gen', name: 'The matrix of an operator', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const op = t.pick(POLY_OPS)(t), j = t.pick([1, 2, 2]), col = op.f(E3[j]).map(v => v + 0); // + 0 turns −0 into 0
        return keypad({
          data: { op: { id: op.id, a: op.a }, j, col }, prompt: `${OA}: ${op.s} is a linear operator on ${P2DEF}. Find column ${j + 1} of its matrix in the basis 1, <i>x</i>, <i>x</i>².`,
          fields: [0, 1, 2].map(i => matField(i, j)), answer: col, answerHTML: `column ${j + 1} = ${vecH(col)}`,
          hint: `Column ${j + 1} holds the components of ${OA}(${PX[j]}), the operator applied to basis vector ${j + 1}.`,
          diagnose: () => `${OA}(${PX[j]}) = ${polyH(col)}, whose components in 1, <i>x</i>, <i>x</i>² are ${vecH(col)}.`,
          walk: () => [
            { html: `Column ${j + 1} of the matrix holds the components of ${OA} applied to basis vector ${j + 1}, here ${PX[j]}.` },
            { html: `${OA}(${PX[j]}) = ${polyH(col)}, whose components in 1, <i>x</i>, <i>x</i>² are ${vecH(col)}.` },
            { html: `So column ${j + 1} is ${vecH(col)}.` }
          ]
        });
      }
      const n = level === 1 ? 2 : 3;
      for (;;) {
        const F = unimod(t, n, 4), G = [...Array(n)].map(() => nzRow(t, n, -3, 3)), C = invU(tr(F)), M = mulMM(tr(G), C);
        if (C.flat().some(v => Math.abs(v) > 6) || M.flat().some(v => Math.abs(v) > 15) || M.flat().filter(v => v).length < n + 1) continue;
        const k = t.int(0, n - 1), list = `<div class="sys">${F.map((f, j) => `<div>${fv(j)} = ${vecH(f)}, &nbsp; ${OA}${fv(j)} = ${vecH(G[j])}</div>`).join('')}</div>`;
        const eAs = m => lcH(C.map(r => r[m]), F.map((_, j) => fv(j))), Mc = m => M.map(r => r[m]);
        const imgOf = m => `${OA}${ev(m)} = ${lcH(C.map(r => r[m]), F.map((_, j) => OA + fv(j)))} = ${vecH(Mc(m))}`;
        const how0 = { html: `Column <i>k</i> of the matrix is ${OA}${bv('e')}<sub><i>k</i></sub>. Write each ${bv('e')}<sub><i>k</i></sub> through ${F.map((_, j) => fv(j)).join(', ')}; ${OA} keeps sums and multiples.` };
        if (level === 1) return keypad({
          data: { F, G, M }, prompt: `A linear operator ${OA} on <i>K</i><sub>2</sub> sends the basis ${fv(0)}, ${fv(1)} as below. Find its matrix in the standard basis ${ev(0)}, ${ev(1)}.${list}`,
          fields: ['a11', 'a12', 'a21', 'a22'], answer: M.flat(), answerHTML: `<div class="pair">${matx(M)}</div>`,
          hint: `Column 1 is ${OA}${ev(0)}. First write ${ev(0)} = (1, 0) as a combination of ${fv(0)} and ${fv(1)}.`,
          diagnose: ans => { const m = [0, 1].find(c => ans[c] !== M[0][c] || ans[2 + c] !== M[1][c]); return m === undefined ? '' : `${ev(m)} = ${eAs(m)}, so ${imgOf(m)}: column ${m + 1}.`; },
          walk: () => [how0,
            { html: `${ev(0)} = ${eAs(0)}, so ${imgOf(0)}.` },
            { html: `${ev(1)} = ${eAs(1)}, so ${imgOf(1)}.` },
            { html: `The images are the columns:<div class="pair">${matx(M)}</div>` }]
        });
        return keypad({
          data: { F, G, M, k }, prompt: `A linear operator ${OA} on <i>K</i><sub>3</sub> sends the basis ${fv(0)}, ${fv(1)}, ${fv(2)} as below. Find column ${k + 1} of its matrix in the standard basis.${list}`,
          fields: [0, 1, 2].map(i => matField(i, k)), answer: Mc(k), answerHTML: `column ${k + 1} = ${vecH(Mc(k))}`,
          hint: `Column ${k + 1} is ${OA}${ev(k)}. First find the components of ${ev(k)} in the basis ${fv(0)}, ${fv(1)}, ${fv(2)}.`,
          diagnose: () => `${ev(k)} = ${eAs(k)}, so ${imgOf(k)}.`,
          walk: () => [how0,
            { html: `The components of ${ev(k)} = ${vecH(E3[k])}, entry by entry:${entryEqs(F, F.map((_, j) => xi(j)), E3[k])}So ${ev(k)} = ${eAs(k)}.` },
            { html: `${imgOf(k)}: that is column ${k + 1}.` }]
        });
      }
    }
  });

  kind({
    id: 'op-apply', sec: '4.2', type: 'gen', name: 'Using the matrix', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        for (;;) {
          const M = [...Array(3)].map(() => [...Array(3)].map(() => (t.r() < 0.3 ? 0 : t.int(-3, 3)))), c = nzRow(t, 3, -3, 3), y = mulMV(M, c);
          if (columns(M).some(isZero) || c.filter(v => v).length < 2 || y.filter(v => v).length < 2) continue;
          const row = i => `${M[i].map((a, j) => `${par(a)}·${par(c[j])}`).join(' + ')} = ${neg(y[i])}`;
          return keypad({
            data: { M, c, y }, prompt: `A linear operator ${OA} on ${P2DEF}, has this matrix in the basis 1, <i>x</i>, <i>x</i>². Find ${OA}(<i>p</i>) = ${qk(0)} + ${qk(1)}<i>x</i> + ${qk(2)}<i>x</i>² for <i>p</i> = ${polyH(c)}.<div class="pair">${matx(M)}</div>`,
            fields: ['q0', 'q1', 'q2'], answer: y, answerHTML: `${OA}(<i>p</i>) = ${polyH(y)}`,
            hint: `The components of <i>p</i> are ${vecH(c)}. Each component of ${OA}(<i>p</i>) is a row of the matrix times them.`,
            diagnose: ans => { const i = y.findIndex((v, k) => ans[k] !== v); return i < 0 ? '' : `${qk(i)} is row ${i + 1} times ${vecH(c)}: ${row(i)}.`; },
            walk: () => [
              { html: `Row <i>i</i> of the matrix times the components of <i>p</i> gives component <i>i</i> of ${OA}(<i>p</i>). Here <i>p</i> has components ${vecH(c)}.` },
              { html: `Row by row:${cases(y.map((_, i) => [qk(i), row(i)]))}` },
              { html: `So ${OA}(<i>p</i>) = ${polyH(y)}.` }
            ]
          });
        }
      }
      if (level === 1) { // the matrix of a projection of K₂
        for (;;) {
          const F = unimod(t, 2, 4), C = invU(tr(F)), M = mulMM(mulMM(tr(F), [[1, 0], [0, 0]]), C);
          if (M.flat().some(v => Math.abs(v) > 12) || M.flat().filter(v => v).length < 3) continue;
          const [u, w] = F, part = m => `${ev(m)} = ${lcH(C.map(r => r[m]), ['<b>u</b>', '<b>w</b>'])}, so ${OP}${ev(m)} = ${lcH([C[0][m]], ['<b>u</b>'])} = ${vecH(M.map(r => r[m]))}`;
          return keypad({
            data: { F, M }, prompt: `<i>K</i><sub>2</sub> = ${L1} ⊕ ${L2}, with ${L1} spanned by <b>u</b> = ${vecH(u)} and ${L2} by <b>w</b> = ${vecH(w)}. ${OP} projects onto ${L1} along ${L2}. Find its matrix in the standard basis.`,
            fields: ['a11', 'a12', 'a21', 'a22'], answer: M.flat(), answerHTML: `<div class="pair">${matx(M)}</div>`,
            hint: `Column 1 is ${OP}${ev(0)}: split ${ev(0)} = (1, 0) as α<b>u</b> + β<b>w</b>, and keep α<b>u</b>.`,
            diagnose: ans => { const m = [0, 1].find(c => ans[c] !== M[0][c] || ans[2 + c] !== M[1][c]); return m === undefined ? '' : `${part(m)}: column ${m + 1}.`; },
            walk: () => [
              { html: `${OP} keeps the part of a vector in ${L1} and drops the part in ${L2}. Column <i>k</i> is ${OP}${bv('e')}<sub><i>k</i></sub>.` },
              { html: `${part(0)}.` }, { html: `${part(1)}.` },
              { html: `The columns:<div class="pair">${matx(M)}</div>` }
            ]
          });
        }
      }
      for (;;) { // backwards: the entry k that sends x to y
        const M = [...Array(3)].map(() => [...Array(3)].map(() => t.int(-3, 3))), x = nzRow(t, 3, -3, 3), i = t.int(0, 2), j = t.pick([0, 1, 2].filter(c => x[c] !== 0));
        if (M[i][j] === 0 || columns(M).some(isZero) || M.some(isZero)) continue;
        M[i][j] = t.nz(-6, 6);
        const k = M[i][j], y = mulMV(M, x), shown = M.map((r, a) => r.map((v, b) => (a === i && b === j ? KK : v)));
        if (y.some(v => Math.abs(v) > 25)) continue;
        const rest = y[i] - k * x[j], at = v => rest + v * x[j];
        return keypad({
          data: { M, x, y, i, j }, prompt: `A linear operator ${OA} on <i>K</i><sub>3</sub> has the matrix below, with one entry ${KK}. It sends ${vecH(x)} to ${vecH(y)}. Find ${KK}.<div class="pair">${matx(shown)}</div>`,
          fields: ['k'], answer: [k],
          test: ans => ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, row ${i + 1} times ${vecH(x)} is ${neg(at(ans[0]))}, not ${neg(y[i])}.` },
          hint: `Only row ${i + 1} holds ${KK}. Row ${i + 1} times ${vecH(x)} must give component ${i + 1} of the image.`,
          walk: () => [
            { html: `Row ${i + 1} times the components of ${vecH(x)} gives component ${i + 1} of the image, ${neg(y[i])}.` },
            { html: `${shown[i].map((a, b) => `${typeof a === 'string' ? a : par(a)}·${par(x[b])}`).join(' + ')} = ${neg(y[i])}, that is ${rest ? `${neg(rest)} ${plusK(x[j], KK)}` : kc(x[j]) + KK} = ${neg(y[i])}.` },
            { html: `So ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c42-columns', sec: '4.2', name: 'What a column holds',
    prompt: `${OA} is a linear operator on <i>K</i><sub>3</sub>. What does column 2 of its matrix in the basis ${ev(0)}, ${ev(1)}, ${ev(2)} hold?`,
    options: [`The components of ${OA}${ev(1)}`, `The components of ${ev(1)}`, `The second component of ${OA}${ev(0)}, ${OA}${ev(1)} and ${OA}${ev(2)}, in a row`, `The vector that ${OA} sends to ${ev(1)}`],
    correct: 0, explain: `Column <i>k</i> holds where ${OA} sends basis vector <i>k</i>. Knowing all ${OA}${bv('e')}<sub><i>k</i></sub> fixes ${OA}, since it keeps sums and multiples.`
  });
  concept({
    id: 'c42-proj', sec: '4.2', name: 'What a projection does',
    prompt: `${OP} projects <i>K</i> = ${L1} ⊕ ${L2} onto ${L1} along ${L2}. Where does it send a vector of ${L2}?`,
    options: [`To ${ZV}`, 'To itself', `To ${L1}, unchanged`, 'Nowhere: it isn’t defined there'],
    correct: 0, explain: `A vector of ${L2} splits as ${ZV} + itself: its part in ${L1} is ${ZV}, and ${OP} keeps only that part.`
  });
  concept({
    id: 'c42-zero', sec: '4.2', name: 'The zero operator',
    prompt: 'Which operator has the zero matrix in a basis?',
    options: [`The one sending every vector to ${ZV}`, 'The identity', `Only the one on the space {${ZV}}`, 'None: a matrix can’t be all zeros'],
    correct: 0, explain: `Every column is 0, so every basis vector goes to ${ZV}, and then so does every combination of them.`
  });
  const etaI = 'η<sub><i>i</i></sub>', fI = `${bv('f')}<sub><i>i</i></sub>`, fM = `${bv('f')}<sub><i>m</i></sub>`;
  const rowAI = () => `<i>a</i><sub><i>i</i>1</sub>${xi(0)} + ⋯ + <i>a</i><sub><i>in</i></sub>${xin}`;
  const P42 = [
    [`${bv('x')} = ${xi(0)}${ev(0)} + ⋯ + ${xin}${ein}`, `the components of ${bv('x')}`],
    [`${OA}${bv('x')} = ${xi(0)}${OA}${ev(0)} + ⋯ + ${xin}${OA}${ein}`, `${OA} keeps sums and multiples`],
    [`${OA}${ekI} = <i>a</i><sub>1<i>k</i></sub>${fv(0)} + ⋯ + <i>a</i><sub><i>mk</i></sub>${fM}`, `column <i>k</i> of the matrix holds the components of ${OA}${ekI}`],
    [`${OA}${bv('x')} = the sum over <i>i</i> of (${rowAI()})${fI}`, 'put line 3 into line 2, and gather the terms of each ' + fI],
    [`${etaI} = ${rowAI()}`, 'components in a basis are unique']
  ];
  proofLine({
    id: 'p42-components', sec: '4.2', name: 'Components through the matrix',
    prompt: `This proof that the components of ${bv('y')} = ${OA}${bv('x')} are ${etaI} = ${rowAI()} has one wrong line. Tap it.`,
    lines: P42.map((s, i) => (i === 2 ? [`${OA}${ekI} = <i>a</i><sub><i>k</i>1</sub>${fv(0)} + ⋯ + <i>a</i><sub><i>km</i></sub>${fM}`, `row <i>k</i> of the matrix holds the components of ${OA}${ekI}`] : s)),
    wrong: 2, hint: 'Check where the matrix keeps the components of each image.',
    explain: `The components of ${OA}${ekI} fill column <i>k</i>, not row <i>k</i>: ${OA}${ekI} = <i>a</i><sub>1<i>k</i></sub>${fv(0)} + ⋯ + <i>a</i><sub><i>mk</i></sub>${fM}. That is what makes ${etaI} row <i>i</i> times the components.`
  });
  kind({
    id: 'b42-proj', sec: '4.2', type: 'boss', name: 'A projection of K₃', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const F = unimod(t, 3, 4), plane = t.r() < 0.5, keep = plane ? [[1, 0, 0], [0, 1, 0], [0, 0, 0]] : [[0, 0, 0], [0, 0, 0], [0, 0, 1]];
        const C = invU(tr(F)), M = mulMM(mulMM(tr(F), keep), C);
        if (C.flat().some(v => Math.abs(v) > 6) || M.flat().some(v => Math.abs(v) > 15) || M.slice(0, 3).some(r => r[0] === 0 && r[1] === 0) || M.flat().filter(v => v).length < 6) continue;
        const [u, v, w] = F, nm = ['<b>u</b>', '<b>v</b>', '<b>w</b>'], kept = plane ? [0, 1] : [2];
        const onto = plane ? `the plane ${L1} spanned by <b>u</b> = ${vecH(u)} and <b>v</b> = ${vecH(v)}` : `the line ${L1} spanned by <b>w</b> = ${vecH(w)}`;
        const along = plane ? `the line ${L2} spanned by <b>w</b> = ${vecH(w)}` : `the plane ${L2} spanned by <b>u</b> = ${vecH(u)} and <b>v</b> = ${vecH(v)}`;
        const part = m => `${ev(m)} = ${lcH(C.map(r => r[m]), nm)}, so ${OP}${ev(m)} = ${lcH(kept.map(j => C[j][m]), kept.map(j => nm[j]))} = ${vecH(M.map(r => r[m]))}`;
        const ans = [0, 1].flatMap(m => M.map(r => r[m]));
        return keypad({
          data: { F, plane, M }, prompt: `${OP} projects <i>K</i><sub>3</sub> onto ${onto}, along ${along}. Find the first two columns of its matrix in the standard basis.`,
          fields: [0, 1].flatMap(m => [0, 1, 2].map(i => matField(i, m))), answer: ans, answerHTML: `columns 1 and 2: ${vecH(M.map(r => r[0]))} and ${vecH(M.map(r => r[1]))}`,
          hint: `Column 1 is ${OP}${ev(0)}. Split ${ev(0)} over <b>u</b>, <b>v</b>, <b>w</b>, and keep the part in ${L1}.`,
          diagnose: ans2 => { const m = ans2.slice(0, 3).some((x, i) => x !== M[i][0]) ? 0 : 1; return `${part(m)}.`; },
          walk: () => [
            { html: `${OP} keeps the part of a vector in ${L1} and drops the part in ${L2}. Column <i>k</i> is ${OP}${bv('e')}<sub><i>k</i></sub>, so split ${ev(0)} and ${ev(1)} over <b>u</b>, <b>v</b>, <b>w</b>.` },
            { html: `The components of ${ev(0)}, entry by entry:${entryEqs(F, ['α', 'β', 'γ'], [1, 0, 0])}` },
            { html: `${part(0)}.` },
            { html: `${part(1)}.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §4.3 Sums and products of linear operators. (AB)x = A(Bx): B acts first.
  // =====================================================================
  const opPair = (t, lo = -3, hi = 3) => { let M; do M = [0, 1].map(() => [t.int(lo, hi), t.int(lo, hi)]); while (M.some(isZero) || M.flat().filter(v => v).length < 3); return M; };
  const combH = (al, be) => `${kc(al)}${OA} ${plusK(be, OB)}`;
  const dOp = (a, b) => `${OD}² ${plusK(a, OD)} ${plusK(b, OE)}`;
  // A matrix times a vector, worked out: (2·1 + (−1)·3, …) = (−1, …).
  const prodH = (M, x) => `(${M.map(r => r.map((a, j) => `${par(a)}·${par(x[j])}`).join(' + ')).join(', ')}) = ${vecH(mulMV(M, x))}`;
  kind({
    id: 'op-combo', sec: '4.3', type: 'gen', name: 'Sums and multiples', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // (D² + aD + bE)p on polynomials of degree at most 3
        let p; do p = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3), t.nz(-2, 2)]; while (p.filter(v => v).length < 3);
        const a = t.nz(-3, 3), b = t.nz(-3, 3), d1 = dP(p), d2 = dP(d1), q = p.map((_, i) => d2[i] + a * d1[i] + b * p[i]);
        return keypad({
          data: { p, a, b, q }, prompt: `${OD} takes a polynomial to its derivative, and ${OE} leaves it alone. Find (${dOp(a, b)})<i>p</i> = ${qk(0)} + ${qk(1)}<i>x</i> + ${qk(2)}<i>x</i>² + ${qk(3)}<i>x</i>³ for <i>p</i> = ${polyH(p)}.`,
          fields: ['q0', 'q1', 'q2', 'q3'], answer: q, answerHTML: polyH(q),
          hint: `${OD}² is ${OD} twice. Find ${OD}<i>p</i> and ${OD}²<i>p</i>, then add the multiples.`,
          diagnose: ans => { const i = q.findIndex((v, k) => ans[k] !== v); return i < 0 ? '' : `The ${PX[i] === '1' ? 'constant term' : 'coefficient of ' + PX[i]}: ${par(d2[i])} + ${par(a)}·${par(d1[i])} + ${par(b)}·${par(p[i])} = ${neg(q[i])}.`; },
          walk: () => [
            { html: `A sum of operators acts term by term: (${dOp(a, b)})<i>p</i> = ${OD}²<i>p</i> ${plusK(a, `${OD}<i>p</i>`)} ${plusK(b, '<i>p</i>')}. ${OD}² is the product ${OD}${OD}: ${OD} twice.` },
            { html: `${cases([[`${OD}<i>p</i>`, polyH(d1)], [`${OD}²<i>p</i>`, polyH(d2)]])}` },
            { html: `Coefficient by coefficient:${cases(q.map((v, i) => [PX[i], `${neg(d2[i])} + ${par(a)}·${par(d1[i])} + ${par(b)}·${par(p[i])} = ${neg(v)}`]))}So the result is ${polyH(q)}.` }
          ]
        });
      }
      for (;;) {
        const A = opPair(t), B = opPair(t), al = t.nz(-3, 3), be = t.nz(-3, 3), x = nzRow(t, 2, -3, 3);
        const ax = mulMV(A, x), bx = mulMV(B, x), y = lcV([al, be], [ax, bx]), N = A.map((r, i) => r.map((v, j) => al * v + be * B[i][j]));
        if (level === 0 && (y.some(v => Math.abs(v) > 30) || isZero(y))) continue;
        if (level === 1 && (N.flat().filter(v => v).length < 3 || N.flat().some(v => Math.abs(v) > 15))) continue;
        const given = `<div class="sys"><div>${opH(OA, A)}</div><div>${opH(OB, B)}</div></div>`;
        if (level === 0) return keypad({
          data: { A, B, al, be, x }, prompt: `Find (${combH(al, be)})${bv('x')} for ${bv('x')} = ${vecH(x)}.${given}`,
          fields: ['y1', 'y2'], answer: y, answerHTML: `(${combH(al, be)})${vecH(x)} = ${vecH(y)}`,
          hint: `(${combH(al, be)})${bv('x')} = ${kc(al)}${OA}${bv('x')} ${plusK(be, OB + bv('x'))}. Find ${OA}${bv('x')} and ${OB}${bv('x')} first.`,
          diagnose: ans => vecWrong(ans, y, i => `${par(al)}·${par(ax[i])} + ${par(be)}·${par(bx[i])} = ${neg(y[i])}`),
          walk: () => [
            { html: `A sum of operators acts vector by vector: (${combH(al, be)})${bv('x')} = ${kc(al)}${OA}${bv('x')} ${plusK(be, OB + bv('x'))}.` },
            { html: `${cases([[`${OA}${bv('x')}`, prodH(A, x)], [`${OB}${bv('x')}`, prodH(B, x)]])}` },
            { html: `${neg(al)}·${vecH(ax)} ${be < 0 ? '−' : '+'} ${Math.abs(be)}·${vecH(bx)} = ${vecH(y)}.` }
          ]
        });
        return keypad({
          data: { A, B, al, be, N }, prompt: `Write ${combH(al, be)} as a formula:<div class="big">(${combH(al, be)})(${X(0)}, ${X(1)}) = (<i>a</i><sub>11</sub>${X(0)} + <i>a</i><sub>12</sub>${X(1)}, <i>a</i><sub>21</sub>${X(0)} + <i>a</i><sub>22</sub>${X(1)})</div>${given}`,
          fields: ['a11', 'a12', 'a21', 'a22'], answer: N.flat(), answerHTML: opH(`(${combH(al, be)})`, N),
          hint: `Entry by entry: ${neg(al)} times the coefficient in ${OA}, plus ${neg(be)} times the one in ${OB}.`,
          diagnose: ans => { const f = N.flat().findIndex((v, k) => ans[k] !== v), i = f >> 1, j = f & 1; return f < 0 ? '' : `<i>a</i><sub>${i + 1}${j + 1}</sub> = ${par(al)}·${par(A[i][j])} + ${par(be)}·${par(B[i][j])} = ${neg(N[i][j])}.`; },
          walk: () => [
            { html: `(${combH(al, be)})${bv('x')} = ${kc(al)}${OA}${bv('x')} ${plusK(be, OB + bv('x'))}, so each coefficient is ${neg(al)} times ${OA}’s plus ${neg(be)} times ${OB}’s.` },
            { html: cases(N.flat().map((v, f) => [`<i>a</i><sub>${(f >> 1) + 1}${(f & 1) + 1}</sub>`, `${par(al)}·${par(A[f >> 1][f & 1])} + ${par(be)}·${par(B[f >> 1][f & 1])} = ${neg(v)}`])) },
            { html: `So ${opH(`(${combH(al, be)})`, N)}.` }
          ]
        });
      }
    }
  });

  // A 2 × 2 matrix whose entries are [constant, coefficient of k], times a vector of the same kind.
  const linMV = (M, v) => M.map(r => r.reduce((s, [c, d], j) => [s[0] + c * v[j][0], s[1] + d * v[j][0] + c * v[j][1]], [0, 0]));
  const kVec = v => `(${v.map(([c, d]) => kPoly([c, d])).join(', ')})`;
  kind({
    id: 'op-compose', sec: '4.3', type: 'gen', name: 'One after the other', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 2) { // backwards: the k that makes AB = BA
        for (;;) {
          const B = opPair(t), p = t.nz(-3, 3), q = t.int(-3, 3), i = t.int(0, 1), j = 1 - i;
          if (B[i][j] === 0) continue;
          const A = B.map((r, a) => r.map((v, b) => p * v + (a === b ? q : 0))), k = A[i][j];
          if (k === 0 || Math.abs(k) > 12) continue;
          // A with k in place, as [constant, coefficient of k]
          const Ak = A.map((r, a) => r.map((v, b) => (a === i && b === j ? [0, 1] : [v, 0]))), Bk = B.map(r => r.map(v => [v, 0]));
          const col = (M, m) => M.map(r => r[m]), e = m => [[m === 0 ? 1 : 0, 0], [m === 1 ? 1 : 0, 0]];
          // (AB)e_m = A(Be_m) and (BA)e_m = B(Ae_m), entry by entry; find an entry whose k-coefficients differ
          let found = null;
          for (const m of [0, 1]) {
            const ab = linMV(Ak, linMV(Bk, e(m))), ba = linMV(Bk, linMV(Ak, e(m)));
            const r = [0, 1].find(rr => ab[rr][1] !== ba[rr][1]);
            if (r !== undefined && !found) found = { m, r, ab, ba };
          }
          if (!found) continue;
          const shown = A.map((r, a) => r.map((v, b) => (a === i && b === j ? KK : v)));
          const Ah = opH(OA, shown);
          const at = v => { const N = A.map((r, a) => r.map((w, b) => (a === i && b === j ? v : w))); return mulMM(N, B).some((r, a) => r.some((w, b) => w !== mulMM(B, N)[a][b])); };
          const { m, r, ab, ba } = found;
          return keypad({
            data: { A, B, i, j }, prompt: `For which ${KK} is ${OA}${OB} = ${OB}${OA}?<div class="sys"><div>${Ah}</div><div>${opH(OB, B)}</div></div>`,
            fields: ['k'], answer: [k],
            test: ans => (at(ans[0]) ? { ok: false, why: `With ${KK} = ${neg(ans[0])}, (${OA}${OB})${ev(m)} = ${vecH(ab.map(([c, d]) => c + d * ans[0]))} but (${OB}${OA})${ev(m)} = ${vecH(ba.map(([c, d]) => c + d * ans[0]))}.` } : { ok: true, why: '' }),
            hint: `Two operators are equal when they agree on a basis. Compare (${OA}${OB})${ev(0)} with (${OB}${OA})${ev(0)}, and the same for ${ev(1)}.`,
            walk: () => [
              { html: `${OA}${OB} = ${OB}${OA} exactly when both send ${ev(0)} and ${ev(1)} to the same vectors: an operator is fixed by where a basis goes.` },
              { html: `${cases([
                [`(${OA}${OB})${ev(m)}`, `${OA}(${OB}${ev(m)}) = ${OA}${vecH(col(B, m))} = ${kVec(ab)}`],
                [`(${OB}${OA})${ev(m)}`, `${OB}(${OA}${ev(m)}) = ${OB}${kVec(col(Ak, m))} = ${kVec(ba)}`]])}` },
              { html: `Entry ${r + 1}: ${kPoly(ab[r])} = ${kPoly(ba[r])}, so ${KK} = ${neg(k)}. Then the other entries agree too.` }
            ]
          });
        }
      }
      for (;;) {
        const A = opPair(t), B = opPair(t), x = nzRow(t, 2, -3, 3), bx = mulMV(B, x), abx = mulMV(A, bx), ax = mulMV(A, x), bax = mulMV(B, ax);
        if (abx.concat(bax).some(v => Math.abs(v) > 40) || isZero(abx)) continue;
        if (level === 1 && abx.every((v, i) => v === bax[i])) continue;
        const given = `<div class="sys"><div>${opH(OA, A)}</div><div>${opH(OB, B)}</div></div>`;
        const ABh = cases([[`${OB}${bv('x')}`, prodH(B, x)], [`${OA}(${OB}${bv('x')})`, prodH(A, bx)]]);
        if (level === 0) return keypad({
          data: { A, B, x }, prompt: `Find (${OA}${OB})${bv('x')} for ${bv('x')} = ${vecH(x)}.${given}`,
          fields: ['y1', 'y2'], answer: abx, answerHTML: `(${OA}${OB})${vecH(x)} = ${vecH(abx)}`,
          hint: `(${OA}${OB})${bv('x')} = ${OA}(${OB}${bv('x')}): ${OB} acts first.`,
          diagnose: ans => (ans.every((v, i) => v === bax[i]) ? `That is (${OB}${OA})${bv('x')}: ${OA} first. In ${OA}${OB}, ${OB} acts first.` : `${OB}${bv('x')} = ${vecH(bx)}, and ${OA}${vecH(bx)} = ${vecH(abx)}.`),
          walk: () => [
            { html: `(${OA}${OB})${bv('x')} = ${OA}(${OB}${bv('x')}): apply ${OB}, then ${OA} to what it gives.` },
            { html: ABh },
            { html: `So (${OA}${OB})${vecH(x)} = ${vecH(abx)}.` }
          ]
        });
        return keypad({
          data: { A, B, x }, prompt: `For ${bv('x')} = ${vecH(x)}, find (${OA}${OB})${bv('x')} = (<i>u</i><sub>1</sub>, <i>u</i><sub>2</sub>) and (${OB}${OA})${bv('x')} = (<i>v</i><sub>1</sub>, <i>v</i><sub>2</sub>).${given}`,
          fields: ['u1', 'u2', 'v1', 'v2'], answer: abx.concat(bax), answerHTML: `(${OA}${OB})${bv('x')} = ${vecH(abx)}, (${OB}${OA})${bv('x')} = ${vecH(bax)}`,
          hint: `In ${OA}${OB}, ${OB} acts first; in ${OB}${OA}, ${OA} does.`,
          diagnose: ans => (ans[0] === bax[0] && ans[1] === bax[1] && ans[2] === abx[0] && ans[3] === abx[1] ? `Swapped: in ${OA}${OB}, ${OB} acts first.` : ans[0] !== abx[0] || ans[1] !== abx[1] ? `${OB}${bv('x')} = ${vecH(bx)}, and ${OA}${vecH(bx)} = ${vecH(abx)}.` : `${OA}${bv('x')} = ${vecH(ax)}, and ${OB}${vecH(ax)} = ${vecH(bax)}.`),
          walk: () => [
            { html: `(${OA}${OB})${bv('x')} = ${OA}(${OB}${bv('x')}) and (${OB}${OA})${bv('x')} = ${OB}(${OA}${bv('x')}): the right-hand operator acts first.` },
            { html: ABh },
            { html: cases([[`${OA}${bv('x')}`, prodH(A, x)], [`${OB}(${OA}${bv('x')})`, prodH(B, ax)]]) },
            { html: `So ${vecH(abx)} and ${vecH(bax)}: ${OA}${OB} ≠ ${OB}${OA} here.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c43-order', sec: '4.3', name: 'Which acts first',
    prompt: `In (${OA}${OB})${bv('x')}, which operator acts on ${bv('x')} first?`,
    options: [OB, OA, 'Both at once', 'It makes no difference'],
    correct: 0, explain: `(${OA}${OB})${bv('x')} = ${OA}(${OB}${bv('x')}): ${OB} acts on ${bv('x')}, then ${OA} on the result. The order can matter: ${OA}${OB} and ${OB}${OA} may differ.`
  });
  concept({
    id: 'c43-proj', sec: '4.3', name: 'Projecting twice',
    prompt: `${OP} is a projection onto ${L1} along ${L2}. What is ${OP}², that is ${OP}${OP}?`,
    options: [OP, OE, 'The zero operator', `2${OP}`],
    correct: 0, explain: `${OP}${bv('x')} already lies in ${L1}, and ${OP} leaves vectors of ${L1} alone. So ${OP}(${OP}${bv('x')}) = ${OP}${bv('x')}.`
  });
  concept({
    id: 'c43-zero', sec: '4.3', name: 'A product that is zero',
    prompt: `${OA}${OB} is the zero operator. Must ${OA} or ${OB} be zero?`,
    options: [`No: on <i>K</i><sub>2</sub>, ${OA}(${X(0)}, ${X(1)}) = (${X(0)}, 0) and ${OB}(${X(0)}, ${X(1)}) = (0, ${X(1)}) give ${OA}${OB} = 0`, 'Yes, as with numbers', `Yes: ${OA} must be`, 'Only on a space of dimension 1'],
    correct: 0, explain: `${OB} sends everything into the second axis, which ${OA} sends to ${ZV}. Neither is zero, but ${OA}${OB} is.`
  });
  proofNext({
    id: 'p43-linear', sec: '4.3', name: 'A product is linear',
    prompt: `Claim: if ${OA} and ${OB} are linear operators, so is ${OA}${OB}. So far:${sofar([
      [`(${OA}${OB})(${bv('x')} + ${bv('y')}) = ${OA}(${OB}(${bv('x')} + ${bv('y')}))`, `the product applies ${OB}, then ${OA}`],
      [`= ${OA}(${OB}${bv('x')} + ${OB}${bv('y')})`, `${OB} is linear`]])}Which line comes next?`,
    options: [
      [`= ${OA}(${OB}${bv('x')}) + ${OA}(${OB}${bv('y')}) = (${OA}${OB})${bv('x')} + (${OA}${OB})${bv('y')}`, `${OA} is linear`],
      [`= ${OB}(${OA}${bv('x')}) + ${OB}(${OA}${bv('y')})`, `${OA} is linear`],
      [`= ${OA}(${OB}${bv('x')}) + ${OB}${bv('y')}`, `${OA} keeps sums`]
    ], correct: 0, hint: `${OA} now acts on a sum. What does a linear operator do with one?`,
    explain: `${OA} splits the sum, and each piece is the product applied to one vector. Multiples go through the same way, so ${OA}${OB} is linear. The second choice swaps the order of the operators.`
  });
  kind({
    id: 'b43-undo', sec: '4.3', type: 'boss', name: 'Undo an operator', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const p = [t.int(-4, 4), t.int(-4, 4), t.nz(-3, 3)], a = t.nz(-3, 3), b = t.pick([-2, -1, 1, 2]);
        const d1 = dP(p), d2 = dP(d1), q = p.map((_, i) => d2[i] + a * d1[i] + b * p[i]);
        if (q.some(v => Math.abs(v) > 30) || q.filter(v => v).length < 3 || p.filter(v => v).length < 2) continue;
        const Q = dOp(a, b);
        return keypad({
          data: { p, a, b, q }, prompt: `${OD} takes a polynomial to its derivative, and ${OE} leaves it alone. Find the <i>p</i> = ${pk(0)} + ${pk(1)}<i>x</i> + ${pk(2)}<i>x</i>² in ${P2} with<div class="big">(${Q})<i>p</i> = ${polyH(q)}</div>`,
          fields: ['p0', 'p1', 'p2'], answer: p, answerHTML: `<i>p</i> = ${polyH(p)}`,
          hint: `Work out (${Q})<i>p</i> for <i>p</i> = ${pk(0)} + ${pk(1)}<i>x</i> + ${pk(2)}<i>x</i>², and match coefficients from <i>x</i>² down.`,
          diagnose: ans => { const d = dP(ans), dd = dP(d), got = ans.map((_, i) => dd[i] + a * d[i] + b * ans[i]); return `(${Q})(${polyH(ans)}) = ${polyH(got)}, not ${polyH(q)}.`; },
          walk: () => [
            { html: `For <i>p</i> = ${pk(0)} + ${pk(1)}<i>x</i> + ${pk(2)}<i>x</i>²: ${OD}<i>p</i> = ${pk(1)} + 2${pk(2)}<i>x</i> and ${OD}²<i>p</i> = 2${pk(2)}. So (${Q})<i>p</i> has${cases([
              ['<i>x</i>²', `${kc(b)}${pk(2)}`],
              ['<i>x</i>', `${kc(2 * a)}${pk(2)} ${plusK(b, pk(1))}`],
              ['1', `2${pk(2)} ${plusK(a, pk(1))} ${plusK(b, pk(0))}`]])}` },
            { html: `From the top: ${kc(b)}${pk(2)} = ${neg(q[2])} gives ${pk(2)} = ${neg(p[2])}. Then ${neg(2 * a * p[2])} ${plusK(b, pk(1))} = ${neg(q[1])} gives ${pk(1)} = ${neg(p[1])}. Then ${neg(2 * p[2] + a * p[1])} ${plusK(b, pk(0))} = ${neg(q[0])} gives ${pk(0)} = ${neg(p[0])}.` },
            { html: `So <i>p</i> = ${polyH(p)}. It is the only one: the coefficient of ${pk(2)}, ${pk(1)}, ${pk(0)} is ${neg(b)} each time, never 0.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // =====================================================================
  // §4.4 Corresponding operations on matrices. Matrices are drawn between double bars (matx), determinants between single ones.
  // =====================================================================
  const cij = (i, j) => `<i>c</i><sub>${i + 1}${j + 1}</sub>`;
  const colOf = (M, j) => M.map(r => r[j]);
  const rowCol = (A, B, i, j) => `${A[i].map((a, k) => `${par(a)}·${par(B[k][j])}`).join(' + ')} = ${neg(dotV(A[i], colOf(B, j)))}`;
  const named = (pairs) => `<div class="pair">${pairs.map(([n, M]) => `<span>${n} =</span>${typeof M === 'string' ? M : matx(M)}`).join('')}</div>`;
  const randMat = (t, m, n, lo = -3, hi = 3) => [...Array(m)].map(() => [...Array(n)].map(() => t.int(lo, hi)));
  const prodCases = (A, B) => cases(mulMM(A, B).flatMap((r, i) => r.map((_, j) => [cij(i, j), rowCol(A, B, i, j)])));
  const IA = '<i>A</i>', IB = '<i>B</i>', IC = '<i>C</i>';
  kind({
    id: 'mat-product', sec: '4.4', type: 'gen', name: 'Row times column', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const A = randMat(t, 3, 3), B = randMat(t, 3, 3), i = t.int(0, 2), j = t.int(0, 2), c = mulMM(A, B)[i][j];
          if (c === 0 || A[i].filter(v => v).length < 2 || colOf(B, j).filter(v => v).length < 2) continue;
          return keypad({
            data: { A, B, i, j }, prompt: `Find ${cij(i, j)}, the entry of <i>C</i> = <i>AB</i> in row ${i + 1} and column ${j + 1}.${named([[IA, A], [IB, B]])}`,
            fields: [`c${i + 1}${j + 1}`], answer: [c],
            hint: `Row ${i + 1} of ${IA} times column ${j + 1} of ${IB}: multiply entry by entry, then add.`,
            diagnose: () => `${cij(i, j)} = ${rowCol(A, B, i, j)}.`,
            walk: () => [
              { html: `Entry (${i + 1}, ${j + 1}) of ${IA}${IB} is row ${i + 1} of ${IA} times column ${j + 1} of ${IB}.` },
              { html: `Row ${vecH(A[i])} times column ${vecH(colOf(B, j))}: ${rowCol(A, B, i, j)}.` },
              { html: `So ${cij(i, j)} = ${neg(c)}.` }
            ]
          });
        }
        if (level === 1) {
          const A = randMat(t, 2, 3), B = randMat(t, 3, 2), C = mulMM(A, B);
          if (A.some(isZero) || columns(B).some(isZero) || C.flat().filter(v => v).length < 3 || C.flat().some(v => Math.abs(v) > 20)) continue;
          return keypad({
            data: { A, B }, prompt: `${IA} is 2 × 3 and ${IB} is 3 × 2. Find their product <i>C</i> = ${IA}${IB}, a 2 × 2 matrix.${named([[IA, A], [IB, B]])}`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: C.flat(), answerHTML: named([[`${IA}${IB}`, C]]),
            hint: `Entry (<i>i</i>, <i>j</i>) is row <i>i</i> of ${IA} times column <i>j</i> of ${IB}: three products each.`,
            diagnose: ans => { const f = C.flat().findIndex((v, k) => ans[k] !== v); return f < 0 ? '' : `${cij(f >> 1, f & 1)} = ${rowCol(A, B, f >> 1, f & 1)}.`; },
            walk: () => [
              { html: `Entry (<i>i</i>, <i>j</i>) of ${IA}${IB} is row <i>i</i> of ${IA} times column <i>j</i> of ${IB}.` },
              { html: prodCases(A, B) },
              { html: `So ${named([[`${IA}${IB}`, C]])}` }
            ]
          });
        }
        // backwards: the entry k of A that gives one entry of AB
        const A = randMat(t, 3, 3), B = randMat(t, 3, 3), i = t.int(0, 2), j = t.int(0, 2), m = t.int(0, 2);
        if (B[m][j] === 0 || colOf(B, j).filter(v => v).length < 2) continue;
        A[i][m] = t.nz(-6, 6);
        const k = A[i][m], c = mulMM(A, B)[i][j], rest = c - k * B[m][j];
        if (Math.abs(c) > 30) continue;
        const shown = A.map((r, a) => r.map((v, b) => (a === i && b === m ? KK : v))), at = v => rest + v * B[m][j];
        return keypad({
          data: { A, B, i, j, m, c }, prompt: `One entry of ${IA} is ${KK}, and the entry ${cij(i, j)} of ${IA}${IB} is ${neg(c)}. Find ${KK}.${named([[IA, shown], [IB, B]])}`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, row ${i + 1} times column ${j + 1} is ${neg(at(ans[0]))}, not ${neg(c)}.` }),
          hint: `${cij(i, j)} is row ${i + 1} of ${IA}, which holds ${KK}, times column ${j + 1} of ${IB}.`,
          walk: () => [
            { html: `${cij(i, j)} is row ${i + 1} of ${IA} times column ${j + 1} of ${IB}.` },
            { html: `${shown[i].map((a, b) => `${typeof a === 'string' ? a : par(a)}·${par(B[b][j])}`).join(' + ')} = ${neg(c)}, that is ${rest ? `${neg(rest)} ${plusK(B[m][j], KK)}` : kc(B[m][j]) + KK} = ${neg(c)}.` },
            { html: `So ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'op-to-matrix', sec: '4.4', type: 'gen', name: 'The matrix of a product', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) { // the formula of AB on K₂ is the product of the two formulas' matrices
        for (;;) {
          const A = opPair(t), B = opPair(t), C = mulMM(A, B);
          if (C.flat().filter(v => v).length < 3 || C.flat().some(v => Math.abs(v) > 20)) continue;
          return keypad({
            data: { A, B }, prompt: `Write ${OA}${OB} as a formula:<div class="big">(${OA}${OB})(${X(0)}, ${X(1)}) = (<i>c</i><sub>11</sub>${X(0)} + <i>c</i><sub>12</sub>${X(1)}, <i>c</i><sub>21</sub>${X(0)} + <i>c</i><sub>22</sub>${X(1)})</div><div class="sys"><div>${opH(OA, A)}</div><div>${opH(OB, B)}</div></div>`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: C.flat(), answerHTML: opH(`(${OA}${OB})`, C),
            hint: `The matrix of ${OA}${OB} is the matrix of ${OA} times the matrix of ${OB}, in that order. Each matrix holds its formula’s coefficients.`,
            diagnose: ans => { const f = C.flat().findIndex((v, k) => ans[k] !== v); return f < 0 ? '' : `${cij(f >> 1, f & 1)} = ${rowCol(A, B, f >> 1, f & 1)}: row ${(f >> 1) + 1} of ${OA}’s matrix times column ${(f & 1) + 1} of ${OB}’s.`; },
            walk: () => [
              { html: `The matrix of ${OA}${OB} is (matrix of ${OA})(matrix of ${OB}). The matrices hold the coefficients:${named([[OA, A], [OB, B]])}` },
              { html: prodCases(A, B) },
              { html: `So ${opH(`(${OA}${OB})`, C)}.` }
            ]
          });
        }
      }
      if (level === 1) { // two operators on P₂: a column of the matrix of AB is A(B(x^j))
        for (;;) {
          const a = t.pick(POLY_OPS)(t), b = t.pick(POLY_OPS)(t), j = t.pick([1, 2, 2]);
          if (a.id === b.id) continue;
          const mid = b.f(E3[j]).map(v => v + 0), col = a.f(mid).map(v => v + 0);
          if (col.filter(v => v).length < 1 || isZero(mid)) continue;
          return keypad({
            data: { a: { id: a.id, a: a.a }, b: { id: b.id, a: b.a }, j, col }, prompt: `Two linear operators on ${P2DEF}:<div class="sys"><div>${OA}: ${a.s}</div><div>${OB}: ${b.s}</div></div>Find column ${j + 1} of the matrix of ${OA}${OB} in the basis 1, <i>x</i>, <i>x</i>².`,
            fields: [0, 1, 2].map(i => `c${i + 1}${j + 1}`), answer: col, answerHTML: `column ${j + 1} = ${vecH(col)}`,
            hint: `Column ${j + 1} holds the components of (${OA}${OB})(${PX[j]}) = ${OA}(${OB}(${PX[j]})): ${OB} first.`,
            diagnose: () => `${OB}(${PX[j]}) = ${polyH(mid)}, and ${OA} sends that to ${polyH(col)}.`,
            walk: () => [
              { html: `Column ${j + 1} of the matrix of ${OA}${OB} holds the components of (${OA}${OB})(${PX[j]}) = ${OA}(${OB}(${PX[j]})).` },
              { html: cases([[`${OB}(${PX[j]})`, polyH(mid)], [`${OA}(${polyH(mid)})`, polyH(col)]]) },
              { html: `So column ${j + 1} is ${vecH(col)}. Multiplying the two matrices gives the same column.` }
            ]
          });
        }
      }
      const a = t.nz(-3, 3), k = t.int(2, 4), s = k * a, col = [s * s, 2 * s, 1]; // T shifts by a; T^k shifts by ka
      return keypad({
        data: { a, k, col }, prompt: `<i>T</i>: <i>p</i>(<i>x</i>) ↦ <i>p</i>${sh(a)} is a linear operator on ${P2DEF}. Find column 3 of the matrix of <i>T</i><sup>${k}</sup> = ${Array(k).fill('<i>T</i>').join('')} in the basis 1, <i>x</i>, <i>x</i>².`,
        fields: ['c13', 'c23', 'c33'], answer: col, answerHTML: `column 3 = ${vecH(col)}`,
        hint: `Each <i>T</i> adds ${neg(a)} to <i>x</i>. What does applying it ${k} times do?`,
        diagnose: () => `<i>T</i><sup>${k}</sup> shifts by ${k}·${par(a)} = ${neg(s)}: <i>x</i>² ↦ ${sh(s)}² = ${polyH(col)}.`,
        walk: () => [
          { html: `Column 3 holds the components of <i>T</i><sup>${k}</sup>(<i>x</i>²). Each <i>T</i> replaces <i>x</i> by ${sh(a)}, so ${k} of them replace it by ${sh(s)}.` },
          { html: `<i>T</i><sup>${k}</sup>(<i>x</i>²) = ${sh(s)}² = ${polyH(col)}.` },
          { html: `So column 3 is ${vecH(col)}. Multiplying the matrix of <i>T</i> by itself ${k} times gives the same.` }
        ]
      });
    }
  });

  concept({
    id: 'c44-size', sec: '4.4', name: 'The size of a product',
    prompt: `${IA} is 2 × 3 and ${IB} is 3 × 4. What size is ${IA}${IB}?`,
    options: ['2 × 4', '3 × 3', '2 × 3', `It isn’t defined`],
    correct: 0, explain: `A row of ${IA} has 3 entries and a column of ${IB} has 3, so they multiply. ${IA}${IB} has a row for each row of ${IA} and a column for each column of ${IB}: 2 × 4.`
  });
  concept({
    id: 'c44-order', sec: '4.4', name: 'Which matrix goes first',
    prompt: `The matrix of ${OA}${OB}, which applies ${OB} first, is which product of their matrices?`,
    options: [`(matrix of ${OA})(matrix of ${OB})`, `(matrix of ${OB})(matrix of ${OA})`, 'Either: they are equal', 'Neither: it is their sum'],
    correct: 0, explain: `The products keep the same order: the matrix of ${OA}${OB} is the matrix of ${OA} times the matrix of ${OB}, though ${OB} acts first on a vector.`
  });
  concept({
    id: 'c44-identity', sec: '4.4', name: 'The identity matrix',
    prompt: `<i>E</i> has 1 down the diagonal and 0 elsewhere. What is ${IA}<i>E</i>, for a square ${IA} of the same size?`,
    options: [IA, '<i>E</i>', 'The zero matrix', `${IA} with its diagonal set to 1`],
    correct: 0, explain: `Column <i>j</i> of <i>E</i> has a 1 only in place <i>j</i>, so row <i>i</i> of ${IA} times it picks out <i>a</i><sub><i>ij</i></sub>. Every entry stays: ${IA}<i>E</i> = ${IA}, and <i>E</i>${IA} = ${IA} the same way.`
  });
  const aik = '<i>a</i><sub><i>ik</i></sub>';
  proofOrder({
    id: 'p44-entry', sec: '4.4', name: 'Why row times column',
    prompt: `Put the lines in order to prove that the matrix of ${OA}${OB} has entries <i>c</i><sub><i>ij</i></sub> = <i>a</i><sub><i>i</i>1</sub><i>b</i><sub>1<i>j</i></sub> + ⋯ + <i>a</i><sub><i>in</i></sub><i>b</i><sub><i>nj</i></sub>.`,
    steps: [
      [`${OB}${bv('e')}<sub><i>j</i></sub> = <i>b</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ + <i>b</i><sub><i>nj</i></sub>${ein}`, `column <i>j</i> of the matrix of ${OB}`],
      [`(${OA}${OB})${bv('e')}<sub><i>j</i></sub> = <i>b</i><sub>1<i>j</i></sub>${OA}${ev(0)} + ⋯ + <i>b</i><sub><i>nj</i></sub>${OA}${ein}`, `${OA} keeps sums and multiples`],
      [`${OA}${ekI} = <i>a</i><sub>1<i>k</i></sub>${ev(0)} + ⋯ + <i>a</i><sub><i>nk</i></sub>${ein}`, `column <i>k</i> of the matrix of ${OA}`],
      [`Component <i>i</i> of (${OA}${OB})${bv('e')}<sub><i>j</i></sub> is <i>a</i><sub><i>i</i>1</sub><i>b</i><sub>1<i>j</i></sub> + ⋯ + <i>a</i><sub><i>in</i></sub><i>b</i><sub><i>nj</i></sub>`, `put line 3 into line 2, and keep the terms of ${bv('e')}<sub><i>i</i></sub>`],
      ['That is <i>c</i><sub><i>ij</i></sub>: row <i>i</i> of the first matrix times column <i>j</i> of the second', `column <i>j</i> of the matrix of ${OA}${OB} holds (${OA}${OB})${bv('e')}<sub><i>j</i></sub>`]
    ],
    alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4], [2, 0, 1, 3, 4]],
    hint: `Start from where ${OB} sends ${bv('e')}<sub><i>j</i></sub>, then let ${OA} act.`,
    explain: `${OB} sends ${bv('e')}<sub><i>j</i></sub> to a combination of the ${ekI}, with the numbers of column <i>j</i> of ${OB}. ${OA} sends each ${ekI} to column <i>k</i> of ${OA}. Collecting ${bv('e')}<sub><i>i</i></sub> multiplies row <i>i</i> of ${OA} by column <i>j</i> of ${OB}.`
  });
  kind({
    id: 'b44-chain', sec: '4.4', type: 'boss', name: 'A chain of three', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const A = randMat(t, 2, 3, -2, 2), B = randMat(t, 3, 3, -2, 2), C = randMat(t, 3, 2, -2, 2), BC = mulMM(B, C), D = mulMM(A, BC);
        if ([A, B].some(M => M.some(isZero)) || columns(C).some(isZero) || D.flat().filter(v => v).length < 3 || D.flat().some(v => Math.abs(v) > 30) || BC.flat().some(v => Math.abs(v) > 12)) continue;
        return keypad({
          data: { A, B, C }, prompt: `Find the 2 × 2 matrix ${IA}${IB}${IC}.${named([[IA, A], [IB, B], [IC, C]])}`,
          fields: ['c11', 'c12', 'c21', 'c22'], answer: D.flat(), answerHTML: named([[`${IA}${IB}${IC}`, D]]),
          hint: `Find ${IB}${IC} first, a 3 × 2 matrix. Then multiply ${IA} by it.`,
          diagnose: ans => { const f = D.flat().findIndex((v, k) => ans[k] !== v); return f < 0 ? '' : `With ${IB}${IC} found first, ${cij(f >> 1, f & 1)} = ${rowCol(A, BC, f >> 1, f & 1)}.`; },
          walk: () => [
            { html: `A product of three can be grouped either way. Take ${IB}${IC} first: 3 × 3 times 3 × 2 is 3 × 2.${named([[`${IB}${IC}`, BC]])}` },
            { html: `Then ${IA}(${IB}${IC}), row times column:${prodCases(A, BC)}` },
            { html: `So ${named([[`${IA}${IB}${IC}`, D]])}` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §4.5 Further properties of matrix multiplication
  // =====================================================================
  const detOf = M => `det ${M}`;
  kind({
    id: 'det-product', sec: '4.5', type: 'gen', name: 'Determinant of a product', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const A = randMat(t, 2, 2, -4, 4), B = randMat(t, 2, 2, -4, 4), dA = det(A), dB = det(B);
          if (!dA || !dB || Math.abs(dA * dB) > 99) continue;
          return keypad({
            data: { A, B }, prompt: `Find det ${IA}${IB}.${named([[IA, A], [IB, B]])}`,
            fields: ['det'], answer: [dA * dB],
            hint: `There is no need to multiply the matrices: det ${IA}${IB} = det ${IA} · det ${IB}.`,
            diagnose: () => `det ${IA} = ${det2Text(A)} and det ${IB} = ${det2Text(B)}.`,
            walk: () => [
              { html: `The determinant of a product is the product of the determinants: det ${IA}${IB} = det ${IA} · det ${IB}.` },
              { html: cases([[`det ${IA}`, det2Text(A)], [`det ${IB}`, det2Text(B)]]) },
              { html: `So det ${IA}${IB} = ${par(dA)}·${par(dB)} = ${neg(dA * dB)}.` }
            ]
          });
        }
        if (level === 1) {
          const A = randMat(t, 3, 3, -2, 2), B = randMat(t, 3, 3, -2, 2), dA = det(A), dB = det(B);
          if (!dA || !dB || Math.abs(dA) > 4 || Math.abs(dB) > 6) continue;
          const ans = dA * dA * dB;
          return keypad({
            data: { A, B }, prompt: `Find det ${IA}²${IB}, that is det ${IA}${IA}${IB}.${named([[IA, A], [IB, B]])}`,
            fields: ['det'], answer: [ans],
            hint: `det ${IA}${IA}${IB} = det ${IA} · det ${IA} · det ${IB}. Two 3 × 3 determinants are enough.`,
            diagnose: a2 => (a2[0] === dA * dB ? `That is det ${IA}${IB}. ${IA} comes in twice.` : `det ${IA} = ${neg(dA)} and det ${IB} = ${neg(dB)}.`),
            walk: () => [
              { html: `det ${IA}${IA}${IB} = det ${IA} · det ${IA} · det ${IB}, one factor for each matrix in the product.` },
              { html: cases([[`det ${IA}`, exp3(A)], [`det ${IB}`, exp3(B)]]) },
              { html: `So det ${IA}²${IB} = ${par(dA)}²·${par(dB)} = ${neg(ans)}.` }
            ]
          });
        }
        // backwards: one entry k of A, and det AB given
        const A = randMat(t, 2, 2, -4, 4), B = randMat(t, 2, 2, -4, 4), i = t.int(0, 1), j = t.int(0, 1), dB = det(B);
        A[i][j] = t.nz(-6, 6);
        const k = A[i][j], cof = cofSign(i, j) * A[1 - i][1 - j], dA = det(A), D = dA * dB;
        if (!dB || !cof || !dA || Math.abs(D) > 120) continue;
        const rest = dA - cof * k, shown = A.map((r, a) => r.map((v, b) => (a === i && b === j ? KK : v)));
        const at = v => (rest + cof * v) * dB;
        return keypad({
          data: { A, B, i, j, D }, prompt: `One entry of ${IA} is ${KK}, and det ${IA}${IB} = ${neg(D)}. Find ${KK}.${named([[IA, shown], [IB, B]])}`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, det ${IA} = ${neg(rest + cof * ans[0])}, and det ${IA}${IB} = ${neg(rest + cof * ans[0])}·${par(dB)} = ${neg(at(ans[0]))}.` }),
          hint: `det ${IA}${IB} = det ${IA} · det ${IB}. Find det ${IB}, then what det ${IA} must be.`,
          walk: () => [
            { html: `det ${IA}${IB} = det ${IA} · det ${IB}, and det ${IB} = ${det2Text(B)}. So det ${IA} = ${neg(D)} / ${par(dB)} = ${neg(dA)}.` },
            { html: `det ${IA} = ${rest ? `${neg(rest)} ${plusK(cof, KK)}` : kc(cof) + KK} = ${neg(dA)}.` },
            { html: `So ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  const sameM = (P, Q) => P.every((r, i) => r.every((v, j) => v === Q[i][j]));
  kind({
    id: 'commute', sec: '4.5', type: 'gen', name: 'Order and powers', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const A = randMat(t, 2, 2), B = randMat(t, 2, 2), AB = mulMM(A, B), BA = mulMM(B, A), C = AB.map((r, i) => r.map((v, j) => v - BA[i][j]));
          if (A.some(isZero) || B.some(isZero) || C.flat().filter(v => v).length < 3) continue;
          return keypad({
            data: { A, B }, prompt: `Find ${IA}${IB} − ${IB}${IA}.${named([[IA, A], [IB, B]])}`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: C.flat(), answerHTML: named([[`${IA}${IB} − ${IB}${IA}`, C]]),
            hint: `Find ${IA}${IB} and ${IB}${IA}, row times column, then subtract entry by entry.`,
            diagnose: ans => (isZero(ans) ? `${IA}${IB} and ${IB}${IA} differ here: the order matters.` : `${IA}${IB} has rows ${AB.map(vecH).join(', ')}, and ${IB}${IA} has rows ${BA.map(vecH).join(', ')}.`),
            walk: () => [
              { html: `Matrix products depend on the order. Find both, row times column:${named([[`${IA}${IB}`, AB], [`${IB}${IA}`, BA]])}` },
              { html: `Subtract entry by entry:${named([[`${IA}${IB} − ${IB}${IA}`, C]])}` }
            ]
          });
        }
        if (level === 1) {
          const A = randMat(t, 2, 2, -2, 2), A2 = mulMM(A, A), A3 = mulMM(A2, A);
          if (A.flat().filter(v => v).length < 3 || A3.flat().some(v => Math.abs(v) > 40) || A3.flat().filter(v => v).length < 3) continue;
          return keypad({
            data: { A }, prompt: `Find ${IA}³ = ${IA}${IA}${IA}.${named([[IA, A]])}`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: A3.flat(), answerHTML: named([[`${IA}³`, A3]]),
            hint: `Find ${IA}² = ${IA}${IA} first, then ${IA}²·${IA}. Powers are not taken entry by entry.`,
            diagnose: ans => (ans.every((v, k) => v === A.flat()[k] ** 3) ? `Cubing each entry isn’t ${IA}³: it is ${IA}${IA}${IA}, row times column.` : `${IA}² has rows ${A2.map(vecH).join(', ')}; multiply it by ${IA} once more.`),
            walk: () => [
              { html: `${IA}³ = (${IA}${IA})${IA}: associativity: grouping doesn’t matter, so square first.${named([[`${IA}²`, A2]])}` },
              { html: `Then ${IA}²·${IA}, row times column:${prodCases(A2, A)}` },
              { html: `So ${named([[`${IA}³`, A3]])}` }
            ]
          });
        }
        // which matrices commute with A? Pick every one.
        const A = randMat(t, 2, 2), p = t.nz(-2, 2), q = t.int(-3, 3), E2 = [[1, 0], [0, 1]];
        if (A[0][1] === 0 && A[1][0] === 0 || A.flat().filter(v => v).length < 3) continue;
        const cands = t.shuffle([
          { M: A.map((r, i) => r.map((v, j) => p * v + (i === j ? q : 0))), how: `${kc(p)}${IA} ${q ? plusK(q, '<i>E</i>') : ''}`.trim() },
          { M: mulMM(A, A), how: `${IA}²` },
          { M: tr(A), how: `${IA}ᵀ, the transpose` },
          { M: randMat(t, 2, 2), how: 'another matrix' },
          { M: [[0, 1], [1, 0]], how: 'the swap matrix' },
          { M: [[1, 0], [0, 0]], how: 'a projection' }
        ]).slice(0, 4);
        cands.forEach(o => { o.ok = sameM(mulMM(A, o.M), mulMM(o.M, A)); });
        if (!cands.some(o => o.ok) || cands.every(o => o.ok) || new Set(cands.map(o => JSON.stringify(o.M))).size < 4) continue;
        return choice({
          prompt: `Which of these matrices <i>M</i> commute with ${IA}, so that ${IA}<i>M</i> = <i>M</i>${IA}? Pick every one.${named([[IA, A]])}`, multi: true, fixed: true,
          options: cands.map(o => matx(o.M)), correct: cands.map((o, k) => (o.ok ? k : -1)).filter(k => k >= 0), data: { A, cands },
          diagnose: pk => { const o = cands.find((c, k) => c.ok !== pk.includes(k)); return o ? `${matx(o.M)}: ${o.ok ? `it is ${o.how}, and ${IA} commutes with its own powers and with <i>E</i>` : `${IA}<i>M</i> and <i>M</i>${IA} differ`}.` : ''; },
          hint: `${IA} commutes with itself, its powers and <i>E</i>, so with any combination of them. Check the others by multiplying both ways.`,
          walk: () => [{ html: `${IA} commutes with ${IA}, ${IA}² and <i>E</i>, so with every combination of them. Any other matrix has to be checked both ways.` }]
            .concat(cands.map(o => ({ html: `${matx(o.M)}: ${o.ok ? 'commutes' : 'doesn’t commute'}. ${IA}<i>M</i> = ${matx(mulMM(A, o.M))}, <i>M</i>${IA} = ${matx(mulMM(o.M, A))}.` })))
        }, seed);
      }
    }
  });

  concept({
    id: 'c45-assoc', sec: '4.5', name: 'Grouping a product',
    prompt: `Is (${IA}${IB})${IC} = ${IA}(${IB}${IC}) for matrices of fitting sizes?`,
    options: [`Yes: both are the matrix of the operator that applies ${IC}, then ${IB}, then ${IA}`, 'Only for square matrices', 'Only if they commute', 'No'],
    correct: 0, explain: `Applying ${IC}, then ${IB}, then ${IA} is one operator, however the steps are grouped. Its matrix is both products.`
  });
  concept({
    id: 'c45-transpose', sec: '4.5', name: 'Transposing a product',
    prompt: `What is (${IA}${IB})ᵀ, the transpose of a product?`,
    options: [`${IB}ᵀ${IA}ᵀ`, `${IA}ᵀ${IB}ᵀ`, `${IA}${IB}`, `${IB}${IA}`],
    correct: 0, explain: `Entry (<i>i</i>, <i>j</i>) of (${IA}${IB})ᵀ is row <i>j</i> of ${IA} times column <i>i</i> of ${IB}: that is row <i>i</i> of ${IB}ᵀ times column <i>j</i> of ${IA}ᵀ. The order reverses.`
  });
  concept({
    id: 'c45-det', sec: '4.5', name: 'Determinants multiply',
    prompt: `det ${IA} = 3 and det ${IB} = −2, both 3 × 3. What is det ${IA}${IB}?`,
    options: ['−6', '1', '−8', 'It depends on the entries'],
    correct: 0, explain: `det ${IA}${IB} = det ${IA} · det ${IB} = 3·(−2) = −6, whatever the entries.`
  });
  const IAT = `${IA}ᵀ`, IBT = `${IB}ᵀ`;
  const P45 = [
    [`Entry (<i>i</i>, <i>j</i>) of (${IA}${IB})ᵀ is entry (<i>j</i>, <i>i</i>) of ${IA}${IB}`, 'transposing swaps rows and columns'],
    [`= <i>a</i><sub><i>j</i>1</sub><i>b</i><sub>1<i>i</i></sub> + ⋯ + <i>a</i><sub><i>jn</i></sub><i>b</i><sub><i>ni</i></sub>`, `row <i>j</i> of ${IA} times column <i>i</i> of ${IB}`],
    [`= <i>b</i><sub>1<i>i</i></sub><i>a</i><sub><i>j</i>1</sub> + ⋯ + <i>b</i><sub><i>ni</i></sub><i>a</i><sub><i>jn</i></sub>`, 'numbers commute'],
    [`= row <i>i</i> of ${IBT} times column <i>j</i> of ${IAT}`, `row <i>i</i> of ${IBT} is column <i>i</i> of ${IB}, and column <i>j</i> of ${IAT} is row <i>j</i> of ${IA}`],
    [`= entry (<i>i</i>, <i>j</i>) of ${IBT}${IAT}`, 'row times column']
  ];
  proofLine({
    id: 'p45-transpose', sec: '4.5', name: 'The transpose of a product',
    prompt: `This proof that (${IA}${IB})ᵀ = ${IBT}${IAT} has one wrong line. Tap it.`,
    lines: P45.map((s, i) => (i === 3 ? [`= row <i>i</i> of ${IAT} times column <i>j</i> of ${IBT}`, `row <i>i</i> of ${IAT} is column <i>i</i> of ${IA}`] : s)),
    wrong: 3, hint: `Check which matrix each row and column in line 4 comes from.`,
    explain: `The numbers <i>b</i><sub>1<i>i</i></sub>, …, <i>b</i><sub><i>ni</i></sub> are column <i>i</i> of ${IB}, which is row <i>i</i> of ${IBT}, not of ${IAT}. That is why the order reverses.`
  });
  kind({
    id: 'b45-power', sec: '4.5', type: 'boss', name: 'A high power', levels: 1,
    make(level, seed) {
      const t = tools(seed), a = t.pick([1, -1, 2, -2]), b = t.nz(-3, 3), n = Math.abs(a) === 1 ? t.int(6, 12) : t.int(4, 6);
      const an = a ** n, top = n * b * a ** (n - 1), P = [[an, top], [0, an]], A = [[a, b], [0, a]];
      return keypad({
        data: { a, b, n, P }, prompt: `Find ${IA}<sup>${n}</sup>.${named([[IA, A]])}`,
        fields: ['c11', 'c12', 'c21', 'c22'], answer: P.flat(), answerHTML: named([[`${IA}<sup>${n}</sup>`, P]]),
        hint: `Write ${IA} = ${neg(a)}<i>E</i> + <i>N</i>, with <i>N</i> holding only the ${neg(b)}. What is <i>N</i>²? And <i>E</i> commutes with everything.`,
        diagnose: ans => (ans[1] === b * a ** (n - 1) || ans[1] === b * an ? `The corner gathers one term for each of the ${n} places <i>N</i> can stand: ${n}·${par(b)}·${par(a)}<sup>${n - 1}</sup> = ${neg(top)}.` : `The diagonal is ${par(a)}<sup>${n}</sup> = ${neg(an)}, and the corner ${n}·${par(b)}·${par(a)}<sup>${n - 1}</sup> = ${neg(top)}.`),
        walk: () => [
          { html: `${IA} = ${neg(a)}<i>E</i> + <i>N</i> with ${named([['<i>N</i>', [[0, b], [0, 0]]]])} <i>N</i>² is the zero matrix, and ${neg(a)}<i>E</i> commutes with <i>N</i>.` },
          { html: `So the binomial rule holds, and every term with <i>N</i>² or more is 0: ${IA}<sup>${n}</sup> = ${par(a)}<sup>${n}</sup><i>E</i> + ${n}·${par(a)}<sup>${n - 1}</sup><i>N</i>.` },
          { html: `${par(a)}<sup>${n}</sup> = ${neg(an)} and ${n}·${par(a)}<sup>${n - 1}</sup>·${par(b)} = ${neg(top)}:${named([[`${IA}<sup>${n}</sup>`, P]])}` }
        ]
      });
    }
  });

  // =====================================================================
  // §4.6 The range and null space of a linear operator. T(A) is the range, N(A) the null space.
  // =====================================================================
  const TA = '<i>T</i>(<i>A</i>)', NA = '<i>N</i>(<i>A</i>)';
  const rank2 = t => { for (;;) { const { rows } = rankRows(t, 3, 3, 2, -3, 3), M = tr(rows.map(r => r.v)); if (!columns(M).some(isZero) && !M.some(isZero)) return M; } };
  kind({
    id: 'range-in', sec: '4.6', type: 'gen', name: 'In the range?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const A = rank2(t), cs = columns(A), inRange = y => S.rank(cs.concat([y])) === 2;
        if (S.rank([cs[0], cs[1]]) < 2) continue; // the walkthroughs use columns 1 and 2 as a basis of the range
        if (level === 0) {
          const nGood = t.int(1, 3), opts = [];
          for (let tries = 0; tries < 300 && opts.length < 4; tries++) {
            const good = opts.filter(o => o.ok).length < nGood;
            const y = good ? mulMV(A, nzRow(t, 3, -2, 2)) : nzRow(t, 3, -4, 4);
            if (isZero(y) || y.some(v => Math.abs(v) > 15) || inRange(y) !== good || opts.some(o => vecH(o.y) === vecH(y))) continue;
            opts.push({ y, ok: good });
          }
          if (opts.length < 4) continue;
          const sh4 = t.shuffle(opts);
          return choice({
            prompt: `${IA} has rank 2, so its range is a plane in <i>K</i><sub>3</sub>. Which vectors lie in the range? Pick every one.${named([[IA, A]])}`, multi: true, fixed: true,
            options: sh4.map(o => vecH(o.y)), correct: sh4.map((o, k) => (o.ok ? k : -1)).filter(k => k >= 0), data: { A, opts: sh4 },
            diagnose: pk => { const o = sh4.find((x, k) => x.ok !== pk.includes(k)); return o ? `${vecH(o.y)}: with columns 1 and 2 its determinant is ${neg(det(tr([cs[0], cs[1], o.y])))}, so it ${o.ok ? 'is' : 'isn’t'} in the range.` : ''; },
            hint: 'The range is spanned by the columns. A vector is in it when it adds nothing new: two independent columns and the vector have determinant 0.',
            walk: () => [{ html: `The range is spanned by the columns of ${IA}. Columns 1 and 2 are independent, so a vector lies in the plane exactly when it, column 1 and column 2 have determinant 0.` }]
              .concat(sh4.map(o => ({ html: `${vecH(o.y)}: the determinant with columns 1, 2 is ${neg(det(tr([cs[0], cs[1], o.y])))}, so ${o.ok ? 'in the range' : 'not in the range'}.` })))
          }, seed);
        }
        if (level === 1) {
          const y = lcV([t.nz(-2, 2), t.nz(-2, 2)], [cs[0], cs[1]]), i = t.int(0, 2), k = y[i];
          const Dk = v => det(tr([cs[0], cs[1], y.map((w, a) => (a === i ? v : w))]));
          const cof = Dk(1) - Dk(0);
          if (!cof || !k || Math.abs(k) > 15 || y.some(v => Math.abs(v) > 15)) continue;
          const shown = y.map((v, a) => (a === i ? KK : neg(v)));
          return keypad({
            data: { A, y, i }, prompt: `For which ${KK} is (${shown.join(', ')}) in the range of ${IA}?${named([[IA, A]])}`,
            fields: ['k'], answer: [k],
            test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, the vector and columns 1, 2 have determinant ${neg(Dk(ans[0]))}, not 0: it leaves the plane.` }),
            hint: `${IA} has rank 2: its range is the plane of columns 1 and 2. The vector lies in it when the three have determinant 0.`,
            walk: () => [
              { html: `The range is spanned by the columns, and columns 1 and 2 are a basis of it. The vector is in the range when it, column 1 and column 2 have determinant 0.` },
              { html: `That determinant is ${kPoly([Dk(0), cof])}, which is 0 for ${KK} = ${neg(k)}.` }
            ]
          });
        }
        const x = nzRow(t, 3, -3, 3), y = mulMV(A, x);
        if (y.some(v => Math.abs(v) > 20) || y.filter(v => v).length < 2) continue;
        return keypad({
          data: { A, x, y }, prompt: `${bv('y')} = ${vecH(y)} is in the range of ${IA}. Find one ${bv('x')} with ${IA}${bv('x')} = ${bv('y')}, in whole numbers.${named([[IA, A]])}`,
          fields: ['x1', 'x2', 'x3'], answer: x, answerHTML: `${vecH(x)}, or any other ${bv('x')} with ${IA}${bv('x')} = ${bv('y')}`,
          test: ans => { const got = mulMV(A, ans); return got.every((v, i) => v === y[i]) ? { ok: true, why: '' } : { ok: false, why: `${IA}${vecH(ans)} = ${vecH(got)}, not ${vecH(y)}.` }; },
          hint: `${IA}${bv('x')} = ${bv('y')} says ${bv('y')} = ${X(0)}·column 1 + ${X(1)}·column 2 + ${X(2)}·column 3. ${IA} has rank 2, so one unknown can be chosen freely.`,
          walk: () => [
            { html: `${IA}${bv('x')} = ${bv('y')} is a system with rank 2 in 3 unknowns, so its solutions are a line: one solution plus the null space.${sys(A, y)}` },
            { html: `One solution is ${vecH(x)}. Check row by row: ${A.map((r, i) => `${r.map((a, j) => `${par(a)}·${par(x[j])}`).join(' + ')} = ${neg(y[i])}`).join('; ')}.` },
            { html: `Adding any vector of the null space gives another.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'rank-product', sec: '4.6', type: 'gen', name: 'Rank of a product', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 1) {
        const n = t.int(3, 6), r1 = t.int(1, n), r2 = t.int(1, n), lo = Math.max(0, r1 + r2 - n), hi = Math.min(r1, r2);
        return keypad({
          data: { n, r1, r2 }, prompt: `${IA} and ${IB} are ${n} × ${n} matrices with rank ${IA} = ${r1} and rank ${IB} = ${r2}. What is the smallest rank ${IA}${IB} can have (<i>m</i><sub>1</sub>), and the largest (<i>m</i><sub>2</sub>)?`,
          fields: ['m1', 'm2'], answer: [lo, hi],
          hint: `rank ${IA}${IB} ≤ rank ${IA} and ≤ rank ${IB}. And ${IB} loses only <i>n</i> − rank ${IA} more dimensions when ${IA} follows.`,
          diagnose: ans => (ans[1] !== hi ? `The range of ${IA}${IB} lies in the range of ${IA}, and ${IA}${IB} kills all ${IB} kills: rank ${IA}${IB} ≤ min(${r1}, ${r2}) = ${hi}.` : `rank ${IA}${IB} ≥ rank ${IA} + rank ${IB} − ${n} = ${r1 + r2 - n}${r1 + r2 - n < 0 ? ', and a rank is never below 0' : ''}.`),
          walk: () => [
            { html: `The largest: rank ${IA}${IB} ≤ rank ${IA} and rank ${IA}${IB} ≤ rank ${IB}, so at most min(${r1}, ${r2}) = ${hi}.` },
            { html: `The smallest: ${IB} sends <i>K</i><sub>${n}</sub> onto a space of dimension ${r2}, and ${IA} kills at most ${n} − ${r1} = ${n - r1} dimensions of it. So rank ${IA}${IB} ≥ ${r2} − ${n - r1} = ${r1 + r2 - n}${r1 + r2 - n < 0 ? `, which says nothing: the least is 0` : ''}.` },
            { html: `Both can happen, so <i>m</i><sub>1</sub> = ${lo} and <i>m</i><sub>2</sub> = ${hi}.` }
          ]
        });
      }
      const want = t.pick([1, 2]); // the rank to build, so both come up about equally
      for (;;) {
        let A, B;
        if (level === 0) { A = randMat(t, 3, 2); B = randMat(t, 2, 3); if (t.r() < 0.4) { const c = t.nz(-2, 2); A = A.map(r => [r[0], c * r[0]]); } }
        else { A = rank2(t); B = rank2(t); }
        const C = mulMM(A, B), r = S.rank(C);
        if (isZero(C.flat()) || C.flat().some(v => Math.abs(v) > 20) || A.some(isZero) || columns(B).some(isZero)) continue;
        if (r !== want) continue;
        if (level === 0 && S.rank(B) < 2) continue;
        const rA = S.rank(A), rB = S.rank(B), cap = Math.min(rA, rB);
        return keypad({
          data: { A, B }, prompt: `Find the rank of ${IA}${IB}.${named([[IA, A], [IB, B]])}`,
          fields: ['r'], answer: [r],
          hint: level === 0 ? `rank ${IA}${IB} is at most rank ${IA} and at most rank ${IB}. Then find ${IA}${IB} and check its minors.` : `Both have rank 2, so ${IA}${IB} has rank at most 2. Find ${IA}${IB} and check its minors of order 2.`,
          diagnose: ans => (ans[0] > cap ? `rank ${IA}${IB} ≤ min(rank ${IA}, rank ${IB}) = ${cap}.` : `${IA}${IB} has rank ${r}: ${r === 1 ? 'its rows are multiples of one row' : 'a minor of order 2 isn’t 0'}.`),
          walk: () => [
            { html: `rank ${IA} = ${rA} and rank ${IB} = ${rB}, so rank ${IA}${IB} ≤ ${cap}.` },
            { html: `Row times column:${named([[`${IA}${IB}`, C]])}` },
            { html: r === 1 ? `Every row of ${IA}${IB} is a multiple of one row, and it isn’t all zeros: rank 1.` : `A minor of order 2 isn’t 0, and the rank can’t pass 2: rank 2.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c46-range', sec: '4.6', name: 'What spans the range',
    prompt: `${IA} is a linear operator on <i>K</i><sub><i>n</i></sub>. What spans its range ${TA}, the set of all ${IA}${bv('x')}?`,
    options: [`The columns of its matrix`, 'The rows of its matrix', `The vectors ${IA} sends to 0`, 'The standard basis'],
    correct: 0, explain: `${IA}${bv('x')} = ${X(0)}·column 1 + ⋯ + <i>x<sub>n</sub></i>·column <i>n</i>, so the range is all combinations of the columns. Its dimension is the rank.`
  });
  concept({
    id: 'c46-null', sec: '4.6', name: 'How big is the null space',
    prompt: `${IA} on <i>K</i><sub>5</sub> has rank 3. What is the dimension of its null space ${NA}?`,
    options: ['2', '3', '5', '8'],
    correct: 0, explain: `dim ${TA} + dim ${NA} = 5, and dim ${TA} is the rank, 3. So dim ${NA} = 5 − 3 = 2.`
  });
  concept({
    id: 'c46-product', sec: '4.6', name: 'A product can’t gain rank',
    prompt: `Why is rank ${IA}${IB} ≤ rank ${IA}?`,
    options: [`Every (${IA}${IB})${bv('x')} = ${IA}(${IB}${bv('x')}) lies in the range of ${IA}`, `Because ${IA}${IB} = ${IB}${IA}`, `Because rank ${IA}${IB} = rank ${IA} · rank ${IB}`, 'It isn’t: a product can have more rank'],
    correct: 0, explain: `The range of ${IA}${IB} is a subspace of the range of ${IA}, so its dimension is no larger.`
  });
  proofNext({
    id: 'p46-rank', sec: '4.6', name: 'A product loses rank',
    prompt: `Claim: rank ${IA}${IB} ≤ rank ${IA}. So far:${sofar([
      [`(${IA}${IB})${bv('x')} = ${IA}(${IB}${bv('x')})`, 'the product applies ' + IB + ', then ' + IA],
      [`(${IA}${IB})${bv('x')} lies in ${TA} for every ${bv('x')}`, `it is ${IA} of the vector ${IB}${bv('x')}`]])}Which line comes next?`,
    options: [
      [`<i>T</i>(${IA}${IB}) is a subspace of ${TA}`, 'line 2 holds for every vector of it'],
      [`<i>T</i>(${IA}${IB}) = ${TA}`, 'line 2'],
      [`${IB}${bv('x')} lies in ${TA}`, 'line 1']
    ], correct: 0, hint: 'Line 2 is about every vector of the range of AB. What does that say about the two ranges?',
    explain: `Line 2 puts every vector of <i>T</i>(${IA}${IB}) inside ${TA}, so one range sits in the other, and its dimension, the rank, is no larger. They need not be equal.`
  });
  kind({
    id: 'b46-powers', sec: '4.6', type: 'boss', name: 'Powers lose rank', levels: 1,
    make(level, seed) {
      const t = tools(seed), shapes = [[[4]], [[3], [1]], [[2], [2]], [[3], 1], [[2], 1], [[2], [1], 1], [[2], 1, -1]];
      for (;;) {
        const shape = t.pick(shapes), J = [...Array(4)].map(() => [0, 0, 0, 0]);
        let at = 0;
        for (const b of shape) {
          if (Array.isArray(b)) { for (let k = 0; k < b[0] - 1; k++) J[at + k][at + k + 1] = 1; at += b[0]; } // a chain: e₁ ← e₂ ← …
          else { J[at][at] = b; at += 1; }                                                                     // an entry ±1 on the diagonal
        }
        if (at !== 4) continue;
        const P = unimod(t, 4, 3), A = mulMM(mulMM(P, J), invU(P));
        if (A.flat().some(v => Math.abs(v) > 12) || A.flat().filter(v => v).length < 8) continue;
        const A2 = mulMM(A, A), A3 = mulMM(A2, A), rs = [A, A2, A3].map(S.rank);
        return keypad({
          data: { A, rs }, prompt: `Find the ranks of ${IA}, ${IA}² and ${IA}³ (<i>r</i><sub>1</sub>, <i>r</i><sub>2</sub>, <i>r</i><sub>3</sub>).${named([[IA, A]])}`,
          fields: ['r1', 'r2', 'r3'], answer: rs,
          hint: `The range of ${IA}² lies in the range of ${IA}, so the ranks can only fall. Find ${IA}², then ${IA}³ = ${IA}²·${IA}, and reduce each.`,
          diagnose: ans => { const k = rs.findIndex((v, i) => ans[i] !== v); return k < 0 ? '' : `${IA}${k ? `<sup>${k + 1}</sup>` : ''} has rank ${rs[k]}.`; },
          walk: () => [
            { html: `rank ${IA}: reduce ${IA} with Moves, or find its largest minor that isn’t 0. It is ${rs[0]}.` },
            { html: `${named([[`${IA}²`, A2]])} rank ${rs[1]}.` },
            { html: `${named([[`${IA}³`, A3]])} rank ${rs[2]}. Each range sits inside the one before: ${TA} ⊇ <i>T</i>(${IA}²) ⊇ <i>T</i>(${IA}³), so ${rs.join(' ≥ ')}.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §4.7 Linear operators mapping a space Kₙ into itself
  // =====================================================================
  const LAM = '<i>λ</i>', IE = '<i>E</i>', INV = M => `${M}<sup>−1</sup>`, IAI = INV(IA), ICI = INV(IC), IP = '<i>P</i>', IPI = INV(IP);
  const fixZ = M => M.map(r => r.map(v => v + 0));                                     // −0 to 0
  const cof = (M, i, j) => cofSign(i, j) * det(minorOf(M, i, j));
  const trc = M => M.reduce((s, r, i) => s + r[i], 0);
  const minors2 = M => [[0, 1], [0, 2], [1, 2]].reduce((s, [a, b]) => s + M[a][a] * M[b][b] - M[a][b] * M[b][a], 0);
  // A polynomial in v from its coefficients, highest power first: −λ³ + 2λ² − 5.
  const descH = (cs, v) => {
    let out = '';
    cs.forEach((c, i) => {
      const p = cs.length - 1 - i, m = Math.abs(c);
      if (!c) return;
      const mono = p === 0 ? '' : p === 1 ? v : `${v}<sup>${p}</sup>`, coef = p > 0 && m === 1 ? '' : String(m);
      out += out ? ` ${c < 0 ? '−' : '+'} ${coef}${mono}` : `${c < 0 ? '−' : ''}${coef}${mono}`;
    });
    return out || '0';
  };
  const minusLam = (A, l) => A.map((r, i) => r.map((v, j) => (i === j ? v - l : v)));
  const fNames = n => [...Array(n)].map((_, j) => `${bv('f')}<sub>${j + 1}</sub>`);
  const fList = F => columns(F).map((c, j) => `${fNames(3)[j]} = ${vecH(c)}`).join(', ');
  const diag = d => d.map((v, i) => d.map((_, j) => (i === j ? v : 0)));
  // A − λE written plainly: A − E, A + 2E, A for λ = 0.
  const AmL = l => (l === 0 ? IA : `${IA} ${l < 0 ? '+' : '−'} ${Math.abs(l) === 1 ? '' : Math.abs(l)}${IE}`);
  const big = (M, lim) => M.flat().some(v => Math.abs(v) > lim);
  const sysIn = (M, b, u) => sys(M, b).split('<i>x</i><sub>').join(`<i>${u}</i><sub>`);           // a system in unknowns u₁, u₂, …
  const comb2 = (a, b, s1, s2) => `${neg(a)}·${s1} ${b < 0 ? '−' : '+'} ${Math.abs(b)}·${s2}`;       // a·s1 + b·s2
  const lamMinus = r => (r === 0 ? LAM : `(${LAM} ${r > 0 ? '−' : '+'} ${Math.abs(r)})`);            // (λ − r)
  const kMinus = l => (l === 0 ? KK : `${KK} ${l > 0 ? '−' : '+'} ${Math.abs(l)}`);                  // k − l
  kind({
    id: 'inverse', sec: '4.7', type: 'gen', name: 'The inverse matrix', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const A = unimod(t, 2, 5), d = det(A), V = fixZ(invU(A));
          if (A.flat().filter(v => v).length < 3 || A.flat().every(v => Math.abs(v) <= 1)) continue;
          return keypad({
            data: { A }, prompt: `Find ${IAI} = ‖<i>c<sub>ij</sub></i>‖.${named([[IA, A]])}`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: V.flat(), answerHTML: named([[IAI, V]]),
            hint: `For a 2 × 2 matrix: swap the two diagonal entries, change the sign of the other two, and divide by the determinant.`,
            diagnose: ans => (ans.every((v, k) => v === -V.flat()[k]) ? `Every sign is off: det ${IA} = ${neg(d)}, so divide by ${neg(d)}.` : `det ${IA} = ${det2Text(A)}, and ${IAI} = (1/${par(d)})·${matx([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]].map(r => r.map(v => v + 0)))}.`),
            walk: () => [
              { html: `${matx([['<i>a</i>', '<i>b</i>'], ['<i>c</i>', '<i>d</i>']])}<sup>−1</sup> = (1/(<i>ad</i> − <i>bc</i>))·${matx([['<i>d</i>', '−<i>b</i>'], ['−<i>c</i>', '<i>a</i>']])}` },
              { html: `Here det ${IA} = ${det2Text(A)}, so ${IAI} = (1/${par(d)})·${matx([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]].map(r => r.map(v => v + 0)))} = ${matx(V)}.` },
              { html: `Check: ${IA}${IAI} = ${matx(mulMM(A, V))}, which is ${IE}.` }
            ]
          });
        }
        if (level === 1) {
          const A = unimod(t, 3, 5), d = det(A), i = t.int(0, 2), j = t.int(0, 2), V = fixZ(invU(A)), c = V[i][j];
          const M = minorOf(A, j, i);
          if (Math.abs(c) < 2 || Math.abs(c) > 20 || M.flat().filter(v => v).length < 3) continue;
          if (Math.abs(c) === 2 && t.r() < 0.6) continue; // ±2 would otherwise come up in half the puzzles
          return keypad({
            data: { A, i, j }, prompt: `Find <i>c</i><sub>${i + 1}${j + 1}</sub>, the entry of ${IAI} in row ${i + 1} and column ${j + 1}.${named([[IA, A]])}`,
            fields: [`c${i + 1}${j + 1}`], answer: [c],
            hint: `Entry (${i + 1}, ${j + 1}) of ${IAI} is the cofactor of entry (${j + 1}, ${i + 1}) of ${IA}${i === j ? '' : ', with row and column swapped'}, over det ${IA}.`,
            diagnose: ans => (ans[0] === fixZ(invU(A))[j][i] ? `That is entry (${j + 1}, ${i + 1}). The inverse uses the cofactor of (${j + 1}, ${i + 1}) for entry (${i + 1}, ${j + 1}): rows and columns swap.` : `The minor without row ${j + 1} and column ${i + 1} is ${det2Text(M)}, and det ${IA} = ${neg(d)}.`),
            walk: () => [
              { html: `Entry (${i + 1}, ${j + 1}) of ${IAI} is the cofactor of entry (${j + 1}, ${i + 1}) of ${IA}, divided by det ${IA}.` },
              { html: cases([
                ['det ' + IA, exp3(A)],
                [`Without row ${j + 1}, column ${i + 1}`, `${mini(M)} = ${det2Text(M)}`],
                ['Cofactor', `(−1)<sup>${i + j + 2}</sup>·${par(det(M))} = ${neg(cof(A, j, i))}`]]) },
              { html: `So <i>c</i><sub>${i + 1}${j + 1}</sub> = ${neg(cof(A, j, i))} / ${par(d)} = ${neg(c)}.` }
            ]
          });
        }
        // the k that leaves A with no inverse: a third row that is a combination of the other two
        const r1 = nzRow(t, 3, -3, 3), r2 = nzRow(t, 3, -3, 3), a = t.nz(-2, 2), b = t.nz(-2, 2), A = t.shuffle([r1, r2, lcV([a, b], [r1, r2])]);
        const i = t.int(0, 2), j = t.int(0, 2), k = A[i][j], cf = cof(A, i, j);
        if (!cf || S.rank([r1, r2]) < 2 || big(A, 8) || !k) continue;
        const at = v => det(A.map((r, x) => r.map((w, y) => (x === i && y === j ? v : w)))), rest = at(0);
        const shown = A.map((r, x) => r.map((w, y) => (x === i && y === j ? KK : w)));
        return keypad({
          data: { A, i, j }, prompt: `For which ${KK} does ${IA} have no inverse?${named([[IA, shown]])}`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, det ${IA} = ${neg(at(ans[0]))}, not 0, so ${IA} has an inverse.` }),
          hint: `${IA} has no inverse exactly when det ${IA} = 0. Expand along the row that holds ${KK}.`,
          walk: () => [
            { html: `${IA} has an inverse exactly when det ${IA} ≠ 0. So find the ${KK} with det ${IA} = 0.` },
            { html: `Along row ${i + 1}, ${KK} is multiplied by its cofactor ${neg(cf)}: det ${IA} = ${kPoly([rest, cf])}.` },
            { html: `That is 0 for ${KK} = ${neg(k)}. Then the rows are dependent, and some ${bv('x')} ≠ ${ZV} has ${IA}${bv('x')} = ${ZV}.` }
          ]
        });
      }
    }
  });

  const powM = (A, n) => { let M = A.map((r, i) => r.map((_, j) => (i === j ? 1 : 0))); for (let k = 0; k < n; k++) M = mulMM(M, A); return M; };
  kind({
    id: 'powers', sec: '4.7', type: 'gen', name: 'Powers of a matrix', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const A = randMat(t, 2, 2, -3, 3), A2 = mulMM(A, A);
          if (A.flat().filter(v => v).length < 3 || big(A2, 20) || A2.flat().filter(v => v).length < 3) continue;
          const rc = (i, j) => `${par(A[i][0])}·${par(A[0][j])} + ${par(A[i][1])}·${par(A[1][j])} = ${neg(A2[i][j])}`;
          return keypad({
            data: { A }, prompt: `Find ${IA}² = ‖<i>c<sub>ij</sub></i>‖.${named([[IA, A]])}`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: A2.flat(), answerHTML: named([[`${IA}²`, A2]]),
            hint: `${IA}² = ${IA}${IA}: entry (<i>i</i>, <i>j</i>) is row <i>i</i> of ${IA} times column <i>j</i> of ${IA}.`,
            diagnose: ans => (ans.every((v, k) => v === A.flat()[k] ** 2) ? `Squaring each entry isn’t ${IA}${IA}: entry (<i>i</i>, <i>j</i>) is row <i>i</i> times column <i>j</i>.` : `Entry (1, 1) is ${rc(0, 0)}, and entry (1, 2) is ${rc(0, 1)}.`),
            walk: () => [
              { html: `${IA}² = ${IA}${IA}: entry (<i>i</i>, <i>j</i>) is row <i>i</i> of ${IA} times column <i>j</i> of ${IA}.` },
              { html: cases([['(1, 1)', rc(0, 0)], ['(1, 2)', rc(0, 1)], ['(2, 1)', rc(1, 0)], ['(2, 2)', rc(1, 1)]]) }
            ]
          });
        }
        if (level === 1) { // Chapter 4's Problem 11: the corner of ‖λ a; 0 λ‖ⁿ grows by one step each time
          const lam = t.pick([1, -1, 1, -1, 2, -2]), a = t.nz(-4, 4), n = Math.abs(lam) === 2 ? t.int(3, 4) : t.int(4, 9);
          const A = [[lam, a], [0, lam]], c = powM(A, n)[0][1];
          if (Math.abs(c) > 99) continue;
          const rule2 = `the corner of ${IA}<sup><i>m</i></sup> is <i>m</i>·${par(a)}·${par(lam)}<sup><i>m</i>−1</sup>`;
          return keypad({
            data: { A, n }, prompt: `Find the entry in row 1, column 2 of ${IA}<sup>${n}</sup>.${named([[IA, A]])}`,
            fields: ['c12'], answer: [c],
            hint: `Work out ${IA}² and ${IA}³, and watch how the corner grows.`,
            diagnose: () => `${IA}² = ${matx(powM(A, 2))} and ${IA}³ = ${matx(powM(A, 3))}: ${rule2}.`,
            walk: () => [
              { html: `${IA}² = ${matx(powM(A, 2))} and ${IA}³ = ${matx(powM(A, 3))}.` },
              { html: `${IA}<sup><i>m</i>+1</sup> = ${IA}<sup><i>m</i></sup>${IA}: the diagonal gains a factor ${neg(lam)}, and the corner becomes ${neg(lam)} times the old corner plus ${par(a)}·${par(lam)}<sup><i>m</i></sup>. So ${rule2}.` },
              { html: `For <i>m</i> = ${n}: ${n}·${par(a)}·${par(lam)}<sup>${n - 1}</sup> = ${neg(c)}.` }
            ]
          });
        }
        // level 2: the corner of a power of a 3 × 3 triangular matrix, built up one factor at a time
        const a = t.nz(-3, 3), b = t.int(-3, 3), cc = t.nz(-3, 3), n = t.int(3, 6), A = [[1, a, b], [0, 1, cc], [0, 0, 1]], c = powM(A, n)[0][2];
        if (!c || Math.abs(c) > 99) continue;
        return keypad({
          data: { A, n }, prompt: `Find the entry in row 1, column 3 of ${IA}<sup>${n}</sup>.${named([[IA, A]])}`,
          fields: ['c13'], answer: [c],
          hint: `${IA}<sup><i>m</i>+1</sup> = ${IA}<sup><i>m</i></sup>${IA}. Row 1 of ${IA}<sup><i>m</i></sup> is (1, <i>m</i>·${par(a)}, corner): times column 3 of ${IA}, it gives the next corner.`,
          diagnose: () => `Each step adds ${par(b)} + <i>m</i>·${par(a)}·${par(cc)} to the corner, for <i>m</i> = 0, 1, …, ${n - 1}.`,
          walk: () => [
            { html: `Row 1 of ${IA}<sup><i>m</i></sup> is (1, <i>m</i>·${par(a)}, corner). Times column 3 of ${IA}, (${neg(b)}, ${neg(cc)}, 1), it gives the next corner: the old one plus ${neg(b)} + <i>m</i>·${par(a * cc)}.` },
            { html: `So the corner of ${IA}<sup>${n}</sup> adds that up for <i>m</i> = 0 to ${n - 1}: ${n}·${par(b)} + ${par(a * cc)}·(0 + 1 + ⋯ + ${n - 1}) = ${n}·${par(b)} + ${par(a * cc)}·${n * (n - 1) / 2} = ${neg(c)}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c47-invertible', sec: '4.7', name: 'When an inverse exists',
    prompt: `${IA} is an operator on <i>K<sub>n</sub></i>, and det ${IA} = 0. What follows?`,
    options: [`Some ${bv('x')} ≠ ${ZV} has ${IA}${bv('x')} = ${ZV}, so ${IA} has no inverse`, `${IA} is the zero operator`, `${IA} has an inverse, but it isn’t unique`, 'Nothing: the determinant says nothing about inverses'],
    correct: 0, explain: `det ${IA} = 0 means the columns are dependent: some ${bv('x')} ≠ ${ZV} has ${IA}${bv('x')} = ${ZV}. An inverse would have to send ${ZV} back to both ${ZV} and ${bv('x')}.`
  });
  concept({
    id: 'c47-product', sec: '4.7', name: 'The inverse of a product',
    prompt: `${IA} and ${IB} have inverses. What is (${IA}${IB})<sup>−1</sup>?`,
    options: [`${INV(IB)}${IAI}`, `${IAI}${INV(IB)}`, `${IAI} + ${INV(IB)}`, 'It need not exist'],
    correct: 0, explain: `${IA}${IB} applies ${IB}, then ${IA}. To undo it, undo ${IA} first, then ${IB}: ${INV(IB)}${IAI}. Indeed ${IA}${IB}${INV(IB)}${IAI} = ${IA}${IE}${IAI} = ${IE}.`
  });
  concept({
    id: 'c47-dim', sec: '4.7', name: 'How many operators',
    prompt: 'What is the dimension of the space of all operators on <i>K</i><sub>3</sub>?',
    options: ['9: their matrices have the basis <i>E<sub>ij</sub></i>, one for each entry', '3: one for each basis vector', '6', '27'],
    correct: 0, explain: 'In a fixed basis each operator has one 3 × 3 matrix, and each matrix one operator. The nine <i>E<sub>ij</sub></i> are independent and combine to every matrix.'
  });
  proofOrder({
    id: 'p47-inverse', sec: '4.7', name: 'Undoing a product',
    prompt: `Put the lines in order to prove that (${IA}${IB})<sup>−1</sup> = ${INV(IB)}${IAI}.`,
    steps: [
      [`(${IA}${IB})(${INV(IB)}${IAI}) = ${IA}(${IB}${INV(IB)})${IAI}`, 'a product can be grouped either way'],
      [`= ${IA}${IE}${IAI}`, `${IB}${INV(IB)} = ${IE}`],
      [`= ${IA}${IAI} = ${IE}`, `${IA}${IE} = ${IA}`],
      [`(${INV(IB)}${IAI})(${IA}${IB}) = ${INV(IB)}(${IAI}${IA})${IB} = ${INV(IB)}${IB} = ${IE}`, 'the same way'],
      [`So ${INV(IB)}${IAI} is the inverse of ${IA}${IB}`, `it gives ${IE} on both sides`]
    ],
    alts: [[0, 1, 2, 3, 4], [3, 0, 1, 2, 4]],
    hint: `Multiply ${IA}${IB} by ${INV(IB)}${IAI} and regroup so ${IB} meets ${INV(IB)}.`,
    explain: `Grouping lets ${IB} meet ${INV(IB)} in the middle, leaving ${IA}${IAI} = ${IE}. The order reverses because the last operator applied is the first undone.`
  });
  kind({
    id: 'b47-inverse', sec: '4.7', type: 'boss', name: 'A whole inverse', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const A = unimod(t, 3, 4), V = fixZ(invU(A));
        if (big(V, 12) || V.flat().filter(v => v).length < 6) continue;
        return keypad({
          data: { A }, prompt: `Find ${IAI} = ‖<i>c<sub>ij</sub></i>‖. Its determinant is ${neg(det(A))}, so every entry is whole.${named([[IA, A]])}`,
          fields: [0, 1, 2].flatMap(i => [0, 1, 2].map(j => `c${i + 1}${j + 1}`)), answer: V.flat(), answerHTML: named([[IAI, V]]),
          hint: `Entry (<i>i</i>, <i>j</i>) of ${IAI} is the cofactor of entry (<i>j</i>, <i>i</i>) of ${IA}, over det ${IA}. Check your answer: ${IA}${IAI} must be ${IE}.`,
          diagnose: ans => { const f = V.flat().findIndex((v, k) => ans[k] !== v); if (f < 0) return ''; const i = Math.floor(f / 3), j = f % 3; return `<i>c</i><sub>${i + 1}${j + 1}</sub> is the cofactor of entry (${j + 1}, ${i + 1}), ${neg(cof(A, j, i))}, over ${neg(det(A))}.`; },
          walk: () => [
            { html: `det ${IA} = ${exp3(A)}. Entry (<i>i</i>, <i>j</i>) of ${IAI} is the cofactor of entry (<i>j</i>, <i>i</i>) of ${IA} over that.` },
            { html: `The cofactors of ${IA}, written transposed, then divided by ${neg(det(A))}:${named([[IAI, V]])}` },
            { html: `Check: ${IA}${IAI} = ${matx(fixZ(mulMM(A, V)))}.` }
          ]
        });
      }
    }
  });


  // =====================================================================
  // §4.8 Invariant subspaces
  // =====================================================================
  const isEig = (A, v) => !isZero(v) && S.rank([v, mulMV(A, v)]) < 2;
  kind({
    id: 'invariant-line', sec: '4.8', type: 'gen', name: 'Lines that stay', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const l1 = t.int(-3, 3), l2 = t.int(-3, 3), C = unimod(t, 2, 3);
          if (l1 === l2) continue;
          const A = fixZ(mulMM(mulMM(C, diag([l1, l2])), invU(C)));
          if (big(A, 12) || A.flat().filter(v => v).length < 3) continue;
          const nGood = t.int(1, 2), good = t.shuffle(columns(C)).slice(0, nGood).map(v => { const c = t.pick([1, -1, 2]); return v.map(x => x * c); });
          const opts = good.map(v => ({ v, ok: true }));
          for (let tries = 0; tries < 200 && opts.length < 4; tries++) {
            const v = nzRow(t, 2, -3, 3);
            if (isEig(A, v) || opts.some(o => S.rank([o.v, v]) < 2)) continue;
            opts.push({ v, ok: false });
          }
          if (opts.length < 4) continue;
          const sh4 = t.shuffle(opts);
          return choice({
            prompt: `For which vectors ${bv('v')} is the line through ${bv('v')} invariant under ${IA}? Pick every one.${named([[IA, A]])}`, multi: true, fixed: true,
            options: sh4.map(o => vecH(o.v)), correct: sh4.map((o, k) => (o.ok ? k : -1)).filter(k => k >= 0), data: { A, opts: sh4 },
            diagnose: pk => { const o = sh4.find((x, k) => x.ok !== pk.includes(k)); return o ? `${IA}${vecH(o.v)} = ${vecH(mulMV(A, o.v))}, ${o.ok ? 'a multiple of it' : 'not a multiple of it'}.` : ''; },
            hint: `The line through ${bv('v')} is invariant when ${IA}${bv('v')} lands on it: when ${IA}${bv('v')} is a multiple of ${bv('v')}.`,
            walk: () => [{ html: `The line through ${bv('v')} is invariant exactly when ${IA}${bv('v')} = ${LAM}${bv('v')} for some number ${LAM}.` }]
              .concat(sh4.map(o => ({ html: `${IA}${vecH(o.v)} = ${vecH(mulMV(A, o.v))}: ${o.ok ? 'a multiple, so the line stays' : 'not a multiple, so the line moves'}.` })))
          }, seed);
        }
        if (level === 1) {
          const a = t.int(-4, 4), d = t.int(-4, 4), m = t.nz(-3, 3), up = t.r() < 0.5;
          if (a === d) continue;
          // upper: the line through (1, 0) stays, and so does the one through (k, 1) with k = b/(d − a); lower: the same, transposed
          const off = m * (d - a), A = up ? [[a, off], [0, d]] : [[d, 0], [off, a]];
          if (Math.abs(off) > 12) continue;
          const vec = v => (up ? [v, 1] : [1, v]), lam = d, ok = v => S.rank([vec(v), mulMV(A, vec(v))]) < 2;
          const kv = up ? `(${KK}, 1)` : `(1, ${KK})`, other = up ? '(1, 0)' : '(0, 1)';
          return keypad({
            data: { A, up }, prompt: `The line through ${other} is invariant under ${IA}. For which ${KK} is the line through ${kv} invariant too?${named([[IA, A]])}`,
            fields: ['k'], answer: [m],
            test: ans => (ok(ans[0]) ? { ok: true, why: '' } : { ok: false, why: `${IA}${vecH(vec(ans[0]))} = ${vecH(mulMV(A, vec(ans[0])))}, not a multiple of ${vecH(vec(ans[0]))}.` }),
            hint: `The line is invariant when ${IA}${kv} = ${LAM}${kv}. Compare the components that hold 1 first: they give ${LAM}.`,
            walk: () => [
              { html: `${IA}${kv} = ${up ? `(${kPoly([off, a])}, ${neg(d)})` : `(${neg(d)}, ${kPoly([off, a])})`}. It must be ${LAM}${kv}.` },
              { html: `The component that is 1 in ${kv} gives ${LAM} = ${neg(lam)}. The other then says ${kPoly([off, a])} = ${kPoly([0, d])}.` },
              { html: `So ${kc(d - a)}${KK} = ${neg(off)}, and ${KK} = ${neg(m)}.` }
            ]
          });
        }
        // the plane x₁ + x₂ + x₃ = 0 stays exactly when every column has the same sum
        const A = randMat(t, 3, 3, -3, 3), s = t.int(-3, 3);
        for (let j = 0; j < 3; j++) A[2][j] = s - A[0][j] - A[1][j];
        if (big(A, 7) || A.flat().filter(v => v).length < 6) continue;
        const i = t.int(0, 2), j = t.int(0, 2), k = A[i][j], sums = v => [0, 1, 2].map(c => A.reduce((u, r, x) => u + (x === i && c === j ? v : r[c]), 0));
        if (!k) continue;
        const shown = A.map((r, x) => r.map((w, y) => (x === i && y === j ? KK : w)));
        return keypad({
          data: { A, i, j }, prompt: `For which ${KK} does ${IA} send the plane ${X(0)} + ${X(1)} + ${X(2)} = 0 into itself?${named([[IA, shown]])}`,
          fields: ['k'], answer: [k],
          test: ans => { const c = sums(ans[0]); return c[0] === c[1] && c[1] === c[2] ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])} the columns add to ${c.map(neg).join(', ')}: a vector of the plane can leave it.` }; },
          hint: `The components of ${IA}${bv('x')} add up to (column 1’s sum)${X(0)} + (column 2’s sum)${X(1)} + (column 3’s sum)${X(2)}. When is that 0 for every ${bv('x')} in the plane?`,
          walk: () => [
            { html: `Adding the components of ${IA}${bv('x')} gives <i>s</i><sub>1</sub>${X(0)} + <i>s</i><sub>2</sub>${X(1)} + <i>s</i><sub>3</sub>${X(2)}, where <i>s<sub>j</sub></i> is the sum of column <i>j</i>.` },
            { html: `That is 0 for every ${bv('x')} with ${X(0)} + ${X(1)} + ${X(2)} = 0 exactly when <i>s</i><sub>1</sub> = <i>s</i><sub>2</sub> = <i>s</i><sub>3</sub>. Try (1, −1, 0) and (0, 1, −1) to see why.` },
            { html: `The other columns add to ${neg(s)}, so column ${j + 1} must too: ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  const SUBS = [
    { ks: [0], s: 'the constants <i>a</i>' }, { ks: [1], s: 'the multiples <i>bx</i>' }, { ks: [2], s: 'the multiples <i>cx</i>²' },
    { ks: [0, 1], s: '<i>a</i> + <i>bx</i>, degree at most 1' }, { ks: [1, 2], s: '<i>bx</i> + <i>cx</i>²' }, { ks: [0, 2], s: '<i>a</i> + <i>cx</i>²' }
  ];
  const keeps = (f, ks) => ks.every(k => f(E3[k]).every((v, i) => !v || ks.includes(i)));
  const INV_OPS = [POLY_OPS[0], POLY_OPS[1], POLY_OPS[3], POLY_OPS[5], () => ({ id: 'rev', s: '<i>a</i> + <i>bx</i> + <i>cx</i>² ↦ <i>c</i> + <i>bx</i> + <i>ax</i>²', f: c => [c[2], c[1], c[0]] })];
  kind({
    id: 'invariant-basis', sec: '4.8', type: 'gen', name: 'A basis that starts inside', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const op = t.pick(INV_OPS)(t), subs = t.shuffle(SUBS.map((x, n) => ({ ...x, n }))).slice(0, 4).sort((x, y) => x.n - y.n);
          subs.forEach(x => { x.ok = keeps(op.f, x.ks); });
          if (!subs.some(x => x.ok) || subs.every(x => x.ok)) continue;
          return choice({
            prompt: `${OA}: ${op.s} is a linear operator on ${P2DEF}. Which of these subspaces are invariant under ${OA}? Pick every one.`, multi: true, fixed: true,
            options: subs.map(x => x.s), correct: subs.map((x, k) => (x.ok ? k : -1)).filter(k => k >= 0), data: { op: { id: op.id, a: op.a }, subs: subs.map(x => ({ ks: x.ks, ok: x.ok })) },
            diagnose: pk => { const x = subs.find((y, k) => y.ok !== pk.includes(k)); if (!x) return ''; const out = x.ks.find(k => !keeps(op.f, [k]) || !keeps(op.f, x.ks)); return `${OA}(${PX[out]}) = ${polyH(op.f(E3[out]))}, which ${x.ok ? 'stays inside' : 'leaves'} ${x.s}.`; },
            hint: `A subspace spanned by some of 1, <i>x</i>, <i>x</i>² is invariant when ${OA} sends each of those into it.`,
            walk: () => [{ html: `${[0, 1, 2].map(k => `${OA}(${PX[k]}) = ${polyH(op.f(E3[k]))}`).join('; ')}.` }]
              .concat(subs.map(x => ({ html: `${x.s}: ${x.ok ? 'invariant' : 'not invariant'}, as ${x.ks.map(k => `${OA}(${PX[k]})`).join(' and ')} ${x.ks.length > 1 ? 'show' : 'shows'}.` })))
          }, seed);
        }
        if (level === 1) {
          const B = [[t.int(-3, 3), t.int(-3, 3)], [0, t.int(-3, 3)]], C = unimod(t, 2, 3), A = fixZ(mulMM(mulMM(C, B), invU(C)));
          if (big(A, 12) || !A[0][1] || !A[1][0] || B.flat().filter(v => v).length < 2) continue;
          const [f1, f2] = columns(C), F = fNames(2);
          return keypad({
            data: { A, C, B }, prompt: `The line through ${F[0]} = ${vecH(f1)} is invariant under ${IA}. Find the matrix ‖<i>c<sub>ij</sub></i>‖ of ${IA} in the basis ${F[0]}, ${F[1]} = ${vecH(f2)}.${named([[IA, A]])}`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: B.flat(), answerHTML: matx(B),
            hint: `Column <i>j</i> holds the components of ${IA}${bv('f')}<sub><i>j</i></sub> in the basis ${F.join(', ')}. ${IA}${F[0]} is a multiple of ${F[0]}.`,
            diagnose: ans => (ans[2] ? `${IA}${F[0]} = ${vecH(mulMV(A, f1))} = ${neg(B[0][0])}·${F[0]}: it has no part along ${F[1]}, so <i>c</i><sub>21</sub> = 0.` : `${IA}${F[1]} = ${vecH(mulMV(A, f2))} = ${comb2(B[0][1], B[1][1], F[0], F[1])}.`),
            walk: () => [
              { html: `${IA}${F[0]} = ${vecH(mulMV(A, f1))} = ${neg(B[0][0])}·${F[0]}, so column 1 is (${neg(B[0][0])}, 0). The 0 is what invariance gives.` },
              { html: `${IA}${F[1]} = ${vecH(mulMV(A, f2))} = ${comb2(B[0][1], B[1][1], F[0], F[1])}, so column 2 is (${neg(B[0][1])}, ${neg(B[1][1])}).` },
              { html: `So the matrix is ${matx(B)}: in a basis that starts inside an invariant subspace, a 0 sits below it.` }
            ]
          });
        }
        const B = [[t.nz(-2, 2), t.int(-2, 2), t.int(-2, 2)], [t.nz(-2, 2), t.int(-2, 2), t.int(-2, 2)], [0, 0, t.nz(-2, 2)]], F = unimod(t, 3, 3);
        const A = fixZ(mulMM(mulMM(F, B), invU(F)));
        if (big(A, 12) || A.flat().filter(v => v).length < 6) continue;
        const [f1, f2] = columns(F), Af = mulMV(A, f1), N = fNames(3);
        return keypad({
          data: { A, F, B }, prompt: `The plane spanned by ${N[0]} = ${vecH(f1)} and ${N[1]} = ${vecH(f2)} is invariant under ${IA}. So ${IA}${N[0]} = <i>u</i><sub>1</sub>${N[0]} + <i>u</i><sub>2</sub>${N[1]}. Find <i>u</i><sub>1</sub> and <i>u</i><sub>2</sub>.${named([[IA, A]])}`,
          fields: ['u1', 'u2'], answer: [B[0][0], B[1][0]],
          hint: `Find ${IA}${N[0]} first. Then solve <i>u</i><sub>1</sub>${N[0]} + <i>u</i><sub>2</sub>${N[1]} = ${IA}${N[0]}: two of the three components are enough, and the third checks.`,
          diagnose: ans => `${IA}${N[0]} = ${vecH(Af)}, but ${comb2(ans[0], ans[1], N[0], N[1])} = ${vecH(lcV(ans, [f1, f2]))}.`,
          walk: () => [
            { html: `${IA}${N[0]} = ${vecH(Af)}. Since the plane is invariant, it is a combination of ${N[0]} and ${N[1]}.` },
            { html: `Solve <i>u</i><sub>1</sub>${vecH(f1)} + <i>u</i><sub>2</sub>${vecH(f2)} = ${vecH(Af)}, component by component:${sysIn(tr([f1, f2]), Af, 'u')}` },
            { html: `So <i>u</i><sub>1</sub> = ${neg(B[0][0])} and <i>u</i><sub>2</sub> = ${neg(B[1][0])}: column 1 of ${IA}’s matrix in a basis ${N.join(', ')} ends in 0.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c48-def', sec: '4.8', name: 'What invariant means',
    prompt: `When is a subspace <i>L</i> invariant under ${IA}?`,
    options: [`When ${IA}${bv('x')} lies in <i>L</i> for every ${bv('x')} in <i>L</i>`, `When ${IA}${bv('x')} = ${bv('x')} for every ${bv('x')} in <i>L</i>`, `When ${IA}${bv('x')} = ${ZV} for every ${bv('x')} in <i>L</i>`, `When <i>L</i> is the whole space`],
    correct: 0, explain: `${IA} may move vectors of <i>L</i>, but never out of it. Fixed vectors and the null space are special cases.`
  });
  concept({
    id: 'c48-line', sec: '4.8', name: 'Invariant lines',
    prompt: `${bv('v')} ≠ ${ZV}. When is the line through ${bv('v')} invariant under ${IA}?`,
    options: [`When ${IA}${bv('v')} = ${LAM}${bv('v')} for some number ${LAM}`, `When ${IA}${bv('v')} = ${ZV}`, `When ${IA}${bv('v')} = ${bv('v')}`, 'Always'],
    correct: 0, explain: `The line is all multiples of ${bv('v')}. ${IA} keeps it exactly when ${IA}${bv('v')} is one of them; then every multiple <i>c</i>${bv('v')} goes to <i>c</i>${LAM}${bv('v')}, on the line too.`
  });
  concept({
    id: 'c48-block', sec: '4.8', name: 'A basis that starts inside',
    prompt: `${bv('f')}<sub>1</sub>, ${bv('f')}<sub>2</sub> span a plane invariant under ${IA}, and ${bv('f')}<sub>1</sub>, ${bv('f')}<sub>2</sub>, ${bv('f')}<sub>3</sub> is a basis of <i>K</i><sub>3</sub>. In it, where must ${IA}’s matrix have zeros?`,
    options: ['Row 3 of columns 1 and 2', 'Column 3 of rows 1 and 2', 'The whole diagonal', 'Nowhere in particular'],
    correct: 0, explain: `Columns 1 and 2 hold ${IA}${bv('f')}<sub>1</sub> and ${IA}${bv('f')}<sub>2</sub>, which lie in the plane: they need no ${bv('f')}<sub>3</sub>, so their third component is 0.`
  });
  const NB = '<i>N</i>(<i>B</i>)';
  const P48 = [
    [`${IB}${bv('x')} = ${ZV}`, `take ${bv('x')} in ${NB}, the null space of ${IB}`],
    [`${IB}(${IA}${bv('x')}) = (${IB}${IA})${bv('x')}`, 'a product can be grouped either way'],
    [`= (${IA}${IB})${bv('x')}`, `${IA}${IB} = ${IB}${IA}, as given`],
    [`= ${IA}(${IB}${bv('x')}) = ${IA}${ZV} = ${ZV}`, 'line 1'],
    [`So ${IA}${bv('x')} lies in ${NB}`, `${IB} sends it to ${ZV}`]
  ];
  proofLine({
    id: 'p48-commute', sec: '4.8', name: 'Commuting keeps a null space',
    prompt: `${IA}${IB} = ${IB}${IA}. This proof that ${IA} sends the null space of ${IB} into itself has one wrong line. Tap it.`,
    lines: P48.map((s, i) => (i === 3 ? [`= ${IA}(${IB}${bv('x')}) = ${IA}${bv('x')}`, 'line 1'] : s)),
    wrong: 3, hint: 'Line 1 says what B does to x. What does A do to that?',
    explain: `Line 1 makes ${IB}${bv('x')} the zero vector, so ${IA}(${IB}${bv('x')}) = ${IA}${ZV} = ${ZV}, not ${IA}${bv('x')}.`
  });
  kind({
    id: 'b48-flag', sec: '4.8', type: 'boss', name: 'A triangular matrix', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const B = [[t.nz(-2, 2), t.int(-2, 2), t.int(-2, 2)], [0, t.nz(-2, 2), t.int(-2, 2)], [0, 0, t.nz(-2, 2)]], F = unimod(t, 3, 2);
        const A = fixZ(mulMM(mulMM(F, B), invU(F))), N = fNames(3);
        if (big(A, 12) || A.flat().filter(v => v).length < 7 || B.flat().filter(v => v).length < 5) continue;
        const keys = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
        return keypad({
          data: { A, F, B }, prompt: `The line through ${N[0]} and the plane through ${N[0]}, ${N[1]} are both invariant under ${IA}, so in the basis ${fList(F)} its matrix has zeros below the diagonal. Find the rest.${named([[IA, A], ['In the new basis', matx([['<i>c</i><sub>11</sub>', '<i>c</i><sub>12</sub>', '<i>c</i><sub>13</sub>'], [0, '<i>c</i><sub>22</sub>', '<i>c</i><sub>23</sub>'], [0, 0, '<i>c</i><sub>33</sub>']])]])}`,
          fields: keys.map(([i, j]) => `c${i + 1}${j + 1}`), answer: keys.map(([i, j]) => B[i][j]), answerHTML: matx(B),
          hint: `Column <i>j</i> holds ${IA}${bv('f')}<sub><i>j</i></sub> written in the new basis. Start with ${IA}${N[0]}, a multiple of ${N[0]}.`,
          diagnose: ans => { const f = keys.findIndex(([i, j], k) => ans[k] !== B[i][j]); if (f < 0) return ''; const j = keys[f][1]; return `${IA}${N[j]} = ${vecH(mulMV(A, columns(F)[j]))} = ${B.map((r, i) => (r[j] ? `${neg(r[j])}·${N[i]}` : '')).filter(Boolean).join(' + ').replace(/\+ −/g, '− ')}.`; },
          walk: () => [0, 1, 2].map(j => ({ html: `${IA}${N[j]} = ${vecH(mulMV(A, columns(F)[j]))} = ${B.map((r, i) => (r[j] ? `${neg(r[j])}·${N[i]}` : '')).filter(Boolean).join(' + ').replace(/\+ −/g, '− ') || ZV}: column ${j + 1}.` }))
            .concat([{ html: `So the matrix is ${matx(B)}. Each invariant subspace in the chain puts zeros below it.` }])
        });
      }
    }
  });

  // =====================================================================
  // §4.9 Eigenvectors and eigenvalues
  // =====================================================================
  const charH = A => (A.length === 2 ? descH([1, -trc(A), det(A)], LAM) : descH([-1, trc(A), -minors2(A), det(A)], LAM));
  const similarTo = (t, d, lim) => { const P = unimod(t, d.length, lim); return { P, A: fixZ(mulMM(mulMM(P, diag(d)), invU(P))) }; };
  kind({
    id: 'eigenvalues', sec: '4.9', type: 'gen', name: 'Eigenvalues', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const l1 = t.int(-4, 5), l2 = t.int(-4, 5);
          if (l1 === l2) continue;
          const { A } = similarTo(t, [l1, l2], 3);
          if (big(A, 12) || !A[0][1] || !A[1][0]) continue;
          const roots = [l1, l2], pv = v => v * v - trc(A) * v + det(A);
          return keypad({
            data: { A, roots }, prompt: `Find the two eigenvalues of ${IA}, in either order.${named([[IA, A]])}`,
            fields: ['l1', 'l2'], answer: roots, answerHTML: `${LAM} = ${neg(l1)} and ${LAM} = ${neg(l2)}`,
            test: twoRoots(roots, v => `det(${IA} − ${neg(v)}${IE}) = ${neg(pv(v))}, not 0, so ${neg(v)} isn’t an eigenvalue.`),
            hint: `The eigenvalues are the roots of det(${IA} − ${LAM}${IE}) = ${LAM}² − (<i>a</i><sub>11</sub> + <i>a</i><sub>22</sub>)${LAM} + det ${IA}.`,
            walk: () => [
              { html: `${LAM} is an eigenvalue when (${IA} − ${LAM}${IE})${bv('x')} = ${ZV} has a solution ${bv('x')} ≠ ${ZV}: when det(${IA} − ${LAM}${IE}) = 0.` },
              { html: `det(${IA} − ${LAM}${IE}) = ${LAM}² − ${par(trc(A))}${LAM} + ${par(det(A))} = ${charH(A)}.` },
              { html: `It factors as ${lamMinus(l1)}${lamMinus(l2)}, so ${LAM} = ${neg(l1)} or ${LAM} = ${neg(l2)}.` }
            ]
          });
        }
        if (level === 1) {
          const A = randMat(t, 3, 3, -2, 3);
          const cs = [trc(A), -minors2(A), det(A)];
          if (cs.filter(v => v).length < 2 || A.flat().filter(v => v).length < 6) continue;
          return keypad({
            data: { A }, prompt: `Write det(${IA} − ${LAM}${IE}) = −${LAM}³ + <i>p</i><sub>2</sub>${LAM}² + <i>p</i><sub>1</sub>${LAM} + <i>p</i><sub>0</sub>. Find <i>p</i><sub>2</sub>, <i>p</i><sub>1</sub> and <i>p</i><sub>0</sub>.${named([[IA, A]])}`,
            fields: ['p2', 'p1', 'p0'], answer: cs, answerHTML: `det(${IA} − ${LAM}${IE}) = ${charH(A)}`,
            hint: `Set ${LAM} = 0 to get <i>p</i><sub>0</sub> = det ${IA}. <i>p</i><sub>2</sub> is the sum of the diagonal. <i>p</i><sub>1</sub> is minus the sum of the three 2 × 2 minors on the diagonal.`,
            diagnose: ans => (ans[0] !== cs[0] ? `<i>p</i><sub>2</sub> = ${A.map((r, i) => par(r[i])).join(' + ')} = ${neg(cs[0])}.` : ans[2] !== cs[2] ? `<i>p</i><sub>0</sub> is the value at ${LAM} = 0: det ${IA} = ${neg(cs[2])}.` : `The minors on the diagonal add to ${neg(minors2(A))}, so <i>p</i><sub>1</sub> = ${neg(cs[1])}.`),
            walk: () => [
              { html: `Expanding det(${IA} − ${LAM}${IE}), ${LAM}³ comes only from the diagonal: −${LAM}³ + (sum of the diagonal)${LAM}² + ⋯` },
              { html: cases([
                ['<i>p</i><sub>2</sub>', `${A.map((r, i) => par(r[i])).join(' + ')} = ${neg(cs[0])}`],
                ['<i>p</i><sub>1</sub>', `−(the three diagonal 2 × 2 minors) = −(${[[0, 1], [0, 2], [1, 2]].map(([a, b]) => par(A[a][a] * A[b][b] - A[a][b] * A[b][a])).join(' + ')}) = ${neg(cs[1])}`],
                ['<i>p</i><sub>0</sub>', `det ${IA} = ${neg(cs[2])}, the value at ${LAM} = 0`]]) },
              { html: `So det(${IA} − ${LAM}${IE}) = ${charH(A)}.` }
            ]
          });
        }
        // backwards: one entry k, and an eigenvalue given
        const l = t.int(-3, 3), r1 = nzRow(t, 3, -2, 2), r2 = nzRow(t, 3, -2, 2), S0 = t.shuffle([r1, r2, lcV([t.int(-1, 1), t.nz(-1, 1)], [r1, r2])]);
        if (S.rank([r1, r2]) < 2) continue;
        const A = S0.map((r, i) => r.map((v, j) => (i === j ? v + l : v))), i = t.int(0, 2), j = t.int(0, 2), k = A[i][j];
        const at = v => det(minusLam(A.map((r, x) => r.map((w, y) => (x === i && y === j ? v : w))), l)), b = at(1) - at(0);
        if (!b || !k || big(A, 6)) continue;
        const shown = A.map((r, x) => r.map((w, y) => (x === i && y === j ? KK : w)));
        return keypad({
          data: { A, i, j, l }, prompt: `${neg(l)} is an eigenvalue of ${IA}. Find ${KK}.${named([[IA, shown]])}`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, det(${AmL(l)}) = ${neg(at(ans[0]))}, not 0.` }),
          hint: `${neg(l)} is an eigenvalue exactly when det(${AmL(l)}) = 0. Subtract ${neg(l)} down the diagonal, then expand along the row with ${KK}.`,
          walk: () => [
            { html: `${neg(l)} is an eigenvalue exactly when det(${AmL(l)}) = 0. Subtract ${neg(l)} down the diagonal:${named([[`${AmL(l)}`, shown.map((r, x) => r.map((w, y) => (x !== y ? w : typeof w === 'string' ? kMinus(l) : w - l)))]])}` },
            { html: `Expanding, det(${AmL(l)}) = ${kPoly([at(0), b])}.` },
            { html: `That is 0 for ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'eigenvector', sec: '4.9', type: 'gen', name: 'Eigenvectors', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0 || level === 1) {
          const d = t.shuffle([-2, -1, 0, 1, 2, 3]).slice(0, 3), { P, A } = similarTo(t, d, 2);
          if (big(A, 10) || A.flat().filter(v => v).length < 6) continue;
          if (level === 1) {
            const m = t.int(0, 2), l = d[m], v = columns(P)[m];
            return keypad({
              data: { A, l, v }, prompt: `${neg(l)} is an eigenvalue of ${IA}. Find an eigenvector for it, in whole numbers.${named([[IA, A]])}`,
              fields: ['x1', 'x2', 'x3'], answer: v, answerHTML: `${vecH(v)}, or any multiple of it but ${ZV}`,
              test: ans => (isZero(ans) ? { ok: false, why: `An eigenvector is never ${ZV}.` } : mulMV(A, ans).every((w, i) => w === l * ans[i]) ? { ok: true, why: '' } : { ok: false, why: `${IA}${vecH(ans)} = ${vecH(mulMV(A, ans))}, not ${par(l)}·${vecH(ans)}.` }),
              hint: `Solve (${AmL(l)})${bv('x')} = ${ZV}: subtract ${neg(l)} down the diagonal. Its solutions are a line.`,
              walk: () => [
                { html: `An eigenvector for ${neg(l)} solves (${AmL(l)})${bv('x')} = ${ZV}:${sys(minusLam(A, l), [0, 0, 0])}` },
                { html: `Its rank is 2, so the solutions are one line. One of them is ${vecH(v)}.` },
                { html: `Check: ${IA}${vecH(v)} = ${vecH(mulMV(A, v))} = ${par(l)}·${vecH(v)}.` }
              ]
            });
          }
          const opts = t.shuffle(columns(P)).slice(0, t.int(1, 2)).map(v => { const c = t.pick([1, -1, 2]); return { v: v.map(x => x * c), ok: true }; });
          for (let tries = 0; tries < 300 && opts.length < 4; tries++) {
            const v = nzRow(t, 3, -2, 2);
            if (isEig(A, v) || opts.some(o => S.rank([o.v, v]) < 2) || isZero(mulMV(A, v))) continue;
            opts.push({ v, ok: false });
          }
          if (opts.length < 4 || opts.some(o => o.ok && big([o.v], 6))) continue;
          const sh4 = t.shuffle(opts);
          return choice({
            prompt: `Which of these are eigenvectors of ${IA}? Pick every one.${named([[IA, A]])}`, multi: true, fixed: true,
            options: sh4.map(o => vecH(o.v)), correct: sh4.map((o, k) => (o.ok ? k : -1)).filter(k => k >= 0), data: { A, opts: sh4 },
            diagnose: pk => { const o = sh4.find((x, k) => x.ok !== pk.includes(k)); return o ? `${IA}${vecH(o.v)} = ${vecH(mulMV(A, o.v))}, ${o.ok ? 'a multiple of it' : 'not a multiple of it'}.` : ''; },
            hint: `${bv('x')} ≠ ${ZV} is an eigenvector when ${IA}${bv('x')} = ${LAM}${bv('x')}: multiply, and see whether you get a multiple.`,
            walk: () => sh4.map(o => { const w = mulMV(A, o.v), l = o.ok ? (o.v.map((x, i) => (x ? w[i] / x : null)).find(x => x !== null)) : null;
              return { html: `${IA}${vecH(o.v)} = ${vecH(w)}: ${o.ok ? `${par(l)}·${vecH(o.v)}, an eigenvector with eigenvalue ${neg(l)}` : 'not a multiple, so not an eigenvector'}.` }; })
          }, seed);
        }
        // A^n x, with x split along two eigenvectors
        const C = unimod(t, 2, 2), ls = t.shuffle([-2, -1, 1, 2, 3]).slice(0, 2), n = t.int(3, 5), ab = [t.nz(-2, 2), t.nz(-2, 2)];
        const [v1, v2] = columns(C), x = lcV(ab, [v1, v2]), y = lcV([ab[0] * ls[0] ** n, ab[1] * ls[1] ** n], [v1, v2]);
        if (ls.every(l => Math.abs(l) === 1) || big([y], 300) || isZero(v1.map((v, i) => v - v2[i]))) continue;
        const V = ['<i>v</i>', '<i>w</i>'].map(s => `<b>${s}</b>`);
        return keypad({
          data: { v1, v2, ls, n, ab, y }, prompt: `${IA}${V[0]} = ${neg(ls[0])}${V[0]} and ${IA}${V[1]} = ${neg(ls[1])}${V[1]}, for ${V[0]} = ${vecH(v1)} and ${V[1]} = ${vecH(v2)}. Find ${IA}<sup>${n}</sup>${bv('x')} = (<i>y</i><sub>1</sub>, <i>y</i><sub>2</sub>) for ${bv('x')} = ${vecH(x)}.`,
          fields: ['y1', 'y2'], answer: y, answerHTML: vecH(y),
          hint: `Write ${bv('x')} as a combination of ${V[0]} and ${V[1]}. Each time ${IA} acts, ${V[0]} is multiplied by ${neg(ls[0])} and ${V[1]} by ${neg(ls[1])}.`,
          diagnose: () => `${bv('x')} = ${comb2(ab[0], ab[1], V[0], V[1])}, so ${IA}<sup>${n}</sup>${bv('x')} = ${comb2(ab[0], ab[1], `${par(ls[0])}<sup>${n}</sup>${V[0]}`, `${par(ls[1])}<sup>${n}</sup>${V[1]}`)}.`,
          walk: () => [
            { html: `Split ${bv('x')} along the eigenvectors: ${vecH(x)} = ${comb2(ab[0], ab[1], vecH(v1), vecH(v2))}.` },
            { html: `${IA}<sup>${n}</sup> multiplies ${V[0]} by ${par(ls[0])}<sup>${n}</sup> = ${neg(ls[0] ** n)} and ${V[1]} by ${par(ls[1])}<sup>${n}</sup> = ${neg(ls[1] ** n)}.` },
            { html: `${IA}<sup>${n}</sup>${bv('x')} = ${comb2(ab[0] * ls[0] ** n, ab[1] * ls[1] ** n, vecH(v1), vecH(v2))} = ${vecH(y)}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c49-char', sec: '4.9', name: 'Where eigenvalues come from',
    prompt: `Which numbers ${LAM} are eigenvalues of ${IA}?`,
    options: [`The roots of det(${IA} − ${LAM}${IE}) = 0`, `The diagonal entries of ${IA}, always`, `The roots of det ${IA} = ${LAM}`, `Every number`],
    correct: 0, explain: `${IA}${bv('x')} = ${LAM}${bv('x')} says (${IA} − ${LAM}${IE})${bv('x')} = ${ZV}. It has a solution ${bv('x')} ≠ ${ZV} exactly when det(${IA} − ${LAM}${IE}) = 0. The diagonal works only for a triangular matrix.`
  });
  concept({
    id: 'c49-indep', sec: '4.9', name: 'Different eigenvalues',
    prompt: `${bv('x')} and ${bv('y')} are eigenvectors of ${IA} with different eigenvalues. What follows?`,
    options: [`${bv('x')} and ${bv('y')} are independent`, `${bv('x')} and ${bv('y')} are perpendicular`, `${bv('x')} + ${bv('y')} is an eigenvector too`, 'Nothing'],
    correct: 0, explain: `If ${bv('y')} were a multiple of ${bv('x')}, ${IA} would stretch both by the same number. So they are independent. Perpendicular needs more than this.`
  });
  concept({
    id: 'c49-count', sec: '4.9', name: 'How many eigenvalues',
    prompt: `How many different eigenvalues can an operator on <i>K<sub>n</sub></i> have?`,
    options: [`At most <i>n</i>`, `Exactly <i>n</i>`, 'Any number', `At most <i>n</i>²`],
    correct: 0, explain: `They are the roots of det(${IA} − ${LAM}${IE}), a polynomial of degree <i>n</i>, which has at most <i>n</i> roots. It can have fewer: a rotation of the plane has none among the real numbers.`
  });
  const IX = bv('x'), IY = bv('y'), MU = '<i>μ</i>';
  proofNext({
    id: 'p49-indep', sec: '4.9', name: 'Eigenvectors are independent',
    prompt: `Claim: eigenvectors ${IX}, ${IY} of ${IA} with eigenvalues ${LAM} ≠ ${MU} are independent. So far:${sofar([
      [`α${IX} + β${IY} = ${ZV}`, 'suppose so; we show α = β = 0'],
      [`α${LAM}${IX} + β${MU}${IY} = ${ZV}`, `apply ${IA} to line 1`]])}Which line comes next?`,
    options: [
      [`β(${MU} − ${LAM})${IY} = ${ZV}`, `line 2 minus ${LAM} times line 1`],
      ['α = β = 0', 'line 1'],
      [`${LAM} = ${MU}`, 'lines 1 and 2']
    ], correct: 0, hint: 'Combine lines 1 and 2 so one of the two vectors drops out.',
    explain: `Taking ${LAM} times line 1 from line 2 removes ${IX}. Since ${MU} ≠ ${LAM} and ${IY} ≠ ${ZV}, β = 0, and then line 1 gives α = 0.`
  });
  kind({
    id: 'b49-eigen3', sec: '4.9', type: 'boss', name: 'Three eigenvalues', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const d = t.shuffle([-3, -2, -1, 1, 2, 3, 4]).slice(0, 3), { A } = similarTo(t, d, 2);
        if (big(A, 12) || A.flat().filter(v => v).length < 7) continue;
        const cs = [-1, trc(A), -minors2(A), det(A)], pv = v => cs.reduce((s, c) => s * v + c, 0), sorted = d.slice().sort((x, y) => x - y);
        return keypad({
          data: { A, d }, prompt: `Find the three eigenvalues of ${IA}, in any order. They are whole numbers.${named([[IA, A]])}`,
          fields: ['l1', 'l2', 'l3'], answer: d, answerHTML: sorted.map(neg).join(', '),
          test: ans => { const s = ans.slice().sort((x, y) => x - y); if (s.every((v, i) => v === sorted[i])) return { ok: true, why: '' }; const bad = ans.find(v => pv(v) !== 0); return { ok: false, why: bad !== undefined ? `det(${AmL(bad)}) = ${neg(pv(bad))}, not 0.` : 'Each of those is an eigenvalue, but there are three different ones.' }; },
          hint: `Find det(${IA} − ${LAM}${IE}), a cubic. Whole roots divide its last coefficient, det ${IA} = ${neg(det(A))}: try those.`,
          walk: () => [
            { html: `det(${IA} − ${LAM}${IE}) = ${charH(A)}: −${LAM}³, then the sum of the diagonal, minus the diagonal 2 × 2 minors, and det ${IA}.` },
            { html: `A whole root divides det ${IA} = ${neg(det(A))}. Trying them: ${sorted.map(v => `at ${neg(v)} it is 0`).join(', ')}.` },
            { html: `So the eigenvalues are ${sorted.map(neg).join(', ')}. Their sum is ${neg(trc(A))}, the sum of the diagonal, and their product ${neg(det(A))}, det ${IA}.` }
          ]
        });
      }
    }
  });

  // Lessons and their worked examples
  // =====================================================================
  // =====================================================================
  // Chapter 5, Coordinate transformations. The change matrix P holds the new basis vectors as its columns, as in
  // the book (§5.11). Where an answer needs P⁻¹, P has determinant ±1, so every answer is a whole number.
  // The polynomials of degree at most 2 are named in words here, since P₂ would read as the matrix P.
  // =====================================================================
  const IQ = '<i>Q</i>', IT = '<i>T</i>', IR = '<i>R</i>', IQI = INV(IQ);
  const gv = j => `${bv('g')}<sub>${j + 1}</sub>`, tau = j => `τ<sub>${j + 1}</sub>`;
  const eNames = n => [...Array(n)].map((_, i) => ev(i));
  // The new basis written through the old: f_j from column j of P.
  const fThrough = (P, nm = fv) => `<div class="sys">${columns(P).map((c, j) => `<div>${nm(j)} = ${lcH(c, eNames(c.length))}</div>`).join('')}</div>`;
  const xMinus = a => `(<i>x</i> ${a < 0 ? '+' : '−'} ${Math.abs(a)})`;
  const PWR = (s, k) => (k === 0 ? '1' : k === 1 ? s : `${s}<sup>${k}</sup>`);
  // A polynomial c₀ + c₁x + c₂x² with the letter k for the coefficient at place at.
  const polyKH = (c, at) => {
    let s = '';
    c.forEach((v, i) => {
      const mon = i === 0 ? '' : i === 1 ? '<i>x</i>' : `<i>x</i><sup>${i}</sup>`;
      if (i === at) { s += (s ? ' + ' : '') + KK + mon; return; }
      if (v === 0) return;
      const k = i === 0 || Math.abs(v) !== 1 ? String(Math.abs(v)) : '';
      s += s ? (v < 0 ? ' − ' : ' + ') + k + mon : (v < 0 ? '−' : '') + k + mon;
    });
    return s;
  };
  // A matrix with the letter k at (i, j), for a board of the change matrix.
  const withK = (M, i, j) => M.map((r, a) => r.map((v, b) => (a === i && b === j ? KK : v)));
  // A singular 3 × 3 matrix and a place whose cofactor isn't 0: det is 0 there, and only there, at its own entry.
  function singularAt(t, lim) {
    for (;;) {
      const c1 = [0, 1, 2].map(() => t.int(-lim, lim)), c2 = [0, 1, 2].map(() => t.int(-lim, lim)), al = t.int(-2, 2), be = t.int(-2, 2);
      if (!al && !be) continue;
      const cols = [c1, c2, lcV([al, be], [c1, c2])], M = tr(t.shuffle(cols));
      if (S.rank([c1, c2]) < 2 || big(M, 6) || M.flat().filter(v => v).length < 6) continue;
      const i = t.int(0, 2), j = t.int(0, 2), C = cofSign(i, j) * det(minorOf(M, i, j));
      if (!C) continue;
      return { M, i, j, C, k: M[i][j], D0: det(M.map((r, a) => r.map((v, b) => (a === i && b === j ? 0 : v)))) };
    }
  }
  const terms3 = (P, t) => columns(P).map(c => { const idx = t.shuffle(c.map((_, i) => i).filter(i => c[i])); return lcH(idx.map(i => c[i]), idx.map(ev)); });

  // =====================================================================
  // §5.1 Transformation to a new basis
  // =====================================================================
  kind({
    id: 'change-matrix', sec: '5.1', type: 'gen', name: 'The change matrix', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const P = [[t.int(-3, 3), t.int(-3, 3)], [t.int(-3, 3), t.int(-3, 3)]];
          if (det(P) === 0 || P.flat().filter(v => v).length < 3 || P[0][1] === P[1][0]) continue;
          return keypad({
            data: { P }, prompt: `Here is a new basis of <i>K</i><sub>2</sub>, written through the old one. Find the change matrix ${IP} = ‖<i>p<sub>ij</sub></i>‖.${fThrough(P)}`,
            fields: ['p11', 'p12', 'p21', 'p22'], answer: P.flat(), answerHTML: named([[IP, P]]),
            hint: `Column 1 of ${IP} holds the coefficients of ${fv(0)}, and column 2 those of ${fv(1)}.`,
            diagnose: ans => (ans.every((v, k) => v === tr(P).flat()[k]) ? `Those are rows. The coefficients of ${fv(0)} go down column 1.` : `Column 1 is (${neg(P[0][0])}, ${neg(P[1][0])}) from ${fv(0)}, read downward; column 2 is (${neg(P[0][1])}, ${neg(P[1][1])}) from ${fv(1)}.`),
            walk: () => [
              { html: `${fv(0)} = ${lcH(columns(P)[0], eNames(2))}: its coefficients ${neg(P[0][0])} and ${neg(P[1][0])} go down column 1.` },
              { html: `${fv(1)} = ${lcH(columns(P)[1], eNames(2))}: its coefficients go down column 2.${named([[IP, P]])}` }
            ]
          });
        }
        if (level === 1) { // one column, with the terms of each f in a jumbled order
          const P = randMat(t, 3, 3, -3, 3), j = t.int(0, 2), col = columns(P)[j];
          if (det(P) === 0 || col.filter(v => v).length < 2 || P.flat().filter(v => v).length < 6 || col.every((v, i) => v === P[j][i])) continue;
          const fs = terms3(P, t);
          return keypad({
            data: { P, j }, prompt: `Here is a new basis of <i>K</i><sub>3</sub>. Find column ${j + 1} of the change matrix ${IP}.<div class="sys">${fs.map((s, k) => `<div>${fv(k)} = ${s}</div>`).join('')}</div>`,
            fields: [0, 1, 2].map(i => `p${i + 1}${j + 1}`), answer: col, answerHTML: `column ${j + 1} = ${vecH(col)}`,
            hint: `Column ${j + 1} holds the coefficients of ${fv(j)}, in the order ${eNames(3).join(', ')}. A missing ${bv('e')} has coefficient 0.`,
            diagnose: ans => (ans.every((v, i) => v === P[j][i]) ? `That is row ${j + 1}. Column ${j + 1} comes from ${fv(j)} alone.` : `${fv(j)} = ${lcH(col, eNames(3))}: read its coefficients in the order ${eNames(3).join(', ')}.`),
            walk: () => [
              { html: `Column ${j + 1} comes from ${fv(j)}. Put its terms in the order ${eNames(3).join(', ')}: ${fv(j)} = ${col.map((c, i) => `${par(c)}${ev(i)}`).join(' + ')}.` },
              { html: `So column ${j + 1} is ${vecH(col)}.${named([[IP, P]])}` }
            ]
          });
        }
        // level 2: polynomials, from the basis 1, x, x² to 1, x − a, (x − a)(x − b)
        const a = t.nz(-3, 3), b = t.nz(-3, 3), col = [a * b, -a - b, 1];
        const f3 = a === b ? `${xMinus(a)}<sup>2</sup>` : `${xMinus(a)}${xMinus(b)}`;
        return keypad({
          data: { a, b }, prompt: `In the polynomials of degree at most 2, the old basis is 1, <i>x</i>, <i>x</i><sup>2</sup>. Find column 3 of the change matrix ${IP} to the new basis below.<div class="sys"><div>${fv(0)} = 1</div><div>${fv(1)} = ${xMinus(a).slice(1, -1)}</div><div>${fv(2)} = ${f3}</div></div>`,
          fields: ['p13', 'p23', 'p33'], answer: col, answerHTML: `column 3 = ${vecH(col)}: ${fv(2)} = ${polyH(col)}`,
          hint: `Multiply out ${fv(2)}. Its coefficients of 1, <i>x</i>, <i>x</i><sup>2</sup> go down column 3.`,
          diagnose: ans => (ans[0] === 1 && ans[2] === a * b ? `That is upside down: the plain number comes first, as the coefficient of 1.` : `${f3} = ${polyH(col)}: the coefficients of 1, <i>x</i>, <i>x</i><sup>2</sup> are ${neg(col[0])}, ${neg(col[1])}, 1.`),
          walk: () => [
            { html: `${fv(2)} = ${f3} = ${polyH(col)}.` },
            { html: `Its coefficients of 1, <i>x</i>, <i>x</i><sup>2</sup> go down column 3:${named([[IP, [[1, -a, a * b], [0, 1, -(a + b)], [0, 0, 1]]]])}` }
          ]
        });
      }
    }
  });

  kind({
    id: 'is-basis', sec: '5.1', type: 'gen', name: 'A new basis?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          let P;
          const bad = t.r() < 0.5, m = t.pick([2, 3, -1, -2]);
          if (bad) { const c = [t.int(-3, 3), t.int(-3, 3)]; if (c.every(v => !v)) continue; P = tr([c, c.map(v => v * m)]); }
          else P = [[t.int(-3, 3), t.int(-3, 3)], [t.int(-3, 3), t.int(-3, 3)]];
          const D = det(P);
          if ((D === 0) !== bad || P.flat().filter(v => v).length < 3) continue;
          const why = `det ${IP} = ${par(P[0][0])}·${par(P[1][1])} − ${par(P[0][1])}·${par(P[1][0])} = ${neg(D)}`;
          return choice({
            data: { P }, prompt: `Are these two vectors a new basis of <i>K</i><sub>2</sub>?${fThrough(P)}`, fixed: true,
            options: [`Yes: ${IP} is nonsingular`, `No: ${IP} is singular`], correct: bad ? 1 : 0,
            hint: `Put their coefficients down the columns of ${IP}. They are a basis exactly when det ${IP} ≠ 0.`,
            diagnose: () => `${why}${bad ? ': the columns are dependent, so they are no basis.' : ', not 0, so they are a basis.'}`,
            walk: () => [{ html: `The coefficients go down the columns:${named([[IP, P]])}` }, { html: `${why}. ${bad ? `${IP} is singular: ${fv(1)} = ${m === -1 ? '−' : m}${fv(0)}, so the two are no basis.` : `${IP} is nonsingular, so they are a basis.`}` }]
          }, seed);
        }
        const { M, i, j, C, k, D0 } = singularAt(t, 3);
        if (Math.abs(k) > 9) continue;
        if (level === 1) {
          return keypad({
            data: { M, i, j }, prompt: `The columns of ${IP} are three vectors of <i>K</i><sub>3</sub>. For which ${KK} are they not a basis?${named([[IP, withK(M, i, j).map(r => r.map(v => (typeof v === 'number' ? neg(v) : v)))]])}`,
            fields: ['k'], answer: [k],
            test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, det ${IP} = ${neg(D0 + C * ans[0])}, not 0: the columns are a basis.` }),
            hint: `They fail to be a basis exactly when det ${IP} = 0. Expand along column ${j + 1}, where ${KK} is.`,
            walk: () => [
              { html: `The columns are a basis exactly when det ${IP} ≠ 0. Along column ${j + 1}, ${KK} is multiplied by its cofactor ${neg(C)}, and the rest gives ${neg(D0)}: det ${IP} = ${neg(D0)} + ${par(C)}·${KK}.` },
              { html: `det ${IP} = 0 gives ${KK} = ${neg(k)}. Then the columns are dependent.${named([[IP, M]])}` }
            ]
          });
        }
        // level 2: polynomials of degree at most 2, coefficients of 1, x, x² down the columns
        const ps = columns(M);
        if (ps.some(p => p.every(v => !v))) continue;
        return keypad({
          data: { M, i, j }, prompt: `For which ${KK} are these three polynomials not a basis of the polynomials of degree at most 2?<div class="sys">${ps.map((p, q) => `<div>${fv(q)} = ${q === j ? polyKH(p, i) : polyH(p)}</div>`).join('')}</div>`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, det ${IP} = ${neg(D0 + C * ans[0])}, not 0: they are a basis.` }),
          hint: `Write each polynomial’s coefficients of 1, <i>x</i>, <i>x</i><sup>2</sup> down a column of ${IP}. They fail to be a basis exactly when det ${IP} = 0.`,
          walk: () => [
            { html: `In the basis 1, <i>x</i>, <i>x</i><sup>2</sup>, the coefficients go down the columns:${named([[IP, withK(M, i, j).map(r => r.map(v => (typeof v === 'number' ? neg(v) : v)))]])}` },
            { html: `Along column ${j + 1}, ${KK} is multiplied by its cofactor ${neg(C)}, and the rest gives ${neg(D0)}: det ${IP} = ${neg(D0)} + ${par(C)}·${KK}.` },
            { html: `det ${IP} = 0 gives ${KK} = ${neg(k)}. Then one polynomial is a combination of the other two.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c51-columns', sec: '5.1', name: 'Down a column',
    prompt: `${fv(1)} = 3${ev(0)} − ${ev(2)}. Where do its coefficients go in ${IP}?`,
    options: ['Down column 2: 3, 0, −1', 'Along row 2: 3, 0, −1', 'Down column 2: 3, −1', 'Along row 2: −1, 0, 3'],
    correct: 0, explain: `Column <i>j</i> of ${IP} holds the coefficients of ${bv('f')}<sub><i>j</i></sub>, one for each ${bv('e')}, with 0 for the missing ${ev(1)}.`
  });
  concept({
    id: 'c51-nonsingular', sec: '5.1', name: 'Never singular',
    prompt: `Why is det ${IP} never 0 for a change of basis?`,
    options: [`Its columns hold the new basis vectors, which are independent`, `${IP} is always triangular`, `The new vectors are the old ones in another order`, `${IP} always has 1s down its diagonal`],
    correct: 0, explain: `A determinant is 0 exactly when its columns are dependent. The columns of ${IP} are the components of a basis, so they are independent.`
  });
  concept({
    id: 'c51-same', sec: '5.1', name: 'No change at all',
    prompt: `The new basis is the old one: ${bv('f')}<sub><i>k</i></sub> = ${bv('e')}<sub><i>k</i></sub> for every <i>k</i>. What is ${IP}?`,
    options: [`${IE}, the identity`, 'The zero matrix', 'A matrix of 1s', 'It depends on the space'],
    correct: 0, explain: `Column <i>k</i> holds the coefficients of ${bv('e')}<sub><i>k</i></sub>: a 1 in place <i>k</i> and 0 elsewhere. Those columns make ${IE}.`
  });
  proofOrder({
    id: 'p51-basis', sec: '5.1', name: 'Any nonsingular matrix',
    prompt: `Put the lines in order to prove that the columns of any ${IP} with det ${IP} ≠ 0 are a new basis of <i>K<sub>n</sub></i>.`,
    steps: [
      [`det ${IP} ≠ 0`, 'given'],
      [`The columns of ${IP} are independent`, 'a determinant is 0 exactly when its columns are dependent'],
      [`${bv('f')}<sub><i>j</i></sub> = <i>p</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ + <i>p<sub>nj</sub></i>${bv('e')}<sub><i>n</i></sub> has column <i>j</i> as its components`, 'how the change matrix is made'],
      [`${fv(0)}, …, ${bv('f')}<sub><i>n</i></sub> are independent`, `a combination of them is ${ZV} only when the same combination of the columns is`],
      [`${fv(0)}, …, ${bv('f')}<sub><i>n</i></sub> are a basis of <i>K<sub>n</sub></i>`, '<i>n</i> independent vectors in a space of dimension <i>n</i>']
    ],
    alts: [[0, 1, 2, 3, 4], [2, 0, 1, 3, 4], [0, 2, 1, 3, 4]],
    hint: 'Start from the determinant, then pass from the columns to the vectors they describe.',
    explain: `The columns of ${IP} and the vectors ${bv('f')}<sub><i>j</i></sub> they describe are independent together, so a nonsingular ${IP} always gives a new basis.`
  });
  kind({
    id: 'b51-first', sec: '5.1', type: 'boss', name: 'A basis made for one vector', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const x = [t.nz(-4, 4), t.int(-4, 4), t.int(-4, 4)], c2 = t.int(-3, 3), c3 = t.int(-3, 3), f1 = [x[0], x[1] - c2, x[2] - c3];
        if (f1.some(v => Math.abs(v) > 9) || (c2 === 0 && c3 === 0 && t.r() < 0.7)) continue;
        const want = vecH([1, c2, c3]);
        return keypad({
          data: { x, c2, c3 }, prompt: `${bv('x')} = ${lcH(x, eNames(3))}. Find ${fv(0)} so that in the new basis ${fv(0)}, ${ev(1)}, ${ev(2)} the vector ${bv('x')} has components ${want}. Give ${fv(0)} as column 1 of the change matrix ${IP}, then det ${IP}.`,
          fields: ['p11', 'p21', 'p31', 'det'], answer: [...f1, x[0]], answerHTML: `${fv(0)} = ${lcH(f1, eNames(3))}, det ${IP} = ${neg(x[0])}`,
          hint: `Components ${want} say ${bv('x')} = ${lcH([1, c2, c3], [fv(0), ev(1), ev(2)])}. Solve that for ${fv(0)}.`,
          diagnose: ans => (ans.slice(0, 3).every((v, i) => v === f1[i]) ? `${fv(0)} is right. ${IP} has columns ${fv(0)}, ${ev(1)}, ${ev(2)}: expand along row 1, which holds only ${neg(x[0])}.` : `${bv('x')} = ${lcH([1, c2, c3], [fv(0), ev(1), ev(2)])}, so ${fv(0)} = ${bv('x')}${c2 ? (c2 < 0 ? ' + ' : ' − ') + (Math.abs(c2) === 1 ? '' : Math.abs(c2)) + ev(1) : ''}${c3 ? (c3 < 0 ? ' + ' : ' − ') + (Math.abs(c3) === 1 ? '' : Math.abs(c3)) + ev(2) : ''}.`),
          walk: () => [
            { html: `Components ${want} mean ${bv('x')} = ${lcH([1, c2, c3], [fv(0), ev(1), ev(2)])}. So ${fv(0)} = ${lcH(f1, eNames(3))}.` },
            { html: `The change matrix has columns ${fv(0)}, ${ev(1)}, ${ev(2)}:${named([[IP, [[f1[0], 0, 0], [f1[1], 1, 0], [f1[2], 0, 1]]]])}Row 1 holds only ${neg(x[0])}, so det ${IP} = ${neg(x[0])} ≠ 0: a basis, because ${bv('x')} has a first component.` },
            { html: `This is the book’s Problem 1: for components (1, 0, 0), take ${fv(0)} = ${bv('x')} itself.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §5.2 Consecutive transformations: e to f by P, f to g by Q, so e to g by T = PQ.
  // =====================================================================
  const nonsing = (t, n, lo, hi) => { let M; do M = randMat(t, n, n, lo, hi); while (det(M) === 0 || M.flat().filter(v => v).length < n * n - n); return M; };
  const entryRC = (A, B, i, j) => `${A[i].map((v, k) => `${par(v)}·${par(B[k][j])}`).join(' + ')} = ${neg(mulMM(A, B)[i][j])}`;
  kind({
    id: 'two-changes', sec: '5.2', type: 'gen', name: 'Two changes in a row', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const P = nonsing(t, 2, -3, 3), Q = nonsing(t, 2, -3, 3), T = mulMM(P, Q);
          if (big(T, 20) || sameM(T, mulMM(Q, P))) continue;
          return keypad({
            data: { P, Q }, prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}, and ${IQ} takes ${bv('f')} to ${bv('g')}. Find the matrix ${IT} = ‖<i>t<sub>ij</sub></i>‖ that takes ${bv('e')} straight to ${bv('g')}.${named([[IP, P], [IQ, Q]])}`,
            fields: ['t11', 't12', 't21', 't22'], answer: T.flat(), answerHTML: named([[IT, T]]),
            hint: `${IT} = ${IP}${IQ}: the first change stands on the left. Entry (<i>i</i>, <i>j</i>) is row <i>i</i> of ${IP} times column <i>j</i> of ${IQ}.`,
            diagnose: ans => (ans.every((v, k) => v === mulMM(Q, P).flat()[k]) ? `That is ${IQ}${IP}. The first change, ${IP}, stands on the left: ${IT} = ${IP}${IQ}.` : `Entry (1, 1) is ${entryRC(P, Q, 0, 0)}, and entry (1, 2) is ${entryRC(P, Q, 0, 1)}.`),
            walk: () => [
              { html: `${IT} = ${IP}${IQ}. Entry (<i>i</i>, <i>j</i>) is row <i>i</i> of ${IP} times column <i>j</i> of ${IQ}:${cases([[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => [`(${i + 1}, ${j + 1})`, entryRC(P, Q, i, j)]))}` },
              { html: named([[IT, T]]) }
            ]
          });
        }
        if (level === 1) {
          const P = nonsing(t, 3, -2, 2), Q = nonsing(t, 3, -2, 2), T = mulMM(P, Q), k = t.int(0, 2), col = columns(T)[k];
          if (big(T, 15) || col.filter(v => v).length < 2 || columns(mulMM(Q, P))[k].every((v, i) => v === col[i])) continue;
          return keypad({
            data: { P, Q, k }, prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}, and ${IQ} takes ${bv('f')} to ${bv('g')}. Find column ${k + 1} of the matrix ${IT} from ${bv('e')} straight to ${bv('g')}.${named([[IP, P], [IQ, Q]])}`,
            fields: [0, 1, 2].map(i => `t${i + 1}${k + 1}`), answer: col, answerHTML: `column ${k + 1} = ${vecH(col)}`,
            hint: `${IT} = ${IP}${IQ}, so column ${k + 1} of ${IT} is ${IP} times column ${k + 1} of ${IQ}.`,
            diagnose: ans => (ans.every((v, i) => v === columns(mulMM(Q, P))[k][i]) ? `That is column ${k + 1} of ${IQ}${IP}. The first change stands on the left: ${IT} = ${IP}${IQ}.` : `Entry 1 is row 1 of ${IP} times column ${k + 1} of ${IQ}: ${entryRC(P, Q, 0, k)}.`),
            walk: () => [
              { html: `Column ${k + 1} of ${IP}${IQ} is each row of ${IP} times column ${k + 1} of ${IQ}, ${vecH(columns(Q)[k])}:${cases([0, 1, 2].map(i => [`entry ${i + 1}`, entryRC(P, Q, i, k)]))}` },
              { html: `So column ${k + 1} is ${vecH(col)}: it holds the coefficients of ${gv(k)} in ${eNames(3).join(', ')}.` }
            ]
          });
        }
        // level 2: backwards, Q = P⁻¹T
        const P = unimod(t, 2, 3), Q = nonsing(t, 2, -3, 3), T = mulMM(P, Q), Pi = fixZ(invU(P));
        if (big(T, 15) || sameM(mulMM(T, Pi), Q) || T.flat().filter(v => v).length < 3) continue;
        return keypad({
          data: { P, T }, prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}, and ${IT} takes ${bv('e')} straight to ${bv('g')}. Find the matrix ${IQ} = ‖<i>q<sub>ij</sub></i>‖ that takes ${bv('f')} to ${bv('g')}.${named([[IP, P], [IT, T]])}`,
          fields: ['q11', 'q12', 'q21', 'q22'], answer: Q.flat(), answerHTML: named([[IQ, Q]]),
          hint: `${IT} = ${IP}${IQ}. Multiply on the left by ${IPI}: ${IQ} = ${IPI}${IT}.`,
          diagnose: ans => (ans.every((v, k) => v === fixZ(mulMM(T, Pi)).flat()[k]) ? `That is ${IT}${IPI}. ${IP} stands on the left of ${IQ}, so undo it on the left: ${IQ} = ${IPI}${IT}.` : `${IPI} = ${matx(Pi)}, and ${IQ} = ${IPI}${IT}.`),
          walk: () => [
            { html: `${IT} = ${IP}${IQ}, so ${IQ} = ${IPI}${IT}. det ${IP} = ${neg(det(P))}: swap the diagonal, change the other signs${det(P) < 0 ? ', and divide by −1' : ''}.${named([[IPI, Pi]])}` },
            { html: `${IPI}${IT} = ${matx(Q)}. Check: ${IP}${IQ} = ${matx(mulMM(P, Q))} = ${IT}.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'change-back', sec: '5.2', type: 'gen', name: 'Back to the old basis', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const P = unimod(t, 2, 3), Q = fixZ(invU(P));
          if (P.flat().filter(v => v).length < 3) continue;
          return keypad({
            data: { P }, prompt: `Here is a new basis of <i>K</i><sub>2</sub>. Write the old basis through it: ${ev(0)} = <i>q</i><sub>11</sub>${fv(0)} + <i>q</i><sub>21</sub>${fv(1)} and ${ev(1)} = <i>q</i><sub>12</sub>${fv(0)} + <i>q</i><sub>22</sub>${fv(1)}.${fThrough(P)}`,
            fields: ['q11', 'q12', 'q21', 'q22'], answer: Q.flat(), answerHTML: `${ev(0)} = ${lcH(columns(Q)[0], [fv(0), fv(1)])}, ${ev(1)} = ${lcH(columns(Q)[1], [fv(0), fv(1)])}`,
            hint: `The matrix that takes ${bv('f')} back to ${bv('e')} is ${IPI}. Find ${IP}, then its inverse.`,
            diagnose: ans => (ans.every((v, k) => v === P.flat()[k]) ? `That is ${IP}, which goes from ${bv('e')} to ${bv('f')}. The way back is ${IPI}.` : ans.every((v, k) => v === tr(Q).flat()[k]) ? `Those are the rows of ${IPI}. ${ev(0)}’s coefficients go down column 1.` : `${IPI} = ${matx(Q)}: its columns give ${ev(0)} and ${ev(1)}.`),
            walk: () => [
              { html: `The columns of ${IP} are ${fv(0)} and ${fv(1)}. det ${IP} = ${neg(det(P))}, so swap the diagonal, change the other signs${det(P) < 0 ? ', and divide by −1' : ''}:${named([[IP, P], [IPI, Q]])}` },
              { html: `Column 1 of ${IPI} gives ${ev(0)} = ${lcH(columns(Q)[0], [fv(0), fv(1)])}. Check: ${lcH(columns(Q)[0], [vecH(columns(P)[0]), vecH(columns(P)[1])])} = (1, 0).` }
            ]
          });
        }
        if (level === 1) { // a triangular P: e₁ = f₁, and each later e comes from the ones before it
          const P = [[1, t.int(-2, 2), t.int(-2, 2)], [0, 1, t.int(-2, 2)], [0, 0, 1]], j = t.int(1, 2), Q = fixZ(invU(P)), col = columns(Q)[j];
          if (P.flat().filter(v => v).length < 5 || col.filter(v => v).length < 2) continue;
          return keypad({
            data: { P, j }, prompt: `Here is a new basis of <i>K</i><sub>3</sub>. Write ${ev(j)} through it: ${ev(j)} = <i>q</i><sub>1${j + 1}</sub>${fv(0)} + <i>q</i><sub>2${j + 1}</sub>${fv(1)} + <i>q</i><sub>3${j + 1}</sub>${fv(2)}.${fThrough(P)}`,
            fields: [0, 1, 2].map(i => `q${i + 1}${j + 1}`), answer: col, answerHTML: `${ev(j)} = ${lcH(col, fNames(3))}`,
            hint: `${fv(0)} = ${ev(0)}. Write ${ev(1)} from ${fv(1)} and ${fv(0)}, then ${ev(2)} from ${fv(2)} and what you have.`,
            diagnose: ans => `${lcH(ans, fNames(3))} = ${lcH(mulMV(P, ans), eNames(3))}, not ${ev(j)}.`,
            walk: () => {
              const q1 = columns(Q)[1];
              const out = [{ html: `${fv(0)} = ${ev(0)}, so ${ev(0)} = ${fv(0)}. From ${fv(1)} = ${lcH(columns(P)[1], eNames(3))}: ${ev(1)} = ${lcH(q1, fNames(3))}.` }];
              if (j === 2) out.push({ html: `From ${fv(2)} = ${lcH(columns(P)[2], eNames(3))}: ${ev(2)} = ${fv(2)}${P[0][2] ? ` ${P[0][2] < 0 ? '+' : '−'} ${Math.abs(P[0][2]) === 1 ? '' : Math.abs(P[0][2])}${ev(0)}` : ''}${P[1][2] ? ` ${P[1][2] < 0 ? '+' : '−'} ${Math.abs(P[1][2]) === 1 ? '' : Math.abs(P[1][2])}${ev(1)}` : ''}. Put in ${ev(0)} and ${ev(1)}: ${ev(2)} = ${lcH(col, fNames(3))}.` });
              out.push({ html: `These are column ${j + 1} of ${IPI}:${named([[IPI, Q]])}` });
              return out;
            }
          });
        }
        // level 2: x^m through 1, x − a, (x − a)², (x − a)³: write x = a + (x − a)
        const a = t.nz(-3, 3), m = t.pick([2, 3]), h = [0, 1, 2, 3].map(k => choose(m, k) * a ** (m - k)), basis = [0, 1, 2, 3].map(k => PWR(xMinus(a), k));
        if (h.some(v => Math.abs(v) > 30)) continue;
        return keypad({
          data: { a, m }, prompt: `In the polynomials of degree at most 3, the new basis is 1, ${basis.slice(1).join(', ')}. Write <i>x</i><sup>${m}</sup> through it:<div class="big"><i>x</i><sup>${m}</sup> = ${eta(0)} + ${eta(1)}${basis[1]} + ${eta(2)}${basis[2]} + ${eta(3)}${basis[3]}</div>`,
          fields: ['h1', 'h2', 'h3', 'h4'], answer: h, answerHTML: `<i>x</i><sup>${m}</sup> = ${lcH(h, basis)}`,
          hint: `Write <i>x</i> = ${neg(a)} + ${xMinus(a)} and multiply out (${neg(a)} + ${xMinus(a)})<sup>${m}</sup>.`,
          diagnose: ans => (ans[0] === (-a) ** m ? `The plain number is the value at <i>x</i> = ${neg(a)}: ${par(a)}<sup>${m}</sup> = ${neg(h[0])}.` : `(${neg(a)} + ${xMinus(a)})<sup>${m}</sup> = ${lcH(h, basis)}.`),
          walk: () => [
            { html: `<i>x</i> = ${neg(a)} + ${xMinus(a)}, so <i>x</i><sup>${m}</sup> = (${neg(a)} + ${xMinus(a)})<sup>${m}</sup>.` },
            { html: `Multiply out, as (<i>u</i> + <i>v</i>)<sup>${m}</sup> = ${m === 2 ? '<i>u</i><sup>2</sup> + 2<i>uv</i> + <i>v</i><sup>2</sup>' : '<i>u</i><sup>3</sup> + 3<i>u</i><sup>2</sup><i>v</i> + 3<i>uv</i><sup>2</sup> + <i>v</i><sup>3</sup>'}: <i>x</i><sup>${m}</sup> = ${lcH(h, basis)}.` },
            { html: `Check at <i>x</i> = ${neg(a)}: every term but the first is 0, and ${par(a)}<sup>${m}</sup> = ${neg(h[0])}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c52-order', sec: '5.2', name: 'Which comes first',
    prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}, and ${IQ} takes ${bv('f')} to ${bv('g')}. Which matrix takes ${bv('e')} to ${bv('g')}?`,
    options: [`${IP}${IQ}`, `${IQ}${IP}`, `${IP} + ${IQ}`, `${IQI}${IP}`],
    correct: 0, explain: `Column <i>k</i> of ${IQ} writes ${bv('g')}<sub><i>k</i></sub> through the ${bv('f')}’s, and ${IP} turns each ${bv('f')} into ${bv('e')}’s: ${IP} times that column. All columns at once: ${IP}${IQ}.`
  });
  concept({
    id: 'c52-back', sec: '5.2', name: 'The way back',
    prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}. Which matrix takes ${bv('f')} back to ${bv('e')}?`,
    options: [IPI, IP, `${IP}ᵀ`, `−${IP}`],
    correct: 0, explain: `Going there and back changes nothing: ${IP}${IQ} = ${IE}, so ${IQ} = ${IPI}.`
  });
  concept({
    id: 'c52-det', sec: '5.2', name: 'The determinant of a chain',
    prompt: `det ${IP} = 2 and det ${IQ} = −3. What is the determinant of the matrix that takes ${bv('e')} to ${bv('g')}?`,
    options: ['−6', '−1', '6', '5'],
    correct: 0, explain: `The matrix is ${IP}${IQ}, and det ${IP}${IQ} = det ${IP} · det ${IQ} = 2 · (−3) = −6.`
  });
  const P52 = [
    [`${bv('f')}<sub><i>j</i></sub> = <i>p</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ + <i>p<sub>nj</sub></i>${bv('e')}<sub><i>n</i></sub>`, `column <i>j</i> of ${IP}`],
    [`${bv('g')}<sub><i>k</i></sub> = <i>q</i><sub>1<i>k</i></sub>${fv(0)} + ⋯ + <i>q<sub>nk</sub></i>${bv('f')}<sub><i>n</i></sub>`, `column <i>k</i> of ${IQ}`],
    [`${bv('g')}<sub><i>k</i></sub> = Σ<sub><i>j</i></sub> <i>q<sub>jk</sub></i>(<i>p</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ + <i>p<sub>nj</sub></i>${bv('e')}<sub><i>n</i></sub>)`, 'put line 1 into line 2'],
    [`The coefficient of ${bv('e')}<sub><i>i</i></sub> is <i>p</i><sub><i>i</i>1</sub><i>q</i><sub>1<i>k</i></sub> + ⋯ + <i>p<sub>in</sub>q<sub>nk</sub></i>`, `collect each ${bv('e')}<sub><i>i</i></sub>`],
    [`So the change from ${bv('e')} to ${bv('g')} is ${IT} = ${IP}${IQ}`, `line 4 is row <i>i</i> of ${IP} times column <i>k</i> of ${IQ}`]
  ];
  proofLine({
    id: 'p52-product', sec: '5.2', name: 'Two changes make a product',
    prompt: `This proof that two changes of basis, by ${IP} and then ${IQ}, make one change by ${IP}${IQ} has one wrong line. Tap it.`,
    lines: P52.map((s, i) => (i === 3 ? [`The coefficient of ${bv('e')}<sub><i>i</i></sub> is <i>q</i><sub><i>i</i>1</sub><i>p</i><sub>1<i>k</i></sub> + ⋯ + <i>q<sub>in</sub>p<sub>nk</sub></i>`, `collect each ${bv('e')}<sub><i>i</i></sub>`] : s)),
    wrong: 3, hint: `In line 3, which letter carries the index of ${bv('e')}?`,
    explain: `${bv('e')}<sub><i>i</i></sub> comes with <i>p<sub>ij</sub></i>, from line 1, and each ${bv('f')}<sub><i>j</i></sub> with <i>q<sub>jk</sub></i>: the sum is <i>p</i><sub><i>i</i>1</sub><i>q</i><sub>1<i>k</i></sub> + ⋯, row <i>i</i> of ${IP} times column <i>k</i> of ${IQ}. The line swaps them, which would give ${IQ}${IP}.`
  });
  kind({
    id: 'b52-cycle', sec: '5.2', type: 'boss', name: 'Round trip', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const P = unimod(t, 2, 3), Q = unimod(t, 2, 3), T = mulMM(P, Q), R = fixZ(invU(T)), wrong = fixZ(mulMM(invU(P), invU(Q)));
        if (big(T, 9) || big(R, 9) || sameM(R, wrong) || P.flat().filter(v => v).length < 3 || Q.flat().filter(v => v).length < 3) continue;
        return keypad({
          data: { P, Q }, prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}, ${IQ} takes ${bv('f')} to ${bv('g')}, and ${IR} takes ${bv('g')} back to ${bv('e')}. Find ${IR} = ‖<i>r<sub>ij</sub></i>‖.${named([[IP, P], [IQ, Q]])}`,
          fields: ['r11', 'r12', 'r21', 'r22'], answer: R.flat(), answerHTML: named([[IR, R]]),
          hint: `The three changes end where they began, so ${IP}${IQ}${IR} = ${IE}. Find ${IP}${IQ}, then its inverse.`,
          diagnose: ans => (ans.every((v, k) => v === wrong.flat()[k]) ? `That is ${IPI}${IQI}. The inverse of ${IP}${IQ} turns the order round: ${IQI}${IPI}.` : ans.every((v, k) => v === T.flat()[k]) ? `That is ${IP}${IQ}, the change from ${bv('e')} to ${bv('g')}. ${IR} goes the other way: its inverse.` : `${IP}${IQ} = ${matx(T)}, and ${IR} is its inverse.`),
          walk: () => [
            { html: `From ${bv('e')} to ${bv('g')} is ${IP}${IQ}, and ${IR} goes back, so ${IP}${IQ}${IR} = ${IE}: ${IR} = (${IP}${IQ})<sup>−1</sup>.${named([[`${IP}${IQ}`, T]])}` },
            { html: `det ${IP}${IQ} = ${neg(det(T))}: swap the diagonal, change the other signs${det(T) < 0 ? ', and divide by −1' : ''}.${named([[IR, R]])}` },
            { html: `Check: ${IP}${IQ}${IR} = ${matx(fixZ(mulMM(T, R)))} = ${IE}.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §5.3 Transformation of the components of a vector: η = P⁻¹ξ (the book's formula (12)).
  // =====================================================================
  kind({
    id: 'new-components', sec: '5.3', type: 'gen', name: 'New components from old', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level < 2) {
          const n = level + 2, P = unimod(t, n, 3), Pi = fixZ(invU(P)), xs = [...Array(n)].map(() => t.int(-4, 4)), h = mulMV(Pi, xs), k = t.int(0, n - 1);
          if (xs.filter(v => v).length < 2 || h.some(v => Math.abs(v) > 12) || h.every((v, i) => v === xs[i]) || (level === 1 && (h[k] === mulMV(P, xs)[k] || !h[k]))) continue;
          const rowK = `${Pi[k].map((v, i) => `${par(v)}·${par(xs[i])}`).join(' + ')} = ${neg(h[k])}`;
          if (level === 0) return keypad({
            data: { P, xs }, prompt: `${bv('x')} has components ξ = ${vecH(xs)} in the basis ${eNames(2).join(', ')}. Find its components η in the new basis:${fThrough(P)}`,
            fields: ['h1', 'h2'], answer: h, answerHTML: `η = ${vecH(h)}: ${bv('x')} = ${lcH(h, fNames(2))}`,
            hint: `η = ${IPI}ξ, where the columns of ${IP} are ${fv(0)} and ${fv(1)}.`,
            diagnose: ans => (ans.every((v, i) => v === mulMV(P, xs)[i]) ? `That is ${IP}ξ. Components change the other way from the basis: η = ${IPI}ξ.` : `${lcH(ans, fNames(2))} = ${vecH(mulMV(P, ans))}, not ${vecH(xs)}.`),
            walk: () => [
              { html: `η = ${IPI}ξ. The columns of ${IP} are ${fv(0)} and ${fv(1)}, and det ${IP} = ${neg(det(P))}:${named([[IP, P], [IPI, Pi]])}` },
              { html: `${IPI}ξ = ${vecH(h)}. Check: ${lcH(h, fNames(2))} = ${lcH(h, columns(P).map(vecH))} = ${vecH(xs)}.` }
            ]
          });
          return keypad({
            data: { P, xs, k }, prompt: `${bv('x')} has components ξ = ${vecH(xs)} in the basis ${eNames(3).join(', ')}. Find its component ${eta(k)} in the new basis below. Its inverse is given.${fThrough(P)}${named([[IPI, Pi]])}`,
            fields: [`h${k + 1}`], answer: [h[k]],
            hint: `η = ${IPI}ξ, so ${eta(k)} is row ${k + 1} of ${IPI} times ξ.`,
            diagnose: ans => (ans[0] === mulMV(P, xs)[k] ? `That is row ${k + 1} of ${IP} times ξ. Components change by ${IPI}.` : `Row ${k + 1} of ${IPI} times ξ: ${rowK}.`),
            walk: () => [
              { html: `η = ${IPI}ξ, so ${eta(k)} is row ${k + 1} of ${IPI} times ξ: ${rowK}.` },
              { html: `All of η is ${vecH(h)}. Check: ${lcH(h, fNames(3))} = ${vecH(mulMV(P, h))} = ξ.` }
            ]
          });
        }
        // level 2: a polynomial's coefficients in powers of (x − a): the new basis 1, x − a, (x − a)², (x − a)³
        const a = t.pick([1, -1, 2, -2]), c = [t.int(-4, 4), t.int(-4, 4), t.int(-3, 3), t.nz(-2, 2)];
        const h = [0, 1, 2, 3].map(k => c.reduce((s, v, m) => s + (m >= k ? v * choose(m, k) * a ** (m - k) : 0), 0)), basis = [0, 1, 2, 3].map(k => PWR(xMinus(a), k));
        if (h.some(v => Math.abs(v) > 40) || h.filter(v => v).length < 3 || c.filter(v => v).length < 3) continue;
        return keypad({
          data: { a, c }, prompt: `In the polynomials of degree at most 3, <i>p</i> = ${polyH(c)} has components ${vecH(c)} in the basis 1, <i>x</i>, <i>x</i><sup>2</sup>, <i>x</i><sup>3</sup>. Find its components in the new basis 1, ${basis.slice(1).join(', ')}:<div class="big"><i>p</i> = ${eta(0)} + ${eta(1)}${basis[1]} + ${eta(2)}${basis[2]} + ${eta(3)}${basis[3]}</div>`,
          fields: ['h1', 'h2', 'h3', 'h4'], answer: h, answerHTML: `<i>p</i> = ${lcH(h, basis)}`,
          hint: `Only ${basis[3]} holds <i>x</i><sup>3</sup>, so ${eta(3)} = ${neg(c[3])}. At <i>x</i> = ${neg(a)} every term but ${eta(0)} is 0, so ${eta(0)} = <i>p</i>(${neg(a)}).`,
          diagnose: ans => { const back = [0, 1, 2, 3].map(m => ans.reduce((s, v, k) => s + (k >= m ? v * choose(k, m) * (-a) ** (k - m) : 0), 0)); return `With these, the sum multiplies out to ${polyH(back)}, not ${polyH(c)}.`; },
          walk: () => [
            { html: `Put <i>x</i> = ${neg(a)} + ${xMinus(a)} into <i>p</i> and multiply out in powers of ${xMinus(a)}.` },
            { html: `${eta(3)} = ${neg(c[3])}, from <i>x</i><sup>3</sup>, and ${eta(0)} = <i>p</i>(${neg(a)}) = ${neg(h[0])}.` },
            { html: `${eta(1)} and ${eta(2)} collect the rest: ${eta(1)} = ${neg(h[1])}, ${eta(2)} = ${neg(h[2])}. So <i>p</i> = ${lcH(h, basis)}.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'old-components', sec: '5.3', type: 'gen', name: 'Old components from new', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level < 2) {
          const n = level + 2, P = nonsing(t, n, -3, 3), h = [...Array(n)].map(() => t.int(-3, 3)), xs = mulMV(P, h);
          if (h.filter(v => v).length < 2 || xs.some(v => Math.abs(v) > 20) || xs.every((v, i) => v === mulMV(tr(P), h)[i])) continue;
          const F = fNames(n);
          return keypad({
            data: { P, h }, prompt: `${bv('x')} has components η = ${vecH(h)} in the new basis below. Find its components ξ in the old basis ${eNames(n).join(', ')}.${fThrough(P)}`,
            fields: [...Array(n)].map((_, i) => `c${i + 1}`), answer: xs, answerHTML: `ξ = ${vecH(xs)}`,
            hint: `${bv('x')} = ${lcH(h, F)}. Put in each ${bv('f')} and collect: ξ = ${IP}η.`,
            diagnose: ans => (ans.every((v, i) => v === mulMV(tr(P), h)[i]) ? `That multiplies η by the rows of ${IP}’s transpose. The ${bv('f')}’s are the columns: ξ = ${IP}η.` : vecWrong(ans, xs, i => entryRC(P, h.map(v => [v]), i, 0))),
            walk: () => [
              { html: `${bv('x')} = ${lcH(h, F)}. With the ${bv('f')}’s as the columns of ${IP}, that is ξ = ${IP}η.${named([[IP, P]])}` },
              { html: `Entry by entry:${cases(xs.map((_, i) => [`ξ<sub>${i + 1}</sub>`, entryRC(P, h.map(v => [v]), i, 0)]))}` }
            ]
          });
        }
        // level 2: two changes, e to f by P and f to g by Q; the components τ in g give ξ = PQτ
        const P = nonsing(t, 2, -2, 2), Q = nonsing(t, 2, -2, 2), ta = [t.int(-3, 3), t.int(-3, 3)], h = mulMV(Q, ta), xs = mulMV(P, h);
        if (ta.every(v => !v) || xs.some(v => Math.abs(v) > 20) || xs.every((v, i) => v === mulMV(mulMM(Q, P), ta)[i])) continue;
        return keypad({
          data: { P, Q, ta }, prompt: `${IP} takes the basis ${bv('e')} to ${bv('f')}, and ${IQ} takes ${bv('f')} to ${bv('g')}. In the basis ${bv('g')}, ${bv('x')} has components τ = ${vecH(ta)}. Find its components ξ in ${bv('e')}.${named([[IP, P], [IQ, Q]])}`,
          fields: ['c1', 'c2'], answer: xs, answerHTML: `ξ = ${vecH(xs)}`,
          hint: `Go one basis at a time: the components in ${bv('f')} are η = ${IQ}τ, and then ξ = ${IP}η.`,
          diagnose: ans => (ans.every((v, i) => v === mulMV(mulMM(Q, P), ta)[i]) ? `That is ${IQ}${IP}τ. First ${IQ} gives the components in ${bv('f')}, then ${IP} those in ${bv('e')}: ξ = ${IP}${IQ}τ.` : `First η = ${IQ}τ = ${vecH(h)}, the components in ${bv('f')}.`),
          walk: () => [
            { html: `The components in ${bv('f')}: η = ${IQ}τ = ${vecH(h)}.` },
            { html: `The components in ${bv('e')}: ξ = ${IP}η = ${vecH(xs)}. In one step, ξ = ${IP}${IQ}τ.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c53-opposite', sec: '5.3', name: 'The other way round',
    prompt: `${IP} takes the old basis to the new one. Which matrix takes old components ξ to new components η?`,
    options: [`${IPI}: η = ${IPI}ξ`, `${IP}: η = ${IP}ξ`, `${IE}: they don’t change`, `${IP}ᵀ: η = ${IP}ᵀξ`],
    correct: 0, explain: `${bv('x')} = ${IP}η in old components, since the columns of ${IP} are the new vectors. So ξ = ${IP}η and η = ${IPI}ξ. Make the basis vectors bigger and the components get smaller.`
  });
  concept({
    id: 'c53-same', sec: '5.3', name: 'The vector stays',
    prompt: `After a change of basis, what has changed about a vector ${bv('x')}?`,
    options: ['Only its components', `${bv('x')} itself, by ${IP}`, `${bv('x')} itself, by ${IPI}`, 'Nothing at all'],
    correct: 0, explain: `${bv('x')} = ξ<sub>1</sub>${ev(0)} + ⋯ = η<sub>1</sub>${fv(0)} + ⋯ is one vector, written two ways. Only the numbers that describe it change.`
  });
  concept({
    id: 'c53-double', sec: '5.3', name: 'Doubling the basis',
    prompt: `Every basis vector is doubled: ${bv('f')}<sub><i>k</i></sub> = 2${bv('e')}<sub><i>k</i></sub>. What happens to each component of a vector?`,
    options: ['It halves', 'It doubles', 'It stays the same', 'It is squared'],
    correct: 0, explain: `${IP} = 2${IE}, so η = ${IPI}ξ = ½ξ. For example, 4${ev(0)} = 2${fv(0)}.`
  });
  proofOrder({
    id: 'p53-components', sec: '5.3', name: 'New components',
    prompt: `${IQ} = ${IPI} takes the new basis ${bv('f')} back to ${bv('e')}. Put the lines in order to prove that a vector’s new components are η = ${IPI}ξ.`,
    steps: [
      [`${bv('e')}<sub><i>j</i></sub> = <i>q</i><sub>1<i>j</i></sub>${fv(0)} + ⋯ + <i>q<sub>nj</sub></i>${bv('f')}<sub><i>n</i></sub>`, `column <i>j</i> of ${IQ} = ${IPI}`],
      [`${bv('x')} = ξ<sub>1</sub>${ev(0)} + ⋯ + ξ<sub><i>n</i></sub>${bv('e')}<sub><i>n</i></sub>`, 'ξ are the old components'],
      [`${bv('x')} = Σ<sub><i>j</i></sub> ξ<sub><i>j</i></sub>(<i>q</i><sub>1<i>j</i></sub>${fv(0)} + ⋯ + <i>q<sub>nj</sub></i>${bv('f')}<sub><i>n</i></sub>)`, 'put line 1 into line 2'],
      [`The coefficient of ${bv('f')}<sub><i>k</i></sub> is <i>q</i><sub><i>k</i>1</sub>ξ<sub>1</sub> + ⋯ + <i>q<sub>kn</sub></i>ξ<sub><i>n</i></sub>`, `collect each ${bv('f')}<sub><i>k</i></sub>`],
      [`η<sub><i>k</i></sub> = <i>q</i><sub><i>k</i>1</sub>ξ<sub>1</sub> + ⋯ + <i>q<sub>kn</sub></i>ξ<sub><i>n</i></sub>, so η = ${IPI}ξ`, `components in ${bv('f')} are unique`]
    ],
    alts: [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4]],
    hint: `Write each old basis vector through the new ones, then put that into ${bv('x')}.`,
    explain: `Writing the old basis through the new one and collecting gives the new components: row <i>k</i> of ${IPI} times ξ.`
  });
  kind({
    id: 'b53-three', sec: '5.3', type: 'boss', name: 'Three bases', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const A = nonsing(t, 2, -3, 3), B = nonsing(t, 2, -3, 3), C = mulMM(B, A), xs = [t.int(-3, 3), t.int(-3, 3)], ta = mulMV(C, xs);
        if (big(C, 20) || sameM(C, mulMM(A, B)) || xs.every(v => !v) || ta.some(v => Math.abs(v) > 40)) continue;
        const eqs = (M, out, inn) => `<div class="sys">${M.map((r, i) => `<div>${out(i)} = ${lcH(r, [inn(0), inn(1)])}</div>`).join('')}</div>`;
        const xi_ = j => `ξ<sub>${j + 1}</sub>`;
        return keypad({
          data: { A, B, xs }, prompt: `A vector in the plane has components ξ in one basis, η in a second and τ in a third, with${eqs(A, eta, xi_)}${eqs(B, tau, eta)}Find the matrix ‖<i>c<sub>ij</sub></i>‖ with τ = ‖<i>c<sub>ij</sub></i>‖ξ, then τ for ξ = ${vecH(xs)}.`,
          fields: ['c11', 'c12', 'c21', 'c22', 't1', 't2'], answer: [...C.flat(), ...ta], answerHTML: `${named([['‖<i>c<sub>ij</sub></i>‖', C]])}τ = ${vecH(ta)}`,
          hint: `η = ${IA}ξ and τ = ${IB}η, with ${IA} and ${IB} the matrices of the two systems. So τ = ${IB}${IA}ξ.`,
          diagnose: ans => (ans.slice(0, 4).every((v, k) => v === mulMM(A, B).flat()[k]) ? `That is ${IA}${IB}. ${IA} acts first, so it stands on the right: τ = ${IB}${IA}ξ.` : `${IB}${IA} = ${matx(C)}.`),
          walk: () => [
            { html: `The two systems say η = ${IA}ξ and τ = ${IB}η:${named([[IA, A], [IB, B]])}` },
            { html: `So τ = ${IB}(${IA}ξ) = (${IB}${IA})ξ, and ${IB}${IA} = ${matx(C)}. ${IA} acts first, so it stands on the right.` },
            { html: `For ξ = ${vecH(xs)}: τ = ${vecH(ta)}. This is the book’s Problem 4.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §5.4 Transformation of the coefficients of a linear form. The book's letters: l_k = L(e_k) in the old basis,
  // λ_j = L(f_j) in the new one, so λ_j = p_1j l_1 + ⋯ + p_nj l_n: column j of P times l (λ = Pᵀl).
  // =====================================================================
  const lk = j => `<i>l</i><sub>${j + 1}</sub>`, lamN = j => `λ<sub>${j + 1}</sub>`;
  const colDot = (P, l, j) => `${P.map((r, i) => `${par(r[j])}·${par(l[i])}`).join(' + ')} = ${neg(P.reduce((s, r, i) => s + r[j] * l[i], 0))}`;
  kind({
    id: 'form-new', sec: '5.4', type: 'gen', name: 'New coefficients', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level < 2) {
          const n = level + 2, P = nonsing(t, n, -3, 3), l = [...Array(n)].map(() => t.int(-3, 3)), la = mulMV(tr(P), l), j = t.int(0, n - 1);
          if (l.filter(v => v).length < 2 || la.some(v => Math.abs(v) > 20) || la.every((v, i) => v === mulMV(P, l)[i]) || (level === 1 && la[j] === mulMV(P, l)[j])) continue;
          const form = `${LF}(${bv('x')}) = ${lcH(l, [...Array(n)].map((_, i) => xi(i)))}`;
          if (level === 0) return keypad({
            data: { P, l }, prompt: `${form} in the basis ${eNames(2).join(', ')}. Find its coefficients ${lamN(0)}, ${lamN(1)} in the new basis:${fThrough(P)}`,
            fields: ['l1', 'l2'], answer: la, answerHTML: `${LF}(${bv('x')}) = ${lcH(la, [eta(0), eta(1)])}`,
            hint: `${lamN(0)} = ${LF}(${fv(0)}): put the coefficients of ${fv(0)} into ${LF}. The same for ${lamN(1)}.`,
            diagnose: ans => (ans.every((v, i) => v === mulMV(P, l)[i]) ? `That uses the rows of ${IP}. ${lamN(0)} = ${LF}(${fv(0)}) uses ${fv(0)}’s coefficients, column 1.` : `${lamN(0)} = ${LF}(${fv(0)}) = ${colDot(P, l, 0)}.`),
            walk: () => [
              { html: `${lamN(0)} = ${LF}(${fv(0)}), and ${fv(0)} has components ${vecH(columns(P)[0])}: ${lamN(0)} = ${colDot(P, l, 0)}.` },
              { html: `${lamN(1)} = ${LF}(${fv(1)}) = ${colDot(P, l, 1)}. So ${LF}(${bv('x')}) = ${lcH(la, [eta(0), eta(1)])} in the new components.` }
            ]
          });
          return keypad({
            data: { P, l, j }, prompt: `${form} in the basis ${eNames(3).join(', ')}. Find its coefficient ${lamN(j)} in the new basis:${fThrough(P)}`,
            fields: [`l${j + 1}`], answer: [la[j]],
            hint: `${lamN(j)} = ${LF}(${fv(j)}): column ${j + 1} of ${IP} times the old coefficients.`,
            diagnose: ans => (ans[0] === mulMV(P, l)[j] ? `That is row ${j + 1} of ${IP} times the coefficients. ${fv(j)} is column ${j + 1}.` : `${lamN(j)} = ${LF}(${fv(j)}) = ${colDot(P, l, j)}.`),
            walk: () => [{ html: `${lamN(j)} = ${LF}(${fv(j)}), and ${fv(j)} = ${lcH(columns(P)[j], eNames(3))}.` }, { html: `${lamN(j)} = ${colDot(P, l, j)}.` }]
          });
        }
        // level 2: backwards, the old coefficients from the new: λ = Pᵀl, so l = (Pᵀ)⁻¹λ
        const P = unimod(t, 2, 3), l = [t.int(-4, 4), t.int(-4, 4)], la = mulMV(tr(P), l);
        if (l.filter(v => v).length < 2 || la.some(v => Math.abs(v) > 20)) continue;
        return keypad({
          data: { P, la }, prompt: `In the new basis below, ${LF}(${bv('x')}) = ${lcH(la, [eta(0), eta(1)])}. Find its coefficients in the old basis: ${LF}(${bv('x')}) = ${lk(0)}${xi(0)} + ${lk(1)}${xi(1)}.${fThrough(P)}`,
          fields: ['L1', 'L2'], answer: l, answerHTML: `${LF}(${bv('x')}) = ${lcH(l, [xi(0), xi(1)])}`,
          hint: `${LF}(${fv(0)}) = ${neg(la[0])} and ${LF}(${fv(1)}) = ${neg(la[1])}. Each is an equation in ${lk(0)} and ${lk(1)}.`,
          diagnose: ans => `With these, ${LF}(${fv(0)}) = ${colDot(P, ans, 0)} and ${LF}(${fv(1)}) = ${colDot(P, ans, 1)}.`,
          walk: () => [
            { html: `${LF}(${fv(0)}) and ${LF}(${fv(1)}) are each new vector’s components times the old coefficients:<div class="sys">${[0, 1].map(j => `<div>${lcH(columns(P)[j], [lk(0), lk(1)])} = ${neg(la[j])}</div>`).join('')}</div>` },
            { html: `So ${lk(0)} = ${neg(l[0])} and ${lk(1)} = ${neg(l[1])}: ${LF}(${bv('x')}) = ${lcH(l, [xi(0), xi(1)])}.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'form-value', sec: '5.4', type: 'gen', name: 'The value stays', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) {
          const la = [t.int(-4, 4), t.int(-4, 4), t.int(-4, 4)], h = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)], v = dot(la, h);
          if (la.filter(x => x).length < 2 || h.filter(x => x).length < 2) continue;
          return keypad({
            data: { la, h }, prompt: `In a new basis ${fNames(3).join(', ')}, a form has coefficients λ = ${vecH(la)}, and ${bv('x')} has components η = ${vecH(h)}. Find ${LF}(${bv('x')}).`,
            fields: ['Lx'], answer: [v],
            hint: `${LF}(${bv('x')}) = ${lamN(0)}${eta(0)} + ${lamN(1)}${eta(1)} + ${lamN(2)}${eta(2)}, the same as in the old basis.`,
            diagnose: () => `${LF}(${bv('x')}) = ${la.map((x, i) => `${par(x)}·${par(h[i])}`).join(' + ')} = ${neg(v)}.`,
            walk: () => [{ html: `In any basis, ${LF}(${bv('x')}) is the coefficients times the components: ${la.map((x, i) => `${par(x)}·${par(h[i])}`).join(' + ')} = ${neg(v)}.` }]
          });
        }
        if (level === 1) { // old coefficients and new components: change one of them first
          const P = nonsing(t, 3, -2, 2), l = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)], h = [t.int(-2, 2), t.int(-2, 2), t.int(-2, 2)], xs = mulMV(P, h), v = dot(l, xs);
          if (l.filter(x => x).length < 2 || h.filter(x => x).length < 2 || xs.some(x => Math.abs(x) > 15) || v === dot(l, h)) continue;
          return keypad({
            data: { P, l, h }, prompt: `${LF}(${bv('x')}) = ${lcH(l, [0, 1, 2].map(xi))} in the basis ${eNames(3).join(', ')}. In the new basis below, ${bv('x')} has components η = ${vecH(h)}. Find ${LF}(${bv('x')}).${fThrough(P)}`,
            fields: ['Lx'], answer: [v],
            hint: `The old coefficients go with old components. Find ξ = ${IP}η first, or the new coefficients λ.`,
            diagnose: ans => (ans[0] === dot(l, h) ? `That puts new components into the old formula. First ξ = ${IP}η = ${vecH(xs)}.` : `ξ = ${IP}η = ${vecH(xs)}, so ${LF}(${bv('x')}) = ${l.map((x, i) => `${par(x)}·${par(xs[i])}`).join(' + ')}.`),
            walk: () => [
              { html: `The old coefficients need the old components: ξ = ${IP}η = ${vecH(xs)}.` },
              { html: `${LF}(${bv('x')}) = ${l.map((x, i) => `${par(x)}·${par(xs[i])}`).join(' + ')} = ${neg(v)}. With the new coefficients λ = ${vecH(mulMV(tr(P), l))} and η, the value is the same.` }
            ]
          });
        }
        // level 2: the k in f₂ that makes λ₂ = L(f₂) = 0
        const l = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)], m = t.int(0, 2);
        if (![1, -1, 2, -2].includes(l[m]) || l.filter(x => x).length < 2) continue;
        const f = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)], rest = l.reduce((s, x, i) => s + (i === m ? 0 : x * f[i]), 0);
        if (rest % l[m] || f.filter((x, i) => i !== m && x).length < 1) continue;
        const k = -rest / l[m] + 0;
        if (Math.abs(k) > 9) continue;
        const shown = f.map((x, i) => (i === m ? KK : neg(x)));
        return keypad({
          data: { l, m, f }, prompt: `${LF}(${bv('x')}) = ${lcH(l, [0, 1, 2].map(xi))}. A new basis has ${fv(1)} = (${shown.join(', ')}). For which ${KK} is the new coefficient ${lamN(1)} = 0?`,
          fields: ['k'], answer: [k],
          test: ans => (ans[0] === k ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, ${lamN(1)} = ${LF}(${fv(1)}) = ${neg(rest + l[m] * ans[0])}, not 0.` }),
          hint: `${lamN(1)} = ${LF}(${fv(1)}). Put the components of ${fv(1)} into ${LF}.`,
          walk: () => [
            { html: `${lamN(1)} = ${LF}(${fv(1)}) = ${l.map((x, i) => `${par(x)}·${i === m ? KK : par(f[i])}`).join(' + ')} = ${neg(rest)} + ${par(l[m])}${KK}.` },
            { html: `That is 0 when ${KK} = ${neg(k)}. Then ${fv(1)} lies in the plane where ${LF} is 0.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c54-with', sec: '5.4', name: 'With the basis',
    prompt: `${IP} takes the old basis to the new one. How do the coefficients of a linear form change?`,
    options: [`Like the basis vectors: λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>) uses column <i>j</i> of ${IP}`, `Like the components: by ${IPI}`, 'They stay the same', `By ${IPI}, row by row`],
    correct: 0, explain: `λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>), and ${bv('f')}<sub><i>j</i></sub> is column <i>j</i> of ${IP}. The book: coefficients change the same way as the basis vectors.`
  });
  concept({
    id: 'c54-value', sec: '5.4', name: 'One value',
    prompt: `In the old basis ${LF}(${bv('x')}) = 7. What is ${LF}(${bv('x')}) when worked out with the new coefficients and new components?`,
    options: ['7', `7 times det ${IP}`, 'It depends on the new basis', '0'],
    correct: 0, explain: `${LF}(${bv('x')}) is a number that belongs to the vector and the form, not to a basis. The coefficients change one way and the components the other, so their products add up to the same 7.`
  });
  concept({
    id: 'c54-column', sec: '5.4', name: 'Column, not row',
    prompt: `Why is λ<sub>2</sub> found from column 2 of ${IP}, not row 2?`,
    options: [`λ<sub>2</sub> = ${LF}(${fv(1)}), and ${fv(1)}’s components are column 2`, 'Rows and columns give the same number', `Row 2 belongs to ${IPI}`, 'It is found from row 2'],
    correct: 0, explain: `Each column of ${IP} holds one new basis vector. λ<sub>2</sub> is the form’s value on ${fv(1)}, so it uses ${fv(1)}’s column.`
  });
  proofNext({
    id: 'p54-coeffs', sec: '5.4', name: 'New coefficients',
    prompt: `Claim: λ<sub><i>j</i></sub> = <i>p</i><sub>1<i>j</i></sub>${lk(0)} + ⋯ + <i>p<sub>nj</sub>l<sub>n</sub></i>. So far:${sofar([
      [`λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>)`, 'the new coefficients are the values on the new basis'],
      [`= ${LF}(<i>p</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ + <i>p<sub>nj</sub></i>${bv('e')}<sub><i>n</i></sub>)`, `column <i>j</i> of ${IP}`]])}Which line comes next?`,
    options: [
      [`= <i>p</i><sub>1<i>j</i></sub>${LF}(${ev(0)}) + ⋯ + <i>p<sub>nj</sub></i>${LF}(${bv('e')}<sub><i>n</i></sub>)`, `${LF} keeps sums and multiples`],
      [`= <i>p</i><sub>1<i>j</i></sub> + ⋯ + <i>p<sub>nj</sub></i>`, `${LF}(${bv('e')}<sub><i>i</i></sub>) = 1`],
      [`= <i>p</i><sub><i>j</i>1</sub>${lk(0)} + ⋯ + <i>p<sub>jn</sub>l<sub>n</sub></i>`, `row <i>j</i> of ${IP}`]
    ], correct: 0, hint: `What does a linear form do to a combination of vectors?`,
    explain: `${LF} keeps sums and multiples, so it can be taken inside; then ${LF}(${bv('e')}<sub><i>i</i></sub>) = <i>l<sub>i</sub></i> finishes it.`
  });
  kind({
    id: 'b54-first', sec: '5.4', type: 'boss', name: 'A form that reads one component', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const l = [t.int(-3, 3), t.int(-3, 3), t.int(-3, 3)], i = l.findIndex(v => Math.abs(v) === 1);
        if (i < 0 || l.filter(v => v).length < 2) continue;
        const others = [0, 1, 2].filter(j => j !== i), ker = others.map(j => [0, 1, 2].map(c => (c === j ? 1 : c === i ? -l[j] * l[i] : 0)));
        const a = t.nz(-2, 2), f2 = ker[0], f3 = lcV([1, a], ker);
        if (S.rank([f2, f3]) < 2 || f3.some(v => Math.abs(v) > 9)) continue;
        const ex = [0, 1, 2].map(c => (c === i ? l[i] : 0));
        return keypad({
          data: { l, f2, f3 }, prompt: `${LF}(${bv('x')}) = ${lcH(l, [0, 1, 2].map(xi))} on <i>K</i><sub>3</sub>. Find a vector ${fv(0)} such that in the basis ${fv(0)}, ${fv(1)} = ${vecH(f2)}, ${fv(2)} = ${vecH(f3)} the form reads ${LF}(${bv('x')}) = ${eta(0)} for every ${bv('x')}. Give ${fv(0)} as column 1 of ${IP}.`,
          fields: ['p11', 'p21', 'p31'], answer: ex, answerHTML: `${fv(0)} = ${vecH(ex)}, or any vector with ${LF}(${fv(0)}) = 1`,
          test: ans => {
            const v = dot(l, ans);
            if (v === 1) return { ok: true, why: '' };
            return { ok: false, why: `${LF}(${fv(0)}) = ${l.map((x, c) => `${par(x)}·${par(ans[c])}`).join(' + ')} = ${neg(v)}. The new coefficient ${lamN(0)} = ${LF}(${fv(0)}) must be 1.` };
          },
          hint: `In the new basis ${LF}(${bv('x')}) = ${lamN(0)}${eta(0)} + ${lamN(1)}${eta(1)} + ${lamN(2)}${eta(2)}, with λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>). Check ${LF}(${fv(1)}) and ${LF}(${fv(2)}) first.`,
          walk: () => [
            { html: `${LF}(${bv('x')}) = ${eta(0)} needs λ = (1, 0, 0). Here ${lamN(1)} = ${LF}(${fv(1)}) = 0 and ${lamN(2)} = ${LF}(${fv(2)}) = 0 already.` },
            { html: `So ${fv(0)} needs ${lamN(0)} = ${LF}(${fv(0)}) = 1. ${fv(0)} = ${vecH(ex)} gives ${par(l[i])}·${par(l[i])} = 1. Any other vector with ${LF}(${fv(0)}) = 1 works too.` },
            { html: `It is a basis: ${fv(1)} and ${fv(2)} are independent and ${LF} is 0 on both, while ${LF}(${fv(0)}) = 1, so ${fv(0)} is no combination of them. This is the book’s Problem 5.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §5.5 Transformation of the matrix of a linear operator: A_f = P⁻¹A_eP. The kind basis-change and the Concept
  // c47-similar taught this in §4.7 until 2026-12-14; they keep their ids, so stars already earned stay.
  // =====================================================================
  const Ae = `${IA}<sub>${bv('e')}</sub>`, Af = `${IA}<sub>${bv('f')}</sub>`;
  const trace = M => M.reduce((s, r, i) => s + r[i], 0);
  const pmSum = M => [[0, 1], [0, 2], [1, 2]].reduce((s, [i, j]) => s + M[i][i] * M[j][j] - M[i][j] * M[j][i], 0);
  kind({
    id: 'basis-change', sec: '5.5', type: 'gen', name: 'The matrix in a new basis', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0 || level === 2) {
          const A = opPair(t), C = unimod(t, 2, 3), Ci = fixZ(invU(C)), B = fixZ(mulMM(mulMM(Ci, A), C));
          if (big(B, 20) || B.flat().filter(v => v).length < 3 || C.flat().filter(v => v).length < 3) continue;
          const F = columns(C).map((c, j) => `${fNames(2)[j]} = ${vecH(c)}`).join(' and ');
          if (level === 0) {
            return keypad({
              data: { A, C }, prompt: `${IA} has matrix ${matx(A)} in the standard basis. Find its matrix ‖<i>c<sub>ij</sub></i>‖ in the basis ${F}.`,
              fields: ['c11', 'c12', 'c21', 'c22'], answer: B.flat(), answerHTML: matx(B),
              hint: `Put ${fNames(2).join(' and ')} as the columns of ${IP}. The new matrix is ${IPI}${IA}${IP}.`,
              diagnose: ans => (ans.every((v, k) => v === fixZ(mulMM(mulMM(C, A), Ci)).flat()[k]) ? `That is ${IP}${IA}${IPI}. The new matrix is ${IPI}${IA}${IP}.` : `Column <i>j</i> holds the components of ${IA}${bv('f')}<sub><i>j</i></sub> in the new basis: ${columns(mulMM(A, C)).map((c, j) => `${IA}${fNames(2)[j]} = ${vecH(c)}`).join(', ')}.`),
              walk: () => [
                { html: `Column <i>j</i> of the new matrix holds the components of ${IA}${bv('f')}<sub><i>j</i></sub> in the basis ${fNames(2).join(', ')}. All at once: ${IPI}${IA}${IP}, with the ${bv('f')}<sub><i>j</i></sub> as the columns of ${IP}.${named([[IP, C], [IPI, Ci]])}` },
                { html: `${IA}${IP} holds ${IA}${fNames(2)[0]} and ${IA}${fNames(2)[1]}:${named([[`${IA}${IP}`, mulMM(A, C)]])}` },
                { html: `${IPI}${IA}${IP} = ${matx(B)}. Check column 1: ${comb2(B[0][0], B[1][0], fNames(2)[0], fNames(2)[1])} = ${vecH(columns(mulMM(A, C))[0])} = ${IA}${fNames(2)[0]}.` }
              ]
            });
          }
          return keypad({
            data: { A, C }, prompt: `In the basis ${F}, ${IA} has the matrix ${matx(B)}. Find its matrix ‖<i>c<sub>ij</sub></i>‖ in the standard basis.`,
            fields: ['c11', 'c12', 'c21', 'c22'], answer: A.flat(), answerHTML: matx(A),
            hint: `With the ${bv('f')}<sub><i>j</i></sub> as the columns of ${IP}, the matrix in the new basis is ${IPI}${IA}${IP}. Undo that: ${IA} = ${IP}(${IPI}${IA}${IP})${IPI}.`,
            diagnose: ans => (ans.every((v, k) => v === fixZ(mulMM(mulMM(Ci, B), C)).flat()[k]) ? `That is ${IPI}${IB}${IP}, a change the wrong way. Undo it: ${IP}${IB}${IPI}.` : `${IA} = ${IP}${IB}${IPI} with ${IP} = ${matx(C)} and ${IPI} = ${matx(Ci)}.`),
            walk: () => [
              { html: `Call the given matrix ${IB}. With the ${bv('f')}<sub><i>j</i></sub> as columns of ${IP}, ${IB} = ${IPI}${IA}${IP}, so ${IA} = ${IP}${IB}${IPI}.${named([[IP, C], [IPI, Ci]])}` },
              { html: `${IP}${IB} = ${matx(mulMM(C, B))}, and then (${IP}${IB})${IPI} = ${matx(A)}.` },
              { html: `Check: ${IA}${fNames(2)[0]} = ${vecH(mulMV(A, columns(C)[0]))} = ${comb2(B[0][0], B[1][0], fNames(2)[0], fNames(2)[1])}, as column 1 of ${IB} says.` }
            ]
          });
        }
        const A = randMat(t, 3, 3, -2, 2), C = unimod(t, 3, 3), Ci = fixZ(invU(C)), j = t.int(0, 2), f = columns(C)[j], Af = mulMV(A, f), col = mulMV(Ci, Af);
        if (big([col], 12) || col.filter(v => v).length < 2 || Af.filter(v => v).length < 2) continue;
        return keypad({
          data: { A, C, j }, prompt: `${IA} has the matrix below in the standard basis. In the basis ${fList(C)}, find column ${j + 1} of its matrix.${named([[IA, A]])}`,
          fields: [0, 1, 2].map(i => `c${i + 1}${j + 1}`), answer: col, answerHTML: `column ${j + 1} = ${vecH(col)}`,
          hint: `Column ${j + 1} holds the components of ${IA}${fNames(3)[j]} in the new basis. Find ${IA}${fNames(3)[j]}, then write it as a combination of ${fNames(3).join(', ')}.`,
          diagnose: ans => (ans.every((v, i) => v === Af[i]) ? `That is ${IA}${fNames(3)[j]} in the standard basis. Its components in the new basis are what the column holds.` : `${IA}${fNames(3)[j]} = ${vecH(Af)}. Write it as <i>c</i><sub>1</sub>${fNames(3)[0]} + <i>c</i><sub>2</sub>${fNames(3)[1]} + <i>c</i><sub>3</sub>${fNames(3)[2]}.`),
          walk: () => [
            { html: `Column ${j + 1} of the new matrix holds the components of ${IA}${fNames(3)[j]} in the basis ${fNames(3).join(', ')}. First, ${IA}${fNames(3)[j]} = ${vecH(Af)}.` },
            { html: `Solve <i>c</i><sub>1</sub>${fNames(3)[0]} + <i>c</i><sub>2</sub>${fNames(3)[1]} + <i>c</i><sub>3</sub>${fNames(3)[2]} = ${vecH(Af)}:${sysIn(C, Af, 'c')}` },
            { html: `So column ${j + 1} is ${vecH(col)}. Check: ${col.map((c, i) => `${par(c)}·${vecH(columns(C)[i])}`).join(' + ')} = ${vecH(Af)}.` }
          ]
        });
      }
    }
  });
  kind({
    id: 'invariants', sec: '5.5', type: 'gen', name: 'What every basis agrees on', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level < 2) {
          const n = level + 2, A = randMat(t, n, n, -3, 3), P = unimod(t, n, 2), B = fixZ(mulMM(mulMM(invU(P), A), P));
          if (big(B, 15) || A.flat().filter(v => v).length < n * n - 1) continue;
          if (level === 0) return keypad({
            data: { A, P }, prompt: `An operator has the matrix ${Ae} in the basis ${bv('e')}. Find the trace and the determinant of its matrix ${Af} in the new basis below.${named([[Ae, A]])}${fThrough(P)}`,
            fields: ['tr', 'det'], answer: [trace(A), det(A)], answerHTML: `trace ${neg(trace(A))}, det ${neg(det(A))}`,
            hint: `Both are coefficients of det(${IA} − λ${IE}), which is the same in every basis. No need to find ${Af}.`,
            diagnose: ans => `The trace and the determinant don’t depend on the basis: those of ${Ae} are ${neg(trace(A))} and ${neg(det(A))}.`,
            walk: () => [
              { html: `det(${IA} − λ${IE}) = λ² − (trace)λ + det is the same in every basis, so ${Af} has the trace and determinant of ${Ae}.` },
              { html: `trace = ${par(A[0][0])} + ${par(A[1][1])} = ${neg(trace(A))}, det = ${par(A[0][0])}·${par(A[1][1])} − ${par(A[0][1])}·${par(A[1][0])} = ${neg(det(A))}.` },
              { html: `Check: ${Af} = ${IPI}${Ae}${IP} = ${matx(B)}, with trace ${neg(trace(B))} and det ${neg(det(B))}.` }
            ]
          });
          const mins = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [`${par(A[i][i])}·${par(A[j][j])} − ${par(A[i][j])}·${par(A[j][i])}`, A[i][i] * A[j][j] - A[i][j] * A[j][i]]);
          return keypad({
            data: { A, P }, prompt: `An operator has the matrix ${Ae} in the basis ${bv('e')}. In the new basis below, find <i>S</i>, the sum of the principal 2 × 2 minors of its matrix ${Af}.${named([[Ae, A]])}${fThrough(P)}`,
            fields: ['S'], answer: [pmSum(A)],
            hint: `<i>S</i> is a coefficient of det(${IA} − λ${IE}), the same in every basis. Work it out from ${Ae}: rows and columns 1 2, 1 3 and 2 3.`,
            diagnose: () => `<i>S</i> doesn’t depend on the basis. From ${Ae}: (${mins[0][0]}) + (${mins[1][0]}) + (${mins[2][0]}) = ${neg(pmSum(A))}.`,
            walk: () => [
              { html: `<i>S</i> is the coefficient of λ in −det(${IA} − λ${IE}), so it is the same in every basis. Use ${Ae}.` },
              { html: `The principal minors keep rows and columns 1 2, 1 3, 2 3:${cases(mins.map(([m, v], k) => [['1 2', '1 3', '2 3'][k], `${m} = ${neg(v)}`]))}So <i>S</i> = ${neg(pmSum(A))}.` },
              { html: `Check: ${Af} = ${matx(B)}, and its principal minors add up to ${neg(pmSum(B))} too.` }
            ]
          });
        }
        // level 2: which matrices could be the same operator in another basis? Same characteristic polynomial,
        // and for a double root, the same answer to whether A − λE is 0: E is E in every basis.
        const trap = t.r() < 0.4;
        let A;
        if (trap) { const r = t.pick([1, -1, 2, -2, 3]); A = [[r, 1], [0, r]]; }
        else { A = randMat(t, 2, 2, -3, 3); const D = trace(A) ** 2 - 4 * det(A); if (D <= 0 || A.flat().filter(v => v).length < 3) continue; }
        const sims = [];
        for (let k = 0; k < 20 && sims.length < 2; k++) { const P = unimod(t, 2, 2), B = fixZ(mulMM(mulMM(invU(P), A), P)); if (!big(B, 9) && !sameM(B, A) && !sims.some(M => sameM(M, B))) sims.push(B); }
        if (sims.length < 2) continue;
        const others = [];
        if (trap) others.push([[A[0][0], 0], [0, A[0][0]]]);
        while (others.length < 2) { const M = randMat(t, 2, 2, -3, 3); if ((trace(M) !== trace(A) || det(M) !== det(A)) && !big(M, 9)) others.push(M); }
        const opts = sims.map(M => ({ M, ok: true })).concat(others.map(M => ({ M, ok: false })));
        const why = o => (o.ok ? `${matx(o.M)}: trace ${neg(trace(o.M))}, det ${neg(det(o.M))}, as ${IA}${trap ? ', and it isn’t a multiple of ' + IE : ''}.` : trace(o.M) === trace(A) && det(o.M) === det(A) ? `${matx(o.M)} has the same trace and det, but it is ${neg(A[0][0])}${IE}, and ${IPI}(${neg(A[0][0])}${IE})${IP} = ${neg(A[0][0])}${IE} in every basis.` : `${matx(o.M)}: trace ${neg(trace(o.M))}, det ${neg(det(o.M))}, not ${neg(trace(A))} and ${neg(det(A))}.`);
        return choice({
          data: { A, opts }, prompt: `An operator has the matrix ${IA} below in one basis. Which of these could be its matrix in another basis? Pick every one.${named([[IA, A]])}`,
          multi: true, options: opts.map(o => matx(o.M)), correct: opts.map((o, i) => (o.ok ? i : -1)).filter(i => i >= 0),
          hint: `A change of basis keeps the trace and the determinant. And ${IPI}(λ${IE})${IP} = λ${IE}: a multiple of ${IE} never changes.`,
          diagnose: picks => { const bad = opts.find((o, i) => o.ok !== picks.includes(i)); return bad ? why(bad) : ''; },
          walk: () => opts.map(o => ({ html: why(o) }))
        }, seed);
      }
    }
  });

  concept({
    id: 'c47-similar', sec: '5.5', name: 'The same operator, a new basis',
    prompt: `The columns of ${IP} are a new basis. In it, what is the matrix of the operator whose old matrix is ${IA}?`,
    options: [`${IPI}${IA}${IP}`, `${IP}${IA}${IPI}`, `${IA}${IP}`, `${IA}, unchanged`],
    correct: 0, explain: `${IA}${IP} holds ${IA}${bv('f')}<sub><i>j</i></sub> in old components, and ${IPI} turns old components into new ones: ${IPI}${IA}${IP}.`
  });
  concept({
    id: 'c55-kept', sec: '5.5', name: 'What a new basis keeps',
    prompt: `A change of basis takes ${Ae} to ${Af}. Which must stay the same?`,
    options: ['The trace and the determinant', 'Every entry', 'The first column', 'Nothing'],
    correct: 0, explain: `det(${Af} − λ${IE}) = det(${Ae} − λ${IE}), and the trace and the determinant are two of its coefficients. The entries themselves change.`
  });
  concept({
    id: 'c55-scalar', sec: '5.5', name: 'The same in every basis',
    prompt: `An operator has the matrix 3${IE} in one basis. What is its matrix in another?`,
    options: [`3${IE} again`, `3${IP}`, `3${IPI}`, `It depends on ${IP}`],
    correct: 0, explain: `${IPI}(3${IE})${IP} = 3${IPI}${IP} = 3${IE}. The operator multiplies every vector by 3, whatever the basis.`
  });
  proofOrder({
    id: 'p55-det', sec: '5.5', name: 'The determinant of an operator',
    prompt: `Put the lines in order to prove that an operator’s matrix has the same determinant in every basis.`,
    steps: [
      [`${IP}${Af} = ${Ae}${IP}`, `${IA}${bv('f')}<sub><i>m</i></sub>, worked out two ways`],
      [`det(${IP}${Af}) = det(${Ae}${IP})`, 'take determinants of line 1'],
      [`det ${IP} · det ${Af} = det ${Ae} · det ${IP}`, 'the determinant of a product is the product of the determinants'],
      [`det ${IP} ≠ 0`, `${IP} is nonsingular`],
      [`det ${Af} = det ${Ae}`, `divide line 3 by det ${IP}`]
    ],
    alts: [[0, 1, 2, 3, 4], [3, 0, 1, 2, 4], [0, 3, 1, 2, 4], [0, 1, 3, 2, 4]],
    hint: 'Start from the rule that links the two matrices, then take determinants.',
    explain: `det ${IP} appears on both sides and isn’t 0, so it cancels. An operator has one determinant, whatever the basis.`
  });
  kind({
    id: 'b55-invariant', sec: '5.5', type: 'boss', name: 'An invariant plane', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const B = randMat(t, 2, 2, -3, 3), d = t.nz(-4, 4), c = [t.int(-3, 3), t.int(-3, 3)], A = [[B[0][0], B[0][1], c[0]], [B[1][0], B[1][1], c[1]], [0, 0, d]];
        if (B.flat().filter(v => v).length < 3 || c.every(v => !v)) continue;
        const b = -trace(B), cc = det(B);
        return keypad({
          data: { A }, prompt: `${IA} on <i>K</i><sub>3</sub> keeps the plane of ${ev(0)}, ${ev(1)}, so its matrix has zeros below the top-left 2 × 2 corner. On that plane, ${IA}’s characteristic polynomial is λ² + <i>b</i>λ + <i>c</i>. Find <i>b</i>, <i>c</i>, and the third root λ<sub>3</sub> of det(${IA} − λ${IE}) = 0.${named([[IA, A]])}`,
          fields: ['b', 'c', 'l3'], answer: [b, cc, d], answerHTML: `λ² ${b < 0 ? '−' : '+'} ${Math.abs(b)}λ ${cc < 0 ? '−' : '+'} ${Math.abs(cc)}, and λ<sub>3</sub> = ${neg(d)}`,
          hint: `On the plane, ${IA} acts by the corner ${matx(B)}: its polynomial is λ² − (trace)λ + det. Expand det(${IA} − λ${IE}) along row 3.`,
          diagnose: ans => (ans[0] === trace(B) ? `λ² − (trace)λ + det: <i>b</i> is minus the trace, ${neg(b)}.` : `The corner ${matx(B)} has trace ${neg(trace(B))} and det ${neg(cc)}, so <i>b</i> = ${neg(b)} and <i>c</i> = ${neg(cc)}. Row 3 of ${IA} − λ${IE} is (0, 0, ${neg(d)} − λ).`),
          walk: () => [
            { html: `${IA}${ev(0)} and ${IA}${ev(1)} stay in the plane, and the corner ${matx(B)} is ${IA}’s matrix there. Its polynomial: λ² − ${par(trace(B))}λ + ${par(cc)}, so <i>b</i> = ${neg(b)}, <i>c</i> = ${neg(cc)}.` },
            { html: `Row 3 of ${IA} − λ${IE} is (0, 0, ${neg(d)} − λ). Expanding along it: det(${IA} − λ${IE}) = (${neg(d)} − λ)(λ² ${b < 0 ? '−' : '+'} ${Math.abs(b)}λ ${cc < 0 ? '−' : '+'} ${Math.abs(cc)}).` },
            { html: `The plane’s polynomial divides the whole one, and the third root is λ<sub>3</sub> = ${neg(d)}. This is the book’s Problem 6.` }
          ]
        });
      }
    }
  });

  // =====================================================================
  // §5.6 Tensors. The book's notation: components with upper indices ξⁱ, coefficients and basis vectors with lower ones,
  // a repeated index (once up, once down) summed, primed indices for the new basis: e_i′ = p_i′ⁱ e_i, e_i = q_iⁱ′ e_i′.
  // In the game's P, p_i′ⁱ is row i, column i′: column i′ holds e_i′, as in §5.1.
  // =====================================================================
  const tz = (b, lo, up) => `<i>${b}</i>${lo ? `<sub>${lo}</sub>` : ''}${up ? `<sup>${up}</sup>` : ''}`;
  const pr = k => `${k}′`, ePr = j => `${bv('e')}<sub>${j + 1}′</sub>`;
  const ePrimes = P => `<div class="sys">${columns(P).map((c, j) => `<div>${ePr(j)} = ${lcH(c, eNames(c.length))}</div>`).join('')}</div>`;
  const TKINDS = [
    { s: `ξ<sup><i>i</i></sup>, the components of a vector`, k: 'Contravariant, order 1' },
    { s: `<i>l<sub>i</sub></i>, the coefficients of a linear form`, k: 'Covariant, order 1' },
    { s: `${tz('a', '<i>i</i>', '<i>j</i>')}, the matrix of an operator`, k: 'Mixed, order 2' },
    { s: `${tz('T', '<i>ij</i>')}, which changes by one <i>p</i> for each index`, k: 'Covariant, order 2' },
    { s: `${tz('T', '', '<i>ij</i>')}, which changes by one <i>q</i> for each index`, k: 'Contravariant, order 2' },
    { s: `${tz('T', '<i>i</i>', '<i>jk</i>')}, which changes by one <i>p</i> and two <i>q</i>’s`, k: 'Mixed, order 3' }
  ];
  const KNAMES = ['Contravariant, order 1', 'Covariant, order 1', 'Mixed, order 2', 'Covariant, order 2', 'Contravariant, order 2', 'Mixed, order 3'];
  // A tensor's symbol from its lower and upper index letters.
  const tSym = (b, lo, up) => tz(b, lo.length ? `<i>${lo.join('')}</i>` : '', up.length ? `<i>${up.join('')}</i>` : '');
  kind({
    id: 'tensor-kind', sec: '5.6', type: 'gen', name: 'What kind of tensor?', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      if (level === 0) {
        const pick = t.pick(TKINDS), wrong = t.shuffle(KNAMES.filter(k => k !== pick.k)).slice(0, 3);
        return choice({
          data: { pick }, prompt: `What kind of tensor is ${pick.s}?`, options: [pick.k, ...wrong], correct: 0,
          hint: 'Lower indices change like the basis (by <i>p</i>): covariant. Upper ones change the other way (by <i>q</i>): contravariant. Both: mixed. The order counts the indices.',
          walk: () => [{ html: `${pick.s}: ${pick.k.toLowerCase()}. ${pick.k.startsWith('Mixed') ? 'It has indices both up and down.' : pick.k.startsWith('Co') ? 'Its indices are all lower.' : 'Its indices are all upper.'}` }]
        }, seed);
      }
      for (;;) {
        const n = t.pick([2, 3]), letters = t.shuffle(['i', 'j', 'k', 'l', 'm', 's']);
        const a = [t.int(0, 2), t.int(0, 2)], b = [t.int(0, 2), t.int(0, 2)]; // lower and upper counts of T and S
        const r0 = a[0] + a[1] + b[0] + b[1];
        if (r0 < 2 || r0 > 4 || a[0] + a[1] === 0 || b[0] + b[1] === 0 || a[0] + b[0] === 0 || a[1] + b[1] === 0) continue;
        let used = 0; const take = c => letters.slice(used, (used += c));
        const T = { lo: take(a[0]), up: take(a[1]) }, Sx = { lo: take(b[0]), up: take(b[1]) };
        let r = r0, note = '';
        if (level === 2) { // one index of T appears again in S, once up and once down: summed
          if (T.lo.length && Sx.up.length) { Sx.up[0] = T.lo[0]; note = T.lo[0]; }
          else if (T.up.length && Sx.lo.length) { Sx.lo[0] = T.up[0]; note = T.up[0]; }
          else continue;
          r = r0 - 2;
          if (r < 1) continue;
        }
        const sym = `${tSym('T', T.lo, T.up)}${tSym('S', Sx.lo, Sx.up)}`, N = n ** r;
        return keypad({
          data: { n, r }, prompt: `On <i>K</i><sub>${n}</sub>, find the order <i>r</i> of ${sym}${level === 2 ? `, summed over <i>${note}</i>,` : ''} and its number <i>N</i> of components.`,
          fields: ['r', 'N'], answer: [r, N],
          hint: level === 2 ? `The index <i>${note}</i> is summed, so it is gone: count the other indices. Each one runs over ${n} values.` : `A product’s order is the sum of the orders. Each index runs over ${n} values on its own.`,
          diagnose: ans => (level === 2 && ans[0] === r0 ? `<i>${note}</i> appears twice, up and down, so it is summed and leaves: the order drops by two, to ${r}.` : ans[1] === n * r ? `The indices vary independently: ${n} values each, so ${n}<sup>${r}</sup> = ${N} components.` : `Order ${r}: ${N} = ${n}<sup>${r}</sup> components.`),
          walk: () => [
            { html: level === 2 ? `${sym} has ${r0} indices, and <i>${note}</i> appears once up and once down: a contraction. It is summed, so ${r0} − 2 = ${r} indices are left.` : `${tSym('T', T.lo, T.up)} has order ${a[0] + a[1]} and ${tSym('S', Sx.lo, Sx.up)} order ${b[0] + b[1]}: the product has order ${r}.` },
            { html: `Each of the ${r} indices runs over ${n} values: ${n}<sup>${r}</sup> = ${N} components.` }
          ]
        });
      }
    }
  });

  kind({
    id: 'tensor-change', sec: '5.6', type: 'gen', name: 'A tensor in a new basis', levels: 3,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        if (level === 0) { // T_a′b′ = p_a′ⁱ p_b′ʲ T_ij: column a of P, then T, then column b
          const T = randMat(t, 2, 2, -3, 3), P = nonsing(t, 2, -2, 2), N = mulMM(mulMM(tr(P), T), P), a = t.int(0, 1), b = t.int(0, 1), v = N[a][b];
          if (T.flat().filter(x => x).length < 3 || Math.abs(v) > 30 || v === mulMM(mulMM(P, T), tr(P))[a][b]) continue;
          const u = columns(P)[a], w = columns(P)[b], Tw = mulMV(T, w);
          return keypad({
            data: { T, P, a, b }, prompt: `${tz('T', '<i>ij</i>')} is a covariant tensor of order 2 on <i>K</i><sub>2</sub>, with ${tz('T', '<i>ij</i>')} in row <i>i</i>, column <i>j</i>. Find ${tz('T', `${a + 1}′${b + 1}′`)} in the new basis:${named([['‖' + tz('T', '<i>ij</i>') + '‖', T]])}${ePrimes(P)}`,
            fields: [`T${a + 1}${b + 1}`], answer: [v],
            hint: `${tz('T', `${a + 1}′${b + 1}′`)} = ${tz('p', `${a + 1}′`, '<i>i</i>')}${tz('p', `${b + 1}′`, '<i>j</i>')}${tz('T', '<i>ij</i>')}: the components of ${ePr(a)}, then ${tz('T', '<i>ij</i>')}, then the components of ${ePr(b)}, summed over <i>i</i> and <i>j</i>.`,
            diagnose: () => `Multiply ${tz('T', '<i>ij</i>')} by the components of ${ePr(b)}: ${vecH(Tw)}. Then take the components of ${ePr(a)} times that.`,
            walk: () => [
              { html: `A covariant index changes by <i>p</i>, like the basis: ${tz('T', `${a + 1}′${b + 1}′`)} = ${tz('p', `${a + 1}′`, '<i>i</i>')}${tz('p', `${b + 1}′`, '<i>j</i>')}${tz('T', '<i>ij</i>')}, with ${ePr(a)} = ${vecH(u)} and ${ePr(b)} = ${vecH(w)}.` },
              { html: `Sum over <i>j</i> first: ${tz('T', '<i>ij</i>')}${tz('p', `${b + 1}′`, '<i>j</i>')} = ${vecH(Tw)}.` },
              { html: `Then over <i>i</i>: ${u.map((x, i) => `${par(x)}·${par(Tw[i])}`).join(' + ')} = ${neg(v)}.` }
            ]
          });
        }
        if (level === 1) { // a contraction is the same in every basis
          const A = randMat(t, 3, 3, -3, 3), P = unimod(t, 3, 2), B = fixZ(mulMM(mulMM(invU(P), A), P));
          if (big(B, 15) || A.flat().filter(x => x).length < 7) continue;
          return keypad({
            data: { A, P }, prompt: `${tz('a', '<i>i</i>', '<i>j</i>')} is the matrix of an operator on <i>K</i><sub>3</sub>, upper index the row. Find the contraction ${tz('a', '<i>i</i>′', '<i>i</i>′')} in the new basis below.${named([['‖' + tz('a', '<i>i</i>', '<i>j</i>') + '‖', A]])}${ePrimes(P)}`,
            fields: ['tr'], answer: [trace(A)],
            hint: 'A contraction leaves no index: it is an invariant, the same number in every basis.',
            diagnose: () => `${tz('a', '<i>i</i>′', '<i>i</i>′')} = ${tz('a', '<i>i</i>', '<i>i</i>')}, the trace: ${A.map((r, i) => par(r[i])).join(' + ')} = ${neg(trace(A))}.`,
            walk: () => [
              { html: `${tz('a', '<i>i</i>′', '<i>i</i>′')} is a contraction, with no index left: an invariant. It equals ${tz('a', '<i>i</i>', '<i>i</i>')}, the trace of the old matrix.` },
              { html: `${A.map((r, i) => par(r[i])).join(' + ')} = ${neg(trace(A))}. Check: the new matrix ${matx(B)} has trace ${neg(trace(B))} too.` }
            ]
          });
        }
        // level 2: the k in e₂′ that makes T₁′₂′ = 0
        const T = randMat(t, 2, 2, -3, 3), u = [t.int(-2, 2), t.int(-2, 2)], wv = mulMV(tr(T), u), m = t.int(0, 1), o = 1 - m, y = t.nz(-3, 3);
        if (u.every(x => !x) || ![1, -1, 2, -2].includes(wv[m]) || (wv[o] * y) % wv[m] || T.flat().filter(x => x).length < 3) continue;
        const k = -(wv[o] * y) / wv[m] + 0, w = [0, 0]; w[m] = k; w[o] = y;
        if (Math.abs(k) > 9 || det(tr([u, w])) === 0) continue;
        const shown = w.map((x, i) => (i === m ? KK : neg(x)));
        return keypad({
          data: { T, u, m, y }, prompt: `${tz('T', '<i>ij</i>')} is a covariant tensor of order 2 on <i>K</i><sub>2</sub>. The new basis has ${ePr(0)} = ${vecH(u)} and ${ePr(1)} = (${shown.join(', ')}). For which ${KK} is ${tz('T', '1′2′')} = 0?${named([['‖' + tz('T', '<i>ij</i>') + '‖', T]])}`,
          fields: ['k'], answer: [k],
          test: ans => { const ww = [0, 0]; ww[m] = ans[0]; ww[o] = y; const v = dot(wv, ww); return v === 0 ? { ok: true, why: '' } : { ok: false, why: `With ${KK} = ${neg(ans[0])}, ${tz('T', '1′2′')} = ${neg(v)}, not 0.` }; },
          hint: `${tz('T', '1′2′')} = ${tz('p', '1′', '<i>i</i>')}${tz('p', '2′', '<i>j</i>')}${tz('T', '<i>ij</i>')}. Sum over <i>i</i> first, with ${ePr(0)}’s components.`,
          walk: () => [
            { html: `Sum over <i>i</i> with ${ePr(0)} = ${vecH(u)}: ${tz('p', '1′', '<i>i</i>')}${tz('T', '<i>ij</i>')} = ${vecH(wv)}.` },
            { html: `Then over <i>j</i> with ${ePr(1)}: ${tz('T', '1′2′')} = ${[0, 1].map(j => `${par(wv[j])}·${j === m ? KK : par(y)}`).join(' + ')} = 0 when ${KK} = ${neg(k)}.` }
          ]
        });
      }
    }
  });

  concept({
    id: 'c56-delta', sec: '5.6', name: 'The Kronecker symbol',
    prompt: `δ<sub><i>j</i></sub><sup><i>i</i></sup> is 1 when <i>i</i> = <i>j</i> and 0 otherwise. What are its components in a new basis?`,
    options: ['The same: 1 when the indices agree, else 0', `Multiplied by det ${IP}`, `The entries of ${IP}`, 'They depend on the basis'],
    correct: 0, explain: `As a mixed tensor it changes to ${tz('p', '<i>j</i>′', '<i>j</i>')}${tz('q', '<i>i</i>', '<i>i</i>′')}δ<sub><i>j</i></sub><sup><i>i</i></sup> = ${tz('p', '<i>j</i>′', '<i>i</i>')}${tz('q', '<i>i</i>', '<i>i</i>′')} = δ<sub><i>j</i>′</sub><sup><i>i</i>′</sup>, since <i>q</i> is the inverse of <i>p</i>. This is the book’s Problem 8.`
  });
  concept({
    id: 'c56-contract', sec: '5.6', name: 'Why a contraction stays',
    prompt: `Why is ${tz('a', '<i>i</i>', '<i>i</i>')}, summed over <i>i</i>, the same in every basis?`,
    options: [`Its <i>p</i> and <i>q</i> meet as ${tz('p', '<i>i</i>′', '<i>i</i>')}${tz('q', '<i>j</i>', '<i>i</i>′')} = δ<sub><i>j</i></sub><sup><i>i</i></sup>, which leaves no index`, 'Because the matrix doesn’t change', '<i>p</i> and <i>q</i> are equal', `It isn’t: it changes by det ${IP}`],
    correct: 0, explain: 'One upper index changes by <i>q</i> and one lower by <i>p</i>. Summed against each other they give δ, and δ just renames the index: the old sum comes back.'
  });
  concept({
    id: 'c56-count', sec: '5.6', name: 'How many components',
    prompt: 'How many components does a mixed tensor of order 3 on <i>K</i><sub>3</sub> have?',
    options: ['27', '9', '6', '3'],
    correct: 0, explain: 'Each of the 3 indices runs over 3 values, whether it is up or down: 3<sup>3</sup> = 27.'
  });
  const P56 = [
    [`<i>T</i>′ = ${tz('T', '<i>i</i>′', '<i>i</i>′')}`, 'the contraction in the new basis'],
    [`= ${tz('p', '<i>i</i>′', '<i>i</i>')}${tz('q', '<i>j</i>', '<i>i</i>′')}${tz('T', '<i>i</i>', '<i>j</i>')}`, 'a lower index changes by <i>p</i>, an upper one by <i>q</i>'],
    [`= δ<sub><i>j</i></sub><sup><i>i</i></sup>${tz('T', '<i>i</i>', '<i>j</i>')}`, `${tz('p', '<i>i</i>′', '<i>i</i>')}${tz('q', '<i>j</i>', '<i>i</i>′')} = δ<sub><i>j</i></sub><sup><i>i</i></sup>, since <i>q</i> is the inverse of <i>p</i>`],
    [`= ${tz('T', '<i>i</i>', '<i>i</i>')}`, 'δ is 0 unless <i>j</i> = <i>i</i>'],
    ['= <i>T</i>', 'the contraction in the old basis']
  ];
  proofLine({
    id: 'p56-trace', sec: '5.6', name: 'A contraction is an invariant',
    prompt: `This proof that contracting a mixed tensor ${tz('T', '<i>i</i>', '<i>j</i>')} gives the same number in every basis has one wrong line. Tap it.`,
    lines: P56.map((s, i) => (i === 1 ? [`= ${tz('p', '<i>i</i>′', '<i>i</i>')}${tz('p', '<i>i</i>′', '<i>j</i>')}${tz('T', '<i>i</i>', '<i>j</i>')}`, 'a lower index changes by <i>p</i>, an upper one by <i>q</i>'] : s)),
    wrong: 1, hint: 'Check each index: does it change by the matrix its height calls for?',
    explain: `The upper index changes by <i>q</i>, not <i>p</i>: ${tz('q', '<i>j</i>', '<i>i</i>′')}. Only <i>p</i> and <i>q</i> together make δ.`
  });
  kind({
    id: 'b56-covariant', sec: '5.6', type: 'boss', name: 'A symmetric tensor in a new basis', levels: 1,
    make(level, seed) {
      const t = tools(seed);
      for (;;) {
        const T = [[t.int(-2, 2), 0, 0], [0, t.int(-2, 2), 0], [0, 0, t.int(-2, 2)]];
        T[0][1] = T[1][0] = t.int(-2, 2); T[0][2] = T[2][0] = t.int(-2, 2); T[1][2] = T[2][1] = t.int(-2, 2);
        const P = unimod(t, 3, 2), N = mulMM(mulMM(tr(P), T), P);
        if (T.flat().filter(x => x).length < 6 || big(N, 20)) continue;
        const keys = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
        const cell = (i, j) => tz('T', `${i + 1}′${j + 1}′`);
        return keypad({
          data: { T, P }, prompt: `${tz('T', '<i>ij</i>')} is a symmetric covariant tensor of order 2 on <i>K</i><sub>3</sub>: ${tz('T', '<i>ij</i>')} = ${tz('T', '<i>ji</i>')}. Find its components in the new basis below. They are symmetric too, so six are enough.${named([['‖' + tz('T', '<i>ij</i>') + '‖', T]])}${ePrimes(P)}`,
          fields: keys.map(([i, j]) => `T${i + 1}${j + 1}`), answer: keys.map(([i, j]) => N[i][j]), answerHTML: named([['‖' + tz('T', '<i>i</i>′<i>j</i>′') + '‖', N]]),
          hint: `${cell(0, 1).replace('1′2′', '<i>a</i>′<i>b</i>′')} = ${tz('p', '<i>a</i>′', '<i>i</i>')}${tz('p', '<i>b</i>′', '<i>j</i>')}${tz('T', '<i>ij</i>')}: the components of the <i>a</i>th new vector, times ‖${tz('T', '<i>ij</i>')}‖, times those of the <i>b</i>th.`,
          diagnose: ans => { const k = keys.findIndex(([i, j], q) => ans[q] !== N[i][j]); if (k < 0) return ''; const [i, j] = keys[k], Tw = mulMV(T, columns(P)[j]); return `${cell(i, j)}: ‖${tz('T', '<i>ij</i>')}‖ times ${ePr(j)} is ${vecH(Tw)}, and ${ePr(i)} = ${vecH(columns(P)[i])} times that is ${neg(N[i][j])}.`; },
          walk: () => [
            { html: `Each lower index changes by <i>p</i>: ${tz('T', '<i>a</i>′<i>b</i>′')} = ${tz('p', '<i>a</i>′', '<i>i</i>')}${tz('p', '<i>b</i>′', '<i>j</i>')}${tz('T', '<i>ij</i>')}. With the new vectors as the columns of ${IP}, all of them at once are ${IP}ᵀ‖${tz('T', '<i>ij</i>')}‖${IP}.${named([[IP, P]])}` },
            { html: `‖${tz('T', '<i>ij</i>')}‖${IP} = ${matx(mulMM(T, P))}.` },
            { html: `${IP}ᵀ times that = ${matx(N)}: symmetric, as it should be. Chapter 7 calls such a tensor a bilinear form.` }
          ]
        });
      }
    }
  });

  const LESSONS = [
    { sec: '1.1', title: 'Number fields', pages: '1–3', cards: [
      { title: 'What a field is', html: `A <b>number field</b> is a set <i>K</i> where +, −, × and ÷ always give an answer back in <i>K</i>. You never divide by 0.${rule('Nine rules, the <b>axioms</b>, make this exact. The next card lists them.')}` },
      // The axioms as twins: each rule for + sits beside the matching rule for ×, under what it says in words.
      { title: 'The nine axioms', html: `For any numbers α, β, γ in <i>K</i>. Each rule for + has a twin for ×.${axioms([
        ['Commutativity: order doesn’t matter', 'α + β = β + α', 'αβ = βα'],
        ['Associativity: grouping doesn’t matter', '(α + β) + γ = α + (β + γ)', '(αβ)γ = α(βγ)'],
        ['Identity: a number that changes nothing', 'α + 0 = α', 'α · 1 = α'],
        ['Inverse: a way back (for ×, when α ≠ 0)', 'α + (−α) = 0', 'α · α<sup>−1</sup> = 1'],
        ['Distributivity: joining + and ×', 'α(β + γ) = αβ + αγ']
      ])}${rule('<b>One more rule:</b> 1, 1 + 1, 1 + 1 + 1, … are never 0. Without it, the computer bits 0 and 1, where 1 + 1 = 0, would count as a field.')}` },
      { title: 'Testing a set', html: `To test a set, look for an axiom it breaks.${cases([
        ['Rationals ✓', '1/2 + 1/3 = 5/6, and 2/3 has the reciprocal 3/2'],
        ['Integers ✗', '2 has no reciprocal: no integer γ has 2γ = 1 (multiplicative inverse)']])}` },
      { title: 'Complex numbers', html: `Multiply out the brackets, then use the one new rule, ${II}² = −1:${show(`(2 + 3${II})(1 − ${II}) = 2 − 2${II} + 3${II} − 3${II}²`)}${show(`= 5 + ${II}`)}` },
      { title: 'Why it matters', html: `From now on, <i>K</i> stands for any number field.${rule('Whatever is proved for <i>K</i> holds for the real numbers R and the complex numbers C at once.')}` }
    ] },
    { sec: '1.2', title: 'Systems of linear equations', pages: '3–5', cards: [
      { title: 'A system', html: `A system of linear equations:${sys([[1, 2], [3, -1]], [5, 1])}In ${a('<i>i</i>', '<i>j</i>')}, <i>i</i> is the equation and <i>j</i> the unknown. Read ${a(3, 4)} as “a three four”.` },
      { title: 'Three outcomes', html: `A system has no solution, exactly one, or infinitely many.${cases([
        ['<b>Incompatible</b>', `${sys([[2, 3], [2, 3]], [5, 6])}no solution: same left sides, different right sides`],
        ['<b>Compatible</b>', 'at least one solution, in one of two kinds:'],
        ['<b>Determinate</b>', `${sys([[1, 1], [1, -1]], [5, 1])}exactly one: (3, 2)`, 'sub'],
        ['<b>Indeterminate</b>', `${sys([[2, 3], [4, 6]], [0, 0])}many: (0, 0), (3, −2), …`, 'sub']])}` },
      { title: 'Solving one', html: `${sys([[1, 1], [1, -1]], [5, 1])}Add the equations and ${X(1)} drops out:${show(`2${X(0)} = 6, so ${X(0)} = 3 and ${X(1)} = 2`)}${rule('Put the answer back into every equation to check it.')}` }
    ] },
    { sec: '1.3', title: 'Determinants of order n', pages: '5–8', cards: [
      { title: 'Order', html: `A square <b>matrix</b> has as many rows as columns. That number is its <b>order</b>: this one has order 3, with 3 · 3 = 9 elements.${rule('A determinant of order <i>n</i> belongs to a matrix of order <i>n</i>.')}`, board: symBoard(3) },
      { title: 'A term', html: `Pick one element from each row and each column, like rooks that can’t attack each other. Their product is a <b>term</b>.${rule('A matrix of order <i>n</i> has <i>n</i>! terms.')}`, board: symBoard(3, { circles: [[1, 0], [0, 1], [2, 2]] }) },
      { title: 'Inversions', html: `An <b>inversion</b> is a larger number before a smaller one.${cases([
        ['2, 1, 4, 3', '2 inversions: 2 before 1, and 4 before 3'],
        ['4, 3, 1, 2', '5 inversions']])}<i>N</i> counts them: <i>N</i>(2, 1, 4, 3) = 2.` },
      { title: 'The sign', html: `To find a term’s sign, put its columns in order and read off the rows.${show(`${a(2, 1)}${a(1, 2)}${a(3, 3)} → rows 2, 1, 3 → 1 inversion → −`)}${rule('Even number of inversions: +. Odd: −.')}` },
      { title: 'The determinant', html: `The <b>determinant</b> is the sum of all <i>n</i>! terms, each with its sign.${show(`Order 2: ${a(1, 1)}${a(2, 2)} − ${a(2, 1)}${a(1, 2)}`)}Order 3 has six terms: three +, three −.` },
      { title: 'Counting with lines', html: `Another way to count inversions: join every two circled elements.${rule('Count the lines whose right end is higher. That count is <i>N</i>.')}Here there are four, so the sign is +.`, board: symBoard(4, { circles: cellsOf([2, 1, 3, 0]), segs: negSegs([2, 1, 3, 0]) }) }
    ] },
    { sec: '1.4', title: 'Properties of determinants', pages: '8–11', cards: [
      { title: 'Transpose', html: `Swap rows with columns: the determinant stays the same.<div class="pair">${mini([[1, 2], [3, 4]])}<span>=</span>${mini([[1, 3], [2, 4]])}<span>= −2</span></div>${rule('So every rule for columns works for rows too.')}` },
      { title: 'A swap flips the sign', html: `Swap two rows and the sign flips.<div class="pair">${mini([[1, 2], [3, 4]])}<span>= −2</span><span>→</span>${mini([[3, 4], [1, 2]])}<span>= 2</span></div>${rule('Two equal rows give 0: swapping them changes nothing, yet flips the sign.')}` },
      { title: 'Factors and zeros', html: `A factor shared by a whole row comes out in front.<div class="pair">${mini([[2, 4], [1, 3]])}<span>= 2 ·</span>${mini([[1, 2], [1, 3]])}<span>= 2</span></div>${rule('A row of zeros makes the determinant 0.')}` },
      { title: 'Splitting a column', html: `If every entry of one column is a sum, split the determinant in two.<div class="pair">${mini([[1, '2 + 5'], [3, '4 + 6']], true)}<span>= ${mini([[1, 2], [3, 4]])}</span><span>+ ${mini([[1, 5], [3, 6]])}</span></div>${show('−11 = −2 + (−9)')}${rule('Split one column at a time. The other columns stay as they are.')}` },
      { title: 'Adding a multiple', html: `Add a multiple of one row to another: the determinant doesn’t change. Here R2 − 3·R1:<div class="pair">${mini([[1, 2], [3, 4]])}<span>→</span>${mini([[1, 2], [0, -2]])}<span style="margin:0 .8em">(both determinants are −2)</span></div>${rule('This is how you make zeros.')}` }
    ] },
    { sec: '1.5', title: 'Cofactors and minors', pages: '12–15', cards: [
      { title: 'A minor', html: `Cross out a row and a column. The determinant of what’s left is a <b>minor</b>. Crossing out row 1 and column 2:<div class="pair">${mini([[0, 1], [5, 6]])}<span>= −5 &nbsp;⇒&nbsp; ${Mij(1, 2)} = −5</span></div>`, board: numBoard([[2, 1, 3], [0, 4, 1], [5, 2, 6]], { bars: 'det', circles: [[0, 1]], dim: { r: 0, c: 1 } }) },
      { title: 'A cofactor', html: `A <b>cofactor</b> is a minor with the sign from this checkerboard:${show(`${Aij('<i>i</i>', '<i>j</i>')} = (−1)<sup><i>i</i>+<i>j</i></sup>${Mij('<i>i</i>', '<i>j</i>')}`)}Place (1, 2) has −, so ${Aij(1, 2)} = −${Mij(1, 2)} = −(−5) = 5.`, board: checker(4, []) },
      { title: 'Expanding', html: `Along any row or column, multiply each element by its cofactor and add. Down column <i>j</i>:${show(`<i>D</i> = ${a(1, '<i>j</i>')}${Aij(1, '<i>j</i>')} + ⋯ + ${a('<i>n</i>', '<i>j</i>')}${Aij('<i>n</i>', '<i>j</i>')}`)}${rule('Choose the line with the most zeros.')}Column 2 here holds only the 5, on a − place:<div class="pair"><span><i>D</i> = 5 · <span class="tall">(</span> − ${mini([[3, 1], [2, 4]])} <span class="tall">)</span> = −50</span></div>`, board: numBoard([[3, 0, 1], [2, 0, 4], [1, 5, 2]], { bars: 'det', circles: [[2, 1]] }) },
      { title: 'Mismatched', html: `Pair column <i>k</i> with the cofactors of column <i>j</i>:${show(`${a(1, '<i>k</i>')}${Aij(1, '<i>j</i>')} + ⋯ + ${a('<i>n</i>', '<i>k</i>')}${Aij('<i>n</i>', '<i>j</i>')}`)}${cases([
        ['<i>k</i> = <i>j</i>', '<i>D</i>, the expansion along column <i>j</i>'],
        ['<i>k</i> ≠ <i>j</i>', '0, since <i>D</i> with column <i>k</i> in column <i>j</i>’s place has two equal columns']])}Column 2 with column 1’s cofactors, 2, 4, −3:<div class="pair">${mini([[1, 2, 3], [4, 5, 6], [7, 8, 10]])}<span>2 · 2 + 5 · 4 + 8 · (−3) = 0</span></div>${rule('Rows work the same way.')}` },
      { title: 'Triangular', html: `If everything on one side of the diagonal is 0, only the diagonal counts.${show('2 · 3 · (−1) = −6')}${rule('Zeros above, as here, or zeros below: transposing keeps the value.')}`, board: numBoard([[2, 0, 0], [5, 3, 0], [1, 4, -1]], { bars: 'det', circles: [[0, 0], [1, 1], [2, 2]] }) }
    ] },
    { sec: '1.6', title: 'Practical evaluation', pages: '16–18', cards: [
      { title: 'Clear, then expand', html: `If a column has just one element that isn’t 0, expanding along it leaves a single term.${rule('So make zeros in one column with Moves, then expand along it.')}` },
      { title: 'Pick a ±1', html: `Clear with a 1 or a −1 and no fractions appear. Here R2 − 2·R1 and R3 − 3·R1:<div class="pair">${mini([[1, 2, 3], [2, 5, 1], [3, 4, 2]])}<span>→</span>${mini([[1, 2, 3], [0, 1, -5], [0, -2, -7]])}</div>${show('<i>D</i> = 1 · (−7 − 10) = −17')}` },
      { title: 'Equal row sums', html: `If every row adds up to the same number, add every row to row 1 and take that number out in front.<div class="pair">${mini([[3, 1, 1], [1, 3, 1], [1, 1, 3]])}<span>= 5 ·</span>${mini([[1, 1, 1], [1, 3, 1], [1, 1, 3]])}<span>= 5 · 4 = 20</span></div>${rule('Subtracting row 1 from the others then leaves a triangle. With <i>x</i> on the diagonal and <i>a</i> elsewhere, <i>D</i> = (<i>x</i> + (<i>n</i> − 1)<i>a</i>)(<i>x</i> − <i>a</i>)<sup><i>n</i>−1</sup>.')}` },
      { title: 'A big one', html: `Order five means 120 terms, but you need only a few. Column 3 already has two zeros and a −1:${cases([
        ['Clear', 'two Moves leave the −1 alone in column 3'],
        ['Expand', 'order 4 is left: 24 terms'],
        ['Repeat', 'order 3 is left: 6 terms']])}`, board: numBoard(E162, { bars: 'det', circles: [[4, 2]] }) }
    ] },
    { sec: '1.7', title: 'Cramer’s rule', pages: '18–20', cards: [
      { title: 'D and its replacements', html: `For <i>n</i> equations in <i>n</i> unknowns:${cases([
        ['<i>D</i>', 'the determinant of the coefficients'],
        [Dj('<i>j</i>'), `<i>D</i> with column <i>j</i> replaced by the right-hand sides`]])}` },
      { title: 'The rule', html: `${rule(`If <i>D</i> ≠ 0, there is exactly one solution: <i>x<sub>j</sub></i> = ${Dj('<i>j</i>')}/<i>D</i>.`)}${sys([[1, 1], [1, -1]], [5, 1])}${show(`<i>D</i> = −2, ${Dj(1)} = −6, ${Dj(2)} = −4`)}${show(`${X(0)} = 3, ${X(1)} = 2`)}` },
      { title: 'Why it works', html: `Multiply the equations by column 1’s cofactors and add.${sys([[1, 1], [1, -1]], [5, 1])}${cases([
        [`× ${Aij(1, 1)} = −1`, `−${X(0)} − ${X(1)} = −5`],
        [`× ${Aij(2, 1)} = −1`, `−${X(0)} + ${X(1)} = −1`],
        ['Add', `−2${X(0)} = −6`],
        [X(0), 'its own cofactors: <i>D</i> = −2', true],
        [X(1), 'another column’s: 0', true],
        ['Right side', `${Dj(1)} = −6, expanded down column 1`, true]])}${rule(`So <i>D</i>${X(0)} = ${Dj(1)}. Column <i>j</i>’s cofactors give <i>D</i><i>x<sub>j</sub></i> = ${Dj('<i>j</i>')}.`)}` },
      { title: 'When D = 0', html: `${rule('If <i>D</i> = 0, the rule says nothing: the system has no solution or infinitely many.')}A later chapter shows how to tell which.` }
    ] },
    { sec: '1.8', title: 'Minors of arbitrary order. Laplace’s theorem', pages: '20–23', cards: [
      { title: 'A minor of order k', html: `Choose <i>k</i> rows and <i>k</i> columns: where they cross is a minor <i>M</i>. Cross them all out, and what’s left is its <b>complementary minor</b> ${MB}. Here: rows 1, 3 and columns 2, 3.`, board: symBoard(4, { circles: crossCells([0, 2], [1, 2]) }) },
      { title: 'Its cofactor', html: `${show(`<i>A</i> = (−1)<sup><i>i</i>+<i>j</i></sup>${MB}`)}Here <i>i</i> adds the chosen row numbers and <i>j</i> the column numbers. Above, 1 + 3 + 2 + 3 = 9 is odd, so <i>A</i> = −${MB}.` },
      { title: 'Laplace’s theorem', html: `Fix any <i>k</i> rows.${rule('<i>D</i> is the sum, over every choice of <i>k</i> columns, of the minor there times its cofactor.')}With <i>k</i> = 1 it is the row expansion from §1.5.` },
      { title: 'Choosing k', html: `One term per choice of <i>k</i> columns. With no zeros, <i>k</i> = 1 or <i>n</i> − 1 gives the fewest. For <i>n</i> = 4:${cases([['<i>k</i> = 1', '4 terms'], ['<i>k</i> = 2', '6 terms'], ['<i>k</i> = 3', '4 terms']])}${rule('With zeros, pick <i>k</i> rows whose nonzero entries lie in just <i>k</i> columns. Every other minor is 0, so one term is left. Here: rows 1, 2.')}`, board: numBoard([[1, 2, 0, 0], [3, 4, 0, 0], [5, 6, 2, 1], [7, 8, 1, 1]], { bars: 'det', circles: crossCells([0, 1], [0, 1]) }) },
      { title: 'A block of zeros', html: `If a corner block is all zeros, one product is left: the two corner determinants.<div class="pair">${mini([[1, 2, 0, 0], [3, 4, 0, 0], [5, 6, 2, 1], [7, 8, 1, 1]])}<span>= (−2) · 1 = −2</span></div>` }
    ] },
    { sec: '1.9', title: 'Linear dependence between columns', pages: '23–28', cards: [
      { title: 'A linear combination', html: `A column is a <b>linear combination</b> of others if it is a sum of multiples of them:<div class="pair">${colv([5, 7])}<span>= 1 ·</span>${colv([1, 1])}<span>+ 2 ·</span>${colv([2, 3])}</div>` },
      { title: 'Dependent columns', html: `Columns are <b>linearly dependent</b> if some combination of them, with coefficients not all 0, is the zero column:<div class="pair"><span>2 ·</span>${colv([1, 2])}<span>− 1 ·</span>${colv([2, 4])}<span>=</span>${colv([0, 0])}</div>${rule('Then one of them is a combination of the others.')}` },
      { title: 'The theorem', html: `${rule('A determinant is 0 exactly when its columns are linearly dependent.')}Transposing keeps the value, so the same holds for rows.` },
      { title: 'Rank', html: `The <b>rank</b> of a matrix is the largest order of a minor that isn’t 0.<div class="pair">${mini([[1, 2], [2, 4]])}<span>= 0, but the entry 1 ≠ 0: rank 1</span></div>${rule('A nonzero minor of that order is a <b>basis minor</b>. Every column is a combination of the columns through it.')}` }
    ] },
    { sec: '2.1', title: 'Definitions', pages: '31–36', cards: [
      { title: 'What a linear space is', html: `A <b>linear space</b> is a set you can add in and multiply by numbers from a field <i>K</i>, without leaving it. Its members are <b>vectors</b>, whatever they are:${cases([
        ['<i>K</i><sub>3</sub>', 'rows of three numbers, such as (1, −2, 5)'],
        ['Polynomials', 'of degree at most 2: <i>a</i> + <i>bx</i> + <i>cx</i>², such as 3 − <i>x</i> + 2<i>x</i>²'],
        ['Functions', 'on [0, 1], such as sin <i>t</i> or <i>t</i>²']])}${rule(`Vectors are bold: ${bv('x')}, ${bv('y')}. The <b>zero vector</b> ${ZV} changes nothing when added.`)}` },
      { title: 'The eight axioms', html: `For any vectors ${bv('x')}, ${bv('y')}, ${bv('z')} and numbers α, β in <i>K</i>:${cases([
        ['Commutativity', `${bv('x')} + ${bv('y')} = ${bv('y')} + ${bv('x')}`],
        ['Associativity', `(${bv('x')} + ${bv('y')}) + ${bv('z')} = ${bv('x')} + (${bv('y')} + ${bv('z')})`],
        ['Additive identity', `${bv('x')} + ${ZV} = ${bv('x')}`],
        ['Additive inverse', `${bv('x')} + (−${bv('x')}) = ${ZV}: each vector has a <b>negative</b>`],
        ['Scaling by 1', `1·${bv('x')} = ${bv('x')}`],
        ['Scaling twice', `α(β${bv('x')}) = (αβ)${bv('x')}`],
        ['Distributivity over numbers', `(α + β)${bv('x')} = α${bv('x')} + β${bv('x')}`],
        ['Distributivity over vectors', `α(${bv('x')} + ${bv('y')}) = α${bv('x')} + α${bv('y')}`]])}` },
      { title: 'What the axioms force', html: `Two facts that no axiom states, but every space obeys:${show(`0·${bv('x')} = ${ZV}`)}${show(`(−1)·${bv('x')} = −${bv('x')}`)}${rule('A space has only one zero vector, and each vector has only one negative.')}` },
      { title: 'Adding and scaling', html: `In <i>K</i><sub><i>n</i></sub>, add and scale entry by entry:${show('(1, 2, −1) + 2·(0, 1, 3) = (1, 4, 5)')}Polynomials work coefficient by coefficient:${show('2(1 + <i>x</i>²) − (3 − <i>x</i>) = −1 + <i>x</i> + 2<i>x</i>²')}${rule(`In <i>K</i><sub>3</sub>, ${ZV} = (0, 0, 0) and −(1, 2, −1) = (−1, −2, 1).`)}` },
      { title: 'Is this set a space?', html: `Keep only the rows of <i>K</i><sub>3</sub> that obey a rule. The axioms hold already, so one thing is left to check: do sums and multiples obey the rule too?${setTest([
        { rule: `${X(0)}&nbsp;+&nbsp;${X(1)}&nbsp;=&nbsp;0`, col: `${X(0)}&nbsp;+&nbsp;${X(1)}`, ok: true, verdict: 'Never steps outside: a space', rows: [
          ['in the set', '(1,&nbsp;−1,&nbsp;5)', 0, true], ['in the set', '(2,&nbsp;−2,&nbsp;0)', 0, true],
          ['their sum', '(3,&nbsp;−3,&nbsp;5)', 0, true], ['3 × the first', '(3,&nbsp;−3,&nbsp;15)', 0, true]] },
        { rule: `${X(0)}&nbsp;+&nbsp;${X(1)}&nbsp;=&nbsp;1`, col: `${X(0)}&nbsp;+&nbsp;${X(1)}`, ok: false, verdict: 'A sum steps outside: not a space', rows: [
          ['in the set', '(1,&nbsp;0,&nbsp;0)', 1, true], ['in the set', '(0,&nbsp;1,&nbsp;0)', 1, true],
          ['their sum', '(1,&nbsp;1,&nbsp;0)', 2, false]] }])}${rule(`Shortcut: try ${ZV} = (0,&nbsp;0,&nbsp;0) first. A space must hold it, and 0&nbsp;+&nbsp;0&nbsp;≠&nbsp;1.`)}` },
      { title: 'The zero vector needn’t be 0', html: `Only the axioms matter, not how + looks. Take the real numbers with a new sum and a new multiple:${show(oddRules(3))}All eight axioms hold. The zero vector is 3, the number that changes nothing:${show('5 ⊕ 3 = 5 + 3 − 3 = 5')}${rule('The positive numbers, with “sum” <i>xy</i> and “multiple” <i>x</i><sup>α</sup>, are a linear space too. There the zero vector is 1.')}` }
    ] },
    { sec: '2.2', title: 'Linear dependence', pages: '36–38', cards: [
      { title: 'Linear combination', html: `A <b>linear combination</b> of ${bv('x')} and ${bv('y')} is α${bv('x')} + β${bv('y')}. The numbers α, β are its <b>coefficients</b>.${show('2·(1, 0, 3) − (0, 1, 1) = (2, −1, 5)')}${rule(`With every coefficient 0, it is the <b>trivial</b> combination. It always gives ${ZV}.`)}` },
      { title: 'Dependent and independent', html: `Vectors are <b>linearly dependent</b> when a non-trivial combination gives ${ZV}, and <b>independent</b> when only the trivial one does.${cases([
        ['Dependent', `(1, 2) and (2, 4): 2·(1, 2) − (2, 4) = ${ZV}`],
        ['Independent', `(1, 0) and (0, 1): α(1, 0) + β(0, 1) = (α, β), which is ${ZV} only when α = β = 0`]])}` },
      { title: 'Why it works: one is a combination', html: `In a dependent set, some vector is a combination of the others.${show(`2${bv('x')} − ${bv('y')} + 0·${bv('z')} = ${ZV} &nbsp;⇒&nbsp; ${bv('y')} = 2${bv('x')}`)}${rule(`Solve for a vector whose coefficient isn’t 0. Here ${bv('z')} can’t be solved for.`)}` },
      { title: 'The determinant test', html: `<i>n</i> vectors of <i>K</i><sub><i>n</i></sub> are dependent exactly when the determinant with them as rows is 0. Here row 3 = row 1 + row 2, and the determinant is 0.${rule('It is the old fact “rows dependent ⇔ <i>D</i> = 0”, said for vectors.')}`, board: numBoard([[1, 2, 3], [0, 1, 1], [1, 3, 4]], { bars: 'det' }) },
      { title: 'Quick signs', html: `Some sets are dependent at a glance:${cases([
        [`Holds ${ZV}`, `1·${ZV} is a non-trivial combination giving ${ZV}`],
        ['A multiple', '(2, −1, 3) and (−4, 2, −6): the second is −2 times the first'],
        ['A sum', `${bv('z')} = ${bv('x')} + ${bv('y')}`],
        ['Too many', 'four vectors in <i>K</i><sub>3</sub>: the rank of their rows is at most 3, so one row is a combination of the others']])}` },
      { title: 'Vectors you can’t see', html: `Let ${bv('x')}, ${bv('y')} be independent. Combinations of them are dependent exactly when the rows of their coefficients are.${show(`2${bv('x')} + 3${bv('y')} &nbsp;→&nbsp; (2, 3)`)}${show(`4${bv('x')} + 6${bv('y')} &nbsp;→&nbsp; (4, 6) = 2·(2, 3)`)}${rule(`So these two are dependent, whatever ${bv('x')} and ${bv('y')} are.`)}` },
      { title: 'Functions can be dependent too', html: `For functions, “gives ${ZV}” means 0 for <b>every</b> ${TT}.${cases([
        ['Dependent', `cos² ${TT}, sin² ${TT}, 1: &nbsp;cos² ${TT} + sin² ${TT} − 1 = 0 for every ${TT}`],
        ['Independent', `1, ${TT}, ${TT}²: &nbsp;only the trivial combination is 0 for every ${TT}`]])}${rule(`2 − ${TT} is 0 at ${TT} = 2, but not at ${TT} = 1. One point is not enough.`)}` }
    ] },
    { sec: '2.3', title: 'Bases, components, dimension', pages: '38–42', cards: [
      { title: 'A basis', html: `A <b>basis</b> is a set of independent vectors whose combinations give every vector of the space.${show(`${ev(0)} = (1, 0, 0), ${ev(1)} = (0, 1, 0), ${ev(2)} = (0, 0, 1)`)}${rule(`This is the <b>standard basis</b> of <i>K</i><sub>3</sub>: (4, −1, 2) = 4${ev(0)} − ${ev(1)} + 2${ev(2)}.`)}` },
      { title: 'Components', html: `If ${bv('x')} = ${xi(0)}${fv(0)} + ⋯ + ξ<sub><i>n</i></sub>${bv('f')}<sub><i>n</i></sub>, the numbers ξ are the <b>components</b> of ${bv('x')} in the basis ${fv(0)}, …, ${bv('f')}<sub><i>n</i></sub>.${show(`${fv(0)} = (1, 1), ${fv(1)} = (1, −1): &nbsp;(5, 1) = 3${fv(0)} + 2${fv(1)}`)}${rule(`Each entry gives one equation: ${xi(0)} + ${xi(1)} = 5 and ${xi(0)} − ${xi(1)} = 1.`)}` },
      { title: 'From components to the vector', html: `Put the basis in as columns. Each row gives one entry of ${bv('x')}:${colTable([[1, 1], [1, -1]], [3, 2])}${rule('Finding components runs it backwards: each row is one equation in the ξ’s.')}` },
      { title: 'Why it works: one set of components', html: `Two sets of components for one vector would differ by a combination giving ${ZV}:${show(`Σξ<sub><i>i</i></sub>${bv('f')}<sub><i>i</i></sub> = Ση<sub><i>i</i></sub>${bv('f')}<sub><i>i</i></sub> &nbsp;⇒&nbsp; Σ(ξ<sub><i>i</i></sub> − η<sub><i>i</i></sub>)${bv('f')}<sub><i>i</i></sub> = ${ZV}`)}${rule('A basis is independent, so every ξ<sub><i>i</i></sub> − η<sub><i>i</i></sub> is 0.')}` },
      { title: 'Dimension', html: `Every basis of a space has the same number of vectors: its <b>dimension</b>.${cases([
        ['<i>K</i><sub><i>n</i></sub>', `<i>n</i>: ${ev(0)}, …, ${bv('e')}<sub><i>n</i></sub>`],
        ['Degree ≤ 2', '3: 1, <i>x</i>, <i>x</i>²']])}Any <i>n</i> + 1 vectors are dependent, so <i>n</i> independent ones are a basis.${rule(`The combinations of ${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub> are the space they <b>span</b>. Its dimension is the rank of the matrix with those rows.`)}` },
      { title: 'Rows or columns?', html: `Across or down is only layout. Choose by the question:${cases([
        [`Find ${bv('x')} or its components`, 'basis as <b>columns</b>: one row, one equation'],
        ['Dependence, rank, span', '<b>rows</b>, as the puzzles do; columns give the same answer']])}` },
      { title: 'Changing the basis', html: `Write each new basis vector through the old ones, then match coefficients. With ${bv('x')} = 3${ev(0)} + 5${ev(1)}, ${fv(0)} = ${ev(0)} and ${fv(1)} = ${ev(0)} + ${ev(1)}:${show(`${eta(0)}${fv(0)} + ${eta(1)}${fv(1)} = (${eta(0)} + ${eta(1)})${ev(0)} + ${eta(1)}${ev(1)}`)}${show(`${eta(1)} = 5, &nbsp;${eta(0)} + 5 = 3 &nbsp;⇒&nbsp; ${eta(0)} = −2`)}${rule(`So ${bv('x')} = −2${fv(0)} + 5${fv(1)}.`)}` },
      { title: 'Components add and scale', html: `In one basis, adding vectors adds their components, and multiplying by α multiplies them by α.${cases([
        [bv('x'), '(1, 4)'], [bv('y'), '(2, −1)'], [`3${bv('x')} + ${bv('y')}`, '(3·1 + 2, 3·4 − 1) = (5, 11)']])}${rule('So a basis turns any vector into a row of numbers. You can work with the rows and never look at the basis.')}` },
      { title: 'Counting what’s free', html: `The dimension is how many numbers you can choose freely. Each rule that doesn’t follow from the others takes one away.${cases([
        ['<i>K</i><sub>4</sub>', '4 entries to choose: dimension 4'],
        [`with ${X(0)} = ${X(1)}, ${X(2)} = 0`, `(<i>a</i>, <i>a</i>, 0, <i>b</i>): dimension 2`],
        ['Degree ≤ 3, <i>p</i>(1) = 0', '4 coefficients, one equation: dimension 3']])}` },
      { title: 'No finite basis', html: `All polynomials, of every degree, need 1, <i>x</i>, <i>x</i>², <i>x</i>³, … without end.${show('<i>x</i>⁵ is no combination of 1, <i>x</i>, …, <i>x</i>⁴')}${rule('A space with no finite basis is <b>infinite-dimensional</b>.')}` }
    ] },
    { sec: '2.4', title: 'Subspaces', pages: '42–49', cards: [
      { title: 'A subspace', html: `A <b>subspace</b> is a part of a space that is a linear space itself: sums and multiples of its vectors stay inside.${cases([
        [`${X(2)} = 0 ✓`, `the rows (${X(0)}, ${X(1)}, 0) of <i>K</i><sub>3</sub>: a plane through ${ZV}`],
        [`${X(2)} = 1 ✗`, `(0, 0, 1) + (0, 0, 1) = (0, 0, 2) leaves it`]])}${rule(`Every space has two at the extremes: ${ZS}, holding only ${ZV}, and the whole space.`)}` },
      { title: 'The span is a subspace', html: `<i>L</i>(${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub>), all combinations of the vectors, is the smallest subspace holding them.${show(`<i>L</i>((1, 0, 1), (0, 1, 1)) = {(α, β, α + β)}`)}${rule('Its dimension is the rank of the matrix with those vectors as rows.')}` },
      { title: 'Sum and intersection', html: `Two subspaces ${L1}, ${L2} give two new ones:${cases([
        [`${L1} + ${L2}`, `every ${bv('y')} + ${bv('z')}, with ${bv('y')} in ${L1} and ${bv('z')} in ${L2}`],
        [`${L1} ∩ ${L2}`, 'the vectors both hold']])}${rule(`In <i>K</i><sub>3</sub>, the planes ${X(2)} = 0 and ${X(0)} = 0 meet in the line of the multiples of (0, 1, 0). Their sum is all of <i>K</i><sub>3</sub>.`)}` },
      { title: 'The dimension formula', html: `${rule(`dim(${L1} + ${L2}) + dim(${L1} ∩ ${L2}) = dim ${L1} + dim ${L2}`)}The two planes above:${show('3 + 1 = 2 + 2')}So two planes of <i>K</i><sub>3</sub> through ${ZV} always share at least a line: their sum has dimension at most 3.` },
      { title: 'Direct sum', html: `If ${L1} ∩ ${L2} = ${ZS}, the sum is <b>direct</b>, written ${L1} ⊕ ${L2}: each of its vectors splits as ${bv('y')} + ${bv('z')} in only one way.${show(`<i>K</i><sub>3</sub> = {${X(2)} = 0} ⊕ <i>L</i>((0, 0, 1))`)}${show('(2, 5, 3) = (2, 5, 0) + (0, 0, 3)')}${rule(`Two splits would differ by a vector of both ${L1} and ${L2}, and only ${ZV} is.`)}` },
      { title: 'Finishing a basis', html: `A basis of a subspace ${LL} can always be extended to one of the whole space. The vectors you add span a <b>complement</b> <i>M</i> of ${LL}:${show(`${KN('<i>n</i>')} = ${LL} ⊕ <i>M</i>, &nbsp;dim <i>M</i> = <i>n</i> − dim ${LL}`)}${rule(`For ${LL} = ${Lof(['(1, 1)'])} in ${KN(2)}, the line of (1, 0) is a complement. So is the line of (0, 1): there are many.`)}` },
      { title: 'Classes', html: `Fix a subspace ${LL}. Two vectors are in the same <b>class</b> when their difference lies in ${LL}.${cases([
        [LL, 'the multiples of (0, 0, 1)'],
        ['Same class', '(1, 2, 5) and (1, 2, 9): they differ by (0, 0, 4)'],
        ['Not', '(1, 2, 5) and (3, 2, 5): they differ by (2, 0, 0)']])}${rule(`Each class here is an upright line. ${LL} itself is the class of ${ZV}.`)}` },
      { title: 'The factor space', html: `Classes add and scale: take any vector from each, and look at the class of the result. So the classes are a linear space, the <b>factor space</b> ${KoverL('<i>n</i>')}.${show(`dim ${KoverL('<i>n</i>')} = <i>n</i> − dim ${LL}`)}${rule(`With ${LL} the multiples of (0, 0, 1), only the first two entries matter: dim ${KoverL(3)} = 3 − 1 = 2.`)}` }
    ] },
    { sec: '2.5', title: 'Linear manifolds', pages: '49–51', cards: [
      { title: 'A linear manifold', html: `The <b>linear manifold spanned by</b> ${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub> is all their combinations, written <i>L</i>(${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub>). Most books today call it the <b>span</b>.${show(`<i>L</i>((1, 0, 1), (0, 1, 1)) = {(α, β, α + β)}`)}${rule('It is a subspace, and the smallest one that holds the vectors.')}` },
      { title: 'Examples', html: `Three linear manifolds:${cases([
        [`${ev(0)}, …, ${bv('e')}<sub><i>n</i></sub>`, 'a basis spans the whole space'],
        ['(1, 0, 0), (0, 1, 1)', `a plane through ${ZV} in <i>K</i><sub>3</sub>`],
        ['1, <i>x</i>, …, <i>x<sup>k</sup></i>', 'the polynomials of degree at most <i>k</i>']])}` },
      { title: 'Dropping a vector', html: `A vector that is a combination of the others can be dropped: the linear manifold stays the same.${show('<i>L</i>((1, 0), (0, 1), (1, 1))<br>= <i>L</i>((1, 0), (0, 1))')}${rule('(1, 1) = (1, 0) + (0, 1), so any combination that uses it can be rewritten without it.')}` },
      { title: 'Its basis and dimension', html: `Drop vectors until the rest are independent. They are a basis of the linear manifold, and their number is its dimension: the rank of the matrix with the vectors as rows.${cases([
        ['(1, 2, 3), (2, 4, 6), (0, 1, 1)', '(2, 4, 6) = 2·(1, 2, 3): drop it'],
        ['Basis', '(1, 2, 3) and (0, 1, 1): dimension 2']])}` },
      { title: 'From vectors to an equation', html: `A plane through ${ZV} in ${KN(3)} is the span of two vectors, or the solutions of one equation.${show(`α(1, 0, 2) + β(0, 1, −1) = (α, β, 2α − β)`)}${show(`${X(2)} = 2${X(0)} − ${X(1)}`)}${rule('With the equation, one look tells whether a vector is in the span: (3, 1, 5) is, (3, 1, 4) isn’t.')}` },
      { title: 'The equation by a determinant', html: `${bv('x')} lies in the span of (1, 0, 2) and (0, 1, −1) exactly when the three are dependent. Put ${bv('x')} on top: the determinant is 0.${rule(`Along the top row: −2${X(0)} + ${X(1)} + ${X(2)} = 0, the same plane.`)}`, board: { n: 3, cells: [[X(0), X(1), X(2)], ['1', '0', '2'], ['0', '1', '−1']], bars: 'det' } },
      { title: 'The same linear manifold', html: `Two sets span the same linear manifold when each vector of one is a combination of the other.${show(`<i>L</i>((1, 0), (0, 1)) = <i>L</i>((1, 1), (1, −1))`)}${rule('If the dimension is <i>r</i>, any <i>r</i> independent vectors of it are enough.')}` }
    ] },
    { sec: '2.6', title: 'Hyperplanes', pages: '51–53', cards: [
      { title: 'A hyperplane', html: `A <b>hyperplane</b> is a subspace <i>L</i> shifted by a vector: all ${bv('x')}<sub>0</sub> + ${bv('y')}, with ${bv('y')} in <i>L</i>. It is written ${bv('x')}<sub>0</sub> + <i>L</i>.${show('(1, 2, 0) + α(1, −1, 1)')}${rule(`A line that misses ${ZV}: the multiples of (1, −1, 1), moved to start at (1, 2, 0).`)}` },
      { title: 'Lines and planes', html: `The <b>dimension</b> of ${bv('x')}<sub>0</sub> + <i>L</i> is that of <i>L</i>.${cases([
        ['Dimension 1', 'a straight line'],
        ['Dimension 2', 'a plane']])}${rule('Most books today call any of them an <b>affine subspace</b>, and keep “hyperplane” for dimension <i>n</i> − 1.')}` },
      { title: 'Any point can start it', html: `If ${bv('x')}<sub>1</sub> lies on ${bv('x')}<sub>0</sub> + <i>L</i>, then ${bv('x')}<sub>1</sub> + <i>L</i> is the same hyperplane.${show('(1, 2, 0) + α(1, −1, 1)<br>= (2, 1, 1) + α(1, −1, 1)')}${cases([
        ['Difference', 'of any two of its points lies in <i>L</i>'],
        ['One <i>L</i>', 'no other subspace gives the same hyperplane'],
        ['Parallel', 'two hyperplanes with the same <i>L</i>']])}` },
      { title: 'Through given points', html: `The smallest hyperplane through ${bv('x')}<sub>0</sub>, …, ${bv('x')}<sub><i>k</i></sub> starts at one of them and takes the differences as its subspace:${show(`${bv('x')}<sub>0</sub> + <i>L</i>(${bv('x')}<sub>1</sub> − ${bv('x')}<sub>0</sub>, …, ${bv('x')}<sub><i>k</i></sub> − ${bv('x')}<sub>0</sub>)`)}${rule('Through (1, 0, 2) and (3, 1, 2): the line (1, 0, 2) + α(2, 1, 0).')}` },
      { title: 'Solutions of a system', html: `All solutions of a system are one solution plus every solution of the same system with 0 on the right.${sys([[1, 1, 1]], [3])}${show('(3, 0, 0) + <i>L</i>, &nbsp;<i>L</i> = {' + X(0) + ' + ' + X(1) + ' + ' + X(2) + ' = 0}')}${rule('With rank <i>r</i> in <i>n</i> unknowns, the unknowns outside a basis minor are free: dim <i>L</i> = <i>n</i> − <i>r</i>.')}` },
      { title: 'The line through two points', html: `The line through ${bv('x')} and ${bv('y')} is every point${show(LINE2 + ` = ${bv('y')} + α(${bv('x')} − ${bv('y')})`)}${cases([
        ['α = 1', `the point ${bv('x')}`], ['α = 0', `the point ${bv('y')}`], ['α = 2', `as far beyond ${bv('x')} as ${bv('y')} is before it`]])}${rule('A hyperplane holds the whole line through any two of its points.')}` },
      { title: 'A shifted plane’s equation', html: `Shifting a plane changes only the right side of its equation.${cases([
        [LL, `${X(0)} + 2${X(1)} − ${X(2)} = 0`],
        [`(1, 1, 0) + ${LL}`, `${X(0)} + 2${X(1)} − ${X(2)} = 3`]])}${rule('The 3 is the left side at (1, 1, 0). Adding a vector of <i>L</i> adds 0 to it.')}` },
      { title: 'Holding two hyperplanes', html: `The smallest hyperplane holding ${xv(0)} + ${L1} and ${xv(1)} + ${L2} needs both subspaces, and the step from one to the other:${show(`${xv(0)} + ${L1} + ${L2} + ${Lof([`${xv(1)} − ${xv(0)}`])}`)}${cases([
        ['Lines that meet', 'dimension 2: the step is a combination of the directions'],
        ['Parallel lines', 'dimension 2: one direction and the step'],
        ['Neither', 'dimension 3']])}` }
    ] },
    { sec: '2.7', title: 'Morphisms of linear spaces', pages: '53–56', cards: [
      { title: 'A morphism', html: `A <b>morphism</b> is a map ω from one linear space to another that keeps sums and multiples:${show(`ω(${bv('x')} + ${bv('y')}) = ω${bv('x')} + ω${bv('y')}, &nbsp; ω(α${bv('x')}) = αω${bv('x')}`)}${rule(`ω(${X(0)}, ${X(1)}, ${X(2)}) = (${X(0)} + ${X(1)}, ${X(1)} − ${X(2)}) takes <i>K</i><sub>3</sub> to <i>K</i><sub>2</sub>: each entry is a fixed combination of the entries.`)}` },
      { title: 'A basis decides it', html: `Once you know where a basis goes, you know where everything goes:${show(`ω(ξ<sub>1</sub>${ev(0)} + ⋯ + ξ<sub><i>n</i></sub>${bv('e')}<sub><i>n</i></sub>)<br>= ξ<sub>1</sub>ω${ev(0)} + ⋯ + ξ<sub><i>n</i></sub>ω${bv('e')}<sub><i>n</i></sub>`)}${cases([
        ['The map above', `ω${ev(0)} = (1, 0), ω${ev(1)} = (1, 1), ω${ev(2)} = (0, −1)`],
        ['So', 'ω(2, 1, 3) = 2(1, 0) + (1, 1) + 3(0, −1) = (3, −2)']])}` },
      { title: 'Kernel and image', html: `Two subspaces come with every morphism:${cases([
        ['<b>Kernel</b>', `every ${bv('x')} with ω${bv('x')} = ${ZV}`],
        ['<b>Image</b>', `every ω${bv('x')}`]])}${rule('For the map above: the kernel is the multiples of (1, −1, −1), and the image is all of <i>K</i><sub>2</sub>. The kernel is also called the <b>null space</b>, and the image the <b>range</b>.')}` },
      { title: 'Counting dimensions', html: `${rule('dim (kernel) + dim (image) = dimension of the space ω starts from')}For the map above: 1 + 2 = 3.${cases([
        ['Image', 'spanned by the columns ω' + ev(0) + ', ω' + ev(1) + ', …: its dimension is the rank of the rows'],
        ['Kernel', `the solutions of ω${bv('x')} = ${ZV}: <i>n</i> − rank of them can be chosen freely`]])}` },
      { title: 'Isomorphism', html: `A morphism whose kernel is ${ZS} and whose image is the whole target is an <b>isomorphism</b>: it matches the two spaces one to one.${show('<i>a</i> + <i>bx</i> + <i>cx</i>² ↦ (<i>a</i>, <i>b</i>, <i>c</i>)')}${rule('Two spaces are isomorphic exactly when they have the same dimension: taking components makes any space of dimension <i>n</i> a copy of <i>K<sub>n</sub></i>.')}` },
      { title: 'Onto, and one to one', html: `An isomorphism does two jobs. A morphism may do only one:${cases([
        ['<b>Epimorphism</b>', 'reaches every vector of the target: the images of a basis span it'],
        ['<b>Monomorphism</b>', 'never sends two vectors to one: the images of a basis are independent']])}${rule(`(${X(0)}, ${X(1)}, ${X(2)}) ↦ (${X(0)}, ${X(1)}) is an epimorphism only. (${X(0)}, ${X(1)}) ↦ (${X(0)}, ${X(1)}, 0) is a monomorphism only.`)}` },
      { title: 'Vectors with the same image', html: `If ω${bv('x')} = ${bv('y')}, every vector with the image ${bv('y')} is ${bv('x')} plus a vector of the kernel.${show(`ω(${X(0)}, ${X(1)}, ${X(2)}) = (${X(0)} + ${X(1)}, ${X(1)} − ${X(2)})`)}${cases([['One vector', '(3, 0, 0) goes to (3, 0)'], ['All of them', '(3, 0, 0) + α(1, −1, −1)']])}${rule('They are one class: the kernel, shifted by (3, 0, 0).')}` }
    ] },
    { sec: '3.1', title: 'More on the rank of a matrix', pages: '58–60', cards: [
      { title: 'Rank, again', html: `The <b>rank</b> of a matrix is the largest order of a minor that isn’t 0, and such a minor is a <b>basis minor</b>.<div class="pair">${mini([[1, 2, 0, 1], [3, 4, 2, 1], [4, 6, 2, 2]])}</div>${rule('The minor in rows 1, 2 and columns 1, 2 is 1·4 − 2·3 = −2, and row 3 = row 1 + row 2: rank 2.')}` },
      { title: 'Rank counts columns', html: `${rule('The rank is the largest number of linearly independent columns.')}${cases([
        ['Basis columns', 'the columns through a basis minor: independent'],
        ['Every other column', 'a combination of them']])}In the matrix on the first card, columns 1 and 2 are the basis columns:${cases([
        ['Column 3', '= 2·column 1 − column 2'],
        ['Column 4', '= −column 1 + column 2']])}` },
      { title: 'And rows', html: `Transposing keeps every minor’s value, so rows count the same way.${rule('The rank is also the largest number of independent rows.')}<div class="pair">${mini([[1, 0, 2, -1], [0, 1, 1, 3]])}<span>2 rows, 4 columns: rank 2 either way</span></div>` },
      { title: 'Rank is a dimension', html: `The columns span a subspace, and so do the rows. Both have the rank as their dimension:${show('dim <i>L</i>(columns) = dim <i>L</i>(rows) = rank')}${rule('The four columns on the first card span a plane in <i>K</i><sub>3</sub>.')}` },
      { title: 'Choosing the basis columns', html: `With rank <i>r</i>, any <i>r</i> independent columns can be the basis columns. Here the rank is 2:<div class="pair">${mini([[1, 2, 0, 1], [2, 4, 1, 1]])}</div>${cases([
        ['Columns 1, 3', 'independent: they will do'],
        ['Columns 1, 2', 'column 2 = 2·column 1: they won’t']])}` },
      { title: 'Dropping a column', html: `${rule('A column that is a combination of the others can go: the rank stays.')}Drop any other column, and the rank falls by 1.<div class="pair">${mini([[1, 2, 0], [1, 2, 1]])}</div>${cases([
        ['Column 1 or 2', 'one is a multiple of the other, so either can go'],
        ['Column 3', 'must stay']])}` },
      { title: 'Rank 1', html: `In a matrix of rank 1, every row is a multiple of one row. So it is a column times a row:${show('<i>a<sub>ij</sub></i> = <i>a<sub>i</sub>b<sub>j</sub></i>')}<div class="pair">${mini([[2, -1], [4, -2], [6, -3]])}</div>${rule('Here the <i>a</i>’s are 1, 2, 3 and the <i>b</i>’s are 2, −1. Every minor of order 2 is 0.')}` }
    ] },
    { sec: '3.2', title: 'Nontrivial compatibility of a homogeneous linear system', pages: '60–61', cards: [
      { title: 'Homogeneous systems', html: `A system is <b>homogeneous</b> when every constant term is 0:${sys([[1, 1, -1], [1, 2, 1]], [0, 0])}${rule('All zeros always solves it: the <b>trivial</b> solution. Any other solution is <b>nontrivial</b>.')}` },
      { title: 'When there is another', html: `${rule('A homogeneous system in <i>n</i> unknowns has a nontrivial solution exactly when its rank is less than <i>n</i>.')}${cases([
        ['<i>n</i> equations', 'exactly when <i>D</i> = 0'],
        ['Fewer than <i>n</i> equations', 'always: the rank is at most the number of equations']])}` },
      { title: 'Why it works', html: `Take the system from the first card:${sys([[1, 1, -1], [1, 2, 1]], [0, 0])}Columns 1 and 2 give a basis minor (1·2 − 1·1 = 1), so column 3 is a combination of them:${show('column 3 = −3·column 1 + 2·column 2')}Move it over: −3·column 1 + 2·column 2 − column 3 = 0, so${show('(<i>x</i><sub>1</sub>, <i>x</i><sub>2</sub>, <i>x</i><sub>3</sub>) = (−3, 2, −1)')}${rule('The coefficients, with −1 for the moved column, are a nontrivial solution.')}` },
      { title: 'More equations than unknowns', html: `With <i>n</i> unknowns, look at the minors of order <i>n</i>:${cases([
        ['One isn’t 0', 'the rank is <i>n</i>: only all zeros'],
        ['All are 0', 'the rank is less: there is another solution']])}${sys([[1, 2], [2, 4], [1, 3]], [0, 0, 0])}${rule('Equations 1 and 2 are multiples, but equations 1 and 3 give the minor 1·3 − 2·1 = 1: only all zeros.')}` },
      { title: 'A solution from minors', html: `Two equations, three unknowns: cover each column in turn, with signs +, −, +.${sys([[1, 1, -1], [1, 2, 1]], [0, 0])}${cases([
        [X(0), '1·1 − (−1)·2 = 3'],
        [X(1), '−(1·1 − (−1)·1) = −2'],
        [X(2), '1·2 − 1·1 = 1']])}${rule('(3, −2, 1) is a solution, and so is every multiple.')}` },
      { title: 'A solution from cofactors', html: `With <i>n</i> equations and <i>D</i> = 0, the cofactors of any row solve the system:${cases([
        ['That row', 'gives <i>D</i>, which is 0'],
        ['Any other row', 'a row times another row’s cofactors is always 0']])}${rule('If they come out all 0, try another row. When the rank is less than <i>n</i> − 1, every row gives 0s.')}` }
    ] },
    { sec: '3.3', title: 'The compatibility condition for a general linear system', pages: '61–63', cards: [
      { title: 'The augmented matrix', html: `<i>A</i> holds the coefficients of a system. The <b>augmented matrix</b> <i>B</i> adds the constant terms as one more column:${sys([[1, 1], [1, -1]], [3, 1])}<div class="pair"><span><i>A</i> =</span>${mini([[1, 1], [1, -1]])}<span><i>B</i> =</span>${mini([[1, 1, 3], [1, -1, 1]])}</div>` },
      { title: 'The condition', html: `${rule('A system is compatible exactly when rank <i>A</i> = rank <i>B</i>.')}This is the <b>Kronecker–Capelli theorem</b>.${cases([
        ['Compatible', 'it has a solution'],
        ['Incompatible', 'it has none']])}` },
      { title: 'Why it works', html: cases([
        ['A solution', 'writes the constant column as <i>c</i><sub>1</sub>·column 1 + ⋯ + <i>c<sub>n</sub></i>·column <i>n</i>'],
        ['So', 'the constant column adds nothing new: rank <i>B</i> = rank <i>A</i>'],
        ['Conversely', 'equal ranks make the constant column a combination of the basis columns, and its coefficients solve the system']]) },
      { title: 'When it fails', html: `${sys([[1, 1], [1, 1]], [1, 3])}${cases([
        ['rank <i>A</i>', '1: the left sides are the same'],
        ['rank <i>B</i>', '2: the minor in columns 2, 3 of <i>B</i> is 1·3 − 1·1 = 2']])}${rule('One more column raises the rank by at most 1, so rank <i>B</i> is rank <i>A</i> or rank <i>A</i> + 1.')}` },
      { title: 'How many solutions', html: `The two ranks and the number <i>n</i> of unknowns say it all:${cases([
        ['rank <i>A</i> &lt; rank <i>B</i>', 'none'],
        ['Equal, and = <i>n</i>', 'exactly one'],
        ['Equal, and &lt; <i>n</i>', 'infinitely many']])}` },
      { title: 'One equation too many', html: `Three equations, two unknowns. The first two give (2, 1):${sys([[1, 1], [1, -1], [1, 2]], [3, 1, 4])}The third agrees: 2 + 2·1 = 4. With any other constant the system is incompatible.${rule('If the first <i>n</i> equations in <i>n</i> unknowns have <i>D</i> ≠ 0, one more fits exactly when det <i>B</i> = 0.')}` },
      { title: 'Three lines', html: `An equation in two unknowns is a line. Three lines, no two of them the same:${cases([
        ['One common point', 'rank <i>A</i> = rank <i>B</i> = 2'],
        ['Same direction', 'rank <i>A</i> = 1, rank <i>B</i> = 2'],
        ['Otherwise', 'rank <i>A</i> = 2, rank <i>B</i> = 3']])}${rule('det <i>B</i> = 0 in the first two cases, so det <i>B</i> = 0 alone doesn’t promise a common point.')}` },
      { title: 'One or the other', html: `For <i>n</i> equations in <i>n</i> unknowns, exactly one of these is true:${cases([
        ['<i>D</i> ≠ 0', 'every choice of constants gives exactly one solution'],
        ['<i>D</i> = 0', 'the homogeneous system has another solution than all zeros']])}${rule('This is <b>Fredholm’s alternative</b>.')}` }
    ] },
    { sec: '3.4', title: 'The general solution of a linear system', pages: '63–65', cards: [
      { title: 'Basic and free unknowns', html: `The unknowns of a basis minor are <b>basic</b>. The others are <b>free</b>.${sys([[1, 1, 1], [1, -1, 3]], [3, 1])}${cases([
        ['Basic', `${X(0)}, ${X(1)}: their minor is 1·(−1) − 1·1 = −2`],
        ['Free', X(2)]])}` },
      { title: 'Solve for the basic ones', html: `Move the free unknowns to the right, and solve:<div class="sys"><div>${X(0)} + ${X(1)} = 3 − ${X(2)}</div><div>${X(0)} − ${X(1)} = 1 − 3${X(2)}</div></div>${show(`${X(0)} = 2 − 2${X(2)}, &nbsp; ${X(1)} = 1 + ${X(2)}`)}${rule('In a compatible system, equations outside the basis minor follow from the others: drop them.')}` },
      { title: 'The general solution', html: `Each value of the free unknown gives one solution, and every solution comes this way:${show(`(${X(0)}, ${X(1)}, ${X(2)}) = (2, 1, 0) + ${X(2)}·(−2, 1, 1)`)}This is the <b>general solution</b>.` },
      { title: 'One plus the homogeneous', html: `${rule('Every solution = one solution + a solution of the homogeneous system.')}${cases([
        ['(2, 1, 0)', 'one solution'],
        [`${X(2)}·(−2, 1, 1)`, 'every solution with 0 on the right']])}Two solutions differ by a solution with 0 on the right.` }
    ] },
    { sec: '3.5', title: 'Geometric properties of the solution space', pages: '65–67', cards: [
      { title: 'A subspace of solutions', html: `The solutions of a homogeneous system form a subspace of <i>K<sub>n</sub></i>:${cases([
        ['Sums', 'each left side gives 0 + 0 = 0'],
        ['Multiples', 'each left side gives α·0 = 0']])}` },
      { title: 'Its dimension', html: `${rule('Rank <i>r</i> in <i>n</i> unknowns: the solutions have dimension <i>n</i> − <i>r</i>, one for each free unknown.')}${sys([[1, 1, 1, 1], [1, -1, 1, -1]], [0, 0])}${cases([
        ['Rank', `2: the minor in ${X(0)}, ${X(1)} is −2`],
        ['Dimension', '4 − 2 = 2: a plane']])}` },
      { title: 'A fundamental system', html: `In the last card’s system, set one free unknown to 1 and the others to 0. The <i>n</i> − <i>r</i> solutions are a basis, a <b>fundamental system</b>:${cases([
        [`${X(2)} = 1, ${X(3)} = 0`, `${bv('y')}<sub>1</sub> = (−1, 0, 1, 0)`],
        [`${X(2)} = 0, ${X(3)} = 1`, `${bv('y')}<sub>2</sub> = (0, −1, 0, 1)`]])}${show(`every solution = ${X(2)}${bv('y')}<sub>1</sub> + ${X(3)}${bv('y')}<sub>2</sub>`)}` },
      { title: 'With constants', html: `${rule(`A compatible system’s solutions are ${bv('x')}<sub>0</sub> + <i>L</i>: a hyperplane of dimension <i>n</i> − <i>r</i>.`)}${cases([
        [`${bv('x')}<sub>0</sub>`, 'one solution'],
        ['<i>L</i>', 'the solutions with 0 on the right']])}Unless every constant is 0, it misses 0.` },
      { title: 'One equation', html: `One equation, its <i>a</i>’s not all 0, has rank 1: its solutions are a hyperplane of dimension <i>n</i> − 1.${show(`<i>a</i><sub>1</sub>${X(0)} + ⋯ + <i>a<sub>n</sub>x<sub>n</sub></i> = <i>b</i>`)}${cases([['<i>K</i><sub>2</sub>', 'a line'], ['<i>K</i><sub>3</sub>', 'a plane']])}${rule('Its subspace is the same equation with <i>b</i> = 0. Multiplying by a number other than 0 gives the same hyperplane.')}` },
      { title: 'Through n points', html: `Each point gives one equation for the <i>a</i>’s and <i>b</i>. Through (1, 0, 0), (0, 2, 0), (0, 0, 2):${cases([
        ['Points', `<i>a</i><sub>1</sub> = <i>b</i>, &nbsp;2<i>a</i><sub>2</sub> = <i>b</i>, &nbsp;2<i>a</i><sub>3</sub> = <i>b</i>`],
        ['Take <i>b</i> = 2', `2${X(0)} + ${X(1)} + ${X(2)} = 2`]])}${rule('The answer is fixed only up to a factor: choose one that keeps whole numbers.')}` },
      { title: 'Several equations', html: `A hyperplane of dimension <i>k</i> in <i>K<sub>n</sub></i> is where <i>n</i> − <i>k</i> hyperplanes of dimension <i>n</i> − 1 meet: one independent equation each.${sys([[1, 0, -1], [0, 1, 1]], [1, 2])}${rule('A line of <i>K</i><sub>3</sub> takes two equations: here the line (1, 2, 0) + α(1, −1, 1).')}` }
    ] },
    { sec: '3.6', title: 'Methods for calculating the rank of a matrix', pages: '67–71', cards: [
      { title: 'Elementary operations', html: `Three operations on rows are <b>elementary</b>:${cases([
        ['Swap', 'two rows'],
        ['Scale', 'a row, by a number that isn’t 0'],
        ['Add', 'a multiple of one row to another']])}The same three on columns are elementary too.` },
      { title: 'They keep the rank', html: `${rule('Elementary operations never change the rank.')}${cases([
        ['Rows', 'the new rows are combinations of the old, and the old of the new: the same span'],
        ['Columns', 'row operations on the transpose']])}` },
      { title: 'Echelon form', html: `Clear the entries below each leading entry. The rank is the number of rows that aren’t all zeros:<div class="pair">${mini([[1, 2, 1, 0], [2, 4, 3, 1], [3, 6, 4, 1]])}<span>→</span>${mini([[1, 2, 1, 0], [0, 0, 1, 1], [0, 0, 0, 0]])}</div>${rule('R2 − 2·R1, R3 − 3·R1, then R3 − R2: rank 2.')}` },
      { title: 'Bordering minors', html: `A minor of order <i>r</i> isn’t 0? Check only the minors of order <i>r</i> + 1 that contain it, its <b>bordering</b> minors.${rule('If every bordering minor is 0, the rank is <i>r</i>.')}${cases([
        ['3 × 4, a minor of order 2', '2 bordering minors, not all 4 of order 3']])}` }
    ] },
    { sec: '4.1', title: 'Linear forms', pages: '75–77', cards: [
      { title: 'Linear forms', html: `A <b>linear form</b> ${LF} gives each vector a number, and keeps sums and multiples:${show(`${LF}(${bv('x')} + ${bv('y')}) = ${LF}(${bv('x')}) + ${LF}(${bv('y')}), &nbsp; ${LF}(α${bv('x')}) = α${LF}(${bv('x')})`)}${rule(`On polynomials, ${LF}(<i>p</i>) = <i>p</i>(2) is one: (<i>p</i> + <i>q</i>)(2) = <i>p</i>(2) + <i>q</i>(2).`)}` },
      { title: 'In a basis', html: `${rule(`In a basis, ${LF}(${bv('x')}) = ${ak(1)}${xi(0)} + ⋯ + <i>a<sub>n</sub></i>${xin}, with ${aki} = ${LF}(${ekI}).`)}On <i>K</i><sub>3</sub>:${cases([
        [`${LF}(${ev(0)}), ${LF}(${ev(1)}), ${LF}(${ev(2)})`, '2, 0, −1'],
        [`${LF}(${bv('x')})`, `2${X(0)} − ${X(2)}`]])}` },
      { title: 'Forms on polynomials', html: `${P2} is the polynomials of degree at most 2, with the basis 1, <i>x</i>, <i>x</i>². Take ${LF}(<i>p</i>) = <i>p</i>(2):${cases([
        [`${LF}(1), ${LF}(<i>x</i>), ${LF}(<i>x</i>²)`, '1, 2, 4']])}${show(`${LF}(${pk(0)} + ${pk(1)}<i>x</i> + ${pk(2)}<i>x</i>²) = ${pk(0)} + 2${pk(1)} + 4${pk(2)}`)}` },
      { title: 'Where a form is zero', html: `${rule('A form on <i>K<sub>n</sub></i> that isn’t 0 is zero on a hyperplane through 0, of dimension <i>n</i> − 1.')}${show(`${X(0)} + ${X(1)} − ${X(2)} = 0: a plane in <i>K</i><sub>3</sub>`)}` }
    ] },
    { sec: '4.2', title: 'Linear operators', pages: '77–82', cards: [
      { title: 'Linear operators', html: `A <b>linear operator</b> ${OA} sends each vector of one space to a vector of another, and keeps sums and multiples: the morphisms of Chapter 2.${show(`${OA}(${bv('x')} + ${bv('y')}) = ${OA}${bv('x')} + ${OA}${bv('y')}, &nbsp; ${OA}(α${bv('x')}) = α${OA}${bv('x')}`)}${rule(`The derivative ${OD}<i>p</i> = <i>p</i>′ is one on ${P2}.`)}` },
      { title: 'Its matrix', html: `${rule(`Column <i>k</i> of the <b>matrix</b> of ${OA} holds the components of ${OA}${ekI}.`)}${OD} in the basis 1, <i>x</i>, <i>x</i>²:${cases([
        [`${OD}(1), ${OD}(<i>x</i>), ${OD}(<i>x</i>²)`, '0, 1, 2<i>x</i>']])}<div class="pair">${matx([[0, 1, 0], [0, 0, 2], [0, 0, 0]])}</div>` },
      { title: 'Using the matrix', html: `${rule(`Component <i>i</i> of ${OA}${bv('x')} is row <i>i</i> times the components of ${bv('x')}.`)}${OD}(3 + 5<i>x</i> + <i>x</i>²), components (3, 5, 1):${cases([
        ['Row 1', '0·3 + 1·5 + 0·1 = 5'],
        ['Row 2', '0·3 + 0·5 + 2·1 = 2'],
        ['Row 3', '0']])}${show('So the derivative is 5 + 2<i>x</i>.')}` },
      { title: 'Projections', html: `<i>K</i> = ${L1} ⊕ ${L2} splits each ${bv('x')} as ${bv('y')} + ${bv('z')}, with ${bv('y')} in ${L1}. The <b>projection</b> onto ${L1} along ${L2} keeps ${bv('y')}: ${OP}${bv('x')} = ${bv('y')}.${cases([
        [L1, 'spanned by (1, 0)'],
        [L2, 'spanned by (1, 1)'],
        ['(3, 1)', `= (2, 0) + (1, 1), so ${OP}(3, 1) = (2, 0)`]])}` }
    ] },
    { sec: '4.3', title: 'Sums and products of linear operators', pages: '82–84', cards: [
      { title: 'Sums and multiples', html: `Operators add and scale vector by vector:${show(`(${OA} + ${OB})${bv('x')} = ${OA}${bv('x')} + ${OB}${bv('x')}, &nbsp; (α${OA})${bv('x')} = α(${OA}${bv('x')})`)}${rule('Both are linear operators again.')}` },
      { title: 'Products', html: `${rule(`The <b>product</b> ${OA}${OB} applies ${OB} first: (${OA}${OB})${bv('x')} = ${OA}(${OB}${bv('x')}).`)}On <i>K</i><sub>2</sub>, take ${OA}(${X(0)}, ${X(1)}) = (${X(1)}, ${X(0)}) and ${OB}(${X(0)}, ${X(1)}) = (${X(0)}, 0):${cases([
        [`${OA}${OB}`, `(${X(0)}, ${X(1)}) ↦ (${X(0)}, 0) ↦ (0, ${X(0)})`],
        [`${OB}${OA}`, `(${X(0)}, ${X(1)}) ↦ (${X(1)}, ${X(0)}) ↦ (${X(1)}, 0)`]])}` },
      { title: 'Order matters', html: `${rule(`${OA}${OB} and ${OB}${OA} may differ.`)}On polynomials, take ${OD}<i>p</i> = <i>p</i>′ and ${OX}<i>p</i> = <i>xp</i>:${cases([
        [`${OD}${OX}<i>p</i>`, '(<i>xp</i>)′ = <i>p</i> + <i>xp</i>′'],
        [`${OX}${OD}<i>p</i>`, '<i>xp</i>′']])}${show(`${OD}${OX} − ${OX}${OD} = ${OE}, the identity`)}` },
      { title: 'Rules that hold', html: `The usual rules hold, except swapping the factors:${cases([
        ['Distributive', `${OA}(${OB} + <i>C</i>) = ${OA}${OB} + ${OA}<i>C</i>`],
        ['', `(${OA} + ${OB})<i>C</i> = ${OA}<i>C</i> + ${OB}<i>C</i>`],
        ['Associative', `${OA}(${OB}<i>C</i>) = (${OA}${OB})<i>C</i>`],
        ['Identity', `${OA}${OE} = ${OE}${OA} = ${OA}`]])}` }
    ] },
    { sec: '4.4', title: 'Corresponding operations on matrices', pages: '84–88', cards: [
      { title: 'Sums and multiples', html: `In a basis, the matrix of ${OA} + ${OB} is the sum of their matrices, entry by entry, and the matrix of α${OA} is α times every entry:<div class="pair">${matx([[1, 2], [0, 1]])}<span>+</span>${matx([[3, 0], [1, 1]])}<span>=</span>${matx([[4, 2], [1, 2]])}</div>A matrix is drawn between double bars, a determinant between single ones.` },
      { title: 'The product', html: `${rule(`The matrix of ${OA}${OB} is the product of their matrices: entry (<i>i</i>, <i>j</i>) is row <i>i</i> of the first times column <i>j</i> of the second.`)}<div class="pair">${matx([[1, 2], [3, 4]])}${matx([[5, 0], [1, 2]])}<span>=</span>${matx([[7, 4], [19, 8]])}</div>${cases([[cij(0, 0), '1·5 + 2·1 = 7']])}` },
      { title: 'Sizes', html: `${rule('A row of the first must be as long as a column of the second.')}${cases([
        ['(<i>m</i> × <i>n</i>)(<i>n</i> × <i>p</i>)', '<i>m</i> × <i>p</i>'],
        ['(2 × 3)(3 × 4)', '2 × 4'],
        ['(2 × 3)(2 × 3)', 'not defined']])}` },
      { title: 'The identity', html: `<i>E</i>, with 1 down the diagonal and 0 elsewhere, is the matrix of the identity operator in any basis:${show(`${IA}<i>E</i> = <i>E</i>${IA} = ${IA}`)}${rule('Any matrices of fitting sizes multiply this way, with or without operators.')}` }
    ] },
    { sec: '4.5', title: 'Further properties of matrix multiplication', pages: '88–93', cards: [
      { title: 'Grouping', html: `${rule(`(${IA}${IB})${IC} = ${IA}(${IB}${IC}): both are the matrix of applying ${IC}, then ${IB}, then ${IA}.`)}So ${IA}${IB}${IC} needs no brackets, and powers ${IA}² = ${IA}${IA}, ${IA}³ = ${IA}${IA}${IA} make sense.` },
      { title: 'Order matters', html: `${rule(`${IA}${IB} and ${IB}${IA} may differ.`)}<div class="pair">${matx([[1, 1], [0, 1]])}${matx([[1, 0], [1, 1]])}<span>=</span>${matx([[2, 1], [1, 1]])}</div><div class="pair">${matx([[1, 0], [1, 1]])}${matx([[1, 1], [0, 1]])}<span>=</span>${matx([[1, 1], [1, 2]])}</div>` },
      { title: 'Transposing a product', html: `${rule(`(${IA}${IB})ᵀ = ${IB}ᵀ${IA}ᵀ: transposing reverses the order.`)}${cases([
        [`Entry (<i>i</i>, <i>j</i>) of (${IA}${IB})ᵀ`, `row <i>j</i> of ${IA} times column <i>i</i> of ${IB}`],
        ['', `= row <i>i</i> of ${IB}ᵀ times column <i>j</i> of ${IA}ᵀ`]])}` },
      { title: 'Determinants multiply', html: `${rule(`det ${IA}${IB} = det ${IA} · det ${IB}, for square matrices of one size.`)}On the second card: det ${IA} = 1, det ${IB} = 1, and det ${IA}${IB} = 2·1 − 1·1 = 1.` }
    ] },
    { sec: '4.6', title: 'The range and null space of a linear operator', pages: '93–98', cards: [
      { title: 'The range', html: `The <b>range</b> ${TA} is every ${IA}${bv('x')}: the image of Chapter 2.${show(`${IA}${bv('x')} = ${X(0)}·column 1 + ⋯ + <i>x<sub>n</sub></i>·column <i>n</i>`)}${rule('The range is spanned by the columns, and its dimension is the rank.')}` },
      { title: 'The null space', html: `The <b>null space</b> ${NA} is every ${bv('x')} with ${IA}${bv('x')} = ${ZV}: the kernel of Chapter 2. It is the solutions of a homogeneous system.${rule(`On <i>K<sub>n</sub></i>, dim ${TA} + dim ${NA} = <i>n</i>.`)}` },
      { title: 'An example', html: `${named([[IA, [[1, 2, 0], [2, 4, 0], [0, 0, 1]]]])}${cases([
        ['Rank', '2: row 2 is twice row 1'],
        [TA, 'the plane spanned by (1, 2, 0) and (0, 0, 1)'],
        [NA, 'the line through (2, −1, 0): 2 + 1 = 3']])}` },
      { title: 'The rank of a product', html: `${rule(`rank ${IA}${IB} ≤ rank ${IA} and rank ${IA}${IB} ≤ rank ${IB}.`)}The range of ${IA}${IB} lies in the range of ${IA}, and ${IA}${IB} sends to ${ZV} all that ${IB} does. On <i>K<sub>n</sub></i> it can’t fall too far either:${show(`rank ${IA}${IB} ≥ rank ${IA} + rank ${IB} − <i>n</i>`)}` }
    ] },
    { sec: '4.7', title: 'Linear operators mapping a space Kₙ into itself', pages: '98–106', cards: [
      { title: 'Operators on one space', html: `An operator on <i>K<sub>n</sub></i> uses one basis for both sides, so its matrix is square.${cases([
        [`${IA}${bv('x')} = ${LAM}${bv('x')}`, `${LAM}${IE} in every basis: a <b>similarity</b>`],
        [`${IA}${bv('e')}<sub><i>k</i></sub> = ${LAM}<sub><i>k</i></sub>${bv('e')}<sub><i>k</i></sub>`, `${LAM}<sub>1</sub>, …, ${LAM}<sub><i>n</i></sub> down the diagonal: a <b>diagonal</b> operator`],
        ['Keep the first <i>m</i> components', 'the diagonal 1, …, 1, 0, …, 0: a <b>projection</b>']])}` },
      { title: 'Powers', html: `${IA}² = ${IA}${IA}, ${IA}³ = ${IA}²${IA}, and so on, with ${IA}<sup>0</sup> = ${IE}.${rule(`${IA}<sup><i>m</i>+<i>n</i></sup> = ${IA}<sup><i>m</i></sup>${IA}<sup><i>n</i></sup>`)}<div class="pair">${matx([[1, 1], [0, 1]])}<sup><i>n</i></sup><span>=</span>${matx([[1, '<i>n</i>'], [0, 1]])}</div>` },
      { title: 'All matrices of order n', html: `Matrices of order <i>n</i> add and scale entry by entry: a linear space of dimension <i>n</i>².${rule('A basis: the <i>E<sub>ij</sub></i>, with 1 in row <i>i</i> and column <i>j</i>, and 0 elsewhere.')}<div class="pair">${matx([[2, 3], [0, -1]])}<span>= 2<i>E</i><sub>11</sub> + 3<i>E</i><sub>12</sub> − <i>E</i><sub>22</sub></span></div>` },
      { title: 'The inverse', html: `${IAI} undoes ${IA}: ${IA}${IAI} = ${IAI}${IA} = ${IE}.${rule(`${IA} has an inverse exactly when det ${IA} ≠ 0.`)}When det ${IA} = 0, some ${bv('x')} ≠ ${ZV} has ${IA}${bv('x')} = ${ZV}, and nothing can bring it back.` },
      { title: 'The inverse matrix', html: `${rule(`Entry (<i>i</i>, <i>j</i>) of ${IAI} is the cofactor of entry (<i>j</i>, <i>i</i>) of ${IA}, divided by det ${IA}.`)}For a 2 × 2 matrix: swap the diagonal, change the other signs, divide by the determinant.<div class="pair">${matx([[2, 1], [1, 1]])}<sup>−1</sup><span>=</span>${matx([[1, -1], [-1, 2]])}</div>` },
      { title: 'Undoing a product', html: `${rule(`(${IA}${IB})<sup>−1</sup> = ${INV(IB)}${IAI}`)}${IA}${IB} applies ${IB} first, so undoing it starts with ${IA}.${show(`${IA}${IB}·${INV(IB)}${IAI} = ${IA}${IE}${IAI} = ${IE}`)}` },
    ] },
    { sec: '4.8', title: 'Invariant subspaces', pages: '106–108', cards: [
      { title: 'Invariant subspaces', html: `A subspace <i>L</i> is <b>invariant</b> under ${IA} when ${IA}${bv('x')} lies in <i>L</i> for every ${bv('x')} in <i>L</i>.${cases([['Always', `{${ZV}} and the whole space`], ['Also', `the null space and the range of ${IA}`]])}` },
      { title: 'Invariant lines', html: `${rule(`The line through ${bv('v')} ≠ ${ZV} is invariant exactly when ${IA}${bv('v')} = ${LAM}${bv('v')} for a number ${LAM}.`)}<div class="pair">${matx([[2, 1], [0, 3]])}<span>sends (1, 0) to (2, 0) = 2·(1, 0)</span></div>` },
      { title: 'A basis that starts inside', html: `Let ${bv('f')}<sub>1</sub>, …, ${bv('f')}<sub><i>k</i></sub> span an invariant subspace, and finish the basis with more vectors.${rule(`In that basis, columns 1 to <i>k</i> are 0 below row <i>k</i>.`)}<div class="pair">${matx([['∗', '∗', '∗'], ['∗', '∗', '∗'], [0, 0, '∗']])}<span>for <i>k</i> = 2</span></div>` },
      { title: 'An example', html: `<i>D</i> = <i>d</i>/<i>dx</i> on ${P2} lowers the degree, so it keeps the constants and the polynomials of degree at most 1. In the basis 1, <i>x</i>, <i>x</i>²:<div class="pair">${matx([[0, 1, 0], [0, 0, 2], [0, 0, 0]])}</div>Both invariant subspaces start the basis, so the zeros sit below the diagonal.` }
    ] },
    { sec: '4.9', title: 'Eigenvectors and eigenvalues', pages: '108–113', cards: [
      { title: 'Eigenvectors', html: `A vector ${bv('x')} ≠ ${ZV} with ${IA}${bv('x')} = ${LAM}${bv('x')} is an <b>eigenvector</b>, and ${LAM} its <b>eigenvalue</b>. It spans an invariant line.<div class="pair">${matx([[2, 1], [1, 2]])}<span>sends (1, 1) to (3, 3): eigenvalue 3</span></div>` },
      { title: 'Finding eigenvalues', html: `${IA}${bv('x')} = ${LAM}${bv('x')} says (${IA} − ${LAM}${IE})${bv('x')} = ${ZV}, which has ${bv('x')} ≠ ${ZV} exactly when:${rule(`det(${IA} − ${LAM}${IE}) = 0, the <b>characteristic equation</b>.`)}${cases([['For ' + matx([[2, 1], [1, 2]]), `${LAM}² − 4${LAM} + 3 = (${LAM} − 1)(${LAM} − 3)`], ['Eigenvalues', '1 and 3']])}` },
      { title: 'Finding eigenvectors', html: `For each eigenvalue, solve (${IA} − ${LAM}${IE})${bv('x')} = ${ZV}.${cases([[`${LAM} = 3`, `−${X(0)} + ${X(1)} = 0: ${bv('x')} = (1, 1)`], [`${LAM} = 1`, `${X(0)} + ${X(1)} = 0: ${bv('x')} = (1, −1)`]])}Any multiple but ${ZV} is an eigenvector too.` },
      { title: 'A basis of eigenvectors', html: `${rule('Eigenvectors with different eigenvalues are independent.')}With <i>n</i> different eigenvalues on <i>K<sub>n</sub></i>, the eigenvectors are a basis, and in it the matrix is diagonal:<div class="pair">${matx([[3, 0], [0, 1]])}</div>Powers are then easy: ${IA}<sup>5</sup> multiplies (1, 1) by 3<sup>5</sup>.` }
    ] },
    { sec: '5.1', title: 'Transformation to a new basis', pages: '118–120', cards: [
      { title: 'The change matrix', html: `Write each new basis vector through the old ones. Their coefficients, stood up as columns, make the <b>change matrix</b> ${IP}.<div class="sys"><div>${fv(0)} = ${ev(0)} + ${ev(1)}</div><div>${fv(1)} = ${ev(1)}</div></div>${named([[IP, [[1, 0], [1, 1]]]])}` },
      { title: 'Columns, not rows', html: `${rule(`${bv('f')}<sub><i>j</i></sub> goes down column <i>j</i>.`)}${cases([['Columns', `${matx([[1, 0], [1, 1]])} is ${IP}`], ['Rows', `${matx([[1, 1], [0, 1]])} is its transpose, not ${IP}`]])}` },
      { title: 'Nonsingular', html: `${rule(`det ${IP} ≠ 0: ${IP} is <b>nonsingular</b>.`)}${cases([['Why', `the new vectors are independent, so the columns of ${IP} are`], ['Conversely', `the columns of any nonsingular ${IP} are a new basis`]])}` },
      { title: 'Rescaling', html: `If each new vector is a multiple of an old one, ${IP} is diagonal.${cases([[`${fv(0)} = 2${ev(0)}, ${fv(1)} = −${ev(1)}`, matx([[2, 0], [0, -1]])], [`${bv('f')}<sub><i>k</i></sub> = ${bv('e')}<sub><i>k</i></sub>`, `${IE}: nothing changes`]])}` }
    ] },
    { sec: '5.2', title: 'Consecutive transformations', pages: '120–121', cards: [
      { title: 'Two changes', html: `${IP} takes the basis ${bv('e')} to ${bv('f')}, then ${IQ} takes ${bv('f')} to ${bv('g')}. From ${bv('e')} straight to ${bv('g')}:${rule(`${IT} = ${IP}${IQ}`)}${named([[IP, [[1, 1], [0, 1]]], [IQ, [[1, 0], [1, 1]]], [IT, [[2, 1], [1, 1]]]])}` },
      { title: 'Order matters', html: `The first change stands on the left.${cases([[`${IP}${IQ}`, matx([[2, 1], [1, 1]])], [`${IQ}${IP}`, `${matx([[1, 1], [1, 2]])}, a different basis`]])}` },
      { title: 'There and back', html: `If ${bv('g')} is ${bv('e')} again, then ${IP}${IQ} = ${IE}, so:${rule(`${IQ} = ${IPI} writes the old basis through the new.`)}${cases([[`${fv(0)} = ${ev(0)}, ${fv(1)} = ${ev(0)} + ${ev(1)}`, `${IP} = ${matx([[1, 1], [0, 1]])}`], [`${ev(0)} = ${fv(0)}, ${ev(1)} = −${fv(0)} + ${fv(1)}`, `${IPI} = ${matx([[1, -1], [0, 1]])}`]])}` },
      { title: 'Why it works', html: `Put ${bv('f')}<sub><i>j</i></sub> = <i>p</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ into ${bv('g')}<sub><i>k</i></sub> = <i>q</i><sub>1<i>k</i></sub>${fv(0)} + ⋯ and collect each ${bv('e')}<sub><i>i</i></sub>:${show(`<i>p</i><sub><i>i</i>1</sub><i>q</i><sub>1<i>k</i></sub> + ⋯ + <i>p<sub>in</sub>q<sub>nk</sub></i>`)}${rule(`Row <i>i</i> of ${IP} times column <i>k</i> of ${IQ}: entry (<i>i</i>, <i>k</i>) of ${IP}${IQ}.`)}` }
    ] },
    { sec: '5.3', title: 'Transformation of the components of a vector', pages: '121–123', cards: [
      { title: 'The vector stays', html: `A new basis changes only the numbers that describe a vector:${show(`${bv('x')} = ξ<sub>1</sub>${ev(0)} + ⋯ + ξ<sub><i>n</i></sub>${bv('e')}<sub><i>n</i></sub> = η<sub>1</sub>${fv(0)} + ⋯ + η<sub><i>n</i></sub>${bv('f')}<sub><i>n</i></sub>`)}${cases([['ξ', 'its components in the old basis'], ['η', 'its components in the new basis']])}` },
      { title: 'New from old', html: `${rule(`η = ${IPI}ξ: the components change the other way from the basis.`)}Double every basis vector, and every component halves:${cases([[`${bv('f')}<sub><i>k</i></sub> = 2${bv('e')}<sub><i>k</i></sub>`, `${IP} = 2${IE}`], ['ξ = (4, 6)', 'η = (2, 3)']])}` },
      { title: 'Why it works', html: `Put ${bv('e')}<sub><i>j</i></sub> = <i>q</i><sub>1<i>j</i></sub>${fv(0)} + ⋯, with ${IQ} = ${IPI}, into ${bv('x')} = ξ<sub>1</sub>${ev(0)} + ⋯ and collect each ${bv('f')}<sub><i>k</i></sub>:${show(`η<sub><i>k</i></sub> = <i>q</i><sub><i>k</i>1</sub>ξ<sub>1</sub> + ⋯ + <i>q<sub>kn</sub></i>ξ<sub><i>n</i></sub>`)}${rule('Components are unique, so these are the new ones.')}` },
      { title: 'Two changes of components', html: `The bases chain one way, the components the other:${cases([['Bases', `${bv('e')} → ${bv('f')} → ${bv('g')} by ${IP}${IQ}`], ['Components', `ξ → η → τ by ${IQI}${IPI}`]])}${rule(`η = ${IPI}ξ first, then τ = ${IQI}η: the second change stands on the left.`)}` }
    ] },
    { sec: '5.4', title: 'Transformation of the coefficients of a linear form', pages: '123–124', cards: [
      { title: 'New coefficients', html: `A linear form ${LF} has coefficients ${lk(0)}, …, <i>l<sub>n</sub></i> with <i>l<sub>k</sub></i> = ${LF}(${bv('e')}<sub><i>k</i></sub>): §4.1’s <i>a<sub>k</sub></i>, in the book’s letter.${rule(`In the new basis: λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>).`)}` },
      { title: 'The rule', html: `${bv('f')}<sub><i>j</i></sub> is column <i>j</i> of ${IP}, and ${LF} keeps sums and multiples:${show(`λ<sub><i>j</i></sub> = <i>p</i><sub>1<i>j</i></sub>${lk(0)} + ⋯ + <i>p<sub>nj</sub>l<sub>n</sub></i>`)}${cases([[`${LF} = ${xi(0)} + 2${xi(1)}`, `${lk(0)} = 1, ${lk(1)} = 2`], [`${fv(0)} = ${ev(0)} + ${ev(1)}`, `${lamN(0)} = 1 + 2 = 3`]])}` },
      { title: 'With the basis', html: `${rule('Coefficients change like the basis vectors; components change the other way.')}${cases([['Basis vectors', `by ${IP}`], ['Coefficients <i>l</i>', `by ${IP}: column <i>j</i> gives λ<sub><i>j</i></sub>`], ['Components ξ', `by ${IPI}`]])}` },
      { title: 'The value stays', html: `${LF}(${bv('x')}) is one number, whatever the basis:${show(`${lk(0)}${xi(0)} + ⋯ + <i>l<sub>n</sub></i>ξ<sub><i>n</i></sub> = ${lamN(0)}${eta(0)} + ⋯ + λ<sub><i>n</i></sub>η<sub><i>n</i></sub>`)}${rule('The two changes cancel in the products.')}` }
    ] },
    { sec: '5.5', title: 'Transformation of the matrix of a linear operator', pages: '124–126', cards: [
      { title: 'The rule', html: `${Ae} and ${Af} are one operator’s matrices in the bases ${bv('e')} and ${bv('f')}.${rule(`${Af} = ${IPI}${Ae}${IP}`)}${cases([[`${Ae}${IP}`, `holds ${IA}${bv('f')}<sub><i>j</i></sub>, in old components`], [`${IPI} times that`, 'turns them into new components']])}` },
      { title: 'Why it works', html: `Work out ${IA}${bv('f')}<sub><i>m</i></sub> two ways, in old components:${cases([['Through ' + Af, `${IA}${bv('f')}<sub><i>m</i></sub> is column <i>m</i> of ${Af} in new components: ${IP}${Af}`], ['Through ' + Ae, `${Ae} times ${bv('f')}<sub><i>m</i></sub>’s column: ${Ae}${IP}`]])}${rule(`${IP}${Af} = ${Ae}${IP}`)}` },
      { title: 'The determinant of an operator', html: `${show(`det ${Af} = det ${IPI} · det ${Ae} · det ${IP} = det ${Ae}`)}${rule('Every matrix of an operator has the same determinant: it is the determinant of the operator.')}` },
      { title: 'The characteristic polynomial', html: `${Af} − λ${IE} = ${IPI}(${Ae} − λ${IE})${IP}, so:${rule(`det(${IA} − λ${IE}) is the same in every basis, and so is each of its coefficients.`)}Its roots, the eigenvalues, belong to the operator.` },
      { title: 'Its coefficients', html: `A <b>principal minor</b> keeps the same rows as columns. The <b>trace</b> is the sum of the diagonal. For <i>n</i> = 3:${show(`det(${IA} − λ${IE}) = −λ³ + (trace)λ² − <i>S</i>λ + det`)}${cases([['<i>S</i>', 'the sum of the three principal 2 × 2 minors: rows and columns 1 2, 1 3, 2 3']])}${rule('All three are the same in every basis.')}` }
    ] },
    { sec: '5.6', title: 'Tensors', pages: '126–131', cards: [
      { title: 'Upper and lower', html: `The book marked this section as one to skip on a first reading. Its new notation:${cases([['ξ<sup><i>i</i></sup>', 'a component gets an upper index'], ['<i>l<sub>i</sub></i>, ' + bv('e') + '<sub><i>i</i></sub>', 'coefficients and basis vectors keep lower ones']])}${rule(`An index repeated once up and once down is summed: ${LF}(${bv('x')}) = <i>l<sub>i</sub></i>ξ<sup><i>i</i></sup> means ${lk(0)}ξ<sup>1</sup> + ⋯ + <i>l<sub>n</sub></i>ξ<sup><i>n</i></sup>.`)}` },
      { title: 'Primes for the new basis', html: `New-basis quantities get primed indices, ${bv('e')}<sub><i>i</i>′</sub>:${show(`${bv('e')}<sub><i>i</i>′</sub> = ${tz('p', '<i>i</i>′', '<i>i</i>')}${bv('e')}<sub><i>i</i></sub>, &nbsp; ${bv('e')}<sub><i>i</i></sub> = ${tz('q', '<i>i</i>', '<i>i</i>′')}${bv('e')}<sub><i>i</i>′</sub>`)}${cases([[`ξ<sup><i>i</i>′</sup> = ${tz('q', '<i>i</i>', '<i>i</i>′')}ξ<sup><i>i</i></sup>`, 'upper index: by <i>q</i>, as in §5.3'], [`<i>l</i><sub><i>i</i>′</sub> = ${tz('p', '<i>i</i>′', '<i>i</i>')}<i>l<sub>i</sub></i>`, 'lower index: by <i>p</i>, as in §5.4']])}` },
      { title: 'A tensor', html: `Numbers with indices that change by one <i>p</i> for each lower index and one <i>q</i> for each upper. The <b>order</b> is the number of indices.${cases([['ξ<sup><i>i</i></sup>', '<b>contravariant</b>, order 1'], ['<i>l<sub>i</sub></i>', '<b>covariant</b>, order 1'], [tz('a', '<i>i</i>', '<i>j</i>') + ', an operator', '<b>mixed</b>, order 2']])}` },
      { title: 'Adding and multiplying', html: `${cases([['Sum', 'two tensors with the same indices add entry by entry'], ['Product', 'the orders add: ' + tz('T', '<i>ij</i>') + tz('S', '<i>k</i>', '<i>l</i>') + ' has order 4']])}${rule('On <i>K<sub>n</sub></i>, a tensor of order <i>r</i> has <i>n<sup>r</sup></i> components.')}` },
      { title: 'Contraction', html: `Summing an upper index against a lower one drops the order by two.${cases([[tz('a', '<i>i</i>', '<i>j</i>') + 'ξ<sup><i>i</i></sup>', 'order 3 − 2 = 1: the components of ' + IA + bv('x')], [tz('a', '<i>i</i>', '<i>i</i>'), 'order 0: the trace']])}${rule('With no index left, it is an <b>invariant</b>: the same number in every basis.')}` }
    ] }

  ];

  // =====================================================================
  // Versions of the Concept and Proof puzzles (see VERSIONS above).
  const x_ = j => `<i>x</i><sub>${j}</sub>`, bi = '<b>i</b>', bj = '<b>j</b>';
  const fact = n => (n < 2 ? 1 : n * fact(n - 1));
  const binom = (n, k) => fact(n) / (fact(k) * fact(n - k));
  Object.assign(VERSIONS, {
    // ---------- §1.1 ----------
    'c11-int': { more: [
      { prompt: 'Do the positive rational numbers, with ordinary + and ×, form a number field?', options: ['Yes', 'No: there is no 0 (additive identity)', 'No: a product of two of them can be negative', 'No: 1/2 has no reciprocal'], correct: 1,
        explain: 'Sums, products and reciprocals of positive rationals stay positive. But 0 is not positive, so the additive identity axiom fails, and 1 has no negative either (additive inverse).' },
      { prompt: 'Do the natural numbers 1, 2, 3, … form a number field?', options: ['Yes', 'No: there is no 0, and 1 has no negative (additive identity and additive inverse)', 'No: there is no 1', 'No: addition is not commutative'], correct: 1,
        explain: 'Sums and products of natural numbers are natural numbers, and 1 is there. But 0 is not, and neither is −1.' }
    ] },
    'c11-even': { more: [
      { prompt: 'Do the multiples of 3, …, −3, 0, 3, 6, …, with ordinary + and ×, form a number field?', options: ['Yes', 'No: the sum of two multiples of 3 can leave the set', 'No: there is no 1 (multiplicative identity)', 'No: there is no 0 (additive identity)'], correct: 2,
        explain: 'Sums, negatives and products of multiples of 3 are multiples of 3, and 0 is one. But 1 is not, so the multiplicative identity axiom fails.' },
      { prompt: 'Do the odd integers …, −3, −1, 1, 3, …, with ordinary + and ×, form a number field?', options: ['Yes', 'No: 1 + 1 = 2 is even, so a sum leaves the set', 'No: there is no 1', 'No: a product of two odd numbers is even'], correct: 1,
        explain: 'Products of odd numbers stay odd, but sums do not: 1 + 1 = 2. There is no 0 either.' }
    ] },
    'c11-sqrt2': { more: [
      { prompt: 'Do the numbers <i>a</i> + <i>b</i>√3, with <i>a</i> and <i>b</i> rational, form a number field?', options: ['Yes', 'No: a product can leave the set', 'No: 2 + √3 has no reciprocal in the set', 'No: there is no 0'], correct: 0,
        explain: '(<i>a</i> + <i>b</i>√3)(<i>c</i> + <i>d</i>√3) = (<i>ac</i> + 3<i>bd</i>) + (<i>ad</i> + <i>bc</i>)√3, and 1/(<i>a</i> + <i>b</i>√3) = (<i>a</i> − <i>b</i>√3)/(<i>a</i>² − 3<i>b</i>²), where <i>a</i>² ≠ 3<i>b</i>² because √3 is irrational. For example 1/(2 + √3) = 2 − √3.' },
      { prompt: `Do the numbers <i>a</i> + <i>b</i>${R2}, with <i>a</i> and <i>b</i> integers, form a number field?`, options: ['Yes', 'No: 2 has no reciprocal in the set', 'No: a product can leave the set', 'No: there is no 1'], correct: 1,
        explain: `1/2 would need <i>a</i> = 1/2, which is not an integer, so the multiplicative inverse axiom fails. Some elements do have reciprocals in the set: 1/(1 + ${R2}) = −1 + ${R2}.` }
    ] },
    'c11-two': { more: [
      { prompt: 'Take the numbers 0, 1, 2, and add and multiply them by taking the remainder after dividing by 3, so 2 + 2 = 1 and 2 · 2 = 1. Is this a number field?', options: ['Yes: all nine axioms hold', 'No: 2 has no reciprocal', 'No: here 1 + 1 + 1 = 0, and the extra rule needs 1, 1 + 1, 1 + 1 + 1, … to be nonzero', 'No: multiplication is not commutative'], correct: 2,
        explain: 'The nine axioms hold, and 2 is its own reciprocal, since 2 · 2 = 1. But 1 + 1 + 1 = 0, and the extra rule rules such systems out: 1, 1 + 1, 1 + 1 + 1, … must never be 0.' },
      { prompt: 'Which of these is a number field?', options: ['The real numbers', 'The remainders after dividing by 2: 0 and 1, with 1 + 1 = 0', 'The remainders after dividing by 5', 'The integers'], correct: 0,
        explain: 'The remainders after dividing by 2 or by 5 satisfy the nine axioms, but there 1 + 1 = 0 or 1 + 1 + 1 + 1 + 1 = 0, which the extra rule rules out. The integers fail the multiplicative inverse axiom: 2 has no reciprocal.' }
    ] },
    'c11-rationals': { more: [
      { prompt: 'Does every number field contain a number that behaves like 1/3?', options: ['Yes: 1 + 1 + 1 is not 0, so the multiplicative inverse axiom gives it a reciprocal', 'No: only the rationals and the reals do', 'Only if the field contains √3', 'No: the axioms say nothing about fractions'], correct: 0,
        explain: 'In a number field 1 + 1 + 1 ≠ 0, so it has a reciprocal, and that reciprocal multiplies and adds exactly like 1/3.' },
      { prompt: 'Which number field is contained in every number field?', options: ['The rational numbers', 'The integers', 'The real numbers', 'The field {0, 1}'], correct: 0,
        explain: 'Every field contains a copy of the rationals, and the rationals form a field themselves. The integers are not a field, not every field contains √2, and {0, 1} has 1 + 1 = 0.' }
    ] },
    'c11-roots': { more: [
      { prompt: 'In which fields does <i>z</i>² − 2 = 0 have a solution?', options: ['Q, R and C', 'R and C, but not Q', 'Only C', 'Only Q'], correct: 1,
        explain: '<i>z</i> = ±√2 works in R and in C. But √2 is irrational, so no rational <i>z</i> works.' },
      { prompt: 'In which field does <i>z</i>² + 2<i>z</i> + 2 = 0 have a solution?', options: ['Both R and C', 'Only C', 'Only R', 'Neither'], correct: 1,
        explain: `<i>z</i>² + 2<i>z</i> + 2 = (<i>z</i> + 1)² + 1, which is at least 1 for every real <i>z</i>. In C, <i>z</i> = −1 ± ${II} works.` }
    ] },
    'p11-zero': { claim: 'α·0 = 0 for every α in a field <i>K</i>',
      slip: [3, ['1 = (α·0 + α·0)/(α·0)', 'divide both sides of α·0 = α·0 + α·0 by α·0 (multiplicative inverse)'], 'The multiplicative inverse axiom gives a reciprocal only to a nonzero number, and α·0 is the number we expect to be 0. Adding its negative (additive inverse) works for every number.'] },
    'p11-nodiv': { claim: 'if αβ = 0, then α = 0 or β = 0', fix: ['αγ = 1 for some γ', 'multiplicative inverse, since α ≠ 0'],
      about: 'Multiply by a reciprocal of α and regroup: β = (γα)β = γ(αβ) = γ·0 = 0. The last step uses α·0 = 0, proved before.' },
    'p11-unique': { claim: 'a field has only one zero',
      steps: [['0 + α = α and 0′ + α = α for every α', 'assumed: 0 and 0′ are both additive identities'], ['0′ = 0 + 0′', 'additive identity for 0, with α = 0′'], ['= 0′ + 0', 'commutativity of addition'], ['= 0', 'additive identity for 0′, with α = 0'], ['0′ = 0', 'the chain 0′ = 0 + 0′ = 0′ + 0 = 0']],
      about: 'Each zero is used once on the other: 0′ = 0 + 0′ = 0′ + 0 = 0.' },

    // ---------- §1.2 ----------
    'c12-homog': { more: [
      { prompt: `Every constant term of a system is 0, and ${x_(1)} = 3, ${x_(2)} = −1 is a solution. Which of these is a solution too?`, options: [`${x_(1)} = 6, ${x_(2)} = −2`, `${x_(1)} = 4, ${x_(2)} = 0`, `${x_(1)} = 3, ${x_(2)} = 1`, 'None: the solution is unique'], correct: 0,
        explain: 'Doubling every unknown doubles every left side, and twice 0 is 0. So every multiple of a solution is a solution.' },
      { prompt: 'Every constant term of a system is 0, and it has a solution other than all zeros. How many solutions does it have?', options: ['Infinitely many', 'Exactly two', 'One more than the number of unknowns'], correct: 0,
        explain: 'If <i>c</i> is a solution, so is <i>t</i><i>c</i> for every <i>t</i> in <i>K</i>: every left side is multiplied by <i>t</i>, and <i>t</i>·0 = 0. Different <i>t</i> give different solutions.' }
    ] },
    'c12-many': { more: [
      { prompt: 'Both (1, 2) and (3, 5) solve a system in two unknowns. Which of these must solve it too?', options: ['(5, 8)', '(4, 7)', '(2, 3)', '(3, 10)'], correct: 0,
        explain: `Every (1, 2) + <i>t</i>(2, 3) is a solution, whatever <i>t</i> is.${cases([
          ['<i>t</i> = 0, 1', '(1, 2) and (3, 5), the two you have'],
          ['<i>t</i> = 2', '(5, 8)'],
          ['(4, 7)', 'needs 1 + 2<i>t</i> = 4 and 2 + 3<i>t</i> = 7: <i>t</i> = 3/2 and 5/3 at once, so no <i>t</i> works']])}${rule('(4, 7) is the sum of the two, and a sum doubles every right-hand side.')}` },
      { prompt: 'Can a system of linear equations with real coefficients have exactly three solutions?', options: ['No: two different solutions already give infinitely many', 'Yes, if it has three equations', 'Yes, if it has three unknowns'], correct: 0,
        explain: 'With two different solutions, every point of the line through them is a solution too.' }
    ] },
    'c12-tall': { more: [
      { prompt: 'A system has fewer equations than unknowns. Can it be incompatible?', options: [`Yes, for example ${x_(1)} + ${x_(2)} + ${x_(3)} = 1, ${x_(1)} + ${x_(2)} + ${x_(3)} = 2`, 'No: there is always room for a solution', 'No: it must be indeterminate'], correct: 0,
        explain: 'Two equations that contradict each other make a system incompatible, however many unknowns it has.' },
      { prompt: 'A system has as many equations as unknowns. Must it be determinate?', options: [`No: for example ${x_(1)} + ${x_(2)} = 1, 2${x_(1)} + 2${x_(2)} = 2 has infinitely many solutions`, 'Yes, always', 'Yes, unless a coefficient is 0'], correct: 0,
        explain: 'The second equation is twice the first, so it adds no condition: one condition on two unknowns leaves a whole line of solutions.' }
    ] },
    'p12-many': { claim: 'a system with two different solutions has infinitely many',
      slip: [4, ['Different <i>t</i> give different solutions, even when c⁽¹⁾ = c⁽²⁾', '<i>K</i> is infinite'], 'When c⁽¹⁾ = c⁽²⁾ the difference is all zeros, and every <i>t</i> gives the same solution. That is why the two solutions must be different.'] },

    // ---------- §1.3 ----------
    'c13-count': { more: [3, 4, 6, 7].map(n => () => ({
      prompt: `How many terms does a determinant of order ${n} have?`,
      options: [fact(n), n * n, fact(n) / 2, 2 * fact(n)].map(String), correct: 0,
      explain: `A term picks a row for column 1 (${n} ways), then for column 2 (${n - 1} ways left), and so on: ${n}! = ${fact(n)}.`
    })) },
    'c13-adj': { more: [
      { prompt: 'You swap two numbers of a sequence with exactly one number between them. What can happen to the number of inversions?', options: ['It changes by 1 or by 3', 'It changes by exactly 1', 'It changes by exactly 2', 'It does not change'], correct: 0,
        explain: 'The swap is three neighbour swaps, each changing <i>N</i> by 1, so the change is odd and at most 3. From 1, 2, 3 to 3, 2, 1 it is 3; from 1, 3, 2 to 2, 3, 1 it is 1.' },
      { prompt: 'In 2, 4, 1, 3 you swap the two middle numbers. What happens to the number of inversions?', options: ['It goes down by 1, from 3 to 2', 'It goes up by 1, from 3 to 4', 'It goes down by 2, from 3 to 1', 'It does not change'], correct: 0,
        explain: '2, 4, 1, 3 has the inversions (2, 1), (4, 1), (4, 3). After the swap, 2, 1, 4, 3 has (2, 1), (4, 3). Only the pair 4, 1 changed.' }
    ] },
    'c13-diag': { more: [
      { prompt: `With what sign does ${a(1, 2)}${a(2, 1)}${a(3, 3)} appear in a determinant of order 3?`, options: ['−', '+', 'It depends on the entries'], correct: 0,
        explain: `In column order the factors are ${a(2, 1)}${a(1, 2)}${a(3, 3)}, so the rows read 2, 1, 3: one inversion, sign −.` },
      { prompt: `A determinant of order 2 has the terms ${a(1, 1)}${a(2, 2)} and ${a(1, 2)}${a(2, 1)}. With which signs?`, options: ['+ and −', '− and +', 'Both +', 'Both −'], correct: 0,
        explain: `${a(1, 1)}${a(2, 2)} has rows 1, 2 in column order: no inversion, +. ${a(1, 2)}${a(2, 1)} in column order is ${a(2, 1)}${a(1, 2)}, rows 2, 1: one inversion, −. So the determinant is ${a(1, 1)}${a(2, 2)} − ${a(1, 2)}${a(2, 1)}.` }
    ] },
    'c13-zero': { more: [
      { prompt: 'Every element of column 3 is 0. What is the determinant?', options: ['0, because every term contains an element of column 3', 'It depends on the other columns', '0, but only when the order is at least 4'], correct: 0,
        explain: 'Each term takes exactly one element from every column, column 3 included. So every term has a factor 0.' },
      { prompt: `In row 1 only one element is nonzero, ${a(1, 2)}. Which terms can be nonzero?`, options: [`Only those that contain ${a(1, 2)}`, 'All of them', 'Only the principal-diagonal term', 'None of them'], correct: 0,
        explain: `Each term contains exactly one element of row 1. If that element is not ${a(1, 2)}, it is 0, and so is the term.` }
    ] },
    'p13-slope': { claim: 'the two sign rules, inversions and negative-slope segments, always agree',
      slip: [2, ['Their segment has negative slope ⇔ α<sub><i>j</i></sub> &gt; α<sub><i>i</i></sub>', 'negative slope: the right end is lower'], 'A segment has negative slope when its right end is higher, in a row with a smaller number. A lower right end means α<sub><i>j</i></sub> &gt; α<sub><i>i</i></sub>, which is no inversion.'] },
    'p13-anti': { alts: [[0, 1, 2, 3, 4], [0, 1, 3, 2, 4], [0, 3, 1, 2, 4], [3, 0, 1, 2, 4]], claim: `the term ${a(1, '<i>n</i>')}<i>a</i><sub>2,<i>n</i>−1</sub>⋯${a('<i>n</i>', 1)} has the sign (−1)<sup><i>n</i>(<i>n</i>−1)/2</sup>`,
      fix: ['<i>n</i> numbers make <i>n</i>(<i>n</i> − 1)/2 pairs', '<i>n</i> choices, then <i>n</i> − 1, and each pair counted twice'],
      about: 'In column order the rows of the anti-diagonal run backwards, so every one of the <i>n</i>(<i>n</i> − 1)/2 pairs is an inversion.' },
    'p13-adj': { alts: [[0, 1, 2, 3, 4], [0, 1, 3, 2, 4], [0, 3, 1, 2, 4], [3, 0, 1, 2, 4]], claim: 'swapping two neighbours α<sub><i>k</i></sub>, α<sub><i>k</i>+1</sub> changes <i>N</i> by exactly 1',
      steps: [['(α<sub><i>p</i></sub>, α<sub><i>q</i></sub>) is any pair other than (α<sub><i>k</i></sub>, α<sub><i>k</i>+1</sub>)', 'take a pair'], ['(α<sub><i>p</i></sub>, α<sub><i>q</i></sub>) keeps its order', 'the swap moves only α<sub><i>k</i></sub> and α<sub><i>k</i>+1</sub>, and as neighbours they pass no other number'], ['(α<sub><i>p</i></sub>, α<sub><i>q</i></sub>) is an inversion after the swap ⇔ it was one before', 'it kept its order'], ['(α<sub><i>k</i></sub>, α<sub><i>k</i>+1</sub>) is an inversion after the swap ⇔ it was not one before', 'the swap reverses this pair'], ['<i>N</i> changes by exactly 1, up or down', 'only the swapped pair changed']],
      slip: [1, ['(α<sub><i>p</i></sub>, α<sub><i>q</i></sub>) keeps its order', 'the swap moves only two numbers, neighbours or not'], 'Neighbours matter. Swapping 1 and 3 in 1, 2, 3 also changes the order of 2 with each of them, because the two pass over it.'],
      about: 'All the other pairs count the same before and after. The one swapped pair flips between inversion and not.' },

    // ---------- §1.4 ----------
    'c14-transpose': { more: [
      { prompt: 'A determinant of order 3 equals 5. You write its rows in reverse order: row 3, row 2, row 1. What does it equal now?', options: ['−5', '5', '1/5', '15'], correct: 0,
        explain: 'Reversing three rows swaps rows 1 and 3 and leaves row 2 in place: one swap, so the sign flips.' },
      { prompt: 'Why does every property of a determinant’s columns also hold for its rows?', options: ['Transposing keeps the value and turns rows into columns', 'Because a determinant is symmetric', 'It does not: the linear property is only for columns', 'Because rows and columns have the same length'], correct: 0,
        explain: 'The transpose has the same value. Apply a column property to the transpose and you get the row property.' }
    ] },
    'c14-whole': { more: [[2, 2, 5], [3, 2, 2], [2, 4, 3], [3, 3, 2]].map(([k, n, v]) => () => ({
      prompt: `A determinant of order ${n} equals ${v}. You multiply every element by ${k}. What does it equal now?`,
      options: [k ** n * v, k * v, k ** (n + 1) * v, k ** n + v].map(String), correct: 0,
      explain: `Multiplying every element by ${k} multiplies each of the ${n} rows by ${k}, and each row’s factor comes out separately: ${k}<sup>${n}</sup>·${v} = ${k ** n * v}.`
    })) },
    'c14-which': { more: [
      { prompt: 'Which of these changes only the sign of the determinant?', options: ['Swap columns 2 and 4', 'Multiply column 2 by −1 and column 4 by −1', 'Add column 4 to column 2', 'Transpose it'], correct: 0,
        explain: 'A swap flips the sign. Two factors −1 cancel, adding a column changes nothing, and transposing keeps the value.' },
      { prompt: 'For a determinant of order 3, which of these multiplies it by exactly 3?', options: ['Multiply row 2 by 3', 'Multiply every element by 3', 'Add 3 times row 1 to row 2', 'Swap rows 1 and 2 three times'], correct: 0,
        explain: 'A factor of one row comes out once. Multiplying every element multiplies by 3³ = 27, adding a multiple of a row changes nothing, and three swaps flip the sign.' }
    ] },
    'c14-sum': { more: [
      { prompt: 'For a matrix <i>A</i> of order 3 and a number λ, what is det(λ<i>A</i>)?', options: ['λ³ det <i>A</i>', 'λ det <i>A</i>, by the linear property', '3λ det <i>A</i>', 'λ + det <i>A</i>'], correct: 0,
        explain: 'λ<i>A</i> multiplies each of the three columns by λ, and each factor comes out separately.' },
      { prompt: `<i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i> + <i>b<sub>ij</sub></i>) is the determinant with <i>a<sub>ij</sub></i> + <i>b<sub>ij</sub></i> in column <i>j</i> and the other columns fixed. Which is true?`, options: ['It is <i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i>) + <i>D<sub>j</sub></i>(<i>b<sub>ij</sub></i>)', 'It is <i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i>) · <i>D<sub>j</sub></i>(<i>b<sub>ij</sub></i>)', 'It is 2<i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i>)', 'It is <i>D<sub>j</sub></i>(<i>a<sub>ij</sub></i>)'], correct: 0,
        explain: 'Each term contains exactly one element of column <i>j</i>, so each term splits into two, one for each determinant. That is the linear property.' }
    ] },
    'p14-swap': { claim: 'swapping any two columns changes the sign of a determinant',
      slip: [3, ['The old column <i>k</i>, now in place <i>k</i> − 1, reaches place <i>j</i> in <i>m</i> + 1 neighbour swaps', 'move it left one place at a time'], 'After column <i>j</i> has passed it, the old column <i>k</i> has only the <i>m</i> middle columns between it and place <i>j</i>: <i>m</i> swaps. With <i>m</i> + 1 the total would be even, and the next line could not follow.'] },
    'p14-equal': { claim: 'a determinant <i>D</i> with two equal columns is 0',
      steps: [['Columns <i>j</i> and <i>k</i> of <i>D</i> are equal', 'assumed'], ['Swapping them gives <i>D</i> again', 'every element stays where it was'], ['Swapping them gives −<i>D</i>', 'a column swap changes the sign'], ['<i>D</i> = −<i>D</i>, so 2<i>D</i> = 0', 'one swap gives both, so they are equal'], ['<i>D</i> = 0', '2 ≠ 0 in a number field']],
      slip: [4, ['<i>D</i> = 0', 'in every system of numbers, even one where 1 + 1 = 0'], 'Going from 2<i>D</i> = 0 to <i>D</i> = 0 needs 2 ≠ 0, which is exactly what the extra rule, 1 + 1 ≠ 0, gives. Where 1 + 1 = 0, every number equals its own negative.'],
      about: 'The same determinant is both <i>D</i> and −<i>D</i>, and only 0 is its own negative.' },
    'p14-add': { alts: [[0, 1, 2, 3, 4], [0, 1, 3, 2, 4]], claim: 'adding λ times column <i>k</i> to column <i>j</i> leaves the determinant unchanged',
      fix: ['<i>D<sub>j</sub></i>(<i>a<sub>ik</sub></i>) = 0', 'its column <i>j</i> is a copy of column <i>k</i>'],
      about: 'Split the new column with the linear property: one part is the old determinant, the other has two equal columns and vanishes.' },

    // ---------- §1.5 ----------
    'c15-alien': { more: [
      { prompt: 'Multiply each element of column 2 by its own cofactor, and add up. What do you get?', options: ['The determinant', '0', 'Minus the determinant', `The minor ${Mij(2, 2)}`], correct: 0,
        explain: 'That is the expansion along column 2.' },
      { prompt: `For a determinant of order 3, what is ${a(1, 1)}${Aij(3, 1)} + ${a(1, 2)}${Aij(3, 2)} + ${a(1, 3)}${Aij(3, 3)}?`, options: ['0', '<i>D</i>', '−<i>D</i>', `${a(1, 1)}${a(2, 2)}${a(3, 3)}`], correct: 0,
        explain: 'Elements of row 1 with the cofactors of row 3: the expansion along row 3 of a determinant whose row 3 is a copy of row 1. It has two equal rows, so it is 0.' }
    ] },
    'c15-six': { more: [[4, 8], [5, 10], [6, 12]].map(([n, w]) => () => ({
      prompt: `In how many ways can you expand a determinant of order ${n} along a single row or column?`,
      options: [w, n, n * n, fact(n)].map(String), correct: 0,
      explain: `${n} rows and ${n} columns, and every one of them gives the same value.`
    })).concat([
      { prompt: 'Expanding a determinant along row 2 gives 7. What does expanding it along column 3 give?', options: ['7', '−7', 'It depends on the elements', '0'], correct: 0,
        explain: 'Every row and every column expands to the same number: the determinant.' }
    ]) },
    'c15-own': { more: [
      { prompt: `Does the cofactor ${Aij('<i>i</i>', '<i>j</i>')} depend on the element ${a('<i>i</i>', '<i>j</i>')} itself?`, options: ['No: row <i>i</i> and column <i>j</i> are crossed out', `Yes: it is ${a('<i>i</i>', '<i>j</i>')} times the minor`, `Only on whether ${a('<i>i</i>', '<i>j</i>')} is positive or negative`, 'Only when <i>i</i> = <i>j</i>'], correct: 0,
        explain: `${Aij('<i>i</i>', '<i>j</i>')} = ±${Mij('<i>i</i>', '<i>j</i>')}, made from what is left after crossing out row <i>i</i> and column <i>j</i>, and ${a('<i>i</i>', '<i>j</i>')} is in both. The ± comes from the place (<i>i</i>, <i>j</i>), not from the element.` },
      { prompt: 'You change every element of row 2. Which cofactors are sure to stay the same?', options: [`${Aij(2, 1)}, ${Aij(2, 2)}, …: the cofactors of row 2`, 'None of them', 'The cofactors of row 1', `Only ${Aij(2, 2)}`], correct: 0,
        explain: 'A cofactor of row 2 crosses out row 2, so it never sees the elements you changed. Every other cofactor keeps part of row 2.' }
    ] },
    'p15-sign': { claim: `${Aij('<i>i</i>', '<i>j</i>')} = (−1)<sup><i>i</i>+<i>j</i></sup>${Mij('<i>i</i>', '<i>j</i>')}`,
      slip: [1, [`${Aij(1, 1)} = −${Mij(1, 1)}`, `${a(1, 1)} makes a negative-slope segment with every other factor`], `${a(1, 1)} sits in the top-left corner: every other factor is lower and to the right, so no segment from it has negative slope. No sign changes, and ${Aij(1, 1)} = ${Mij(1, 1)}.`] },
    'p15-alien': { claim: `<i>a</i><sub>1<i>k</i></sub>${Aij(1, '<i>j</i>')} + ⋯ + <i>a</i><sub><i>nk</i></sub>${Aij('<i>n</i>', '<i>j</i>')} = 0 for <i>k</i> ≠ <i>j</i>`,
      steps: [[`<i>D</i> = <i>a</i><sub>1<i>j</i></sub>${Aij(1, '<i>j</i>')} + ⋯ + <i>a<sub>nj</sub></i>${Aij('<i>n</i>', '<i>j</i>')}`, 'expand along column <i>j</i>'], ['No cofactor in this expansion uses column <i>j</i>', `${Aij('<i>i</i>', '<i>j</i>')} is ± the minor without row <i>i</i> and column <i>j</i>`], ['The expansion stays true whatever numbers stand in column <i>j</i>', 'they appear only as the <i>a</i>’s on the right'], ['With column <i>k</i> copied into column <i>j</i>, the left side of the expansion is 0', 'two equal columns'], [`<i>a</i><sub>1<i>k</i></sub>${Aij(1, '<i>j</i>')} + ⋯ + <i>a</i><sub><i>nk</i></sub>${Aij('<i>n</i>', '<i>j</i>')} = 0`, 'the right side of the expansion after the copy']],
      slip: [1, ['Every cofactor in the expansion uses every column, column <i>j</i> included', 'cofactors come from the whole determinant'], `A cofactor ${Aij('<i>i</i>', '<i>j</i>')} is ± the minor left after crossing out row <i>i</i> and column <i>j</i>, so it never sees column <i>j</i>. The whole proof rests on that.`],
      about: 'The identity holds whatever sits in column <i>j</i>; choosing a copy of column <i>k</i> makes the determinant vanish.' },
    'p15-tri': { claim: 'a triangular determinant, with zeros above the diagonal, is the product of its diagonal',
      fix: [`<i>D<sub>n</sub></i> = ${a(1, 1)}<i>D</i><sub><i>n</i>−1</sub>`, `${Aij(1, 1)} = ${Mij(1, 1)}: its sign is (−1)<sup>1+1</sup> = +1`],
      about: 'Expand along the first row again and again: each time only the corner element is left, and a corner cofactor is just its minor.' },

    // ---------- §1.6 ----------
    'c16-pivot': { more: [
      { prompt: 'You will clear column 1 of the rows (4, 2, 7), (2, 5, 1), (−1, 3, 0), using one of them as the pivot row and whole numbers only. Which row?', options: ['Row 3, whose first element is −1', 'Row 1, whose first element is largest', 'Row 2, because 2 divides 4', 'Any of them'], correct: 0,
        explain: 'With −1 as pivot you add 4 times row 3 to row 1 and 2 times row 3 to row 2: whole numbers. With 2 as pivot you could clear the 4, but clearing the −1 would need 1/2.' },
      { prompt: 'No element of a column is 1 or −1, but two of them are 3 and 2. How can you get a whole-number pivot?', options: ['Subtract the row with the 2 from the row with the 3: a 1 appears, and the determinant does not change', 'Divide the row with the 3 by 3', 'Swap the two rows', 'You can’t: fractions are unavoidable'], correct: 0,
        explain: 'Adding a multiple of one row to another never changes the determinant, and 3 − 2 = 1. Dividing a row brings fractions and divides the determinant; a swap only moves the elements.' }
    ] },
    'c16-work': { more: [[4, 'four', 24, 6], [6, 'six', 720, 120]].map(([n, word, all, left]) => () => ({
      prompt: `A determinant of order ${n} has ${all} terms. After clearing one column down to a single element, how many terms are left to work out?`,
      options: [`${left}: one determinant of order ${n - 1}`, `${all}: the value did not change, so neither did the work`, String(all - left), `${n} determinants of order ${n - 1}, so ${all}`], correct: 0,
      explain: `Expanding along the cleared column leaves one element times its cofactor: a determinant of order ${n - 1}, with ${n - 1}! = ${left} terms.`
    })) },
    'p16-method': { claim: 'clearing a column, then expanding, turns a determinant of order <i>n</i> into one of order <i>n</i> − 1',
      slip: [1, [`Column <i>j</i> becomes column <i>j</i> − λ·column <i>k</i>, with λ = ${a('<i>i</i>', '<i>k</i>')}/${a('<i>i</i>', '<i>j</i>')}`, `for another nonzero ${a('<i>i</i>', '<i>j</i>')} in row <i>i</i>`], `The new element in row <i>i</i>, column <i>j</i> is ${a('<i>i</i>', '<i>j</i>')} − λ${a('<i>i</i>', '<i>k</i>')}, which is 0 only for λ = ${a('<i>i</i>', '<i>j</i>')}/${a('<i>i</i>', '<i>k</i>')}. Upside down, it stays nonzero.`] },
    'p16-slip': { also: [
      { lines: [['After R2 + 3·R5 and R4 − 4·R5, <i>D</i> is unchanged', 'adding multiples of one row to another'], ['Column 3 has one nonzero element, −1, in row 5', 'the two Moves cleared the rest of it'], [`<i>D</i> = (−1)<sup>5+3</sup>·(−1)·<i>M</i><sub>53</sub> = <i>M</i><sub>53</sub>`, 'expand along column 3'], ['After R1 + 2·R2, <i>M</i><sub>53</sub> is unchanged', 'adding a multiple of one row to another'], ['The common factor 2 of one row comes out in front of <i>M</i><sub>53</sub>', 'a common factor comes out in front']], wrong: 2,
        explain: '(−1)<sup>5+3</sup> = +1, and the element itself is −1, so <i>D</i> = −<i>M</i><sub>53</sub>.' },
      { lines: [['After R2 + 3·R5 and R4 − 4·R5, <i>D</i> is multiplied by 3·4 = 12', 'each Move multiplies by its factor'], ['Column 3 has one nonzero element, −1, in row 5', 'the two Moves cleared the rest of it'], [`<i>D</i> = (−1)<sup>5+3</sup>·(−1)·<i>M</i><sub>53</sub> = −<i>M</i><sub>53</sub>`, 'expand along column 3'], ['After R1 + 2·R2, <i>M</i><sub>53</sub> is unchanged', 'adding a multiple of one row to another'], ['The common factor 2 of one row comes out in front of <i>M</i><sub>53</sub>', 'a common factor comes out in front']], wrong: 0,
        explain: 'Adding a multiple of one row to another never changes the determinant, whatever the multiple. Only multiplying a row by a number does.' }
    ] },

    // ---------- §1.7 ----------
    'c17-homog': { more: [
      { prompt: 'A square system has <i>D</i> ≠ 0. Can it be incompatible?', options: ['No: Cramer’s rule gives a solution, and it is the only one', 'Yes, if the right-hand sides are large', 'Yes, if some right-hand side is 0', 'Only for more than three unknowns'], correct: 0,
        explain: 'With <i>D</i> ≠ 0, <i>x<sub>j</sub></i> = <i>D<sub>j</sub></i>/<i>D</i> always solves the system, and no other numbers do.' },
      { prompt: 'A square system has <i>D</i> ≠ 0, and only <i>b</i><sub>1</sub> is nonzero. What is <i>x<sub>j</sub></i>?', options: [`<i>b</i><sub>1</sub>${Aij(1, '<i>j</i>')}/<i>D</i>`, '<i>b</i><sub>1</sub>/<i>D</i>', `<i>b</i><sub>1</sub>${Aij('<i>j</i>', 1)}/<i>D</i>`, '0'], correct: 0,
        explain: `Expand <i>D<sub>j</sub></i> along its column <i>j</i>, the column of <i>b</i>’s: only <i>b</i><sub>1</sub> is nonzero, so <i>D<sub>j</sub></i> = <i>b</i><sub>1</sub>${Aij(1, '<i>j</i>')}.` }
    ] },
    'c17-scale': { more: [
      { prompt: 'In a square system of order <i>n</i> with <i>D</i> ≠ 0, every coefficient is doubled and the right-hand sides stay. What happens to the solution?', options: ['Every <i>x<sub>j</sub></i> is halved', 'Nothing changes', 'Every <i>x<sub>j</sub></i> is doubled', 'Every <i>x<sub>j</sub></i> is divided by 2<sup><i>n</i></sup>'], correct: 0,
        explain: '<i>D</i> gets <i>n</i> doubled columns, so it is multiplied by 2<sup><i>n</i></sup>. Each <i>D<sub>j</sub></i> keeps the column of <i>b</i>’s, so only <i>n</i> − 1 columns double: 2<sup><i>n</i>−1</sup>. The quotient halves.' },
      { prompt: 'In a square system with <i>D</i> ≠ 0, you swap equations 1 and 2. What happens to the solution?', options: ['Nothing: the same numbers solve it', 'Every <i>x<sub>j</sub></i> changes sign', `${x_(1)} and ${x_(2)} swap`, 'It may stop existing'], correct: 0,
        explain: 'Swapping two rows multiplies <i>D</i> and every <i>D<sub>j</sub></i> by −1, so the quotients stay. And of course the equations themselves are the same.' }
    ] },
    'c17-vector': { more: [
      { prompt: `<div class="sys"><div>${x_(1)} + ${x_(2)} = 3${bi} + ${bj}</div><div>${x_(1)} − ${x_(2)} = ${bi} − ${bj}</div></div>The right-hand sides are vectors. What is ${x_(1)}?`, options: [`2${bi}`, `${bi} + ${bj}`, `4${bi}`, `2${bi} − 2${bj}`], correct: 0,
        explain: `Cramer’s rule works with vectors too. <i>D</i> = −2 and <i>D</i><sub>1</sub> = −(3${bi} + ${bj}) − (${bi} − ${bj}) = −4${bi}, so ${x_(1)} = 2${bi} (and ${x_(2)} = ${bi} + ${bj}).` },
      { prompt: `<div class="sys"><div>${x_(1)} + ${x_(2)} = 2${bi}</div><div>${x_(2)} = ${bj}</div></div>The right-hand sides are vectors. What is ${x_(1)}?`, options: [`2${bi} − ${bj}`, `2${bi}`, `2${bi} + ${bj}`, `${bj} − 2${bi}`], correct: 0,
        explain: `<i>D</i> = 1 and <i>D</i><sub>1</sub> = 2${bi}·1 − ${bj}·1 = 2${bi} − ${bj}. Or simply: ${x_(1)} = 2${bi} − ${x_(2)}.` }
    ] },
    'p17-unique': { alts: [[0, 1, 2, 3, 4], [0, 1, 3, 2, 4]], claim: `a solution must have <i>c</i><sub>1</sub> = ${Dj(1)}/<i>D</i>`,
      slip: [3, ['The coefficient of every other <i>c<sub>j</sub></i> is <i>D</i> as well', 'the same expansion'], `For <i>j</i> ≠ 1 the coefficient is ${a(1, '<i>j</i>')}${Aij(1, 1)} + ⋯ + ${a('<i>n</i>', '<i>j</i>')}${Aij('<i>n</i>', 1)}: column <i>j</i> with the cofactors of column 1. Another column’s cofactors give 0, not <i>D</i>.`] },
    'p17-exists': { claim: 'the numbers <i>c<sub>j</sub></i> = <i>D<sub>j</sub></i>/<i>D</i> really solve the system',
      steps: [['The left side of equation <i>i</i> = Σ<sub><i>j</i></sub> <i>a<sub>ij</sub></i><i>D<sub>j</sub></i>/<i>D</i>', 'put in <i>c<sub>j</sub></i> = <i>D<sub>j</sub></i>/<i>D</i>'], [`= (1/<i>D</i>) Σ<sub><i>j</i></sub> <i>a<sub>ij</sub></i>(<i>b</i><sub>1</sub>${Aij(1, '<i>j</i>')} + ⋯ + <i>b<sub>n</sub></i>${Aij('<i>n</i>', '<i>j</i>')})`, 'expand each <i>D<sub>j</sub></i> along its column <i>j</i>, the column of <i>b</i>’s'], [`= (1/<i>D</i>) Σ<sub><i>m</i></sub> <i>b<sub>m</sub></i>(${a('<i>i</i>', 1)}${Aij('<i>m</i>', 1)} + ⋯ + ${a('<i>i</i>', '<i>n</i>')}${Aij('<i>m</i>', '<i>n</i>')})`, 'group by the <i>b</i>’s'], ['The bracket is <i>D</i> for <i>m</i> = <i>i</i>, and 0 for <i>m</i> ≠ <i>i</i>', 'row <i>i</i> with its own cofactors, or with another row’s'], ['The left side of equation <i>i</i> = <i>b<sub>i</sub></i>, so equation <i>i</i> holds', 'only <i>m</i> = <i>i</i> is left: (1/<i>D</i>)·<i>b<sub>i</sub></i>·<i>D</i>']],
      slip: [3, ['The bracket is <i>D</i> for every <i>m</i>', 'each bracket is an expansion of <i>D</i>'], 'Only for <i>m</i> = <i>i</i> do the elements and the cofactors come from the same row. For <i>m</i> ≠ <i>i</i> the bracket is a sum with another row’s cofactors, which is 0.'],
      about: 'Uniqueness alone doesn’t give existence: the substitution does. The same cofactor sums appear, and they give <i>D</i> or 0.' },

    // ---------- §1.8 ----------
    'c18-k1': { more: [
      { prompt: 'What does Laplace’s theorem say when you fix all <i>n</i> rows (<i>k</i> = <i>n</i>)?', options: ['<i>D</i> = <i>D</i>: the only minor is <i>D</i> itself, and its cofactor is 1', '<i>D</i> = 0', 'The expansion along the first row', 'Nothing: <i>k</i> must be less than <i>n</i>'], correct: 0,
        explain: 'Choosing all <i>n</i> columns gives one minor, <i>D</i>. Nothing is left for the complementary minor, which counts as 1, and the sign exponent 2(1 + ⋯ + <i>n</i>) is even.' },
      { prompt: 'Fix rows 1 and 2 of a determinant of order 4. Of their minors, only the one in columns 1 and 2 is nonzero. What is <i>D</i>?', options: ['That minor times its complementary minor', 'That minor times minus its complementary minor', '0', 'The sum of all six minors'], correct: 0,
        explain: 'Laplace’s sum has one nonzero product. The sign of the cofactor is (−1)<sup>1+2+1+2</sup> = +1.' }
    ] },
    'c18-count': { more: [[4, 2], [5, 2], [5, 3], [6, 2], [6, 3], [6, 4]].filter(([n, k]) => !(n === 4 && k === 2)).map(([n, k]) => () => ({
      prompt: `Expanding a determinant of order ${n} along ${k} of its rows by Laplace’s theorem, how many products “minor × cofactor” are in the sum?`,
      options: [binom(n, k), n, fact(n) / fact(n - k), n * n].map(String), correct: 0,
      explain: `One product for each way to choose ${k} of the ${n} columns: ${binom(n, k)}.`
    })) },
    'c18-alien': { more: [
      { prompt: 'Fix rows 1 and 2 of a determinant of order 4. Multiply each of their minors by its own cofactor, and add up. What do you get?', options: ['<i>D</i>', '0', '−<i>D</i>', '<i>D</i>²'], correct: 0,
        explain: 'That is Laplace’s theorem itself, expanding along rows 1 and 2.' },
      { prompt: 'Can you fix two columns instead of two rows in Laplace’s theorem?', options: ['Yes: transposing turns columns into rows and keeps <i>D</i>', 'No: it is only for rows', 'Only for two neighbouring columns', 'Only when the order is even'], correct: 0,
        explain: 'Apply the theorem to the transpose: its rows are your columns, and its value is <i>D</i>.' }
    ] },
    'p18-laplace': { claim: 'fixing <i>k</i> rows, <i>D</i> is the sum of their minors times their cofactors (Laplace’s theorem)',
      slip: [1, ['A term’s sign = minus its sign in <i>M</i><sub>1</sub> × its sign in <i>M</i><sub>2</sub>', 'a negative-slope segment joins every element of <i>M</i><sub>1</sub> to every element of <i>M</i><sub>2</sub>'], 'Every element of <i>M</i><sub>2</sub> is lower and to the right of every element of <i>M</i><sub>1</sub>, so no segment between them has negative slope. The signs simply multiply.'] },
    'p18-quasi': { claim: 'a quasi-triangular determinant, with zeros in the first <i>k</i> rows and last <i>n</i> − <i>k</i> columns, is the top-left determinant times the bottom-right one',
      fix: ['<i>A</i> = the bottom-right determinant', 'its sign is (−1)<sup>(1 + ⋯ + <i>k</i>) + (1 + ⋯ + <i>k</i>)</sup> = +1, an even exponent'],
      about: 'Laplace along the first <i>k</i> rows leaves a single product, and the exponent of its sign is twice 1 + ⋯ + <i>k</i>.' },

    // ---------- §1.9 ----------
    'c19-zero': { more: [
      { prompt: 'A set of columns includes two equal columns. Are the columns linearly dependent?', options: ['Yes, always', 'No, never', 'Only if the two columns are zero', 'Only if there are more columns than rows'], correct: 0,
        explain: 'Give one of them the coefficient 1, the other −1, and every other column 0. That combination is the zero column.' },
      { prompt: 'Are the columns (1, 2, 3) and (2, 4, 7) linearly dependent?', options: ['No: neither is a multiple of the other', 'Yes: the second is about twice the first', 'Yes: any two columns are', 'Only over the rationals'], correct: 0,
        explain: 'Two columns are dependent exactly when one is a multiple of the other. Twice (1, 2, 3) is (2, 4, 6), which misses in the last place, and no other multiple fits the first place.' }
    ] },
    'c19-rows': { more: [
      { prompt: 'The rows of a determinant are linearly independent. What can you say about it?', options: ['It is not 0', 'It is 0', 'It is 1', 'Nothing'], correct: 0,
        explain: 'A determinant is 0 exactly when its rows are linearly dependent. Independent rows mean <i>D</i> ≠ 0.' },
      { prompt: 'In a determinant of order 3, row 3 = row 1 + 2·row 2. What is it?', options: ['0', 'It depends on rows 1 and 2', 'Twice something', 'It can’t be found without numbers'], correct: 0,
        explain: 'Subtract row 1 and twice row 2 from row 3: the determinant does not change, and row 3 becomes all zeros.' }
    ] },
    'c19-rank': { more: [
      { prompt: 'A matrix with 3 rows and 5 columns has a nonzero minor of order 3. What is its rank?', options: ['3', '5', 'At least 3, perhaps more', '2'], correct: 0,
        explain: 'With only 3 rows there are no minors of order 4. So the largest order of a nonzero minor is 3.' },
      { prompt: 'A matrix is not all zeros, but every minor of order 2 is 0. What is its rank?', options: ['1', '0', '2', 'It depends on its size'], correct: 0,
        explain: 'A nonzero element is a nonzero minor of order 1, and every minor of order 2 vanishes.' }
    ] },
    'p19-combo': { claim: 'if one column of <i>D</i> is a linear combination of the others, then <i>D</i> = 0',
      slip: [1, ['After column <i>q</i> − λ<sub><i>j</i></sub>·column <i>j</i>, <i>D</i> is multiplied by λ<sub><i>j</i></sub>', 'subtracting a multiple of another column'], 'Adding or subtracting a multiple of another column never changes a determinant. Only multiplying a column itself by a number does.'] },
    'p19-converse': { claim: 'if <i>D</i> = 0, one of its columns is a linear combination of the others',
      steps: [['<i>D</i> = 0 has order <i>n</i>, and a basis minor of its matrix has order <i>r</i>', 'assumed'], ['<i>r</i> &lt; <i>n</i>', 'the only minor of order <i>n</i> is <i>D</i> itself, and it is 0'], ['Some column lies outside the basis minor', 'its <i>r</i> columns can’t cover all <i>n</i>'], ['That column is a linear combination of the basis columns', 'the basis minor theorem'], ['That column is a combination of all the others', 'give every other column the coefficient 0']],
      slip: [2, ['Some column is all zeros', 'its <i>r</i> columns can’t cover all <i>n</i>'], 'A determinant can be 0 with no zero column, for example with two equal columns. What <i>r</i> &lt; <i>n</i> gives is a column outside the basis minor.'],
      about: 'The basis minor theorem makes every column a combination of the basis columns; with <i>r</i> &lt; <i>n</i> there is a column outside them.' },
    'p19-every': { claim: 'if λ<sub>1</sub><i>A</i><sub>1</sub> + ⋯ + λ<sub><i>m</i></sub><i>A<sub>m</sub></i> = 0 with λ<sub><i>m</i></sub> ≠ 0, then <i>A<sub>m</sub></i> is a combination of the others',
      fix: ['<i>A<sub>m</sub></i>, a column whose coefficient is not 0, is a combination of the others', 'divide by its coefficient, allowed since it is not 0'],
      about: 'Solve for a column whose coefficient is not 0: only that division is allowed.' },
    // ---------- §2.1–§2.3 ----------
    'c21-one-zero': { more: [
      { prompt: `Why does each vector ${bv('x')} have only one negative?`, options: [`If ${bv('x')} + ${bv('y')} = ${ZV} and ${bv('x')} + ${bv('z')} = ${ZV}, then ${bv('y')} = ${bv('y')} + (${bv('x')} + ${bv('z')}) = (${bv('y')} + ${bv('x')}) + ${bv('z')} = ${bv('z')} (additive identity, associativity, commutativity)`, 'The additive inverse axiom says there is exactly one', `Because (−1)·${bv('x')} is the only vector with a minus sign`, 'It can have two in a space of functions'], correct: 0,
        explain: 'Add the two candidates to each other through ' + bv('x') + '. The additive inverse axiom only says a negative exists; that there is one has to be proved.' },
      { prompt: `${bv('x')} + ${bv('z')} = ${bv('x')} for one vector ${bv('x')}. Must ${bv('z')} be the zero vector?`, options: [`Yes: add −${bv('x')} to both sides (additive inverse), and ${bv('z')} = ${ZV}`, `Only if ${bv('x')} = ${ZV}`, `No: ${bv('z')} only acts as zero for that one ${bv('x')}`, `Only in <i>K</i><sub><i>n</i></sub>`], correct: 0,
        explain: `(−${bv('x')}) + (${bv('x')} + ${bv('z')}) = (−${bv('x')}) + ${bv('x')}, and associativity (grouping) turns the left side into ${ZV} + ${bv('z')} = ${bv('z')}, the right into ${ZV}.` }
    ] },
    'c21-not-closed': { more: [
      { prompt: 'Why are the polynomials of degree exactly 2 not a linear space?', options: ['<i>x</i>² + <i>x</i> and −<i>x</i>² are in it, but their sum <i>x</i> has degree 1', 'Polynomials can’t be added', 'Multiplying by 2 doubles the degree', 'The sum of two of them depends on the order they are added in'], correct: 0,
        explain: 'Sums can lose the top power, so they leave the set. The zero polynomial is missing too.' },
      { prompt: `Why are the rows of R<sub>2</sub> with ${X(0)} ≥ 0 and ${X(1)} ≥ 0 not a linear space?`, options: ['(1, 1) is in it, but (−1)·(1, 1) = (−1, −1) is not', 'The zero vector is missing', 'A sum of two such rows can have a negative entry', 'Multiplying by α and then by β differs from multiplying by αβ'], correct: 0,
        explain: 'Sums stay in, and (0, 0) is there, but multiplying by a negative number leaves the set, so no row but (0, 0) has a negative in it (additive inverse).' }
    ] },
    'c21-functions': { more: [
      { prompt: 'In the space of real functions on [0, 1], what is the negative of the function <i>f</i>(<i>t</i>) = <i>t</i>²?', options: ['The function −<i>t</i>²', 'The function 1/<i>t</i>²', 'The number −1', 'The function <i>t</i>² − 1'], correct: 0,
        explain: '<i>t</i>² + (−<i>t</i>²) = 0 at every point, the zero function. A negative is about adding, not dividing.' },
      { prompt: 'The polynomials of degree at most 2 form a linear space. Which vector is 2·(1 + <i>x</i>) − (<i>x</i> + <i>x</i>²)?', options: ['2 + <i>x</i> − <i>x</i>²', '2 + 3<i>x</i> + <i>x</i>²', '2 − <i>x</i>²', '1 + <i>x</i> − <i>x</i>²'], correct: 0,
        explain: '2 + 2<i>x</i> − <i>x</i> − <i>x</i>² = 2 + <i>x</i> − <i>x</i>²: polynomials add coefficient by coefficient, like rows.' }
    ] },
    'c22-has-zero': { more: [
      { prompt: `${bv('x')} and ${bv('y')} are linearly dependent, and ${bv('x')} ≠ ${ZV}. What follows?`, options: [`${bv('y')} is a multiple of ${bv('x')}`, `${bv('x')} = ${bv('y')}`, `${bv('y')} = ${ZV}`, `${bv('x')} is a multiple of ${bv('y')}`], correct: 0,
        explain: `α${bv('x')} + β${bv('y')} = ${ZV} with α, β not both 0. If β were 0, α${bv('x')} = ${ZV} would force α = 0. So β ≠ 0 and ${bv('y')} = −(α/β)${bv('x')}. The last choice fails when ${bv('y')} = ${ZV}.` },
      { prompt: 'Is a single vector <b>x</b> ≠ <b>0</b> linearly independent?', options: ['Yes: α<b>x</b> = <b>0</b> forces α = 0, since α ≠ 0 could be divided away', 'No: one vector is always dependent', 'Only in <i>K</i><sub>1</sub>', 'Only if its entries are all nonzero'], correct: 0,
        explain: 'If α ≠ 0, multiplying α<b>x</b> = <b>0</b> by 1/α gives <b>x</b> = <b>0</b>. So only α = 0 works.' }
    ] },
    'c22-part': { more: [
      { prompt: `${bv('x')} and ${bv('y')} are linearly dependent. Are ${bv('x')}, ${bv('y')}, ${bv('z')} dependent, whatever ${bv('z')} is?`, options: [`Yes: the relation for ${bv('x')}, ${bv('y')}, with 0·${bv('z')} added, still gives ${ZV}`, `Only if ${bv('z')} is a combination of ${bv('x')} and ${bv('y')}`, `Only if ${bv('z')} = ${ZV}`, `No: ${bv('z')} could make them independent`], correct: 0,
        explain: 'A dependent part makes the whole set dependent: adding vectors with coefficient 0 keeps the relation.' },
      { prompt: `${bv('x')}, ${bv('y')} are independent, and so are ${bv('y')}, ${bv('z')}, and ${bv('x')}, ${bv('z')}. Are ${bv('x')}, ${bv('y')}, ${bv('z')} independent?`, options: ['Not necessarily: (1, 0), (0, 1), (1, 1) are independent in pairs but dependent together', 'Yes, always', 'Only in <i>K</i><sub>2</sub>', 'Yes, if none of them is 0'], correct: 0,
        explain: '(1, 1) = (1, 0) + (0, 1), though no two of the three are multiples. Independence of every pair is weaker than independence of the set.' }
    ] },
    'c22-too-many': { more: [
      { prompt: 'Can three vectors in <i>K</i><sub>2</sub> be linearly independent?', options: ['No: the rank of their rows is at most 2, so one is a combination of the others', 'Yes, if no two are multiples', 'Yes, if none of them is 0', 'Only over the complex numbers'], correct: 0,
        explain: 'A 3 × 2 matrix has no minor bigger than 2 × 2, so its rank is at most 2, and a row outside a basis minor is a combination of the rows through it.' },
      { prompt: 'Three vectors in <i>K</i><sub>4</sub>: what can you say for sure?', options: ['Nothing yet: they may be dependent or independent', 'They are always dependent', 'They are always independent', 'They are a basis of <i>K</i><sub>4</sub>'], correct: 0,
        explain: 'Fewer vectors than entries can go either way: (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0) are independent, and (1, 0, 0, 0), (2, 0, 0, 0), (0, 1, 0, 0) are not.' }
    ] },
    'c23-unique': { more: [
      { prompt: `In the basis ${fv(0)} = (1, 1), ${fv(1)} = (1, −1), what are the components of (5, 1)?`, options: ['3 and 2', '5 and 1', '2 and 3', '6 and 4'], correct: 0,
        explain: `3·(1, 1) + 2·(1, −1) = (5, 1). Components depend on the basis: only in the standard basis are they the entries themselves.` },
      { prompt: `Why must a basis span the space, not only be independent?`, options: ['So that every vector has components: every vector must be some combination of the basis', 'So that the components are unique', 'So that the basis has no zero vector', 'It need not: independence is enough'], correct: 0,
        explain: 'Spanning makes components exist; independence makes them unique. A basis needs both.' }
    ] },
    'c23-poly-dim': { more: [
      { prompt: 'What is the dimension of <i>K</i><sub>5</sub>, the rows of five numbers?', options: ['5', '1', '25', 'It has no dimension: rows are not polynomials'], correct: 0,
        explain: `The standard basis ${ev(0)}, …, ${bv('e')}<sub>5</sub> has five vectors.` },
      { prompt: 'What is the dimension of the space of polynomials of degree at most <i>n</i>?', options: ['<i>n</i> + 1', '<i>n</i>', '<i>n</i>²', '2<i>n</i>'], correct: 0,
        explain: 'Its basis 1, <i>x</i>, …, <i>x</i><sup><i>n</i></sup> has <i>n</i> + 1 vectors, counting the constant 1.' }
    ] },
    'c23-enough': { more: [
      { prompt: 'In a space of dimension 3, can two vectors be a basis?', options: ['No: every basis has 3 vectors', 'Yes, if they are independent', 'Yes, if neither is 0', 'Only in <i>K</i><sub>2</sub>'], correct: 0,
        explain: 'All bases of a space have the same number of vectors, its dimension. Two vectors span at most a space of dimension 2.' },
      { prompt: 'Four vectors span a space of dimension 3. What follows?', options: ['They are dependent', 'They are independent', 'One of them is the zero vector', 'They are a basis'], correct: 0,
        explain: 'In dimension 3 any four vectors are dependent, so these four are. Some three of them are a basis of the space they span.' }
    ] },
    'p21-zero-times': { claim: `0·${bv('x')} = ${ZV} for every vector ${bv('x')}`,
      slip: [3, [`${ZV} = 0·${bv('x')}`, `divide both sides of 0·${bv('x')} = 0·${bv('x')} + 0·${bv('x')} by 0·${bv('x')}`], `Vectors can’t be divided, and 0·${bv('x')} is the vector we expect to be ${ZV}. Adding its negative (additive inverse) to both sides works for every vector.`] },
    'p21-minus-one': { claim: `(−1)·${bv('x')} = −${bv('x')}`,
      fix: [`= 0·${bv('x')} = ${ZV}`, `1 + (−1) = 0, and 0·${bv('x')} = ${ZV}`],
      about: `${bv('x')} + (−1)·${bv('x')} comes to ${ZV}, so (−1)·${bv('x')} is the one negative of ${bv('x')}.` },
    'p22-solve': { claim: 'if some vectors are linearly dependent, one of them is a combination of the others',
      steps: [
        [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${bv('x')}<sub><i>k</i></sub> = ${ZV}, with some α ≠ 0`, 'dependent'],
        ['Say α<sub>1</sub> ≠ 0', 'renumber the vectors if needed'],
        [`α<sub>1</sub>${xv(0)} = −α<sub>2</sub>${xv(1)} − ⋯ − α<sub><i>k</i></sub>${bv('x')}<sub><i>k</i></sub>`, 'move the other terms across'],
        [`${xv(0)} = −(α<sub>2</sub>/α<sub>1</sub>)${xv(1)} − ⋯ − (α<sub><i>k</i></sub>/α<sub>1</sub>)${bv('x')}<sub><i>k</i></sub>`, 'divide by α<sub>1</sub>, which isn’t 0']],
      slip: [3, ['Each of the vectors is a combination of the others', 'divide by each α in turn'], 'Only a vector whose coefficient isn’t 0 can be solved for. A vector with coefficient 0 may be no combination of the others.'],
      about: 'Pick a coefficient that isn’t 0 and solve for its vector.' },
    'p23-extend': { claim: `independent vectors stay independent when a vector that is not their combination is added`,
      steps: [
        [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${bv('x')}<sub><i>k</i></sub> + β${bv('y')} = ${ZV}`, 'suppose a combination gives the zero vector'],
        ['β = 0', `otherwise ${bv('y')} = −(α<sub>1</sub>/β)${xv(0)} − ⋯ − (α<sub><i>k</i></sub>/β)${bv('x')}<sub><i>k</i></sub>, a combination, which ${bv('y')} is not`],
        [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${bv('x')}<sub><i>k</i></sub> = ${ZV}`, `β${bv('y')} = 0·${bv('y')} = ${ZV} drops out`],
        ['α<sub>1</sub> = ⋯ = α<sub><i>k</i></sub> = 0', `${xv(0)}, …, ${bv('x')}<sub><i>k</i></sub> are independent`],
        ['Every coefficient is 0, so the vectors are independent', 'only the trivial combination gives the zero vector']],
      slip: [1, [`${bv('y')} = ${ZV}`, `otherwise ${bv('y')} would be a combination`], `Nothing says ${bv('y')} = ${ZV}; what the assumption rules out is β ≠ 0. And ${ZV} is a combination of anything, so ${bv('y')} can’t be ${ZV} at all.`],
      about: 'First the new vector’s coefficient must be 0, then the old vectors’ independence does the rest.' },
    'p23-unique': { claim: 'a vector has only one set of components in a basis',
      slip: [2, ['ξ<sub>1</sub> − η<sub>1</sub> = 0, …, ξ<sub><i>n</i></sub> − η<sub><i>n</i></sub> = 0', 'the basis spans the space'], 'Spanning says every vector is some combination. That the only combination giving the zero vector is the trivial one is independence.'] },
    'c21-plane': { more: [
      { prompt: `Take the vectors (${X(0)}, ${X(1)}) of R<sub>2</sub> whose entries have the same sign, or with an entry 0: two opposite quadrants. Are they a linear space?`, options: ['No: (2, 1) + (−1, −2) = (1, −1) leaves the set', `No: ${ZV} is missing`, 'No: multiplying by −1 leaves the set', 'Yes: sums and multiples stay inside'], correct: 0,
        explain: `Multiplying is safe here: it keeps the signs equal, or turns both round. ${ZV} is there. Adding is what fails.` },
      { prompt: `Which of these parts of the plane R<sub>2</sub> is a linear space?`, options: [`A whole line through ${ZV}`, `A line that misses ${ZV}`, `A ray from ${ZV}, going one way`, `The vectors of length at most 1`], correct: 0,
        explain: `On a line through ${ZV} every sum and multiple stays on the line. A ray loses its negatives, the disc loses 2${bv('x')}, and a space must hold ${ZV}.` }
    ] },
    'p21-one-zero': { claim: 'a linear space has only one zero vector',
      slip: [2, [`= ${ZV}<sub>2</sub> + ${ZV}<sub>2</sub>`, `put ${ZV}<sub>2</sub> for ${ZV}<sub>1</sub>: both are zero`], `That uses ${ZV}<sub>1</sub> = ${ZV}<sub>2</sub>, the very thing to be proved. Commutativity of addition turns the sum round instead.`] },
    'c22-functions': { more: [
      { prompt: `2 − ${TT} = 0 at ${TT} = 2. Does that make the functions 1 and ${TT} linearly dependent?`, options: [`No: the combination must be 0 for every ${TT}, not at one point`, 'Yes: 2·1 − 1·' + TT + ' is a non-trivial combination', `Yes, but only if 2 is in the interval`, `No: a number and a function can’t be combined`], correct: 0,
        explain: `The zero vector is the function that is 0 everywhere. 2 − ${TT} is 1 at ${TT} = 1, so it is not the zero function.` },
      { prompt: `Are the functions (${TT} + 1)², ${TT}², ${TT} and 1 linearly dependent?`, options: [`Yes: (${TT} + 1)² − ${TT}² − 2${TT} − 1 = 0 for every ${TT}`, 'No: they are four different functions', `Only at ${TT} = −1`, `No: 1, ${TT}, ${TT}² are independent`], correct: 0,
        explain: `(${TT} + 1)² = ${TT}² + 2${TT} + 1 is a combination of the other three. Those three are independent by themselves, but not with it.` }
    ] },
    'p22-whole': { claim: 'if some of the vectors are dependent, all of them together are',
      slip: [1, [`α<sub>1</sub>${xv(0)} + ⋯ + α<sub><i>k</i></sub>${XK} + 1·${bv('x')}<sub><i>k</i>+1</sub> + ⋯ + 1·${XM} = ${ZV}`, 'add the other vectors to both sides'], `Adding the other vectors changes the right side too, and nothing says they add up to ${ZV}. With the coefficient 0 each added term is ${ZV}.`] },
    'p22-powers': { claim: `the functions 1, ${TT}, ${TT}² are linearly independent`,
      slip: [2, ['β + γ = 0, so β = γ = 0', `put ${TT} = 1, with α = 0`], `One equation can’t settle two unknowns: β = 1, γ = −1 fits it. A second value, ${TT} = −1, gives the other equation.`] },
    'c23-infinite': { more: [
      { prompt: 'Which of these spaces is infinite-dimensional?', options: ['All sequences (<i>x</i><sub>1</sub>, <i>x</i><sub>2</sub>, <i>x</i><sub>3</sub>, …) of real numbers', '<i>K</i><sub>1000</sub>', 'The polynomials of degree at most 1000', '<i>K</i><sub>1</sub>, when <i>K</i> is the real numbers'], correct: 0,
        explain: 'For every <i>n</i>, the sequences (1, 0, 0, …), (0, 1, 0, …), … with a 1 in the first <i>n</i> places are <i>n</i> independent vectors, so no finite number is the dimension. The others have dimension 1000, 1001 and 1.' },
      { prompt: 'All polynomials, of every degree, with <i>p</i>(1) = 0: what is the dimension of this space?', options: ['Infinite: <i>x</i> − 1, <i>x</i>² − 1, <i>x</i>³ − 1, … are in it, with no highest degree', '1 less than the dimension of all polynomials, so finite', '1: there is one condition', '0: only the zero polynomial has <i>p</i>(1) = 0'], correct: 0,
        explain: 'One condition takes away one choice, but there is no end of choices. Finitely many of these polynomials still have a highest degree.' }
    ] },
    'p23-enough': { claim: `in a space of dimension <i>n</i>, any <i>n</i> independent vectors are a basis`,
      slip: [2, ['α<sub>1</sub> ≠ 0', 'some coefficient isn’t 0, so take the first'], `We can’t choose which coefficient isn’t 0, and α<sub>1</sub> would only solve for ${xv(0)}. What independence rules out is β = 0, and that lets us solve for ${bv('y')}.`] },
    // ---------- §2.4–§2.6 ----------
    'c24-union': { more: [
      { prompt: `${L1} and ${L2} are two different lines through ${ZV} in <i>K</i><sub>3</sub>. What is the smallest subspace holding both?`, options: [`${L1} + ${L2}: the plane through both lines`, `${L1} ∩ ${L2} = ${ZS}`, 'The whole of <i>K</i><sub>3</sub>', 'The two lines together, as they are'], correct: 0,
        explain: `A subspace holding both lines holds every sum ${bv('y')} + ${bv('z')} of their vectors, and those sums already form a subspace: ${L1} + ${L2}, of dimension 1 + 1 − 0 = 2.` },
      { prompt: `${L1} lies inside ${L2}, both subspaces. Are the vectors in ${L1} or in ${L2} a subspace?`, options: [`Yes: they are just ${L2}`, 'No: putting two subspaces together never gives one', `Only if ${L1} = ${ZS}`, `No: a sum can leave them`], correct: 0,
        explain: `Every vector of ${L1} is already in ${L2}, so together they are ${L2}. Two subspaces together make a subspace exactly when one holds the other.` }
    ] },
    'c24-meet': { more: [
      { prompt: `Two different planes of <i>K</i><sub>3</sub> pass through ${ZV}. What can their intersection be?`, options: ['Always a line through ' + ZV, `Sometimes just ${ZS}`, 'Sometimes a plane', 'Sometimes empty'], correct: 0,
        explain: `Their sum is more than either plane, so it is <i>K</i><sub>3</sub>, of dimension 3. The formula leaves 2 + 2 − 3 = 1 for the intersection, and it always holds ${ZV}.` },
      { prompt: `In <i>K</i><sub>4</sub>, dim ${L1} = 3 and dim ${L2} = 3. What is the least dim(${L1} ∩ ${L2}) can be?`, options: ['2', '0', '1', '3'], correct: 0,
        explain: `dim(${L1} + ${L2}) is at most 4, so dim(${L1} ∩ ${L2}) = 3 + 3 − dim(${L1} + ${L2}) is at least 2.` }
    ] },
    'c24-direct': { more: [
      { prompt: `${L1} is the plane ${X(2)} = 0 of <i>K</i><sub>3</sub>, and ${L2} the multiples of (1, 0, 0). Is ${L1} + ${L2} a direct sum?`, options: [`No: they share (1, 0, 0), so (1, 0, 0) splits as (1, 0, 0) + ${ZV} and as ${ZV} + (1, 0, 0)`, `Yes: a plane and a line always give a direct sum`, `Yes: their sum is the plane ${X(2)} = 0`, 'No: their sum is all of <i>K</i><sub>3</sub>'], correct: 0,
        explain: `(1, 0, 0) lies in both, so ${L1} ∩ ${L2} ≠ ${ZS}. Here ${L2} lies inside ${L1}, and the sum is just ${L1}.` },
      { prompt: `${L1} ⊕ ${L2} is a direct sum. What is its dimension?`, options: [`dim ${L1} + dim ${L2}`, `dim ${L1} · dim ${L2}`, `The larger of dim ${L1} and dim ${L2}`, `dim ${L1} + dim ${L2} − 1`], correct: 0,
        explain: `The intersection is ${ZS}, of dimension 0, so the formula gives dim(${L1} + ${L2}) = dim ${L1} + dim ${L2}.` }
    ] },
    'c25-not-sub': { more: [
      { prompt: `When is a hyperplane ${bv('x')}<sub>0</sub> + <i>L</i> a subspace?`, options: [`Exactly when ${bv('x')}<sub>0</sub> lies in <i>L</i>: then it is <i>L</i> itself`, 'Never', 'Always', `Only when ${bv('x')}<sub>0</sub> = ${ZV}`], correct: 0,
        explain: `If ${bv('x')}<sub>0</sub> is in <i>L</i>, ${ZV} = ${bv('x')}<sub>0</sub> + (−${bv('x')}<sub>0</sub>) lies on it, so ${ZV} can start it: ${ZV} + <i>L</i> = <i>L</i>. If not, ${ZV} is missing. The last choice is too strict: any point of <i>L</i> works.` },
      { prompt: `Are the solutions of ${eq([1, 1], 5)} in R<sub>2</sub> a subspace?`, options: [`No: (0, 0) is not a solution. They are a hyperplane, (5, 0) + <i>L</i>, with <i>L</i> the solutions of ${eq([1, 1], 0)}`, 'Yes: they form a line', 'Yes: sums of solutions are solutions', 'No: they are not a hyperplane either'], correct: 0,
        explain: '(5, 0) + (0, 5) = (5, 5) is no solution: sums leave the set. Shifting back by (5, 0) gives the subspace.' }
    ] },
    'c25-start': { more: [
      { prompt: `${bv('x')} and ${bv('x')}′ are two points of the hyperplane ${bv('x')}<sub>0</sub> + <i>L</i>. Where does ${bv('x')} − ${bv('x')}′ lie?`, options: ['In <i>L</i>', 'On the hyperplane', `It is ${bv('x')}<sub>0</sub>`, 'Nowhere in particular'], correct: 0,
        explain: `(${bv('x')}<sub>0</sub> + ${bv('y')}) − (${bv('x')}<sub>0</sub> + ${bv('y')}′) = ${bv('y')} − ${bv('y')}′, and <i>L</i> holds differences of its vectors.` },
      { prompt: 'What is the dimension of the hyperplane (1, 0, 2) + <i>L</i>((1, 1, 0), (2, 2, 0))?', options: ['1', '2', '3', '0'], correct: 0,
        explain: '(2, 2, 0) = 2·(1, 1, 0), so <i>L</i> is a line, of dimension 1. The starting point adds nothing to the dimension.' }
    ] },
    'c25-diff': { more: [
      { prompt: `${bv('x')}′ solves a system, and ${bv('y')} solves the same system with every right-hand side 0. Is ${bv('x')}′ + ${bv('y')} a solution of the first?`, options: ['Yes: each equation gives its right-hand side plus 0', 'No: it solves the system with 0 on the right', `Only if ${bv('y')} = ${ZV}`, 'Only if the system has one equation'], correct: 0,
        explain: 'This is why all solutions are one solution plus the solutions with 0 on the right.' },
      { prompt: `${bv('x')} and ${bv('x')}′ solve a system whose right-hand sides are not all 0. Is ${bv('x')} + ${bv('x')}′ a solution?`, options: ['No: it gives every right-hand side doubled', 'Yes: sums of solutions are solutions', 'Only if the system is determinate', `Yes, if ${bv('x')} ≠ ${bv('x')}′`], correct: 0,
        explain: 'Each equation gives b + b = 2b, not b. The solutions are a hyperplane, not a subspace, so sums leave it.' }
    ] },
    'c26-scale': { more: [
      { prompt: `How do ${eq([1, 2, -1], 3)} and ${eq([1, 2, -1], 5)} lie in <i>K</i><sub>3</sub>?`, options: ['Parallel: the same subspace, and no point in common', 'The same plane', 'They meet in a line', 'They meet in one point'], correct: 0,
        explain: 'No point can give both 3 and 5 on the same left side. The left sides agree, so their subspaces are the same.' },
      { prompt: `Can a plane of <i>K</i><sub>3</sub> have two equations whose left sides are not multiples of each other?`, options: ['No: both left sides vanish on its subspace, a plane, which fixes the coefficients up to a factor', 'Yes: any two equations will do', 'Yes, if the right sides differ', 'Only through ' + ZV], correct: 0,
        explain: 'Two equations that are not multiples of each other meet in a line, not a plane.' }
    ] },
    'c26-zero': { more: [
      { prompt: `What is a hyperplane of dimension 2 in <i>K</i><sub>3</sub> through ${ZV}?`, options: [`A plane through ${ZV}: a subspace of dimension 2`, `A line through ${ZV}`, 'A plane that is not a subspace', 'The whole space'], correct: 0,
        explain: `Its subspace has dimension 2, and a hyperplane through ${ZV} is its own subspace.` },
      { prompt: `What is the dimension of the hyperplane ${eq([1, 1, 1, 1], 0)} of <i>K</i><sub>4</sub>?`, options: ['3', '1', '4', '0'], correct: 0,
        explain: `One equation of rank 1 in 4 unknowns leaves 3 free: ${X(1)}, ${X(2)}, ${X(3)} can be anything, and ${X(0)} follows.` }
    ] },
    'c26-count': { more: [
      { prompt: 'Two independent equations in 4 unknowns have solutions. What do the solutions form?', options: ['A hyperplane of dimension 2', 'A line', 'A hyperplane of dimension 3', 'A single point'], correct: 0,
        explain: 'Rank 2 in 4 unknowns leaves 4 − 2 = 2 free unknowns.' },
      { prompt: 'A plane, of dimension 2, sits in <i>K</i><sub>5</sub>. How many hyperplanes of dimension 4 meet in it?', options: ['3', '2', '1', '5'], correct: 0,
        explain: '5 − 2 = 3: each hyperplane’s equation lowers the dimension by one.' }
    ] },
    'p24-meet': { claim: `${L1} ∩ ${L2} is a subspace when ${L1} and ${L2} are`,
      slip: [1, [`${bv('x')} + ${bv('y')} and α${bv('x')} lie in ${L1}`, `${L1} ∩ ${L2} is a subspace`], `That uses what is to be proved. What keeps ${bv('x')} + ${bv('y')} and α${bv('x')} in ${L1} is that ${L1} is a subspace and holds ${bv('x')}, ${bv('y')}.`] },
    'p24-direct': { claim: `if ${L1} ∩ ${L2} = ${ZS}, each vector of ${L1} + ${L2} splits as ${bv('y')} + ${bv('z')} in only one way`,
      steps: [
        [`${bv('x')} = ${bv('y')} + ${bv('z')} = ${bv('y')}′ + ${bv('z')}′, with ${bv('y')}, ${bv('y')}′ in ${L1} and ${bv('z')}, ${bv('z')}′ in ${L2}`, 'suppose two splits'],
        [`${bv('y')} − ${bv('y')}′ = ${bv('z')}′ − ${bv('z')}`, `add −${bv('y')}′ and −${bv('z')} to both sides`],
        [`${bv('y')} − ${bv('y')}′ lies in ${L1}, and ${bv('z')}′ − ${bv('z')} lies in ${L2}`, 'each subspace holds the differences of its vectors'],
        [`${bv('y')} − ${bv('y')}′ = ${bv('z')}′ − ${bv('z')} = ${ZV}`, `it lies in ${L1} ∩ ${L2} = ${ZS}`],
        [`${bv('y')} = ${bv('y')}′ and ${bv('z')} = ${bv('z')}′`, 'both differences are 0']],
      slip: [3, [`${bv('y')} − ${bv('y')}′ = ${bv('z')}′ − ${bv('z')} = ${ZV}`, `${L1} and ${L2} each hold ${ZV}`], `Holding ${ZV} says nothing about which vector this is. What makes it ${ZV} is lying in both, where ${ZV} is the only vector.`],
      about: `The difference of two splits lies in both subspaces, so it is ${ZV}.` },
    // ---------- §2.5 (the ids c25-not-sub, c25-start, c25-diff and p25-start are §2.6's now) ----------
    'c25-smallest': { more: [
      { prompt: `What is the linear manifold spanned by ${ev(0)}, ${ev(1)}, ${ev(2)} in <i>K</i><sub>3</sub>?`, options: [`All of <i>K</i><sub>3</sub>`, `Only the three vectors and ${ZV}`, `A plane through ${ZV}`, 'The vectors with entries 0 or 1'], correct: 0,
        explain: `Every (ξ<sub>1</sub>, ξ<sub>2</sub>, ξ<sub>3</sub>) is ξ<sub>1</sub>${ev(0)} + ξ<sub>2</sub>${ev(1)} + ξ<sub>3</sub>${ev(2)}: a basis spans the whole space.` },
      { prompt: 'In the space of polynomials, what is <i>L</i>(1, <i>x</i>, <i>x</i>²)?', options: ['The polynomials of degree at most 2', 'Only 1, <i>x</i> and <i>x</i>²', 'Every polynomial', 'The polynomials of degree exactly 2'], correct: 0,
        explain: 'Its vectors are α + β<i>x</i> + γ<i>x</i>²: every polynomial of degree at most 2, and nothing of higher degree.' }
    ] },
    'c25-drop': { more: [
      { prompt: `${xv(0)}, ${xv(1)}, ${xv(2)} are dependent, and ${xv(0)}, ${xv(1)} are independent. Which can surely be dropped without changing the linear manifold?`, options: [`${xv(2)}`, 'Any of the three', 'None of them', `${xv(0)}`], correct: 0,
        explain: `A relation among the three must give ${xv(2)} a coefficient other than 0, or ${xv(0)}, ${xv(1)} would be dependent. So ${xv(2)} is a combination of them. Whether ${xv(0)} can go depends on the relation: not if ${xv(2)} = 2${xv(1)}.` },
      { prompt: 'What is the dimension of <i>L</i>((1, 0, 1), (0, 1, 1), (1, 1, 2))?', options: ['2', '3', '1', '0'], correct: 0,
        explain: '(1, 1, 2) = (1, 0, 1) + (0, 1, 1), so drop it. The other two are independent: dimension 2.' }
    ] },
    'c25-four': { more: [
      { prompt: 'Five vectors span a linear manifold of dimension 3. How many of them are in a basis of it?', options: ['3', '5', '4', 'It depends on the vectors'], correct: 0,
        explain: 'Drop vectors that are combinations of the rest until the rest are independent. What is left is a basis, and every basis of it has 3 vectors.' },
      { prompt: 'Three vectors span a linear manifold of dimension 3. Are they independent?', options: ['Yes: if not, one could be dropped and two would span it', 'Not necessarily', 'Only in <i>K</i><sub>3</sub>', 'No'], correct: 0,
        explain: 'Two vectors span at most dimension 2, so none of the three can be dropped: none is a combination of the others.' }
    ] },
    'p25-drop': { claim: `if ${bv('x')} is a combination of ${bv('y')}, ${bv('z')}, …, then <i>L</i>(${bv('x')}, ${bv('y')}, ${bv('z')}, …) = <i>L</i>(${bv('y')}, ${bv('z')}, …)`,
      slip: [1, [`α${bv('x')} + β′${bv('y')} + γ′${bv('z')} + ⋯ = (β + β′)${bv('y')} + (γ + γ′)${bv('z')} + ⋯`, 'put in line 1 and collect'], `Putting in ${bv('x')} = β${bv('y')} + γ${bv('z')} + ⋯ multiplies β and γ by α: the coefficients are αβ + β′ and αγ + γ′.`] },
    // ---------- §2.6 (ids from when it was §2.5) ----------
    'p25-start': { claim: `if ${bv('x')}<sub>1</sub> lies on ${bv('x')}<sub>0</sub> + <i>L</i>, then ${bv('x')}<sub>1</sub> + <i>L</i> = ${bv('x')}<sub>0</sub> + <i>L</i>`,
      slip: [1, [`${bv('x')}<sub>0</sub> + ${bv('y')} = ${bv('x')}<sub>1</sub> + (${bv('y')} + ${bv('y')}<sub>1</sub>), for each ${bv('y')} in <i>L</i>`, `put ${bv('x')}<sub>0</sub> = ${bv('x')}<sub>1</sub> − ${bv('y')}<sub>1</sub>`], `${bv('x')}<sub>1</sub> − ${bv('y')}<sub>1</sub> + ${bv('y')} is ${bv('x')}<sub>1</sub> + (${bv('y')} − ${bv('y')}<sub>1</sub>): the sign of ${bv('y')}<sub>1</sub> is lost.`] },
    'p26-equation': { claim: 'the solutions of <i>a</i><sub>1</sub>' + X(0) + ' + ⋯ + <i>a<sub>n</sub>x<sub>n</sub></i> = <i>b</i>, with <i>a</i><sub>1</sub> ≠ 0, form a hyperplane of dimension <i>n</i> − 1',
      slip: [3, ['dim <i>L</i> = 1', 'there is one equation'], 'The one equation is the rank, not the dimension. It leaves <i>n</i> − 1 unknowns free, so dim <i>L</i> = <i>n</i> − 1.'] },
    // ---------- §2.7 ----------
    'c27-zero': { more: [
      { prompt: `ω is a morphism and ω${bv('x')} = (2, −1). What is ω(−${bv('x')})?`, options: ['(−2, 1)', '(2, −1)', '(0, 0)', 'It can’t be told'], correct: 0,
        explain: `ω(−${bv('x')}) = ω((−1)${bv('x')}) = (−1)ω${bv('x')}: a morphism keeps negatives too.` },
      { prompt: `Is ω(${X(0)}, ${X(1)}) = (${X(0)} + ${X(1)}, 3) a morphism?`, options: [`No: it sends ${ZV} to (0, 3)`, 'Yes: the first entry is a combination', 'Yes: 3 is a constant', `No: it changes the dimension`], correct: 0,
        explain: `A morphism must send ${ZV} to ${ZV}. Here even doubling fails: ω(2, 0) = (2, 3), not 2·(1, 3).` }
    ] },
    'c27-one-one': { more: [
      { prompt: 'Can a morphism from <i>K</i><sub>3</sub> to <i>K</i><sub>2</sub> have kernel {0}?', options: ['No: dim (kernel) = 3 − dim (image) ≥ 3 − 2 = 1', 'Yes, if it is chosen well', 'Only the zero map', 'Yes: the kernel can always be made {0}'], correct: 0,
        explain: 'The image lies in <i>K</i><sub>2</sub>, so its dimension is at most 2, which leaves at least 1 for the kernel.' },
      { prompt: 'A morphism from <i>K</i><sub>3</sub> to <i>K</i><sub>3</sub> has kernel {0}. What is its image?', options: ['All of <i>K</i><sub>3</sub>', 'A plane', '{0}', 'It depends on the map'], correct: 0,
        explain: 'dim (image) = 3 − 0 = 3, and the only subspace of <i>K</i><sub>3</sub> of dimension 3 is <i>K</i><sub>3</sub> itself. So it is an isomorphism.' }
    ] },
    'c27-iso': { more: [
      { prompt: 'Are <i>K</i><sub>2</sub> and <i>K</i><sub>3</sub> isomorphic?', options: ['No: their dimensions differ, and an isomorphism keeps dimension', 'Yes: both are spaces of rows', 'Yes: (x₁, x₂) ↦ (x₁, x₂, 0) is one', 'Only over the complex numbers'], correct: 0,
        explain: '(x₁, x₂) ↦ (x₁, x₂, 0) has kernel {0}, but its image is only a plane, not all of <i>K</i><sub>3</sub>.' },
      { prompt: 'Which space is isomorphic to <i>K</i><sub>4</sub>?', options: ['The polynomials of degree at most 3', 'The polynomials of degree at most 4', '<i>K</i><sub>3</sub>', 'The rows of <i>K</i><sub>4</sub> with <i>x</i><sub>4</sub> = 0'], correct: 0,
        explain: 'Degree at most 3 has the basis 1, <i>x</i>, <i>x</i>², <i>x</i>³: dimension 4. Degree at most 4 has dimension 5, and the last one is a subspace of dimension 3.' }
    ] },
    'p27-kernel': { claim: 'the kernel of a morphism ω is a subspace',
      slip: [3, [`ω(α${bv('x')}) = αω${bv('x')} = α${ZV} = ${ZV}`, 'the kernel is a subspace'], 'That uses what is to be proved. What lets α come out is that ω is a morphism.'] },
    'p27-one-one': { claim: `if the kernel of ω is ${ZS}, two vectors with the same image are equal`,
      steps: [
        [`ω${bv('x')} = ω${bv('y')}`, 'suppose two vectors share an image'],
        [`ω(${bv('x')} − ${bv('y')}) = ω${bv('x')} − ω${bv('y')} = ${ZV}`, 'ω is a morphism'],
        [`${bv('x')} − ${bv('y')} lies in the kernel`, `ω sends it to ${ZV}`],
        [`${bv('x')} − ${bv('y')} = ${ZV}`, `the kernel is ${ZS}`],
        [`${bv('x')} = ${bv('y')}`, `add ${bv('y')} to both sides`]],
      slip: [3, [`${bv('x')} − ${bv('y')} = ${ZV}`, `ω${ZV} = ${ZV}`], `ω${ZV} = ${ZV} says ${ZV} is in the kernel, not that nothing else is. What forces ${bv('x')} − ${bv('y')} = ${ZV} is that the kernel is ${ZS}.`],
      about: 'Two vectors with one image differ by a vector of the kernel, and the kernel holds only 0.' },
    // ---------- §2.4–§2.7, filled out ----------
    'c24-classes': { more: [
      { prompt: `Which class is the zero vector of the factor space ${KoverL(3)}?`, options: [`${LL} itself`, `The vector ${ZV} alone`, `The class of (1, 1, 1)`, `There is none: classes are not vectors`], correct: 0,
        explain: `Adding a vector of ${LL} never changes the class of ${bv('x')}. So the class ${LL} changes nothing when added: it is the zero of the factor space.` },
      { prompt: `${LL} is a plane through ${ZV} in ${KN(3)}. What is the dimension of ${KoverL(3)}?`, options: ['1', '2', '3', 'Infinite: there are infinitely many classes'], correct: 0,
        explain: `3 − 2 = 1. The classes are the planes parallel to ${LL}, and one number says which of them you mean. A line has infinitely many points too, and dimension 1.` }
    ] },
    'p24-whole': { claim: `a subspace ${LL} of ${KNn} with dimension <i>n</i> is all of ${KNn}`,
      slip: [2, [`${XNs} are the standard basis of ${KNn}`, `a space has only one basis`], `A space has many bases, and nothing says these are the standard one. What is true is that <i>n</i> independent vectors are some basis, and that is enough.`] },
    'c25-change': { more: [
      { prompt: `${xv(0)} and ${xv(1)} are independent. In ${Lof([xv(0), xv(1)])}, replace ${xv(1)} by 2${xv(0)}. How does the linear manifold change?`, options: ['It shrinks to a line', 'It stays the same', 'It grows to dimension 3', `It becomes ${ZS}`], correct: 0,
        explain: `2${xv(0)} adds nothing to ${xv(0)}, so only the multiples of ${xv(0)} are left. ${xv(1)} can’t be got back.` },
      { prompt: `${xv(0)} and ${xv(1)} are independent. For which numbers α is ${Lof([xv(0), `α${xv(1)}`])} = ${Lof([xv(0), xv(1)])}?`, options: ['Every α but 0', 'Only α = 1', 'Every α', 'Only α > 0'], correct: 0,
        explain: `With α ≠ 0, ${xv(1)} = (1/α)·α${xv(1)} can be got back. With α = 0 the second vector is ${ZV}, and only a line is left.` }
    ] },
    'p25-inside': { claim: `if ${XP} and ${YP} lie in ${Lof([bv('x'), bv('y')])}, so does all of ${Lof([XP, YP])}`,
      slip: [2, [`= λ${bv('x')} + μ${bv('y')}`, `${XP} and ${YP} lie in ${Lof([bv('x'), bv('y')])}`], `Lying in ${Lof([bv('x'), bv('y')])} makes ${XP} a combination of ${bv('x')} and ${bv('y')}, not ${bv('x')} itself. Put in the whole combination.`] },
    'p25-most': { claim: `if ${xv(0)}, …, ${XR} are independent and no more than <i>r</i> of ${xv(0)}, …, ${XMs} are, then ${xv(0)}, …, ${XR} are a basis of ${Lof([xv(0), '…', XMs])}`,
      slip: [2, [`${XJ} is a multiple of one of ${xv(0)}, …, ${XR}`, 'the vectors are dependent'], `Dependent gives a combination, not a multiple of one vector: (1, 1) is a combination of (1, 0) and (0, 1), but a multiple of neither.`] },
    'c26-line': { more: [
      { prompt: `${bv('x')} and ${bv('y')} lie on the hyperplane ${X0} + ${LL}. Why does ${LINE2} lie on it too?`, options: [`It is ${bv('y')} + α(${bv('x')} − ${bv('y')}), and ${bv('x')} − ${bv('y')} lies in ${LL}`, `Because ${LL} holds ${bv('x')} and ${bv('y')}`, 'Because a hyperplane holds all combinations of its points', 'It does only for α between 0 and 1'], correct: 0,
        explain: `The difference of two points lies in ${LL}, and so do its multiples. A combination α${bv('x')} + β${bv('y')} stays on the hyperplane only when α + β = 1, unless the hyperplane is a subspace.` },
      { prompt: 'Two parallel lines are put together into one set. Is the set a hyperplane?', options: [`No: the line through a point of each leaves the set`, 'Yes: each line is one', `Yes: they have the same subspace`, `No: a hyperplane must hold ${ZV}`], correct: 0,
        explain: `The point halfway between ${bv('x')} on one line and ${bv('y')} on the other is on neither. The smallest hyperplane holding both lines is the plane through them.` }
    ] },
    'p26-one': { claim: `if ${X0} + ${LL} = ${X0P} + ${LP}, then ${LL} = ${LP}`,
      slip: [3, [`${bv('y')} = ${bv('z')}′, so ${bv('y')} lies in ${LP}`, `cancel ${X0} and ${X0P}`], `${X0} and ${X0P} can be different points, so they don’t cancel. Their difference is ${bv('y')}′, a vector of ${LP}.`] },
    'p26-solutions': { claim: `if ${X0} solves a system, its solutions are ${X0} plus the solutions with every right side 0`,
      fix: [`So ${bv('x')} − ${X0} solves the system with every right side 0`, 'every left side is 0 there'],
      alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4], [0, 2, 3, 1, 4], [2, 0, 1, 3, 4], [2, 0, 3, 1, 4], [2, 3, 0, 1, 4]],
      about: `Adding a solution with right sides 0 to ${X0} gives a solution, and taking ${X0} from any solution gives one with right sides 0.` },
    'c27-sizes': { more: [
      { prompt: `Can a morphism from ${KN(4)} to ${KN(3)} be a monomorphism?`, options: [`No: the kernel has dimension at least 4 − 3 = 1`, 'Yes, if it is an epimorphism', 'Yes, if no basis vector goes to ' + ZV, `No: no morphism is one to one`], correct: 0,
        explain: `dim (kernel) = 4 − dim (image), and the image has dimension at most 3. So some vector other than ${ZV} goes to ${ZV}. It need not be a basis vector.` },
      { prompt: `A morphism from ${KN(3)} to ${KN(3)} is a monomorphism. Is it an epimorphism too?`, options: [`Yes: the kernel is ${ZS}, so the image has dimension 3 − 0 = 3`, 'Not always: one to one says nothing about onto', `Only if it sends each vector to itself`, 'No: it can’t be both'], correct: 0,
        explain: `Between spaces of the same dimension, either property gives the other. The image is a subspace of dimension 3 in ${KN(3)}, so it is all of it.` }
    ] },
    'p27-images': { claim: `if the images of a basis are independent, ${OM} is a monomorphism`,
      slip: [3, ['ξ<sub>1</sub> = η<sub>1</sub>, …, ξ<sub><i>n</i></sub> = η<sub><i>n</i></sub>', `a vector has only one set of components in a basis`], `That is true of one vector, but ${bv('x')} and ${bv('y')} are not yet known to be the same. What makes every coefficient 0 is that the images are independent.`] },
    // ---------- §3.1 ----------
    'c31-tall': { more: [
      { prompt: 'A 3 × 7 matrix has rank 3. What is the largest number of independent columns it has?', options: ['3', '7', '4', '1'], correct: 0,
        explain: 'The rank counts columns as well as rows: 3 of the 7 columns are independent, and the other 4 are combinations of them.' },
      { prompt: 'Can 6 rows of length 4 be linearly independent?', options: ['No: their rank is at most 4, the number of columns', 'Yes, if no two are equal', 'Yes, if none of them is 0', 'Only over the complex numbers'], correct: 0,
        explain: 'A minor has at most 4 columns, so the rank is at most 4, and at most 4 of the rows are independent.' }
    ] },
    'c31-rows-cols': { more: [
      { prompt: 'Three rows of length 5 are independent. What does that say about the columns of the matrix they form?', options: ['Some 3 of the columns are independent, and the others are combinations of them', 'All 5 columns are independent', 'The columns are all multiples of one column', 'Nothing'], correct: 0,
        explain: 'Independent rows give rank 3, and the rank counts columns too: 3 independent columns.' },
      { prompt: 'The rows are (1, 2, 3) and (2, 4, 6). How many independent columns are there?', options: ['1', '2', '3', '0'], correct: 0,
        explain: 'The second row is twice the first, so the rank is 1: every column is a multiple of (1, 2).' }
    ] },
    'c31-zero': { more: [
      { prompt: 'A matrix has rank 1. What do its rows look like?', options: ['Every row is a multiple of one row', 'Every row is the same', 'One row is 0', 'The rows are independent'], correct: 0,
        explain: 'Rank 1 means one independent row, and every other row is a combination of it: a multiple of it.' },
      { prompt: 'A column is added to a matrix. What can happen to the rank?', options: ['It stays the same or grows by 1', 'It always grows by 1', 'It can drop', 'It can grow by 2'], correct: 0,
        explain: 'The old independent columns stay independent, so it can’t drop. One new column adds at most one more independent column.' }
    ] },
    'p31-rows': { claim: 'the largest number of independent rows of a matrix <i>A</i> is its rank',
      slip: [2, ['<i>A</i>ᵀ has rank <i>r</i> too', '<i>A</i>ᵀ has as many rows as <i>A</i> has columns'], 'Counting rows and columns says nothing about the rank. What carries it over is that each minor keeps its value, so the nonzero minors have the same orders.'] },
    'c31-some': { more: [
      { prompt: 'A 4 × 4 matrix has rank 4. Are its columns independent?', options: ['Yes: the rank equals the number of columns', 'Only some 3 of them', 'No: 4 columns are always dependent', 'It can’t be told'], correct: 0,
        explain: 'Rank 4 means 4 independent columns, and there are only 4. When the rank is less than the number of columns, they are dependent.' },
      { prompt: 'A matrix has rank 2. Which of these can’t happen?', options: ['Three of its columns are independent', 'Two of its columns are equal', 'One of its columns is all zeros', 'It has 7 columns'], correct: 0,
        explain: 'The rank is the largest number of independent columns, so any 3 columns are dependent. Equal columns, zero columns and many columns are all fine.' }
    ] },
    'p31-basis': { claim: 'the basis columns of a matrix are a basis of the span of its columns',
      slip: [3, ['Every other column is a multiple of one basis column', 'the basis minor theorem'], 'The theorem gives a combination of all the basis columns, not a multiple of a single one: (1, 1) is a combination of (1, 0) and (0, 1), but a multiple of neither.'] },
    'p31-rank-one': { claim: `a matrix of rank 1 has entries ${aij} = ${aI}${bJ}`,
      slip: [1, [`Each ${rowIn} is equal to ${rowPn}`, 'the rank is 1, so only one row can be independent'], `One independent row makes every other row a multiple of it, not a copy: (2, 4) and (1, 2) have rank 1.`] },
    // ---------- §3.2 ----------
    'c32-fewer': { more: [
      { prompt: 'A homogeneous system has 4 equations in 3 unknowns. Must it have a nontrivial solution?', options: ['No: only when its rank is below 3', 'Yes: it has more equations than unknowns', 'Yes, always', 'No, never'], correct: 0,
        explain: `More equations only make one harder to find. ${X(0)} = 0, ${X(1)} = 0, ${X(2)} = 0, ${X(0)} + ${X(1)} = 0 has only zeros; four copies of ${X(0)} + ${X(1)} + ${X(2)} = 0 have others.` },
      { prompt: 'A homogeneous system in <i>n</i> unknowns has rank <i>r</i> &lt; <i>n</i>. Does it have a nontrivial solution?', options: ['Yes', 'Only if <i>r</i> = 0', 'Only if it has fewer equations than unknowns', 'No'], correct: 0,
        explain: 'A column outside the basis minor is a combination of the basis columns. Moving it over, with coefficient −1, gives one.' }
    ] },
    'c32-square': { more: [
      { prompt: 'A homogeneous system of 3 equations in 3 unknowns is solved by (1, −1, 2). What is <i>D</i>?', options: ['0', 'It can’t be told', '1', '2'], correct: 0,
        explain: 'A nontrivial solution means the rank is less than 3, so <i>D</i>, the only minor of order 3, is 0.' },
      { prompt: 'Why does every homogeneous system have at least one solution?', options: ['All zeros solves it', 'Its rank is never full', 'Its <i>D</i> is always 0', 'It has more unknowns than equations'], correct: 0,
        explain: 'Put every unknown to 0: each left side is 0, which is each constant term.' }
    ] },
    'c32-multiple': { more: [
      { prompt: `${bv('x')} and ${bv('y')} solve the same homogeneous system. Does ${bv('x')} + ${bv('y')}?`, options: ['Yes: each left side gives 0 + 0 = 0', `Only if ${bv('x')} = ${bv('y')}`, 'No', 'Only if both are nontrivial'], correct: 0,
        explain: 'Each left side of a sum is the sum of the left sides, and 0 + 0 = 0. So the solutions form a subspace.' },
      { prompt: 'A homogeneous system has one nontrivial solution. How many solutions does it have?', options: ['Infinitely many: every multiple of it', 'Two: it and all zeros', 'Exactly one more', 'As many as there are unknowns'], correct: 0,
        explain: `Each multiple <i>t</i>${bv('x')} solves it, and different numbers <i>t</i> give different solutions.` }
    ] },
    'p32-fewer': { claim: 'a homogeneous system of <i>m</i> equations in <i>n</i> &gt; <i>m</i> unknowns has a nontrivial solution',
      steps: [
        ['The rank <i>r</i> is at most <i>m</i>', 'a minor has at most <i>m</i> rows'],
        ['<i>r</i> ≤ <i>m</i> &lt; <i>n</i>', 'there are fewer equations than unknowns'],
        [`Some column ${bv('a')}<sub><i>j</i></sub> lies outside the basis minor`, 'the basis minor uses only <i>r</i> &lt; <i>n</i> columns'],
        [`${bv('a')}<sub><i>j</i></sub> is a combination of the basis columns`, 'the basis minor theorem'],
        [`Those coefficients, −1 for <i>x<sub>j</sub></i>, and 0 for the other unknowns, solve the system`, `move ${bv('a')}<sub><i>j</i></sub> over: the columns combine to ${ZV}, and −1 isn’t 0`]],
      slip: [3, [`${bv('a')}<sub><i>j</i></sub> is the zero column`, 'it lies outside the basis minor'], 'A column outside the basis minor needn’t be 0. What the basis minor theorem gives is that it is a combination of the basis columns.'],
      about: 'Fewer equations than unknowns leaves a column outside the basis minor. Writing it through the basis columns, with −1 for itself, gives a nontrivial solution.' },
    'c32-relation': { more: [
      { prompt: `In every solution of a homogeneous system, ${X(1)} = 0. What does that say about column 2?`, options: ['It isn’t a combination of the other columns', 'It is all zeros', 'It is a combination of the other columns', 'It is equal to another column'], correct: 0,
        explain: `If column 2 were a combination of the others, moving it over would give a solution with ${X(1)} = −1. A column of zeros would give one with ${X(1)} = 1 and the rest 0.` },
      { prompt: `Four vectors of <i>K</i><sub>3</sub> are the columns of a matrix. Why must they be dependent?`, options: ['3 equations in 4 unknowns always have a solution other than all zeros', 'Because <i>D</i> = 0', 'They needn’t be', 'Because one of them is 0'], correct: 0,
        explain: 'The homogeneous system with these columns has 3 equations and 4 unknowns, so its rank is less than 4. Its other solution is a relation between the vectors. A 3 × 4 matrix has no <i>D</i>.' }
    ] },
    'p32-columns': { claim: 'a homogeneous system in <i>n</i> unknowns has another solution than all zeros exactly when its rank <i>r</i> is less than <i>n</i>',
      slip: [1, ['Another solution exists exactly when the columns are independent', `independent means such a combination gives ${ZV}`], `It is the other way round: independent columns give ${ZV} only with every coefficient 0, which is the solution of all zeros.`] },
    'p32-cofactors': { claim: 'when <i>D</i> = 0, the cofactors of row <i>i</i> solve the homogeneous system',
      fix: [`Any other equation <i>k</i> gives ${aRow('k', 1)}${cofI(1)} + ⋯ + ${aRn('k')}${Ain} = 0`, 'a row times another row’s cofactors is always 0'],
      alts: [[0, 1, 2, 3, 4], [0, 3, 1, 2, 4]],
      about: 'Row <i>i</i> times its own cofactors is <i>D</i> = 0, and every other row times them is 0 in any case.',
      also: [{ lines: [
        [`Put ${X(0)} = ${cofI(1)}, …, ${xnn} = ${Ain}`, 'the values to test'],
        [`Equation <i>i</i> gives ${aRow('i', 1)}${cofI(1)} + ⋯ + ${aRn('i')}${Ain} = <i>D</i>`, '<i>D</i>, expanded along row <i>i</i>'],
        ['= 0', 'a row times its own cofactors is always 0'],
        [`Any other equation <i>k</i> gives ${aRow('k', 1)}${cofI(1)} + ⋯ + ${aRn('k')}${Ain} = 0`, 'a row times another row’s cofactors is always 0'],
        ['The cofactors of row <i>i</i> solve the system', 'every equation gives 0']],
        wrong: 2, explain: 'A row times its own cofactors is <i>D</i>, which can be any number. It is 0 here only because <i>D</i> = 0 is given.' }] },
    // ---------- §3.3 ----------
    'c33-homog': { more: [
      { prompt: `${X(0)} + ${X(1)} = 1 and ${X(0)} + ${X(1)} = 3. What are rank <i>A</i> and rank <i>B</i>?`, options: ['1 and 2: incompatible', '1 and 1: compatible', '2 and 2: compatible', '2 and 1'], correct: 0,
        explain: 'The left sides are the same, so rank <i>A</i> = 1. In <i>B</i> the minor in columns 2, 3 is 1·3 − 1·1 = 2, so rank <i>B</i> = 2.' },
      { prompt: 'rank <i>A</i> = 2 and rank <i>B</i> = 2. Is the system compatible?', options: ['Yes', 'No', 'Only if <i>D</i> ≠ 0', 'Only if it is homogeneous'], correct: 0,
        explain: 'Equal ranks are exactly the condition for a solution.' }
    ] },
    'c33-square': { more: [
      { prompt: 'A system has 3 equations in 2 unknowns. Can it be compatible?', options: ['Yes, when rank <i>B</i> = rank <i>A</i>', 'No: it has too many equations', 'Only if it is homogeneous', 'Only if <i>D</i> ≠ 0'], correct: 0,
        explain: `For example ${X(0)} = 1, ${X(1)} = 2, ${X(0)} + ${X(1)} = 3: rank <i>A</i> = rank <i>B</i> = 2, and (1, 2) solves it.` },
      { prompt: '3 equations in 5 unknowns, and rank <i>A</i> = 3. Is it compatible for every choice of constant terms?', options: ['Yes: <i>B</i> has 3 rows, so rank <i>B</i> = 3 too', 'No: it has too many unknowns', 'Only if the constant terms are 0', 'Only if <i>D</i> ≠ 0'], correct: 0,
        explain: 'rank <i>B</i> can’t be smaller than rank <i>A</i>, and can’t exceed the 3 rows. So the ranks are equal.' }
    ] },
    'c33-gap': { more: [
      { prompt: 'Can rank <i>B</i> be less than rank <i>A</i>?', options: ['No: every minor of <i>A</i> is a minor of <i>B</i>', 'Yes, if the constant terms are 0', 'Yes, when the system is incompatible', 'Only for square systems'], correct: 0,
        explain: '<i>B</i> keeps all the columns of <i>A</i>, so it keeps its nonzero minors.' },
      { prompt: 'rank <i>A</i> = 2 and the system is incompatible. What is rank <i>B</i>?', options: ['3', '2', '1', '4'], correct: 0,
        explain: 'Incompatible means the ranks differ, and one more column adds at most 1.' }
    ] },
    'p33-compatible': { claim: 'a compatible system has rank <i>B</i> = rank <i>A</i>',
      fix: ['Every minor of <i>B</i> of order <i>r</i> + 1 is 0', 'its columns are combinations of only <i>r</i> columns, so they are dependent'],
      also: [{ lines: [
        ['<i>c</i><sub>1</sub>, …, <i>c<sub>n</sub></i> solve the system, and rank <i>A</i> = <i>r</i>', 'assumed'],
        [`<i>c</i><sub>1</sub>${bv('a')}<sub>1</sub> + ⋯ + <i>c<sub>n</sub></i>${bv('a')}<sub><i>n</i></sub> = ${bv('b')}`, 'add up all the equations'],
        [`Every column of <i>B</i>, ${bv('b')} too, is a combination of the basis columns of <i>A</i>`, 'the columns of <i>A</i> are, and so is a combination of them'],
        ['Every minor of <i>B</i> of order <i>r</i> + 1 is 0', 'its columns are combinations of only <i>r</i> columns, so they are dependent'],
        ['rank <i>B</i> = <i>r</i> = rank <i>A</i>', 'the basis minor of <i>A</i> is a nonzero minor of <i>B</i> of order <i>r</i>']],
        wrong: 1, explain: 'Adding the equations gives one equation, not this. The column equation holds because equation <i>i</i> is its entry <i>i</i>.' }] },
    'c33-alternative': { more: [
      { prompt: 'A system of <i>n</i> equations in <i>n</i> unknowns has exactly one solution. You change the constants. How many solutions now?', options: ['Exactly one again', 'Maybe none', 'Infinitely many', 'It depends on the new constants'], correct: 0,
        explain: 'Exactly one solution means rank <i>A</i> = <i>n</i>, so <i>D</i> ≠ 0. The constants don’t change <i>D</i>, and Cramer’s rule solves every choice.' },
      { prompt: 'A homogeneous system of <i>n</i> equations in <i>n</i> unknowns has only all zeros. Put other constants on the right. Is the system compatible?', options: ['Yes, for every choice of constants', 'Only for some choices', 'No: only zeros on the right work', 'Yes, with infinitely many solutions'], correct: 0,
        explain: 'Only all zeros means the rank is <i>n</i>, so <i>D</i> ≠ 0. Then every choice of constants gives exactly one solution.' }
    ] },
    'p33-converse': { claim: 'a system with rank <i>A</i> = rank <i>B</i> is compatible',
      slip: [2, [`The constant column ${bv('b')} is one of the basis columns`, 'it is a column of <i>B</i>'], `The basis minor was taken inside <i>A</i>, so ${bv('b')} is outside it. What the basis minor theorem gives is that ${bv('b')} is a combination of the basis columns.`] },
    'p33-alternative': { claim: 'for <i>n</i> equations in <i>n</i> unknowns, either every choice of constants gives exactly one solution, or the homogeneous system has another solution than all zeros, never both',
      slip: [2, ['If <i>D</i> = 0, no choice of constants has a solution', 'Cramer’s rule would divide by 0'], 'Cramer’s rule fails, but solutions may still exist: constants that are all 0 always have one. What <i>D</i> = 0 gives is that the rank is less than <i>n</i>.'] },
    // ---------- §3.4 ----------
    'c34-one': { more: [
      { prompt: 'A compatible system in 3 unknowns has rank 2. How many solutions does it have?', options: ['Infinitely many: one for each value of the free unknown', 'Exactly one', 'Exactly two', 'None'], correct: 0,
        explain: 'Rank 2 in 3 unknowns leaves 1 free unknown. Each of its values gives a different solution.' },
      { prompt: 'A compatible system has more unknowns than equations. Can it have exactly one solution?', options: ['No: the rank is below the number of unknowns, so some unknown is free', 'Yes, if <i>D</i> ≠ 0', 'Yes, always', 'Only if it is homogeneous'], correct: 0,
        explain: 'The rank is at most the number of equations, so it is less than the number of unknowns. That leaves a free unknown, and infinitely many solutions.' }
    ] },
    'c34-drop': { more: [
      { prompt: 'A system has rank <i>A</i> = rank <i>B</i> = 2 and 4 equations. How many equations does solving it need?', options: ['2: those through a basis minor', 'All 4', '1', '3'], correct: 0,
        explain: 'The two equations of a basis minor decide everything. The other two are combinations of them, constants included, since the ranks are equal.' },
      { prompt: `${X(0)} + ${X(1)} = 2, &nbsp;2${X(0)} + 2${X(1)} = 5. Can the second equation be dropped?`, options: ['No: its constant isn’t 2·2, so the system is incompatible', 'Yes: its left side is twice the first', 'Yes: it has the same unknowns', 'Only if 5 were 0'], correct: 0,
        explain: 'An equation can be dropped only when its constant follows the same combination as its left side. Here 2·2 = 4 ≠ 5: rank <i>B</i> = 2 > rank <i>A</i> = 1.' }
    ] },
    'c34-free': { more: [
      { prompt: `In a system of rank 2 in ${X(0)}, ${X(1)}, ${X(2)}, ${X(3)}, the minor in ${X(0)}, ${X(2)} isn’t 0. Which unknowns can be free?`, options: [`${X(1)} and ${X(3)}`, `${X(0)} and ${X(2)}`, `Only ${X(3)}`, 'None'], correct: 0,
        explain: `The unknowns of a nonzero minor of order 2 can be the basic ones: ${X(0)}, ${X(2)}. The other two are then free.` },
      { prompt: 'Can different unknowns be free in the same system?', options: ['Yes: any basis minor gives its own basic unknowns', 'No: the free unknowns are always the last ones', 'No: the basis minor is unique', 'Only if the system is homogeneous'], correct: 0,
        explain: 'A system can have several basis minors. Each picks its own basic unknowns, and the solutions are the same set, written another way.' }
    ] },
    'p34-general': { claim: `every solution ${bv('x')} of a system is ${bv('x')}<sub>0</sub> + ${bv('y')}, with ${bv('x')}<sub>0</sub> one solution and ${bv('y')} a solution of the homogeneous system`,
      slip: [3, ['= <i>b<sub>i</sub></i> + <i>b<sub>i</sub></i> = 2<i>b<sub>i</sub></i>', `${bv('x')} and ${bv('x')}<sub>0</sub> both give <i>b<sub>i</sub></i>`], `A difference takes one <i>b<sub>i</sub></i> from the other: <i>b<sub>i</sub></i> − <i>b<sub>i</sub></i> = 0, which is why ${bv('y')} solves the homogeneous system.`] },
    // ---------- §3.5 ----------
    'c35-dim': { more: [
      { prompt: 'A homogeneous system in 3 unknowns has rank 1. What do its solutions form?', options: ['A plane through 0', 'A line through 0', 'Only the point 0', 'All of <i>K</i><sub>3</sub>'], correct: 0,
        explain: '3 − 1 = 2 unknowns are free, so the solutions form a subspace of dimension 2: a plane through 0.' },
      { prompt: 'The solutions of a homogeneous system in 4 unknowns are all of <i>K</i><sub>4</sub>. What is the system?', options: ['Every coefficient is 0', 'It has 4 equations', 'Its <i>D</i> isn’t 0', 'It can’t be'], correct: 0,
        explain: 'Dimension 4 − <i>r</i> = 4 means <i>r</i> = 0, and only the zero matrix has rank 0.' }
    ] },
    'c35-manifold': { more: [
      { prompt: `${bv('x')}<sub>0</sub> solves a compatible system, whose homogeneous system has solutions <i>L</i> of dimension 2. What are all its solutions?`, options: [`${bv('x')}<sub>0</sub> + <i>L</i>: a plane, not always through 0`, '<i>L</i> itself', `Only ${bv('x')}<sub>0</sub>`, `${bv('x')}<sub>0</sub> and 0`], correct: 0,
        explain: `Every solution is ${bv('x')}<sub>0</sub> plus a solution with 0 on the right, so the solutions are the hyperplane ${bv('x')}<sub>0</sub> + <i>L</i>, of dimension 2.` },
      { prompt: 'When do the solutions of a compatible system form a subspace?', options: ['When every constant term is 0', 'Always', 'Never', 'When it has one solution'], correct: 0,
        explain: 'A subspace holds 0, and 0 is a solution only when every constant is 0. Then the system is homogeneous.' }
    ] },
    'c35-count': { more: [
      { prompt: 'A homogeneous system in 5 unknowns has rank 2. How many vectors are in a fundamental system?', options: ['3', '2', '5', '1'], correct: 0,
        explain: 'One for each free unknown: 5 − 2 = 3.' },
      { prompt: 'Is a fundamental system of solutions unique?', options: ['No: any basis of the solutions is one', 'Yes', 'Only for square systems', 'Only when it has one vector'], correct: 0,
        explain: 'A fundamental system is a basis of the solution space, and a subspace of dimension 1 or more has many bases. Other free unknowns give another.' }
    ] },
    'p35-basis': { claim: `a homogeneous system of rank <i>r</i> in <i>n</i> unknowns has solutions of dimension ${nr}`,
      fix: [`${bv('z')} = ${ZV}`, 'its free unknowns are 0, so its basic ones solve a system with <i>D</i> ≠ 0 and 0 on the right'],
      alts: [[0, 1, 2, 3, 4, 5], [0, 2, 1, 3, 4, 5], [0, 2, 3, 1, 4, 5], [0, 2, 3, 4, 1, 5]] },
    // ---------- §3.6 ----------
    'c36-zero': { more: [
      { prompt: 'Is adding 1 to every entry of a row an elementary operation?', options: ['No: it isn’t a swap, a scaling or adding a multiple of another row', 'Yes', 'Only in the first row', 'Only if the row has no zeros'], correct: 0,
        explain: 'And it can change the rank. The rows (1, 2) and (2, 4) have rank 1. Add 1 to the first: (2, 3) and (2, 4), whose minor is 2·4 − 3·2 = 2, so rank 2.' },
      { prompt: 'Is adding row 2 to itself an elementary operation?', options: ['It is the same as multiplying row 2 by 2, which is one', 'No, never', 'Yes, but it changes the rank', 'Only in a square matrix'], correct: 0,
        explain: 'Row 2 + row 2 = 2·row 2, a scaling by 2 ≠ 0, which can be undone by scaling by 1/2.' }
    ] },
    'c36-cols': { more: [
      { prompt: 'You swap two columns of a matrix. Can its rank change?', options: ['No: a swap of columns is elementary', 'Yes: the columns move', 'Only if the columns are equal', 'Only in a square matrix'], correct: 0,
        explain: 'Every minor of the new matrix is a minor of the old with two columns swapped, so it is 0 exactly when the old one was.' },
      { prompt: 'Can elementary operations turn a matrix of rank 2 into one of rank 3?', options: ['No: they never change the rank', 'Yes, with enough of them', 'Only column operations can', 'Only swaps can'], correct: 0,
        explain: 'Each operation keeps the rank, so any number of them does too.' }
    ] },
    'c36-echelon': { more: [
      { prompt: 'A 3 × 5 matrix in echelon form has leading entries in columns 1, 2 and 4. What is its rank?', options: ['3', '2', '5', '4'], correct: 0,
        explain: 'Three leading entries, so three rows aren’t zero, and columns 1, 2, 4 give a triangular minor of order 3 that isn’t 0.' },
      { prompt: 'Why is the rank of an echelon form easy to read?', options: ['The leading entries give a triangular minor that isn’t 0, and the zero rows add nothing', 'Every minor in it is 0', 'Its rows are all equal', 'Its rank is always the number of columns'], correct: 0,
        explain: 'The rows with leading entries and their leading columns make a triangular minor whose diagonal has no 0. Any larger minor uses a zero row.' }
    ] },
    'p36-keep': { claim: 'adding <i>c</i> times row <i>j</i> to row <i>i</i> keeps the rank',
      steps: [
        ['Row <i>i</i> becomes row <i>i</i> + <i>c</i>·row <i>j</i>, and every other row stays', 'the operation'],
        ['Every new row is a combination of the old rows', 'line 1'],
        ['Every old row is a combination of the new rows', 'row <i>i</i> = (row <i>i</i> + <i>c</i>·row <i>j</i>) − <i>c</i>·row <i>j</i>'],
        ['The old rows and the new rows span the same subspace', 'each span holds the other'],
        ['The rank stays the same', 'the rank is the dimension of the span of the rows']],
      alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4]],
      slip: [3, ['The old rows and the new rows span the same subspace', 'every new row is a combination of the old'], 'One way round only puts the new span inside the old. The spans are equal because each holds the other: lines 2 and 3 together.'],
      about: 'Each set of rows is made of combinations of the other, so both span the same subspace, whose dimension is the rank.' },
    // ---------- §4.1 ----------
    'c41-basis': { more: [
      { prompt: 'How many numbers fix a linear form on a space of dimension 5?', options: ['5: its values on a basis', '1', '25', 'Infinitely many'], correct: 0,
        explain: `${LF}(${bv('x')}) = ${ak(1)}${xi(0)} + ⋯ + ${ak(5)}ξ<sub>5</sub> with ${aki} = ${LF}(${ekI}): five values on a basis fix every other value.` },
      { prompt: 'Two linear forms agree on a basis. Are they equal?', options: ['Yes: each is fixed by its values on a basis', 'Only on the basis vectors', 'Only if the basis is the standard one', 'No'], correct: 0,
        explain: 'Every vector is a combination of the basis, and both forms send it to the same combination of the same values.' }
    ] },
    'c41-null': { more: [
      { prompt: `${formH([1, 0, -2])} on <i>K</i><sub>3</sub>. What is the dimension of the set where ${LF} is 0?`, options: ['2', '1', '3', '0'], correct: 0,
        explain: 'One equation of rank 1 in 3 unknowns: 3 − 1 = 2, a plane through 0.' },
      { prompt: `${LF} is a linear form on <i>K</i><sub>3</sub>, not the zero form. What do the vectors with ${LF}(${bv('x')}) = 5 form?`, options: ['A plane that misses 0', 'A plane through 0', 'A line through 0', 'Just one vector'], correct: 0,
        explain: `${LF}(${ZV}) = 0, not 5, so ${ZV} isn’t in it. It is one solution plus the plane where ${LF} is 0: a hyperplane of dimension 2 that misses ${ZV}.` }
    ] },
    'c41-space': { more: [
      { prompt: `${LF} is a linear form. Is 3${LF}, with (3${LF})(${bv('x')}) = 3·${LF}(${bv('x')}), one too?`, options: ['Yes: it keeps sums and multiples, since ' + LF + ' does', 'No: its values grow', 'Only on <i>K</i><sub>1</sub>', `Only if ${LF}(${ev(0)}) = 0`], correct: 0,
        explain: `3${LF}(${bv('x')} + ${bv('y')}) = 3${LF}(${bv('x')}) + 3${LF}(${bv('y')}), and 3${LF}(α${bv('x')}) = α·3${LF}(${bv('x')}). In a basis, every coefficient is tripled.` },
      { prompt: `${LF}<sub>1</sub>(${bv('x')}) = ${linH([2, 1])} and ${LF}<sub>2</sub>(${bv('x')}) = ${linH([1, -1])}. What is ${LF}<sub>1</sub> + ${LF}<sub>2</sub>?`, options: [`3${X(0)}`, `3${X(0)} + 2${X(1)}`, `${X(0)} + 2${X(1)}`, `2${X(0)}`], correct: 0,
        explain: 'The coefficients add: 2 + 1 = 3 and 1 − 1 = 0.' }
    ] },
    'p41-formula': { claim: `a linear form is ${LF}(${bv('x')}) = ${ak(1)}${xi(0)} + ⋯ + <i>a<sub>n</sub></i>${xin}, with ${aki} = ${LF}(${ekI})`,
      slip: [2, [`= ${xi(0)} + ⋯ + ${xin}`, `${LF} keeps multiples`], `Keeping multiples brings each ${xi(0)} out in front: ${LF}(${xi(0)}${ev(0)}) = ${xi(0)}${LF}(${ev(0)}). The value ${LF}(${ev(0)}) stays.`] },
    // ---------- §4.2 ----------
    'c42-columns': { more: [
      { prompt: `${OA} sends <i>K</i><sub>3</sub> to <i>K</i><sub>2</sub>. What size is its matrix?`, options: ['2 × 3', '3 × 2', '3 × 3', '2 × 2'], correct: 0,
        explain: `A column for each basis vector of <i>K</i><sub>3</sub>, holding its image’s 2 components: 2 rows, 3 columns.` },
      { prompt: `What is the matrix of the identity ${OE}, with ${OE}${bv('x')} = ${bv('x')}, in any basis?`, options: ['1 down the diagonal, 0 elsewhere', 'All zeros', 'It depends on the basis', 'All 1s'], correct: 0,
        explain: `${OE}${ekI} = ${ekI}, whose components are 1 in place <i>k</i> and 0 elsewhere: that is column <i>k</i>.` }
    ] },
    'c42-proj': { more: [
      { prompt: `${OP} projects onto ${L1} along ${L2}. Where does it send a vector of ${L1}?`, options: ['To itself', `To ${ZV}`, `Into ${L2}`, 'To twice itself'], correct: 0,
        explain: `A vector of ${L1} splits as itself + ${ZV}, and ${OP} keeps the part in ${L1}.` },
      { prompt: `${OP} projects onto ${L1} along ${L2}. Which vectors does it send to ${ZV}?`, options: [`Exactly those of ${L2}`, `Only ${ZV}`, `Those of ${L1}`, 'None'], correct: 0,
        explain: `${OP}${bv('x')} = ${ZV} when the part of ${bv('x')} in ${L1} is ${ZV}: when ${bv('x')} lies in ${L2}.` }
    ] },
    'c42-zero': { more: [
      { prompt: 'Does the matrix of an operator depend on the basis?', options: ['Yes: its columns are components, and components change with the basis', 'No: an operator has one matrix', 'Only its size does', 'Only for the identity'], correct: 0,
        explain: `Column <i>k</i> holds the components of ${OA}${ekI} in the basis, so another basis can give other columns.` },
      { prompt: `Two operators on <i>K</i><sub>3</sub> have the same matrix in one basis. Are they equal?`, options: ['Yes: they agree on the basis, so on every vector', 'Only on the basis vectors', 'Only if the basis is the standard one', 'No'], correct: 0,
        explain: 'Equal columns say they send each basis vector to the same place. Both keep sums and multiples, so they agree on every combination.' }
    ] },
    'p42-components': { claim: `the components of ${bv('y')} = ${OA}${bv('x')} are ${etaI} = ${rowAI()}`, fix: P42[2],
      alts: [[0, 1, 2, 3, 4], [0, 2, 1, 3, 4], [2, 0, 1, 3, 4]], // line 3 reads the matrix, and needs neither line before it
      also: [{ lines: P42.map((s, i) => (i === 1 ? [`${OA}${bv('x')} = ${OA}${ev(0)} + ⋯ + ${OA}${ein}`, `${OA} keeps sums`] : s)), wrong: 1,
        explain: `The components stay as multiples: ${OA}(${xi(0)}${ev(0)}) = ${xi(0)}${OA}${ev(0)}, since ${OA} keeps multiples too. Without them the ξ’s are lost.` }] },
    // ---------- §4.3 ----------
    'c43-order': { more: [
      { prompt: `On <i>K</i><sub>2</sub>, ${OA}(${X(0)}, ${X(1)}) = (${X(1)}, ${X(0)}) and ${OB}(${X(0)}, ${X(1)}) = (${X(0)}, 0). Is ${OA}${OB} = ${OB}${OA}?`, options: [`No: ${OA}${OB} sends (1, 0) to (0, 1), and ${OB}${OA} sends it to (0, 0)`, 'Yes: operators always commute', 'Yes: both are linear', 'Only at (0, 0)'], correct: 0,
        explain: `(${OA}${OB})(1, 0) = ${OA}(1, 0) = (0, 1), but (${OB}${OA})(1, 0) = ${OB}(0, 1) = (0, 0).` },
      { prompt: `${OD}<i>p</i> = <i>p</i>′ and ${OX}<i>p</i> = <i>xp</i>. What is ${OD}${OX} − ${OX}${OD}?`, options: [`${OE}, the identity`, 'The zero operator', OD, OX], correct: 0,
        explain: `${OD}${OX}<i>p</i> = (<i>xp</i>)′ = <i>p</i> + <i>xp</i>′ and ${OX}${OD}<i>p</i> = <i>xp</i>′. The difference is <i>p</i> itself.` }
    ] },
    'c43-proj': { more: [
      { prompt: `${OP} projects onto ${L1} along ${L2}. What is ${OE} − ${OP}?`, options: [`The projection onto ${L2} along ${L1}`, 'The zero operator', OP, OE], correct: 0,
        explain: `${bv('x')} = ${bv('y')} + ${bv('z')} with ${bv('y')} in ${L1} and ${bv('z')} in ${L2}, so (${OE} − ${OP})${bv('x')} = ${bv('x')} − ${bv('y')} = ${bv('z')}: it keeps the part in ${L2}.` },
      { prompt: `${OP} projects onto ${L1} along ${L2}, and <i>Q</i> onto ${L2} along ${L1}. What is ${OP}<i>Q</i>?`, options: ['The zero operator', OP, '<i>Q</i>', OE], correct: 0,
        explain: `<i>Q</i>${bv('x')} lies in ${L2}, and ${OP} sends every vector of ${L2} to ${ZV}.` }
    ] },
    'c43-zero': { more: [
      { prompt: `On the polynomials of degree at most 1, ${OD}<i>p</i> = <i>p</i>′. What is ${OD}²?`, options: [`The zero operator, though ${OD} isn’t`, OD, 'The identity', `2${OD}`], correct: 0,
        explain: '(<i>a</i> + <i>bx</i>)′ = <i>b</i>, and <i>b</i>′ = 0. So applying it twice gives 0.' },
      { prompt: `${OA}${OB} is the zero operator. Is ${OB}${OA} zero too?`, options: [`Not always: ${OA}(${X(0)}, ${X(1)}) = (${X(0)}, 0) and ${OB}(${X(0)}, ${X(1)}) = (0, ${X(0)}) give ${OA}${OB} = 0 but ${OB}${OA} ≠ 0`, 'Yes, always', `Yes, if ${OA} isn’t zero`, 'Only on <i>K</i><sub>1</sub>'], correct: 0,
        explain: `(${OA}${OB})(${X(0)}, ${X(1)}) = ${OA}(0, ${X(0)}) = (0, 0), but (${OB}${OA})(${X(0)}, ${X(1)}) = ${OB}(${X(0)}, 0) = (0, ${X(0)}).` }
    ] },
    'p43-linear': { claim: `the product ${OA}${OB} of two linear operators is linear`,
      steps: [
        [`(${OA}${OB})(${bv('x')} + ${bv('y')}) = ${OA}(${OB}(${bv('x')} + ${bv('y')}))`, `the product applies ${OB}, then ${OA}`],
        [`= ${OA}(${OB}${bv('x')} + ${OB}${bv('y')})`, `${OB} is linear`],
        [`= (${OA}${OB})${bv('x')} + (${OA}${OB})${bv('y')}`, `${OA} is linear`],
        [`(${OA}${OB})(α${bv('x')}) = ${OA}(α${OB}${bv('x')})`, `${OB} is linear`],
        [`= α(${OA}${OB})${bv('x')}`, `${OA} is linear`],
        [`${OA}${OB} is linear`, 'it keeps sums and multiples']],
      alts: [[0, 1, 2, 3, 4, 5], [3, 4, 0, 1, 2, 5]],
      slip: [4, [`= (${OB}${OA})(α${bv('x')})`, `${OA} is linear`], `${OA} brings α out in front: ${OA}(α${OB}${bv('x')}) = α${OA}(${OB}${bv('x')}) = α(${OA}${OB})${bv('x')}. Linearity never swaps the operators.`],
      about: 'Each operator in turn passes sums and multiples through, so their product does too.' },
    // ---------- §4.4 ----------
    'c44-size': { more: [
      { prompt: `${IA} is 3 × 2 and ${IB} is 3 × 2. Is ${IA}${IB} defined?`, options: ['No: a row of A has 2 entries, a column of B has 3', 'Yes: it is 3 × 2', 'Yes: it is 3 × 3', 'Yes: it is 2 × 2'], correct: 0,
        explain: 'Row times column needs them equally long. Here 2 and 3 differ, so the product isn’t defined. B’s transpose would fit.' },
      { prompt: `${IA} is 1 × 3 and ${IB} is 3 × 1. What size is ${IB}${IA}?`, options: ['3 × 3', '1 × 1', '3 × 1', 'It isn’t defined'], correct: 0,
        explain: `A row of ${IB} has 1 entry and a column of ${IA} has 1, so it is defined: 3 rows from ${IB}, 3 columns from ${IA}. ${IA}${IB} would be 1 × 1.` }
    ] },
    'c44-order': { more: [
      { prompt: `What is the matrix of ${OA} + ${OB}?`, options: ['The sum of their matrices, entry by entry', 'Their product', 'The larger of the two', 'It depends on the order'], correct: 0,
        explain: `Column <i>k</i> holds (${OA} + ${OB})${ekI} = ${OA}${ekI} + ${OB}${ekI}: the sum of the two columns.` },
      { prompt: `Column <i>j</i> of ${IA}${IB} is what?`, options: [`${IA} times column <i>j</i> of ${IB}`, `${IB} times column <i>j</i> of ${IA}`, `Column <i>j</i> of ${IA} times column <i>j</i> of ${IB}`, `Row <i>j</i> of ${IA}`], correct: 0,
        explain: `Each entry of column <i>j</i> is a row of ${IA} times column <i>j</i> of ${IB}: all together, ${IA} applied to that column.` }
    ] },
    'c44-identity': { more: [
      { prompt: `<i>O</i> is the zero matrix. What is ${IA}<i>O</i>?`, options: ['<i>O</i>', IA, '<i>E</i>', 'It isn’t defined'], correct: 0,
        explain: 'Every column of O is 0, and any row times 0 is 0.' },
      { prompt: 'What is the matrix of the identity operator in a basis?', options: ['<i>E</i>: 1 down the diagonal, 0 elsewhere', 'All 1s', 'It depends on the basis', 'The zero matrix'], correct: 0,
        explain: `The identity sends ${ekI} to ${ekI}, whose components are 1 in place <i>k</i> and 0 elsewhere: column <i>k</i> of <i>E</i>.` }
    ] },
    'p44-entry': { claim: `the matrix of ${OA}${OB} has entries <i>c</i><sub><i>ij</i></sub> = <i>a</i><sub><i>i</i>1</sub><i>b</i><sub>1<i>j</i></sub> + ⋯ + <i>a</i><sub><i>in</i></sub><i>b</i><sub><i>nj</i></sub>`,
      slip: [1, [`(${OA}${OB})${bv('e')}<sub><i>j</i></sub> = <i>b</i><sub>1<i>j</i></sub>${OA}${ev(0)} + ⋯ + <i>b</i><sub><i>nj</i></sub>${OA}${ein}`, `${OB} keeps sums and multiples`], `Here ${OA} acts on the combination ${OB}${bv('e')}<sub><i>j</i></sub>, so it is ${OA} that must keep sums and multiples, not ${OB}.`] },
    // ---------- §4.5 ----------
    'c45-assoc': { more: [
      { prompt: `Is ${IA}${IB} = ${IB}${IA} for all square matrices of one size?`, options: ['No: ‖1 1; 0 1‖ and ‖1 0; 1 1‖ give different products', 'Yes', 'Yes, if both are 2 × 2', 'Only their determinants differ'], correct: 0,
        explain: 'The two products are ‖2 1; 1 1‖ and ‖1 1; 1 2‖. Their determinants agree, 1 each, but the matrices don’t.' },
      { prompt: `Is (${IA} + ${IB})² = ${IA}² + 2${IA}${IB} + ${IB}²?`, options: [`Only when ${IA}${IB} = ${IB}${IA}`, 'Always', 'Never', 'Only for 2 × 2'], correct: 0,
        explain: `(${IA} + ${IB})² = ${IA}² + ${IA}${IB} + ${IB}${IA} + ${IB}². The middle is 2${IA}${IB} only when ${IB}${IA} = ${IA}${IB}.` }
    ] },
    'c45-transpose': { more: [
      { prompt: `What is (${IA}${IB}${IC})ᵀ?`, options: [`${IC}ᵀ${IB}ᵀ${IA}ᵀ`, `${IA}ᵀ${IB}ᵀ${IC}ᵀ`, `${IB}ᵀ${IA}ᵀ${IC}ᵀ`, `${IC}${IB}${IA}`], correct: 0,
        explain: `(${IA}(${IB}${IC}))ᵀ = (${IB}${IC})ᵀ${IA}ᵀ = ${IC}ᵀ${IB}ᵀ${IA}ᵀ: the order reverses, one pair at a time.` },
      { prompt: `${IA} is 2 × 3. What size is ${IA}${IA}ᵀ?`, options: ['2 × 2', '3 × 3', '2 × 3', 'It isn’t defined'], correct: 0,
        explain: `${IA}ᵀ is 3 × 2, so (2 × 3)(3 × 2) is 2 × 2. ${IA}ᵀ${IA} would be 3 × 3.` }
    ] },
    'c45-det': { more: [
      { prompt: `${IA} is 3 × 3 with det ${IA} = 2. What is det 2${IA}?`, options: ['16', '4', '8', '2'], correct: 0,
        explain: `2${IA} doubles each of 3 rows, and each row brings a factor 2: 2³·2 = 16. It is also det(2<i>E</i>)·det ${IA} = 8·2.` },
      { prompt: `det ${IA}${IB} = 0. What follows?`, options: [`det ${IA} = 0 or det ${IB} = 0`, `${IA} or ${IB} is the zero matrix`, `${IA}${IB} = ${IB}${IA}`, 'Nothing'], correct: 0,
        explain: `det ${IA} · det ${IB} = 0, and a product of numbers is 0 only when a factor is. The matrices themselves need not be zero.` }
    ] },
    'p45-transpose': { claim: `(${IA}${IB})ᵀ = ${IBT}${IAT}`, fix: P45[3],
      also: [{ lines: P45.map((s, i) => (i === 0 ? [`Entry (<i>i</i>, <i>j</i>) of (${IA}${IB})ᵀ is entry (<i>i</i>, <i>j</i>) of ${IA}${IB}`, 'transposing keeps each entry'] : s)), wrong: 0,
        explain: 'Transposing moves entry (j, i) to place (i, j). It keeps the numbers, but not their places.' }] },
    // ---------- §4.6 ----------
    'c46-range': { more: [
      { prompt: `${IA} is a 3 × 3 matrix of rank 2. What is its range?`, options: ['A plane through 0 in K₃', 'A line', 'All of K₃', 'Two vectors'], correct: 0,
        explain: 'The range is spanned by the columns, and its dimension is the rank: 2, a plane through 0.' },
      { prompt: `When is ${bv('y')} in the range of ${IA}?`, options: [`When ${IA}${bv('x')} = ${bv('y')} has a solution`, `When ${IA}${bv('y')} = ${ZV}`, `When ${bv('y')} is a row of ${IA}`, 'Always'], correct: 0,
        explain: `The range is all ${IA}${bv('x')}. So ${bv('y')} is in it exactly when some ${bv('x')} gives ${IA}${bv('x')} = ${bv('y')}: when the system is compatible.` }
    ] },
    'c46-null': { more: [
      { prompt: `${IA} on <i>K</i><sub>4</sub> has null space {${ZV}}. What is its rank?`, options: ['4', '0', '3', '1'], correct: 0,
        explain: `dim ${TA} + dim ${NA} = 4 with dim ${NA} = 0, so the rank is 4.` },
      { prompt: `${IA} is a 2 × 3 matrix, sending <i>K</i><sub>3</sub> to <i>K</i><sub>2</sub>. Can its null space be {${ZV}}?`, options: ['No: its rank is at most 2, so the null space has dimension at least 1', 'Yes, if its rows are independent', 'Yes, always', 'Only if it is zero'], correct: 0,
        explain: `The rank is at most 2, the number of rows, so dim ${NA} = 3 − rank ≥ 1.` }
    ] },
    'c46-product': { more: [
      { prompt: `Why is rank ${IA}${IB} ≤ rank ${IB}?`, options: [`${IA}${IB} sends to ${ZV} every vector ${IB} does, so its null space is at least as big`, `Because ${IA}${IB} = ${IB}${IA}`, `Because ${IB} acts last`, 'It isn’t'], correct: 0,
        explain: `If ${IB}${bv('x')} = ${ZV} then ${IA}${IB}${bv('x')} = ${ZV}. A larger null space means a smaller rank, as dimensions add to <i>n</i>.` },
      { prompt: `${IB} is square with det ${IB} ≠ 0. How does rank ${IA}${IB} compare with rank ${IA}?`, options: ['They are equal', 'rank AB is smaller', 'rank AB is larger', 'It can be anything'], correct: 0,
        explain: `${IB} sends <i>K<sub>n</sub></i> onto all of <i>K<sub>n</sub></i>, so ${IA}${IB} has the same range as ${IA}. The rank bounds agree: rank ${IA} + <i>n</i> − <i>n</i> ≤ rank ${IA}${IB} ≤ rank ${IA}.` }
    ] },
    'p46-rank': { claim: `rank ${IA}${IB} ≤ rank ${IA}`,
      steps: [
        [`(${IA}${IB})${bv('x')} = ${IA}(${IB}${bv('x')})`, `the product applies ${IB}, then ${IA}`],
        [`(${IA}${IB})${bv('x')} lies in ${TA} for every ${bv('x')}`, `it is ${IA} of the vector ${IB}${bv('x')}`],
        [`<i>T</i>(${IA}${IB}) is a subspace of ${TA}`, 'line 2 holds for every vector of it'],
        [`dim <i>T</i>(${IA}${IB}) ≤ dim ${TA}`, 'a subspace has no larger dimension'],
        [`rank ${IA}${IB} ≤ rank ${IA}`, 'the rank is the dimension of the range']],
      slip: [2, [`<i>T</i>(${IA}${IB}) = ${TA}`, 'line 2 holds for every vector of it'], `Line 2 only puts <i>T</i>(${IA}${IB}) inside ${TA}. It can be smaller: with ${IB} the zero matrix, it is {${ZV}}.`],
      about: `The range of ${IA}${IB} sits inside the range of ${IA}, so its dimension, the rank, is no larger.` },
    // ---------- §4.7 ----------
    'c47-invertible': { more: [
      { prompt: `${IA} on <i>K<sub>n</sub></i> sends only ${ZV} to ${ZV}. What follows?`, options: [`${IA} has an inverse`, `${IA} = ${IE}`, `det ${IA} = 0`, 'Nothing'], correct: 0,
        explain: `Its null space is {${ZV}}, so its rank is <i>n</i> and det ${IA} ≠ 0: ${IA} has an inverse.` },
      { prompt: `det ${IA} = 4. What is det ${IAI}?`, options: ['1/4', '4', '−4', '16'], correct: 0,
        explain: `${IA}${IAI} = ${IE}, so det ${IA} · det ${IAI} = det ${IE} = 1, and det ${IAI} = 1/4.` }
    ] },
    'c47-product': { more: [
      { prompt: `What is (${IAI})<sup>−1</sup>?`, options: [IA, IAI, IE, 'It need not exist'], correct: 0,
        explain: `${IAI}${IA} = ${IA}${IAI} = ${IE}, so ${IA} undoes ${IAI}.` },
      { prompt: `${IA} has an inverse. What is (${IA}ᵀ)<sup>−1</sup>?`, options: [`(${IAI})ᵀ`, `${IAI}`, `${IA}`, `−${IA}ᵀ`], correct: 0,
        explain: `Transpose ${IA}${IAI} = ${IE}: (${IAI})ᵀ${IA}ᵀ = ${IE}ᵀ = ${IE}. So (${IAI})ᵀ undoes ${IA}ᵀ.` }
    ] },
    'c47-dim': { more: [
      { prompt: 'What is the dimension of the space of all 2 × 2 matrices?', options: ['4', '2', '8', '16'], correct: 0,
        explain: '<i>E</i><sub>11</sub>, <i>E</i><sub>12</sub>, <i>E</i><sub>21</sub>, <i>E</i><sub>22</sub>: one for each entry.' },
      { prompt: `What are the components of ${matx([[3, -1], [0, 2]])} in the basis <i>E</i><sub>11</sub>, <i>E</i><sub>12</sub>, <i>E</i><sub>21</sub>, <i>E</i><sub>22</sub>?`, options: ['(3, −1, 0, 2)', '(3, 0, −1, 2)', '(3, 2)', '(1, 1, 0, 1)'], correct: 0,
        explain: 'Each entry is the component of its own <i>E<sub>ij</sub></i>: 3<i>E</i><sub>11</sub> − <i>E</i><sub>12</sub> + 2<i>E</i><sub>22</sub>.' }
    ] },
    // §5.5 since 2026-12-14 (the id is from when it was §4.7's)
    'c47-similar': { more: [
      { prompt: `An operator has matrix ${IA} in one basis and ${IB} in another. Which must be equal?`, options: [`det ${IA} and det ${IB}`, `${IA} and ${IB}`, `The first rows`, 'Nothing'], correct: 0,
        explain: `${IB} = ${IPI}${IA}${IP}, so det ${IB} = det ${IPI} · det ${IA} · det ${IP} = det ${IA}, since det ${IPI} · det ${IP} = 1.` },
      { prompt: `Is the trace, the sum of the diagonal, the same in every basis?`, options: ['Yes', 'No, only the determinant is', 'Only for 2 × 2', 'Only for triangular matrices'], correct: 0,
        explain: `It is: the trace is a coefficient of det(${IA} − ${LAM}${IE}), which doesn’t change with the basis. The entries themselves do.` }
    ] },
    'p47-inverse': { claim: `(${IA}${IB})<sup>−1</sup> = ${INV(IB)}${IAI}`,
      slip: [1, [`= ${IB}${INV(IB)}${IA}${IAI}`, 'matrices can be moved past each other'], `Matrices don’t commute in general (§4.5). Only the grouping can change, so ${IB}${INV(IB)} must stay where it is, between ${IA} and ${IAI}.`] },
    // ---------- §4.8 ----------
    'c48-def': { more: [
      { prompt: `Is the null space of ${IA} invariant under ${IA}?`, options: [`Yes: ${IA} sends each of its vectors to ${ZV}, which lies in it`, 'Only if it is {0}', 'Only if A has an inverse', 'No'], correct: 0,
        explain: `For ${bv('x')} in the null space, ${IA}${bv('x')} = ${ZV}, and ${ZV} is in every subspace.` },
      { prompt: `Is the range of ${IA} invariant under ${IA}?`, options: [`Yes: ${IA} of anything lies in the range`, 'Only if A has an inverse', 'Only if the range is everything', 'No'], correct: 0,
        explain: `The range holds every ${IA}${bv('y')}, so in particular ${IA}${bv('x')} for ${bv('x')} in the range.` }
    ] },
    'c48-line': { more: [
      { prompt: 'The plane is turned through 90° about 0. Which lines through 0 are invariant?', options: ['None', 'Every one', 'The two axes', 'Only the line y = x'], correct: 0,
        explain: 'A quarter turn moves every line to the line perpendicular to it, so none stays. This operator has no eigenvector among real vectors.' },
      { prompt: `<i>D</i> = <i>d</i>/<i>dx</i> on ${P2}. Which is invariant under <i>D</i>?`, options: ['The polynomials of degree at most 1', 'The multiples of x²', 'The multiples of x', 'None of these'], correct: 0,
        explain: '<i>D</i> lowers the degree, so degree at most 1 stays degree at most 1 (in fact at most 0). <i>x</i>² goes to 2<i>x</i>, and <i>x</i> to 1: those lines move.' }
    ] },
    'c48-block': { more: [
      { prompt: `<i>K</i><sub>3</sub> = <i>L</i><sub>1</sub> ⊕ <i>L</i><sub>2</sub>, a line spanned by ${bv('f')}<sub>1</sub> and a plane spanned by ${bv('f')}<sub>2</sub>, ${bv('f')}<sub>3</sub>, both invariant. What does ${IA}’s matrix look like in the basis ${bv('f')}<sub>1</sub>, ${bv('f')}<sub>2</sub>, ${bv('f')}<sub>3</sub>?`,
        options: ['A 1 × 1 block and a 2 × 2 block on the diagonal, zeros elsewhere', 'Diagonal', 'Zeros in row 1 only', 'Any matrix at all'], correct: 0,
        explain: `${IA}${bv('f')}<sub>1</sub> stays in <i>L</i><sub>1</sub> and ${IA}${bv('f')}<sub>2</sub>, ${IA}${bv('f')}<sub>3</sub> stay in <i>L</i><sub>2</sub>, so each column uses only its own block.` },
      { prompt: `The line through ${bv('f')}<sub>1</sub> is invariant under ${IA}. In a basis starting with ${bv('f')}<sub>1</sub>, what is column 1 of the matrix?`, options: ['(λ, 0, …, 0) for some λ', '(1, 0, …, 0)', '(0, …, 0)', 'Anything'], correct: 0,
        explain: `${IA}${bv('f')}<sub>1</sub> = ${LAM}${bv('f')}<sub>1</sub>, whose components are ${LAM} and then zeros.` }
    ] },
    'p48-commute': { claim: `${IA} sends the null space of ${IB} into itself when ${IA}${IB} = ${IB}${IA}`, fix: P48[3],
      also: [{ lines: P48.map((s, i) => (i === 2 ? [`= (${IA}${IB})${bv('x')}`, 'any two operators commute'] : s)), wrong: 2,
        explain: `Operators don’t commute in general. Line 3 is right only because ${IA}${IB} = ${IB}${IA} was given.` }] },
    // ---------- §4.9 ----------
    'c49-char': { more: [
      { prompt: `When is 0 an eigenvalue of ${IA}?`, options: [`When det ${IA} = 0`, `When ${IA} has a 0 on its diagonal`, 'Never', 'Always'], correct: 0,
        explain: `0 is an eigenvalue when ${IA}${bv('x')} = ${ZV} for some ${bv('x')} ≠ ${ZV}: exactly when det ${IA} = det(${IA} − 0${IE}) = 0.` },
      { prompt: `${IA} is triangular. What are its eigenvalues?`, options: ['Its diagonal entries', 'Its first row', 'All 1', 'Its determinant'], correct: 0,
        explain: `${IA} − ${LAM}${IE} is triangular too, so its determinant is the product of (<i>a<sub>ii</sub></i> − ${LAM}): zero exactly at the diagonal entries.` }
    ] },
    'c49-indep': { more: [
      { prompt: `${IA} on <i>K</i><sub>3</sub> has three different eigenvalues. In a basis of eigenvectors, its matrix is:`, options: ['Diagonal, with the eigenvalues', 'The identity', 'Triangular with ones', 'Unchanged'], correct: 0,
        explain: `${IA}${bv('f')}<sub><i>k</i></sub> = ${LAM}<sub><i>k</i></sub>${bv('f')}<sub><i>k</i></sub>, so column <i>k</i> has ${LAM}<sub><i>k</i></sub> in place <i>k</i> and zeros elsewhere.` },
      { prompt: `${bv('x')} is an eigenvector of ${IA} with eigenvalue ${LAM}. What is ${IA}²${bv('x')}?`, options: [`${LAM}²${bv('x')}`, `2${LAM}${bv('x')}`, `${LAM}${bv('x')}`, `${ZV}`], correct: 0,
        explain: `${IA}(${IA}${bv('x')}) = ${IA}(${LAM}${bv('x')}) = ${LAM}${IA}${bv('x')} = ${LAM}²${bv('x')}.` }
    ] },
    'c49-count': { more: [
      { prompt: `${LAM} = 2 is a double root of the characteristic equation of a 2 × 2 matrix. How many independent eigenvectors can it have for ${LAM} = 2?`, options: ['1 or 2', 'Exactly 2', 'Exactly 1', 'None'], correct: 0,
        explain: `${matx([[2, 0], [0, 2]])} has two, (1, 0) and (0, 1). ${matx([[2, 0], [1, 2]])} has only the multiples of (0, 1): (${IA} − 2${IE})${bv('x')} = ${ZV} says ${X(0)} = 0.` },
      { prompt: `A 2 × 2 matrix has the characteristic polynomial ${LAM}² − 5${LAM} + 6. What are its eigenvalues?`, options: ['2 and 3', '1 and 6', '5 and 6', '−2 and −3'], correct: 0,
        explain: `${LAM}² − 5${LAM} + 6 = (${LAM} − 2)(${LAM} − 3).` }
    ] },
    'p49-indep': { claim: `eigenvectors ${IX}, ${IY} with eigenvalues ${LAM} ≠ ${MU} are independent`,
      steps: [
        [`α${IX} + β${IY} = ${ZV}`, 'suppose so; we show α = β = 0'],
        [`α${LAM}${IX} + β${MU}${IY} = ${ZV}`, `apply ${IA} to line 1`],
        [`β(${MU} − ${LAM})${IY} = ${ZV}`, `line 2 minus ${LAM} times line 1`],
        ['β = 0', `${MU} − ${LAM} ≠ 0 and ${IY} ≠ ${ZV}`],
        ['α = 0', `line 1 becomes α${IX} = ${ZV}, and ${IX} ≠ ${ZV}`]],
      slip: [2, [`β(${MU} − ${LAM})${IY} = ${ZV}`, 'line 2 minus line 1'], `Line 2 minus line 1 leaves α(${LAM} − 1)${IX} behind. It is ${LAM} times line 1 that removes ${IX}.`],
      about: `Applying ${IA} and subtracting ${LAM} times the start removes ${IX}, which forces β = 0, and then α = 0.` },
    // ---------- §5.1 ----------
    'c51-columns': { more: [
      { prompt: `${fv(0)} = ${ev(0)} + 2${ev(1)} and ${fv(1)} = ${ev(1)}. Which is ${IP}?`, options: [matx([[1, 0], [2, 1]]), matx([[1, 2], [0, 1]]), matx([[2, 1], [1, 0]]), matx([[1, 0], [0, 2]])], correct: 0,
        explain: `${fv(0)} gives column 1, (1, 2), and ${fv(1)} gives column 2, (0, 1).` },
      { prompt: `The columns of ${IP} are (1, 1) and (0, 1). What is ${fv(1)}?`, options: [ev(1), `${ev(0)} + ${ev(1)}`, ev(0), `${ev(0)} − ${ev(1)}`], correct: 0,
        explain: `Column 2 holds the coefficients of ${fv(1)}: 0·${ev(0)} + 1·${ev(1)} = ${ev(1)}.` }
    ] },
    'c51-nonsingular': { more: [
      { prompt: `The columns of a 3 × 3 matrix are given, and its determinant is 0. Are the columns a new basis?`, options: ['No: they are dependent', 'Yes, in a different order', 'Yes, of a plane', 'Only if no column is zero'], correct: 0,
        explain: 'A determinant of 0 means dependent columns, and dependent vectors are never a basis.' },
      { prompt: 'Is every matrix with a determinant other than 0 the change matrix of some new basis?', options: ['Yes: its columns are independent, so they are a basis', 'Only if its determinant is 1', 'Only if it is triangular', 'Only if its entries are whole numbers'], correct: 0,
        explain: '<i>n</i> independent columns in <i>K<sub>n</sub></i> are a basis, and that basis has this matrix as its change matrix.' }
    ] },
    'c51-same': { more: [
      { prompt: `Each new basis vector of <i>K</i><sub>3</sub> is the old one doubled: ${bv('f')}<sub><i>k</i></sub> = 2${bv('e')}<sub><i>k</i></sub>. What is ${IP}?`, options: [`2${IE}: 2s down the diagonal, 0 elsewhere`, IE, 'All entries 2', 'A 2 in the corner, 1s elsewhere on the diagonal'], correct: 0,
        explain: `Column <i>k</i> holds the coefficients of 2${bv('e')}<sub><i>k</i></sub>: 2 in place <i>k</i>, 0 elsewhere.` },
      { prompt: `${fv(0)} = 3${ev(0)} and ${fv(1)} = −${ev(1)}. Which is ${IP}?`, options: [matx([[3, 0], [0, -1]]), matx([[3, -1], [0, 0]]), matx([[0, 3], [-1, 0]]), matx([[1, 0], [0, 1]])], correct: 0,
        explain: 'Each new vector is a multiple of one old vector, so the multiples sit on the diagonal.' }
    ] },
    'p51-basis': { claim: `the columns of any ${IP} with det ${IP} ≠ 0 are a new basis`,
      slip: [1, [`The columns of ${IP} are dependent`, `det ${IP} ≠ 0`], 'A determinant other than 0 means independent columns. Dependent columns make it 0.'] },
    // ---------- §5.2 ----------
    'c52-order': { more: [
      { prompt: `Do ${IP}${IQ} and ${IQ}${IP} give the same basis ${bv('g')}?`, options: ['Not in general: matrices rarely commute', 'Always', `Only when det ${IP} = 1`, 'Never'], correct: 0,
        explain: `${matx([[1, 1], [0, 1]])}${matx([[1, 0], [1, 1]])} = ${matx([[2, 1], [1, 1]])}, but the other order gives ${matx([[1, 1], [1, 2]])}.` },
      { prompt: `Three changes in a row: by ${IP}, then ${IQ}, then ${IR}. Which matrix goes from the first basis to the last?`, options: [`${IP}${IQ}${IR}`, `${IR}${IQ}${IP}`, `${IQ}${IP}${IR}`, `${IP}${IR}${IQ}`], correct: 0,
        explain: `Two changes give ${IP}${IQ}; the third goes on the right: (${IP}${IQ})${IR}.` }
    ] },
    'c52-back': { more: [
      { prompt: `${fv(0)} = ${ev(0)} + ${ev(1)} and ${fv(1)} = ${ev(1)}. Write ${ev(0)} through the new basis.`, options: [`${fv(0)} − ${fv(1)}`, `${fv(0)} + ${fv(1)}`, fv(0), `${fv(1)} − ${fv(0)}`], correct: 0,
        explain: `${fv(0)} − ${fv(1)} = (${ev(0)} + ${ev(1)}) − ${ev(1)} = ${ev(0)}.` },
      { prompt: `${IP} takes ${bv('e')} to ${bv('f')}, ${IQ} takes ${bv('f')} to ${bv('g')}, and ${IP}${IQ} = ${IE}. What is ${bv('g')}?`, options: [`The old basis ${bv('e')} again`, `The basis ${bv('f')}`, `${bv('e')} doubled`, 'Not a basis'], correct: 0,
        explain: `${IE} changes nothing, so going from ${bv('e')} to ${bv('g')} leaves every vector where it was.` }
    ] },
    'c52-det': { more: [
      { prompt: `det ${IP} = 2. What is det ${IPI}?`, options: ['1/2', '2', '−2', '0'], correct: 0,
        explain: `${IP}${IPI} = ${IE}, so det ${IP} · det ${IPI} = det ${IE} = 1.` },
      { prompt: 'Two changes of basis in a row. Can the matrix of both together be singular?', options: ['No: its determinant is the product of two numbers other than 0', 'Yes, if the two undo each other', 'Yes, if they are in the wrong order', 'Only in <i>K</i><sub>2</sub>'], correct: 0,
        explain: `det ${IP}${IQ} = det ${IP} · det ${IQ}, and neither factor is 0. The two together are one change of basis.` }
    ] },
    'p52-product': { claim: `two changes of basis, by ${IP} and then by ${IQ}, make one change by ${IT} = ${IP}${IQ}`, fix: P52[3],
      also: [{ lines: P52.map((s, i) => (i === 4 ? [`So the change from ${bv('e')} to ${bv('g')} is ${IT} = ${IQ}${IP}`, `line 4 is row <i>i</i> of ${IP} times column <i>k</i> of ${IQ}`] : s)), wrong: 4,
        explain: `Row <i>i</i> of ${IP} times column <i>k</i> of ${IQ} is entry (<i>i</i>, <i>k</i>) of ${IP}${IQ}, not ${IQ}${IP}.` }] },
    // ---------- §5.3 ----------
    'c53-opposite': { more: [
      { prompt: `${bv('x')} = 6${ev(0)}. The new basis is ${fv(0)} = 3${ev(0)}, ${fv(1)} = ${ev(1)}. What is η<sub>1</sub>?`, options: ['2', '18', '6', '3'], correct: 0,
        explain: `6${ev(0)} = 2·(3${ev(0)}) = 2${fv(0)}. The basis vector grew three times, so the component shrank three times.` },
      { prompt: `The bases change by ${IP} and then ${IQ}. How do the components change, from the first basis to the last?`, options: [`By ${IQI}${IPI}`, `By ${IPI}${IQI}`, `By ${IP}${IQ}`, `By ${IQ}${IP}`], correct: 0,
        explain: `The bases change by ${IP}${IQ}, so the components change by (${IP}${IQ})<sup>−1</sup> = ${IQI}${IPI}.` }
    ] },
    'c53-same': { more: [
      { prompt: 'ξ and η are the components of a vector in two bases. When is ξ = η for every vector?', options: [`Only when the bases are the same: ${IP} = ${IE}`, 'Always', `When det ${IP} = 1`, `When ${IP} is diagonal`], correct: 0,
        explain: `η = ${IPI}ξ for every ξ only when ${IPI} = ${IE}.` },
      { prompt: `${bv('x')} = ξ<sub>1</sub>${ev(0)} + ξ<sub>2</sub>${ev(1)} = η<sub>1</sub>${fv(0)} + η<sub>2</sub>${fv(1)}. What is the same on both sides?`, options: [`The vector ${bv('x')}`, 'The numbers ξ<sub>1</sub> and η<sub>1</sub>', 'The basis vectors', 'Nothing'], correct: 0,
        explain: 'Both sides are the one vector, written in two bases.' }
    ] },
    'c53-double': { more: [
      { prompt: `${fv(0)} = −${ev(0)} and ${fv(1)} = ${ev(1)}. A vector has ξ = (3, 4). What is η?`, options: ['(−3, 4)', '(3, −4)', '(3, 4)', '(−3, −4)'], correct: 0,
        explain: `3${ev(0)} + 4${ev(1)} = −3${fv(0)} + 4${fv(1)}.` },
      { prompt: `${bv('f')}<sub><i>k</i></sub> = 3${bv('e')}<sub><i>k</i></sub>. Which rule takes ξ to η?`, options: ['η = ξ/3', 'η = 3ξ', 'η = ξ', 'η = 9ξ'], correct: 0,
        explain: `${IP} = 3${IE}, so η = ${IPI}ξ = ξ/3.` }
    ] },
    'p53-components': { claim: `a vector’s new components are η = ${IPI}ξ`,
      slip: [3, [`The coefficient of ${bv('f')}<sub><i>k</i></sub> is <i>q</i><sub>1<i>k</i></sub>ξ<sub>1</sub> + ⋯ + <i>q<sub>nk</sub></i>ξ<sub><i>n</i></sub>`, `collect each ${bv('f')}<sub><i>k</i></sub>`],
        `${bv('f')}<sub><i>k</i></sub> appears in ${bv('e')}<sub><i>j</i></sub> with <i>q<sub>kj</sub></i>, so its coefficient runs along row <i>k</i>: <i>q</i><sub><i>k</i>1</sub>ξ<sub>1</sub> + ⋯, not down column <i>k</i>.`] },
    // ---------- §5.4 ----------
    'c54-with': { more: [
      { prompt: `Every basis vector is doubled: ${bv('f')}<sub><i>k</i></sub> = 2${bv('e')}<sub><i>k</i></sub>. What happens to the coefficients of a form?`, options: ['They double', 'They halve', 'They stay', 'They are squared'], correct: 0,
        explain: `λ<sub><i>k</i></sub> = ${LF}(2${bv('e')}<sub><i>k</i></sub>) = 2<i>l<sub>k</sub></i>. The components halve, so the products stay the same.` },
      { prompt: `${fv(0)} = ${ev(0)} + ${ev(1)}, and ${LF} has coefficients ${lk(0)} = 3, ${lk(1)} = −1. What is ${lamN(0)}?`, options: ['2', '3', '4', '−3'], correct: 0,
        explain: `${lamN(0)} = ${LF}(${fv(0)}) = ${LF}(${ev(0)}) + ${LF}(${ev(1)}) = 3 + (−1) = 2.` }
    ] },
    'c54-value': { more: [
      { prompt: `${LF} has coefficients λ = (1, 2) in a new basis, and ${bv('x')} has components η = (3, 1) there. What is ${LF}(${bv('x')})?`, options: ['5', '4', '7', 'It needs the old basis'], correct: 0,
        explain: `${LF}(${bv('x')}) = 1·3 + 2·1 = 5, in this basis as in any other.` },
      { prompt: `Why do the new coefficients with the new components give the old value of ${LF}(${bv('x')})?`, options: [`Coefficients change by ${IP} and components by ${IPI}, which cancel`, 'Both stay the same', 'Both change by the same matrix', 'They don’t'], correct: 0,
        explain: `λ = ${IP}ᵀ<i>l</i> and η = ${IPI}ξ, so λ·η = <i>l</i>·(${IP}${IPI}ξ) = <i>l</i>·ξ.` }
    ] },
    'c54-column': { more: [
      { prompt: `λ<sub>3</sub> is the value of ${LF} on which vector?`, options: [fv(2), ev(2), bv('x'), `${fv(0)} + ${fv(1)} + ${fv(2)}`], correct: 0,
        explain: `λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>), so λ<sub>3</sub> = ${LF}(${fv(2)}).` },
      { prompt: `The columns of ${IP} are (1, 0) and (2, 1). ${LF} has coefficients (4, 5). What is λ<sub>2</sub>?`, options: ['13', '4', '5', '14'], correct: 0,
        explain: `λ<sub>2</sub> = ${LF}(${fv(1)}) with ${fv(1)} = (2, 1): 2·4 + 1·5 = 13.` }
    ] },
    'p54-coeffs': { claim: `a form’s new coefficients are λ<sub><i>j</i></sub> = <i>p</i><sub>1<i>j</i></sub>${lk(0)} + ⋯ + <i>p<sub>nj</sub>l<sub>n</sub></i>`,
      steps: [
        [`λ<sub><i>j</i></sub> = ${LF}(${bv('f')}<sub><i>j</i></sub>)`, 'the new coefficients are the values on the new basis'],
        [`= ${LF}(<i>p</i><sub>1<i>j</i></sub>${ev(0)} + ⋯ + <i>p<sub>nj</sub></i>${bv('e')}<sub><i>n</i></sub>)`, `column <i>j</i> of ${IP}`],
        [`= <i>p</i><sub>1<i>j</i></sub>${LF}(${ev(0)}) + ⋯ + <i>p<sub>nj</sub></i>${LF}(${bv('e')}<sub><i>n</i></sub>)`, `${LF} keeps sums and multiples`],
        [`= <i>p</i><sub>1<i>j</i></sub>${lk(0)} + ⋯ + <i>p<sub>nj</sub>l<sub>n</sub></i>`, `<i>l<sub>i</sub></i> = ${LF}(${bv('e')}<sub><i>i</i></sub>)`]],
      slip: [1, [`= ${LF}(<i>p</i><sub><i>j</i>1</sub>${ev(0)} + ⋯ + <i>p<sub>jn</sub></i>${bv('e')}<sub><i>n</i></sub>)`, `row <i>j</i> of ${IP}`], `${bv('f')}<sub><i>j</i></sub> is column <i>j</i> of ${IP}: its coefficients are <i>p</i><sub>1<i>j</i></sub>, …, <i>p<sub>nj</sub></i>, not row <i>j</i>.`],
      about: `Put in ${bv('f')}<sub><i>j</i></sub> through the old basis, take ${LF} inside, and read off the old coefficients.` },
    // ---------- §5.5 ----------
    'c55-kept': { more: [
      { prompt: 'Which part of the characteristic polynomial det(<i>A</i> − λ<i>E</i>) is the same in every basis?', options: ['All of it, every coefficient', 'Only its constant term', 'Only its roots', 'None of it'], correct: 0,
        explain: `${Af} − λ${IE} = ${IPI}(${Ae} − λ${IE})${IP}, so the two determinants are equal as polynomials in λ.` },
      { prompt: `The principal 2 × 2 minors of ${Ae} add up to 5. What do those of ${Af} add up to?`, options: ['5', `5 · det ${IP}`, 'It depends on the basis', '0'], correct: 0,
        explain: 'Their sum is a coefficient of the characteristic polynomial, the same in every basis. The minors themselves may differ.' }
    ] },
    'c55-scalar': { more: [
      { prompt: 'Which operators have the same matrix in every basis?', options: [`The similarities λ${IE}`, 'Every diagonal one', 'Every triangular one', `Only ${IE}`], correct: 0,
        explain: `${IPI}(λ${IE})${IP} = λ${IE} for every ${IP}. A diagonal matrix with two different entries changes when the basis vectors are mixed.` },
      { prompt: `${matx([[1, 1], [0, 1]])} and ${IE} share their trace and determinant. Can they be one operator in two bases?`, options: [`No: ${IE} is ${IE} in every basis`, 'Yes: trace and determinant agree', 'Only on <i>K</i><sub>2</sub>', `Only if det ${IP} = 1`], correct: 0,
        explain: `${IPI}${IE}${IP} = ${IE} always, so ${IE} never becomes ${matx([[1, 1], [0, 1]])}. Equal invariants are needed, but not always enough.` }
    ] },
    'p55-det': { claim: 'an operator’s matrix has the same determinant in every basis',
      slip: [2, [`det ${IP} · det ${Af} = det ${Ae}`, 'the determinant of a product is the product of the determinants'], `The right side of line 1 is ${Ae}${IP}, so its determinant is det ${Ae} · det ${IP}: det ${IP} is on both sides.`] },
    // ---------- §5.6 ----------
    'c56-delta': { more: [
      { prompt: 'What kind of tensor is δ<sub><i>j</i></sub><sup><i>i</i></sup>?', options: ['Mixed, order 2', 'Covariant, order 2', 'Contravariant, order 2', 'An invariant'], correct: 0,
        explain: 'One lower index and one upper, and it changes by one <i>p</i> and one <i>q</i>. The book’s Problem 8 checks it.' },
      { prompt: 'On <i>K</i><sub>3</sub>, what is δ<sub><i>i</i></sub><sup><i>i</i></sup>, summed over <i>i</i>?', options: ['3', '1', '0', '9'], correct: 0,
        explain: 'δ<sub>1</sub><sup>1</sup> + δ<sub>2</sub><sup>2</sup> + δ<sub>3</sub><sup>3</sup> = 1 + 1 + 1 = 3: the trace of <i>E</i>.' }
    ] },
    'c56-contract': { more: [
      { prompt: `Contract ${tz('T', '<i>ij</i>')}${tz('S', '', '<i>jk</i>')} over <i>j</i>. What is left?`, options: ['A mixed tensor of order 2: <i>i</i> down, <i>k</i> up', 'An invariant', 'A tensor of order 4', 'A covariant tensor of order 2'], correct: 0,
        explain: 'The product has order 4; summing <i>j</i>, once down and once up, removes two indices and leaves <i>i</i> and <i>k</i>.' },
      { prompt: `Can ${tz('T', '<i>ij</i>')} be contracted over <i>i</i> and <i>j</i>?`, options: ['No: a contraction pairs an upper index with a lower one', 'Yes, giving its trace', 'Yes, giving a tensor of order 1', 'Only on <i>K</i><sub>2</sub>'], correct: 0,
        explain: 'Two lower indices both change by <i>p</i>, so their sum isn’t δ and doesn’t stay put. The book contracts only an upper index against a lower one.' }
    ] },
    'c56-count': { more: [
      { prompt: 'How many components does a covariant tensor of order 2 on <i>K</i><sub>4</sub> have?', options: ['16', '8', '4', '2'], correct: 0,
        explain: 'Two indices, 4 values each: 4<sup>2</sup> = 16.' },
      { prompt: 'How many components does an invariant have?', options: ['1', '0', '<i>n</i>', '<i>n</i><sup>2</sup>'], correct: 0,
        explain: '<i>n</i><sup>0</sup> = 1: one number, the same in every basis.' }
    ] },
    'p56-trace': { claim: `contracting a mixed tensor ${tz('T', '<i>i</i>', '<i>j</i>')} gives the same number in every basis`, fix: P56[1],
      also: [{ lines: P56.map((s, i) => (i === 3 ? ['= <i>n</i>·<i>T</i>', 'δ is 1 for every <i>i</i> and <i>j</i>'] : s)), wrong: 3,
        explain: 'δ<sub><i>j</i></sub><sup><i>i</i></sup> is 1 only when <i>j</i> = <i>i</i>, so the sum keeps only the terms with <i>j</i> = <i>i</i>: ' + tz('T', '<i>i</i>', '<i>i</i>') + '.' }] }
  });

  /* Unit and Chapter reviews on the path. A chapter is cut into units; each ends with a Unit review, which opens
     once the unit's last Lesson is done, mixes puzzles from that unit, and must be finished to open the next unit.
     The Chapter review opens after the last Unit review (needs) and mixes the whole chapter. Reviews have no stars
     of their own: what you earn in one counts toward the Lessons it draws from. Ids are not in path order: each regroup gave new ids. */
  /* Ids are kept in saves, so a unit whose sections change gets a new id; S.migrate carries finished reviews across.
     R1 (§1.1–§1.3) and R2 (§1.4–§1.5) became R6 and R7; R3 (§1.6–§1.7) and R5 (§1.8–§1.9) became R8 and R9.
     A unit usually holds two or three Lessons; §1.9 stands alone because Laplace's theorem belongs with computing.
     Each review belongs to one chapter (ch) and covers only that chapter's sections. Unit numbers start again at 1
     in each chapter. A new review never takes a retired id (R1, R2, R3, R5: S.migrate maps them) or one in use. */
  const REVIEWS = [
    { id: 'R6', ch: 1, type: 'unit', unit: 1, name: 'Setting up', after: '1.2', title: 'Unit review: §1.1–§1.2', covers: ['1.1', '1.2'] },
    { id: 'R7', ch: 1, type: 'unit', unit: 2, name: 'Building a determinant', after: '1.5', title: 'Unit review: §1.3–§1.5', covers: ['1.3', '1.4', '1.5'] },
    { id: 'R8', ch: 1, type: 'unit', unit: 3, name: 'Solving systems', after: '1.8', title: 'Unit review: §1.6–§1.8', covers: ['1.6', '1.7', '1.8'] },
    { id: 'R9', ch: 1, type: 'unit', unit: 4, name: 'Reading the rank', after: '1.9', title: 'Unit review: §1.9', covers: ['1.9'] },
    { id: 'R2.1', ch: 2, type: 'unit', unit: 1, name: 'Vectors and their spaces', after: '2.3', title: 'Unit review: §2.1–§2.3', covers: ['2.1', '2.2', '2.3'] },
    { id: 'R2.2', ch: 2, type: 'unit', unit: 2, name: 'Spaces inside spaces', after: '2.6', title: 'Unit review: §2.4–§2.6', covers: ['2.4', '2.5', '2.6'] },
    { id: 'R2.3', ch: 2, type: 'unit', unit: 3, name: 'Maps between spaces', after: '2.7', title: 'Unit review: §2.7', covers: ['2.7'] },
    { id: 'R3.1', ch: 3, type: 'unit', unit: 1, name: 'When a system has solutions', after: '3.3', title: 'Unit review: §3.1–§3.3', covers: ['3.1', '3.2', '3.3'] },
    { id: 'R3.2', ch: 3, type: 'unit', unit: 2, name: 'All the solutions', after: '3.6', title: 'Unit review: §3.4–§3.6', covers: ['3.4', '3.5', '3.6'] },
    { id: 'R4.1', ch: 4, type: 'unit', unit: 1, name: 'Forms and operators', after: '4.3', title: 'Unit review: §4.1–§4.3', covers: ['4.1', '4.2', '4.3'] },
    { id: 'R4.2', ch: 4, type: 'unit', unit: 2, name: 'Operators as matrices', after: '4.6', title: 'Unit review: §4.4–§4.6', covers: ['4.4', '4.5', '4.6'] },
    { id: 'R4.3', ch: 4, type: 'unit', unit: 3, name: 'Operators on one space', after: '4.9', title: 'Unit review: §4.7–§4.9', covers: ['4.7', '4.8', '4.9'] },
    { id: 'R5.1', ch: 5, type: 'unit', unit: 1, name: 'Changing the basis', after: '5.3', title: 'Unit review: §5.1–§5.3', covers: ['5.1', '5.2', '5.3'] },
    { id: 'R5.2', ch: 5, type: 'unit', unit: 2, name: 'What changes, and what stays', after: '5.6', title: 'Unit review: §5.4–§5.6', covers: ['5.4', '5.5', '5.6'] },
    { id: 'R4', ch: 1, type: 'chapter', after: '1.9', needs: 'R9', title: 'Chapter review', covers: ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9'] },
    { id: 'R2.C', ch: 2, type: 'chapter', after: '2.7', needs: 'R2.3', title: 'Chapter review', covers: ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7'] },
    { id: 'R3.C', ch: 3, type: 'chapter', after: '3.6', needs: 'R3.2', title: 'Chapter review', covers: ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6'] },
    { id: 'R4.C', ch: 4, type: 'chapter', after: '4.9', needs: 'R4.3', title: 'Chapter review', covers: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8', '4.9'] },
    { id: 'R5.C', ch: 5, type: 'chapter', after: '5.6', needs: 'R5.2', title: 'Chapter review', covers: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6'] }
  ];

  /* The book's chapters, in order, as the Book home lists them. A chapter opens when it has a Lesson that is not
     marked later: its sections are the ones numbered N.x. Chapter 2's pages come from a table of contents found
     online and are still to be checked against the book (docs/plans/chapter-2.md). */
  const CHAPTERS = [
    { ch: 1, title: 'Determinants', pages: '1–30' },
    { ch: 2, title: 'Linear spaces', pages: '31–57' },
    { ch: 3, title: 'Systems of linear equations', pages: '58–74' },
    { ch: 4, title: 'Linear functions of a vector argument', pages: '75–117' },
    { ch: 5, title: 'Coordinate transformations', pages: '118–132' },
    { ch: 6, title: 'The canonical form of the matrix of a linear operator' },
    { ch: 7, title: 'Bilinear and quadratic forms' },
    { ch: 8, title: 'Euclidean spaces' },
    { ch: 9, title: 'Unitary spaces' },
    { ch: 10, title: 'Quadratic forms in Euclidean and unitary spaces' },
    { ch: 11, title: 'Finite-dimensional algebras and their representations' },
    { ch: 'A', title: 'Appendix: categories of finite-dimensional spaces' }
  ];
  const chapterOf = sec => +String(sec).split('.')[0];
  const chapterSecs = ch => LESSONS.filter(l => !l.later && chapterOf(l.sec) === ch).map(l => l.sec);
  const chapterReviews = ch => REVIEWS.filter(r => r.ch === ch);

  const byId = Object.fromEntries(KINDS.map(k => [k.id, k]));
  function make(kindId, level, seed) {
    const k = byId[kindId];
    const inst = k.make(level, seed);
    return Object.assign(inst, { kindId, level, seed, sec: k.sec, type: k.type, name: k.name });
  }
  Object.assign(S, { KINDS, LESSONS, REVIEWS, CHAPTERS, chapterOf, chapterSecs, chapterReviews, byId, make, html: { neg, a, term, seq } });
})(typeof globalThis !== 'undefined' ? globalThis : this);
