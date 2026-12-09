// Calx intermediate representation: three-address code grouped into basic blocks.
//
// Instruction shapes (operands are numbers for constants or strings for variable names):
//   { op: 'copy', dst, src }              dst = src
//   { op: 'bin', bop, dst, a, b }         dst = a bop b   (comparisons produce 1 or 0)
//   { op: 'neg', dst, a } / { op: 'not', dst, a }
//   { op: 'call', dst, fn, args }
//   { op: 'print', a, kind }              kind is 'int' or 'bool'
//   { op: 'phi', dst, args: [{ from, value }] }   SSA form only
// Terminators: { op: 'jump', target } | { op: 'branch', cond, then, else } | { op: 'ret', a }
// Booleans are 1 and 0, as in WebAssembly i32 and LLVM i1 values.

import { CalxTrap, binary as evaluateBinary } from './semantics.js';

export const irLimits = { fuel: 50000, callDepth: 64, output: 100 };

const opcodeNames = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '%': 'rem', '<': 'lt', '<=': 'le', '>': 'gt', '>=': 'ge', '==': 'eq', '!=': 'ne' };

const functionLabel = (name) => name === 'main' ? '$main' : name;

export function lowerProgram(program) {
  const functions = program.functions.map((fn) => lowerFunction(functionLabel(fn.name), fn.params.map(({ name }) => name), fn.body.statements, fn.slots));
  const main = lowerFunction('main', program.inputs ?? [], program.body, program.slots, true);
  main.resultType = program.resultType;
  program.functions.forEach((fn, index) => {
    functions[index].resultType = fn.resultType ?? 'int';
    functions[index].paramTypes = fn.paramTypes ?? fn.params.map(() => 'int');
  });
  main.paramTypes = main.params.map(() => 'int');
  return { functions: [...functions, main] };
}

function lowerFunction(name, params, statements, slotCount, isMain = false) {
  // Name each slot after its source variable. A reused name gets its slot number appended.
  const nameCounts = new Map();
  params.forEach((param) => nameCounts.set(param, (nameCounts.get(param) ?? 0) + 1));
  for (const statement of statements) {
    visitDeclarations(statement, (decl) => nameCounts.set(decl.name, (nameCounts.get(decl.name) ?? 0) + 1));
  }
  const used = new Set(nameCounts.keys());
  const slotNames = new Map();
  const slotName = (slot, source) => {
    if (!slotNames.has(slot)) {
      let candidate = source;
      if (source === 'undef' || (slot >= params.length && nameCounts.get(source) > 1)) {
        candidate = `${source}_${slot}`;
        while (used.has(candidate)) candidate += '_';
        used.add(candidate);
      }
      slotNames.set(slot, candidate);
    }
    return slotNames.get(slot);
  };
  const paramSlots = params.map((param, index) => slotName(index, param));
  let tempCount = 0;
  const temp = () => {
    let candidate;
    do { tempCount += 1; candidate = `t${tempCount}`; } while (used.has(candidate));
    used.add(candidate);
    return candidate;
  };

  const blocks = [];
  const newBlock = (role) => {
    const block = { label: `B${blocks.length}`, role, instrs: [], term: null };
    blocks.push(block);
    return block;
  };
  let current = newBlock('entry');
  const emit = (instr) => { if (!current.term) current.instrs.push(instr); };
  const terminate = (term) => { if (!current.term) current.term = term; };

  // Lower an expression and return an operand. When `dst` is given the result is written there.
  function expression(node, dst = null) {
    switch (node.kind) {
      case 'Int':
      case 'Bool': {
        const value = node.kind === 'Bool' ? Number(node.value) : node.value;
        if (dst) { emit({ op: 'copy', dst, src: value, type: node.ty }); return dst; }
        return value;
      }
      case 'Name': {
        const variable = slotName(node.slot, node.name);
        if (dst) { emit({ op: 'copy', dst, src: variable, type: node.ty }); return dst; }
        return variable;
      }
      case 'Unary': {
        const a = expression(node.operand);
        const target = dst ?? temp();
        emit({ op: node.op === '-' ? 'neg' : 'not', dst: target, a, type: node.ty });
        return target;
      }
      case 'Binary': {
        if (node.op === '&&' || node.op === '||') {
          const target = temp();
          expression(node.left, target);
          const rhs = newBlock(node.op === '&&' ? 'and.rhs' : 'or.rhs');
          const join = newBlock(node.op === '&&' ? 'and.join' : 'or.join');
          terminate(node.op === '&&'
            ? { op: 'branch', cond: target, then: rhs.label, else: join.label }
            : { op: 'branch', cond: target, then: join.label, else: rhs.label });
          current = rhs;
          expression(node.right, target);
          terminate({ op: 'jump', target: join.label });
          current = join;
          if (dst) emit({ op: 'copy', dst, src: target, type: node.ty });
          return dst ?? target;
        }
        const a = expression(node.left);
        const b = expression(node.right);
        const target = dst ?? temp();
        emit({ op: 'bin', bop: node.op, dst: target, a, b, type: node.ty, operandType: node.left.ty });
        return target;
      }
      case 'Call': {
        const args = node.args.map((arg) => expression(arg));
        const target = dst ?? temp();
        emit({ op: 'call', dst: target, fn: functionLabel(node.callee), args, type: node.ty });
        return target;
      }
      default:
        throw new Error(`Cannot lower ${node.kind}`);
    }
  }

  function statement(node) {
    if (current.term) current = newBlock('unreachable');
    switch (node.kind) {
      case 'Let':
        expression(node.init, slotName(node.slot, node.name));
        return;
      case 'Assign':
        expression(node.value, slotName(node.slot, node.name));
        return;
      case 'Print':
        emit({ op: 'print', a: expression(node.value), kind: node.printType ?? 'int' });
        return;
      case 'ExprStmt':
        expression(node.expr);
        return;
      case 'Return':
        terminate({ op: 'ret', a: expression(node.value) });
        return;
      case 'Block':
        node.statements.forEach(statement);
        return;
      case 'If': {
        const cond = expression(node.cond);
        const thenBlock = newBlock('if.then');
        const elseBlock = node.else ? newBlock('if.else') : null;
        const join = newBlock('if.join');
        terminate({ op: 'branch', cond, then: thenBlock.label, else: (elseBlock ?? join).label });
        current = thenBlock;
        statement(node.then);
        terminate({ op: 'jump', target: join.label });
        if (elseBlock) {
          current = elseBlock;
          statement(node.else);
          terminate({ op: 'jump', target: join.label });
        }
        current = join;
        return;
      }
      case 'While': {
        const header = newBlock('while.cond');
        terminate({ op: 'jump', target: header.label });
        current = header;
        const cond = expression(node.cond);
        const body = newBlock('while.body');
        const exit = newBlock('while.exit');
        terminate({ op: 'branch', cond, then: body.label, else: exit.label });
        current = body;
        statement(node.body);
        terminate({ op: 'jump', target: header.label });
        current = exit;
        return;
      }
      default:
        throw new Error(`Cannot lower ${node.kind}`);
    }
  }

  statements.forEach(statement);
  terminate({ op: 'ret', a: null });
  const fn = { name, params: paramSlots, inputNames: [...params], blocks, isMain };
  removeUnreachable(fn);
  renumber(fn);
  return fn;
}

function visitDeclarations(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (node.kind === 'Let') visit(node);
  if (node.kind === 'Block') node.statements.forEach((child) => visitDeclarations(child, visit));
  if (node.kind === 'If') { visitDeclarations(node.then, visit); visitDeclarations(node.else, visit); }
  if (node.kind === 'While') visitDeclarations(node.body, visit);
}

// ---- Control-flow graph utilities -------------------------------------------------------

export function successors(block) {
  const { term } = block;
  if (!term) return [];
  if (term.op === 'jump') return [term.target];
  if (term.op === 'branch') return term.then === term.else ? [term.then] : [term.then, term.else];
  return [];
}

export function predecessors(fn) {
  const preds = new Map(fn.blocks.map(({ label }) => [label, []]));
  for (const block of fn.blocks) {
    for (const next of successors(block)) preds.get(next).push(block.label);
  }
  return preds;
}

export function removeUnreachable(fn) {
  const byLabel = new Map(fn.blocks.map((block) => [block.label, block]));
  const seen = new Set();
  const stack = [fn.blocks[0].label];
  while (stack.length) {
    const label = stack.pop();
    if (seen.has(label)) continue;
    seen.add(label);
    successors(byLabel.get(label)).forEach((next) => stack.push(next));
  }
  const removed = fn.blocks.filter(({ label }) => !seen.has(label)).map(({ label }) => label);
  fn.blocks = fn.blocks.filter(({ label }) => seen.has(label));
  for (const block of fn.blocks) {
    for (const instr of block.instrs) {
      if (instr.op === 'phi') instr.args = instr.args.filter(({ from }) => seen.has(from));
    }
  }
  return removed;
}

export function renumber(fn) {
  const mapping = new Map(fn.blocks.map(({ label }, index) => [label, `B${index}`]));
  for (const block of fn.blocks) {
    block.label = mapping.get(block.label);
    const { term } = block;
    if (term?.op === 'jump') term.target = mapping.get(term.target);
    if (term?.op === 'branch') { term.then = mapping.get(term.then); term.else = mapping.get(term.else); }
    for (const instr of block.instrs) {
      if (instr.op === 'phi') instr.args.forEach((arg) => { arg.from = mapping.get(arg.from); });
    }
  }
}

export function uses(instr) {
  switch (instr.op) {
    case 'copy': return [instr.src];
    case 'bin': return [instr.a, instr.b];
    case 'neg': case 'not': return [instr.a];
    case 'call': return instr.args;
    case 'print': return [instr.a];
    case 'phi': return instr.args.map(({ value }) => value);
    case 'branch': return [instr.cond];
    case 'ret': return instr.a === null ? [] : [instr.a];
    default: return [];
  }
}

export function mapUses(instr, replace) {
  switch (instr.op) {
    case 'copy': instr.src = replace(instr.src); break;
    case 'bin': instr.a = replace(instr.a); instr.b = replace(instr.b); break;
    case 'neg': case 'not': instr.a = replace(instr.a); break;
    case 'call': instr.args = instr.args.map(replace); break;
    case 'print': instr.a = replace(instr.a); break;
    case 'phi': instr.args.forEach((arg) => { arg.value = replace(arg.value); }); break;
    case 'branch': instr.cond = replace(instr.cond); break;
    case 'ret': if (instr.a !== null) instr.a = replace(instr.a); break;
    default: break;
  }
}

export function cloneModule(module) {
  return JSON.parse(JSON.stringify(module));
}

export function countInstructions(module) {
  let total = 0;
  let phis = 0;
  for (const fn of module.functions) {
    for (const block of fn.blocks) {
      for (const instr of block.instrs) {
        if (instr.op === 'phi') phis += 1;
        else total += 1;
      }
      total += 1;
    }
  }
  return { instructions: total, phis };
}

// ---- Printing ------------------------------------------------------------------------------

const operandText = (operand) => (operand === null ? '' : String(operand));

export function formatInstruction(instr) {
  switch (instr.op) {
    case 'copy': return `${instr.dst} = ${operandText(instr.src)}`;
    case 'bin': return `${instr.dst} = ${opcodeNames[instr.bop]} ${operandText(instr.a)}, ${operandText(instr.b)}`;
    case 'neg': return `${instr.dst} = neg ${operandText(instr.a)}`;
    case 'not': return `${instr.dst} = not ${operandText(instr.a)}`;
    case 'call': return `${instr.dst} = call ${instr.fn}(${instr.args.map(operandText).join(', ')})`;
    case 'print': return `print.${instr.kind} ${operandText(instr.a)}`;
    case 'phi': return `${instr.dst} = phi(${instr.args.map(({ from, value }) => `${from}: ${operandText(value)}`).join(', ')})`;
    case 'jump': return `jump ${instr.target}`;
    case 'branch': return `branch ${operandText(instr.cond)}, ${instr.then}, ${instr.else}`;
    case 'ret': return instr.a === null ? 'ret' : `ret ${operandText(instr.a)}`;
    default: return instr.op;
  }
}

export function formatFunction(fn) {
  const lines = [`function ${fn.name}(${fn.params.join(', ')})`];
  for (const block of fn.blocks) {
    lines.push(`${block.label} (${block.role}):`);
    block.instrs.forEach((instr) => lines.push(`  ${formatInstruction(instr)}`));
    if (block.term) lines.push(`  ${formatInstruction(block.term)}`);
  }
  return lines.join('\n');
}

// ---- IR interpreter ----------------------------------------------------------------------

export function runModule(module, { inputs = {}, fuel = irLimits.fuel } = {}) {
  const functions = new Map(module.functions.map((fn) => [fn.name, fn]));
  const output = [];
  let executed = 0;

  function call(fn, args, depth) {
    if (depth > irLimits.callDepth) throw new CalxTrap(`Call depth limit of ${irLimits.callDepth} frames reached.`);
    const env = new Map();
    fn.params.forEach((param, index) => env.set(param, args[index]));
    const byLabel = new Map(fn.blocks.map((block) => [block.label, block]));
    const read = (operand) => {
      if (typeof operand === 'number') return operand;
      if (operand === 'undef') return 0;
      return env.get(operand) ?? 0;
    };
    let block = fn.blocks[0];
    let from = null;
    for (;;) {
      // Phi nodes read their inputs together, as if they executed in parallel on the incoming edge.
      const phis = block.instrs.filter(({ op }) => op === 'phi');
      const incoming = phis.map(({ args }) => read(args.find((arg) => arg.from === from)?.value ?? 'undef'));
      phis.forEach(({ dst }, index) => env.set(dst, incoming[index]));
      for (const instr of block.instrs) {
        if (instr.op === 'phi') continue;
        executed += 1;
        if (executed > fuel) throw new CalxTrap(`Step limit of ${fuel} IR instructions reached.`);
        switch (instr.op) {
          case 'copy': env.set(instr.dst, read(instr.src)); break;
          case 'bin': env.set(instr.dst, Number(evaluateBinary(instr.bop, read(instr.a), read(instr.b)))); break;
          case 'neg': env.set(instr.dst, (-read(instr.a)) | 0); break;
          case 'not': env.set(instr.dst, read(instr.a) ? 0 : 1); break;
          case 'call': env.set(instr.dst, call(functions.get(instr.fn), instr.args.map(read), depth + 1)); break;
          case 'print':
            if (output.length >= irLimits.output) throw new CalxTrap(`Output limit of ${irLimits.output} lines reached.`);
            output.push(instr.kind === 'bool' ? String(Boolean(read(instr.a))) : String(read(instr.a)));
            break;
          default: throw new Error(`Unknown IR instruction ${instr.op}`);
        }
      }
      executed += 1;
      if (executed > fuel) throw new CalxTrap(`Step limit of ${fuel} IR instructions reached.`);
      const { term } = block;
      if (term.op === 'ret') return term.a === null ? null : read(term.a);
      from = block.label;
      block = byLabel.get(term.op === 'jump' ? term.target : (read(term.cond) ? term.then : term.else));
    }
  }

  const main = functions.get('main');
  let value = null;
  let error = null;
  try {
    value = call(main, main.inputNames.map((name) => inputs[name] ?? 0), 0);
  } catch (signal) {
    if (signal instanceof CalxTrap) error = signal.message;
    else throw signal;
  }
  const result = value === null ? 'none' : main.resultType === 'bool' ? String(Boolean(value)) : String(value);
  return { output, value, result, error, executed };
}
