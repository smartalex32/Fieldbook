// One entry point for every Calx stage used by the labs and tests. Each function starts from
// source text, so a lab never shares mutable compiler state with another lab.

import { compileModule, runBytecode } from './bytecode.js';
import { compileFrontEnd } from './frontend.js';
import { interpret } from './interpret.js';
import { cloneModule, countInstructions, lowerProgram, runModule } from './ir.js';
import { optimiseModule } from './optimise.js';
import { generateMachineCode, liveness, runMachine } from './regalloc.js';
import { coalesceCopies, dominators, fromSSA, moduleToSSA } from './ssa.js';

export function frontEnd(source, inputs = []) {
  return compileFrontEnd(source, inputs);
}

export function lowered(source, inputs = []) {
  const front = compileFrontEnd(source, inputs);
  if (!front.ok) return { front, module: null };
  return { front, module: lowerProgram(front.program) };
}

// Build IR, SSA and an optimised SSA module, with each stage kept separately for display.
export function buildIR(source, inputs = [], enabled = {}) {
  const { front, module } = lowered(source, inputs);
  if (!module) return { front };
  const ssa = cloneModule(module);
  const construction = moduleToSSA(ssa);
  const optimised = cloneModule(ssa);
  const { log, rounds } = optimiseModule(optimised, enabled);
  const info = optimised.functions.map((fn) => ({ name: fn.name, ...dominators(fn) }));
  return { front, module, ssa, construction, optimised, log, rounds, info, counts: { before: countInstructions(ssa), after: countInstructions(optimised) } };
}

// Leave SSA and merge copies, giving ordinary three-address code for the back ends.
export function leaveSSA(module) {
  const result = cloneModule(module);
  let copies = 0;
  let merged = 0;
  for (const fn of result.functions) {
    copies += fromSSA(fn);
    merged += coalesceCopies(fn, liveness);
  }
  return { module: result, copies, merged };
}

export function backEndModule(source, inputs = [], enabled = null) {
  const { front, module } = lowered(source, inputs);
  if (!module) return { front, module: null };
  if (!enabled) return { front, module };
  const ssa = cloneModule(module);
  moduleToSSA(ssa);
  optimiseModule(ssa, enabled);
  return { front, module: leaveSSA(ssa).module };
}

export function bytecodeFor(source, inputs = [], enabled = null) {
  const { front, module } = backEndModule(source, inputs, enabled);
  if (!module) return { front };
  return { front, module, compiled: compileModule(module) };
}

export function machineFor(source, inputs = [], enabled = null, registers = 4) {
  const { front, module } = backEndModule(source, inputs, enabled);
  if (!module) return { front };
  const functions = module.functions.map((fn) => generateMachineCode(fn, registers));
  return { front, module, functions };
}

export const allPasses = { fold: true, propagate: true, copies: true, cse: true, licm: true, dce: true };

// Run every engine on one program and input. Tests use this to check that the engines agree.
export function runEverywhere(source, inputs = {}, names = Object.keys(inputs)) {
  const front = compileFrontEnd(source, names);
  if (!front.ok) return { front };
  const results = { interpreter: interpret(front.program, { inputs }) };
  const base = lowerProgram(front.program);
  results.ir = runModule(base, { inputs });
  const ssa = cloneModule(base);
  moduleToSSA(ssa);
  results.ssa = runModule(ssa, { inputs });
  const optimised = cloneModule(ssa);
  optimiseModule(optimised, allPasses);
  results.optimised = runModule(optimised, { inputs });
  const destructed = leaveSSA(optimised).module;
  results.outOfSsa = runModule(destructed, { inputs });
  results.bytecode = runBytecode(compileModule(base), { inputs });
  results.optimisedBytecode = runBytecode(compileModule(destructed), { inputs });
  results.machine = runMachine(destructed.functions.map((fn) => generateMachineCode(fn, 2)), { inputs });
  return { front, results };
}
