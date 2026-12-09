// Calx SSA optimiser. Each pass rewrites one function in place and returns log entries that
// describe what changed. Every rewrite must preserve observable behaviour: printed output, the
// returned value and traps. A pass therefore never folds or removes a division that could trap.

import { formatInstruction, mapUses, removeUnreachable, successors, uses } from './ir.js';
import { binary, trapReason } from './semantics.js';
import { dominators, naturalLoops } from './ssa.js';

export const passes = [
  { id: 'fold', name: 'Constant folding', description: 'Evaluate an instruction whose operands are all constants, and apply safe algebraic identities.' },
  { id: 'propagate', name: 'Constant propagation', description: 'Replace a variable that holds a known constant with that constant, then fold constant branches.' },
  { id: 'copies', name: 'Copy propagation', description: 'Replace a variable that is only a copy of another with the original.' },
  { id: 'cse', name: 'Common subexpression elimination', description: 'Reuse a value computed in a dominating block instead of computing it again.' },
  { id: 'licm', name: 'Loop-invariant code motion', description: 'Move a safe computation whose operands do not change in a loop to the block before the loop.' },
  { id: 'dce', name: 'Dead-code elimination', description: 'Remove instructions whose results are never used and which have no side effects.' },
];

const pure = new Set(['copy', 'bin', 'neg', 'not']);
const commutative = new Set(['+', '*', '==', '!=']);

// A pure instruction can still trap. Division and remainder are safe only with a known divisor
// that is neither zero nor minus one.
function canTrap(instr) {
  if (instr.op !== 'bin' || (instr.bop !== '/' && instr.bop !== '%')) return false;
  if (typeof instr.b !== 'number') return true;
  return instr.b === 0 || (instr.bop === '/' && instr.b === -1);
}

function hasSideEffect(instr) {
  return !pure.has(instr.op) || canTrap(instr);
}

function foldInstruction(instr) {
  if (instr.op === 'neg' && typeof instr.a === 'number') return { value: (-instr.a) | 0, why: 'negated a constant' };
  if (instr.op === 'not' && typeof instr.a === 'number') return { value: instr.a ? 0 : 1, why: 'inverted a constant' };
  if (instr.op !== 'bin') return null;
  const { bop, a, b } = instr;
  if (typeof a === 'number' && typeof b === 'number') {
    if (trapReason(bop, a, b)) return null;
    return { value: Number(binary(bop, a, b)), why: 'evaluated constant operands' };
  }
  // Identities that hold for every 32-bit value and never hide a trap.
  if (bop === '+' && b === 0) return { copy: a, why: 'x + 0 = x' };
  if (bop === '+' && a === 0) return { copy: b, why: '0 + x = x' };
  if (bop === '-' && b === 0) return { copy: a, why: 'x - 0 = x' };
  if (bop === '*' && b === 1) return { copy: a, why: 'x * 1 = x' };
  if (bop === '*' && a === 1) return { copy: b, why: '1 * x = x' };
  if (bop === '*' && (a === 0 || b === 0)) return { value: 0, why: 'x * 0 = 0' };
  if (bop === '/' && b === 1) return { copy: a, why: 'x / 1 = x' };
  if (bop === '-' && typeof a === 'string' && a === b) return { value: 0, why: 'x - x = 0' };
  return null;
}

function fold(fn, log) {
  let changed = false;
  for (const block of fn.blocks) {
    block.instrs = block.instrs.map((instr) => {
      const result = foldInstruction(instr);
      if (!result) return instr;
      const replacement = { op: 'copy', dst: instr.dst, src: result.value ?? result.copy, type: instr.type };
      log.push({ pass: 'fold', fn: fn.name, block: block.label, text: `${formatInstruction(instr)} → ${formatInstruction(replacement)} (${result.why})` });
      changed = true;
      return replacement;
    });
  }
  return changed;
}

function replaceEverywhere(fn, replacements) {
  const resolve = (operand) => {
    let current = operand;
    let guard = 0;
    while (typeof current === 'string' && replacements.has(current) && guard < 1000) {
      current = replacements.get(current);
      guard += 1;
    }
    return current;
  };
  for (const block of fn.blocks) {
    block.instrs.forEach((instr) => mapUses(instr, resolve));
    if (block.term) mapUses(block.term, resolve);
  }
}

function propagateValues(fn, log, wantConstants) {
  // In SSA every name has one definition, so a copy can replace all of its uses.
  const replacements = new Map();
  for (const block of fn.blocks) {
    for (const instr of block.instrs) {
      if (instr.op === 'copy' && (typeof instr.src === 'number') === wantConstants && instr.src !== 'undef' && instr.src !== instr.dst) {
        replacements.set(instr.dst, instr.src);
      }
      if (instr.op === 'phi') {
        const values = new Set(instr.args.map(({ value }) => value).filter((value) => value !== instr.dst));
        const [only] = values;
        if (values.size === 1 && only !== 'undef' && (typeof only === 'number') === wantConstants) {
          replacements.set(instr.dst, only);
        }
      }
    }
  }
  if (!replacements.size) return false;
  let changed = false;
  const before = new Map();
  for (const block of fn.blocks) {
    for (const instr of [...block.instrs, block.term]) before.set(instr, formatInstruction(instr));
  }
  replaceEverywhere(fn, replacements);
  for (const block of fn.blocks) {
    for (const instr of [...block.instrs, block.term]) {
      const after = formatInstruction(instr);
      if (before.get(instr) !== after) {
        changed = true;
        log.push({ pass: wantConstants ? 'propagate' : 'copies', fn: fn.name, block: block.label, text: `${before.get(instr)} → ${after}` });
      }
    }
  }
  return changed;
}

function foldBranches(fn, log) {
  let changed = false;
  for (const block of fn.blocks) {
    const { term } = block;
    if (term?.op === 'branch' && typeof term.cond === 'number') {
      const target = term.cond ? term.then : term.else;
      const dropped = term.cond ? term.else : term.then;
      log.push({ pass: 'propagate', fn: fn.name, block: block.label, text: `${formatInstruction(term)} → jump ${target} (condition is the constant ${term.cond})` });
      block.term = { op: 'jump', target };
      if (dropped !== target) {
        const next = fn.blocks.find(({ label }) => label === dropped);
        for (const instr of next.instrs) {
          if (instr.op === 'phi') instr.args = instr.args.filter(({ from }) => from !== block.label);
        }
      }
      changed = true;
    }
  }
  if (changed) {
    const removed = removeUnreachable(fn);
    if (removed.length) log.push({ pass: 'propagate', fn: fn.name, block: removed.join(', '), text: `Removed unreachable block${removed.length > 1 ? 's' : ''} ${removed.join(', ')}` });
  }
  return changed;
}

function valueKey(instr) {
  if (instr.op === 'bin') {
    const operands = [instr.a, instr.b].map(String);
    if (commutative.has(instr.bop)) operands.sort();
    return `${instr.bop}(${operands.join(',')})`;
  }
  if (instr.op === 'neg' || instr.op === 'not') return `${instr.op}(${instr.a})`;
  return null;
}

function eliminateCommonSubexpressions(fn, log) {
  // Dominator-tree value numbering: a value computed in a block is available in every block it dominates.
  const info = dominators(fn);
  const byLabel = new Map(fn.blocks.map((block) => [block.label, block]));
  const replacements = new Map();
  const visit = (label, available) => {
    const scope = new Map(available);
    const block = byLabel.get(label);
    block.instrs = block.instrs.filter((instr) => {
      const key = valueKey(instr);
      if (!key || canTrap(instr)) return true;
      if (scope.has(key)) {
        replacements.set(instr.dst, scope.get(key));
        log.push({ pass: 'cse', fn: fn.name, block: label, text: `${formatInstruction(instr)} reuses ${scope.get(key)}` });
        return false;
      }
      scope.set(key, instr.dst);
      return true;
    });
    for (const child of info.children.get(label)) visit(child, scope);
  };
  // Replacements are applied first to operands so later keys match.
  visit(info.entry, new Map());
  if (!replacements.size) return false;
  replaceEverywhere(fn, replacements);
  return true;
}

function hoistInvariants(fn, log) {
  const info = dominators(fn);
  const loops = naturalLoops(fn, info);
  let changed = false;
  for (const loop of loops) {
    const outside = info.preds.get(loop.header).filter((pred) => !loop.body.has(pred));
    if (outside.length !== 1) continue;
    const preheader = fn.blocks.find(({ label }) => label === outside[0]);
    if (successors(preheader).length !== 1) continue;
    const definedInLoop = new Set();
    for (const block of fn.blocks) {
      if (!loop.body.has(block.label)) continue;
      for (const instr of block.instrs) if (instr.dst) definedInLoop.add(instr.dst);
    }
    let moved = true;
    while (moved) {
      moved = false;
      for (const block of fn.blocks) {
        if (!loop.body.has(block.label)) continue;
        for (const instr of [...block.instrs]) {
          if (instr.op === 'phi' || hasSideEffect(instr)) continue;
          const invariant = uses(instr).every((operand) => typeof operand === 'number' || !definedInLoop.has(operand));
          if (!invariant) continue;
          block.instrs.splice(block.instrs.indexOf(instr), 1);
          preheader.instrs.push(instr);
          definedInLoop.delete(instr.dst);
          log.push({ pass: 'licm', fn: fn.name, block: block.label, text: `Moved ${formatInstruction(instr)} from ${block.label} to ${preheader.label}, before the loop headed by ${loop.header}` });
          moved = true;
          changed = true;
        }
      }
    }
  }
  return changed;
}

function eliminateDeadCode(fn, log) {
  // Mark: start from instructions with effects and from terminators, then follow operands.
  const definitions = new Map();
  for (const block of fn.blocks) {
    for (const instr of block.instrs) if (instr.dst) definitions.set(instr.dst, instr);
  }
  const live = new Set();
  const worklist = [];
  const markOperands = (instr) => {
    for (const operand of uses(instr)) {
      const definition = typeof operand === 'string' ? definitions.get(operand) : null;
      if (definition && !live.has(definition)) { live.add(definition); worklist.push(definition); }
    }
  };
  for (const block of fn.blocks) {
    for (const instr of block.instrs) {
      if (hasSideEffect(instr)) { live.add(instr); worklist.push(instr); }
    }
    markOperands(block.term);
  }
  while (worklist.length) markOperands(worklist.pop());
  let changed = false;
  for (const block of fn.blocks) {
    block.instrs = block.instrs.filter((instr) => {
      if (live.has(instr)) return true;
      log.push({ pass: 'dce', fn: fn.name, block: block.label, text: `Removed ${formatInstruction(instr)} (result unused)` });
      changed = true;
      return false;
    });
  }
  return changed;
}

const runners = {
  fold,
  propagate: (fn, log) => {
    const values = propagateValues(fn, log, true);
    const branches = foldBranches(fn, log);
    return values || branches;
  },
  copies: (fn, log) => propagateValues(fn, log, false),
  cse: eliminateCommonSubexpressions,
  licm: hoistInvariants,
  dce: eliminateDeadCode,
};

// Run the enabled passes in a fixed order until nothing changes, up to `rounds` times.
export function optimiseModule(module, enabled, { rounds = 6 } = {}) {
  const log = [];
  const order = passes.map(({ id }) => id).filter((id) => enabled[id]);
  let round = 0;
  let changed = true;
  while (changed && round < rounds) {
    changed = false;
    round += 1;
    for (const fn of module.functions) {
      for (const id of order) {
        if (runners[id](fn, log)) changed = true;
      }
    }
  }
  return { log, rounds: round };
}
