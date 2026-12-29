// Step-by-step records for the labs and drawings. Each function runs a real Calx stage and keeps what it did.

import { runBytecode } from '../calx/bytecode.js';
import { compileFrontEnd } from '../calx/frontend.js';
import { interpret } from '../calx/interpret.js';
import { cloneModule, formatInstruction, runModule, successors, uses } from '../calx/ir.js';
import { allPasses, buildIR, bytecodeFor, lowered } from '../calx/pipeline.js';
import { presets } from '../calx/presets.js';
import { dominators } from '../calx/ssa.js';
import { binary, trapReason } from '../calx/semantics.js';

/** What each block reads before writing, and what it writes. */
export function useAndDef(block) {
  const reads = new Set();
  const writes = new Set();
  for (const instr of [...block.instrs, block.term]) {
    for (const operand of uses(instr)) if (typeof operand === 'string' && operand !== 'undef' && !writes.has(operand)) reads.add(operand);
    if (instr.dst !== undefined) writes.add(instr.dst);
  }
  return { reads, writes };
}

/**
 * Liveness worked out one block at a time, from the last block to the first, until a whole pass changes nothing.
 * Every step holds the sets of all blocks after that visit. `order` is 'backward' or 'forward'.
 */
export function livenessSteps(fn, order = 'backward') {
  const sets = Object.fromEntries(fn.blocks.map(({ label }) => [label, { in: [], out: [] }]));
  const copy = () => Object.fromEntries(Object.entries(sets).map(([label, { in: a, out: b }]) => [label, { in: [...a], out: [...b] }]));
  const steps = [{ pass: 0, block: null, changed: false, added: [], sets: copy() }];
  const blocks = order === 'backward' ? [...fn.blocks].reverse() : fn.blocks;
  for (let pass = 1, again = true; again && pass < 50; pass += 1) {
    again = false;
    for (const block of blocks) {
      const { reads, writes } = useAndDef(block);
      const out = [...new Set(successors(block).flatMap(next => sets[next].in))].sort();
      const into = [...new Set([...reads, ...out.filter(name => !writes.has(name))])].sort();
      const added = into.filter(name => !sets[block.label].in.includes(name));
      const changed = added.length > 0 || out.length !== sets[block.label].out.length;
      sets[block.label] = { in: into, out };
      again ||= changed;
      steps.push({ pass, block: block.label, changed, added, sets: copy() });
    }
  }
  return steps;
}

/** Programs for following type inference, one equation at a time. */
export const inferencePrograms = {
  inferred: { title: 'Inferred function types', source: presets.inferred.source },
  clash: { title: 'A clash', source: 'fn next(v) {\n  return v + 1;\n}\nlet b: bool = next(2);\nreturn b;\n' },
  unknown: { title: 'Nothing known', source: 'fn same(v) {\n  return v;\n}\nreturn 1;\n' },
};

const concrete = name => name === 'int' || name === 'bool';

/** Equations of the checker in order, each with the groups of equal types after it. A clash changes no group. */
export function inferenceSteps(source) {
  const { checked } = compileFrontEnd(source);
  let groups = [...checked.variables.map(({ name }) => [name]), ['int'], ['bool']];
  const holds = (group, name) => group.includes(name);
  const steps = [{ line: null, text: 'Every missing type gets a name. Nothing is known about any of them yet.', groups, clash: false }];
  for (const { line, reason, left, right } of checked.constraints) {
    const a = groups.find(group => holds(group, left));
    const b = groups.find(group => holds(group, right));
    const clash = a !== b && concrete(left) && concrete(right);
    if (a !== b && !clash) groups = groups.filter(group => group !== a && group !== b).concat([[...a, ...b].sort((x, y) => concrete(y) - concrete(x))]);
    steps.push({ line, left, right, reason, groups, clash, merged: a !== b && !clash });
  }
  return { steps, variables: checked.variables, errors: checked.errors };
}

/** A number as digits, with four decimals or as many as it takes to show that it is not whole. */
function digits(number) {
  if (Number.isInteger(number)) return String(number);
  let places = 4;
  while (Number.isInteger(Number(number.toFixed(places)))) places += 1;
  return number.toFixed(places).replace(/0+$/, '');
}

/** Exact and Calx results for two ints. `value` is null for a trap. `rounded` says that `text` leaves out further decimals. `text` holds every digit of a large product. */
export function arithmetic(op, left, right) {
  const reason = trapReason(op, left, right);
  const [a, b] = [BigInt(left), BigInt(right)];
  const whole = { '+': a + b, '-': a - b, '*': a * b }[op];
  const exact = whole === undefined ? (right === 0 ? null : left / right) : Number(whole);
  const text = whole !== undefined ? String(whole) : exact === null ? 'none' : digits(exact);
  return { exact, text, value: reason ? null : binary(op, left, right), reason, rounded: whole === undefined && exact !== null && Number(text) !== exact, wrapped: whole !== undefined && BigInt(binary(op, left, right)) !== whole, cut: op === '/' && !reason && !Number.isInteger(exact) };
}

export const stageNames = ['Text', 'Tokens', 'Tree', 'Types', 'Intermediate code', 'Optimised code', 'Bytecode', 'Result'];

/** Output of every compiler stage for one program. A stage is null when an earlier one stopped the build. */
export function stagesOf(source, inputs = {}) {
  const names = Object.keys(inputs);
  const { front, module, optimised } = buildIR(source, names, allPasses);
  const syntaxOk = !front.errors.some(({ stage }) => stage === 'lex' || stage === 'parse');
  const compiled = front.ok ? bytecodeFor(source, names, allPasses).compiled : null;
  const stoppedAt = front.ok ? null : syntaxOk ? 3 : front.errors.some(({ stage }) => stage === 'lex') ? 1 : 2;
  return {
    front, stoppedAt, module: module ?? null, optimised: optimised ?? null, compiled,
    run: compiled ? runBytecode(compiled, { inputs }) : null,
  };
}

export const tierCosts = { slow: 10, fast: 2, compile: 60 };

/** Total time after each call for three ways to run one function. The counting runtime compiles once `threshold` calls have been made. */
export function tierTimes(calls, threshold, { slow, fast, compile } = tierCosts) {
  const steps = [{ interpreted: 0, ahead: compile, counted: 0 }];
  for (let call = 1; call <= calls; call += 1) {
    const { interpreted, ahead, counted } = steps.at(-1);
    steps.push({ interpreted: interpreted + slow, ahead: ahead + fast, counted: counted + (call <= threshold ? slow + (call === threshold ? compile : 0) : fast) });
  }
  return steps;
}

/** Truth of every part of “cpu > 90 and not maintenance for 5m”. */
export function alertRule(cpu, minutes, maintenance) {
  const hot = cpu > 90;
  const condition = hot && !maintenance;
  return { hot, notMaintenance: !maintenance, condition, longEnough: minutes >= 5, alarm: condition && minutes >= 5 };
}

export const faults = {
  'drop-division': 'Removes unused divisions',
  'swap-subtraction': 'Swaps the sides of a subtraction',
  'less-or-equal': 'Turns < into <=',
};

export const faultPrograms = {
  divide: { title: 'An unused division', source: 'let q: int = 12 / n;\nreturn n * 2;\n' },
  absolute: { title: 'Absolute value', source: 'let r: int = n;\nif (n < 0) {\n  r = 0 - n;\n}\nreturn r;\n' },
  countdown: { title: 'Count up to n', source: 'let i: int = 0;\nwhile (i < n) {\n  i = i + 1;\n}\nreturn i;\n' },
};

/** The program after a deliberately wrong rewrite of its intermediate code. */
export function withFault(module, fault) {
  const broken = cloneModule(module);
  for (const fn of broken.functions) {
    const read = new Set(fn.blocks.flatMap(block => [...block.instrs, block.term].flatMap(uses)));
    for (const block of fn.blocks) {
      if (fault === 'drop-division') block.instrs = block.instrs.filter(instr => !(instr.bop === '/' && !read.has(instr.dst)));
      for (const instr of block.instrs) {
        if (fault === 'swap-subtraction' && instr.bop === '-') [instr.a, instr.b] = [instr.b, instr.a];
        if (fault === 'less-or-equal' && instr.bop === '<') instr.bop = '<=';
      }
    }
  }
  return broken;
}

/** Reference and faulty results for a range of inputs. */
export function compareEngines(program, fault, inputs) {
  const { front, module } = lowered(faultPrograms[program].source, ['n']);
  const broken = withFault(module, fault);
  const say = ({ error, result }) => (error ? 'trap' : result);
  return inputs.map(n => {
    const [expected, found] = [say(interpret(front.program, { inputs: { n } })), say(runModule(broken, { inputs: { n } }))];
    return { n, expected, found, same: expected === found };
  });
}

/** Lines of `after` that the passes made or moved, by block. */
export function changedLines(before, after) {
  const linesOf = block => [...block.instrs, block.term].map(formatInstruction);
  const old = new Map(before.blocks.map(block => [block.label, linesOf(block)]));
  return Object.fromEntries(after.blocks.map(block => [block.label, linesOf(block).filter(line => !old.get(block.label)?.includes(line))]));
}

/** Jumps of a function with the lane each one takes beside the blocks. A step down to the next block needs no lane. */
export function routes(fn) {
  const place = new Map(fn.blocks.map(({ label }, index) => [label, index]));
  const { dominates } = dominators(fn);
  const lanes = { left: [], right: [] };
  return { edges: fn.blocks.flatMap((block, index) => successors(block).map(target => {
    const to = place.get(target);
    const back = dominates(target, block.label);
    const kind = block.term.op !== 'branch' ? 'jump' : target === block.term.then ? 'true' : 'false';
    const edge = { from: index, to, start: block.label, end: target, kind, back };
    if (to === index + 1 && !back) return edge;
    const side = to <= index ? 'left' : 'right';
    const [low, high] = [Math.min(index, to), Math.max(index, to)];
    const free = lanes[side].findIndex(lane => lane.every(([a, b]) => high < a || low > b));
    const lane = free === -1 ? lanes[side].length : free;
    (lanes[side][lane] ??= []).push([low, high]);
    return { ...edge, side, lane };
  })), left: lanes.left.length, right: lanes.right.length };
}
