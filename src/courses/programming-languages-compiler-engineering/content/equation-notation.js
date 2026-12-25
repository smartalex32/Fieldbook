const wrapping = {
  '2^{32}': 'Two to the power 32, the number of distinct 32-bit values.',
  '2^{31}': 'Two to the power 31. Calx int values run from −2^31 to 2^31 − 1.',
  '-2^{31}': 'The smallest Calx int, −2147483648, called INT_MIN.',
};

export default {
  'syntax-and-semantics': wrapping,
  'lexical-analysis': wrapping,
  'context-free-grammars': {
    n: 'Any number in the program.',
    a: 'The first number of the calculation.',
    b: 'The second number of the calculation.',
    c: 'The third number of the calculation.',
  },
  'compiler-pipeline': {
    m: 'Number of source languages and front ends.',
    n: 'Number of target formats and back ends.',
  },
  'register-allocation': {
    k: 'Number of allocatable registers.',
  },
  'webassembly-and-transpilers': wrapping,
  'type-checking': {
    '\\Gamma': 'Type environment, which gives the types of the names in scope.',
    '\\vdash': 'Turnstile, read “proves” or “gives”.',
    '\\tau': 'A type, such as int or bool.',
    e: 'An expression.',
    e_1: 'The left operand expression.',
    e_2: 'The right operand expression.',
    int: 'The Calx 32-bit integer type.',
    bool: 'The Calx boolean type.',
  },
  'dataflow-analysis': {
    '\\operatorname{in}': 'Variables live on entry to the block.',
    '\\operatorname{out}': 'Variables live on exit from the block.',
    '\\operatorname{use}': 'Variables the block reads before writing them.',
    '\\operatorname{def}': 'Variables the block writes.',
    b: 'A basic block.',
    s: 'A successor block of b.',
    '\\operatorname{succ}': 'The successor blocks of a block in the control-flow graph.',
  },
};
