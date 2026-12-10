import { lesson, reading, explanation, practice } from './lesson.js';
import { sei, jdk, decimal, rounding, typescript, checkJs, nullish, nodeTypes, packages } from './sources.js';

export const toolchain = [
  reading({
    id: 'change-the-toolchain-safely',
    title: 'Change the toolchain safely',
    summary: 'Explain how to check a tool update while keeping the user’s expected results fixed.',
    minutes: 5,
    prerequisites: ['compare-behaviour'],
    intuition: 'The quote service needs an updated Java installation. The loan desk team wants type checking. Operators still need the same fee and notice results.',
    concepts: [
      explanation('Separate two reasons for change', 'The **toolchain** includes the tools and dependencies that build, test and deliver source code. The **runtime** is the software that runs the built application. A change can affect source syntax, the built output, dependency resolution, or execution defaults. A good sequence gives each change enough independent testing to explain a difference.'),
      explanation('Keep the business fixtures constant', 'Keep agreed outputs such as the midpoint fee and zero-day notice in the test suite. Capture observations for the starting version, move one part of the toolchain and run the same inputs again. Boot and integration checks matter alongside the examples. A program can start successfully while a formatting or loading rule changes.'),
    ],
    sources: [jdk, typescript, sei('chapters 7 and 14')],
  }),
  reading({
    id: 'read-the-build-and-runtime',
    title: 'Read the build and runtime boundary',
    summary: 'Trace a source file through checking, compilation, packaging and execution.',
    minutes: 7,
    prerequisites: ['change-the-toolchain-safely'],
    intuition: 'The workshop has a Java source file, a compiled class file and two installed Java versions. To explain a changed fee, check which source was built, which class file was loaded and which Java version ran it.',
    concepts: [
      explanation('Follow source to a deliverable', 'Source code is what authors edit. Compilation transforms it, for example from Java text into bytecode, the instructions a Java virtual machine executes. An artifact is a specific output people test or deploy. A library supplies code the artifact can use. A type checker checks assumptions about values in code before execution. It can check code that will later receive unfamiliar input.'),
      explanation('Follow the artifact into a runtime', 'The Java Development Kit (JDK) provides build tools and a runtime. A separate Java installation can execute the same artifact. Node.js executes JavaScript outside a browser. It uses a module system, a set of loading and linking rules for files and packages. Record the language version, output target, library versions, runtime and relevant environment on both sides of a comparison.'),
      explanation('Treat inventory as partial evidence', 'A package or source inventory identifies declared dependencies. The running app can choose a library by name from its settings. Inspect what the package contains, then follow an ordinary request to see which library the app actually uses. A JavaScript Object Notation (JSON) payload reaches executing code as data. Static types support authoring, while a runtime check determines whether that particular value meets the service contract.'),
    ],
    sources: [jdk, packages, typescript],
  }),
  lesson({
    id: 'upgrade-the-java-runtime',
    title: 'Upgrade a Java fee service',
    summary: 'Check the same calculator on two Java versions, then test whether a replacement still returns the agreed fee.',
    minutes: 22,
    prerequisites: ['change-the-toolchain-safely', 'read-the-build-and-runtime', 'switch-behind-an-interface'],
    intuition: 'Harbour Workshop can trial Java 25 while its established artifact still targets Java 21. A developer also proposes replacing the rounding supplier.',
    concepts: [
      explanation('Trial the existing artifact before changing it', 'Record the earlier artifact, Java Development Kit (JDK), startup options, libraries and environment. Run the same artifact on the intended JDK first. Compare startup, the business fixtures and integration cases for locale, time, transport and file handling where the application relies on them. Update build plugins, drivers or other libraries in attributable steps. The JDK tool `jdeps` can surface class-file dependencies and uses of internal Java interfaces. Runtime-only dependencies still need observations.'),
      explanation('Compile for an explicit minimum', 'When recompiling for a supported earlier Java release, `javac --release 21` targets the Java 21 language rules, class file version and supported platform interfaces. Verify third-party libraries and loader wiring separately. Keep the earlier artifact and the build instructions available for the practiced recovery path. Verify JVM (Java virtual machine) options and required integrations using the exact deployment configuration.'),
      explanation('Keep the fee promise in one place', 'The interface method `String quote(String amount)` accepts exact decimal text and returns formatted text. Both suppliers implement it. The established supplier keeps the amount as integer thousandths until it rounds to cents. The replacement uses a decimal library. Java’s `BigDecimal` constructs an exact decimal from a string here. Scale 2 means two decimal places. `HALF_UP` chooses the nearest value and rounds a tie away from zero. The case accepts one to six digits before the decimal point and up to three decimal digits. Every accepted value is non-negative, so a half-cent tie rounds upward. With `HALF_EVEN`, a tie chooses the neighbour whose last retained digit is even. Neither runtime trial authorises a rounding-policy change.'),
      explanation('Check against expected fees', 'The case in [Course sources](#course/software-modernization/sources) embeds nine expected values, supplied by the workshop policy and checked against the characterised baseline. It checks text formatting and rejection as well as arithmetic. The modes isolate the earlier supplier, a divergent proposal and the corrected supplier. Check input format at the outer boundary. Feed the validated text to each supplier. The expected values are literals independent of both rounding methods.'),
    ],
    examples: [
      explanation('Run the baseline before trying the replacement', 'From the Fieldbook checkout, point `JDK21` and `JDK25` at installed JDK home directories. Compile once for 21 and reuse the class files in the execution comparisons.\n\n```sh\nclasses=$(mktemp -d)\n"$JDK21/bin/javac" --release 21 -d "$classes" src/courses/software-modernization/cases/FeeQuote.java\n"$JDK21/bin/java" -cp "$classes" FeeQuote baseline\n"$JDK25/bin/java" -cp "$classes" FeeQuote baseline\n"$JDK25/bin/java" -cp "$classes" FeeQuote divergent\n"$JDK25/bin/java" -cp "$classes" FeeQuote matching\n```\n\nThe two baseline runs should match all nine cases. The established supplier adds 5 to the fractional 345 thousandths and divides by 10 with integer division, giving 35 cents alongside the 12 whole units. This carries across the unit boundary when the fractional part is 999 thousandths. The divergent supplier reports expected `12.35`, observed `12.34` and exits with status 1. It rounds `12.345` to the lower neighbour because that leaves 4 as the last digit. The corrected case again passes all nine. Keep the earlier supplier active until the independent fee rule and the rest of the release criteria pass.'),
    ],
    questions: [
      practice('The existing Java 21 artifact passes on Java 25. A rebuilt artifact on Java 25 changes only receipt formatting. Which comparison narrows the problem?', 'Compare original and rebuilt artifacts on the same Java 25 environment using the same receipt fixtures. Inspect build output, resource encoding and changed libraries or configuration. The runtime-only result established evidence for the original artifact.'),
      practice('For input 12.355, both HALF_UP and HALF_EVEN give 12.36. Why keep 12.345 in the gate?', 'At 12.355 the upper neighbour has the even digit 6, so both policies choose it. At 12.345 the lower neighbour has the even digit 4, so the policies visibly disagree.'),
    ],
    sources: [jdk, decimal, rounding],
  }),
  lesson({
    id: 'migrate-javascript-to-typescript',
    title: 'Migrate a loan desk to TypeScript',
    summary: 'Add type checking to one module and confirm that it still reads incoming notice choices the same way.',
    minutes: 22,
    prerequisites: ['read-the-build-and-runtime', 'characterise-before-change', 'evolve-api-contracts'],
    intuition: 'The loan desk reads a notice policy out of a payload. A TypeScript proposal passes the compiler and quietly changes a valid zero to seven days.',
    concepts: [
      explanation('Start with a mixed project', 'JavaScript (JS) can coexist with TypeScript (TS). With `allowJs`, the TypeScript compiler can include existing JavaScript files alongside TypeScript. `checkJs` requests type diagnostics in JavaScript files. Use `noEmit` for a checking stage that produces no output, or put emitted files in a separate directory when the build needs them. Pin the compiler and test tools. Strict checking can be adopted in coherent boundaries before moving the rest of the app.'),
      explanation('Narrow data where it arrives', 'Treat input as `unknown` until you check what it contains. After a test such as `typeof days === "number"`, the type checker can treat the value as a number on that branch. This is **narrowing**. The case first requires a non-null object that is not an array. It then separately accepts absence or null, an integer from 0 to 30 days, and the invalid result. The result type `number | "invalid"` permits either a numeric notice period or the explicit error marker.'),
      explanation('Keep the earlier meaning through the refactor', 'The operator `??` selects its right operand when the left is null or undefined. Checking `days || 7` also selects 7 for the valid value zero because zero is false in a Boolean test. Both expressions can satisfy the result type. Keep exact business fixtures and check the meaning independently of how cleanly the types compile.'),
      explanation('Keep source conversion separate from deployment', 'The source migration in this case covers one policy module. The consumer retains the previously defined response shape and the same write owner for actual renewals. A mixed build can prove source compatibility first. The running frontend still needs representative saved links, screen focus and repeat-save cases from the previous unit.'),
    ],
    examples: [
      explanation('Trace the failing payload', 'For `{"noticeDays":0}`, the JavaScript baseline sees the field, confirms it is an integer in range, and returns 0. The TypeScript candidate’s validator passes the same 0 to its default expression. With `||` the output is 7. With `??` it is 0. A string `"0"` is rejected by either version before the default, and null takes the seven-day default. Review the executable case in [Course sources](#course/software-modernization/sources).'),
      explanation('Compare outputs after checking types', 'The example uses the repository’s pinned TypeScript compiler and Node 24 or later for local execution of this TypeScript module. Node strips the erasable type syntax it uses. The separate compiler command performs the type checks. Run these commands from the checkout. The middle comparison exits 1 even after type checking succeeds.\n\n```sh\nnpx --no-install tsc --ignoreConfig --noEmit --strict --allowJs --checkJs --module nodenext --target es2024 src/courses/software-modernization/cases/notice-baseline.cjs src/courses/software-modernization/cases/notice-candidate.ts\nnode src/courses/software-modernization/cases/notice-check.mjs baseline\nnode src/courses/software-modernization/cases/notice-check.mjs divergent\nnode src/courses/software-modernization/cases/notice-check.mjs matching\n```\n\nThe baseline and matching modes each match all ten independently keyed fixtures. The divergent mode fails the exact-zero case. This process checks the policy function. It does not exercise a browser or perform any loan writes.'),
    ],
    questions: [
      practice('A developer replaces runtime checking with a TypeScript declaration that noticeDays is a number. What case challenges that change at a web boundary?', 'Send the synthetic payload with noticeDays set to the string "0". The declaration alone gives no runtime result for that JSON value. The agreed boundary rejects it.'),
      practice('The new module passes an absent-field fixture. Which two inputs would you keep to challenge the defaulting change and the upper range?', 'Use explicit integer 0 to detect truthiness defaulting and integer 31 to check rejection beyond the upper inclusive bound of 30. Keep the value 30 as its adjacent accepted example.'),
    ],
    sources: [typescript, checkJs, nullish, nodeTypes, packages],
  }),
  lesson({
    id: 'upgrade-node-module-boundaries',
    title: 'Upgrade the Node.js module boundary',
    summary: 'Check that both the old job and the new notice runner can still load the package after the Node.js upgrade.',
    minutes: 15,
    prerequisites: ['read-the-build-and-runtime', 'migrate-javascript-to-typescript'],
    intuition: 'A package still has an older job that loads it with require. A new notice runner uses import. Both need working entry points during the transition.',
    concepts: [
      explanation('List importers and the deployed runtime', 'CommonJS uses constructs such as `require` and `module.exports`. An ECMAScript module (ES module) uses `import` and `export`. Node.js recognises `.cjs` as CommonJS and `.mjs` as an ES module. The nearest package’s `type` field sets how its ordinary `.js` files are interpreted when explicit. Inventory entry scripts, test runners, worker processes, deep import paths and any dependencies compiled for a particular runtime.'),
      explanation('Keep both old and new consumers in the matrix', 'Keep a file that old CommonJS callers can load while you add a file for ECMAScript module callers. A Node.js ES module can use a default import for a CommonJS module’s exported value. Verify import resolution using the actual runtime and built package. Adding package `exports` can make paths inaccessible if only the root entry is declared. Include entry points that are intentionally supported and migrate users of other paths before enforcing a reduced surface.'),
      explanation('Separate runtime, dependencies and loader changes', 'Try the earlier package on the target runtime with its previously locked dependencies. Next test the selected dependency updates and the changed entry point. Check startup, error paths and production build output outside the development bundler. Confirm that any earlier supported entry can still be used across the recovery window.'),
    ],
    examples: [
      explanation('Keep the baseline boundary explicit', 'The notice harness `notice-check.mjs` is an ES module and imports the default exported object from `notice-baseline.cjs`. It calls the object’s `noticeDays` method. It imports the typed module separately. Run the baseline, divergent and matching modes on each supported Node version after type checking. A module loader error means the cases were not run, so the gate has missing results.'),
    ],
    questions: [
      practice('A consumer imports workshop-notice/rules and a new exports map publishes only ".". What would you verify before release?', 'Check whether the subpath was supported. Exercise the actual packaged consumer import. Keep a compatible subpath if it is still promised or migrate that consumer before the path is withdrawn.'),
      practice('The test runner transpiles the package successfully. What does a runtime-only rehearsal add?', 'It runs the deployed artifact with the target loader and dependency versions, and exercises the actual entry points. A bundler or test runner may resolve files differently from the service runtime.'),
    ],
    sources: [packages, typescript, sei('chapters 7 and 14')],
  }),
];
