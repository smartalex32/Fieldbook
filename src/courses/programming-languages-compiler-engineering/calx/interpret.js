// Tree-walking interpreter for a checked Calx program. It is the reference semantics that the
// other engines are tested against. Fuel, call depth and output limits make every run finish.

import { CalxTrap, binary, show, unary } from './semantics.js';

export const interpreterLimits = { fuel: 50000, callDepth: 64, output: 100 };

function describe(node) {
  switch (node.kind) {
    case 'Int': case 'Bool': return String(node.value);
    case 'Name': return node.name;
    case 'Unary': return `${node.op} operand`;
    case 'Binary': return `left ${node.op} right`;
    case 'Call': return `${node.callee}(${node.args.length ? '…' : ''})`;
    default: return node.kind;
  }
}

class ReturnSignal {
  constructor(value) { this.value = value; }
}

export function interpret(program, { inputs = {}, fuel = interpreterLimits.fuel, traceLimit = 0 } = {}) {
  const functions = new Map(program.functions.map((fn) => [fn.name, fn]));
  const output = [];
  let steps = 0;
  let depth = 0;
  let maxDepth = 0;
  const trace = [];
  let nesting = 0;
  let traceTruncated = false;
  const record = (node, value) => {
    if (trace.length < traceLimit) trace.push({ nesting, depth, line: node.line, col: node.col, label: describe(node), value: show(value) });
    else if (traceLimit > 0) traceTruncated = true;
  };

  const tick = () => {
    steps += 1;
    if (steps > fuel) throw new CalxTrap(`Step limit of ${fuel} evaluation steps reached. The program may not terminate.`);
  };

  function evaluate(node, frame) {
    nesting += 1;
    const value = evaluateNode(node, frame);
    nesting -= 1;
    record(node, value);
    return value;
  }

  function evaluateNode(node, frame) {
    tick();
    switch (node.kind) {
      case 'Int': return node.value;
      case 'Bool': return node.value;
      case 'Name': return frame[node.slot];
      case 'Unary': return unary(node.op, evaluate(node.operand, frame));
      case 'Binary': {
        if (node.op === '&&') return evaluate(node.left, frame) ? evaluate(node.right, frame) : false;
        if (node.op === '||') return evaluate(node.left, frame) ? true : evaluate(node.right, frame);
        const left = evaluate(node.left, frame);
        const right = evaluate(node.right, frame);
        return binary(node.op, left, right);
      }
      case 'Call': {
        const fn = functions.get(node.callee);
        const args = node.args.map((arg) => evaluate(arg, frame));
        return call(fn, args);
      }
      default: throw new Error(`Cannot evaluate ${node.kind}`);
    }
  }

  function execute(node, frame) {
    tick();
    switch (node.kind) {
      case 'Let': frame[node.slot] = evaluate(node.init, frame); return;
      case 'Assign': frame[node.slot] = evaluate(node.value, frame); return;
      case 'Print': {
        const printed = evaluate(node.value, frame);
        if (output.length >= interpreterLimits.output) throw new CalxTrap(`Output limit of ${interpreterLimits.output} lines reached.`);
        output.push(show(printed));
        return;
      }
      case 'ExprStmt': evaluate(node.expr, frame); return;
      case 'Return': throw new ReturnSignal(evaluate(node.value, frame));
      case 'If':
        if (evaluate(node.cond, frame)) execute(node.then, frame);
        else if (node.else) execute(node.else, frame);
        return;
      case 'While':
        while (evaluate(node.cond, frame)) execute(node.body, frame);
        return;
      case 'Block':
        for (const statement of node.statements) execute(statement, frame);
        return;
      default: throw new Error(`Cannot execute ${node.kind}`);
    }
  }

  function call(fn, args) {
    depth += 1;
    maxDepth = Math.max(maxDepth, depth);
    if (depth > interpreterLimits.callDepth) throw new CalxTrap(`Call depth limit of ${interpreterLimits.callDepth} frames reached.`);
    const frame = new Array(fn.slots).fill(0);
    args.forEach((value, index) => { frame[index] = value; });
    try {
      for (const statement of fn.body.statements) execute(statement, frame);
    } catch (signal) {
      if (signal instanceof ReturnSignal) { depth -= 1; return signal.value; }
      throw signal;
    }
    throw new Error(`Function ${fn.name} ended without returning.`);
  }

  const frame = new Array(program.slots).fill(0);
  (program.inputs ?? []).forEach((name, index) => { frame[index] = inputs[name] ?? 0; });
  let value = null;
  let error = null;
  try {
    for (const statement of program.body) execute(statement, frame);
  } catch (signal) {
    if (signal instanceof ReturnSignal) value = signal.value;
    else if (signal instanceof CalxTrap) error = signal.message;
    else throw signal;
  }
  return { output, value, result: show(value), error, steps, maxDepth, trace, traceTruncated };
}
