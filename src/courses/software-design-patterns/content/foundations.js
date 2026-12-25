import { depth, gof, injection, java, solid, substitution, ts, uml } from './sources.js';

export const designPrinciples = [
  {
    id: 'pat-coupling-cohesion-deep-modules',
    title: 'Abstraction, cohesion and deep modules',
    minutes: 15,
    summary: 'See how one well-named operation can save many callers from repeating the same rule.',
    outcome: 'Decide where a shared rule belongs and explain what callers can count on.',
    intuition: `Three people look up a price in the same list. The product is listed twice, and each of them has a private rule for which line counts. They quote different prices.

The same happens in OpenSky, a sample weather app that this course returns to. Three screens show the latest reading for a station. Two readings have the same timestamp, and the screens disagree about which one wins. Where should the rule for ties live?`,
    figureAfter: 'How much does the caller need to know?',
    conceptFigures: {
      'Put rules behind one operation': ['return-a-copy'],
      'A pattern has an application cost': ['behind-the-seam'],
    },
    concepts: [
      {
        title: 'Put rules behind one operation',
        text: `Suppose a screen calls \`latestFor("Hill")\`. It gets Hill’s newest accepted reading or an empty result. The screen can use that operation without knowing how the app finds the reading. That is an **abstraction**, a useful way to work with something while leaving its details out of view. Its **contract** says what callers may pass in, what they get back, and what can fail or change as a result.

**Encapsulation** lets the archive control changes to its records. If it returns its writable list, a caller can delete a record behind its back. Return a read-only copy, and protect the records inside it too.

**Information hiding** keeps choices such as how to break a timestamp tie inside the archive. The screen gets an answer without having to know that rule.`,
      },
      {
        title: 'How much does the caller need to know?',
        text: `**Coupling** is how much one part depends on another part’s decisions. A screen that sorts the archive’s records itself can depend on how those records are stored.

**Cohesion** is how well a part’s jobs fit together. Finding the newest reading and breaking ties serve one goal, so they fit in the same archive operation.

A **deep module** does substantial work behind a small interface. With \`latestFor(stationId)\`, the archive handles lookup, sorting and ties. One change to the tie rule can now take one edit and a test through the same operation.`,
      },
      {
        title: 'A pattern has an application cost',
        text: `A **design pattern** is a named way to solve a design problem that keeps coming up. It describes when the solution fits and what it costs. For example, a wrapper can let an old sensor work with a new app, at the cost of one more piece of code to maintain.

A **seam** is a place where you can swap or change an implementation while keeping what callers rely on. \`latestFor\` is a seam when the archive can change how it searches. System architecture deals with wider decisions, such as which services store the readings.`,
      },
    ],
    examples: [{
      title: 'Break a tie in one place',
      text: `Hill has two readings at 10:00 UTC (Coordinated Universal Time). The app received them in order 17, then 18. Its tie rule picks the later arrival, so \`latestFor("Hill")\` returns reading 18. A station with no readings returns an empty result.

Test both cases through \`latestFor\`. The archive can then switch from sorting all readings to keeping track of the latest one as each arrives. The screens keep calling the same operation.`,
    }],
    questions: [{
      prompt: `A status badge needs the latest reading. Which of \`listAll()\`, \`sortBy(field)\` and \`latestFor(stationId)\` lets you change the tie rule inside the archive?`,
      answer: `\`latestFor(stationId)\` owns the whole choice. With \`listAll()\`, the badge filters and sorts for itself. With \`sortBy(field)\`, it still chooses how to sort. A list operation still serves callers that need every reading.`,
    }],
    takeaways: 'Give callers one clear promise. Keep the decisions they can safely ignore behind it.',
    sources: [gof('Ch. 1, designing for reuse'), depth],
  },
  {
    id: 'pat-solid-principles-tradeoffs',
    title: 'SOLID principles and their limits',
    minutes: 17,
    prerequisites: ['pat-coupling-cohesion-deep-modules'],
    summary: 'Apply five design principles to everyday changes, from replacing storage to adding a file format.',
    outcome: 'Check that a replacement keeps its promises and choose where a new interface helps.',
    intuition: `You hire a stand-in for the front desk. The old colleague said “nothing for you today” when there was no post. The stand-in calls the fire brigade. Both answer the door, but they do not do the same job.

In OpenSky, an export job asks an archive for readings. For a station without any, the old archive gives an empty result. Its replacement reports an error, and the export stops. The type checker saw no problem. What went wrong?`,
    figureAfter: 'A replacement keeps behavioural promises',
    conceptFigures: {
      'Separate independent reasons to change': ['a-new-reader-joins'],
      'Design dependency contracts around clients': ['who-names-whom'],
    },
    concepts: [
      {
        title: 'Separate independent reasons to change',
        text: `**SOLID** is the name for five principles. The letters come from Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation and Dependency Inversion.

**Single Responsibility** says to group code that changes for the same reason. The retention rule decides when to delete a reading. The chart decides how to display it. Those jobs change for different reasons, so give them separate homes.

**Open/Closed** says to make room for an expected kind of extension without rewriting the rules that stay stable. For example, let a new file reader join a list of readers while the importer still checks every reading the same way. If the check itself changes, edit that rule.`,
      },
      {
        title: 'A replacement keeps behavioural promises',
        text: `**Liskov Substitution** says a replacement must work wherever callers rely on the original promise. If the original archive returns an empty result for a new station, its replacement must do the same.

A **precondition** is what must be true before a call, such as a valid station ID (identifier). A **postcondition** is what the call promises afterwards, such as an empty result for a station with no records. An **invariant** is a rule that must keep holding, such as every stored observation having a valid station ID.

Accept every input the old contract allowed, keep its result promises, and preserve its lasting rules. A matching method signature only tells you what kinds of values go in and come out.`,
      },
      {
        title: 'Design dependency contracts around clients',
        text: `**Interface Segregation** says to give callers the operations they need. A chart needs to read observations. An importer needs to add them. Give each a small interface if they use different operations. Keep operations together if callers always need them together.

**Dependency Inversion** says the main rule should rely on the promise it needs, and the tool should fit that promise. The exporter asks an \`Archive\` for a reading. A database adapter, a small piece of code that translates between the two, implements \`Archive\` and handles the details of using the database.

Moving the database constructor out of the exporter helps with setup, but the exporter still relies on the vendor if its code uses the vendor’s type.`,
      },
    ],
    examples: [{
      title: 'Test both archives with the same sequence',
      text: 'Run the same test against both archives. Read a new station and expect an empty result. Append a reading, read again, and expect that exact reading. Translate a confirmed lack of records to empty. If the database is down, report a storage error so the exporter can tell a fault from a station with no readings.',
    }],
    questions: [
      {
      prompt: 'An archive formerly accepted any valid station ID. Its replacement requires callers to preload the station list. What changed in the contract?',
      answer: 'The replacement added a precondition. Callers used to need only a valid station ID. They now need to load the list before they can call.',
    },
      {
      prompt: 'How can you make a replacement archive compatible with callers that do not preload stations?',
      answer: 'Let the replacement load the list itself and report any loading failure. If some callers really must load the list first, give them a separate contract that states that requirement.',
    },
    ],
    sources: [solid, substitution, gof('Ch. 1, interfaces and implementation inheritance'), depth],
  },
  {
    id: 'pat-composition-over-inheritance',
    title: 'Composition, inheritance and delegation',
    minutes: 17,
    prerequisites: ['pat-solid-principles-tradeoffs'],
    summary: 'See how the same movement rule can work for a note and a rectangle without a class for every combination.',
    outcome: 'Decide when to hand a job to a helper and when a subtype fits.',
    intuition: `A kitchen has two pans and three spoons. Nobody buys six pans with a spoon welded on. You pick a pan, pick a spoon and use them together.

A drawing editor has notes and rectangles. Either can snap to the nearest grid line, line up with a guide, or move freely. One class for every combination makes six classes. Can the shapes share the rules?`,
    figureAfter: 'Independent variation',
    conceptFigures: {
      'Independent variation': ['ask-then-store'],
      'Inheritance has an appropriate scope': ['the-base-changes'],
      'Types permit a call and contracts justify it': ['same-type-other-meaning'],
    },
    lab: 'snap-rules',
    labPrompt: 'The note uses the grid rule and is dragged to 13. See where it lands. Give the note the guide rule, then the free rule, and drag to the same place. Then choose the rectangle and give it a rule of its own. Does the note’s stored position change?',
    labModelNote: 'The positions are units on a small ruler. Real editors snap in two directions and measure in screen or document units.',
    concepts: [
      {
        title: 'Independent variation',
        text: `**Object composition** builds a feature from parts that work together. A note stores its own position and keeps a snap rule that can adjust a proposed position. **Delegation** means asking another part to do a job. The note asks the rule where to land, then saves the answer itself.

With two shapes and three snap rules, inheritance can lead to six combined subclasses. Separate the shapes from the rules and you can build every combination from two shapes and three rules. Decide how long each rule lives and whether several shapes can safely share it.`,
        details: 'In Unified Modeling Language (UML), a hollow triangle points from a subclass to its parent class. A line with an arrow at one end can show that one object refers to another. A filled diamond marks stronger whole–part ownership. Several shapes can share an injected snap rule, so a plain reference can show that relationship.',
      },
      {
        title: 'Inheritance has an appropriate scope',
        text: `With **inheritance**, a subclass takes on methods or rules from a parent class. A note can inherit drawing behaviour from a base shape.

It also depends on when and how the base shape calls its methods. If the base starts calling \`move\` twice per drag, a subclass that records each call may log two moves.

Inheritance can fit when the subclasses keep the same promises and the parent documents which steps they can change. For one choice such as snapping, passing a function is often enough.`,
      },
      {
        title: 'Types permit a call and contracts justify it',
        text: `Java generally uses **nominal typing** for class and interface relationships. A class with the right \`snap\` method still has to declare that it implements \`SnapRule\`, or inherit that relationship. TypeScript often uses **structural typing**. An object with the required \`snap\` member can fit even without an \`implements\` line.

Either type check can tell you that the call is possible. Test what the call actually promises, such as which grid position it returns.`,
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
      answer: 'It selects x = 10, the nearest multiple of five to 12. A different rule could return a different coordinate for the same rectangle.',
    },
      {
      prompt: 'A rectangle delegates snapping calculations to a reusable rule. Who writes the resulting position?',
      answer: 'The rectangle saves the returned coordinate. The rule calculates it and holds no rectangle position.',
    }, {
      prompt: 'A reference line must remain locked, but every movable object promises move(x) changes its position. Should a locked line subclass MovableShape?',
      answer: `A locked line cannot keep the promise that \`move(x)\` changes its position. Give both shapes a way to draw, and expose movement only on shapes that can move.`,
    },
    ],
    sources: [gof('Ch. 1, inheritance versus object composition'), java('Item 18'), ts.compatibility, uml],
  },
];

export const construction = [
  {
    id: 'pat-dependency-injection-ioc',
    title: 'Dependency injection and inversion of control',
    minutes: 15,
    prerequisites: ['pat-composition-over-inheritance'],
    summary: 'Pass in the clock a service needs so the same rule works in the app and in a repeatable test.',
    outcome: 'Set up a service with a clock and test the exact time when a reading becomes stale.',
    intuition: `To check whether an egg timer rings after three minutes, you could wait three minutes. It is quicker if you can turn the hand yourself.

An OpenSky test checks whether a reading is over 60 seconds old. It sometimes passes and sometimes fails, because the rule reads the real clock. How can the test choose the time?`,
    figureAfter: 'Construction and calls point in different directions',
    conceptFigures: {
      'An explicit contract makes tests cheaper': ['choose-the-time'],
      'Make lifetime and ownership visible': ['fail-early-or-late'],
    },
    lab: 'injected-clock',
    labPrompt: 'The five runs start 58 seconds after the reading. Find a start at which all five pass, and one at which all five fail. Then choose the fixed clock and move the first run again. What happens to the results? At the end, set the fixed clock to 61 seconds.',
    labModelNote: 'Each run stands for the same test on another day or another computer. The lab adds one second per run so that you can see the effect of the starting time.',
    concepts: [
      {
        title: 'Construction and calls point in different directions',
        text: `A **dependency** is something a piece of code needs to do its job. The freshness check needs a clock. **Dependency injection (DI)** means giving the check a clock from outside, such as through its constructor. The app can supply the real clock. A test can supply a clock that always reads 12:01.

The **composition root** is where startup creates the parts and connects them. Startup gives the clock to the check. When a reading arrives, the check asks that clock for the time.

**Inversion of control (IoC)** is a wider idea. You hand over a decision your code could make itself. For example, register a click handler and let the event loop decide when to call it. With dependency injection, you hand over the choice of which clock to use.`,
      },
      {
        title: 'An explicit contract makes tests cheaper',
        text: 'A **testing seam** is a place where a test can swap a real dependency for one it controls. A fixed clock makes the same time-based test repeatable.\n\nA **test double** is a stand-in for a real dependency. For example, a pretend sensor can report that it is unavailable so you can check how your app responds. Test that response and any call counts that are part of the promise.',
      },
      {
        title: 'Make lifetime and ownership visible',
        text: `A **service locator** is a shared place a service asks for other parts as it runs. If a check looks up its clock inside a method, a caller may only discover the missing clock when that method runs. A constructor makes the need visible when you create the check.

A few constructors can connect a small app. A **container** can build and connect many parts, but you still decide when each part starts, how long it lives, and who closes it. For example, two jobs can share a connection until both have finished.`,
      },
    ],
    examples: [{
      title: 'Test the exact freshness boundary',
      text: `Replace \`Instant.now()\` inside the check with \`clock.instant()\`, using the clock passed to the constructor. A reading arrived at 12:00:00 UTC (Coordinated Universal Time). The rule counts ages up to and including 60 seconds as fresh. Set the test clock to 12:01:00 and expect fresh. Set it to 12:01:01 and expect stale. Decide separately what to report for a reading dated after the clock’s current time.`,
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
      answer: 'Give the code that created the connection responsibility for closing it. A job that borrows it leaves it open for the other job.',
    },
      {
      prompt: 'When may the owner close a station client shared by multiple jobs?',
      answer: 'Close it once both jobs have stopped using it, for example during application shutdown.',
    },
    ],
    sources: [injection, gof('Ch. 1, designing for change')],
  },
  {
    id: 'pat-creational-patterns-modern',
    title: 'Factories, builders, prototypes and instance lifetime',
    minutes: 19,
    prerequisites: ['pat-dependency-injection-ioc'],
    summary: 'Learn five ways to create objects and see which problem each one solves.',
    outcome: 'Choose a way to create an object, a matching set of objects, a copy or a shared instance.',
    intuition: `A left shoe and a right shoe have to come from the same pair. A form is easier to check when all its fields are filled in. And a photocopy should not change when somebody writes on the original.

A drawing editor meets all three problems when it makes objects. It needs a reader and a writer for the same file format, settings that fit together, and copied notes with a colour of their own. How can code make each kind of object safely?`,
    figureAfter: 'Vary a product or a family',
    conceptFigures: {
      'Vary a product or a family': ['matching-pair'],
      'Assemble a value or copy a configuration': ['collect-then-build', 'copy-the-style-too'],
      'Decide how long instances should live': ['tests-that-share'],
    },
    concepts: [
      {
        title: 'Vary a product or a family',
        text: `**Creational patterns** describe ways to make objects when calling a constructor directly is awkward. The Gang of Four, the four authors of *Design Patterns*, described five.

**Factory Method** lets a subclass choose what object to create at one step in a larger job. A base importer runs read, validate and save. Its text importer subclass supplies a text reader. Its binary importer subclass supplies a binary reader.

If choosing the reader is the only difference, passing a function that creates one can be simpler. \`Reader.fromSchema(...)\` is also a factory in the general sense, but a static method alone gives subclasses no step to override.

**Abstract Factory** makes a set of products that are meant to work together. A version B format factory supplies both a B reader and a B writer. Choose the factory once and both parts agree on the format. If you only need readers, a single reader factory can be enough.`,
      },
      {
        title: 'Assemble a value or copy a configuration',
        text: `A **Builder** makes an object in steps. Collect export options, check that a password is allowed with the chosen file type, then return the finished settings from \`build()\`.

The classic pattern lets the same steps produce different forms of a product. A Java builder often makes just one kind. If all the options arrive at once, one function can check them together.

A **Prototype** is an existing object you copy to make a new one. Copy a template note to start with its size and colour. Give the copy a new ID (identifier) and its own editable style.

A shallow copy, such as TypeScript’s object spread, leaves nested objects shared. Copy those too if editing one note should leave the other alone.`,
      },
      {
        title: 'Decide how long instances should live',
        text: 'A **Singleton** restricts a class to one instance within its scope and gives callers a common way to fetch it. That is convenient until a test changes the shared object and another test sees the change.\n\nIf all jobs need the same settings, startup can create one read-only settings object and pass it to each job. They still share an instance, and each test can supply its own.\n\nA Singleton alone gives no promise about safe updates from multiple threads or sharing across two running processes.',
      },
    ],
    examples: [{
      title: 'Keep format pairs together',
      text: 'Two separate switches choose the version B reader and the version A writer. The editor reads a B file but saves it in A. Choose the B factory once and ask it for both parts. Test the pair by writing a small document, reading it back, and checking that the text and shapes match.',
    }],
    questions: [
      {
      prompt: 'Two notes have different IDs, but changing the copy’s colour also changes the original. What went wrong?',
      answer: 'Both notes point to the same editable style. Give the copy its own style, or use read-only styles and replace the copy’s style when its colour changes.',
    },
      {
      prompt: 'What test would catch the two notes sharing an editable style?',
      answer: 'Check that both notes start with the same colour. Edit the copy, then check that the original still has its first colour.',
    }, {
      prompt: 'An exporter gathers settings over several screens. Some combinations are invalid. How can it check them before releasing the finished settings?',
      answer: `A Builder can collect the settings one at a time and check them in \`build()\`. If the caller already has every setting, one validation function can do the job.`,
    },
      {
      prompt: 'Two file formats share the same import steps but need different readers. How can each supply its reader?',
      answer: 'Use a Factory Method to let subclasses supply the reader. If the reader is the only part that varies, pass a reader factory function to the shared importer.',
    },
    ],
    sources: [gof('Ch. 3, Abstract Factory, Builder, Factory Method, Prototype and Singleton'), java('Items 1–2 and 3')],
  },
];
