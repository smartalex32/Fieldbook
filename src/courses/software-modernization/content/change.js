import { lesson, reading, explanation, practice } from './lesson.js';
import { maintenance, sei, strangler, abstraction, overlap, postgres } from './sources.js';

export const strategy = [
  reading({
    id: 'move-one-part-at-a-time',
    title: 'Move one part at a time',
    summary: 'Choose one part of a system to move and explain how to tell whether the move worked.',
    minutes: 5,
    prerequisites: ['recover-architecture', 'compare-behaviour'],
    intuition: 'The fee quote can change without moving the operator’s whole workflow. A loan remains open after the quote is shown and the nightly report still relies on it.',
    concepts: [
      explanation('Draw the transition as a working design', 'Incremental migration moves a system in usable parts. A migration slice is one bounded piece of work with an outcome, a group of affected callers or records, and a way to decide when the move succeeds. During the transition the old and new capabilities coexist. Sketch who answers each request and who owns the data in that intermediate state.'),
      explanation('Find a place to choose the implementation', 'A seam is a point where a system can select an implementation. A route is the rule assigning a request to a handler. One seam sits at a request route, another behind a function or interface. Both let the rest of the service continue during the move. The right seam depends on which outcomes and shared state must move together.'),
    ],
    sources: [sei('chapters 3 and 13'), strangler, abstraction],
  }),
  lesson({
    id: 'choose-a-migration-slice',
    title: 'Choose an incremental slice',
    summary: 'Choose a part to move based on what it costs to run both versions and how you could switch back.',
    minutes: 15,
    prerequisites: ['move-one-part-at-a-time', 'prioritise-debt'],
    intuition: 'The team can move quote calculation now or wait until it can move all loan writes together. Each option has a different cost during the transition.',
    concepts: [
      explanation('Choose a business capability', 'One capability produces a useful result, such as displaying a fee quote. Moving by capability can limit the number of operators and records affected. Moving all code in a technical layer may force unrelated work to switch together. Use the recovered graph to find the smallest scope in which the client still completes its task.'),
      explanation('Compare the credible alternatives', 'Repair in place when the existing boundary is suitable and the main cost is internal change. Extract when independent ownership or deployment justifies a temporary integration cost. Replace together only if the boundary cannot be split safely and the team has strong conversion, outage and recovery evidence. Keeping two paths running costs money and attention. Include someone responsible for ending the overlap.'),
      explanation('Set the end of this increment', 'Name the affected users, dependency owners, acceptance evidence and fallback. Write a transition record that states which system receives writes. If write ownership is uncertain, start with a genuinely read-only operation or use an isolated replay. Set a holding condition when required evidence is missing and an exit date to revisit prolonged coexistence.'),
    ],
    examples: [
      explanation('Decide between a quote move and accepting loans', 'Quotes return text and have no lasting effect in the workshop model. An acceptance changes the loan ledger and can be replayed after a missing response. Move quotes first. Leave acceptance with one writer. Keep receipts and reports in the acceptance scope because they consume the saved quote. An operator can still finish a loan if the quote route returns to the earlier implementation.'),
    ],
    questions: [
      practice('A team proposes replacing the web tier and all tables in one maintenance window to avoid any compatibility code. What concrete evidence should it compare against a staged quote move?', 'Compare outage constraints, validated state conversion, downstream consumer coverage, recovery for acknowledged writes and rehearsed duration. Also estimate the staged move’s extra routing and adapter upkeep. The costs and risk of both designs belong in the decision.'),
      practice('Two paths agree on the displayed quote but update different loan identifiers during acceptance. What can stay in the first release?', 'Limit the first release to side-effect-free quotes. Keep acceptance with the established writer until the identifier and replay rules can be demonstrated in the new path.'),
    ],
    sources: [maintenance, sei('chapters 3, 12–17')],
  }),
  lesson({
    id: 'route-by-capability',
    title: 'Route by capability with Strangler Fig',
    summary: 'Choose which requests reach the new implementation and explain how to test the route and the way back.',
    minutes: 16,
    prerequisites: ['choose-a-migration-slice'],
    illustration: true,
    figureAfter: 'Move one capability from the outside',
    intuition: 'A training desk can try the new quote path while the main desk and its pending loans continue on the earlier application.',
    concepts: [
      explanation('Move one capability from the outside', 'Imagine adding a router in front of the old booking system. It becomes the **routing boundary**, where the team chooses which implementation handles each kind of request. The **Strangler Fig** pattern uses a boundary like this to move one capability at a time. First route requests through the boundary to the earlier handlers. Add the new quote handler, route a limited group to it and leave loan acceptance with the established writer. Treat the router as part of the service. Its error handling and availability matter to every path it fronts.'),
      explanation('Separate shadowing, flags and live routes', 'A feature flag is a setting that selects behaviour without a new deployment. A cohort is a defined group of requests, people or records. Shadow traffic runs a comparison in an isolated or side-effect-free path while the earlier system still answers. Live routing sends the selected cohort to the candidate for the real result. A routing decision or flag does not synchronise stored formats or give a second handler write authority.'),
      explanation('Account for callers that bypass the seam', 'Keep cohort assignment stable where one user interaction spans several calls. Identify batch jobs and direct consumers that do not traverse the router. An earlier service can still have an active downstream job at the end of a successful route migration. Count every path and keep an owner for the overlap.'),
    ],
    examples: [
      explanation('Move the route while keeping one writer', 'The router forwards quote requests from training desks to the new read-only calculator. Everyone else receives the old quote. All acceptances still go to the established writer. A shadow comparison for a fee quote may run twice and check exact output. An acceptance shadow uses isolated state or a replay ledger with outbound messages disabled.'),
    ],
    questions: [
      practice('A flag sends 10% of quote operations to the candidate. How should the team interpret “no failures” in an earlier-only billing job?', 'The job gives no evidence about the candidate route. Test the new cohort directly and inventory the billing job as a separate consumer when discussing retirement.'),
      practice('A user sees different handlers across consecutive calls within one session. What routing change could support predictable comparisons?', 'Use a stable cohort key at the scope the contract needs, such as a desk or session. Record the assignment and keep reads and writes consistent with that scope.'),
    ],
    sources: [strangler, sei('chapters 13 and 15')],
  }),
  lesson({
    id: 'switch-behind-an-interface',
    title: 'Switch suppliers with branch by abstraction',
    summary: 'Plan how to switch calculators without changing how their callers ask for a quote.',
    minutes: 15,
    prerequisites: ['route-by-capability'],
    intuition: 'The calculator sits inside the booking process. The team wants to change suppliers without moving the booking request to a second process.',
    concepts: [
      explanation('Introduce a small calling shape', 'Branch by abstraction inserts an interface inside the system so clients can use either of two implementations. For example, both calculators can accept the same decimal text and return the fee the same way. This shared agreement about inputs, results and errors is the **abstraction**. First make callers use it with the existing implementation and verify unchanged behaviour. Leave the replacement inactive until its own evidence is ready.'),
      explanation('Switch on a meaningful test boundary', 'Adapt the old calculator to a fee interface taking exact decimal text and returning two-place text. The new calculator can implement the same method in the same deployable application. Use comparison fixtures to challenge both suppliers. Select the old or new supplier for the affected scope through configuration that has a known fallback.'),
      explanation('Budget for removing temporary structure', 'This approach can avoid a new network hop, but a careless interface can lock in every quirk of the original supplier. Start with the client’s required result. A newly extracted service also adds deployment and network responsibilities. Keep the useful fee contract and remove the old binding and temporary switch after retirement evidence is complete.'),
    ],
    examples: [
      explanation('Plan two compatible releases', 'Release one moves all fee callers to the new fee interface backed only by the old supplier. Replay baseline cases and inspect report output. Release two adds the candidate alongside it. Compare the exact midpoint and the formatted result, then expose the candidate to a small cohort. A team can combine this internal protection with a later Strangler Fig route move.'),
    ],
    questions: [
      practice('Two callers still invoke the concrete calculator directly. What does the switch cover?', 'It covers calls through the abstraction only. Either migrate and test the two direct callers first or document that they intentionally remain outside the switch and retain the concrete supplier until they are handled.'),
      practice('Why do the interface change and decimal library change deserve separate evidence?', 'The first comparison tests that callers still reach the same supplier through the new interface. The second compares the two suppliers through one tested interface. Keeping both comparisons gives a way to localise a divergence.'),
    ],
    sources: [abstraction, overlap, sei('chapter 13')],
  }),
];

export const coexistence = [
  reading({
    id: 'keep-two-versions-working',
    title: 'Keep two versions working together',
    summary: 'Explain how an older reader and a newer writer can overlap without losing meaning or ownership.',
    minutes: 6,
    prerequisites: ['route-by-capability'],
    intuition: 'The old loan screen stores days as text, while the next revision would like to store them as integers. A report still reads the text from yesterday’s loans.',
    concepts: [
      explanation('Give each value an authority', 'During coexistence, different versions operate at the same time. A **source of truth** is the record or system the team agrees to trust if copies of a value disagree. Keep a named owner for writes and say which copy readers should trust in each phase. A transaction groups related changes so a database can commit the group as a unit. See [Transactions and isolation anomalies](#course/database-engineering/db-acid-isolation-anomalies) for how other transactions can observe concurrent work.'),
      explanation('Expand, migrate, then contract', 'Expand-and-contract introduces a compatible new representation, moves clients and existing data while both representations can work, and removes the old form after the move and recovery window. A reader is code that consumes the value. A writer is code that creates or updates it. Test these roles independently because deploying a new reader says little about earlier writers.'),
    ],
    sources: [overlap, sei('chapters 8, 10 and 13')],
  }),
  lesson({
    id: 'evolve-api-contracts',
    title: 'Evolve an API contract',
    summary: 'Check which callers can still use the service after its application programming interface (API) changes.',
    minutes: 17,
    prerequisites: ['keep-two-versions-working', 'read-a-behaviour-contract'],
    intuition: 'The new provider adds a field for the notice policy. An older desk client refuses to display the response.',
    concepts: [
      explanation('Give compatibility a direction', 'A provider implements the application programming interface (API). A client calls it. A compatible change lets a specified client and provider pair still fulfil its promises. Test old and new on both sides. Keep error codes, amount units, null rules, ordering and retry behaviour in view. Adding a field can break a client that rejects unknown fields.'),
      explanation('Use explicit translation when meaning changes', 'An adapter translates between interfaces or representations. A new quote might return integer minor currency units. The old receipt still expects decimal text such as `12.30`. Keep an old endpoint that adapts the new internal value to the old meaning, or publish a separately negotiated version and migrate clients with an owner and deadline. When adding fields, verify what the new reader does if an older provider omits them.'),
      explanation('Test from real consumer expectations', 'A consumer contract test represents what a caller relies on. When you can, run the code that writes the response, loads it and uses it in a real client at least once. A **mock** stands in for a dependency and can miss a mismatch between those steps. Include strict readers, mixed deployed versions, error states and the support window. Record which pairs the rollout requires. If an unsupported pairing can occur during rollback, change the rollout or supply an adapter.'),
    ],
    examples: [
      explanation('Review four pairs for the notice response', 'Version 1 returns `{"noticeDays":0}`. Version 2 adds optional `"policy":"same-day"` and preserves `noticeDays`. The old client is strict about extra fields. The new client works without `policy`.\n\n| Client | Version 1 provider | Version 2 provider |\n| --- | --- | --- |\n| Old strict client | Works | Rejects extra field |\n| New tolerant client | Works with absent policy | Works |\n\nDeploy and verify the tolerant reader first or keep the original response shape for old callers through an adapter. A passing new/new test cannot justify serving version 2 to the earlier client.'),
    ],
    questions: [
      practice('The old provider omits policy and the new desk now requires it. Which matrix position fails first on a desk-first rollout?', 'New client with old provider fails. Supply a defined default or prevent that pair from receiving requests during rollout and rollback.'),
      practice('The response keeps the field name fee and changes its meaning from dollars to cents. What keeps an earlier receipt correct?', 'Give the new representation its own contract and translate the old response at its boundary. Verify the receipt receives the original currency units and two-place text across the version combinations it can see.'),
    ],
    sources: [overlap, sei('chapters 11–13')],
  }),
  lesson({
    id: 'migrate-data-formats',
    title: 'Move stored data without losing writes',
    summary: 'Keep edits safe while you copy old records. Compare the two versions of each record before switching where readers get their data.',
    minutes: 22,
    prerequisites: ['keep-two-versions-working', 'evolve-api-contracts'],
    lab: 'notice-data',
    labPrompt: 'Expand, copy from text and compare by key. Select Compatible writer and try to promote reads before making an edit. Then switch to Earlier writer, apply the late edit and compare again. Inspect R2. Switch back to Compatible writer, apply a new edit, compare by key and retry promotion.',
    labModelNote: 'The three-row store uses ordered events. Selecting a writer supplies a deployment assumption. A new edit under that assumption shows whether the selected writer changed both fields. Promotion also needs a current, matching comparison by key.',
    intuition: 'All three loan rows have been copied when the older writer edits one. Both columns still have three rows with values.',
    concepts: [
      explanation('Expand and control the writers first', 'Add a nullable integer `notice_days_new` beside the authoritative text field. In this storage example, text `"00"` and `"0"` both represent zero days. The stored format contract is distinct from the application input contract, which rejects JSON strings. A dual write updates both representations. When they share one database, update them in one transaction and confirm older writers cannot bypass the update rule. Independent stores can partially succeed. Keep one write authority and use durable change records, replay and reconciliation when atomic updates are unavailable.'),
      explanation('Copy history so retries can converge', 'A **backfill** fills in the new field for records that already exist. Work in small batches and track how far you got with a stable record identifier so you can resume after an interruption. Idempotent here means repeating the same copy has the same intended effect. Use the current source value at update time, or a version check, so absent or stale derived rows can be repaired without replacing a newer authorised value. Quarantine unparseable values for a policy decision and count them.'),
      explanation('Compare values under a common point of reference', 'A dual read uses both forms to compare or sometimes to fall back. Before promoting, compare normalised values by key, check unmatched keys and confirm that writes made during the copy are covered by a shared snapshot or catch-up record. Equal counts can coexist with a stale value. Fallback can conceal missing target rows, so meter fallback and require an explicit exit criterion.'),
      explanation('Separate engine constraints from business checks', 'In PostgreSQL 17 an added check constraint marked `NOT VALID` checks new inserts and updates while deferring the verification scan of existing rows. A later `VALIDATE CONSTRAINT` checks the existing rows with a `SHARE UPDATE EXCLUSIVE` lock. Plan for lock acquisition and load for both operations. A check such as `notice_days_new BETWEEN 0 AND 30` permits nulls, and range validation cannot prove exact correspondence with the earlier text. Retire the old column only after readers, writers and recovery are ready.'),
    ],
    examples: [
      explanation('Reconcile a late edit', 'Loans R1, R2 and R3 are copied as 0, 7 and 14 days. An older writer changes R2 from text `"7"` to `"9"`. There are still three old and three new values. Comparing the values loan by loan reveals the mismatch. R2 has 9 days in the text field and 7 in the new field. Keep text authoritative and route writes through the compatible update rule. Repair R2 from text, or observe an authorised edit that changes both fields to a new value, as in the lab. Verify the active writer and repeat the keyed comparison before promotion.'),
    ],
    questions: [
      practice('The new column has a valid PostgreSQL range constraint, and counts match. R2 still contains a stale 7. Which check closes that gap?', 'Compare the old and new values by a stable key at the same logical point. A valid range permits both 7 and 9 and cannot tell which value matches the earlier record.'),
      practice('A process writes two stores. The first commits and the second times out. What evidence belongs in the retry design?', 'Record which store owns the value, persist a replayable change with a stable operation identity, and verify the final value in both stores. A timeout leaves the second write’s outcome uncertain. Idempotent replay and reconciliation must handle either outcome.'),
    ],
    sources: [overlap, postgres, sei('chapters 8, 10 and 13')],
  }),
  lesson({
    id: 'replace-a-frontend-route',
    title: 'Replace a frontend route',
    summary: 'Roll out a replacement screen and verify that an operator can complete the same task on both versions.',
    minutes: 16,
    prerequisites: ['route-by-capability', 'evolve-api-contracts'],
    relevance: 'Refresh keyboard, focus and status evidence in [UI, end-to-end and accessibility checks](#course/software-testing-quality-engineering/ui-and-accessibility).',
    intuition: 'An operator starts a loan amendment just before a frontend deployment. The new screen needs to support the same save and retry task.',
    concepts: [
      explanation('Begin with a complete task', 'A frontend is the part the user interacts with. Route one useful task, such as checking and amending a renewal notice, through a new screen with the same back-end writer. Keep deep links, keyboard navigation, focus after errors and success announcements in the acceptance contract. Record the draft and saved state the screen has to preserve.'),
      explanation('Coordinate state across releases', 'A saved browser bookmark or an already open tab can live longer than a deployment. Test older and newer assets against supported providers, including the route opened directly and a refresh during an edit. A feature flag can select the frontend, while the application programming interface (API) adapter keeps its contract distinct. Decide whether unsaved drafts can be transferred or need a safe prompt before switching.'),
      explanation('Check authorisation and effects at their owner', 'Move a route when you have checked identity, permissions and input handling for both versions. Check access at the service boundary as well as presentation of permitted actions. Test an authorised save, a denied save, a failed reply after a commit and a successful repeat. Record the lasting result and the feedback the user can perceive.'),
    ],
    examples: [
      explanation('Verify the zero-day edit from both frontends', 'A keyboard-only operator opens a loan by its saved link, enters 0 days, saves, reloads and hears a confirmation that says “Notice on the due date”. Inspect the saved record and repeat the request under the same identity. Compare both screens’ observable outcomes with a single write authority. Include an expired session and a retry after reconnecting.'),
    ],
    questions: [
      practice('A frontend flag changes the form while an existing tab still serves a cached older version. What should the read and save paths support?', 'They should support the privately cached old client and the new client for the declared overlap window. Exercise both with version-paired contracts and preserve one source of truth for writes.'),
      practice('The candidate passes a screenshot review but saves twice when a reply is lost. What should the migration owner do?', 'Keep the save route with the earlier writer or hold the rollout until replay is verified. Capture the two committed effects as a concrete divergence and exercise the user’s retry flow as well as the service records.'),
    ],
    sources: [strangler, overlap, sei('chapters 2 and 11')],
  }),
];
