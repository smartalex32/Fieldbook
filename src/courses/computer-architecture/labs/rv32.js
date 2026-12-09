// A bounded RV32I teaching subset: assemble, encode, decode and execute one instruction at a time.
// Units: addresses in bytes, values in 32-bit two's complement words, delays in picoseconds.
// Assumptions: word-aligned loads and stores, no exceptions, no CSRs, program counter starts at 0.

const OPCODE = {
  op: 0b0110011, opImm: 0b0010011, load: 0b0000011, store: 0b0100011,
  branch: 0b1100011, jal: 0b1101111, jalr: 0b1100111, lui: 0b0110111,
};

// [format, opcode, funct3, funct7]
const table = {
  add: ['R', OPCODE.op, 0, 0], sub: ['R', OPCODE.op, 0, 0x20], and: ['R', OPCODE.op, 7, 0],
  or: ['R', OPCODE.op, 6, 0], xor: ['R', OPCODE.op, 4, 0], slt: ['R', OPCODE.op, 2, 0],
  addi: ['I', OPCODE.opImm, 0], andi: ['I', OPCODE.opImm, 7], ori: ['I', OPCODE.opImm, 6],
  xori: ['I', OPCODE.opImm, 4], slti: ['I', OPCODE.opImm, 2], slli: ['I', OPCODE.opImm, 1, 0],
  lw: ['I', OPCODE.load, 2], jalr: ['I', OPCODE.jalr, 0],
  sw: ['S', OPCODE.store, 2],
  beq: ['B', OPCODE.branch, 0], bne: ['B', OPCODE.branch, 1], blt: ['B', OPCODE.branch, 4],
  lui: ['U', OPCODE.lui], jal: ['J', OPCODE.jal],
};

export const mnemonics = Object.keys(table);

export const abiNames = [
  'zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7',
  's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6',
];

const toInt32 = (value) => value | 0;
const toUint32 = (value) => value >>> 0;

export function parseRegister(token) {
  const text = String(token).trim();
  const numeric = /^x(\d{1,2})$/.exec(text);
  if (numeric && Number(numeric[1]) < 32) return Number(numeric[1]);
  const named = abiNames.indexOf(text);
  if (named >= 0) return named;
  if (text === 'fp') return 8;
  throw new RangeError('Unknown register ' + text);
}

function fits(value, bits) {
  return Number.isInteger(value) && value >= -(2 ** (bits - 1)) && value < 2 ** (bits - 1);
}

/** Encode a structured instruction into its 32-bit word, as an unsigned number. */
export function encode({ op, rd = 0, rs1 = 0, rs2 = 0, imm = 0 }) {
  const entry = table[op];
  if (!entry) throw new RangeError('Unsupported instruction ' + op);
  const [format, opcode, funct3 = 0, funct7 = 0] = entry;
  let word;
  if (format === 'R') {
    word = (funct7 << 25) | (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | (rd << 7) | opcode;
  } else if (format === 'I') {
    const shift = op === 'slli';
    if (shift ? !Number.isInteger(imm) || imm < 0 || imm > 31 : !fits(imm, 12)) throw new RangeError('Immediate out of range for ' + op);
    word = ((imm & 0xfff) << 20) | (rs1 << 15) | (funct3 << 12) | (rd << 7) | opcode;
  } else if (format === 'S') {
    if (!fits(imm, 12)) throw new RangeError('Immediate out of range for ' + op);
    word = (((imm >> 5) & 0x7f) << 25) | (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | ((imm & 0x1f) << 7) | opcode;
  } else if (format === 'B') {
    if (!fits(imm, 13) || imm % 2 !== 0) throw new RangeError('Branch offset must be even and within 13 bits');
    word = (((imm >> 12) & 1) << 31) | (((imm >> 5) & 0x3f) << 25) | (rs2 << 20) | (rs1 << 15)
      | (funct3 << 12) | (((imm >> 1) & 0xf) << 8) | (((imm >> 11) & 1) << 7) | opcode;
  } else if (format === 'U') {
    if (!Number.isInteger(imm) || imm < 0 || imm > 0xfffff) throw new RangeError('Upper immediate must be 20 bits');
    word = (imm << 12) | (rd << 7) | opcode;
  } else {
    if (!fits(imm, 21) || imm % 2 !== 0) throw new RangeError('Jump offset must be even and within 21 bits');
    word = (((imm >> 20) & 1) << 31) | (((imm >> 1) & 0x3ff) << 21) | (((imm >> 11) & 1) << 20)
      | (((imm >> 12) & 0xff) << 12) | (rd << 7) | opcode;
  }
  return toUint32(word);
}

/** Decode a 32-bit word into fields. Throws for opcodes outside the teaching subset. */
export function decode(raw) {
  const word = toUint32(raw);
  const opcode = word & 0x7f;
  const rd = (word >>> 7) & 0x1f;
  const funct3 = (word >>> 12) & 0x7;
  const rs1 = (word >>> 15) & 0x1f;
  const rs2 = (word >>> 20) & 0x1f;
  const funct7 = word >>> 25;
  const iImm = toInt32(word) >> 20;
  const sImm = (toInt32(word) >> 25 << 5) | ((word >>> 7) & 0x1f);
  const bImm = (toInt32(word) >> 31 << 12) | (((word >>> 7) & 1) << 11) | (((word >>> 25) & 0x3f) << 5) | (((word >>> 8) & 0xf) << 1);
  const uImm = word >>> 12;
  const jImm = (toInt32(word) >> 31 << 20) | (((word >>> 12) & 0xff) << 12) | (((word >>> 20) & 1) << 11) | (((word >>> 21) & 0x3ff) << 1);
  const match = (format) => Object.keys(table).find((name) => {
    const [f, code, f3 = 0, f7 = 0] = table[name];
    if (f !== format || code !== opcode) return false;
    if (format === 'U' || format === 'J') return true;
    if (f3 !== funct3) return false;
    if (format === 'R') return f7 === funct7;
    if (name === 'slli') return funct7 === 0;
    return true;
  });
  let format;
  if (opcode === OPCODE.op) format = 'R';
  else if ([OPCODE.opImm, OPCODE.load, OPCODE.jalr].includes(opcode)) format = 'I';
  else if (opcode === OPCODE.store) format = 'S';
  else if (opcode === OPCODE.branch) format = 'B';
  else if (opcode === OPCODE.lui) format = 'U';
  else if (opcode === OPCODE.jal) format = 'J';
  else throw new RangeError('Opcode 0x' + opcode.toString(16) + ' is outside the teaching subset');
  const op = match(format);
  if (!op) throw new RangeError('Unsupported funct fields for opcode 0x' + opcode.toString(16));
  const imm = { R: 0, I: iImm, S: sImm, B: bImm, U: uImm, J: jImm }[format];
  return { op, format, opcode, rd, rs1, rs2, funct3, funct7, imm, word };
}

const hex = (word) => '0x' + toUint32(word).toString(16).toUpperCase().padStart(8, '0');
export { hex };

/** Disassemble a decoded instruction using x-register names. */
export function format({ op, format: kind, rd, rs1, rs2, imm }) {
  if (kind === 'R') return `${op} x${rd}, x${rs1}, x${rs2}`;
  if (op === 'lw') return `lw x${rd}, ${imm}(x${rs1})`;
  if (op === 'jalr') return `jalr x${rd}, ${imm}(x${rs1})`;
  if (kind === 'I') return `${op} x${rd}, x${rs1}, ${imm}`;
  if (kind === 'S') return `sw x${rs2}, ${imm}(x${rs1})`;
  if (kind === 'B') return `${op} x${rs1}, x${rs2}, ${imm}`;
  if (kind === 'U') return `lui x${rd}, ${imm}`;
  return `jal x${rd}, ${imm}`;
}

/** Assemble source lines with optional `label:` prefixes. Returns decoded-ready structured instructions. */
export function assemble(lines) {
  const labels = new Map();
  const cleaned = [];
  for (const raw of lines) {
    let text = raw.replace(/#.*/, '').trim();
    const label = /^([A-Za-z_]\w*):\s*(.*)$/.exec(text);
    if (label) { labels.set(label[1], cleaned.length * 4); text = label[2]; }
    if (text) cleaned.push(text);
  }
  return cleaned.map((text, index) => {
    const match = /^(\w+)\s*(.*)$/.exec(text);
    const op = match[1];
    if (!table[op]) throw new RangeError('Unsupported instruction ' + op);
    const args = match[2] ? match[2].split(',').map((part) => part.trim()) : [];
    const target = (token) => (labels.has(token) ? labels.get(token) - index * 4 : Number(token));
    const memory = (token) => {
      const parts = /^(-?\d+)\((\w+)\)$/.exec(token);
      if (!parts) throw new RangeError('Expected offset(register) in ' + text);
      return { imm: Number(parts[1]), base: parseRegister(parts[2]) };
    };
    const kind = table[op][0];
    let fields;
    if (kind === 'R') fields = { rd: parseRegister(args[0]), rs1: parseRegister(args[1]), rs2: parseRegister(args[2]) };
    else if (op === 'lw') { const m = memory(args[1]); fields = { rd: parseRegister(args[0]), rs1: m.base, imm: m.imm }; }
    else if (op === 'jalr') { const m = memory(args[1]); fields = { rd: parseRegister(args[0]), rs1: m.base, imm: m.imm }; }
    else if (kind === 'I') fields = { rd: parseRegister(args[0]), rs1: parseRegister(args[1]), imm: Number(args[2]) };
    else if (kind === 'S') { const m = memory(args[1]); fields = { rs2: parseRegister(args[0]), rs1: m.base, imm: m.imm }; }
    else if (kind === 'B') fields = { rs1: parseRegister(args[0]), rs2: parseRegister(args[1]), imm: target(args[2]) };
    else if (kind === 'U') fields = { rd: parseRegister(args[0]), imm: Number(args[1]) };
    else fields = { rd: parseRegister(args[0]), imm: target(args[1]) };
    return { op, ...fields, source: text };
  });
}

/** Control signals the single-cycle datapath needs for each instruction class. */
export function controlSignals({ op, format: kind }) {
  const jump = op === 'jal' || op === 'jalr';
  return {
    regWrite: !['S', 'B'].includes(kind),
    aluSrc: ['I', 'S', 'U'].includes(kind) ? 'immediate' : 'register',
    memRead: op === 'lw',
    memWrite: op === 'sw',
    writeBackSource: ['S', 'B'].includes(kind) ? null : jump ? 'link' : op === 'lw' ? 'memory' : 'alu',
    branch: kind === 'B',
    jump,
    aluOp: kind === 'R' || (kind === 'I' && op !== 'lw' && op !== 'jalr') ? op.replace(/i$/, '') : kind === 'B' ? 'compare' : op === 'lui' ? 'pass' : 'add',
  };
}

/** Illustrative component delays in picoseconds. */
export const delays = { instructionMemory: 200, registerRead: 100, alu: 200, dataMemory: 200, registerWrite: 100 };

/** Critical-path delay of one instruction class on the single-cycle datapath. */
export function pathDelay(op) {
  const { instructionMemory, registerRead, alu, dataMemory, registerWrite } = delays;
  const kind = table[op][0];
  if (op === 'lw') return instructionMemory + registerRead + alu + dataMemory + registerWrite;
  if (op === 'sw') return instructionMemory + registerRead + alu + dataMemory;
  if (kind === 'B') return instructionMemory + registerRead + alu;
  if (op === 'jal' || op === 'lui') return instructionMemory + registerWrite;
  return instructionMemory + registerRead + alu + registerWrite;
}

export function singleCycleClock(ops) {
  return Math.max(0, ...ops.map(pathDelay));
}

export function averageInstructionDelay(mix) {
  return Object.entries(mix).reduce((sum, [op, share]) => sum + share * pathDelay(op), 0);
}

function aluResult(op, left, right) {
  switch (op) {
    case 'add': case 'addi': case 'lw': case 'sw': case 'jalr': return toInt32(left + right);
    case 'sub': return toInt32(left - right);
    case 'and': case 'andi': return left & right;
    case 'or': case 'ori': return left | right;
    case 'xor': case 'xori': return left ^ right;
    case 'slt': case 'slti': return left < right ? 1 : 0;
    case 'slli': return toInt32(left << (right & 31));
    default: return 0;
  }
}

/** Create machine state. Registers hold signed 32-bit numbers. Memory maps byte address to word value. */
export function createState(initial = {}) {
  const registers = new Array(32).fill(0);
  for (const [index, value] of Object.entries(initial.registers ?? {})) if (Number(index) !== 0) registers[Number(index)] = toInt32(value);
  return { pc: 0, registers, memory: new Map(Object.entries(initial.memory ?? {}).map(([k, v]) => [toUint32(Number(k)), toInt32(v)])) };
}

/** Execute one instruction from `program` and return a trace record plus the next state. */
export function step(program, state) {
  const index = state.pc / 4;
  const instruction = program[index];
  if (!instruction) return null;
  const word = encode(instruction);
  const decoded = decode(word);
  const signals = controlSignals(decoded);
  const left = state.registers[decoded.rs1];
  const right = state.registers[decoded.rs2];
  const operandB = signals.aluSrc === 'immediate' ? decoded.imm : right;
  const result = decoded.op === 'jal' ? null : decoded.op === 'lui' ? toInt32(decoded.imm << 12)
    : signals.branch ? left - right : aluResult(decoded.op, left, operandB);
  const registers = state.registers.slice();
  const memory = new Map(state.memory);
  const sequentialPc = toUint32(state.pc + 4);
  const targetPc = decoded.op === 'jalr' ? toUint32(result & ~1)
    : signals.branch || signals.jump ? toUint32(state.pc + decoded.imm) : null;
  const branchTaken = signals.branch && (
    decoded.op === 'beq' ? left === right : decoded.op === 'bne' ? left !== right : left < right
  );
  const nextPcSource = signals.jump || branchTaken ? 'target' : 'sequential';
  const nextPc = nextPcSource === 'target' ? targetPc : sequentialPc;
  const address = signals.memRead || signals.memWrite ? toUint32(result) : null;
  let memoryValue = null;
  let written = null;
  if (address !== null && address % 4 !== 0) throw new RangeError('Misaligned word access at ' + address);
  if (signals.memRead) memoryValue = memory.get(address) ?? 0;
  if (signals.memWrite) memory.set(address, right);
  const writeBackValue = { link: sequentialPc, memory: memoryValue, alu: result }[signals.writeBackSource] ?? null;
  if (signals.regWrite && decoded.rd !== 0) {
    written = { register: decoded.rd, value: writeBackValue };
    registers[decoded.rd] = toInt32(written.value);
  }
  return {
    trace: {
      pc: state.pc, word, decoded, text: format(decoded), signals, rs1Value: left, rs2Value: right,
      aluResult: address ?? result, address, memoryValue, branchTaken, sequentialPc, targetPc, nextPcSource, nextPc, writeBackValue, written,
      stored: signals.memWrite ? { address, value: right } : null,
      delay: pathDelay(decoded.op),
    },
    state: { pc: nextPc, registers, memory },
  };
}

/** Run until the program counter leaves the program or `limit` steps pass. */
export function run(program, initial, limit = 64) {
  let state = createState(initial);
  const trace = [];
  while (trace.length < limit) {
    const next = step(program, state);
    if (!next) break;
    trace.push(next.trace);
    state = next.state;
  }
  return { trace, state, finished: !program[state.pc / 4] };
}

export const programs = {
  arithmetic: {
    title: 'Add and subtract',
    lines: ['addi x1, x0, 5', 'addi x2, x0, 7', 'add x3, x1, x2', 'sub x4, x3, x1'],
  },
  memory: {
    title: 'Store then load',
    lines: ['addi x1, x0, 100', 'addi x2, x0, 42', 'sw x2, 0(x1)', 'lw x3, 0(x1)', 'add x4, x3, x2'],
  },
  loop: {
    title: 'Sum 3 + 2 + 1',
    lines: ['addi x1, x0, 3', 'addi x2, x0, 0', 'loop: add x2, x2, x1', 'addi x1, x1, -1', 'bne x1, x0, loop'],
  },
  call: {
    title: 'Call and return',
    lines: ['addi x10, x0, 6', 'jal x1, double', 'addi x11, x10, 1', 'jal x0, done', 'double: add x10, x10, x10', 'jalr x0, 0(x1)', 'done: addi x0, x0, 0'],
  },
};

export function programFor(id) {
  return assemble(programs[id].lines);
}
