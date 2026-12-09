// Calx value semantics shared by every execution engine and by the optimiser.
// `int` is a 32-bit two's-complement integer. +, - and * wrap modulo 2^32, matching WebAssembly i32.
// Division and remainder truncate toward zero. A zero divisor traps, and so does INT_MIN / -1,
// because its quotient does not fit. `bool` values are true and false. Engines that store booleans
// as integers use 1 and 0.

export const INT_MIN = -2147483648;

export class CalxTrap extends Error {
  constructor(message) {
    super(message);
    this.name = 'CalxTrap';
  }
}

export function isBudgetStop(error) {
  return /^(Step|Call depth|Operand stack|Output) limit/.test(error ?? '');
}

// Returns a trap message when the operation would trap, or null when it is safe to evaluate.
export function trapReason(op, left, right) {
  if ((op === '/' || op === '%') && right === 0) return op === '/' ? 'Division by zero.' : 'Remainder by zero.';
  if (op === '/' && left === INT_MIN && right === -1) return 'Integer overflow: INT_MIN / -1 does not fit in 32 bits.';
  return null;
}

export function binary(op, left, right) {
  switch (op) {
    case '+': return (left + right) | 0;
    case '-': return (left - right) | 0;
    case '*': return Math.imul(left, right);
    case '/': {
      const reason = trapReason(op, left, right);
      if (reason) throw new CalxTrap(reason);
      return Math.trunc(left / right) | 0;
    }
    case '%': {
      const reason = trapReason(op, left, right);
      if (reason) throw new CalxTrap(reason);
      return (left % right) | 0;
    }
    case '<': return left < right;
    case '<=': return left <= right;
    case '>': return left > right;
    case '>=': return left >= right;
    case '==': return left === right;
    case '!=': return left !== right;
    default: throw new Error(`Unknown operator ${op}`);
  }
}

export function unary(op, value) {
  if (op === '-') return (-value) | 0;
  if (op === '!') return !value;
  throw new Error(`Unknown operator ${op}`);
}

export function show(value) {
  if (value === true || value === false) return String(value);
  if (value === undefined || value === null) return 'none';
  return String(value);
}
