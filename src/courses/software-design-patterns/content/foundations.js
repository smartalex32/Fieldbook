import { depth, gof, injection, java, solid, substitution, ts, uml } from './sources.js';

export const designPrinciples = [
  {
    id: 'pat-coupling-cohesion-deep-modules',
    title: 'Abstraction, cohesion and deep modules',
    minutes: 15,
    summary: 'Evaluate a boundary by what callers need to know and what must change together.',
    outcome: 'Choose a boundary that keeps the rules for an operation in one place.',
    intuition: 'Three views in OpenSky, a synthetic civil atmospheric monitoring workspace, each find the newest observation for a station. When timestamps tie, the views pick different readings. Where should that rule live?',
    figureAfter: 'How much does the caller need to know?',
    concepts: [
      {
        title: 'Put rules behind one operation',
        text: `An **abstraction** gives callers a useful concept with a contract. For example, \`latestFor(stationId)\` promises the latest accepted observation or an empty result. A contract includes inputs, results, failure behaviour and any effects a caller can observe.

**Encapsulation** gives a module control over how its data changes. **Information hiding** keeps decisions that could change, such as indexing or timestamp tie-breaks, out of callers. A private list with a getter that returns the writable list still leaks control. A read-only snapshot can preserve ownership if callers also cannot mutate its elements.`,
      },
      {
        title: 'How much does the caller need to know?',
        text: `**Coupling** is reliance on another part's decisions. **Cohesion** is how closely a part's responsibilities serve one purpose. A time index and a tie-break rule are cohesive when they jointly implement lookup. Attaching table rendering to the index couples storage changes to presentation.

A **deep module** gives callers substantial capability through a small contract. Hiding the search and tie-break behind one operation is deeper than adding a wrapper that asks each view to pass the database sort expression. Changing the tie-break can now require one edit and one focused contract test.`,
      },
      {
        title: 'A pattern has an application cost',
        text: 'A design pattern names a recurring problem, a structure that addresses it, and the consequences of that structure. An object or component seam is the place where one local implementation can vary behind a contract. System architecture covers decisions such as distributing authority across services and deployment boundaries. A single-process application can have a deep module or a leaky seam under either deployment choice.',
      },
    ],
    examples: [{
      title: 'Move the timestamp rule',
      text: `Before, each caller sorts an array by recorded time, then breaks ties using the larger ingestion sequence. After, all callers invoke \`latestFor("Hill")\`. For two observations at 10:00 UTC with ingestion sequences 17 and 18, the index returns sequence 18. An empty station returns absence. Tests cover both cases through the public operation, so the index can later switch from sorting to maintaining a per-station maximum.`,
    }],
    questions: [{
      prompt: 'Compare listAll(), sortBy(field) and latestFor(stationId) for a status badge. Which contract absorbs the tie-break change?',
      answer: 'latestFor(stationId) owns the selection policy. listAll() leaves filtering and ordering to the badge. sortBy(field) shares sorting machinery but exposes the policy choice to each caller. Keep a list operation if a caller genuinely needs a list.',
    }],
    takeaways: 'Judge an abstraction by the knowledge it removes from its clients and the behaviour they can depend on.',
    sources: [gof('Ch. 1, designing for reuse'), depth],
  },
  {
    id: 'pat-solid-principles-tradeoffs',
    title: 'SOLID principles and their limits',
    minutes: 17,
    prerequisites: ['pat-coupling-cohesion-deep-modules'],
    summary: 'Use five design principles to diagnose a concrete contract or change problem.',
    outcome: 'Repair a substitutability problem and justify where an abstraction earns its cost.',
    intuition: 'An OpenSky export job works with an in-memory archive. A replacement archive throws for stations with no observations, even though the job expects an empty result. The type checker accepted the replacement.',
    concepts: [
      {
        title: 'Separate independent reasons to change',
        text: `**SOLID** groups five principles for reasoning about responsibilities, extension, substitution, interfaces and dependencies. **Single Responsibility** asks which stakeholders or policies drive change. File retention and chart formatting change for different reasons. Two methods implementing the same retention rule can form one responsibility. Splitting every method into a separate class scatters that rule.

**Open/Closed** asks which expected extension can happen without editing stable policy. Accepting another input format may justify a decoder registration point. Fixing the domain rule still requires changing the rule itself. Every extension seam makes an assumption about what will vary.`,
      },
      {
        title: 'A replacement keeps behavioural promises',
        text: `**Liskov Substitution** asks whether a client can use a subtype under the original contract. A precondition is what must be true on entry, a postcondition is what is promised after a call, and an invariant is a rule that stays true at valid observable states. The replacement accepts at least the original valid inputs, gives at least the promised results and preserves invariants across calls. A subtype that accepts all station IDs but forgets previously accepted observations still breaks a history guarantee.

The archive promised an empty result for an empty station. Fix the replacement, or explicitly change the abstraction and migrate every client. The method signature alone says little about this promise.`,
      },
      {
        title: 'Design dependency contracts around clients',
        text: `**Interface Segregation** gives each client the capabilities it needs. A display needs a read contract and an importer needs to append. One interface per individual method can add noise when clients always use the methods together.

**Dependency Inversion** makes higher-level policy depend on the contract it needs, with details implementing that contract. It is a direction of source dependency, so moving a constructor call elsewhere alone may leave the same vendor type in the policy. Over-abstraction shows up as contracts that copy the vendor API or interfaces whose only purpose is ceremony.`,
      },
    ],
    examples: [{
      title: 'Test both archives with the same sequence',
      text: 'Before, the exporter catches the replacement’s vendor-specific missing-station exception. After, both archives run a contract test: read a new station, append a record, then read again. Expect empty, then the exact record. Map only a confirmed absence to empty. Preserve a distinct storage failure so a broken export does not look like a quiet station.',
    }],
    questions: [
      {
      prompt: 'An archive formerly accepted any valid station ID. Its replacement requires callers to preload the station list. What changed in the contract?',
      answer: 'The implementation strengthened the precondition. Existing callers could previously use the archive without a preload.',
    },
      {
      prompt: 'How can you make a replacement archive compatible with callers that do not preload stations?',
      answer: 'Have the replacement own list loading, or expose a separate, explicitly narrower contract for clients ready to initialise it. A generic empty result would conceal failures.',
    },
    ],
    sources: [solid, substitution, gof('Ch. 1, interfaces and implementation inheritance'), depth],
  },
  {
    id: 'pat-composition-over-inheritance',
    title: 'Composition, inheritance and delegation',
    minutes: 17,
    prerequisites: ['pat-solid-principles-tradeoffs'],
    summary: 'Identify independent variation and assemble behaviour from collaborating parts.',
    outcome: 'Choose delegation or a subtype using the observable contract and axes of change.',
    intuition: 'An editor has grid-snapped nodes and free-moving notes. Adding guide snapping makes you consider GridNode, FreeNode, GuideNode, GridNote, FreeNote and GuideNote. Node drawing and snapping change independently.',
    figureAfter: 'Independent variation',
    concepts: [
      {
        title: 'Independent variation',
        text: `**Object composition** builds behaviour from collaborating objects. **Delegation** is forwarding a job to a collaborator. A node owns its geometry and delegates a proposed position to a snap rule. Two shape kinds and three snap rules now need two shape implementations and three rules rather than six combined subclasses. Reusing an object still requires choosing its lifetime and deciding who can change its state.

In Unified Modeling Language (UML) a hollow triangle points from a subtype to its superclass. A solid relation with a navigable end can show a field reference. The filled diamond is for composite ownership with stronger whole–part semantics. Ordinary injected collaborators may be shared, so a field need not be drawn with a filled diamond.`,
      },
      {
        title: 'Inheritance has an appropriate scope',
        text: 'Implementation inheritance reuses inherited code and creates a dependency on superclass behaviour. A base editor class that starts calling move twice per gesture can break a subclass that assumed exactly one call. A stable hierarchy whose subclasses honour a common invariant and work through documented extension points can still be economical. Prefer a method argument or a function field for a single independent choice.',
      },
      {
        title: 'Types permit a call and contracts justify it',
        text: `Java typically uses **nominal** class and interface relationships. A separately written class with a matching method still needs the appropriate declared relationship to implement a Java interface. TypeScript often uses **structural** compatibility. An object with the required members can satisfy a type without declaring it implements that type. A matching method shape in either language does not prove, for example, that snapping leaves the input point unchanged.`,
      },
    ],
    examples: [{
      title: 'Give a node a rule',
      text: `A note starts at x = 4 editor units. Dragging proposes x = 13. A grid rule rounds to the nearest multiple of 10, so it returns 10. The note stores that result. The rule receives a number and never edits the note.

In TypeScript, \`type Snap = (x: number) => number\` names a function type that takes one number and returns one number. A colon annotates the type of a parameter or field. In \`constructor(snap: Snap)\`, startup or a caller supplies the rule when creating the note. A Java equivalent uses an interface such as \`interface SnapRule { int snap(int x); }\` and gives the note a field of that interface type. Java’s \`int\` declares an integer.

\`\`\`ts
type Snap = (x: number) => number;

class Note {
  x = 4;
  snap: Snap;

  constructor(snap: Snap) {
    this.snap = snap; // Keep the collaborator the caller chose.
  }

  move(proposedX: number) {
    this.x = this.snap(proposedX); // Delegate the calculation, then update the note.
  }
}

const grid: Snap = x => Math.round(x / 10) * 10;
const note = new Note(grid);
note.move(13); // note.x is now 10.
\`\`\`

Supply \`x => x\`, a function that returns its input unchanged, to make \`move(13)\` store 13. Both policies leave the note responsible for assigning its position. A rectangle can use the same grid rule while keeping its own drawing behaviour and position.`,
    }],
    questions: [
      {
      prompt: 'A rectangle at x = 20 uses a rule that snaps to multiples of five and receives move(12). What coordinate does the supplied rule choose?',
      answer: 'It selects x = 10. The same rectangle can accept a different movement rule without changing how it owns state.',
    },
      {
      prompt: 'A rectangle delegates snapping calculations to a reusable rule. Who writes the resulting position?',
      answer: 'The rectangle owns its position and stores the returned x coordinate. The reusable rule stores no rectangle position.',
    }, {
      prompt: 'A reference line must remain locked, but every movable object promises move(x) changes its position. Should a locked line subclass MovableShape?',
      answer: 'A locked line cannot honour that postcondition. Give both draw behaviour and give only movable objects the movement capability. Use a snap rule as a collaborator of movable objects if placement policy varies.',
    },
    ],
    sources: [gof('Ch. 1, inheritance versus object composition'), java('Item 18'), ts.compatibility, uml],
  },
];

export const construction = [
  {
    id: 'pat-dependency-injection-ioc',
    title: 'Dependency injection and control inversion',
    minutes: 15,
    prerequisites: ['pat-composition-over-inheritance'],
    summary: 'Move construction and lifetime decisions to one place and exercise a real testing seam.',
    outcome: 'Wire a Java service with an explicit dependency and substitute a deterministic implementation in a test.',
    intuition: 'An OpenSky freshness test occasionally fails as the wall clock crosses a threshold. The freshness rule creates its own clock, so the test cannot set the time.',
    figureAfter: 'Construction and calls point in different directions',
    concepts: [
      {
        title: 'Construction and calls point in different directions',
        text: `**Dependency injection (DI)** means supplying collaborators from outside an object. A **composition root** is the startup location that creates and connects the configured graph. In Java, a constructor taking \`java.time.Clock\` lets startup supply a system clock and a test supply a fixed clock.

**Inversion of control (IoC)** is broader. A caller hands control of part of execution to another component, as when an event loop calls your handler. DI inverts responsibility for obtaining dependencies. A callback registered with an event loop illustrates control inversion even if the callback takes no injected dependencies.`,
      },
      {
        title: 'An explicit contract makes tests cheaper',
        text: 'A testing seam allows a collaborator to be replaced without rewriting policy. A fixed clock is a real clock implementation with deterministic behaviour. A test double is a replacement used for testing, such as an in-memory implementation that can simulate an unavailable sensor. Check the behaviour you promise, including edge cases, before asserting incidental call counts.',
      },
      {
        title: 'Make lifetime and ownership visible',
        text: 'A service locator supplies instances through a lookup from inside the caller. It can hide required dependencies until runtime. A constructor lists required collaborators up front. Plain constructors suffice for small graphs. A container can assemble a large graph, but scoping, startup checks and cleanup still need an owner. Keep long-lived services from retaining per-request state.',
      },
    ],
    examples: [{
      title: 'Test the exact freshness boundary',
      text: `Before, \`Instant.now()\` inside the check makes elapsed time depend on the test runner. After, read \`clock.instant()\` from a constructor-supplied clock. For a received time of 12:00:00 UTC and a budget of 60 seconds, freeze the clock at 12:01:00 to test fresh and at 12:01:01 to test stale. Here the policy includes the boundary. Handle future timestamps explicitly under the clock-skew policy.`,
    }, {
      title: 'Assemble the test version in Java',
      text: `This assembly is part of the runnable Java example on the Sources page. The production root can use \`Clock.systemUTC()\` in the same position.

\`\`\`java
Instant now = Instant.parse("2026-01-01T12:01:00Z");
StationStatus status = new StationStatus(
    Clock.fixed(now, ZoneOffset.UTC), Duration.ofSeconds(60)
);
Freshness atLimit = status.classify(now.minusSeconds(60));
\`\`\`

The collaborator supplies the time and the service owns the comparison. Instantiate a second service with a different clock to test another scenario without altering the first service.`,
    }],
    questions: [
      {
      prompt: 'Two jobs share an injected station client. Who should close it?',
      answer: 'The owner that constructed the client. A job borrowing the client should leave it open for other users.',
    },
      {
      prompt: 'When may the owner close a station client shared by multiple jobs?',
      answer: 'At application shutdown, after all jobs have stopped using it.',
    },
    ],
    sources: [injection, gof('Ch. 1, designing for change')],
  },
  {
    id: 'pat-creational-patterns-modern',
    title: 'Factories, builders, prototypes and instance lifetime',
    minutes: 19,
    prerequisites: ['pat-dependency-injection-ioc'],
    summary: 'Choose among the five Gang of Four creational patterns and simpler construction idioms.',
    outcome: 'Match a construction seam to the part of object creation that actually varies.',
    intuition: 'An editor import supports two document families. A copied note shares its original mutable style, and half-built export options can escape validation. These are different construction problems.',
    concepts: [
      {
        title: 'Vary a product or a family',
        text: `**Factory Method** lets a creator delegate a construction step through an overridable operation. An importer base class owns the load sequence and subclasses provide the document reader. If there is only one creation decision, inject a factory function instead. A static named constructor such as \`Reader.fromSchema(...)\` is a static factory idiom. It need not use subtype overriding.

**Abstract Factory** provides a family of related products. An editor format kit supplies a reader and writer known to agree on the same format version. A TypeScript record of creation functions can implement the same family contract. When there is just one product or compatible parts vary independently, direct construction or one simple registry entry is usually enough.`,
      },
      {
        title: 'Assemble a value or copy a configuration',
        text: `A **Builder** assembles a product step by step. A Java export builder can collect optional settings, validate their combinations in \`build()\` and return an immutable configuration. The classic Builder can separate the assembly steps from representations, while a fluent Java builder often constructs one product. For a fixed set of independent options, a TypeScript options object with defaults and a single validation function can be clearer.

A **Prototype** creates from a configured exemplar. Clone a template note with its size and styles but allocate a new identity and copy mutable nested state that the two notes must own separately. A shallow spread shares nested references. When values are immutable or there are only two fields, a constructor or explicit copy function is easier to audit.`,
      },
      {
        title: 'Decide how long instances should live',
        text: 'A classic **Singleton** combines controlled instantiation with a global access point. Global access couples clients to the lifetime and can leak mutable state across tests. Startup can build one immutable configuration and pass it to every client. That gives application-scoped sharing with explicit access. A Singleton alone establishes neither thread safety for its state nor uniqueness across processes.',
      },
    ],
    examples: [{
      title: 'Keep format pairs together',
      text: 'Before, a reader switch selects format B while a separate writer switch falls back to A. After, choose a B kit once, then call its createReader and createWriter. Run a round-trip fixture using both. If the only extension is reading, keep a decoder factory and omit the writer abstraction until there is a demonstrated family.',
    }],
    questions: [
      {
      prompt: 'Duplicated notes have separate IDs but editing a copy\'s colour changes the original. Which copying contract failed?',
      answer: 'The copy shares mutable style state. Copy the mutable style or make it immutable and replace it on edit.',
    },
      {
      prompt: 'What test assertion would catch style aliasing between duplicated notes?',
      answer: 'Verify the copy starts with the same style, then edit only the copy and assert that the original retains its colour.',
    }, {
      prompt: 'An exporter has optional compression and password settings with an invalid combination. What construction seam enforces that constraint?',
      answer: 'Validate the combination in one options function when options arrive together. A Builder can defer publishing a valid value until build when the options are assembled in steps.',
    },
      {
      prompt: 'Two import formats share one processing sequence but need different readers. What construction seam exposes just that variation?',
      answer: 'A Factory Method lets subclasses provide the reader. If constructing the reader is the only variation, inject a factory function and omit the subclass hierarchy.',
    },
    ],
    sources: [gof('Ch. 3, Abstract Factory, Builder, Factory Method, Prototype and Singleton'), java('Items 1–2 and 3')],
  },
];
