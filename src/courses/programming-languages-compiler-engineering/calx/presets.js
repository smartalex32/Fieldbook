// Shared Calx programs. The first five follow the Batch 11 visual design presets so a learner can
// follow one program from tokens to bytecode. `inputs` names integer parameters of the top level.

export const presets = {
  'const-fold': {
    title: 'Constant folding (const-fold)',
    inputs: [],
    source: 'let a: int = 2 + 3 * 4;\nlet dead: int = a + 1;\nreturn a * 2;\n',
  },
  'abs-branch': {
    title: 'Absolute value branch (abs-branch)',
    inputs: ['x'],
    source: 'let r: int = 0;\nif (x < 0) {\n  r = 0 - x;\n} else {\n  r = x;\n}\nreturn r;\n',
  },
  'sum-loop': {
    title: 'Sum loop (sum-loop)',
    inputs: ['n'],
    source: 'let s: int = 0;\nlet i: int = 1;\nwhile (i <= n) {\n  s = s + i;\n  i = i + 1;\n}\nreturn s;\n',
  },
  'licm-loop': {
    title: 'Loop-invariant multiply (licm-loop)',
    inputs: ['n'],
    source: 'let a: int = n + 1;\nlet s: int = 0;\nlet i: int = 0;\nwhile (i < n) {\n  let k: int = a * 4;\n  s = s + k + i;\n  i = i + 1;\n}\nreturn s;\n',
  },
  'type-err': {
    title: 'Type error (type-err)',
    inputs: [],
    source: 'let ok: bool = true;\nreturn ok + 1;\n',
  },
  precedence: {
    title: 'Precedence (2 + 3 * 4)',
    inputs: [],
    source: 'return 2 + 3 * 4;\n',
  },
  parenthesised: {
    title: 'Parenthesised ((2 + 3) * 4)',
    inputs: [],
    source: 'return (2 + 3) * 4;\n',
  },
  factorial: {
    title: 'Recursive factorial',
    inputs: ['n'],
    source: 'fn fact(k: int): int {\n  if (k <= 1) {\n    return 1;\n  }\n  return k * fact(k - 1);\n}\nreturn fact(n);\n',
  },
  gcd: {
    title: 'Greatest common divisor',
    inputs: [],
    source: 'fn gcd(a: int, b: int): int {\n  while (b != 0) {\n    let t: int = b;\n    b = a % b;\n    a = t;\n  }\n  return a;\n}\nprint gcd(84, 36);\nreturn gcd(17, 5);\n',
  },
  inferred: {
    title: 'Inferred function types',
    inputs: [],
    source: '// No annotations: the checker infers every type.\nfn twice(v) {\n  return v + v;\n}\nfn positive(v) {\n  return v > 0;\n}\nlet y = twice(21);\nprint positive(y);\nreturn y;\n',
  },
  shadowing: {
    title: 'Nested block shadowing',
    inputs: [],
    source: 'let x: int = 1;\n{\n  let x: bool = true;\n  print x;\n}\nprint x;\nreturn x;\n',
  },
  unbound: {
    title: 'Unbound identifier',
    inputs: [],
    source: 'let total: int = 4;\nreturn totl + 1;\n',
  },
  'missing-return': {
    title: 'Missing return branch',
    inputs: [],
    source: 'fn sign(v: int): int {\n  if (v < 0) {\n    return 0 - 1;\n  } else {\n    if (v > 0) {\n      return 1;\n    }\n  }\n}\nreturn sign(5);\n',
  },
  'syntax-errors': {
    title: 'Two syntax errors',
    inputs: [],
    source: 'let a: int = 3 +;\nlet b: int = (a * 2;\nprint a;\nreturn b;\n',
  },
  'trap-divide': {
    title: 'Division by zero trap',
    inputs: ['n'],
    source: 'let q: int = 10 / n;\nreturn n;\n',
  },
  'short-circuit': {
    title: 'Short-circuit guard',
    inputs: ['n'],
    source: 'if (n != 0 && 10 / n > 2) {\n  print 1;\n} else {\n  print 0;\n}\nreturn n;\n',
  },
  'common-subexpression': {
    title: 'Repeated subexpression',
    inputs: ['x'],
    source: 'let a: int = x * x + 1;\nlet b: int = x * x + 2;\nreturn a + b;\n',
  },
};

export const presetChoices = (ids) => ids.map((id) => [id, presets[id].title]);
