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
    question('remainder', 'syntax-and-semantics', 'What does `-9 % 4` evaluate to in Calx?', ['−1', '3', '1'], 0, 'Division truncates toward zero, so −9 / 4 is −2. The remainder satisfies −9 = (−2)(4) + r, so r = −1, with the sign of the dividend.'),
  ]),
  shiftReduce: check('shift-reduce-check', 'Check a shift-reduce decision', [
    question('follow', 'bottom-up-parsing', 'An SLR(1) state contains `E → E + T •` and `T → T • * F`. The next token is `)`. What does the parser do?', ['Shift `)`', 'Reduce by `E → E + T`', 'Report a syntax error'], 1, '`)` is in FOLLOW(E), and the only item that can move over `)` is absent, so the table reduces by E → E + T.'),
  ]),
  typeRule: check('type-rule-check', 'Check a typing rule', [
    question('compare', 'type-checking', 'In an environment where `n : int`, what type does `n < 10 && n != 3` have?', ['int', 'bool', 'A type error'], 1, 'Both comparisons take two int operands and give bool, and && takes two bool operands and gives bool.'),
  ]),
  phi: check('phi-check', 'Check phi placement', [
    question('frontier', 'static-single-assignment', 'A variable is assigned only in the entry block and is never reassigned. Where does SSA construction place phis for it?', ['At every join block', 'Nowhere', 'At every loop header'], 1, 'Phis go in the iterated dominance frontier of the definition sites. The entry block dominates every block, so its frontier is empty and one version reaches every use.'),
  ]),
  licm: check('licm-check', 'Check a loop-invariant move', [
    question('invariant', 'global-optimisations', 'Inside a loop, `t = mul a, b` where `a` is defined before the loop and `b` is a phi in the loop header. Can LICM hoist `t`?', ['Yes, because multiplication cannot trap', 'The phi alone does not establish that `b` is invariant', 'Only if the loop runs at least once'], 1, 'A header phi selects values on different incoming edges. It may be invariant, but LICM needs proof about those inputs before moving the multiplication.'),
  ]),
  spill: check('spill-check', 'Check a spill decision', [
    question('pressure', 'register-allocation', 'Six live values must each occupy a distinct location at one instruction. If 4 registers and stack slots are the available locations, what must the allocator do?', ['Nothing, because registers are reused across instructions', 'Keep at least 2 of those values in memory at that point', 'Insert a phi'], 1, 'Each live value needs its own location at that point. With 4 registers, at least 2 must be spilled to stack slots.'),
  ]),
  tricolour: check('tricolour-check', 'Check the tricolour invariant', [
    question('done', 'tracing-collection', 'Marking has finished: the grey worklist is empty. What does a white object mean now?', ['It is unreachable and can be freed', 'It is reachable but has not been scanned', 'It is old and is skipped'], 0, 'Every object reachable from a root is shaded grey when found and black when scanned. With no grey objects left, white objects were never reached.'),
  ]),
  differential: check('differential-check', 'Check a differential test', [
    question('oracle', 'testing-compilers', 'The optimised build prints `5` and the reference interpreter prints `6` for the same Calx program and input. What can you conclude?', ['The optimiser has a bug', 'At least one implementation has a bug; investigate both', 'The program has undefined behaviour'], 1, 'For a well-typed program that ran within both engines’ limits, differing output signals a discrepancy. Compare both engines against the language’s semantics.'),
  ]),
};

export const reviews = {
  languages: review('languages-review', 'Review languages and implementations', [
    question('pure', 'paradigms', 'Which change makes `total(orders)` a pure function?', ['Cache its last result in a global', 'Pass the tax rate as an argument instead of reading a mutable global', 'Rewrite its loop as recursion'], 1, 'A pure function depends only on its arguments. Reading a mutable global makes its result depend on hidden state.'),
    question('static', 'syntax-and-semantics', 'Which Calx problem is reported without running the program?', ['Division by zero with an input of 0', 'Adding a bool to an int', 'A loop that never ends'], 1, 'Type rules are static semantics. Division by zero depends on run-time values, and non-termination cannot be detected in general.'),
    question('stage', 'compiler-pipeline', '`let x: int = 3 +;` fails to build. Which stage reports the error?', ['The lexer', 'The parser', 'The type checker'], 1, 'Every character forms a valid token. The token sequence does not match the grammar, which is the parser’s concern.'),
  ]),
  scanning: review('scanning-review', 'Review tokens and grammars', [
    question('longest', 'lexical-analysis', 'How many tokens does the Calx lexer produce for `x>=10`?', ['3', '4', '5'], 0, 'Longest match gives `x`, `>=` and `10`: three tokens.'),
    question('ambiguous', 'context-free-grammars', 'Why is `E → E - E | n` ambiguous?', ['It is left-recursive', '`n - n - n` has two parse trees', 'It has no start symbol'], 1, 'The string can group as (n − n) − n or n − (n − n), two different trees.'),
    question('ll', 'top-down-parsing', 'Why is `E → E + T | T` not LL(1)?', ['FIRST(E + T) and FIRST(T) overlap, so one token cannot choose', 'It has an empty production', 'FOLLOW(E) contains `$`'], 0, 'Both alternatives begin with whatever T begins with, so both land in the same table cells.'),
  ]),
  trees: review('trees-review', 'Review parsers and syntax trees', [
    question('climb', 'recursive-descent', 'With Calx binding powers, how does `a || b && c` group?', ['(a || b) && c', 'a || (b && c)', 'It is a syntax error'], 1, '`&&` has power 2 and `||` has power 1, so `b && c` is absorbed into the right operand of `||`.'),
    question('ast', 'abstract-syntax-trees', 'How many AST nodes does `(2 + 3) * 4` produce?', ['5', '7', '9'], 0, 'A `*` node with children `+` and `4`, and the `+` node with children `2` and `3`. Parentheses produce no node.'),
    question('sync', 'syntax-errors', 'After a syntax error in panic mode, where does the Calx parser resume?', ['At the next character', 'After a `;`, or at `}` or a statement keyword', 'At the start of the file'], 1, 'Those synchronising tokens mark statement boundaries, so parsing can resume in a known state.'),
  ]),
  names: review('names-review', 'Review names, scopes and types', [
    question('lookup', 'scopes-and-symbol-tables', 'A lookup searches a stack of scope maps. Which declaration does it find?', ['The outermost one', 'The innermost visible one', 'The most recently executed one'], 1, 'Static scoping finds the nearest enclosing declaration in the text, by searching from the top of the stack down.'),
    question('unify', 'type-inference', 'Unification meets the constraint `t4 = bool` after `t4` was already solved as `int`. What happens?', ['t4 becomes bool', 'A type error is reported', 'Both types are kept'], 1, 'After substitution the constraint reads int = bool. Two different concrete types cannot be unified.'),
    question('flow', 'type-checking', 'Which function body passes Calx’s flow check for an `int` result?', ['`while (true) { return 1; }`', '`if (c) { return 1; } else { return 2; }`', '`if (c) { return 1; }`'], 1, 'Only the if-else returns on every path. A while loop is assumed possibly to run zero times.'),
  ]),
  execution: review('execution-review', 'Review interpreters and stack frames', [
    question('short', 'tree-walking-interpreters', 'With `n = 0`, how many divisions does `n != 0 && 10 / n > 2` evaluate?', ['0', '1', 'It traps'], 0, 'The left side is false, so && skips its right side entirely.'),
    question('frames', 'stack-frames', 'How many frames are on the Calx call stack at the deepest point of `fact(4)`, counting the top-level program?', ['4', '5', '8'], 1, 'One frame each for fact(4), fact(3), fact(2) and fact(1), plus the top-level program frame.'),
    question('reference', 'tree-walking-interpreters', 'Why is the tree-walking interpreter used as Calx’s reference implementation?', ['It is the fastest engine', 'It follows the language rules most directly, so it is easiest to trust', 'It supports more programs'], 1, 'An oracle must be simple enough to check by reading. Speed does not matter for an oracle.'),
  ]),
  representations: review('representations-review', 'Review intermediate representations', [
    question('blocks', 'three-address-code', 'Where must a new basic block start?', ['After every assignment', 'At every jump target and after every terminator', 'At every function call'], 1, 'A block has one entry and one exit. Jump targets are entries, and terminators are exits.'),
    question('dom', 'dominance', 'In an if-else diamond, which block immediately dominates the join block?', ['The then-block', 'The else-block', 'The block containing the branch'], 2, 'Paths reach the join through either branch, so neither branch dominates it. The branching block is the closest block on every path.'),
    question('poison', 'llvm-ir', 'Why does a Calx front end emit `add` without the `nsw` flag?', ['`nsw` is invalid on i32', 'Calx defines overflow to wrap, while `nsw` would make overflow produce poison', '`nsw` makes addition slower'], 1, 'The flag would let LLVM assume overflow never happens, which contradicts Calx’s defined wrapping.'),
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
    question('copy', 'tracing-collection', 'What does a copying collector’s work depend on?', ['Heap size', 'Live data only', 'Garbage only'], 1, 'It copies reachable objects and never visits garbage, so its work is proportional to live data.'),
    question('barrier', 'generational-collection', 'What does a generational write barrier record?', ['Every allocation', 'Old objects that receive pointers to young objects', 'Objects freed in the last collection'], 1, 'Those old objects join the remembered set and act as extra roots for minor collections.'),
  ]),
  engineering: review('engineering-review', 'Review language engineering', [
    question('dsl', 'domain-specific-languages', 'What is the main safety advantage of an external DSL over evaluating user text as host code?', ['It runs faster', 'It limits users to the constructs its grammar defines', 'It needs no parser'], 1, 'The implementation interprets only what the grammar allows, so users cannot run arbitrary host code.'),
    question('lsp', 'compiler-infrastructure', 'What does the Language Server Protocol standardise?', ['Machine code formats', 'Messages between editors and language analysis servers', 'Garbage collection'], 1, 'One language server can then serve every LSP-capable editor.'),
    question('csmith', 'testing-compilers', 'Why must a random C program generator avoid undefined behaviour?', ['Undefined behaviour cannot be compiled', 'Different results from such programs are allowed, so they would be false alarms', 'It would slow the compiler'], 1, 'With undefined behaviour any output is permitted, so a difference does not indicate a compiler bug.'),
  ]),
};

export const capstone = {
  id: 'calx-compiler-capstone',
  title: 'Capstone: extend Calx and prove it still agrees',
  description: 'Add one feature to Calx through every stage, and give reproducible evidence that every engine agrees with the reference interpreter.',
  task: [
    'Choose **one** feature and add it to a copy of the Calx toolchain from this course, or to a small language of your own with the same stages:',
    '',
    '1. A `for (let i: int = a; i < b; i = i + 1) { … }` loop, desugared in the parser into a block containing a `while` loop.',
    '2. A ternary expression `c ? x : y`, lowered with control flow like `&&`, so only the chosen side is evaluated.',
    '3. A unary bitwise-not `~` on `int`, with folding and a WebAssembly lowering (`i32.xor` with −1).',
    '',
    'Deliver a short report with the grammar change and its precedence; the AST node or desugaring; the type rule written as a judgement; the IR lowering; any optimiser rule you added and why it preserves traps; and the bytecode, register-machine and WebAssembly output for one example.',
    '',
    'Use the existing sum-loop as a control case before adding your feature. With input 5 it prints nothing and returns 15. The unoptimised VM executes 75 instructions. Record the preset or full source text, inputs, configuration, printed lines, return value and any trap so someone else can reproduce each row.',
    '',
    'Then build a differential test. Run at least five programs, including one that traps and one that uses the feature inside a loop, through the interpreter and every other engine for at least three inputs each. Report a table of outputs, results and traps, and show that they agree.',
  ].join('\n'),
  criteria: [
    'The grammar change is unambiguous and its precedence and associativity are stated.',
    'The type rule names its premises and conclusion, and the checker reports violations at the right position.',
    'Lowering evaluates exactly the operands the language promises, in the stated order.',
    'Every new optimisation preserves printed output, results and traps, and the report says why.',
    'The differential test covers a trap, a loop, edge values such as 0, −1 and 2147483647, and every engine.',
    'Every engine runs with a step budget and never evaluates program text as host code.',
  ],
  questions: [
    question('desugar', 'abstract-syntax-trees', 'You desugar `for` into `while`. Which stages need changes?', ['Only the parser, plus tests', 'Every stage', 'Only the back ends'], 0, 'After desugaring, later stages see only existing node kinds, so only the parser and tests change.'),
    question('ternary', 'three-address-code', 'How should `c ? f() : g()` be lowered to keep Calx’s evaluation rules?', ['Evaluate both calls, then select', 'Branch on `c` and call only the chosen function', 'Call `g` first, then `f`'], 1, 'Like `&&`, the ternary promises to evaluate only one side, so it needs control flow.'),
    question('fold', 'local-optimisations', 'Which folding rule for the ternary is safe?', ['`true ? x : y → x`', '`c ? x / 0 : y → y`', '`c ? x : x → x` when `x` contains a call'], 0, 'A constant condition selects one side. The second can drop a trap. The third drops evaluation of c, which may print, trap or fail to terminate.'),
    question('oracle', 'testing-compilers', 'Your WebAssembly output disagrees with the interpreter on one input. What should you do first?', ['Change the interpreter to match', 'Reduce the program to the smallest input that still disagrees, then check both against the semantics', 'Remove the test'], 1, 'A minimal failing case makes the root cause visible, and the language rules decide which engine is wrong.'),
  ],
};
