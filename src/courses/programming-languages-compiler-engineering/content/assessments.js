function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

function check(id, title, questions) {
  return { id, title, questions };
}

function review(id, title, questions) {
  return { id, title, questions, description: 'Apply the unit’s rules to a short Calx example. Each explanation links to the lesson that teaches the skill.' };
}

export const checks = {
  semantics: check('calx-semantics-check', 'Check Calx’s edge cases', [
    question('remainder', 'syntax-and-semantics', 'What does `-9 % 4` evaluate to in Calx?', ['−1', '3', '1'], 0, 'Division truncates towards zero, so −9 / 4 is −2. The remainder satisfies −9 = (−2)(4) + r, so r = −1, with the sign of the dividend.'),
  ]),
  shiftReduce: check('shift-reduce-check', 'Check a shift-reduce decision', [
    question('follow', 'bottom-up-parsing', 'In state 9 of the lesson’s SLR expression grammar, the items are `E → E + T •` and `T → T • * F`. The next token is `)`. What does the parser do?', ['Shift `)`', 'Report a syntax error', 'Reduce by `E → E + T`'], 2, '`)` is in FOLLOW(E), and the only item that can move over `)` is absent, so the table reduces by E → E + T.'),
  ]),
  typeRule: check('type-rule-check', 'Check a typing rule', [
    question('compare', 'type-checking', 'In an environment where `n : int`, what type does `n < 10 && n != 3` have?', ['int', 'bool', 'A type error'], 1, 'Both comparisons take two int operands and give bool, and && takes two bool operands and gives bool.'),
  ]),
  phi: check('phi-check', 'Check phi placement', [
    question('frontier', 'static-single-assignment', 'A variable is assigned only in the entry block and is never reassigned. Where does SSA construction place phis for it?', ['At every join block', 'At every loop header', 'Nowhere'], 2, 'Phis go in the iterated dominance frontier of the definition sites. The entry block dominates every block, so its frontier is empty and one version reaches every use.'),
  ]),
  licm: check('licm-check', 'Check a loop-invariant move', [
    question('invariant', 'global-optimisations', 'Inside a loop, `t = mul a, b` where `a` is defined before the loop and `b` is a phi in the loop header. Can LICM hoist `t`?', ['The phi alone does not establish that `b` is invariant', 'Yes, because multiplication cannot trap', 'Only if the loop runs at least once'], 0, 'A header phi selects values on different incoming edges. It may be invariant, but LICM needs proof about those inputs before moving the multiplication.'),
  ]),
  spill: check('spill-check', 'Check a spill decision', [
    question('pressure', 'register-allocation', 'Six live values must each occupy a distinct location at one instruction. If 4 registers and stack slots are the available locations, what must the allocator do?', ['Reuse two registers for overlapping live values', 'Split the block immediately before the instruction', 'Keep at least two values in memory at that point'], 2, 'Each live value needs its own location at that point. With 4 registers, at least 2 must be spilled to stack slots.'),
  ]),
  tricolour: check('tricolour-check', 'Check the tricolour invariant', [
    question('done', 'tracing-collection', 'Marking has finished and the grey worklist is empty. What does a white object mean now?', ['It is unreachable and can be freed', 'It is reachable but has not been scanned', 'It is old and is skipped'], 0, 'Every object reachable from a root is shaded grey when found and black when scanned. With no grey objects left, white objects were never reached.'),
  ]),
  differential: check('differential-check', 'Check a differential test', [
    question('oracle', 'testing-compilers', 'The optimised build prints `5` and the reference interpreter prints `6` for the same Calx program and input. What can you conclude?', ['The mismatch proves the optimiser changed correct output', 'The input is outside the defined behaviour of Calx', 'At least one engine is wrong, so check both against the rules'], 2, 'For a well-typed program that ran within both engines’ limits, differing output signals a discrepancy. Compare both engines against the language’s semantics.'),
  ]),
};

export const reviews = {
  languages: review('languages-review', 'Review languages and implementations', [
    question('pure', 'paradigms', 'Which change makes `total(orders)` a pure function?', ['Memoise the total using the orders as the only cache key', 'Rewrite its loop as recursion while keeping its tax lookup', 'Pass the tax rate as an argument instead of reading a global'], 2, 'A pure function depends only on its arguments. Reading a mutable global makes its result depend on hidden state.'),
    question('static', 'syntax-and-semantics', 'Which Calx problem is reported without running the program?', ['Division by zero with an input of 0', 'Adding a bool to an int', 'A loop that never ends'], 1, 'Type rules are static semantics. Division by zero depends on run-time values, and non-termination cannot be detected in general.'),
    question('stage', 'compiler-pipeline', '`let x: int = 3 +;` fails to build. Which stage reports the error?', ['The parser', 'The lexer', 'The type checker'], 0, 'Every character forms a valid token. The token sequence does not match the grammar, which is the parser’s concern.'),
  ]),
  scanning: review('scanning-review', 'Review tokens and grammars', [
    question('longest', 'lexical-analysis', 'How many tokens does the Calx lexer produce for `x>=10`?', ['3', '4', '5'], 0, 'Longest match gives the three tokens `x`, `>=` and `10`.'),
    question('ambiguous', 'context-free-grammars', 'Why is `E → E - E | n` ambiguous?', ['It is left-recursive', '`n - n - n` has two parse trees', 'It has no start symbol'], 1, 'The string can group as (n − n) − n or n − (n − n), two different trees.'),
    question('ll', 'top-down-parsing', 'Why is `E → E + T | T` not LL(1)?', ['The two FIRST sets overlap, so one token cannot choose', 'The lookahead must come from FOLLOW(E) in this production', 'The parser cannot decide whether T consumes an empty input'], 0, 'Both alternatives begin with whatever T begins with, so both land in the same table cells.'),
  ]),
  trees: review('trees-review', 'Review parsers and syntax trees', [
    question('climb', 'recursive-descent', 'With Calx binding powers, how does `a || b && c` group?', ['(a || b) && c', 'a || (b && c)', 'It is a syntax error'], 1, '`&&` has power 2 and `||` has power 1, so `b && c` is absorbed into the right operand of `||`.'),
    question('ast', 'abstract-syntax-trees', 'How many AST nodes does `(2 + 3) * 4` produce?', ['5', '7', '9'], 0, 'A `*` node with children `+` and `4`, and the `+` node with children `2` and `3`. Parentheses produce no node.'),
    question('sync', 'syntax-errors', 'After a syntax error in panic mode, where does the Calx parser resume?', ['At the token immediately following the first invalid token', 'At the opening brace of the current enclosing block', 'After a `;`, or at `}` or a statement keyword'], 2, 'Those synchronising tokens mark statement boundaries, so parsing can resume in a known state.'),
  ]),
  names: review('names-review', 'Review names, scopes and types', [
    question('lookup', 'scopes-and-symbol-tables', 'A lookup searches a stack of scope maps. Which declaration does it find?', ['The outermost one', 'The most recently executed one', 'The innermost visible one'], 2, 'Static scoping finds the nearest enclosing declaration in the text, by searching from the top of the stack down.'),
    question('unify', 'type-inference', 'Unification meets the constraint `t4 = bool` after `t4` was already solved as `int`. What happens?', ['A type error is reported', 't4 becomes bool', 'Both types are kept'], 0, 'After substitution the constraint reads int = bool. Two different concrete types cannot be unified.'),
    question('flow', 'type-checking', 'A function takes `c: bool` and declares an `int` result. Which body passes Calx’s flow check?', ['`while (true) { return 1; }`', '`if (c) { return 1; } else { return 2; }`', '`if (c) { return 1; }`'], 1, 'Only the if-else returns on every path. A while loop is assumed possibly to run zero times.'),
  ]),
  execution: review('execution-review', 'Review interpreters and stack frames', [
    question('short', 'tree-walking-interpreters', 'With `n = 0`, how many divisions does `n != 0 && 10 / n > 2` evaluate?', ['0', '1', 'It traps'], 0, 'The left side is false, so && skips its right side entirely.'),
    question('frames', 'stack-frames', 'How many frames are on the Calx call stack at the deepest point of `fact(4)`, counting the top-level program?', ['4', '5', '8'], 1, 'One frame each for fact(4), fact(3), fact(2) and fact(1), plus the top-level program frame.'),
    question('reference', 'tree-walking-interpreters', 'Why is the tree-walking interpreter used as Calx’s reference implementation?', ['It runs the same low-level instruction sequence as the VM', 'It can execute partially typed programs for comparison', 'Its execution most directly follows the language rules'], 2, 'An oracle must be simple enough to check by reading. Speed does not matter for an oracle.'),
  ]),
  representations: review('representations-review', 'Review intermediate representations', [
    question('blocks', 'three-address-code', 'Which points start basic blocks when forming a control-flow graph?', ['Function entry and the start of every source statement', 'Function entry, jump targets and instructions after terminators', 'Function entry and every call that returns to the same block'], 1, 'Control enters a block at its first instruction and leaves at its terminator. A branch terminator may name more than one successor.'),
    question('dom', 'dominance', 'In an if-else diamond, which block immediately dominates the join block?', ['The then-block', 'The else-block', 'The block containing the branch'], 2, 'Paths reach the join through either branch, so neither branch dominates it. The branching block is the closest block on every path.'),
    question('poison', 'llvm-ir', 'Why does a Calx front end emit `add` without the `nsw` flag?', ['Use `nsw` for wider integers only, because i32 already wraps', 'Calx addition is unsigned, and `nsw` selects signed arithmetic', 'Calx defines wrapping, while `nsw` makes signed overflow poison'], 2, 'The flag would let LLVM assume overflow never happens, which contradicts Calx’s defined wrapping.'),
  ]),
  optimisation: review('optimisation-review', 'Review optimisation', [
    question('live', 'dataflow-analysis', 'Block b reads y, then writes x. out[b] = {x, z}. What is in[b]?', ['{y, z}', '{x, y, z}', '{y}'], 0, 'in[b] = use[b] ∪ (out[b] − def[b]) = {y} ∪ ({x, z} − {x}) = {y, z}.'),
    question('fold', 'local-optimisations', 'Which instruction may constant folding replace with a constant?', ['`t = div 7, 0`', '`t = mul 65536, 65536`', '`t = div x, 1` with x unknown'], 1, '65536 × 65536 = 2^32, which wraps to 0 in Calx. The division by zero must keep its trap, and `div x, 1` simplifies to a copy of x, not a constant.'),
    question('cse', 'global-optimisations', 'Value numbering uses a key for `add b, a`. Why sort the operands of commutative operators?', ['To find `add a, b` as the same value', 'To speed up the addition', 'Because SSA requires it'], 0, 'Sorting makes a + b and b + a produce the same key, so the second is recognised as a repeat.'),
  ]),
  backEnds: review('back-ends-review', 'Review virtual machines and code generation', [
    question('stack', 'bytecode-vm', 'What does `PUSH_CONST 9`, `PUSH_CONST 4`, `SUB` leave on top of the stack?', ['5', '−5', '13'], 0, 'SUB pops the right operand (4), then the left (9), and pushes 9 − 4.'),
    question('tier', 'jit-and-aot', 'A loop has run 10,000 iterations in the interpreter. Which mechanism lets it switch to compiled code without waiting for the function to be called again?', ['Deoptimisation', 'On-stack replacement', 'Inlining'], 1, 'On-stack replacement transfers a running frame into compiled code mid-loop.'),
    question('wasm', 'webassembly-and-transpilers', 'What does WebAssembly `i32.div_s` do with −2147483648 / −1?', ['Returns −2147483648', 'Traps', 'Returns 2147483648'], 1, 'The true quotient does not fit in 32 bits, so the operation has no result and traps, matching Calx.'),
  ]),
  runtime: review('runtime-review', 'Review runtime memory and garbage collection', [
    question('cycle', 'manual-and-counted-memory', 'Which policy cannot reclaim two unreachable objects that refer to each other?', ['Mark-sweep', 'Copying collection', 'Plain reference counting'], 2, 'Each object keeps the other’s count at one, so neither count reaches zero.'),
    question('copy', 'tracing-collection', 'In the simple copying model, what determines the amount of work after identifying roots?', ['The total size of the allocated heap', 'The amount of reachable data and references scanned', 'The total amount of unreachable data'], 1, 'The collector copies reachable objects and scans their references. It does not traverse unreachable objects in the old space.'),
    question('barrier', 'generational-collection', 'What does a generational write barrier record?', ['Every allocation', 'Old objects that receive pointers to young objects', 'Objects freed in the last collection'], 1, 'Those old objects join the remembered set and act as extra roots for minor collections.'),
  ]),
  engineering: review('engineering-review', 'Review language engineering', [
    question('dsl', 'domain-specific-languages', 'What is the main safety advantage of an external DSL over evaluating user text as host code?', ['It can delegate expression evaluation to the host parser', 'Its static grammar makes runtime permissions unnecessary', 'Its interpreter can limit execution to explicitly supported operations'], 2, 'A DSL interpreter controls both syntax and the operations it exposes. This avoids evaluating the text as arbitrary host code.'),
    question('lsp', 'compiler-infrastructure', 'What does the Language Server Protocol standardise?', ['Messages between editors and live-debugging adapters', 'Messages between compilers and executable linkers', 'Messages between editors and language analysis servers'], 2, 'One language server can then serve every LSP-capable editor.'),
    question('csmith', 'testing-compilers', 'Why must a random C program generator avoid undefined behaviour?', ['A compiler must reject any source containing undefined behaviour', 'The language permits different results, so a mismatch proves little', 'The two compilers would recognise different lexical tokens'], 1, 'With undefined behaviour any output is permitted, so a difference does not indicate a compiler bug.'),
  ]),
};

export const capstone = {
  id: 'calx-compiler-capstone',
  title: 'Capstone: extend Calx and prove it still agrees',
  description: 'Add one feature to Calx through every stage, and give reproducible evidence that every engine agrees with the reference interpreter.',
  task: [
    'Choose **one** feature and add it to a copy of the Calx toolchain from this course, or to a small language of your own with the same stages. Follow the [local capstone setup](#course/programming-languages-compiler-engineering/sources) to get the source and run the control case.',
    '',
    '1. A `for (let i: int = a; i < b; i = i + 1) { … }` loop, desugared in the parser into a block containing a `while` loop.',
    '2. A ternary expression `c ? x : y`, lowered with control flow like `&&`, so only the chosen side is evaluated.',
    '3. A unary bitwise-not `~` on `int`, with folding and a WebAssembly lowering (`i32.xor` with −1).',
    '',
    'Deliver a short report that covers these points.',
    '',
    '- The grammar change and its precedence.',
    '- The AST node or desugaring.',
    '- The type rule written as a judgement.',
    '- The IR lowering.',
    '- Any optimiser rule you added and why it preserves traps.',
    '- The bytecode, register-machine and WebAssembly output for one example.',
    '',
    'Use the existing sum-loop as a control case before adding your feature. With input 5 it prints nothing and returns 15. The unoptimised VM executes 75 instructions. Record the preset or full source text, inputs, configuration, printed lines, return value and any trap so someone else can reproduce each row.',
    '',
    'Then build a differential test. For at least five programs and three inputs each, include a trap and use your feature inside a loop. Compare the interpreter, lowered IR, SSA before and after optimisation, out-of-SSA IR, bytecode before and after optimisation, and the simulated register machine. Record exact output, results and traps. Mark a budget stop as incomplete and follow it with a shorter case that completes. Attach the WebAssembly listing as a target example.',
  ].join('\n'),
  criteria: [
    'The grammar change is unambiguous and its precedence and associativity are stated.',
    'The type rule names its premises and conclusion, and the checker reports violations at the right position.',
    'Lowering evaluates exactly the operands the language promises, in the stated order.',
    'Every new optimisation preserves printed output, results and traps, and the report says why.',
    'The differential test covers a trap, a loop, edge values such as 0, −1 and 2147483647, and each of the eight teaching execution paths.',
    'Execute the comparison paths with a step budget. Record native target listings separately from bounded execution results.',
  ],
  questions: [
    question('desugar', 'abstract-syntax-trees', 'You add `for` as a reserved keyword and desugar the new loop into `while` while parsing. Which stages of Calx need changes?', ['The lexer and parser, plus tests', 'The parser and type checker, but no lexer change', 'The parser and every back end, plus tests'], 0, 'The lexer must recognise the new keyword. The parser constructs existing node kinds, so the later stages already handle the result.'),
    question('ternary', 'three-address-code', 'How should `c ? f() : g()` be lowered to keep Calx’s evaluation rules?', ['Evaluate both calls, then select', 'Branch on `c` and call only the chosen function', 'Call `g` first, then `f`'], 1, 'Like `&&`, the ternary promises to evaluate only one side, so it needs control flow.'),
    question('fold', 'local-optimisations', 'Which folding rule for the ternary is safe?', ['`true ? x : y → x`', '`c ? x / 0 : y → y`', '`c ? x : x → x` when `x` contains a call'], 0, 'A constant condition selects one side. The second can drop a trap. The third drops evaluation of c, which may print, trap or fail to terminate.'),
    question('oracle', 'testing-compilers', 'Your WebAssembly output disagrees with the interpreter on one input. What should you do first?', ['Update the interpreter to match the deployed WebAssembly result', 'Disable the last optimisation and mark the remaining stages verified', 'Minimise the reproducer and compare both outputs to the language rules'], 2, 'A minimal failing case makes the root cause visible, and the language rules decide which engine is wrong.'),
  ],
};
