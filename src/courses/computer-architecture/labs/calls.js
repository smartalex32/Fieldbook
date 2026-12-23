import { assemble, createState, step } from './rv32.js';

export const stackTop = 1024;

// main sets a0 = 6 and calls quad, which calls double twice.
const listing = saves => [
  ['main', 'addi a0, x0, 6'], ['', 'jal ra, quad'], ['', 'addi s1, a0, 0'], ['', 'jal x0, end'],
  ['quad', 'addi sp, sp, -16'], ['', saves ? 'sw ra, 12(sp)' : 'addi x0, x0, 0'], ['', 'jal ra, double'], ['', 'jal ra, double'],
  ['', saves ? 'lw ra, 12(sp)' : 'addi x0, x0, 0'], ['', 'addi sp, sp, 16'], ['', 'jalr x0, 0(ra)'],
  ['double', 'add a0, a0, a0'], ['', 'jalr x0, 0(ra)'],
];

const shown = { 'jalr x0, 0(ra)': 'ret', 'addi x0, x0, 0': 'nop', 'jal x0, end': 'j end', 'addi a0, x0, 6': 'li a0, 6', 'addi s1, a0, 0': 'mv s1, a0' };

/**
 * Trace the nested call. Each state holds the PC of the next instruction and the registers and stack before it runs.
 * Without the saved return address, quad returns into itself for ever, so the trace stops at the first repeat.
 */
export function traceCalls(saves) {
  const limit = saves ? 20 : 14;
  const lines = listing(saves);
  const program = assemble([...lines.map(([label, text]) => (label ? label + ': ' : '') + text), 'end: addi x0, x0, 0']);
  const states = [];
  let state = createState({ registers: { 2: stackTop } });
  while (states.length < limit && state.pc < lines.length * 4) {
    states.push(state);
    state = step(program, state).state;
  }
  if (states.length < limit) states.push(state);
  return {
    lines: lines.map(([label, text], index) => ({ address: index * 4, label, text: shown[text] ?? text })),
    states: states.map(({ pc, registers, memory }) => ({ pc, ra: registers[1], sp: registers[2], a0: registers[10], saved: memory.get(stackTop - 4) ?? null })),
  };
}
