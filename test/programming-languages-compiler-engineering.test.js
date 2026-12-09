import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import course from '../src/courses/programming-languages-compiler-engineering/course.js';
import { disassemble, runBytecode, vmLimits } from '../src/courses/programming-languages-compiler-engineering/calx/bytecode.js';
import { grammars, ll1Table, parseLL, parseLR, slrAutomaton, tokenizeExpression } from '../src/courses/programming-languages-compiler-engineering/calx/grammar.js';
import { copying, heapScenarios, markSweep, minorCollection, referenceCounting } from '../src/courses/programming-languages-compiler-engineering/calx/heap.js';
import { countInstructions, runModule } from '../src/courses/programming-languages-compiler-engineering/calx/ir.js';
import { limits, tokenize, tokenCategory } from '../src/courses/programming-languages-compiler-engineering/calx/lexer.js';
import { showExpression } from '../src/courses/programming-languages-compiler-engineering/calx/parser.js';
import { allPasses, buildIR, bytecodeFor, frontEnd, machineFor, runEverywhere } from '../src/courses/programming-languages-compiler-engineering/calx/pipeline.js';
import { presets } from '../src/courses/programming-languages-compiler-engineering/calx/presets.js';
import { runMachine } from '../src/courses/programming-languages-compiler-engineering/calx/regalloc.js';
import { toLlvm, transpileToJs } from '../src/courses/programming-languages-compiler-engineering/calx/targets.js';
import { compileWasm, encodeModule, toWat } from '../src/courses/programming-languages-compiler-engineering/calx/wasm.js';

const outcome = ({ result, output, error }) => ({ result, output, error });
const complete = (result, output = []) => ({ result: String(result), output, error: null });
const trap = (error, output = []) => ({ result: 'none', output, error });

test('compiler course plan covers both numbered syllabi and matches the manifest sequence', () => {
  const plan = readFileSync(new URL('../docs/programming-languages-compiler-engineering-course-plan.md', import.meta.url), 'utf8');
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const outline = plan.slice(plan.indexOf('## Outline'), plan.indexOf('## Labs and model contracts'));
  assert.deepEqual([...outline.matchAll(/^\| `([\w-]+)` ·/gm)].map(([, id]) => id), lessons.map(({ id }) => id));

  const seen = new Set();
  const labs = new Set();
  for (const { lessons: unitLessons, assessment } of units) {
    const [intro] = unitLessons;
    assert.equal(intro.intro, true);
    assert.ok(unitLessons.find(lesson => !lesson.intro).prerequisites.includes(intro.id));
    for (const lesson of unitLessons) {
      for (const requirement of lesson.prerequisites ?? []) assert.ok(seen.has(requirement), lesson.id + ' needs ' + requirement);
      assert.ok(lesson.sources.length);
      if (lesson.intro) {
        assert.deepEqual(lesson.questions, []);
        assert.equal(lesson.lab, undefined);
      } else {
        assert.ok(lesson.examples.length && lesson.questions.length);
      }
      if (lesson.lab) {
        labs.add(lesson.lab);
        assert.ok(lesson.labPrompt);
      }
      assert.ok(!seen.has(lesson.id));
      seen.add(lesson.id);
    }
    assert.ok(assessment.questions.every(({ lessonId }) => unitLessons.some(({ id }) => id === lessonId)));
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  assert.ok(course.capstone.criteria.length && course.capstone.task.includes('Deliver a short report'));
  for (const [, target] of plan.matchAll(/^\| [SM] [^|]+\|[^|]+\|([^\n]+)$/gm)) {
    for (const [, id] of target.matchAll(/`([\w-]+)`/g)) assert.ok(seen.has(id) || id === course.capstone.id);
  }
  for (const [prefix, count] of [['S', 18], ['M', 20]]) {
    const covered = [...plan.matchAll(new RegExp(`^\\| ${prefix} (\\d+)(?:–(\\d+))? \\|`, 'gm'))]
      .flatMap(([, start, end]) => Array.from({ length: Number(end ?? start) - Number(start) + 1 }, (_, i) => Number(start) + i));
    assert.deepEqual(covered, Array.from({ length: count }, (_, i) => i + 1));
  }
});

test('lexer preserves spans and distinguishes a keyword from an integer value', () => {
  const text = '// check 🌲\nlet iffy: int = 0;\niffy>=10';
  const { tokens, errors } = tokenize(text);
  assert.deepEqual(errors, []);
  const visible = tokens.slice(0, -1);
  assert.deepEqual(visible.map(token => token.text), ['let', 'iffy', ':', 'int', '=', '0', ';', 'iffy', '>=', '10']);
  assert.deepEqual(visible.map(token => text.slice(token.start, token.end)), visible.map(token => token.text));
  assert.deepEqual(visible.slice(3, 6).map(token => tokenCategory(token.kind)), ['keyword', 'operator', 'integer literal']);
  assert.equal(visible.at(-2).col, 5);
  assert.equal(visible.at(-2).line, 3);
  assert.match(tokenize('2147483648').errors[0].message, /2147483647/);
  assert.equal(tokenize('0000000000042').tokens[0].value, 42);
  assert.match(tokenize('2ok').errors[0].message, /mixes digits and letters/);
  assert.deepEqual(tokenize('// comment\rreturn 1;\r\n🌿').errors, [
    { stage: 'lex', line: 3, col: 1, message: 'Unexpected character 🌿.' },
  ]);
  assert.match(tokenize('x'.repeat(limits.sourceCharacters + 1)).errors[0].message, /at most/);
  assert.match(tokenize(';'.repeat(limits.tokens + 1)).errors[0].message, /tokens/);
});

test('Calx parses grouping and recovers, then rejects invalid types and scopes at their source positions', () => {
  for (const [expression, grouping] of [['2 + 3 * 4', '(2 + (3 * 4))'], ['(2 + 3) * 4', '((2 + 3) * 4)'], ['9 - 4 - 2', '((9 - 4) - 2)']]) {
    assert.equal(showExpression(frontEnd('return ' + expression + ';').program.body[0].value), grouping);
  }
  const samples = [
    ['return int;', 'parse', 1, 8],
    ['let k: 1 = 0; return k;', 'parse', 1, 8],
    [presets['type-err'].source, 'types', 2, 8],
    [presets.unbound.source, 'names', 2, 8],
    [presets['missing-return'].source, 'flow', 1, 1],
  ];
  for (const [code, stage, line, col] of samples) {
    const result = frontEnd(code);
    assert.equal(result.ok, false);
    assert.deepEqual(result.errors.map(error => [error.stage, error.line, error.col]), [[stage, line, col]]);
    assert.equal(bytecodeFor(code).compiled, undefined);
  }
  const recovered = frontEnd(presets['syntax-errors'].source);
  assert.equal(recovered.checked, null);
  assert.deepEqual(recovered.errors.map(error => error.line), [1, 2]);
  assert.deepEqual(recovered.program.body.map(node => node.kind), ['Print', 'Return']);
  assert.match(frontEnd('return ' + '('.repeat(140) + '1' + ')'.repeat(140) + ';').errors[0].message, /Nesting/);
  assert.equal(frontEnd('return globalThis.alert(1);').ok, false);
  assert.equal(frontEnd('return identity(5); fn identity(x) { return x; }').checked.resultType, 'int');
  assert.match(frontEnd('fn id(x) { return x; }').errors[0].message, /Cannot infer/);
  assert.match(frontEnd('fn g(x: int) { return x; } return g(true);').errors[0].message, /expected int/);
  assert.match(frontEnd('let x = 1; fn main(): int { return x; }').errors[0].message, /function `main`.*own parameters and locals/);
});

test('LL(1) and SLR recognize the same sample and expose ambiguity as table conflicts', () => {
  const { tokens } = tokenizeExpression('a + (3 * b)');
  const ll = grammars['expression-ll'];
  const lr = grammars['expression-lr'];
  assert.equal(parseLL(ll, tokens).accepted, true);
  assert.equal(parseLR(lr, tokens).accepted, true);
  assert.ok(parseLR(lr, tokens).steps.some(step => /reduce/i.test(step.action)));
  for (const source of ['n + * n', '(n + n', '']) {
    const invalid = tokenizeExpression(source).tokens;
    assert.equal(parseLL(ll, invalid).accepted, false);
    assert.equal(parseLR(lr, invalid).accepted, false);
  }
  assert.ok(tokenizeExpression('n @ n').errors.length);
  assert.ok(ll1Table(lr).conflicts.length > 0);
  assert.ok(slrAutomaton(grammars.ambiguous).conflicts.length > 0);
});

const witnesses = [
  ['precedence', presets.precedence.source, {}, complete(14)],
  ['parenthesised', presets.parenthesised.source, {}, complete(20)],
  ['const-fold', presets['const-fold'].source, {}, complete(28)],
  ['negative branch', presets['abs-branch'].source, { x: -5 }, complete(5)],
  ['other branch', presets['abs-branch'].source, { x: 5 }, complete(5)],
  ['zero-trip loop', presets['sum-loop'].source, { n: -5 }, complete(0)],
  ['positive loop', presets['sum-loop'].source, { n: 5 }, complete(15)],
  ['invariant loop', presets['licm-loop'].source, { n: 8 }, complete(316)],
  ['repeated expression', presets['common-subexpression'].source, { x: 5 }, complete(53)],
  ['factorial', presets.factorial.source, { n: 8 }, complete(40320)],
  ['gcd', presets.gcd.source, {}, complete(1, ['12'])],
  ['shadowing', presets.shadowing.source, {}, complete(1, ['true', '1'])],
  ['inference', presets.inferred.source, {}, complete(42, ['true'])],
  ['short circuit skips division', presets['short-circuit'].source, { n: 0 }, complete(0, ['0'])],
  ['short circuit evaluates division', presets['short-circuit'].source, { n: 2 }, complete(2, ['1'])],
  ['unused division traps', presets['trap-divide'].source, { n: 0 }, trap('Division by zero.')],
  ['short circuit reads its old destination', 'let x = true; x = false || x; return x;', {}, complete(true)],
  ['parallel phi copies', 'let x = 2; let y = 7; let i = 0; while i < n { let t = x; x = y; y = t; i = i + 1; } return 10 * x + y;', { n: 5 }, complete(72)],
  ['signed integer wrap', 'print 2147483647 + 1; return 65536 * 65536;', {}, complete(0, ['-2147483648'])],
  ['signed division and remainder', 'print -7 / 2; print -7 % 2; return n % -1;', { n: -2147483648 }, complete(0, ['-3', '-1'])],
  ['signed division overflow', 'return n / -1;', { n: -2147483648 }, trap('Integer overflow: INT_MIN / -1 does not fit in 32 bits.')],
  ['zero remainder', 'print 1; return 14 % n;', { n: 0 }, trap('Remainder by zero.', ['1'])],
  ['call effect and argument order', 'fn p(x: int): int { print x; return x; } fn diff(x: int, y: int): int { return x - y; } return diff(p(7), p(2));', {}, complete(5, ['7', '2'])],
  ['trapping left argument skips right', 'fn p(x: int): int { print x; return x; } fn diff(x: int, y: int): int { return x - y; } return diff(5 / n, p(2));', { n: 0 }, trap('Division by zero.')],
  ['output-only top-level', 'print true;', {}, complete('none', ['true'])],
  ['mixed entry, present result', 'if n < 0 { return false; }', { n: -2 }, complete(false)],
  ['mixed entry, absent result', 'if n < 0 { return false; }', { n: 2 }, complete('none')],
  ['colliding source names', 'fn main(): int { return 7; } fn print_int(B0: int): int { return B0; } return print_int(main()) + undef;', { undef: 5 }, complete(12)],
];

for (const [name, source, inputs, expected] of witnesses) {
  test('Calx execution agrees on ' + name, () => {
    const names = Object.keys(inputs);
    const { front, results } = runEverywhere(source, inputs, names);
    assert.equal(front.ok, true, JSON.stringify(front.errors));
    for (const [engine, result] of Object.entries(results)) assert.deepEqual(outcome(result), expected, engine);
    for (const registers of [1, 3, 4, 6]) {
      const machine = machineFor(source, names, allPasses, registers);
      assert.deepEqual(outcome(runMachine(machine.functions, { inputs })), expected, `${registers} registers`);
    }

    // Only these fixed, bounded fixtures run in Node's WebAssembly engine.
    const output = [];
    const wasm = compileWasm(front.program);
    const compiled = new WebAssembly.Module(encodeModule(wasm));
    const instance = new WebAssembly.Instance(compiled, { env: {
      print_int: value => output.push(String(value)),
      print_bool: value => output.push(String(Boolean(value))),
    } });
    const execute = () => instance.exports.main(...Object.values(inputs));
    if (expected.error) assert.throws(execute, WebAssembly.RuntimeError);
    else {
      const result = execute();
      const value = wasm.functions.at(-1).results === 2 ? (result[0] ? result[1] : undefined) : result;
      assert.equal(value === undefined ? 'none' : String(front.program.resultType === 'bool' ? Boolean(value) : value), expected.result);
    }
    assert.deepEqual(output, expected.output);
  });
}

test('optimiser and bytecode counters reproduce the worked examples', () => {
  const constant = presets['const-fold'];
  const folded = buildIR(constant.source, constant.inputs, allPasses);
  assert.deepEqual(folded.counts, { before: { instructions: 5, phis: 0 }, after: { instructions: 1, phis: 0 } });
  assert.equal(runBytecode(bytecodeFor(constant.source).compiled).steps, 14);
  assert.equal(runBytecode(bytecodeFor(constant.source, [], allPasses).compiled).steps, 2);

  const sum = presets['sum-loop'];
  const compiled = bytecodeFor(sum.source, sum.inputs).compiled;
  assert.match(disassemble(compiled), /0007 {2}JZ 0017/);
  assert.equal(runBytecode(compiled, { inputs: { n: 5 } }).steps, 75);
  assert.equal(runBytecode(compiled, { inputs: { n: 8 } }).backEdges.main, 8);
  const loop = presets['licm-loop'];
  const built = buildIR(loop.source, loop.inputs, allPasses);
  assert.equal(runModule(built.ssa, { inputs: { n: 10 } }).executed, 77);
  assert.equal(runModule(built.optimised, { inputs: { n: 10 } }).executed, 66);
  const noMotion = buildIR(loop.source, loop.inputs, { ...allPasses, licm: false });
  assert.equal(runModule(noMotion.optimised, { inputs: { n: 10 } }).executed, 75);
  assert.equal(countInstructions(built.optimised).phis, 2);
  assert.equal(built.log.filter(({ pass }) => pass === 'licm').length, 1);
  assert.deepEqual([3, 4, 5].map(k => machineFor(loop.source, loop.inputs, allPasses, k).functions.at(-1).stats.spilled), [2, 1, 0]);
});

test('bounded execution caps instructions, recursion and output', () => {
  const budget = runBytecode(bytecodeFor('while true { }').compiled, { fuel: 50000 });
  assert.equal(budget.steps, vmLimits.fuel);
  assert.equal(budget.trace.length, vmLimits.fuel);
  assert.match(budget.error, /256 VM instructions/);
  assert.match(runBytecode(bytecodeFor('fn forever(): int { return forever(); } return forever();').compiled).error, /Call depth limit/);
  const overflowing = runEverywhere('let i = 0; while i <= 100 { print i; i = i + 1; }');
  for (const engine of ['interpreter', 'ir', 'optimised', 'machine']) {
    assert.equal(overflowing.results[engine].output.length, 100);
    assert.match(overflowing.results[engine].error, /Output limit/);
  }
});

test('generated targets retain typing, names, control flow and wrapping code', () => {
  const typed = buildIR('let x = true; if n < 0 { x = false; } return x == false;', ['n']);
  assert.match(toLlvm(typed.ssa), /phi i1/);
  assert.match(toLlvm(typed.ssa), /icmp eq i1/);
  const program = frontEnd('fn Math(a: int): int { return a * a; } let x = 2; {let x = x + 1; print x;} return Math(x);').program;
  const js = transpileToJs(program);
  assert.match(js, /function \$fn_Math/);
  assert.match(js, /Math\.imul\(\$v0_a, \$v0_a\)/);
  assert.match(js, /let \$v1_x = \(\(\$v0_x \+ 1\) \| 0\)/);
  const sum = presets['sum-loop'];
  const wat = toWat(compileWasm(frontEnd(sum.source, sum.inputs).program));
  assert.match(wat, /block\s+loop[\s\S]+br_if 1[\s\S]+br 0/);
  assert.match(wat, /\(export "main"\)/);
});

test('VM profile counters distinguish natural loops from earlier bytecode addresses', () => {
  const nested = 'if (n > 0) { if (n > 1) { print 1; } else { print 2; } } return n;';
  const sum = presets['sum-loop'];
  for (const passes of [null, allPasses]) {
    const branch = runBytecode(bytecodeFor(nested, ['n'], passes).compiled, { inputs: { n: 3 } });
    assert.deepEqual(outcome(branch), complete(3, ['1']));
    assert.equal(branch.calls.main, 1);
    assert.equal(branch.backEdges.main, 0);
    const loop = runBytecode(bytecodeFor(sum.source, sum.inputs, passes).compiled, { inputs: { n: 8 } });
    assert.deepEqual(outcome(loop), complete(36));
    assert.equal(loop.backEdges.main, 8);
  }
});

test('collector policies distinguish a cycle, a marked list and a remembered edge', () => {
  const cycle = heapScenarios.cycle;
  assert.ok(referenceCounting(cycle).freed.includes('A'));
  assert.deepEqual(referenceCounting(cycle).leaked, ['C', 'D']);
  assert.deepEqual(markSweep({ ...cycle, roots: [] }).freed, ['A', 'B', 'C', 'D', 'E']);
  assert.deepEqual(referenceCounting({ ...cycle, roots: ['A', 'C'] }).leaked, []);
  const list = heapScenarios['list-and-garbage'];
  assert.deepEqual([...markSweep(list).freed].sort(), ['D', 'E', 'F']);
  assert.deepEqual([...copying(list).freed].sort(), ['D', 'E', 'F']);
  const generations = heapScenarios.generations;
  assert.ok(!minorCollection(generations, { rememberedSet: true }).freed.includes('Y3'));
  assert.ok(minorCollection(generations, { rememberedSet: false }).freed.includes('Y3'));
});
