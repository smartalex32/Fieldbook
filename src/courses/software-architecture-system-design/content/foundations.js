import { sources } from './sources.js';

export const foundations = [
  {
    id: 'architecture-drivers',
    title: 'What should drive a software architecture?',
    summary: 'State what the service must do for its users and decide what evidence would show that it works.',
    outcome: 'Write a scenario with an operating condition, response and measurable result.',
    minutes: 14,
    intuition: 'Brookfield library wants readers to reserve study rooms. A reader gets a blank screen on submitting a booking. Meanwhile a librarian sees the room occupied. Which promise did the software make and which part of its structure can keep that promise?',
    concepts: [
      {
        title: 'Make the consequential choices visible',
        text: 'Software architecture describes the important structures of the software, their relationships and the decisions that constrain them. In Brookfield, the browser sends a room and time, the request handler hands them to Bookings, and Bookings stores a reservation record. The handler can then reply with its booking ID. Choosing who can confirm that reservation and where the authoritative record is stored changes how multiple teams can work and what happens when equipment fails. A screen layout can usually change locally. A different authority for accepting bookings may alter every client, its records and the recovery procedure.',
      },
      {
        title: 'Translate a need into a quality scenario',
        text: 'A stakeholder is a person or group with an interest in the system. A need expresses their desired outcome. A measurable requirement makes a promise that can be checked under defined conditions. A quality attribute describes a property such as response time, reliability or ease of change. To make it actionable, name the source of a stimulus, the stimulus itself or triggering event, the operating environment, the affected part, the expected response and its measure. Include the workload and where measurement begins and ends.',
      },
      {
        title: 'Trace the promise to a decision and evidence',
        text: 'Traceability is the ability to follow a claim back to its reason and forward to the decisions and evidence that address it. Label the need N1, the software requirement Q1, the decision D1 and the test E1. If Q1 later changes from a normal-load target to a guarantee during a storage outage, D1 and E1 must be reviewed. Ask which choices would make the new promise impossible and ask the service owner who can approve a changed promise.',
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
    intuition: 'One branch changes its opening hours. The web form, the kiosk and a reminder job each have their own rule for whether a room can be booked. How many edits does the same decision require?',
    figureAfter: 'Draw dependencies in the direction of knowledge',
    concepts: [
      {
        title: 'Design around the decisions that change',
        text: 'Decomposition divides the software into parts with responsibilities. A module groups code behind an interface, the operations that other code may use. Abstraction exposes the relevant promise, such as “can this slot be booked?”, while omitting details like the way hours are stored. Encapsulation makes that hiding effective by limiting which callers can reach the representation. Move opening-hours rules and exception dates into Availability so both clients ask the same question. If reminders require a separate decision about delivery time, keep that decision with Reminders.',
      },
      {
        title: 'Distinguish coupling and cohesion',
        text: 'Coupling is the degree to which one part relies on another part’s decisions. The clients still depend on the meaning of an Availability answer and may depend on its timing. Hiding a table layout reduces one kind of coupling. Cohesion is how closely the responsibilities inside a part serve one purpose. Branch hours and holiday exceptions both determine bookability. Printing monthly activity serves a separate reporting purpose. A shared utility that collects unrelated rules may have few callers while still having weak cohesion.',
      },
      {
        title: 'Draw dependencies in the direction of knowledge',
        text: 'Draw a source dependency A → B when A needs an interface exported by B in order to compile or load. A cycle is a path of dependencies that leads back to where it began. If Availability imports Reporting, which imports Availability, a change in either interface can propagate around the cycle. Give Reporting a published input such as a list of confirmed reservations. Check imports in the build and check storage access too. A shared private table can create a dependency that the code import graph misses.',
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
    intuition: 'A reader presses Book again after the kiosk loses its connection. The first request might already have succeeded. How can the kiosk discover what happened without making a second reservation?',
    concepts: [
      {
        title: 'Give the boundary a behavioural promise',
        text: 'An interface contract tells callers what they must supply and what they can expect in return. Use the system-level contract to find both parties, what flows between them and who owns the outcome. A software contract also states preconditions, facts required before a call, and postconditions, promises after it returns. For reserve, the caller supplies a reader, a slot and an idempotency key. Bookings checks permission and slot availability at acceptance and, on success, stores a reservation before returning its identifier.\n\nFor an optional refresher, [Interfaces between owners](#course/systems-engineering/interface-contracts) follows the same distinction between an accepted record and the reply in a library return.',
      },
      {
        title: 'Make ambiguity and repetition explicit',
        text: 'A timeout is a caller giving up waiting after a stated duration. The callee may still have applied the request. Idempotency means repeating the same operation has the same intended effect as doing it once. Bookings can define an idempotency key per reader and operation, store it with the durable outcome, and make a repeat return the original outcome. Enforce one claim for each scoped key. If identical requests run concurrently, one owns the claim and saves the outcome. The other waits or retries the lookup, checks that its payload matches, and returns the saved result. Reject changed payloads under the same key. Set a retention period that covers the retry window and provide a status lookup for unresolved attempts.',
      },
      {
        title: 'Test a shared meaning across changes',
        text: 'The contract includes which conflicts are business outcomes and which failures are temporary. Two different valid requests can compete for one slot. That produces a conflict even if neither is a repeat. Add tests for the first success, an identical repeat, a conflicting key reuse, and a response lost after storing. For a new optional field decide what absence means. Run retained examples from older callers against the proposed implementation.',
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
    intuition: 'A developer wants to test weekend booking rules without running a web server or signing in to a database. The current test calls a route which imports a driver before it reaches the rule.',
    figureAfter: 'Ports and adapters separate policy from technology',
    concepts: [
      {
        title: 'Layered architecture classifies responsibilities',
        text: 'A layered architecture groups responsibilities such as presentation, application logic and persistence and applies rules about which layers may depend on which. A simple arrangement lets each layer call only the next lower layer. This gives a predictable path but can make business code depend on persistence details. A tier is a runtime or deployment partition. A three-tier web design might put the presentation, server-side application and database in separately operated locations. Three logical layers can also ship in one process.',
      },
      {
        title: 'Ports and adapters separate policy from technology',
        text: 'Hexagonal architecture expresses the application’s boundary through ports, or interfaces for a purposeful interaction. An adapter translates between a port and a technology. An incoming web adapter calls the Reserve use case. An outgoing database adapter implements the Booking Store port, which Reserve owns and depends on. A test can provide an adapter backed by memory. At runtime Reserve calls the injected adapter through the port. In source code the adapter imports the port and Reserve can load without importing the adapter.',
      },
      {
        title: 'Clean Architecture adds an ordering of policy',
        text: 'Clean Architecture separates enterprise rules, application use cases, interface adaptation and external details. Its dependency rule makes the code that handles outside tools depend on the application rules. The rules themselves can run without those tools. An inner use case defines the output it needs and outer code supplies the implementation. The styles overlap and can coexist. Choose the separation by what needs to vary independently. A direct layered design for a small read-only reporting screen may be easier to follow. A complex core with changing delivery and persistence mechanisms benefits more from explicit ports.',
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
    intuition: 'Two readers see Room 2 free at 14:00. They submit within the same second. Both saw accurate information when their screens loaded. Only one can receive a confirmed slot.',
    concepts: [
      {
        title: 'Give a fact one write authority',
        text: 'State is information that persists between operations. To **commit** a booking means to finish the database operation successfully and make its changes final. Brookfield uses a durable commit, so the saved changes survive a restart of the database. An **acknowledgement** is the reply reporting the result to the caller. An invariant is a condition every committed state must satisfy, such as at most one active reservation per room and fixed slot. A write authority is the component permitted to establish and change that fact. Two copies may store it, but every accepting path has to enforce the same rule. Name the owner, which changes it accepts, and what confirms acceptance.',
      },
      {
        title: 'Make the decision atomic and isolate competing writes',
        text: 'An atomic transaction applies all its changes together or none of them. Isolation describes how concurrent transactions’ intermediate work and outcomes interact. An unchecked “read free, then insert” can let two callers pass the same check. For discrete slots, Bookings can enforce a unique active claim on the room-and-slot pair at the database. Commit the claim, booking and idempotency result in one transaction.',
        details: 'If several records determine eligibility, design transaction isolation and conflict handling around all of them. A serializable transaction gives outcomes consistent with some serial order. Applications must handle serialization failures, often by retrying the entire transaction. See the optional refresher [Transactions and isolation anomalies](#course/database-engineering/db-acid-isolation-anomalies).',
      },
      {
        title: 'Allow delayed copies only where the promise permits it',
        text: 'A replica is a copy of data maintained across storage instances. A projection reshapes existing facts for a lookup or report. A cache keeps a faster copy of an answer. Each can lag the authoritative record. Define a freshness limit and the behaviour when it cannot be met. An availability list may show a recently booked slot until it refreshes, provided confirmation still checks the authority. Read-after-write is a promise that a subsequent eligible read can see the acknowledged write. The confirmation screen can honour it by consulting the authority for that receipt.',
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
    intuition: 'Bookings and Reminders have clean code boundaries. A bug in the reminder sender can still stop the process running both. The team is considering sending reminders from a separate process.',
    lab: 'runtime-dependency',
    labOptions: { initialMode: 'shared' },
    labPrompt: 'Start with shared deployment. Mark the reminder process failed, then compare separate deployment with blocking and deferred handoff. Watch Booking outcome and Reminder outcome.',
    labModelNote: 'The shared fault stops the whole application process. The booking store remains healthy, and a deferred handoff stores a delivery intent with the booking. A delivery intent is a durable record that a notification is owed.',
    concepts: [
      {
        title: 'Distinguish the boundaries',
        text: 'A modular monolith is a system deployed as a single application with explicit internal module boundaries. In-process calls avoid a network hop between those modules. A microservice is a service designed for deployment independent of its peers, typically around a capability it can own. Separate processes alone can run the same application release. Independent deployment also needs compatible contracts, data ownership and an operational team that can run the service.',
      },
      {
        title: 'Follow the failure dependencies',
        text: 'A failure domain groups parts that can stop working together when one resource fails. When Bookings and Reminders share a process, a fatal process failure takes both down. After splitting them, if Bookings still waits for Reminders before confirming, a reminder outage can keep readers from getting confirmation. A host, network or credential shared across processes is another common dependency. Follow the actual operation after a fault to see whether a split produces the isolation you need.',
      },
      {
        title: 'Compare cost and benefit over a concrete scenario',
        text: 'One deployable can enforce the slot invariant in one database and keep operations simple. Independent deployment may let the reminder team roll back a release or scale it without redeploying Bookings. In exchange the design must handle ambiguous communication, version skew, more operational signals and lag between state changes and readers of that state. Before moving authority, make the contract, the owner and the change scenario explicit. A separate worker is also an option when the system needs process isolation but the teams release together.',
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
