import { sources } from './sources.js';

export const foundations = [
  {
    id: 'architecture-drivers',
    title: 'What should drive a software architecture?',
    summary: 'State what the service must do for its users and decide what evidence would show that it works.',
    outcome: 'Write a scenario with an operating condition, response and measurable result.',
    minutes: 14,
    intuition: 'Brookfield library lets readers reserve study rooms. A reader presses Book and gets a blank screen. Did it work? The reader does not know. The librarian looks at the list and sees the room as taken. Somewhere, the software made a promise and did not keep it. Which promise was it, and which part should have kept it?',
    markdown: true,
    figureAfter: 'Make the consequential choices visible',
    conceptFigures: { 'Translate a need into a quality scenario': 'quality-scenario', 'Trace the promise to a decision and evidence': 'trace-the-claim' },
    concepts: [
      {
        title: 'Make the consequential choices visible',
        text: 'Software architecture is about the important parts of a program, how they are connected, and the decisions that are hard to change later.\n\nFollow one booking at Brookfield. The browser sends a room and a time. A piece of code on the server, the request handler, receives them and passes them to a part called Bookings. Bookings stores a record, and the handler replies with the booking ID, for example R401.\n\nOne choice matters more than it seems. Who is allowed to say “yes, this room is yours”? If every kiosk decides from its own list, two readers can get the same room. If only Bookings decides, one of them is told that the room is taken.\n\nThe layout of a screen can usually be changed in one place. A change of who may confirm a booking affects every screen, the stored records and the plan for recovering after a failure. Such decisions belong to the architecture.',
      },
      {
        title: 'Translate a need into a quality scenario',
        text: 'A stakeholder is anyone with an interest in the system, such as a reader, a librarian or the person who runs the server. A need says what they want to happen: “I must know whether I have the room.”\n\nA need is too vague to test. A requirement is a promise that can be checked under stated conditions. Many requirements concern a quality attribute, which is a property such as speed, reliability or ease of change.\n\nA quality scenario turns such a property into something testable. It names who starts it, what they do, the conditions at that moment, the part that is affected, the response you expect, and the measure that decides between pass and fail.\n\nSay also how much work arrives, and where the clock starts and stops. “Fast” is no promise. “99 of 100 confirmed within 0.40 s of pressing Book, at 20 requests a second” is one.',
      },
      {
        title: 'Trace the promise to a decision and evidence',
        text: 'Traceability means that you can follow a promise in both directions: back to the reason for it, and forward to the decisions and tests that support it.\n\nGive each item a short label. The need is N1, the requirement is Q1, the design decision is D1 and the test is E1.\n\nThe labels pay off when something changes. Suppose that Q1 must now also hold while the storage is broken. Then D1 and E1 no longer prove anything, and the labels show that both must be reviewed.\n\nAsk which design choices would make the new promise impossible. Ask also who is allowed to change a promise. Usually that is the owner of the service, not the developer who found it difficult.',
      },
    ],
    examples: [{
      title: 'Specify what happens when reminders are unavailable',
      text: 'N1 says a reader must know whether a room is reserved. In Q1, a reader submits a valid request for a free room while reminders are unavailable and the booking store is healthy. Under a steady 20 requests/s, at least 99 of 100 such requests must return a durable confirmation within 0.40 s of submission. A durable confirmation acknowledges a booking stored so it survives a process restart. D1 removes reminder delivery from the confirmation path. E1 disables reminders and measures successful confirmations from the reader side, then checks the confirmed records after restarting the booking process.',
    }],
    questions: [
      { prompt: 'Turn “reports must stay fresh” into a scenario that a library operator can test.', answer: 'Under 20 bookings/s in normal operation, the reporting view must reflect at least 99 of 100 confirmed bookings within 30 s of the authoritative write. Measure from the write timestamp to the first report read that contains the booking. Agree the observation window and failure policy with the operator.' },
      { prompt: 'A check observes 97 timely confirmations and 3 timeouts in 100 eligible requests. The 97 valid responses averaged 0.21 s. Does that run meet Q1?', answer: 'No. Timely confirmations divided by eligible requests is 97/100 = 97%, below the 99% threshold. Excluding timeouts hides the failed user operations. The run only covers the stated workload and fault.' },
    ],
    takeaways: 'Start from a promise someone cares about. Trace the requirement through a decision to a test that could show the promise was missed.',
    sources: [sources.quality],
  },
  {
    id: 'modules-and-dependencies',
    title: 'Decompose by responsibility and change',
    summary: 'Use a likely change to decide which rules a module should own and what other code needs to know.',
    outcome: 'Identify hidden decisions, coupling and cohesion in alternative decompositions.',
    minutes: 14,
    prerequisites: ['architecture-drivers'],
    intuition: 'One branch of the library will close on 25 December. The web form, the kiosk and the reminder job each contain their own rule for opening hours. Someone changes two of them and forgets the third. A reader stands in front of a locked door with a friendly reminder on the phone. How many places should such a decision live in?',
    markdown: true,
    lab: 'change-trace',
    labPrompt: 'Close on 25 December with copied rules and count the edits. Then give the rule one owner. Which change still reaches every caller, and which design is caught out by a new table layout?',
    labModelNote: 'Five small parts stand for a whole application. The lab counts places, not the hours of work in each.',
    figureAfter: 'Draw dependencies in the direction of knowledge',
    conceptFigures: { 'Design around the decisions that change': 'holiday-closure', 'Distinguish coupling and cohesion': 'reasons-to-change' },
    concepts: [
      {
        title: 'Design around the decisions that change',
        text: 'Decomposition means dividing software into parts that each have a job. A module is such a part. It keeps its code behind an interface, which is the set of operations that other code may use.\n\nTwo ideas make a module useful. Abstraction means that it offers what callers need, such as “can this slot be booked?”, and leaves out how the answer is found. Encapsulation means that callers cannot get around this and reach the details directly.\n\nLook for a decision that is likely to change and give it one home. At Brookfield, the opening hours and the holiday dates move into a module called Availability. The web form, the kiosk and the reminder job all ask it the same question.\n\nDo not move everything there. When to send a reminder is another decision, so it stays with Reminders.',
      },
      {
        title: 'Distinguish coupling and cohesion',
        text: 'Coupling is how much one part relies on the decisions of another. The web form still relies on what an answer from Availability means, and perhaps on how quickly it comes. It no longer relies on how the hours are stored. So hiding the storage removes one kind of coupling, but not all.\n\nCohesion is how well the jobs inside one part belong together. Branch hours and holiday exceptions both decide whether a room can be booked, so they fit together. Printing a monthly report serves another purpose.\n\nA useful test is to ask who would request a change. If branch staff, finance and a designer all send change requests for the same file, that file has three jobs. This is weak cohesion, even if few other parts use the file.',
      },
      {
        title: 'Draw dependencies in the direction of knowledge',
        text: 'Draw an arrow A → B when the source code of A needs to know the interface of B before it can be compiled or loaded. This is a source dependency. In code it often shows up as an import.\n\nA cycle is a chain of such arrows that leads back to its start. If Availability imports Reporting and Reporting imports Availability, a change in either one can force a change in the other, and then back again.\n\nTo break the cycle, give Reporting something simpler to read, such as a published list of confirmed bookings. Now it needs to know the format of that list, and Availability no longer needs to know Reporting.\n\nTools can check the imports. They do not see everything. If two modules read the same private table, they depend on each other’s layout although no import shows it.',
      },
    ],
    examples: [{
      title: 'Walk a change before naming modules',
      text: 'For a holiday closure, the existing design requires edits in three callers and three focused test suites. A shared Availability rule requires one policy edit and still warrants caller checks for the shared contract. For a changed reminder schedule, the Reminders module alone changes. Two change scenarios establish what the proposed split buys, while shared rule availability and correctness become explicit risks.',
    }],
    questions: [
      { prompt: 'Two modules share a Room record with a field carrying raw vendor-specific time codes. Which dependency remains even after their imports are separated?', answer: 'Both still depend on the vendor representation. Put its decoding in the owning module and pass the operations or values consumers need, such as a slot identifier and bookable status. Check each consumer against that public meaning.' },
      { prompt: 'A single module owns fee waivers, HTML printing and branch hours because all mention a room. What change test would reveal weak cohesion?', answer: 'Trace a printing template change and a closure rule change to their owners, tests and callers. If they can evolve independently and affect different clients, a room name alone gives little reason to co-locate the responsibilities. Keep a common room identity where the contract needs it.' },
    ],
    takeaways: 'Compare candidate boundaries using real changes and the facts that must stay true. Examine imports, storage and callers before claiming independence.',
    sources: [sources.modules],
  },
  {
    id: 'software-contracts',
    title: 'Specify a software contract',
    summary: 'Define what callers can rely on when a request succeeds, conflicts, repeats or times out.',
    outcome: 'Write a contract specifying inputs, authoritative effects, errors and duplicate handling.',
    minutes: 14,
    markdown: true,
    prerequisites: ['modules-and-dependencies'],
    intuition: 'A reader presses Book, and at that moment the kiosk loses its connection. The reader presses Book again. Perhaps the first request had already worked. Will there now be two bookings? A person at a desk would ask, “Did I not just do this for you?” The software needs a way to ask the same question.',
    lab: 'repeat-request',
    labPrompt: 'The first reply is lost. Step on and see what the second request with the same key gets. Then choose a new key, first for Room 2 and then for any free room. What goes wrong each time?',
    labModelNote: 'One reader, one repeat and no other bookings. The keys never expire here.',
    figureAfter: 'Make ambiguity and repetition explicit',
    conceptFigures: { 'Give the boundary a behavioural promise': 'inside-the-call', 'Test a shared meaning across changes': 'four-test-calls' },
    concepts: [
      {
        title: 'Give the boundary a behavioural promise',
        text: 'An interface contract tells callers what they must supply and what they can expect in return. It covers more than the names and types of the fields. It also says what each outcome means.\n\nA precondition is what must be true before the call. A postcondition is what the operation promises afterwards. For `reserve`, the caller supplies a reader, a slot and a key that identifies this attempt. Bookings checks whether the reader may book and whether the slot is free. On success it stores the booking first and then returns its ID.\n\nThe check happens when the request is handled. The screen that the reader looked at may already be out of date.\n\nFor an optional refresher, [Interfaces between owners](#course/systems-engineering/interface-contracts) follows the same distinction between an accepted record and the reply in a library return.',
      },
      {
        title: 'Make ambiguity and repetition explicit',
        text: 'A timeout means that the caller has stopped waiting. It says nothing about what the other side did. The request may have been lost, or the booking may exist and only the reply was lost.\n\nAn operation is idempotent if doing it again has the same intended effect as doing it once. A booking can be made idempotent with an idempotency key. The kiosk invents a key such as K17 for one press of the button and sends the same key with every repeat. Bookings stores the key together with the outcome. When K17 comes again, it returns the stored outcome instead of booking again.\n\nThe details matter:\n\n- Only one request may claim a key. If two copies arrive at the same time, one does the work, and the other waits for its result.\n- If the same key arrives with a different room, refuse it. Something is wrong in the caller.\n- Keep the keys at least as long as callers may repeat a request, and offer a way to look up an attempt that was never answered.',
      },
      {
        title: 'Test a shared meaning across changes',
        text: 'Some refusals are normal results. If two readers want the same slot, one of them gets “taken”. This is a conflict, not a fault, and repeating the request does not help. Other failures are temporary, and then a repeat makes sense. The contract must say which is which.\n\nTest at least four cases: the first success, an identical repeat, the same key with another room, and a reply that is lost after the booking was stored.\n\nContracts also change. When you add an optional field, decide what it means if the field is missing. Keep examples of requests from older callers, and run them against every new version.',
      },
    ],
    examples: [{
      title: 'A successful write with a missing reply',
      text: 'Request K17 is accepted and creates reservation R401. The connection drops before the reader sees a reply. The kiosk retries within the agreed 60 s window with K17 and the same slot. The server returns R401, and a database check finds exactly one reservation. A request for another slot with K17 returns a key-reuse error and leaves R401 intact.',
    }],
    questions: [
      { prompt: 'The callee records the idempotency key after saving a reservation in a separate write. What failure invalidates the promise?', answer: 'A process crash can fall between the writes. On retry the reservation exists but the outcome for the key does not. Store the key and outcome with the reservation as one all-or-nothing operation and exercise the crash gap in a test.' },
      { prompt: 'A client generates a fresh key each time its request times out. What should change?', answer: 'Retain the original key and payload across attempts and stop within the agreed retry window. On continued ambiguity, show an unknown outcome and check status. A fresh key creates another operation and loses the link to the first outcome.' },
      { prompt: 'Two requests with key K17 and the same payload arrive together. What would demonstrate that the claim handles concurrent retries?', answer: 'Release both requests at the same time against a free slot. Verify one reservation and one intent to send a reminder. Check that both callers receive the same receipt, whether the second waits or retrieves the committed outcome on retry.' },
    ],
    sources: [sources.http, sources.transactions],
  },
  {
    id: 'application-architectures',
    title: 'Layers, ports and inward dependencies',
    summary: 'Compare layered, hexagonal and Clean Architecture designs for the same booking rule.',
    outcome: 'Trace how a use case can call storage at runtime while keeping source dependencies inward.',
    minutes: 14,
    prerequisites: ['modules-and-dependencies', 'software-contracts'],
    intuition: 'A developer wants to test one rule: no bookings on Sundays. To run that test, they have to start a web server, sign in to a database and send a request. The rule is three lines long. Why should it need all that?',
    markdown: true,
    figureAfter: 'Ports and adapters separate policy from technology',
    conceptFigures: { 'Layered architecture classifies responsibilities': 'layers-and-tiers', 'Clean Architecture adds an ordering of policy': 'inward-only' },
    concepts: [
      {
        title: 'Layered architecture classifies responsibilities',
        text: 'A layered architecture groups code by its kind of job and limits which group may use which. A common choice has three layers: the screens, the rules of the application, and the code that stores data. In the simplest form, each layer may only call the one below it.\n\nThis gives a path that is easy to follow. But the rules now sit on top of the storage code and depend on it, so they can be hard to test alone.\n\nDo not confuse a layer with a tier. A layer is a group of code. A tier is a place where part of the system runs, such as the browser, the server or the database machine. Three layers can run in one process, which is one running program with its own memory. They can also run on three machines.',
      },
      {
        title: 'Ports and adapters separate policy from technology',
        text: 'Hexagonal architecture, also called ports and adapters, puts the rules in the middle and keeps the technology outside. The name comes from a drawing. The number six has no meaning.\n\nA port is an interface that describes what the application wants, in its own words. Reserve wants to save a booking if the slot is free, so it defines a port called `saveIfFree`. An adapter connects a port to one technology. The database adapter carries out `saveIfFree` with a real database. Another adapter does the same with a list in memory, which is enough for a test.\n\nTwo directions are easy to mix up. While the program runs, Reserve calls the database adapter. In the source code it is the other way round: the adapter must know the port, and Reserve does not know the adapter at all. This is why Reserve can be tested without a database.',
      },
      {
        title: 'Clean Architecture adds an ordering of policy',
        text: 'Clean Architecture arranges the same idea in rings. In the centre are the rules that would hold even without a computer, such as one reader per room and slot. Around them are the use cases, which are the things the application can do. Then come the adapters, and outside are the tools, such as the web server and the database driver.\n\nIts dependency rule is short: source code may only know what lies further in. If a use case needs to save something, it says so in its own words, and code further out does the saving.\n\nThese styles overlap, and you can mix them. Choose the separation by what is likely to change on its own. For a small screen that only shows a report, plain layers may be easier to follow. If the rules are complex and the technology around them changes, ports are worth the extra code.',
      },
    ],
    examples: [{
      title: 'Prove the dependency direction with two tests',
      text: 'Define saveIfFree at the application boundary with an outcome of reserved or conflict. On startup, the application creates a database adapter and supplies it when constructing Reserve. Supplying a collaborator from outside the use case is dependency injection. A policy test supplies a memory adapter the same way. Either call to Reserve goes through the same Booking Store port. Run the same contract examples on the real database adapter, adding a concurrency check in which two attempts for one slot yield exactly one reservation. Passing the memory test checks the rule and dependency separation. The real adapter test checks that its storage behaviour fulfils the contract.',
    }],
    questions: [
      { prompt: 'A use case imports an adapter-specific database row as its return type. What dependency rule does that violate?', answer: 'The application layer now depends on a persistence implementation detail. The adapter should depend inward on the application contract.' },
      { prompt: 'What return type would remove a use case\'s dependency on an adapter-specific database row?', answer: 'Return a use-case-owned result, such as reservation ID and status. Translate the database row in the adapter and verify that the use case loads without the database package.' },
      { prompt: 'Two web entry points and a command-line importer need the same reserve workflow. Would you introduce three copies of the use case?', answer: 'Use three incoming adapters calling the same port where their promises match. A test can send equivalent requests through each and compare outcomes. Keep selection of transport and formatting in its adapter.' },
    ],
    sources: [sources.ports, sources.clean, sources.views],
  },
  {
    id: 'state-and-invariants',
    title: 'Identify the owner of changing state',
    summary: 'Decide who can change a booking and how other parts can read it safely.',
    outcome: 'Identify an invariant, the data authority that enforces it, and the acceptable lag of a read copy.',
    minutes: 16,
    markdown: true,
    prerequisites: ['software-contracts'],
    intuition: 'Two readers look at Room 2 at 14:00. Both screens say “free”, and both screens are right. They press Book within the same second. Only one of them can have the room. So a correct screen is not enough. Something else has to decide.',
    lab: 'booking-race',
    labPrompt: 'Step through “Look, then save” with reader B 20 ms later and count the bookings. Find the smallest delay that avoids the double booking. Then choose “One claim per slot” and go back to 20 ms.',
    labModelNote: 'The times are fixed, so the same settings always give the same result. In real use the delay varies, and the fault appears only now and then.',
    figureAfter: 'Make the decision atomic and isolate competing writes',
    conceptFigures: { 'Give a fact one write authority': 'one-door', 'Allow delayed copies only where the promise permits it': 'copy-lags-behind' },
    concepts: [
      {
        title: 'Give a fact one write authority',
        text: 'State is information that stays between operations, such as the list of bookings. To **commit** a booking is to finish the database operation and make its changes final. Brookfield uses a durable commit, which means that the saved booking survives a restart. An **acknowledgement** is the reply that tells the caller about the result.\n\nAn invariant is a rule that must be true after every commit. Here it is: at most one active booking for each room and slot.\n\nA rule needs a guard. The write authority is the one part that may create and change a fact. At Brookfield this is Bookings. Copies of the data may exist elsewhere, but every path that accepts a booking has to go through the same check. One importer that writes directly to the table is enough to break the rule.',
      },
      {
        title: 'Make the decision atomic and isolate competing writes',
        text: 'A transaction is a group of changes that the database treats as one. It is atomic: either all of its changes happen or none. Isolation describes how much transactions that run at the same time can notice of one another.\n\nThe dangerous pattern is to look first and save later. Two requests can both look, both see a free slot, and both save. Neither did anything wrong on its own.\n\nFor fixed slots there is a simple cure. The database allows only one active claim for each pair of room and slot. The second claim then has to fail. Save the claim, the booking and the result for the idempotency key in one transaction.',
        details: 'If several records determine eligibility, design transaction isolation and conflict handling around all of them. A serializable transaction gives outcomes consistent with some serial order. Applications must handle serialisation failures, often by retrying the entire transaction. See the optional refresher [Transactions and isolation anomalies](#course/database-engineering/db-acid-isolation-anomalies).',
      },
      {
        title: 'Allow delayed copies only where the promise permits it',
        text: 'Reading everything from one place can be slow, so systems keep copies. A replica is a full copy kept by another database. A projection is a copy in another shape, made for one question, such as a list of free rooms. A cache keeps a recent answer close at hand.\n\nEvery copy can be behind. Decide how far behind it may be, and what happens when it is further behind than that.\n\nThe list of free rooms may show a room that was booked a moment ago. This is acceptable, because Bookings checks again before it confirms.\n\nOther screens need more. After a reader has booked, their own booking must be there when they look. This promise is called read-after-write. The confirmation page can keep it by asking Bookings directly.',
      },
    ],
    examples: [{
      title: 'Two requests race for one slot',
      text: `Both readers are looking at Room 2 at 14:00. Bookings enforces one active claim per room and slot. In this trace A reaches the database first and B waits for the outcome of A’s claim.

| Time | Reader A path | Reader B path |
| --- | --- | --- |
| 0.00 s | Read: slot appears free | Read: slot appears free |
| 0.10 s | Attempted write: stage claim for R401 | Attempted write: same slot, wait on claim |
| 0.12 s | Commit: R401 is stored | Conflict: transaction ends without a booking |
| 0.13 s | Acknowledgement: confirmed R401 | Reply: slot already taken |

Both initial reads were accurate. If the database accepted another booking for B based on that earlier read alone, the invariant would break at B’s commit, when two active reservations would exist for the same slot. A reporting copy may still show the old availability at 0.20 s if its freshness allowance permits it. Every new booking still goes through Bookings.`,
    }],
    questions: [
      { prompt: 'Two kiosks see Room 4 at 16:00 as free. Kiosk A commits R501, then kiosk B commits R502 based on the same stale view, before either reply arrives. When does the booking invariant first break?', answer: 'At B\'s commit, when both reservations are durable for the same room and slot. The replies only report outcomes.' },
      { prompt: 'Two kiosks see Room 4 at 16:00 as free. Kiosk A commits R501, then kiosk B commits R502 based on the same stale view, before either reply arrives. What control should prevent the double booking?', answer: 'Enforce one active room-and-slot claim as part of the Bookings write, so a conflicting reservation cannot commit.' },
      { prompt: 'What changes if booking slots become arbitrary intervals rather than fixed half-hours?', answer: 'A unique room/start pair would permit 14:00–15:00 and 14:30–15:30. Define the invariant as no overlapping active intervals for the same room, then enforce overlap with an appropriate database constraint or transaction design. Test concurrent intervals with different start times.' },
      { prompt: 'A finance export and an online confirmation both want data from the nearest replica. Which requirement should decide routing?', answer: 'For the export, specify an acceptable staleness bound and show its snapshot time. For confirmation, require a read that sees the just-committed booking, using the authority or an eligible replica coordinated to include that write. Measure lag before using the replica for either promise.' },
    ],
    sources: [sources.transactions, sources.isolation],
  },
  {
    id: 'deployment-boundaries',
    title: 'Choose what ships and fails together',
    summary: 'Compare a modular monolith and separately deployable services using the same business responsibilities.',
    outcome: 'Separate module, release, process, data and failure boundaries in a design decision.',
    minutes: 14,
    prerequisites: ['application-architectures', 'state-and-invariants'],
    intuition: 'Bookings and Reminders are tidy, separate modules. Then a bug in the reminder code crashes the program, and nobody can book a room either. Separate code did not mean separate trouble. Would it help to run the reminders as a program of their own?',
    lab: 'runtime-dependency',
    labOptions: { initialMode: 'shared' },
    labPrompt: 'Start with the shared process and mark the reminder process as failed. Then choose separate processes, first with a blocking and then with a deferred handoff. Watch the booking outcome and the reminder outcome.',
    labModelNote: 'The fault is one crash of the reminder code. A blocking handoff waits for the answer. A deferred handoff stores a delivery intent with the booking, which is a lasting note that a reminder is still owed.',
    markdown: true,
    figureAfter: 'Distinguish the boundaries',
    conceptFigures: { 'Follow the failure dependencies': 'split-but-waiting', 'Compare cost and benefit over a concrete scenario': 'releases-overlap' },
    concepts: [
      {
        title: 'Distinguish the boundaries',
        text: '“Separate” can mean at least three things. Two parts can have separate code, run as separate processes, or be released separately. To deploy means to put a version into operation, and a release is such a version.\n\nA modular monolith is one application with clear modules inside. It is released as a whole. Calls between its modules stay inside the process, so they do not cross a network.\n\nA microservice is a service that can be deployed without its neighbours. Usually it covers one job and owns the data for that job.\n\nThere is something in between. A worker can run in its own process and still belong to the same release. Independent releases ask for more: contracts that tolerate different versions, clear ownership of data, and people who look after each service.',
      },
      {
        title: 'Follow the failure dependencies',
        text: 'A failure domain is a group of parts that can stop together because one thing fails. If Bookings and Reminders share a process, a crash stops both.\n\nSuppose you split them. If Bookings still waits for an answer from Reminders before it confirms, a reader still gets no confirmation while Reminders is down. The process survived, but the booking did not.\n\nOther things can be shared as well: the machine, the network, or a password that both use. So follow one real operation after a fault, step by step, and see where it stops. Only this shows whether the split helped.',
      },
      {
        title: 'Compare cost and benefit over a concrete scenario',
        text: 'One release has real advantages. One database can guard the rule about slots, and there is only one thing to install and watch.\n\nSeparate releases let the reminder team take back a bad version, or run more copies, without touching Bookings. The price is that both sides must cope with lost replies, with data that arrives late, and with version skew. Version skew means that different versions run at the same time. After each release, a new Bookings may talk to an old Reminders for weeks.\n\nBefore you split, write down the contract, the owner of each fact and the change that the split should make easier. If you only need protection from crashes, a separate worker in the same release may be enough.',
      },
    ],
    examples: [{
      title: 'Extract a delivery worker before splitting ownership',
      text: 'Keep the booking and its delivery intent in one atomic write. Run reminder delivery in a separate process. Return a confirmation immediately after the commit. During a 30 s delivery outage, bookings continue under the stated healthy-storage assumption and intents wait. Test the oldest intent age and delivery after recovery. This release layout can meet the isolation requirement while keeping reservation authority in one application.',
    }],
    questions: [
      { prompt: 'Two services deploy separately but each writes the other’s reservation tables. What does the split fail to buy?', answer: 'Independent changes remain difficult because each writer depends on the other’s schema and may violate its invariants. Assign a single writer to each fact and move other callers to a supported contract before treating deployments as independent.' },
      { prompt: 'The team needs only the ability to scale reminder delivery on opening day. What comparison should precede a full service split?', answer: 'Compare a separately scaled worker that shares the application release with an independently deployed service. Check whether each preserves one booking authority and maintains confirmation when the worker is down. Add the operational work of a separate release to the comparison.' },
    ],
    sources: [sources.services, sources.outbox],
  },
];
