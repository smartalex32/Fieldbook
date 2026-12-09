// Calx to WebAssembly. The checked syntax tree already has structured control flow, so it maps
// onto WebAssembly blocks, loops and ifs directly. `toWat` prints the text format and
// `encodeModule` produces the binary format. The labs only display the text; the Node tests
// instantiate the binary to confirm that it agrees with the reference interpreter.

const binaryOps = {
  '+': 'i32.add', '-': 'i32.sub', '*': 'i32.mul', '/': 'i32.div_s', '%': 'i32.rem_s',
  '<': 'i32.lt_s', '<=': 'i32.le_s', '>': 'i32.gt_s', '>=': 'i32.ge_s', '==': 'i32.eq', '!=': 'i32.ne',
};

export function compileWasm(program) {
  const imports = [
    { module: 'env', name: 'print_int', params: 1 },
    { module: 'env', name: 'print_bool', params: 1 },
  ];
  const defined = [
    ...program.functions.map((fn) => ({ name: fn.name, params: fn.params.map(({ name }) => name), slots: fn.slots, body: fn.body.statements, results: 1 })),
    { name: 'main', params: [...(program.inputs ?? [])], slots: program.slots, body: program.body, results: program.resultType === 'none' ? 0 : program.alwaysReturns ? 1 : 2, exportName: 'main', isMain: true },
  ];
  const index = new Map(defined.map(({ name, isMain }, position) => [isMain ? '$main' : name, imports.length + position]));
  const functions = defined.map((fn) => {
    const code = [];
    const emit = (op, fields = {}) => code.push({ op, ...fields });
    const expression = (node) => {
      switch (node.kind) {
        case 'Int': emit('i32.const', { value: node.value }); break;
        case 'Bool': emit('i32.const', { value: node.value ? 1 : 0 }); break;
        case 'Name': emit('local.get', { index: node.slot }); break;
        case 'Unary':
          if (node.op === '-') { emit('i32.const', { value: 0 }); expression(node.operand); emit('i32.sub'); }
          else { expression(node.operand); emit('i32.eqz'); }
          break;
        case 'Binary':
          if (node.op === '&&') {
            expression(node.left);
            emit('if', { result: true }); expression(node.right); emit('else'); emit('i32.const', { value: 0 }); emit('end');
          } else if (node.op === '||') {
            expression(node.left);
            emit('if', { result: true }); emit('i32.const', { value: 1 }); emit('else'); expression(node.right); emit('end');
          } else {
            expression(node.left); expression(node.right); emit(binaryOps[node.op]);
          }
          break;
        case 'Call':
          node.args.forEach(expression);
          emit('call', { index: index.get(node.callee), name: node.callee });
          break;
        default: throw new Error(`Cannot compile ${node.kind}`);
      }
    };
    const statement = (node) => {
      switch (node.kind) {
        case 'Let': case 'Assign': expression(node.kind === 'Let' ? node.init : node.value); emit('local.set', { index: node.slot }); break;
        case 'Print': expression(node.value); emit('call', { index: node.printType === 'bool' ? 1 : 0, name: node.printType === 'bool' ? 'print_bool' : 'print_int' }); break;
        case 'ExprStmt': expression(node.expr); emit('drop'); break;
        case 'Return':
          if (fn.results === 2) emit('i32.const', { value: 1 });
          expression(node.value);
          emit('return');
          break;
        case 'Block': node.statements.forEach(statement); break;
        case 'If':
          expression(node.cond);
          emit('if', { result: false });
          statement(node.then);
          if (node.else) { emit('else'); statement(node.else); }
          emit('end');
          break;
        case 'While':
          // block $exit (loop $top (br_if $exit (cond == 0)) body (br $top))
          emit('block'); emit('loop');
          expression(node.cond); emit('i32.eqz'); emit('br_if', { depth: 1 });
          statement(node.body);
          emit('br', { depth: 0 });
          emit('end'); emit('end');
          break;
        default: throw new Error(`Cannot compile ${node.kind}`);
      }
    };
    fn.body.forEach(statement);
    // A mixed top-level result carries a presence flag before the value. Functions that return
    // on all paths still need a valid suffix for the validator's structured type checks.
    if (fn.results === 2) {
      emit('i32.const', { value: 0 });
      emit('i32.const', { value: 0 });
    } else if (fn.results === 1) emit('unreachable');
    return { ...fn, code, locals: Math.max(0, fn.slots - fn.params.length) };
  });
  return { imports, functions };
}

export function toWat(module) {
  const lines = ['(module'];
  module.imports.forEach(({ module: from, name }) => lines.push(`  (import "${from}" "${name}" (func $${name} (param i32)))`));
  module.functions.forEach((fn) => {
    const label = fn.isMain ? '$main' : `$fn_${fn.name}`;
    const params = fn.params.map((param) => ` (param $${param} i32)`).join('');
    const exported = fn.exportName ? ` (export "${fn.exportName}")` : '';
    lines.push(`  (func ${label}${exported}${params}${fn.results ? ` (result${' i32'.repeat(fn.results)})` : ''}`);
    if (fn.locals) lines.push(`    (local${' i32'.repeat(fn.locals)})`);
    let depth = 2;
    for (const instruction of fn.code) {
      if (instruction.op === 'end' || instruction.op === 'else') depth -= 1;
      const pad = '  '.repeat(depth);
      switch (instruction.op) {
        case 'i32.const': lines.push(`${pad}i32.const ${instruction.value}`); break;
        case 'local.get': case 'local.set': lines.push(`${pad}${instruction.op} ${instruction.index}`); break;
        case 'call': lines.push(`${pad}call $${instruction.index < module.imports.length ? instruction.name : `fn_${instruction.name}`}`); break;
        case 'if': lines.push(`${pad}if${instruction.result ? ' (result i32)' : ''}`); break;
        case 'br': case 'br_if': lines.push(`${pad}${instruction.op} ${instruction.depth}`); break;
        default: lines.push(`${pad}${instruction.op}`);
      }
      if (['block', 'loop', 'if', 'else'].includes(instruction.op)) depth += 1;
    }
    lines.push('  )');
  });
  lines.push(')');
  return lines.join('\n');
}

// ---- Binary format ------------------------------------------------------------------------

const opcodes = {
  unreachable: 0x00, block: 0x02, loop: 0x03, if: 0x04, else: 0x05, end: 0x0b, br: 0x0c, br_if: 0x0d,
  return: 0x0f, call: 0x10, drop: 0x1a, 'local.get': 0x20, 'local.set': 0x21, 'i32.const': 0x41,
  'i32.eqz': 0x45, 'i32.eq': 0x46, 'i32.ne': 0x47, 'i32.lt_s': 0x48, 'i32.gt_s': 0x4a, 'i32.le_s': 0x4c,
  'i32.ge_s': 0x4e, 'i32.add': 0x6a, 'i32.sub': 0x6b, 'i32.mul': 0x6c, 'i32.div_s': 0x6d, 'i32.rem_s': 0x6f,
};

function unsigned(value) {
  const bytes = [];
  let remaining = value >>> 0;
  do {
    let byte = remaining & 0x7f;
    remaining >>>= 7;
    if (remaining) byte |= 0x80;
    bytes.push(byte);
  } while (remaining);
  return bytes;
}

function signed(value) {
  const bytes = [];
  let remaining = value | 0;
  for (;;) {
    const byte = remaining & 0x7f;
    remaining >>= 7;
    const done = (remaining === 0 && (byte & 0x40) === 0) || (remaining === -1 && (byte & 0x40) !== 0);
    bytes.push(done ? byte : byte | 0x80);
    if (done) return bytes;
  }
}

const utf8 = (text) => [...new TextEncoder().encode(text)];
const vector = (items) => [...unsigned(items.length), ...items.flat()];
const section = (id, content) => [id, ...unsigned(content.length), ...content];

export function encodeModule(module) {
  const signatures = [];
  const signatureIndex = (params, result) => {
    const key = `${params}:${result}`;
    let position = signatures.indexOf(key);
    if (position < 0) { signatures.push(key); position = signatures.length - 1; }
    return position;
  };
  const importTypes = module.imports.map(({ params }) => signatureIndex(params, 0));
  const functionTypes = module.functions.map(({ params, results }) => signatureIndex(params.length, results));
  const types = signatures.map((key) => {
    const [params, result] = key.split(':');
    return [0x60, ...vector(Array.from({ length: Number(params) }, () => [0x7f])), ...vector(Array.from({ length: Number(result) }, () => [0x7f]))];
  });
  const imports = module.imports.map(({ module: from, name }, position) => [
    ...vector(utf8(from).map((byte) => [byte])), ...vector(utf8(name).map((byte) => [byte])), 0x00, ...unsigned(importTypes[position]),
  ]);
  const exports = module.functions.flatMap(({ exportName }, position) => exportName ? [[
    ...vector(utf8(exportName).map((byte) => [byte])), 0x00, ...unsigned(module.imports.length + position),
  ]] : []);
  const bodies = module.functions.map((fn) => {
    const bytes = [...(fn.locals ? vector([[...unsigned(fn.locals), 0x7f]]) : [0x00])];
    for (const instruction of fn.code) {
      bytes.push(opcodes[instruction.op]);
      if (instruction.op === 'i32.const') bytes.push(...signed(instruction.value));
      if (instruction.op === 'local.get' || instruction.op === 'local.set' || instruction.op === 'call') bytes.push(...unsigned(instruction.index));
      if (instruction.op === 'br' || instruction.op === 'br_if') bytes.push(...unsigned(instruction.depth));
      if (instruction.op === 'block' || instruction.op === 'loop') bytes.push(0x40);
      if (instruction.op === 'if') bytes.push(instruction.result ? 0x7f : 0x40);
    }
    bytes.push(opcodes.end);
    return [...unsigned(bytes.length), ...bytes];
  });
  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    ...section(1, vector(types)),
    ...section(2, vector(imports)),
    ...section(3, vector(functionTypes.map((type) => unsigned(type)))),
    ...section(7, vector(exports)),
    ...section(10, vector(bodies)),
  ]);
}
