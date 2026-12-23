// Gate-level building blocks used by worked examples and tests: full adder, ripple-carry adder and a small ALU.
// Bits are arrays with index 0 as the least significant bit. Delays are in gate delays (one gate = 1 unit).

export const bitsOf = (value, width) => Array.from({ length: width }, (_, i) => (value >>> i) & 1);
export const valueOf = (bits) => bits.reduce((sum, bit, i) => sum + bit * 2 ** i, 0);
export const signedValueOf = (bits) => valueOf(bits) - (bits[bits.length - 1] ? 2 ** bits.length : 0);

export const nand = (a, b) => 1 - (a & b);
export const and = (a, b) => nand(nand(a, b), nand(a, b));
export const not = (a) => nand(a, a);
export const or = (a, b) => nand(not(a), not(b));
export const xor = (a, b) => and(or(a, b), nand(a, b));

export function fullAdder(a, b, carryIn) {
  const half = xor(a, b);
  return { sum: xor(half, carryIn), carryOut: or(and(a, b), and(half, carryIn)) };
}

export function rippleAdd(a, b, carryIn = 0) {
  const sum = [];
  const carries = [carryIn];
  let carry = carryIn;
  for (let i = 0; i < a.length; i++) {
    const result = fullAdder(a[i], b[i], carry);
    sum.push(result.sum);
    carry = result.carryOut;
    carries.push(carry);
  }
  return { sum, carryOut: carry, carries };
}

/** Delay of an n-bit ripple-carry adder: carry delay per bit times n, plus the final sum gate. */
export const rippleDelay = (width, carryDelay = 2, sumDelay = 1) => width * carryDelay + sumDelay;

/**
 * Small ALU: operations add, sub, and, or, xor and slt on equal-width two's complement operands.
 * Returns the result bits and the flags zero, negative, carry and overflow.
 */
export function alu(operation, a, b) {
  const width = a.length;
  const subtract = operation === 'sub' || operation === 'slt';
  const operand = subtract ? b.map(not) : b;
  const adder = rippleAdd(a, operand, subtract ? 1 : 0);
  const carryIntoTop = adder.carries[width - 1];
  const overflow = carryIntoTop !== adder.carryOut ? 1 : 0;
  let result;
  if (operation === 'and') result = a.map((bit, i) => and(bit, b[i]));
  else if (operation === 'or') result = a.map((bit, i) => or(bit, b[i]));
  else if (operation === 'xor') result = a.map((bit, i) => xor(bit, b[i]));
  else if (operation === 'slt') {
    const less = adder.sum[width - 1] !== overflow ? 1 : 0;
    result = [less, ...Array(width - 1).fill(0)];
  } else result = adder.sum;
  return {
    result,
    flags: {
      zero: result.every((bit) => bit === 0) ? 1 : 0,
      negative: result[width - 1],
      carry: operation === 'add' || subtract ? adder.carryOut : 0,
      overflow: operation === 'add' || subtract ? overflow : 0,
    },
  };
}

/** One stored addition read as unsigned or signed numbers. `exact` is the true sum before the width cuts it off. */
export function readAddition(a, b, signed, width = 8) {
  const { result, flags } = alu('add', bitsOf(a, width), bitsOf(b, width));
  const read = signed ? signedValueOf : valueOf;
  const left = read(bitsOf(a, width));
  const right = read(bitsOf(b, width));
  return {
    left, right, exact: left + right, stored: read(result), pattern: valueOf(result),
    carryOut: flags.carry, wraps: Boolean(signed ? flags.overflow : flags.carry),
  };
}
