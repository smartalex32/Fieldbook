// Liveness analysis, live intervals and linear-scan register allocation for non-SSA Calx IR,
// followed by code generation for a small register machine and a simulator for that machine.
//
// Model limits: every frame has its own register file, so calls never clobber the caller's
// registers. Real targets split registers into caller-saved and callee-saved sets. Two scratch
// registers, s0 and s1, are reserved for reloading spilled values and are not counted in k.

import { CalxTrap, binary as evaluateBinary } from './semantics.js';
import { successors, uses } from './ir.js';

export const machineLimits = { fuel: 50000, callDepth: 64, output: 100 };

const mnemonic = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '%': 'rem', '<': 'slt', '<=': 'sle', '>': 'sgt', '>=': 'sge', '==': 'seq', '!=': 'sne' };

export function liveness(fn) {
  const useSets = new Map();
  const defSets = new Map();
  for (const block of fn.blocks) {
    const used = new Set();
    const defined = new Set();
    for (const instr of [...block.instrs, block.term]) {
      for (const operand of uses(instr)) {
        if (typeof operand === 'string' && operand !== 'undef' && !defined.has(operand)) used.add(operand);
      }
      if (instr.dst !== undefined) defined.add(instr.dst);
    }
    useSets.set(block.label, used);
    defSets.set(block.label, defined);
  }
  const liveIn = new Map(fn.blocks.map(({ label }) => [label, new Set()]));
  const liveOut = new Map(fn.blocks.map(({ label }) => [label, new Set()]));
  let changed = true;
  let iterations = 0;
  // Backward dataflow: out[b] = union of in[s]; in[b] = use[b] ∪ (out[b] − def[b]).
  while (changed) {
    changed = false;
    iterations += 1;
    for (const block of [...fn.blocks].reverse()) {
      const out = new Set();
      for (const next of successors(block)) liveIn.get(next).forEach((name) => out.add(name));
      const incoming = new Set(useSets.get(block.label));
      out.forEach((name) => { if (!defSets.get(block.label).has(name)) incoming.add(name); });
      if (out.size !== liveOut.get(block.label).size || incoming.size !== liveIn.get(block.label).size) changed = true;
      liveOut.set(block.label, out);
      liveIn.set(block.label, incoming);
    }
  }
  return { liveIn, liveOut, iterations };
}

export function liveIntervals(fn) {
  const { liveIn, liveOut, iterations } = liveness(fn);
  const intervals = new Map();
  const extend = (name, position) => {
    if (typeof name !== 'string' || name === 'undef') return;
    const interval = intervals.get(name) ?? { name, start: position, end: position };
    interval.start = Math.min(interval.start, position);
    interval.end = Math.max(interval.end, position);
    intervals.set(name, interval);
  };
  fn.params.forEach((param) => extend(param, 0));
  let position = 0;
  const listing = [];
  for (const block of fn.blocks) {
    const first = position;
    liveIn.get(block.label).forEach((name) => extend(name, first));
    for (const instr of [...block.instrs, block.term]) {
      position += 1;
      listing.push({ position, block: block.label, instr });
      for (const operand of uses(instr)) extend(operand, position);
      if (instr.dst !== undefined) extend(instr.dst, position);
    }
    liveOut.get(block.label).forEach((name) => extend(name, position));
  }
  return { intervals: [...intervals.values()].sort((a, b) => a.start - b.start || a.name.localeCompare(b.name)), listing, liveIn, liveOut, iterations, length: position };
}

export function linearScan(fn, registerCount) {
  const k = Math.max(1, Math.min(16, Math.floor(registerCount)));
  const { intervals, listing, liveIn, liveOut, iterations, length } = liveIntervals(fn);
  const assignment = new Map();
  const spilled = new Map();
  const active = [];
  const free = Array.from({ length: k }, (_, index) => `r${index + 1}`);
  const events = [];
  for (const interval of intervals) {
    // Expire intervals that end before this start: their register is free to reuse.
    for (const old of [...active]) {
      if (old.end < interval.start) {
        active.splice(active.indexOf(old), 1);
        free.push(assignment.get(old.name));
      }
    }
    if (free.length) {
      free.sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
      const register = free[0];
      free.splice(free.indexOf(register), 1);
      assignment.set(interval.name, register);
      active.push(interval);
      events.push(`${interval.name} [${interval.start}, ${interval.end}] → ${register}`);
    } else {
      // Spill whichever interval ends last, keeping registers for values needed soonest.
      const furthest = active.reduce((best, candidate) => (candidate.end > best.end ? candidate : best));
      if (furthest.end > interval.end) {
        const register = assignment.get(furthest.name);
        assignment.delete(furthest.name);
        spilled.set(furthest.name, spilled.size);
        active.splice(active.indexOf(furthest), 1);
        assignment.set(interval.name, register);
        active.push(interval);
        events.push(`${interval.name} [${interval.start}, ${interval.end}] takes ${register}; spill ${furthest.name} to stack slot ${spilled.get(furthest.name)}`);
      } else {
        spilled.set(interval.name, spilled.size);
        events.push(`${interval.name} [${interval.start}, ${interval.end}] → stack slot ${spilled.get(interval.name)} (spilled)`);
      }
    }
    active.sort((a, b) => a.end - b.end);
  }
  const maxPressure = Math.max(0, ...Array.from({ length }, (_, offset) => {
    const position = offset + 1;
    return intervals.filter(({ start, end }) => start <= position && position <= end).length;
  }));
  return { k, intervals, assignment, spilled, events, listing, liveIn, liveOut, iterations, maxPressure };
}

export function generateMachineCode(fn, registerCount) {
  const allocation = linearScan(fn, registerCount);
  const { assignment, spilled } = allocation;
  const code = [];
  let loads = 0;
  let stores = 0;
  let removedMoves = 0;
  const emit = (text, op) => code.push({ text, ...op });

  for (const block of fn.blocks) {
    emit(`${block.label}:`, { op: 'label', label: block.label });
    let scratch = 0;
    const read = (operand) => {
      if (typeof operand === 'number') return { kind: 'imm', value: operand, text: String(operand) };
      if (operand === 'undef') return { kind: 'imm', value: 0, text: '0' };
      if (assignment.has(operand)) return { kind: 'reg', reg: assignment.get(operand), text: assignment.get(operand) };
      const register = `s${scratch}`;
      scratch = (scratch + 1) % 2;
      loads += 1;
      emit(`load ${register}, [fp-${spilled.get(operand)}]   ; reload ${operand}`, { op: 'load', reg: register, slot: spilled.get(operand) });
      return { kind: 'reg', reg: register, text: register };
    };
    const target = (name) => (assignment.has(name) ? assignment.get(name) : 's0');
    const finish = (name, register) => {
      if (!assignment.has(name)) {
        stores += 1;
        emit(`store [fp-${spilled.get(name)}], ${register}   ; spill ${name}`, { op: 'store', reg: register, slot: spilled.get(name) });
      }
    };
    for (const instr of block.instrs) {
      scratch = 0;
      switch (instr.op) {
        case 'copy': {
          const source = read(instr.src);
          const destination = target(instr.dst);
          if (source.kind === 'reg' && source.reg === destination && assignment.has(instr.dst)) { removedMoves += 1; break; }
          emit(source.kind === 'imm' ? `li ${destination}, ${source.text}` : `mov ${destination}, ${source.text}`, { op: 'mov', dst: destination, src: source });
          finish(instr.dst, destination);
          break;
        }
        case 'bin': {
          const a = read(instr.a);
          const b = read(instr.b);
          const destination = target(instr.dst);
          emit(`${mnemonic[instr.bop]} ${destination}, ${a.text}, ${b.text}`, { op: 'bin', bop: instr.bop, dst: destination, a, b });
          finish(instr.dst, destination);
          break;
        }
        case 'neg':
        case 'not': {
          const a = read(instr.a);
          const destination = target(instr.dst);
          emit(`${instr.op} ${destination}, ${a.text}`, { op: instr.op, dst: destination, a });
          finish(instr.dst, destination);
          break;
        }
        case 'call': {
          // Each argument is read, reloading it if spilled, and appended to the outgoing list in order.
          for (const arg of instr.args) {
            scratch = 0;
            const value = read(arg);
            emit(`arg ${value.text}`, { op: 'arg', src: value });
          }
          const destination = target(instr.dst);
          emit(`call ${instr.fn}, ${instr.args.length} -> ${destination}`, { op: 'call', fn: instr.fn, argc: instr.args.length, dst: destination });
          finish(instr.dst, destination);
          break;
        }
        case 'print': {
          const a = read(instr.a);
          emit(`print.${instr.kind} ${a.text}`, { op: 'print', kind: instr.kind, a });
          break;
        }
        default:
          throw new Error(`Cannot generate ${instr.op}`);
      }
    }
    scratch = 0;
    const { term } = block;
    if (term.op === 'jump') emit(`jmp ${term.target}`, { op: 'jmp', target: term.target });
    if (term.op === 'branch') {
      const cond = read(term.cond);
      emit(`beqz ${cond.text}, ${term.else}`, { op: 'beqz', cond, target: term.else });
      emit(`jmp ${term.then}`, { op: 'jmp', target: term.then });
    }
    if (term.op === 'ret') {
      if (term.a === null) emit('ret', { op: 'ret', a: null });
      else {
        const a = read(term.a);
        emit(`ret ${a.text}`, { op: 'ret', a });
      }
    }
  }
  const usedRegisters = new Set(assignment.values());
  return {
    name: fn.name,
    params: fn.params,
    inputNames: fn.inputNames,
    resultType: fn.resultType,
    code,
    allocation,
    stats: { registers: usedRegisters.size, spilled: spilled.size, loads, stores, removedMoves, instructions: code.filter(({ op }) => op !== 'label').length },
  };
}

// Run machine code. Calls pass arguments by value through an argument list, as `arg` pseudo
// instructions build it. Spill slots live in the frame and start at zero.
export function runMachine(functions, { inputs = {}, fuel = machineLimits.fuel } = {}) {
  const byName = new Map(functions.map((fn) => [fn.name, fn]));
  const output = [];
  let executed = 0;
  const call = (fn, args, depth) => {
    if (depth > machineLimits.callDepth) throw new CalxTrap(`Call depth limit of ${machineLimits.callDepth} frames reached.`);
    const registers = new Map();
    const memory = new Map();
    const { assignment, spilled } = fn.allocation;
    fn.params.forEach((param, index) => {
      if (assignment.has(param)) registers.set(assignment.get(param), args[index]);
      else memory.set(spilled.get(param), args[index]);
    });
    const labels = new Map();
    fn.code.forEach((instruction, index) => { if (instruction.op === 'label') labels.set(instruction.label, index); });
    const value = (operand) => (operand.kind === 'imm' ? operand.value : registers.get(operand.reg) ?? 0);
    let pc = 0;
    let outgoing = [];
    for (;;) {
      const instruction = fn.code[pc];
      pc += 1;
      if (instruction.op === 'label') continue;
      executed += 1;
      if (executed > fuel) throw new CalxTrap(`Step limit of ${fuel} machine instructions reached.`);
      switch (instruction.op) {
        case 'mov': registers.set(instruction.dst, value(instruction.src)); break;
        case 'bin': registers.set(instruction.dst, Number(evaluateBinary(instruction.bop, value(instruction.a), value(instruction.b)))); break;
        case 'neg': registers.set(instruction.dst, (-value(instruction.a)) | 0); break;
        case 'not': registers.set(instruction.dst, value(instruction.a) ? 0 : 1); break;
        case 'load': registers.set(instruction.reg, memory.get(instruction.slot) ?? 0); break;
        case 'store': memory.set(instruction.slot, registers.get(instruction.reg)); break;
        case 'arg': outgoing.push(value(instruction.src)); break;
        case 'call': {
          const args = outgoing;
          outgoing = [];
          registers.set(instruction.dst, call(byName.get(instruction.fn), args, depth + 1));
          break;
        }
        case 'print':
          if (output.length >= machineLimits.output) throw new CalxTrap(`Output limit of ${machineLimits.output} lines reached.`);
          output.push(instruction.kind === 'bool' ? String(Boolean(value(instruction.a))) : String(value(instruction.a)));
          break;
        case 'jmp': pc = labels.get(instruction.target); break;
        case 'beqz': if (value(instruction.cond) === 0) pc = labels.get(instruction.target); break;
        case 'ret': return instruction.a === null ? null : value(instruction.a);
        default: throw new Error(`Unknown machine instruction ${instruction.op}`);
      }
    }
  };
  const main = byName.get('main');
  let result = null;
  let error = null;
  try {
    result = call(main, main.inputNames.map((name) => inputs[name] ?? 0), 0);
  } catch (signal) {
    if (signal instanceof CalxTrap) error = signal.message;
    else throw signal;
  }
  const shown = result === null ? 'none' : main.resultType === 'bool' ? String(Boolean(result)) : String(result);
  return { output, value: result, result: shown, error, executed };
}
