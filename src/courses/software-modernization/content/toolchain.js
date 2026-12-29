import { lesson, reading, explanation, practice } from './lesson.js';
import { sei, jdk, decimal, rounding, typescript, checkJs, nullish, nodeTypes, packages } from './sources.js';

export const toolchain = [
  reading({
    id: 'change-the-toolchain-safely',
    title: 'Change the toolchain safely',
    summary: 'Explain how to check a tool update while keeping the user’s expected results fixed.',
    minutes: 5,
    prerequisites: ['compare-behaviour'],
    intuition: 'Your cake turns out flat. This time you used a new oven and also a new flour. Which one was it? If you had changed only one of them, you would know.\n\nThe workshop needs a newer Java and wants a new library for its fees. The fees must stay exactly the same.',
    figureAfter: 'Separate two reasons for change',
    conceptFigures: {
      'Keep the business fixtures constant': 'fixed-examples',
    },
    concepts: [
      explanation('Separate two reasons for change', 'The **toolchain** is everything that turns source code into a tested, delivered program: compiler, test tools and libraries. The **runtime** is the software that runs the finished program, such as Java or Node.js.\n\nA new version of any of them can change how code is read, what is built, which library is picked or how a default behaves. Change one thing, test, and then change the next. A difference then has one likely cause.'),
      explanation('Keep the business fixtures constant', 'Your agreed examples, such as the fee of exactly half a cent and the notice of zero days, are the fixed point. Do not touch them while you change the tools. Run them on the old version, change one tool and run them again.\n\n“It starts” is not enough. A program can start without an error and still print a date differently or load another library.'),
    ],
    sources: [jdk, typescript, sei('chapters 7 and 14')],
  }),
  reading({
    id: 'read-the-build-and-runtime',
    title: 'Read the build and runtime boundary',
    summary: 'Trace a source file through checking, compilation, packaging and execution.',
    minutes: 7,
    prerequisites: ['change-the-toolchain-safely'],
    intuition: 'A cake recipe, the cake and the person who serves it are three different things. If the cake tastes wrong, you have to know which recipe was used, which cake is on the table and who added the salt.\n\nA wrong fee raises the same questions about the source file, the built file and the Java that runs it.',
    figureAfter: 'Follow source to a deliverable',
    conceptFigures: {
      'Follow the artifact into a runtime': 'two-javas',
      'Treat inventory as partial evidence': 'declared-or-loaded',
    },
    concepts: [
      explanation('Follow source to a deliverable', 'People write **source code**. A **compiler** turns it into another form. For Java that form is **bytecode**, instructions for a program called the Java virtual machine. The file that is built, tested and delivered is an **artifact**. A **library** is ready-made code that your program uses.\n\nA **type checker** reads the code before it runs and looks for values used in the wrong way. It cannot see the data that will arrive later.'),
      explanation('Follow the artifact into a runtime', 'The **Java Development Kit (JDK)** contains the compiler and also the runtime. Another computer may have a different Java and still run the same artifact. **Node.js** runs JavaScript outside a browser. Its **module system** is the set of rules by which one file finds and loads another.\n\nIf you compare two versions, write down for each of them: the language version, the build target, the libraries, the runtime and the settings that matter.'),
      explanation('Treat inventory as partial evidence', 'A package list says what a program should use. What it does use can differ, because a setting can pick a library by name while the program runs. Look inside the built package, then watch one ordinary request and see what is loaded.\n\nThe same caution applies to data. A type in the source code says that `noticeDays` is a number. A message in JavaScript Object Notation (JSON) can still bring a text. Only a check while the program runs can notice that.'),
    ],
    sources: [jdk, packages, typescript],
  }),
  lesson({
    id: 'upgrade-the-java-runtime',
    title: 'Upgrade a Java fee service',
    summary: 'Check the same calculator on two Java versions, then test whether a replacement still returns the agreed fee.',
    minutes: 22,
    prerequisites: ['change-the-toolchain-safely', 'read-the-build-and-runtime', 'switch-behind-an-interface'],
    intuition: 'A shop replaces its old till. The same basket should still cost the same, down to the last cent. If the two totals differ by one cent, ask which rule each till uses to round.\n\nThe workshop moves its fee program to a newer Java. Somebody also suggests a new calculator, and it rounds differently.',
    figureAfter: 'Keep the fee promise in one place',
    conceptFigures: {
      'Compile for an explicit minimum': 'compile-for-21',
      'Check against expected fees': 'independent-answers',
    },
    lab: 'rounding-cases',
    labPrompt: 'The amount is 12.345 and the two rules disagree. Move it by one thousandth in each direction. Then find the next amount at which the rules disagree again. Last, go back to 12.345 and read the amount as a binary number.',
    labModelNote: 'The lab uses the same exact arithmetic as the Java example. “Binary number” shows the value that a floating-point double really stores for the typed amount.',
    concepts: [
      explanation('Trial the existing artifact before changing it', 'Take the file that runs today and run it, unchanged, on the new Java. That is the cleanest first test, because only the runtime is different. Write down the file, the Development Kit (JDK), the start options and the libraries for both runs.\n\nThen compare the start, the agreed examples and everything that depends on language settings, time, networks or files. After that, update tools and libraries one by one. The tool `jdeps` lists what a class file needs, including internal parts of Java that programs should not use. It cannot see what is chosen only while the program runs.'),
      explanation('Compile for an explicit minimum', 'If the program has to keep running on an older Java, tell the compiler. `javac --release 21` accepts only the Java 21 language, offers only the Java 21 library and writes class files that Java 21 can read.\n\nThis covers your own code. Check the libraries you use as well. Keep the old artifact and its build instructions for the way back, and test with the start options of the real installation. These options control the **Java virtual machine (JVM)**, the program that runs the class files.'),
      explanation('Keep the fee promise in one place', 'The interface has one method, `String quote(String amount)`. An exact decimal text goes in, and a text with two decimals comes out. The old calculator counts in whole thousandths and rounds to cents at the end. The new one uses Java’s `BigDecimal`, which stores a decimal number exactly when it is created from text.\n\nThe agreed rule is `HALF_UP`: go to the nearest cent, and from exactly halfway go up. `HALF_EVEN` differs only at exactly halfway, where it picks the cent whose last digit is even. The examples accept one to six digits before the point and up to three after it, and no negative amounts. Neither a new Java nor a new library is a reason to change the rounding rule.'),
      explanation('Check against expected fees', 'The program in [Course sources](#course/software-modernization/sources) contains nine expected results. They come from the fee policy and were compared with the old version. They are written into the test as fixed texts, so no rounding code had a hand in them.\n\nThe program can run the old calculator, a new one with the wrong rounding rule and the corrected new one. It also checks that badly written amounts are refused.'),
    ],
    examples: [
      explanation('Run the baseline before trying the replacement', 'Go to the Fieldbook folder and set `JDK21` and `JDK25` to the folders of the two installed Java versions. Compile once for Java 21 and use the same class files in every run.\n\n```sh\nclasses=$(mktemp -d)\n"$JDK21/bin/javac" --release 21 -d "$classes" src/courses/software-modernization/cases/FeeQuote.java\n"$JDK21/bin/java" -cp "$classes" FeeQuote baseline\n"$JDK25/bin/java" -cp "$classes" FeeQuote baseline\n"$JDK25/bin/java" -cp "$classes" FeeQuote divergent\n"$JDK25/bin/java" -cp "$classes" FeeQuote matching\n```\n\nBoth baseline runs should match all nine cases. The old calculator takes the 345 thousandths, adds 5 and divides by 10, dropping any remainder. That gives 35 cents after the 12 whole units. With 999 thousandths, 1004 divided by 10 gives 100 with 4 left over. The 100 cents carry over into the next whole unit. The faulty new calculator returns `12.34` where `12.35` is expected, and the run ends with exit status 1. It rounds half to even, so it goes down to the 4. The corrected calculator passes all nine cases. Keep the old one in use until the new one has passed these fees and every other check for the release.'),
    ],
    questions: [
      practice('The old file passes on Java 25. After you build it again, only the look of the receipt has changed. Which comparison helps?', 'Run the old file and the new one on the same Java 25 with the same saved receipts. Changing to Java 25 left those receipts unchanged with the old file. Check what changed in the new build, including the build steps, the way letters are encoded, the libraries and the settings.'),
      practice('For 12.355 both rules, HALF_UP and HALF_EVEN, give 12.36. Why must 12.345 be among the required cases?', 'At 12.355 the upper cent ends in 6, which is even, so both rules go up. At 12.345 the lower cent ends in 4, which is even, so HALF_EVEN goes down and HALF_UP goes up. Of these two amounts, only 12.345 tells the rules apart.'),
    ],
    sources: [jdk, decimal, rounding],
  }),
  lesson({
    id: 'migrate-javascript-to-typescript',
    title: 'Migrate a loan desk to TypeScript',
    summary: 'Add type checking to one module and confirm that it still reads incoming notice choices the same way.',
    minutes: 22,
    prerequisites: ['read-the-build-and-runtime', 'characterise-before-change', 'evolve-api-contracts'],
    intuition: 'A spelling checker accepts “I will meet you at the bang”. Every word is spelled correctly. It is still the wrong word.\n\nA type checker has the same blind spot. It confirms that the notice period is a number. It does not know that the operator chose 0 and the program answers 7.',
    figureAfter: 'Keep the earlier meaning through the refactor',
    conceptFigures: {
      'Start with a mixed project': 'mixed-folder',
      'Narrow data where it arrives': 'narrowing-gates',
    },
    lab: 'default-operators',
    labPrompt: 'The operator chose 0 days, and the new code answers 7. Change the operator and look again. Try the other payloads with both operators and find out where they agree. Then switch the arrival check off and send the text "0".',
    labModelNote: 'The lab runs the two JavaScript operators on your selection. The agreed answers are the workshop policy from the earlier lessons.',
    concepts: [
      explanation('Start with a mixed project', '**TypeScript (TS)** is JavaScript (JS) with added notes about which kind of value goes where. A compiler checks these notes. Files of both kinds can live in one project, so you can convert one file at a time.\n\nThree settings help. `allowJs` lets the compiler read JavaScript files too. `checkJs` also reports problems in them. `noEmit` checks without writing any output. Fix the version of the compiler, so that a new version does not add new messages in the middle of the work.'),
      explanation('Narrow data where it arrives', 'Data from outside can be anything, so give it the type `unknown`. Then check it step by step. After `typeof days === "number"` the type checker knows that `days` is a number in that branch. This is called **narrowing**.\n\nThe workshop’s program first checks that it received an object. A missing or null notice period gets the default. A whole number from 0 to 30 is accepted. Everything else returns the word `"invalid"`. The result type `number | "invalid"` says that both outcomes are possible.'),
      explanation('Keep the earlier meaning through the refactor', 'JavaScript has two operators for a default value, and they look alike. `days ?? 7` uses 7 only if `days` is null or was never set. `days || 7` uses 7 for everything that counts as false, and 0 counts as false.\n\nBoth lines produce a number, so the type checker accepts both. Only an example with an explicit zero shows the difference. Keep your agreed examples while you convert the code.'),
      explanation('Keep source conversion separate from deployment', 'Converting one file to TypeScript is a change to the source. Releasing a new screen is a change for people. Do them separately. In this example only the notice rule is converted. The reply keeps its form, and the same program still stores the changes.\n\nWhen the new screen is released, test it as in the previous unit: saved links, keyboard focus and repeated saves.'),
    ],
    examples: [
      explanation('Follow the value that fails', 'The message is `{"noticeDays":0}`. The old JavaScript finds the field, sees a whole number in range and returns 0. The new TypeScript lets the same 0 through its check and then passes it to the default operator. With `||` the answer is 7. With `??` it is 0. The text `"0"` is refused by both versions before the default, and null gets seven days in both. You can read and run this case in [Course sources](#course/software-modernization/sources).'),
      explanation('Compare the answers after checking the types', 'You need Node.js 24 or later. It can run this TypeScript file directly, because it skips the type notes in it. The first command checks the types with the TypeScript compiler of this project. Run all four in the Fieldbook folder. The third one ends with exit status 1, although the type check has passed.\n\n```sh\nnpx --no-install tsc --ignoreConfig --noEmit --strict --allowJs --checkJs --module nodenext --target es2024 src/courses/software-modernization/cases/notice-baseline.cjs src/courses/software-modernization/cases/notice-candidate.ts\nnode src/courses/software-modernization/cases/notice-check.mjs baseline\nnode src/courses/software-modernization/cases/notice-check.mjs divergent\nnode src/courses/software-modernization/cases/notice-check.mjs matching\n```\n\nThe baseline and matching runs agree with all ten saved cases. The divergent run fails for the chosen zero. These commands test only the function that applies the policy. They do not open a browser or store a loan.'),
    ],
    questions: [
      practice('A developer removes the check on arrival and only declares in TypeScript that noticeDays is a number. Which message shows the problem?', 'Send an invented message with noticeDays set to the text "0". The declaration no longer exists when the program runs, so nothing stops the text. The agreed service refuses it.'),
      practice('The new module handles a missing field correctly. Which two values should you test next, one for the default and one for the upper limit?', 'Use 0, because an operator that replaces every false value would turn it into 7. Use 31, because it lies just above the limit of 30 and must be refused. Keep 30 as its accepted neighbour.'),
    ],
    sources: [typescript, checkJs, nullish, nodeTypes, packages],
  }),
  lesson({
    id: 'upgrade-node-module-boundaries',
    title: 'Upgrade the Node.js module boundary',
    summary: 'Check that both the old job and the new notice runner can still load the package after the Node.js upgrade.',
    minutes: 15,
    prerequisites: ['read-the-build-and-runtime', 'migrate-javascript-to-typescript'],
    intuition: 'A shop rebuilds its entrance and puts the new door on the side street. Regular customers still walk to the front, where there is now a wall.\n\nA package can do that to its users. An older workshop job loads it in the old way, and a new program loads it in the new way. Both need a door.',
    figureAfter: 'List importers and the deployed runtime',
    conceptFigures: {
      'Keep both old and new consumers in the matrix': 'exports-map',
      'Separate runtime, dependencies and loader changes': 'change-order',
    },
    lab: 'package-doors',
    labPrompt: 'All three callers can load the package. Now publish a map with only the main entrance and see who is locked out. Add the path "./rules" to the map. Then offer only an .mjs file and compare Node.js 18 with Node.js 24.',
    labModelNote: 'The lab follows the loading rules in the Node.js documentation for a package with one main file and one inner file. The files contain no top-level await, which require cannot load.',
    concepts: [
      explanation('List importers and the deployed runtime', 'JavaScript has two ways to load a file. **CommonJS** is the older one and uses `require` and `module.exports`. An **ECMAScript module (ES module)** uses `import` and `export`. Node.js treats a `.cjs` file as CommonJS and a `.mjs` file as an ES module. For a plain `.js` file the field `type` in the nearest package file decides.\n\nList everything that loads the package: start scripts, test tools, background jobs and programs that load a file from deep inside it. Also list libraries that were compiled for one Node.js version.'),
      explanation('Keep both old and new consumers in the matrix', 'You can offer both doors: a `.cjs` file for older callers and a `.mjs` file for new ones. An ES module can also load a CommonJS file and receives its exported value as the **default import**.\n\nThe field `exports` in the package file lists the paths that callers may use. As soon as it exists, every other path is closed, even if the file is still there. Before you add it, find out which paths people use. List those you want to support and help the others to move.'),
      explanation('Separate runtime, dependencies and loader changes', 'Go in three steps. First run the unchanged package, with the same library versions as before, on the new Node.js. Next update the libraries. Then add the new entrance.\n\nAfter each step start every caller, force an error once and test the package as it will be delivered. Tools on a developer’s computer often find files that the real service does not. Keep the old entrance as long as you may have to go back.'),
    ],
    examples: [
      explanation('Load the old file from a new module', 'The test program `notice-check.mjs` is an ES module. It imports `notice-baseline.cjs`, a CommonJS file, and receives its exported object as the default import. Then it calls `noticeDays` on that object. The typed module is imported separately. After the type check, run the baseline, divergent and matching modes on every Node.js version that you support. If a file cannot be loaded, the cases did not run. That counts as missing results and not as a pass.'),
    ],
    questions: [
      practice('A program imports workshop-notice/rules. The new exports map lists only ".". What should you check before the release?', 'Find out whether callers were allowed to use that path. Install the finished package and run the real import. If the path is still promised, add it to the map. If not, help the caller to move before the path closes.'),
      practice('The test tool translates the TypeScript and loads the package without an error. Why run the finished package on the real Node.js as well?', 'A test tool can find files in other ways than Node.js does. Only a run of the finished package, with the real libraries and through each entrance, shows that the service can load it.'),
    ],
    sources: [packages, typescript, sei('chapters 7 and 14')],
  }),
];
