import { encode } from './rv32.js';

const range = (from, to) => Array.from({ length: from - to + 1 }, (_, i) => from - i);
const field = (name, high, low, kind, immediate) => ({ name, high, low, kind, immediate });
const fixed = [field('rs1', 19, 15, 'source'), field('funct3', 14, 12, 'operation')];
const opcode = field('opcode', 6, 0, 'operation');
const rd = field('rd', 11, 7, 'destination');
const rs2 = field('rs2', 24, 20, 'source');

/** Fields from bit 31 down. `immediate` lists the immediate bit stored in each position. */
export const formats = {
  add: { format: 'R', uses: ['rd', 'rs1', 'rs2'], fields: [field('funct7', 31, 25, 'operation'), rs2, ...fixed, rd, opcode] },
  addi: { format: 'I', uses: ['rd', 'rs1', 'imm'], fields: [field('imm[11:0]', 31, 20, 'immediate', range(11, 0)), ...fixed, rd, opcode] },
  sw: { format: 'S', uses: ['rs2', 'rs1', 'imm'], fields: [field('imm[11:5]', 31, 25, 'immediate', range(11, 5)), rs2, ...fixed, field('imm[4:0]', 11, 7, 'immediate', range(4, 0)), opcode] },
  beq: { format: 'B', uses: ['rs1', 'rs2', 'imm'], fields: [field('imm[12|10:5]', 31, 25, 'immediate', [12, ...range(10, 5)]), rs2, ...fixed, field('imm[4:1|11]', 11, 7, 'immediate', [...range(4, 1), 11]), opcode] },
};

/** The word for one instruction, with each field's own bits as a string. */
export function encodeFields(instruction) {
  const word = encode(instruction);
  const bits = word.toString(2).padStart(32, '0');
  return { word, fields: formats[instruction.op].fields.map(item => ({ ...item, bits: bits.slice(31 - item.high, 32 - item.low) })) };
}
