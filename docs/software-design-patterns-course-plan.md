# Software Design Patterns course plan

## Audience and scope

Software developers and technical leads who can follow a constructor, field and interface method in Java or a typed function, object field and method call in TypeScript, and read an assertion in their chosen language. Either language is sufficient for the core exercises. Readers can use the worked traces and lab results without installing a second toolchain. The shared textbook scope is GoF object design and Fowler's application patterns, supplemented by public language and framework references. OpenSky is synthetic civil atmospheric monitoring. The modular diagram editor provides a second case for object and frontend collaboration. All examples use international English and SI units where relevant. Editor positions use abstract editor units. The course brief's source defaults were replaced by the supplied preflight inventory plus the sources below. The review checkpoint is off. No subject is excluded for safety.

This course teaches object and component contracts, state ownership and variation. The architecture course owns service decomposition, deployment, process isolation and system-wide trade-offs. Students can enter any lesson using its direct route. Integration supplies optional preparation links from batch 05.

The estimate is 458 minutes, comprising 298 minutes in 16 lessons, 30 minutes across six unit reviews and 130 minutes for the capstone and its diagnostic. Individual estimates cover the narrative, worked example, check and lab where present.

## Sources

Public material consulted on 3 December 2026. Titles and section names identify the cited scope. No quotation or source code is used. Lesson examples, data and figures are original.

| ID | Citation and consulted sections | Access |
| --- | --- | --- |
| PAT-01 | Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides. *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley, first edition, published 1994, copyright 1995. Chs. 1–6, especially the family chapters and named entries. | [Publisher TOC, preface and linked excerpts](https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610). Full text is commercial. |
| PAT-02 | Martin Fowler with Dave Rice, Matthew Foemmel, Edward Hieatt, Robert Mee and Randy Stafford. *Patterns of Enterprise Application Architecture*. Addison-Wesley, 2002. Domain Logic, Data Source, Object-Relational Behavioral and Metadata Mapping, Web Presentation and Distribution. | [Book overview](https://martinfowler.com/books/eaa.html) and [author's public entry catalogue](https://martinfowler.com/eaaCatalog/). |
| PAT-03 | Martin Fowler. *Refactoring: Improving the Design of Existing Code*. Addison-Wesley, second edition, 2018. Ch. 3, Bad Smells in Code, and catalogue entries Extract Function and Replace Conditional with Polymorphism. | [Book and sample](https://martinfowler.com/books/refactoring.html), [public catalogue](https://refactoring.com/catalog/) and [Anemic Domain Model](https://martinfowler.com/bliki/AnemicDomainModel.html). |
| PAT-04 | Joshua Bloch. *Effective Java*. Addison-Wesley, third edition, copyright 2018. Items 1–3 (static factories, builders, singleton), 18 (composition) and 42–44 (lambdas and functional interfaces). | [Publisher table of contents](https://www.informit.com/store/effective-java-9780134685991). Full text is commercial. |
| PAT-05 | Microsoft. *TypeScript Handbook*, Type Compatibility and Narrowing, including Discriminated Unions and Exhaustiveness Checking. *TypeScript 6.0 Release Notes*, Simple Default Changes. | [Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html), [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) and [Release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html). |
| PAT-06 | Lydia Hallie and Addy Osmani, *Patterns.dev*, React Patterns, Compound Pattern. | [Compound Pattern](https://www.patterns.dev/react/compound-pattern/). |
| PAT-07 | John Ousterhout. *A Philosophy of Software Design*. Yaknyam Press, second edition, 2021. Chs. 4–6, module depth and information hiding. | [Author's overview and linked extract](https://web.stanford.edu/~ouster/cgi-bin/book.php). Full text is commercial. |
| PAT-08 | Martin Fowler. *Inversion of Control Containers and the Dependency Injection Pattern*, 2004. Inversion of Control, Constructor Injection, Service Locator and Separating Configuration from Use. | [Author's article](https://martinfowler.com/articles/injection.html). |
| PAT-09 | Barbara Liskov and Jeannette M. Wing. *A Behavioral Notion of Subtyping*. ACM TOPLAS 16(6), 1811–1841, 1994. §§1–3, subtype specifications, invariants and history. | [Paper](https://www.cs.tufts.edu/~nr/cs257/archive/barbara-liskov/behavioral-subtyping.pdf). |
| PAT-10 | Oracle. *Java Platform, Standard Edition 21 Language Updates*. Pattern Matching for switch Expressions and Statements, including Type Coverage in switch. | [Java 21 language guide](https://docs.oracle.com/en/java/javase/21/language/pattern-matching-switch.html). |
| PAT-11 | React team. *React Learn*. Sharing State Between Components and Extracting State Logic into a Reducer. | [State ownership](https://react.dev/learn/sharing-state-between-components) and [reducers](https://react.dev/learn/extracting-state-logic-into-a-reducer). |
| PAT-12 | Microsoft. *Enterprise Application Patterns Using .NET MAUI*, Model–View–ViewModel chapter, The MVVM Pattern. | [Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm). |
| PAT-13 | Object Management Group. *Unified Modeling Language*, formal/17-12-05, version 2.5.1, 2017. §§7, 9, 11 and 17 for dependency, classifiers, association and interactions. | [UML specification](https://www.omg.org/spec/UML/2.5.1/). |
| PAT-14 | Robert C. Martin. *Solid Relevance*, 2020. Discussion of all five SOLID principles. | [Author's article](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html). |

## Coverage map

### GoF chapters and catalogue

| Topic | Source and section | Destination |
| --- | --- | --- |
| Introduction, interfaces, inheritance, composition and reuse | PAT-01 Ch. 1 | `pat-coupling-cohesion-deep-modules`, `pat-composition-over-inheritance`, `pat-selection-tradeoffs-adrs` |
| Document-editor case study | PAT-01 Ch. 2 | Original parallel editor examples in `pat-structural-decorator-composite`, `pat-behavioral-strategy-command`, `pat-behavioral-observer-state`, `pat-functional-alternatives-adts` and the capstone |
| Abstract Factory | PAT-01 Ch. 3 | `pat-creational-patterns-modern` |
| Builder | PAT-01 Ch. 3, PAT-04 Item 2 | `pat-creational-patterns-modern` |
| Factory Method | PAT-01 Ch. 3, PAT-04 Item 1 for the contrasting static factory idiom | `pat-creational-patterns-modern` |
| Prototype | PAT-01 Ch. 3 | `pat-creational-patterns-modern` |
| Singleton | PAT-01 Ch. 3, PAT-04 Item 3 | `pat-creational-patterns-modern` |
| Adapter | PAT-01 Ch. 4 | `pat-structural-adapter-facade-proxy`, `pat-extensible-plugin-architectures` |
| Bridge | PAT-01 Ch. 4 | `pat-structural-decorator-composite` |
| Composite | PAT-01 Ch. 4 | `pat-structural-decorator-composite` |
| Decorator | PAT-01 Ch. 4 | `pat-structural-decorator-composite`, `pat-structural-adapter-facade-proxy` lab comparison |
| Facade | PAT-01 Ch. 4 | `pat-structural-adapter-facade-proxy` |
| Flyweight | PAT-01 Ch. 4 | `pat-structural-decorator-composite` |
| Proxy | PAT-01 Ch. 4 | `pat-structural-adapter-facade-proxy` |
| Chain of Responsibility | PAT-01 Ch. 5 | `pat-behavioral-strategy-command` |
| Command | PAT-01 Ch. 5 | `pat-behavioral-strategy-command`, capstone |
| Interpreter | PAT-01 Ch. 5 | `pat-functional-alternatives-adts` |
| Iterator | PAT-01 Ch. 5 | `pat-behavioral-observer-state` |
| Mediator | PAT-01 Ch. 5 | `pat-behavioral-observer-state` |
| Memento | PAT-01 Ch. 5 | `pat-behavioral-strategy-command`, capstone |
| Observer | PAT-01 Ch. 5 | `pat-behavioral-observer-state` |
| State | PAT-01 Ch. 5 | `pat-behavioral-observer-state`, `pat-frontend-component-patterns` reducer alternative |
| Strategy | PAT-01 Ch. 5, PAT-04 Items 42–44 | `pat-behavioral-strategy-command`, `pat-refactoring-toward-patterns`, `pat-extensible-plugin-architectures` |
| Template Method | PAT-01 Ch. 5 | `pat-behavioral-observer-state` |
| Visitor | PAT-01 Ch. 5 | `pat-functional-alternatives-adts`, `pat-selection-tradeoffs-adrs` |
| Conclusion, pattern evolution and application | PAT-01 Ch. 6 | `pat-selection-tradeoffs-adrs` |
| Glossary and notation | PAT-01 Apps. A–B, PAT-13 §§7, 9, 11, 17 | Course glossary, reference and figures in `pat-composition-over-inheritance`, `pat-structural-decorator-composite` and `pat-behavioral-observer-state` |
| Foundation classes | PAT-01 App. C | Deferred. Examples use Java and TypeScript collections and callables. |
| Bibliography and index | PAT-01 back matter | Course bibliography and searchable reference |

### Enterprise catalogue cross-check

| Topic | Source and catalogue area | Destination |
| --- | --- | --- |
| Domain Model and Service Layer | PAT-02 Domain Logic | `pat-enterprise-data-boundaries` |
| Transaction Script and Table Module | PAT-02 Domain Logic | Deferred as named enterprise patterns. Purpose-built application operations are introduced in `pat-enterprise-data-boundaries`. |
| Data Mapper | PAT-02 Data Source Architecture | `pat-enterprise-data-boundaries` |
| Active Record, Table Data Gateway and Row Data Gateway | PAT-02 Data Source Architecture | Deferred. Compare full persistence styles after transaction and mapping fundamentals. |
| Unit of Work | PAT-02 Object-Relational Behavioral | `pat-enterprise-data-boundaries` |
| Identity Map and Lazy Load | PAT-02 Object-Relational Behavioral | Deferred. The local lazy-access intent is covered in `pat-structural-adapter-facade-proxy`. |
| Identity Field, Foreign Key Mapping, Association Table Mapping, Dependent Mapping, Embedded Value, Serialized LOB and Inheritance Mappers (Single, Class and Concrete Table Inheritance) | PAT-02 Object-Relational Structural | Deferred to data mapping and schema design scope. This course only introduces domain and row translation. |
| Repository | PAT-02 Object-Relational Metadata Mapping | `pat-enterprise-data-boundaries` |
| Metadata Mapping and Query Object | PAT-02 Object-Relational Metadata Mapping | Deferred as implementation techniques for the persistence adapter. |
| Model View Controller | PAT-02 Web Presentation | `pat-frontend-component-patterns` |
| Page Controller, Front Controller, Template View, Transform View, Two Step View and Application Controller | PAT-02 Web Presentation | Deferred. Request routing and rendering framework design are beyond the component/state scope. |
| Data Transfer Object | PAT-02 Distribution | `pat-enterprise-data-boundaries`, `pat-extensible-plugin-architectures` |
| Remote Facade | PAT-02 Distribution | Deferred to system boundary design. The local facade is covered in `pat-structural-adapter-facade-proxy`. |
| Optimistic Offline Lock, Pessimistic Offline Lock, Coarse-Grained Lock and Implicit Lock | PAT-02 Offline Concurrency | Deferred to transaction and concurrency scope. |
| Client, Server and Database Session State | PAT-02 Session State | Deferred to the architecture course's state and deployment scope. |
| Gateway, Mapper, Layer Supertype, Separated Interface, Registry, Value Object, Money, Special Case, Plugin, Service Stub and Record Set | PAT-02 Base Patterns | Registry and Plugin appear in `pat-extensible-plugin-architectures`, Mapper in `pat-enterprise-data-boundaries`, service replacement in `pat-dependency-injection-ioc`. Remaining patterns are deferred because they have no further prerequisite role in the two cases. |

### Remaining batch 05 topics

| Topic | Source | Destination |
| --- | --- | --- |
| Abstraction, encapsulation, cohesion, coupling and module depth | PAT-01 Ch. 1, PAT-07 Chs. 4–6 | `pat-coupling-cohesion-deep-modules` |
| SOLID, behavioural subtyping and over-abstraction | PAT-14, PAT-01 Ch. 1, PAT-07 Chs. 4–5, PAT-09 §§1–3 | `pat-solid-principles-tradeoffs` |
| Composition, delegation, nominal and structural typing | PAT-01 Ch. 1, PAT-04 Item 18, PAT-05 Compatibility | `pat-composition-over-inheritance` |
| Plain-code DI, IoC, testing seams, service locator and lifetimes | PAT-08, PAT-01 Ch. 1 | `pat-dependency-injection-ioc` |
| Java sealed records and exhaustive switches, TypeScript unions and functions | PAT-04 Items 42–44, PAT-05 Narrowing, PAT-10 | `pat-functional-alternatives-adts` |
| MVVM, compound and headless components, providers, controlled state, reducers | PAT-06, PAT-11, PAT-12, PAT-05 Narrowing | `pat-frontend-component-patterns` |
| Smells, incremental refactoring and characterisation | PAT-03 Ch. 3 and catalogue, PAT-07 | `pat-code-smells-antipatterns`, `pat-refactoring-toward-patterns` |
| Pattern combinations, selection and an object-design decision record | PAT-01 Ch. 6, PAT-03, PAT-07, PAT-08 | `pat-extensible-plugin-architectures`, `pat-selection-tradeoffs-adrs`, capstone |

## Outline

Prerequisites below are lesson IDs with the common `pat-` prefix omitted. Empty means the course entry background suffices.

| Group and unit | Lesson ID | Study time | Prerequisites | Media |
| --- | --- | --- | --- | --- |
| Foundations · Modularity and design principles | `pat-coupling-cohesion-deep-modules` | 15 min | — | 3 drawings |
| | `pat-solid-principles-tradeoffs` | 17 min | coupling-cohesion-deep-modules | 3 drawings |
| | `pat-composition-over-inheritance` | 17 min | solid-principles-tradeoffs | 4 drawings, lab `snap-rules` |
| Foundations · Inversion of control and construction | `pat-dependency-injection-ioc` | 15 min | composition-over-inheritance | 3 drawings, lab `injected-clock` |
| | `pat-creational-patterns-modern` | 19 min | dependency-injection-ioc | 4 drawings |
| Applied patterns · Structural and behavioural design | `pat-structural-adapter-facade-proxy` | 18 min | composition-over-inheritance | 3 drawings, lab `lab-pat-01` |
| | `pat-structural-decorator-composite` | 22 min | structural-adapter-facade-proxy | 4 drawings, lab `wrapper-order` |
| | `pat-behavioral-strategy-command` | 20 min | composition-over-inheritance | 3 drawings, lab `lab-pat-02` |
| | `pat-behavioral-observer-state` | 21 min | behavioral-strategy-command | 5 drawings, lab `connection-modes` |
| Applied patterns · Functional, data and presentation boundaries | `pat-functional-alternatives-adts` | 20 min | composition-over-inheritance, behavioral-observer-state, creational-patterns-modern | 3 drawings |
| | `pat-enterprise-data-boundaries` | 21 min | dependency-injection-ioc, structural-adapter-facade-proxy | 4 drawings, lab `commit-boundary` |
| | `pat-frontend-component-patterns` | 19 min | composition-over-inheritance, behavioral-observer-state | 3 drawings, lab `station-selection` |
| Evolution and trade-offs · Refactoring and code smells | `pat-code-smells-antipatterns` | 15 min | enterprise-data-boundaries | 3 drawings |
| | `pat-refactoring-toward-patterns` | 21 min | code-smells-antipatterns, behavioral-strategy-command | 3 drawings, lab `lab-pat-03` |
| Evolution and trade-offs · Extension and pattern selection | `pat-extensible-plugin-architectures` | 22 min | functional-alternatives-adts, enterprise-data-boundaries, refactoring-toward-patterns | 3 drawings, lab `packet-registry` |
| | `pat-selection-tradeoffs-adrs` | 16 min | extensible-plugin-architectures, frontend-component-patterns | 3 drawings |

Each unit has a scenario review with two scored questions. The project capstone has eight diagnostic questions plus four implementation and design tasks with five self-review criteria. The diagnostic score measures only the closed questions.

## Labs and assumptions

The labs are in `labs/WrapperLabs.jsx`, `EditorLabs.jsx`, `ServiceLabs.jsx` and `ChangeLabs.jsx`. Their results come from pure functions in the model files and from the two TypeScript examples, which the Node tests check over the control settings.

| Manifest key and lesson | Opens at | Controls and expected evidence | Scope and limits |
| --- | --- | --- | --- |
| `snap-rules`, `pat-composition-over-inheritance` | Note, grid rule, dragged to 13 | Shape, rule and position. 13 lands on 10, 12 or 13. Each shape keeps its own rule and position. | One direction. Grid step 10, guide at 12 with a reach of 5 editor units. |
| `injected-clock`, `pat-dependency-injection-ioc` | Real clock, first run after 58 s | Clock, first run and fixed time. All five runs pass up to a start at 56 s and all fail from 61 s. A fixed clock gives five equal results. | Five runs one second apart, limit 60 s inclusive. |
| `lab-pat-01` (LAB-PAT-01), `pat-structural-adapter-facade-proxy` | Old sensor with a Proxy | Need and wrapper, with the calls step by step. One wrapper fits each need. | Four single-purpose wrappers. 183 tenths yields 18.3 °C. The drawing shows order, not duration. |
| `wrapper-order`, `pat-structural-decorator-composite` | One failure, no pause, timer outside | Order, failures and pause. 13 ms outside, 5 + 8 ms inside. Pauses never appear in the inner log. | Fixed times of 5 ms and 8 ms, wrappers cost nothing. |
| `lab-pat-02` (LAB-PAT-02), `pat-behavioral-strategy-command` | x = 28, width 54, three edits | Move, resize, recolour, undo, redo or clear history. Undo twice, redo once, then move to 40 and observe an empty redo stack. | One shape, one editor, at most 20 edits. |
| `connection-modes`, `pat-behavioral-observer-state` | Open, cancel, late success, no check | Story, check of the attempt number, order of saving and telling. The check rejects the late answer. Without it, the last story is right only by luck. Telling first leaves the badge one mode behind. | One connection, one listener, fixed travel times. |
| `commit-boundary`, `pat-enterprise-data-boundaries` | One by one, second write fails | Two commits or one transaction, failure, and a reading from second 120 or 105. Only the transaction keeps history and latest in agreement at every step. | One writer. No model of how a database stores data. |
| `station-selection`, `pat-frontend-component-patterns` | One owner, Hill selected | Station, filter and design. One owner clears the hidden station. Two copies disagree. | Three fixed stations, no loading. |
| `lab-pat-03` (LAB-PAT-03), `pat-refactoring-toward-patterns` | Stage 0 | Four executable TypeScript stages with their code. All eight cases match at 1000 s. At 1001 s, three limit cases turn stale and one future case turns fresh. | Integer seconds on a synthetic clock. |
| `packet-registry`, `pat-extensible-plugin-architectures` | Two bytes, binary/v1 installed | Seven packets, installed formats and a duplicate key. The answers are accepted, invalid, unsupported or a refused startup. | Runs `examples/telemetry.ts` with trusted decoders. |

### Visual direction

Figures and labs follow the [Fieldbook design language](visualization-design-language.md). One meaning per colour holds in the whole course and is recorded in `parts.jsx`. The figures show calls, stored values and edits at work in OpenSky and the drawing editor. The `figures` folder holds the drawings and `content/diagrams.js` their titles and captions. The course has 56 drawings. All example data in them is invented.

## Handoff decisions and verification register

- Preserved the course ID, all 16 proposed lesson IDs and the 3-group, 6-unit sequence. Added MVC and MVVM inside the frontend lesson and the complete GoF catalogue within the family lessons. Used the preserved LAB-PAT identifiers in the plan and kebab-case manifest keys.
- Used a course estimate based on lesson and project work. The suggested 18–22-hour duration and timed cumulative examination were proposals. The shorter applied diagnostic supports the implementation capstone.
- LAB-PAT-01 uses native choice controls with call-flow feedback. LAB-PAT-03 uses four real TypeScript stages and counts observable fixture matches. It describes relocated code dependencies directly. The proposed fixed estimates of cyclomatic complexity and coupling would need a separate whole-program measurement definition. The Java example checks clock injection and closed variants on the JDK.
- VER-04. The TypeScript 6.0 release notes say strict mode is enabled by default, module defaults to esnext, and the target default floats with the supported ECMAScript version, currently es2025 for that release. The explicit verification command pins TypeScript 6.0.3, strict mode, NodeNext modules and ES2022 target. Vite compiles the lab and the Node suite uses its TypeScript transform to execute the same examples on the supported Node versions. The material does not depend on defaults or TypeScript 7.
- Java uses JDK 21, including records that implement a sealed interface and exhaustive pattern matching for switch. Java 25-specific APIs, a dynamic loader and framework-specific DI containers are outside the executable coverage.

## Runnable examples and review evidence

From the checkout root, with JDK 21 and the Node version and dependencies in the Fieldbook README:

```sh
java src/courses/software-design-patterns/examples/PatternExamples.java
npx --yes --package typescript@6.0.3 tsc --strict --module nodenext --target es2022 --noEmit src/courses/software-design-patterns/examples/freshness.ts src/courses/software-design-patterns/examples/telemetry.ts
node --test test/software-design-patterns.test.js
```

The Java program checks age at and beyond its 60 s limit, one future instant and both closed node variants. The TypeScript examples cover four stages of extraction and assembly and the three simulated decoder formats. The Node suite checks the actual stage outcomes, exact history, bounded history, selection consistency, decoder outputs and catalogue routes. The labs are finite teaching models. Database adapters, concurrency guarantees and third-party extension isolation require separate verification.

Author validation on 3 December 2026 passed five Java fixture checks with OpenJDK 21.0.13.1, strict compilation with TypeScript 6.0.3, nine focused Node tests and all 225 Node tests on Node 20.19 and 26.14. The baseline production build passed. A separate Vite bundle using the course manifest as the entry compiled its figures, source view and all four labs before registry integration.

Radar depth calibration used the introductory echo/range lessons for progressive definitions and the pulse/complex-sampling lessons for worked cases that state assumptions. The course uses point-in-time and branch traces in place of equations. Scored answers were checked against the lesson contracts and deterministic fixture expectations during author review. An independent Codex Sol technical and instructional review on 3 December 2026 verified the Java and TypeScript fixtures, including agreement across 4,404 timestamp and channel combinations, and checked the diagrams, boundary conditions and scored items. Integration removed recurring answer positions, linked the unit scenarios across lessons, corrected the plug-in validation flow, and added worked Visitor and headless picker examples. The refactoring example states its exact values and snapping rule. TypeScript mixin composition and Partial-based configuration are deferred. Human subject-matter expert approval is pending.

The course expectations revision carries editor movement from delegation into a closed-variant function and Visitor, diagrams the ownership of selection state, and traces one temperature through a commit decision. The example TypeScript and Java snippets compiled and reproduced the grid and free-move outcomes. All nine focused Node checks passed. [Issue #56](https://github.com/smartalex32/Fieldbook/issues/56)

### Plain-language revision · 7 December 2026

Revised all 16 lessons in order. The examples still use the weather app and drawing editor, and either Java or TypeScript is enough to follow the code. The revision explains the problem and how the pattern works before describing its trade-offs. Assessment questions still test the same outcomes and use the same answer keys.

- An independent GPT-6.2 Sol technical review checked all 23 classic pattern definitions, seven figures and four lab models. Nine focused Node tests and five Java fixture checks passed. The reviewer also ran the displayed Java and TypeScript movement examples and verified the stated positions and unchanged text or width. The revision now describes exactly which function the first refactoring step extracts and how the lab clock differs from the app clock.
- An independent GPT-6.2 Sol instructional review checked definitions, examples, order and practice across all 16 lessons. The revision labels the two Visitor lesson code examples by language, clarifies the snapping and undo questions, and adds a worked decision-record exercise to the final lesson. Human subject-matter expert approval is pending.
- Drawings, labs and reading order. Claude Opus 5.6 (author), 25 December 2026. Rebuilt the figures and the four labs, added six labs, an everyday opening for each lesson and definitions at first use. Every drawing and lab was inspected at phone and desktop widths. Human subject-matter expert approval is pending.

## Future candidates

- Tactical Domain-Driven Design aggregates, Command Query Responsibility Segregation and Event Sourcing. Each requires separate study of state ownership and persistence semantics.
- Full enterprise persistence catalogue and request-controller variants. See the catalogue rows above for destinations.
- Framework container lifetimes, structured plug-in loading and asynchronous UI state. The deterministic examples are sufficient for the course's object and component contracts.

## Excluded topics

No safety exclusions. Deployment topology, untrusted extension isolation and storage-engine implementation are covered by the adjacent architecture and database scopes.
