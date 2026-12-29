# Programming Languages & Compiler Engineering course plan

## Audience and scope

STEM professionals and software developers who can write a small program with arithmetic, variables, a conditional, a loop and functions in any one language. They can read an ordered list and use a key–value map. They may be new to formal grammars, trees, graphs and architecture. The entry level is Foundations, the applied work follows an executable implementation, and the advanced work compares optimisers, runtimes and targets. Calx is original course material. It uses international English, and numerical examples are unitless values or counts. No checkpoint was requested. Readings take 6 minutes, bridges 9, and practice lessons 18, including examples and lab work. The overview adds 90 minutes for ten short unit reviews and an initial capstone session. Completing and writing up a capstone extension takes additional time.

This course owns the specification-to-implementation path for a language. Architecture owns processor microarchitecture, and operating systems owns process address spaces and operating-system memory policy. The target exercise uses a simulator with private register files, and the memory labs use separate synthetic heaps.

## Preparation by stage

| Skill | First use | Preparation |
| --- | --- | --- |
| Trace a variable, conditional, loop and call | `what-a-language-decides` | Entry skill, refreshed by the small Calx example and `paradigms`. |
| Separate an allowed form from its meaning | `compiler-pipeline` | `syntax-and-semantics` teaches static checks, evaluation order, wrapping and traps. |
| Read a character range and recognise a token class | `lexical-analysis` | `characters-to-tokens` teaches token categories, source positions and longest-match motivation. |
| Follow productions and distinguish terminals from phrases | `top-down-parsing` | `context-free-grammars` is the bridge. FIRST and FOLLOW are derived in the practice lesson before constructing a table. |
| Follow grouping through a tree | `recursive-descent` | `from-tokens-to-trees` and `top-down-parsing` prepare the grammar-to-tree transition. |
| Read an environment as a stack of maps | `scopes-and-symbol-tables` | `what-a-name-refers-to` sets up shadowing and lexical bindings. |
| Read a judgment and solve type equalities | `type-inference` | `type-systems` introduces the promise, then `type-checking` teaches judgments and environments. |
| Track values, effects and pending returns | `tree-walking-interpreters` | `running-a-program` identifies runtime state and bounds, and `syntax-and-semantics` supplies evaluation order. |
| Follow labelled blocks and arrows | `three-address-code` | `why-an-ir` introduces executable blocks and successor edges. The published Algorithms & Data Structures lesson `graph-representations` is an optional refresher. |
| Identify joins and paths that must pass through a block | `static-single-assignment` | `dominance` teaches predecessor, immediate dominator and dominance frontier on the graph from `three-address-code`. |
| Track facts across blocks and compare observable effects | `dataflow-analysis` | `what-optimisers-may-change` motivates analysis; `static-single-assignment` gives stable value names. Sets and the join rule are defined before iteration. |
| Follow an instruction pointer, operands and call frames | `bytecode-vm` | `choosing-an-execution-target` introduces bytecode; `stack-frames` shows caller, callee and return. |
| Read live ranges across a back-edge | `register-allocation` | `dataflow-analysis` derives liveness to a fixed point before allocation. |
| Trace object reachability and count references | `manual-and-counted-memory` | `where-values-live` distinguishes stack, heap and static storage; `tracing-collection` teaches roots before generations. |
| Choose a small feature and reproduce a compiler result | `domain-specific-languages` and capstone | `languages-for-a-purpose` frames the engineering choice; `testing-compilers` supplies the evidence workflow. |

## Verified sources

Primary curriculum cross-checks opened 2026-12-08.

- **S**. Stanford University, *CS143 Compilers*, public lecture schedule, lectures 1–18. Covers the front end, operational semantics, optimisation, code generation and collection. [Stanford syllabus](https://web.stanford.edu/class/cs143/syllabus.html)
- **M**. Saman Amarasinghe and Martin Rinard, *6.035 Computer Language Engineering*, MIT OpenCourseWare, Spring 2010, sessions 1–20. Covers syntax specification, parsing, semantic analysis, IR, dataflow, optimisation and allocation. [MIT lecture notes](https://ocw.mit.edu/courses/6-035-computer-language-engineering-spring-2010/pages/lecture-notes/)

Additional opened sources and their use.

- Andrew Myers, *CS 4120/4121/5120/5121 Introduction to Compilers*, Cornell University, Spring 2023. The course overview and six project stages support the end-to-end sequence from lexing to testing an extension. [Cornell course and project schedule](https://www.cs.cornell.edu/courses/cs4120/2023sp/)
- Adrian Sampson, *CS 6120 Advanced Compilers*, Cornell University, Fall 2023, lessons 2–8. Representation, local and global analysis, SSA, LLVM and loops. [Cornell lessons](https://www.cs.cornell.edu/courses/cs6120/2023fa/lesson/)
- Carnegie Mellon University, *15-411/611 Compiler Design*, Spring 2023. The linked lecture index supports instruction selection, liveness, semantics, allocation and runtime topics. [CMU schedule](https://www.cs.cmu.edu/~janh/courses/411/23/schedule.html)
- Robert Nystrom, *Crafting Interpreters*, Genever Benning, 2021, parts I–III. Tree-walk evaluation, parsing, lexical resolution, bytecode, call frames and collection. [Author’s contents](https://craftinginterpreters.com/contents.html)
- Shriram Krishnamurthi, *Programming Languages: Application and Interpretation*, 3rd ed., v3.2.5, 2025. Paradigms, binding, evaluations, type systems and inference. [Author’s edition page](https://www.plai.org/)
- LLVM Project, *LLVM Language Reference Manual*, function, integer arithmetic, poison, signed division and remainder, and phi sections, and *My First Language Frontend with LLVM*, chapters 3–5 and 8. Use the language reference for semantics and the tutorial for emission, JIT and object files. [Language reference](https://llvm.org/docs/LangRef.html) · [Signed division](https://llvm.org/docs/LangRef.html#sdiv-instruction) · [Signed remainder](https://llvm.org/docs/LangRef.html#srem-instruction) · [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/index.html)
- WebAssembly Community Group, *WebAssembly Core Specification*, release 3.0, validation, numerics, instructions and binary modules. Integer width, signed division, branch depth, typing and encoding. [Core specification](https://webassembly.github.io/spec/core/) · [Numerics](https://webassembly.github.io/spec/core/exec/numerics.html)
- Lesson references credit individual algorithms and engineering systems. Calx outputs and budgets are verified against the checked-in models and tests, independently of the reference curricula.

## Coverage map

Every numbered topic in S and M has a destination. Course admin, grading and unspecified sessions are tagged outside curriculum. Where a row introduces only an algorithm’s idea, the implementation boundary is stated.

| Ref | Topic | Destination |
| --- | --- | --- |
| S 1 | Compiler overview | `compiler-pipeline` |
| S 2 | Course language and project | `what-a-language-decides`, `calx-compiler-capstone` substitute Calx and a staged extension for Cool. |
| S 3 | Lexing | `lexical-analysis` |
| S 4 | Finite automata | `lexical-analysis` introduces token recognition. Automaton construction and minimisation are deferred. |
| S 5 | Parsing introduction | `context-free-grammars` |
| S 6 | Syntax-directed translation | `abstract-syntax-trees`, `three-address-code` |
| S 7 | Top-down and bottom-up parsing | `top-down-parsing`, `bottom-up-parsing` |
| S 8 | Further bottom-up parsing | `bottom-up-parsing` covers LR items, SLR actions and the role of narrower lookahead. Full LR(1) and LALR generators are deferred. |
| S 9 | Semantic analysis and introductory type checking | `scopes-and-symbol-tables`, `type-checking` |
| S 10 | Further type checking | `type-systems`, `type-inference`. Cool-specific class checks are deferred. |
| S 11 | Runtime organisation | `stack-frames`, `where-values-live` |
| S 12 | Code generation | `register-allocation`, `bytecode-vm`, `webassembly-and-transpilers` |
| S 13 | Operational semantics | `syntax-and-semantics`, `tree-walking-interpreters` |
| S 14 | Local optimisation | `local-optimisations` |
| S 15 | Global optimisation | `dataflow-analysis`, `global-optimisations` |
| S 16 | Register allocation | `register-allocation` |
| S 17 | Garbage collection | `manual-and-counted-memory`, `tracing-collection`, `generational-collection` |
| S 18 | Topic unspecified | Outside curriculum. The source names no subject. |
| M 1 | Compiler introduction | `compiler-pipeline` |
| M 2 | Regular and context-free specifications | `lexical-analysis`, `context-free-grammars` |
| M 3 | Shift–reduce parsing and tables | `bottom-up-parsing` |
| M 4 | Top-down parsing | `top-down-parsing`, `recursive-descent` |
| M 5 | Intermediate formats | `abstract-syntax-trees`, `three-address-code`, `static-single-assignment` |
| M 6 | Semantic analysis | `scopes-and-symbol-tables`, `type-checking` |
| M 7 | Basic code generation | `bytecode-vm`, `register-allocation` |
| M 8 | Further basic code generation | `stack-frames`, `register-allocation`, `webassembly-and-transpilers`. Production ABI details are deferred. |
| M 9 | Program analysis and optimisation | `what-optimisers-may-change`, `local-optimisations` |
| M 10 | Dataflow introduction | `dataflow-analysis` |
| M 11–12 | Dataflow foundations | `dataflow-analysis`, `dominance`. Algebraic framework proofs are deferred. |
| M 13 | Instruction scheduling | Deferred. Needs latency/resource and dependence models beyond the educational target. |
| M 14 | Loop scheduling | Deferred. Needs pipeline schedules and loop dependence analysis. |
| M 15 | Other loop transformations | `global-optimisations` implements loop-invariant code motion. Loop vectorisation, induction-variable transformations and software pipelining are deferred. |
| M 16 | Register allocation | `register-allocation` |
| M 17 | Parallelisation | Deferred. Requires dependences, alias analysis and a processor cost model. |
| M 18 | Memory optimisation | Deferred. Cache-aware layout, tiling and prefetching need a hardware locality model. The runtime unit covers memory management. |
| M 19 | Integrating the stages | `testing-compilers`, `calx-compiler-capstone` |
| M 20 | Compiler research projects | `compiler-infrastructure`, `testing-compilers`, `calx-compiler-capstone` connect modern tooling and evidence. |

Fieldbook extensions beyond the shared syllabus core.

| Topic | Reference | Destination |
| --- | --- | --- |
| Paradigms, operational behaviour and type inference | Krishnamurthi; Stanford 13 | `paradigms`, `syntax-and-semantics`, `type-inference` |
| Statement parser, ASTs, error recovery and interpreters | Nystrom ch. 5–10, 17, 24 | `recursive-descent`, `abstract-syntax-trees`, `syntax-errors`, `tree-walking-interpreters`, `bytecode-vm` |
| Dominators, SSA, LLVM and loop optimisations | Cornell CS 6120 lessons 4–8; LLVM language reference | `dominance`, `static-single-assignment`, `llvm-ir`, `global-optimisations` |
| Execution tiers, portable code and source translation | LLVM tutorial ch. 4, 8; WebAssembly numerics and binary modules; ECMA-426 | `jit-and-aot`, `webassembly-and-transpilers`, `compiler-infrastructure` |
| Restricted DSLs and proof or testing of compiler output | Krishnamurthi; CMU April 20; CompCert; Yang et al., PLDI 2011 | `domain-specific-languages`, `testing-compilers`, `calx-compiler-capstone` |

## Outline

### Foundations

Turn language rules and characters into a syntax tree with source positions.

#### Languages and their implementations

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `what-a-language-decides` · What does a programming language decide for you? (opening) | Start with one line of code → Separate the language from its implementations → Meet Calx | Entry skills | Figure | F what-a-language-decides, two-implementations, followed-program |
| `paradigms` · Compare programming paradigms | Commands that change state → Functions that return new values → Declaring what is wanted | `what-a-language-decides` | — | F paradigms, new-lists, ask-for-the-result |
| `syntax-and-semantics` · Separate syntax from semantics | Form is syntax → Meaning is semantics → Calx makes its edge cases explicit | `paradigms` | — | F syntax-and-semantics, form-first, wrap-around, towards-zero; L arithmetic |
| `compiler-pipeline` · Follow a program through a compiler | Front end: from text to checked meaning → Middle and back end: from meaning to an executable form → Compile, interpret or transpile | `syntax-and-semantics` | Figure | F compiler-pipeline, shared-middle, when-translated; L stages |

Cumulative assessment **Review languages and implementations** (`languages-review`).

#### Tokens and grammars

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `characters-to-tokens` · Why read words before sentences? (opening) | Characters carry too little meaning → Positions travel with tokens → Rules for words, then rules for sentences | `compiler-pipeline` | — | F characters-to-tokens, where-it-starts, flat-and-nested |
| `lexical-analysis` · Tokenise source text | Describe each token class with a regular expression → Break ties with longest match and priority → Report lexical errors and continue | `characters-to-tokens` | `syntax` lab | F lexical-analysis, longest-wins, skip-and-go-on; L syntax |
| `context-free-grammars` · Write rules for nested structure (bridge) | Productions name the parts of a phrase → Derivations build parse trees → Ambiguity and how grammars encode precedence | `lexical-analysis` | Figure | F context-free-grammars, rule-by-rule, two-readings |
| `top-down-parsing` · Predict with FIRST and FOLLOW | FIRST and FOLLOW summarise what can come next → An LL(1) table makes each choice from one token → Rewrite grammars that are not LL(1) | `context-free-grammars` | `parsing` lab | F top-down-parsing, begins-and-follows, never-reads; L parsing |
| `bottom-up-parsing` · Shift and reduce with an LR table | Shift tokens, reduce handles → Items and states decide when to reduce → Conflicts reveal grammar problems | `top-down-parsing` | `parsing` lab | F bottom-up-parsing, dot-in-rule, both-fit; L parsing |

Cumulative assessment **Review tokens and grammars** (`scanning-review`).

#### Parsers, trees and diagnostics

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `from-tokens-to-trees` · Why do compilers build trees? (opening) | Structure is the useful part → Grammars for recognising, trees for working | `bottom-up-parsing` | — | F from-tokens-to-trees, functions-build-tree |
| `recursive-descent` · Hand-write a recursive-descent parser | One function per nonterminal → Precedence climbing for binary operators → Unary operators and parentheses | `from-tokens-to-trees`, `top-down-parsing` | `syntax` lab | F recursive-descent, calls-nest, parentheses-restart; L syntax |
| `abstract-syntax-trees` · Design the abstract syntax tree | Parse trees and abstract syntax trees → Choose node kinds and keep positions → Desugar convenient syntax | `recursive-descent` | Figure, `syntax` lab | F abstract-syntax-trees, node-card, else-if-rewritten; L syntax |
| `syntax-errors` · Report and recover from syntax errors | Say what was expected and what was found → Panic-mode recovery → Avoid cascades | `abstract-syntax-trees` | `syntax` lab | F syntax-errors, point-at-fault, one-fault-many-messages; L syntax |

Cumulative assessment **Review parsers and syntax trees** (`trees-review`).

### Applied

Resolve meaning, execute the tree and lower the program to a representation for analysis.

#### Names, scopes and types

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `what-a-name-refers-to` · What does a name refer to? (opening) | The same spelling, different variables → Facts that travel with a binding → Static checks before running | `syntax-errors` | — | F what-a-name-refers-to, facts-on-a-name, checked-without-running |
| `scopes-and-symbol-tables` · Resolve names with scopes and symbol tables | A scope is a region where a declaration is visible → Symbol tables as a stack of maps → Static scoping and its alternatives | `what-a-name-refers-to` | `types` lab | F scopes-and-symbol-tables, where-visible, text-or-caller; L types |
| `type-systems` · What a type system promises (bridge) | A type classifies values and allowed operations → When checks happen and what they guarantee → Ways to relate types | `scopes-and-symbol-tables` | — | F type-systems, before-or-during, name-or-shape |
| `type-checking` · Check types with inference rules | Judgements and environments → Calx’s rules → Checking statements and returns | `type-systems` | `types` lab | F type-checking, look-up-type, every-path-returns; L types |
| `type-inference` · Infer types by unification | Type variables stand for unknown types → Unification solves the constraints → Generalisation in Hindley–Milner | `type-checking` | `types` lab | F type-inference, clues-in-code, any-type-fits; L inference |

Cumulative assessment **Review names, scopes and types** (`names-review`).

#### Interpreters and call frames

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `running-a-program` · What does it mean to run a program? (opening) | Meaning, carried out → State an interpreter must keep → Running must stay bounded | `type-inference` | — | F running-a-program, three-things-to-keep, stop-at-budget |
| `tree-walking-interpreters` · Evaluate a syntax tree | Evaluate expressions recursively → Execute statements and carry control → Traps, limits and the reference semantics | `running-a-program`, `syntax-and-semantics` | `interpreter` lab | F tree-walking-interpreters, return-leaves, one-yardstick; L interpreter |
| `stack-frames` · Lay out stack frames for calls | An activation record per call → Calls and returns follow last-in, first-out order → Calling conventions | `tree-walking-interpreters` | Figure, `interpreter` lab | F stack-frames, inside-a-frame, agreed-places; L interpreter |

Cumulative assessment **Review interpreters and stack frames** (`execution-review`).

#### Intermediate representations

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `why-an-ir` · Why use an intermediate representation? (opening) | Trees hide the order of work → Control flow as a graph → One form for many analyses | `stack-frames` | — | F why-an-ir, small-graph, one-shape |
| `three-address-code` · Lower to three-address code and basic blocks | Three-address instructions → Lower control flow into blocks → Basic blocks and the CFG | `why-an-ir` | `ir` lab | F three-address-code, three-places, and-branches; L ir |
| `dominance` · Find the blocks that must run first (bridge) | Every path passes through a dominator → Immediate dominators form a tree → Dominance frontiers mark where paths meet | `three-address-code` | Figure | F dominance, dominator-tree, where-it-ends |
| `static-single-assignment` · Build static single assignment form | One definition per name → Phi functions merge versions → Place phis at frontiers, then rename | `dominance` | Figure, `ir` lab | F static-single-assignment, new-name-each-time, loop-header-phis; L ir |
| `llvm-ir` · Read LLVM IR | Modules, functions and typed values → Blocks, branches and phi → Undefined behaviour and poison | `static-single-assignment` | `ir` lab | F llvm-ir, value-and-block, three-ways-out; L ir |

Cumulative assessment **Review intermediate representations** (`representations-review`).

### Advanced

Preserve behaviour across optimisation, targets and runtimes, then verify a language extension.

#### Analysis and optimisation

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `what-optimisers-may-change` · What may an optimiser change? (opening) | Same behaviour, less work → Evidence before rewriting | `llvm-ir` | — | F what-optimisers-may-change, may-it-go |
| `dataflow-analysis` · Solve dataflow equations | Facts flow along edges → Transfer functions and joins → Iterate to a fixed point | `what-optimisers-may-change`, `static-single-assignment` | Figure | F dataflow-analysis, needed-later, through-one-block; L liveness |
| `local-optimisations` · Fold constants and remove dead code | Constant folding and algebraic identities → Constant and copy propagation in SSA → Dead-code elimination | `dataflow-analysis` | `ir` lab | F local-optimisations, fold-one, keep-what-is-used; L ir |
| `global-optimisations` · Share and hoist work across blocks | Value numbering finds repeated computations → Loop-invariant code motion → Inlining and stronger propagation | `local-optimisations` | `ir` lab | F global-optimisations, same-key, call-replaced; L ir |

Cumulative assessment **Review optimisation** (`optimisation-review`).

#### Virtual machines and code generation

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `choosing-an-execution-target` · Virtual machine or machine code? (opening) | A virtual machine is a simple target → Machine code is fast but specific → This unit’s path | `global-optimisations` | Figure | F choosing-an-execution-target, decode-each |
| `bytecode-vm` · Run a stack-based bytecode VM | Stack bytecode and its encoding → The dispatch loop → Keeping values on the stack | `choosing-an-execution-target` | `vm` lab | F bytecode-vm, pointer-moves, leave-it-on-top; L vm |
| `jit-and-aot` · Choose AOT, JIT or tiered execution | Ahead of time or just in time → Counters choose what to compile → Speculation and deoptimisation | `bytecode-vm` | `vm` lab | F jit-and-aot, start-or-speed, guard-fails; L tiers |
| `register-allocation` · Allocate registers and spill | Instruction selection comes first → Live intervals and linear scan → Graph colouring and coalescing | `jit-and-aot`, `dataflow-analysis` | `registers` lab | F register-allocation, one-covers-two, never-together; L registers |
| `webassembly-and-transpilers` · Emit WebAssembly or another language | A structured stack machine → Validation and the binary format → Transpiling while preserving meaning | `register-allocation` | `targets` lab | F webassembly-and-transpilers, check-types-once, back-to-32-bits; L targets |

Cumulative assessment **Review virtual machines and code generation** (`back-ends-review`).

#### Runtime memory and collection

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `where-values-live` · Where do values live while a program runs? (opening) | Three places for data → Freeing is the hard part → Policies to compare | `webassembly-and-transpilers` | — | F where-values-live, when-to-free |
| `manual-and-counted-memory` · Free memory by ownership or by counting | Manual management and its hazards → Ownership → Reference counting | `where-values-live` | `gc` lab | F manual-and-counted-memory, dangling-pointer, one-owner; L gc |
| `tracing-collection` · Trace and reclaim unreachable objects | Roots and reachability → Mark-sweep with three colours → Copying collection | `manual-and-counted-memory` | `gc` lab | F tracing-collection, reach-from-root, copy-side-by-side; L gc |
| `generational-collection` · Collect young objects more often | The generational hypothesis → Write barriers and remembered sets → Incremental and concurrent collection | `tracing-collection` | `gc` lab | F generational-collection, most-die-young, black-to-white; L gc |

Cumulative assessment **Review runtime memory and garbage collection** (`runtime-review`).

#### Language engineering

| Lesson | Concept order | Preparation | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `languages-for-a-purpose` · When should you build a language? (opening) | Small languages are everywhere → Reuse before you build | `generational-collection` | — | F languages-for-a-purpose, what-is-left-to-build |
| `domain-specific-languages` · Design a domain-specific language | Internal or external → Design the smallest useful semantics → Implement it safely | `languages-for-a-purpose`, `recursive-descent`, `type-checking` | — | F domain-specific-languages, inside-or-outside, only-what-is-allowed; L alert |
| `compiler-infrastructure` · Build on LLVM, WebAssembly and language servers | LLVM as a shared middle and back end → Multi-level IRs and portable targets → Editor support through a protocol | `domain-specific-languages`, `llvm-ir`, `webassembly-and-transpilers` | — | F compiler-infrastructure, step-down, one-server-many-editors; L parts |
| `testing-compilers` · Test a compiler | Oracles and differential testing → Generated programs → Validation and verification | `compiler-infrastructure` | `vm` lab | F testing-compilers, shrink-case, one-run-or-all; L differential |

Cumulative assessment **Review language engineering** (`engineering-review`).

## Labs and model contracts

| Lab | What learners change and inspect | Model boundaries |
| --- | --- | --- |
| `arithmetic` | Two numbers and an operation, on a number line. Shows the exact result and the one Calx keeps. Opens on 2147483647 + 1. | Values from a fixed list. The line is not to scale for results that leave the range. |
| `stages` | One program through text, tokens, tree, types, intermediate code, optimised code, bytecode and result. Opens on the tokens of `const-fold`. `type-err` stops at the checker. | Every stage is the real output of the Calx compiler. `sum-loop` runs with input 5. |
| `syntax` | Edit Calx and step through tokens, open parser rules or the tree, with the place in the text marked. | ASCII identifiers; comments may contain Unicode. Up to 4,000 UTF-16 code units, 1,500 source tokens and 60 nesting levels. At most 20 lexer and 20 parser errors, and 400 trace steps. A tree that is too wide becomes an indented list around the current node. |
| `parsing` | Input, stack and rules at every step of an LL(1) or SLR(1) parse, or the table cells with more than one action. | Small fixed grammars, 40 tokens and 400 steps. Calx itself uses recursive descent and precedence climbing. |
| `types` | Open scopes, or the tree with the types found so far, at each visited node. | `int` and `bool` only, first-order named functions, no classes or closures. At most 400 nodes and 400 equations. |
| `inference` | One type equation at a time, with the groups of equal types. Three programs: solved, a clash, never settled. | The equations come from the real checker. No type parameters. |
| `interpreter` | The expression tree of the current statement with its values, and the pile of calls. | 50,000 evaluations, 64 nested calls and 100 output lines. The lab steps through the first 200 values. |
| `ir` | The control-flow graph as three-address code, SSA or after six passes, or LLVM text. Marks phis and changed lines. Counts instructions written and run. | Both runs use input 10. Counts include block ends and executed phis. At most six rounds. |
| `liveness` | Block visits from last to first, with the values needed on entry and at the end. Three programs. | Code before SSA. The tests compare the final sets with those used by the register allocator. |
| `vm` | Code with a pointer, the operand stack and the named values after each instruction. | 256 instructions, 64 nested calls, 256 operands and 100 output lines. A budget stop is an incomplete run. |
| `tiers` | Total time against calls for interpreting, compiling first and compiling when busy. Opens on 12 calls and a threshold of 8. | Invented costs: 10, 2 and 60 units. Nothing is compiled in the browser. |
| `registers` | Lifetimes as bars with their register or memory, and the machine code with its trips to memory. Opens on `licm-loop` with 3 registers. | One interval per name, a register file per call, two scratch registers, input 5 and a bounded simulator. |
| `targets` | The same program as WebAssembly text, JavaScript or LLVM text, with control and 32-bit rules marked. | Text only. Fixed WebAssembly fixtures run in the Node tests. A mixed top-level return uses a presence flag and value. The LLVM text names where a real compiler needs checks for division. |
| `gc` | Heap objects and references for counting, mark-sweep, copying and collection of young objects, one step at a time. | Sizes are example units. One thread, and no allocation during a collection. |
| `alert` | The truth of every part of one alert rule, and the time it has held. Opens on cpu 95 for 3 minutes. | One fixed rule in an invented language. |
| `parts` | Translators for 1 to 5 languages and 1 to 5 machines, with and without a shared form. | Counts lines only. Translators differ in size. |
| `differential` | Results of the interpreter and of an engine with a fault for inputs −3 to 3. Three programs and three faults. | The faults are put into a copy of the intermediate code for this lab only. |

### Calx behaviour and notation

- Bare top-level code is the entry point. A preset can supply integer parameters. Statements may declare variables, assign, branch, loop, call, print or return. Named functions see their own parameters and locals. Type annotations can be omitted when constraints determine the type. All named functions must return on every path. A top-level path that falls through returns no value.
- `int` wraps to a signed 32-bit result for addition, subtraction and multiplication. Division truncates towards zero. Remainder follows the dividend’s sign. Division and remainder trap on a zero divisor, and division traps at −2³¹ ÷ −1. Write the minimum signed value in Calx as `-2147483647 - 1`, since the lexer reads the minus and unsigned literal separately. Left-to-right evaluation and short circuiting preserve the order of printed output and traps.
- `m` and `n` count front ends and targets in the portability example. `n` is also the named input of the sum and invariant-loop specimens where stated. `b` is a basic block, `s` a graph successor in the dataflow equations or the running sum in the Calx source, and `k` a register budget in allocation (or a parameter in the factorial example). `φ` selects a value by predecessor. `Γ` is a typing environment; `e` is an expression and `τ` its type. Source examples use descriptive names when these symbols are not needed.
- Witnesses include `2 + 3 * 4 = 14`, `(2 + 3) * 4 = 20`, `const-fold` returning 28 (5 → 1 static IR operations and 14 → 2 VM steps), and `sum-loop(5)` returning 15 in 75 unoptimised VM steps. At input 10 the invariant loop returns 485 both before and after passes and executes 77 → 66 IR operations; the loop-hoisting toggle accounts for 9 of the 11 removed dynamic operations.

### Capstone and evidence

The capstone produces a feature specification and implementation, one trace from source to bytecode, register instructions and WebAssembly, and a table comparing exact output, return values and traps. Learners choose one extension, record grammar and typing rules, and compare five cases across at least three inputs. The four scored questions cover desugaring, evaluation order, folding and mismatch diagnosis. The implementation and evidence report use the six self-review criteria. The project can use the repository’s Calx toolchain and its fixed test fixtures.

## Local capstone setup

Get the source from the [Fieldbook repository](https://github.com/smartalex32/Fieldbook) and use a checkout containing this course. From the repository root, the pure JavaScript toolchain lives in `src/courses/programming-languages-compiler-engineering/calx/`. Copy it into your project or edit it in a branch. Use Node.js 24 or newer. Install development dependencies with `npm ci` to run the existing course tests.

```sh
node --test test/programming-languages-compiler-engineering.test.js
```

Run the control from the repository root before changing the grammar. This command uses Fieldbook's bounded teaching VM. The expected output is `[]`, `15`, and `75`, in that order.

```sh
node --input-type=module <<'JS'
import { bytecodeFor } from './src/courses/programming-languages-compiler-engineering/calx/pipeline.js'
import { presets } from './src/courses/programming-languages-compiler-engineering/calx/presets.js'
import { runBytecode } from './src/courses/programming-languages-compiler-engineering/calx/bytecode.js'
const specimen = presets['sum-loop']
const { compiled } = bytecodeFor(specimen.source, specimen.inputs)
const result = runBytecode(compiled, { inputs: { n: 5 }, fuel: 256 })
console.log(result.output, result.result, result.steps)
JS
```

For your evidence table, import `runEverywhere` from the same `pipeline.js` and call `runEverywhere(source, inputs)` with an input object such as `{ n: 5 }`. Collect `output`, `result` and `error` from each entry in `results`. The function runs the interpreter, lowered IR, SSA, optimized SSA, IR after SSA destruction, bytecode before and after optimization, and the simulated register machine. A step, stack, recursion or output limit means the run is incomplete. Log the observed limit separately and add a shorter case that completes across all eight paths.

Use the [target comparison lab](#course/programming-languages-compiler-engineering/webassembly-and-transpilers) for WebAssembly text. Its listing describes generated structure. The course tests instantiate only fixed and bounded fixtures in the native engine. If you add a native run, execute it in a separate process with a wall-clock timeout and use input you can show terminates or traps promptly. Treat a timeout as incomplete. The LLVM listing documents its remaining semantic and ABI differences.

## Design record

Batch 11 visual design §3 sets the four core labs, shared progression, four core diagrams and resource limits. All four labs are present, plus grammar tables, tree evaluation, register allocation, target comparison and heap policy labs. Code editing is bounded and every stage uses the same checked Calx grammar and semantics. The front end shows precedence-climbing events and source spans, with separate concrete table traces for LL/SLR. The scope lab highlights the visited node with type text and shows the scope chain as a table. The IR diagram lays out editing-dependent blocks vertically, with typed edges, before/after listings and a pass log for removed operations, avoiding inline strike-through. The VM uses an accessible operand/local list and depth plot. Its frame figure shows the callee, caller and resume point without implying hardware frame or stack registers. The memory and tiering exhibits are simulations. The absolute-value preset declares its result variable and uses a named integer input. The four original visual comparisons are pipeline, parse tree versus AST, SSA phi diamond and stack frames.

## Future candidates

- Automata construction and minimisation, canonical LR(1) and LALR generation, and richer recovery techniques.
- Class hierarchies and runtime layouts, closures, polymorphic type checking and independently compiled modules.
- Production ABI lowering, instruction scheduling, vectorisation, parallelisation, alias analysis, locality optimisation and production JIT/GC implementation. These need realistic targets and cost models.

## Excluded topics

None from the two introductory curricula. Native execution of learner-supplied targets is outside the lab model.

## Completion evidence

### Maintainability review

- Imported the course manifest in Node and checked the lesson sequence, backwards preparation links, nine lab registrations and numbered coverage map. The manifest loads content and assessment data. JSX, SVG figures, styling and compiler models load through the lazy lab and media entry points. The browser never executes transpiled text or emitted WebAssembly.
- Verified 28 fixed programs across tree evaluation, three-address IR, SSA, optimised IR, IR after SSA destruction, bytecode, register simulation and native WebAssembly with output-only imports. The focused Node suite has 36 tests. A separate differential check ran 90 arithmetic, comparison and loop combinations across the educational engines with no discrepancies. Node syntax-checked 16 generated JavaScript listings. Clang accepted 32 LLVM-style listings for the same fixtures before and after optimisation, with the documented target limits.
- A temporary integration copy added the course to the catalog and updated the expected software roster in `test/learning.test.js`. The integrated checks preserved 1,580 existing course, lesson and page routes and 1,209 assessment routes and definitions across 55 courses. No shared changes are part of the course commit.
- `npm test` passed 636 tests, with 3 PostgreSQL suites skipped because dedicated test database URLs were unavailable. `npm run typecheck` and `npm run build` passed. The author-independent editorial and model review belongs to the integration stage.

### Desktop acceptance

The production build passed 16 course browser checks per engine in Chromium and WebKit. Desktop coverage used 1,280 × 760 or 800, light and dark. Visited all 43 lessons through their normal routes, loaded every lab preset, expanded figures with the keyboard and checked focus on return. Exercised course entry, recommended preparation, curriculum search, progress after reload, Sources and Reference, scored checks and capstone. Exercised the stack stepper, AST selection, the pass toggles and the equation legends. Visually inspected the SSA diamond and the before/after instruction chart in Chromium.

### Mobile acceptance

Chromium and WebKit at 320 × 760 or 800, light and dark. Confirmed page width with lesson figures, all lab lessons, glossary, Sources and the capstone. Followed each opening into practice, and opened each first practice lesson directly. Used touch on emulated Pixel 7 (412 × 839) and iPhone 13 (390 × 664) to change the VM input from 5 to 8 (result 15 → 36), then reset and recover 15. Visually inspected the pipeline figure and stack-depth plot in Chromium.

### Adversarial UI testing

Both engines tested lab reflow at 320 and 1,280 px and 200% root text size in both themes. Home and End reached slider bounds, focus stayed on the control, and readouts stayed finite. Edited source with a 1,000-character identifier and non-ASCII input, saw positioned diagnostics and recovered with Reset. Tested a type mismatch, an optimised division trap, a 256-instruction budget stop, and the same unreachable cycle under reference counting and tracing. Opened text equivalents and checked for page errors and horizontal overflow. An optional Firefox run exited before loading the app with “Could not find profile folder”.
