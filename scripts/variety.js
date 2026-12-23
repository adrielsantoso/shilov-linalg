/* The variety report: how much a player's Puzzles change, in two parts.
   1. Versions: for each kind and level, how many different prompts, boards and answers its seeds make.
   2. Replays: each Lesson played several times in a row, counting the kinds that come back in the next run.
   It uses the game's own make, planRun, fillSlot and record, on states held in memory, so it never touches a save.

     node scripts/variety.js                    print the report
     node scripts/variety.js --save <file>      and write the full counts as JSON
     node scripts/variety.js --compare <file>   and show what changed since a saved report

   Every seed and time is fixed, so the same code always gives the same report. */
'use strict';
const fs = require('node:fs');
require('../js/core.js');
require('../js/content.js');
const S = globalThis.Shilov;

const SEEDS = 60;    // seeds tried for each kind and level
const RUNS = 10;     // times a Lesson is played in a row
const TRIALS = 10;   // fresh starts for each Lesson and way of playing
const TYPES = ['gen', 'concept', 'proof', 'boss'];

// ---------- 1. versions ----------
const text = v => JSON.stringify(v === undefined ? null : v);
// What the board shows at the start: a matrix to reduce, a sequence to sort, rooks already placed, or a drawn board.
const boardOf = p => text([p.board, p.input.M, p.input.perm, p.input.n, p.input.fixed]);
// The choices, lines or steps, sorted, so that a new order alone is not a new version.
const partsOf = p => text((p.input.options || p.input.lines || p.input.steps || []).map(text).sort());

function versions(kind, level) {
  const prompts = new Set(), boards = new Set(), answers = new Set(), shown = new Set(), whole = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const p = S.make(kind.id, level, seed), face = p.prompt + boardOf(p);
    prompts.add(p.prompt); boards.add(boardOf(p)); answers.add(p.answerHTML);
    shown.add(face); whole.add(face + partsOf(p));
  }
  // shown: prompt and board together. whole: those and the choices, lines or steps, whatever their order.
  return { prompts: prompts.size, boards: boards.size, answers: answers.size, shown: shown.size, whole: whole.size };
}

// ---------- 2. replays ----------
const MISS = { score: 0, failed: true }, RETRY = { score: 0.5, failed: false }, CLEAN = { score: 1, failed: false };
const WAYS = {
  miss: { says: 'every Puzzle missed', play: () => MISS },
  retry: { says: 'every Puzzle solved on the retry', play: () => RETRY },
  clean: { says: 'every Puzzle a Clean solve', play: () => CLEAN },
  mixed: { says: 'a random mix of the three', play: t => t.pick([MISS, RETRY, CLEAN]) },
  starred: { says: 'every Star already earned', play: () => CLEAN, starred: true }
};
const START = new Date(2026, 0, 5, 9).getTime(); // all of a trial's runs fall on this one day, so no Mistake comes due

function replay(sec, way, trial) {
  const state = S.freshState(START), t = S.tools(trial * 7919), runs = [];
  if (way.starred) for (const k of S.KINDS) state.skills[k.id] = { stars: k.levels, run: 0 };
  let now = START;
  for (let r = 0; r < RUNS; r++) {
    const used = [];
    for (const slot of S.planRun(state, 'lesson', sec, S.dayKey(new Date(START))).slots) {
      const f = S.fillSlot(state, slot, S.KINDS, sec, [sec], used, t.int(1, 2147483646));
      used.push(f.kindId);
      S.record(state, S.byId[f.kindId], Object.assign({ level: f.level, seed: f.seed, mistakeId: f.mistakeId, now: now += 60000 }, way.play(t)));
    }
    runs.push(used);
  }
  return runs;
}

/* For one Lesson and way of playing: of the kinds in each run after the first, how many were in the run before (back).
   bossRow: the most runs in a row that ended on the same Boss. */
function replays(sec, way) {
  const out = { bossRow: 1 };
  for (const type of TYPES) out[type] = { back: 0, of: 0 };
  for (let trial = 1; trial <= TRIALS; trial++) {
    const runs = replay(sec, way, trial);
    let row = 1;
    for (let r = 1; r < runs.length; r++) {
      for (const id of new Set(runs[r])) {
        const c = out[S.byId[id].type]; c.of++;
        if (runs[r - 1].includes(id)) c.back++;
      }
      const boss = ids => ids.find(id => S.byId[id].type === 'boss');
      row = boss(runs[r]) && boss(runs[r]) === boss(runs[r - 1]) ? row + 1 : 1;
      out.bossRow = Math.max(out.bossRow, row);
    }
  }
  return out;
}

// ---------- the report ----------
function measure() {
  const kinds = {}, lessons = {};
  for (const k of S.KINDS) for (let level = 0; level < k.levels; level++) kinds[k.id + ' ' + level] = Object.assign({ type: k.type }, versions(k, level));
  for (const { sec } of S.LESSONS.filter(l => !l.later)) {
    const count = type => S.KINDS.filter(k => k.type === type && k.sec === sec).length;
    lessons[sec] = { gens: count('gen'), bosses: count('boss') };
    for (const w in WAYS) lessons[sec][w] = replays(sec, WAYS[w]);
  }
  return { seeds: SEEDS, runs: RUNS, trials: TRIALS, kinds, lessons };
}

const pct = (n, of) => (of ? Math.round(100 * n / of) + '%' : '-');
const table = rows => rows.map(r => '| ' + r.join(' | ') + ' |').join('\n').replace('\n', '\n|' + rows[0].map(() => '---|').join('') + '\n');

function summary(m) {
  const kinds = Object.values(m.kinds), lessons = Object.values(m.lessons), out = { versions: {}, replays: {} };
  for (const type of TYPES) {
    const of = kinds.filter(k => k.type === type), one = key => of.filter(k => k[key] === 1).length;
    out.versions[type] = [of.length, one('prompts'), one('boards'), one('answers'), one('shown'), one('whole')];
  }
  for (const w in WAYS) {
    const total = type => pct(lessons.reduce((s, l) => s + l[w][type].back, 0), lessons.reduce((s, l) => s + l[w][type].of, 0));
    out.replays[w] = [...TYPES.map(total), Math.max(...lessons.map(l => l[w].bossRow))];
  }
  return out;
}

function print(m, old) {
  const now = summary(m), was = old && summary(old);
  const cells = (a, b) => a.map((x, i) => (b && b[i] !== x ? `${b[i]} → ${x}` : x));
  console.log(`# Variety report${old ? ', before → after' : ''}\n\n## Versions\n\nKind-and-level pairs with only one version of each part over ${m.seeds} seeds.\n`);
  console.log(table([['Type', 'Pairs', 'Prompt', 'Board', 'Answer', 'Prompt and board', 'Everything but the order'],
    ...TYPES.map(t => [t, ...cells(now.versions[t], was && was.versions[t])])]));
  const spread = key => {
    const by = {};
    for (const l of Object.values(m.lessons)) by[l[key]] = (by[l[key]] || 0) + 1;
    return Object.entries(by).map(([n, c]) => `${c} have ${n}`).join(', ');
  };
  console.log(`\n## Replays\n\n${Object.keys(m.lessons).length} Lessons, each played ${m.runs} times in a row, from ${m.trials} fresh starts.`);
  console.log(`Boss kinds in a Lesson, for 1 slot: ${spread('bosses')}.`);
  console.log(`Generated kinds in a Lesson, for 4 slots: ${spread('gens')}. With only 4, every run must use them all again.`);
  console.log('Each share is the kinds in a run that were also in the run before.\n');
  console.log(table([['Way of playing', ...TYPES, 'Same Boss, most in a row'],
    ...Object.keys(WAYS).map(w => [WAYS[w].says, ...cells(now.replays[w], was && was.replays[w])])]));
  if (!old) return;
  const ids = [...new Set([...Object.keys(old.kinds), ...Object.keys(m.kinds)])].filter(id => text(old.kinds[id]) !== text(m.kinds[id]));
  console.log(`\n## Kinds whose versions changed: ${ids.length}\n`);
  for (const id of ids) console.log(`- ${id}: ${text(old.kinds[id])} → ${text(m.kinds[id])}`);
}

// One kind or Lesson to a line, so a later diff is easy to read.
const lines = o => '{\n' + Object.entries(o).map(([k, v]) => `    ${text(k)}: ${text(v)}`).join(',\n') + '\n  }';
const toJSON = m => `{\n  "seeds": ${m.seeds}, "runs": ${m.runs}, "trials": ${m.trials},\n  "kinds": ${lines(m.kinds)},\n  "lessons": ${lines(m.lessons)}\n}\n`;

const [flag, file] = process.argv.slice(2);
if (flag && !(['--save', '--compare'].includes(flag) && file)) { console.error('usage: node scripts/variety.js [--save <file> | --compare <file>]'); process.exit(1); }
const old = flag === '--compare' ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
if (old && (old.seeds !== SEEDS || old.runs !== RUNS || old.trials !== TRIALS)) { console.error(`${file} was measured with other settings, so it can't be compared`); process.exit(1); }
const m = measure();
print(m, old);
if (flag === '--save') { fs.writeFileSync(file, toJSON(m)); console.log(`\nSaved to ${file}`); }
