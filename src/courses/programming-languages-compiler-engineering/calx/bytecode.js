// Calx bytecode compiler and stack virtual machine.
//
// The compiler reads non-SSA IR. A value with one definition and one later use in the same block
// stays on the operand stack instead of passing through a local slot ("stackification"). The VM
// runs with a step budget, a call-depth limit and a stack limit, and records a bounded trace.

import { CalxTrap, binary as evaluateBinary } from './semantics.js';
import { uses } from './ir.js';
import { dominators } from './ssa.js';

export const vmLimits = { fuel: 256, trace: 256, callDepth: 64, stack: 256, output: 100 };

const binaryOpcodes = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', '%': 'MOD', '<': 'LT', '<=': 'LE', '>': 'GT', '>=': 'GE', '==': 'EQ', '!=': 'NE' };
const opcodeOperators = Object.fromEntries(Object.entries(binaryOpcodes).map(([op, name]) => [name, op]));

function canTrap(instr) {
  if (instr.op !== 'bin' || (instr.bop !== '/' && instr.bop !== '%')) return false;
  return typeof instr.b !== 'number' || instr.b === 0 || (instr.bop === '/' && instr.b === -1);
}

export function compileModule(module) {
  const functions = module.functions.map((fn) => compileFunction(fn));
  const index = new Map(functions.map(({ name }, position) => [name, position]));
  for (const fn of functions) {
    for (const instruction of fn.code) {
      if (instruction.op === 'CALL') instruction.target = index.get(instruction.name);
    }
  }
  return { functions, main: index.get('main') };
}

function compileFunction(fn) {
  const definitionCount = new Map();
  const useCount = new Map();
  const where = new Map();
  fn.blocks.forEach((block, blockIndex) => {
    [...block.instrs, block.term].forEach((instr, position) => {
      for (const operand of uses(instr)) {
        if (typeof operand === 'string') useCount.set(operand, (useCount.get(operand) ?? 0) + 1);
      }
      if (instr.dst !== undefined) {
        definitionCount.set(instr.dst, (definitionCount.get(instr.dst) ?? 0) + 1);
        where.set(instr.dst, { blockIndex, position, instr });
      }
    });
  });

  // Decide which values stay on the operand stack.
  const inlined = new Set();
  fn.blocks.forEach((block, blockIndex) => {
    const sequence = [...block.instrs, block.term];
    const leaves = new Map();
    const leavesOf = (instr) => {
      const result = new Set();
      for (const operand of uses(instr)) {
        if (typeof operand !== 'string') continue;
        if (inlined.has(operand)) leaves.get(operand).forEach((leaf) => result.add(leaf));
        else result.add(operand);
      }
      return result;
    };
    sequence.forEach((instr, position) => {
      for (const operand of uses(instr)) {
        if (typeof operand !== 'string' || fn.params.includes(operand)) continue;
        if (definitionCount.get(operand) !== 1 || useCount.get(operand) !== 1) continue;
        const definition = where.get(operand);
        if (definition.blockIndex !== blockIndex || definition.position >= position) continue;
        if (!['copy', 'bin', 'neg', 'not'].includes(definition.instr.op) || canTrap(definition.instr)) continue;
        const reads = leavesOf(definition.instr);
        const clobbered = sequence.slice(definition.position + 1, position).some((between) => between.dst !== undefined && reads.has(between.dst));
        // Keep the operand order: a value can stay on the stack only when it would be pushed
        // immediately before the instruction's later operands.
        if (clobbered) continue;
        inlined.add(operand);
        leaves.set(operand, reads);
      }
    });
  });

  const slots = new Map();
  fn.params.forEach((param, position) => slots.set(param, position));
  const slotFor = (name) => {
    if (!slots.has(name)) slots.set(name, slots.size);
    return slots.get(name);
  };
  for (const block of fn.blocks) {
    for (const instr of block.instrs) if (instr.dst !== undefined && !inlined.has(instr.dst)) slotFor(instr.dst);
  }

  const code = [];
  const blockAddress = new Map();
  const patches = [];
  const { dominates } = dominators(fn);
  const emit = (op, fields = {}, comment = '') => code.push({ op, ...fields, comment });

  const emitJump = (op, from, label) => {
    emit(op, { label, loopBackEdge: dominates(label, from) });
    patches.push(code.length - 1);
  };

  const push = (operand) => {
    if (typeof operand === 'number') emit('PUSH_CONST', { value: operand });
    else if (operand === 'undef') emit('PUSH_CONST', { value: 0 });
    else if (inlined.has(operand)) value(where.get(operand).instr);
    else emit('LOAD_LOCAL', { slot: slotFor(operand), name: operand });
  };
  // Emit the instructions that leave one value on the stack.
  const value = (instr) => {
    switch (instr.op) {
      case 'copy': push(instr.src); break;
      case 'bin': push(instr.a); push(instr.b); emit(binaryOpcodes[instr.bop]); break;
      case 'neg': push(instr.a); emit('NEG'); break;
      case 'not': push(instr.a); emit('NOT'); break;
      case 'call': instr.args.forEach(push); emit('CALL', { name: instr.fn, argc: instr.args.length }); break;
      default: throw new Error(`No value for ${instr.op}`);
    }
  };

  fn.blocks.forEach((block, blockIndex) => {
    blockAddress.set(block.label, code.length);
    const next = fn.blocks[blockIndex + 1]?.label;
    for (const instr of block.instrs) {
      if (instr.dst !== undefined && inlined.has(instr.dst)) continue;
      if (instr.op === 'print') {
        push(instr.a);
        emit(instr.kind === 'bool' ? 'PRINT_BOOL' : 'PRINT_INT');
        continue;
      }
      value(instr);
      emit('STORE_LOCAL', { slot: slotFor(instr.dst), name: instr.dst });
    }
    const { term } = block;
    if (term.op === 'ret') {
      if (term.a === null) emit('RET_NONE');
      else { push(term.a); emit('RET'); }
    } else if (term.op === 'jump') {
      if (term.target !== next || dominates(term.target, block.label)) emitJump('JMP', block.label, term.target);
    } else {
      push(term.cond);
      emitJump('JZ', block.label, term.else);
      if (term.then !== next || dominates(term.then, block.label)) emitJump('JMP', block.label, term.then);
    }
  });
  for (const address of patches) code[address].target = blockAddress.get(code[address].label);
  return {
    name: fn.name,
    params: fn.params,
    inputNames: fn.inputNames,
    locals: [...slots.keys()],
    resultType: fn.resultType,
    code,
    blockAddress: Object.fromEntries(blockAddress),
  };
}

export function formatBytecode(instruction) {
  switch (instruction.op) {
    case 'PUSH_CONST': return `PUSH_CONST ${instruction.value}`;
    case 'LOAD_LOCAL': case 'STORE_LOCAL': return `${instruction.op} ${instruction.slot}  ; ${instruction.name}`;
    case 'JMP': case 'JZ': return `${instruction.op} ${String(instruction.target).padStart(4, '0')}  ; ${instruction.label}`;
    case 'CALL': return `CALL ${instruction.name}, ${instruction.argc}`;
    default: return instruction.op;
  }
}

export function disassemble(compiled) {
  return compiled.functions.map((fn) => [
    `function ${fn.name}  ; locals: ${fn.locals.join(', ') || 'none'}`,
    ...fn.code.map((instruction, address) => `${String(address).padStart(4, '0')}  ${formatBytecode(instruction)}`),
  ].join('\n')).join('\n\n');
}

export function runBytecode(compiled, { inputs = {}, fuel = vmLimits.fuel, traceLimit = vmLimits.trace } = {}) {
  const output = [];
  const trace = [];
  const stack = [];
  const calls = compiled.functions.map(() => 0);
  const backEdges = compiled.functions.map(() => 0);
  const main = compiled.functions[compiled.main];
  const frames = [{ fn: compiled.main, pc: 0, locals: main.locals.map((_, slot) => inputs[main.inputNames[slot]] ?? 0), written: new Set(main.inputNames.keys()) }];
  calls[compiled.main] = 1;
  let steps = 0;
  let maxStack = 0;
  const stepLimit = Number.isFinite(fuel) ? Math.max(0, Math.min(Math.floor(fuel), vmLimits.fuel)) : vmLimits.fuel;
  let value = null;
  let error = null;
  const pop = () => stack.pop();

  try {
    for (;;) {
      const frame = frames[frames.length - 1];
      const fn = compiled.functions[frame.fn];
      const pc = frame.pc;
      const instruction = fn.code[pc];
      if (steps >= stepLimit) throw new CalxTrap(`Step limit of ${stepLimit} VM instructions reached.`);
      steps += 1;
      frame.pc += 1;
      let finished = false;
      switch (instruction.op) {
        case 'PUSH_CONST': stack.push(instruction.value); break;
        case 'LOAD_LOCAL': stack.push(frame.locals[instruction.slot]); break;
        case 'STORE_LOCAL': frame.locals[instruction.slot] = pop(); frame.written.add(instruction.slot); break;
        case 'NEG': stack.push((-pop()) | 0); break;
        case 'NOT': stack.push(pop() ? 0 : 1); break;
        case 'JMP':
          if (instruction.loopBackEdge) backEdges[frame.fn] += 1;
          frame.pc = instruction.target;
          break;
        case 'JZ':
          if (pop() === 0) {
            if (instruction.loopBackEdge) backEdges[frame.fn] += 1;
            frame.pc = instruction.target;
          }
          break;
        case 'PRINT_INT':
        case 'PRINT_BOOL': {
          if (output.length >= vmLimits.output) throw new CalxTrap(`Output limit of ${vmLimits.output} lines reached.`);
          const printed = pop();
          output.push(instruction.op === 'PRINT_BOOL' ? String(Boolean(printed)) : String(printed));
          break;
        }
        case 'CALL': {
          if (frames.length > vmLimits.callDepth) throw new CalxTrap(`Call depth limit of ${vmLimits.callDepth} frames reached.`);
          const callee = compiled.functions[instruction.target];
          const args = stack.splice(stack.length - instruction.argc, instruction.argc);
          const locals = callee.locals.map((_, slot) => (slot < args.length ? args[slot] : 0));
          frames.push({ fn: instruction.target, pc: 0, locals, written: new Set(args.keys()) });
          calls[instruction.target] += 1;
          break;
        }
        case 'RET':
        case 'RET_NONE': {
          const result = instruction.op === 'RET' ? pop() : null;
          frames.pop();
          if (!frames.length) { value = result; finished = true; } else stack.push(result);
          break;
        }
        default: {
          const right = pop();
          const left = pop();
          stack.push(Number(evaluateBinary(opcodeOperators[instruction.op], left, right)));
        }
      }
      if (stack.length > vmLimits.stack) throw new CalxTrap(`Operand stack limit of ${vmLimits.stack} values reached.`);
      maxStack = Math.max(maxStack, stack.length);
      if (trace.length < traceLimit) {
        const current = frames[frames.length - 1];
        trace.push({
          step: steps,
          fn: fn.name,
          pc,
          text: formatBytecode(instruction),
          stack: [...stack],
          localsOwner: current ? compiled.functions[current.fn].name : null,
          locals: current ? Object.fromEntries(compiled.functions[current.fn].locals.map((name, slot) => [name, current.locals[slot]])) : {},
          unset: current ? compiled.functions[current.fn].locals.filter((_, slot) => !current.written.has(slot)) : [],
          depth: frames.length,
        });
      }
      if (finished) break;
    }
  } catch (signal) {
    if (signal instanceof CalxTrap) error = signal.message;
    else throw signal;
  }
  const result = value === null ? 'none' : main.resultType === 'bool' ? String(Boolean(value)) : String(value);
  return {
    output,
    value,
    result,
    error,
    steps,
    maxStack,
    trace,
    traceTruncated: steps > trace.length,
    calls: Object.fromEntries(compiled.functions.map(({ name }, position) => [name, calls[position]])),
    backEdges: Object.fromEntries(compiled.functions.map(({ name }, position) => [name, backEdges[position]])),
  };
}
