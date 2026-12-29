// Text-only targets: a JavaScript transpiler and an LLVM-style printer. The labs display this
// text and never execute it. Tests inspect JavaScript output and can validate the LLVM text with
// a local compiler where one is installed.

import { formatInstruction } from './ir.js';

const runtime = [
  '// Calx int arithmetic wraps to 32 bits. Division truncates and traps on a zero divisor.',
  'const $print = value => console.log(String(value));',
  'const $div = (a, b) => { if (b === 0 || (a === -2147483648 && b === -1)) throw new Error("Calx trap"); return (a / b) | 0; };',
  'const $rem = (a, b) => { if (b === 0) throw new Error("Calx trap"); return (a % b) | 0; };',
];

export function transpileToJs(program) {
  const lines = [...runtime];
  const functionName = (name) => `$fn_${name}`;
  const emitFunction = (params, statements, header) => {
    // Slot-based names preserve shadowing and cannot collide with helpers or function names.
    const nameOf = (slot, spelling) => `$v${slot}_${spelling}`;
    const expression = (node) => {
      switch (node.kind) {
        case 'Int': return String(node.value);
        case 'Bool': return String(node.value);
        case 'Name': return nameOf(node.slot, node.name);
        case 'Unary': return node.op === '-' ? `(-${expression(node.operand)} | 0)` : `!${expression(node.operand)}`;
        case 'Binary': {
          const left = expression(node.left);
          const right = expression(node.right);
          if (node.op === '+' || node.op === '-') return `((${left} ${node.op} ${right}) | 0)`;
          if (node.op === '*') return `Math.imul(${left}, ${right})`;
          if (node.op === '/') return `$div(${left}, ${right})`;
          if (node.op === '%') return `$rem(${left}, ${right})`;
          const op = node.op === '==' ? '===' : node.op === '!=' ? '!==' : node.op;
          return `(${left} ${op} ${right})`;
        }
        case 'Call': return `${functionName(node.callee)}(${node.args.map(expression).join(', ')})`;
        default: return '?';
      }
    };
    const statement = (node, indent) => {
      const pad = '  '.repeat(indent);
      switch (node.kind) {
        case 'Let': lines.push(`${pad}let ${nameOf(node.slot, node.name)} = ${expression(node.init)};`); break;
        case 'Assign': lines.push(`${pad}${nameOf(node.slot, node.name)} = ${expression(node.value)};`); break;
        case 'Print': lines.push(`${pad}$print(${expression(node.value)});`); break;
        case 'ExprStmt': lines.push(`${pad}${expression(node.expr)};`); break;
        case 'Return': lines.push(`${pad}return ${expression(node.value)};`); break;
        case 'Block':
          lines.push(`${pad}{`);
          node.statements.forEach((child) => statement(child, indent + 1));
          lines.push(`${pad}}`);
          break;
        case 'If':
          lines.push(`${pad}if (${expression(node.cond)}) {`);
          node.then.statements.forEach((child) => statement(child, indent + 1));
          if (node.else) {
            lines.push(`${pad}} else {`);
            node.else.statements.forEach((child) => statement(child, indent + 1));
          }
          lines.push(`${pad}}`);
          break;
        case 'While':
          lines.push(`${pad}while (${expression(node.cond)}) {`);
          node.body.statements.forEach((child) => statement(child, indent + 1));
          lines.push(`${pad}}`);
          break;
        default: break;
      }
    };
    lines.push('', `${header}(${params.map((param, slot) => nameOf(slot, param)).join(', ')}) {`);
    statements.forEach((child) => statement(child, 1));
    lines.push('}');
  };
  program.functions.forEach((fn) => emitFunction(fn.params.map(({ name }) => name), fn.body.statements, `function ${functionName(fn.name)}`));
  emitFunction(program.inputs ?? [], program.body, 'function main');
  return lines.join('\n');
}

// ---- LLVM-style text ---------------------------------------------------------------------

const icmp = { '<': 'slt', '<=': 'sle', '>': 'sgt', '>=': 'sge', '==': 'eq', '!=': 'ne' };
const llvmType = (calxType) => calxType === 'bool' ? 'i1' : 'i32';
const localLabel = (name) => /^B\d+$/.test(name) ? `%v.${name}` : `%${name}`;
const globalLabel = (name) => `@calx.${name === '$main' ? 'main' : name}`;
const arithmetic = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'sdiv', '%': 'srem' };

// Print SSA IR in LLVM's textual syntax. LLVM has no copy instruction, so copies are resolved
// to their sources while printing. Booleans become i1 values.
export function toLlvm(module) {
  const lines = ['; Calx module in LLVM IR syntax', 'declare void @print_i32(i32)', 'declare void @print_i1(i1)'];
  for (const fn of module.functions) {
    const copies = new Map();
    for (const block of fn.blocks) for (const instr of block.instrs) if (instr.op === 'copy') copies.set(instr.dst, instr.src);
    const resolve = (operand) => {
      let current = operand;
      while (copies.has(current)) current = copies.get(current);
      return current;
    };
    const value = (operand, type) => {
      const resolved = resolve(operand);
      if (resolved === 'undef') return 'undef';
      if (typeof resolved === 'number') return type === 'i1' ? (resolved ? 'true' : 'false') : String(resolved);
      return localLabel(resolved);
    };
    const resultType = fn.isMain ? (fn.resultType === 'none' ? 'void' : fn.resultType === 'bool' ? 'i1' : 'i32') : (fn.resultType === 'bool' ? 'i1' : 'i32');
    const params = fn.params.map((param, index) => `${llvmType(fn.paramTypes[index])} ${localLabel(param)}`).join(', ');
    lines.push('', `define ${resultType} ${fn.isMain ? '@calx_main' : globalLabel(fn.name)}(${params}) {`);
    let traps = false;
    for (const block of fn.blocks) {
      lines.push(`${block.label}:`);
      for (const instr of block.instrs) {
        const type = llvmType(instr.type);
        switch (instr.op) {
          case 'copy': break;
          case 'phi':
            lines.push(`  ${localLabel(instr.dst)} = phi ${type} ${instr.args.map(({ from, value: incoming }) => `[ ${value(incoming, type)}, %${from} ]`).join(', ')}`);
            break;
          case 'bin': {
            if (icmp[instr.bop]) {
              const operandType = llvmType(instr.operandType);
              lines.push(`  ${localLabel(instr.dst)} = icmp ${icmp[instr.bop]} ${operandType} ${value(instr.a, operandType)}, ${value(instr.b, operandType)}`);
            } else {
              if (instr.bop === '/' || instr.bop === '%') traps = true;
              lines.push(`  ${localLabel(instr.dst)} = ${arithmetic[instr.bop]} i32 ${value(instr.a, 'i32')}, ${value(instr.b, 'i32')}`);
            }
            break;
          }
          case 'neg': lines.push(`  ${localLabel(instr.dst)} = sub i32 0, ${value(instr.a, 'i32')}`); break;
          case 'not': lines.push(`  ${localLabel(instr.dst)} = xor i1 ${value(instr.a, 'i1')}, true`); break;
          case 'call': {
            const callee = module.functions.find(({ name }) => name === instr.fn);
            const args = instr.args.map((arg, index) => {
              const argType = (callee.paramTypes ?? [])[index] === 'bool' ? 'i1' : 'i32';
              return `${argType} ${value(arg, argType)}`;
            });
            lines.push(`  ${localLabel(instr.dst)} = call ${type} ${globalLabel(instr.fn)}(${args.join(', ')})`);
            break;
          }
          case 'print':
            lines.push(instr.kind === 'bool' ? `  call void @print_i1(i1 ${value(instr.a, 'i1')})` : `  call void @print_i32(i32 ${value(instr.a, 'i32')})`);
            break;
          default: lines.push(`  ; ${formatInstruction(instr)}`);
        }
      }
      const { term } = block;
      if (term.op === 'jump') lines.push(`  br label %${term.target}`);
      if (term.op === 'branch') lines.push(`  br i1 ${value(term.cond, 'i1')}, label %${term.then}, label %${term.else}`);
      if (term.op === 'ret') {
        if (resultType === 'void') lines.push('  ret void');
        else if (term.a === null) lines.push(`  ret ${resultType} ${resultType === 'i1' ? 'false' : '0'}`);
        else lines.push(`  ret ${resultType} ${value(term.a, resultType)}`);
      }
    }
    lines.push('}');
    if (traps) lines.push(
      '; Calx traps on a zero divisor. LLVM gives sdiv and srem no meaning in that case.',
      '; LLVM also gives INT_MIN with divisor -1 no meaning in both operations.',
      '; For that pair Calx division must trap and Calx remainder must return zero.',
      '; Production lowering needs explicit branches before the raw LLVM operations.',
    );
  }
  return lines.join('\n');
}
