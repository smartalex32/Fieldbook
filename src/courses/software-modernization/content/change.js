import { lesson, reading, explanation, practice } from './lesson.js';
import { maintenance, sei, strangler, abstraction, overlap, postgres } from './sources.js';

export const strategy = [
  reading({
    id: 'move-one-part-at-a-time',
    title: 'Move one part at a time',
    summary: 'Choose one part of a system to move and explain how to tell whether the move worked.',
    minutes: 5,
    prerequisites: ['recover-architecture', 'compare-behaviour'],
    intuition: 'A shop that stays open during a renovation does not empty the whole building. It moves one shelf, checks that customers can still find everything and then moves the next.\n\nThe workshop can do the same with its software. The new program shows the fee, while loans, notices and the report stay where they are.',
    figureAfter: 'Draw the transition as a working design',
    conceptFigures: {
      'Find a place to choose the implementation': 'two-seams',
    },
    concepts: [
      explanation('Draw the transition as a working design', '**Incremental migration** moves a system in parts that people can use straight away. One such part is a **migration slice**. It has a result that somebody can see, a known group of callers or records, and a way to tell whether the move worked.\n\nBetween the first slice and the last, old and new parts work together. Draw that state too. For each request it should show who answers, and for each kind of data who may change it.'),
      explanation('Find a place to choose the implementation', 'A **seam** is a place where the system can choose between two versions without the caller noticing. One kind of seam is a **route**: a rule at the entrance that sends a request to one program or another. Another kind lies inside a program, behind a function that can call either of two versions.\n\nWhich seam is right depends on what has to move together. If two results share the same stored data, they usually move in the same slice.'),
    ],
    sources: [sei('chapters 3 and 13'), strangler, abstraction],
  }),
  lesson({
    id: 'choose-a-migration-slice',
    title: 'Choose an incremental slice',
    summary: 'Choose a part to move based on what it costs to run both versions and how you could switch back.',
    minutes: 15,
    prerequisites: ['move-one-part-at-a-time', 'prioritise-debt'],
    intuition: 'You are moving house with a small van. You could take everything you need for one room, sleep there tonight and fetch the rest tomorrow. Or you could take all the chairs from every room and have nowhere to sit at either end.\n\nA software move has the same choice: one complete task at a time, or one layer of everything.',
    figureAfter: 'Choose a business capability',
    conceptFigures: {
      'Compare the credible alternatives': 'overlap-cost',
      'Set the end of this increment': 'quote-first',
    },
    concepts: [
      explanation('Choose a business capability', 'A **capability** is something the system does for a person from start to finish, such as showing a fee quote. A **technical layer** is a kind of code, such as all screens or all data storage.\n\nMove by capability where you can. A mistake then affects one task and the people who do it. If you move a layer, every task changes on the same day. Use your dependency map to find the smallest slice with which the caller can still finish the task.'),
      explanation('Compare the credible alternatives', 'There are three honest candidates:\n\n- **Repair in place** if the part is well separated and only its inside is costly to change.\n- **Extract** a part if another team should own it or release it alone. You then pay for two versions for a while.\n- **Replace everything at once** only if the parts cannot be separated and the team has practised the data conversion, the outage and the way back.\n\nTwo running versions cost money and attention every week. Name the person who will end the overlap, and agree on a date.'),
      explanation('Set the end of this increment', 'Write down who is affected, who owns the connected parts, what result you need to see and how you would go back. Also write down which system may store changes. Only one should.\n\nIf you do not yet know who writes the data, begin with something that only reads. Decide in advance what makes you pause, such as a missing test result.'),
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
    intuition: 'A railway junction sends each train to the left or to the right. The passengers do not have to know which track was built last year. If the new track has a problem, the points are set back.\n\nThe workshop puts such a junction in front of its software. Quotes from the training desk take the new track, and everyone else stays on the old one.',
    figureAfter: 'Move one capability from the outside',
    conceptFigures: {
      'Separate shadowing, flags and live routes': 'shadow-or-live',
      'Account for callers that bypass the seam': 'around-the-router',
    },
    lab: 'route-share',
    labPrompt: 'Play the traffic with every request on the old side. Then send the quotes of the training desk to the new version, and after that the quotes of both desks. Look at who still needs the earlier application. Last, move the saves as well and see how many programs write to the ledger.',
    labModelNote: 'Four callers of an invented workshop. The router works without delay and never fails here. In a real system it has to be operated and tested like every other part.',
    concepts: [
      explanation('Move one capability from the outside', 'Put a **router** in front of the old application. It is the **routing boundary**, the place where the team chooses which version answers each kind of request. At first it sends everything to the old version, so nothing changes. Then add the new quote program and send it the quotes of a small group.\n\nThis way of growing the new system around the old one is called the **Strangler Fig** pattern, after a plant that grows around a tree. The router is now part of the service. If it fails, everything behind it is unreachable.'),
      explanation('Separate shadowing, flags and live routes', 'Four words are easy to mix up:\n\n- A **feature flag** is a setting that switches a behaviour on without a new release.\n- A **cohort** is a chosen group, such as all requests from the training desk.\n- **Shadow traffic** is a copy sent to the new version for comparison. The old version still answers.\n- **Live routing** sends real requests to the new version, and people work with its answers.\n\nNone of these moves any data. Turning on a flag does not give the new version permission to store loans.'),
      explanation('Account for callers that bypass the seam', 'If one task needs several requests, send them all to the same version. Otherwise a person can see one fee on the first page and another on the next. Use something stable to decide, such as the desk.\n\nThen look for callers that never pass the router: scheduled jobs, reports, other programs. The router may say that 100% of its requests go to the new version while a nightly job still needs the old one.'),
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
    intuition: 'A wall socket does not care which lamp you plug in. You can change the lamp without opening the wall, because both sides agreed on the shape of the plug.\n\nThe fee calculator sits deep inside the booking program. If booking asks through an agreed shape, the team can swap the calculator without touching booking again.',
    figureAfter: 'Introduce a small calling shape',
    conceptFigures: {
      'Switch on a meaningful test boundary': 'two-releases',
      'Budget for removing temporary structure': 'scaffold',
    },
    concepts: [
      explanation('Introduce a small calling shape', '**Branch by abstraction** puts an interface inside the program, between the callers and the part you want to replace. The **abstraction** is the agreement about what goes in, what comes out and which errors can occur. Here an amount goes in as text and a fee comes back as text.\n\nMove all callers to the interface while the old calculator still does the work. Nothing should change for anyone. Only then build the new calculator behind it.'),
      explanation('Switch on a meaningful test boundary', 'Both calculators now answer the same question in the same form, so you can run the same fixtures against each. Do it in two releases. The first tests the new way of calling. The second tests the new calculator. If a fee changes, you know which step to look at.\n\nA setting chooses the calculator for a small group first. Write down which value of that setting brings the old one back.'),
      explanation('Budget for removing temporary structure', 'This approach needs no extra network connection, because both versions live in the same program. Two things can still go wrong. If the interface copies every oddity of the old calculator, you keep the oddities. If the old calculator and the switch are never removed, you maintain them for years.\n\nBegin with what the caller really needs. Plan the clean-up as part of the work.'),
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
    intuition: 'A family changes from a paper calendar to a shared one on the phone. For two weeks both are in use. If the dentist appointment is on Tuesday in one and on Thursday in the other, somebody has to know which one counts.\n\nThe workshop has the same problem when it stores a number of days in two forms.',
    figureAfter: 'Expand, migrate, then contract',
    conceptFigures: {
      'Give each value an authority': 'who-is-right',
    },
    concepts: [
      explanation('Give each value an authority', 'While two versions run side by side, called **coexistence**, a value may be stored twice. The **source of truth** is the copy that everyone agrees to trust when the two differ. For each phase, name the one program that may change the value and the copy that readers should use.\n\nIf both copies live in one database, a **transaction** can change them together. It is a group of changes that is stored as a whole or not at all. See [Transactions and isolation anomalies](#course/database-engineering/db-acid-isolation-anomalies).'),
      explanation('Expand, migrate, then contract', '**Expand-and-contract** changes a stored form in three steps:\n\n1. **Expand**: add the new form beside the old one.\n2. **Migrate**: fill it and move the programs over, one at a time.\n3. **Contract**: remove the old form when nobody needs it, not even for a recovery.\n\nA **reader** uses the value. A **writer** creates or changes it. Check them separately. A new reader that works well tells you nothing about an old writer that still fills only the old form.'),
    ],
    sources: [overlap, sei('chapters 8, 10 and 13')],
  }),
  lesson({
    id: 'evolve-api-contracts',
    title: 'Evolve an API contract',
    summary: 'Check which callers can still use the service after its application programming interface (API) changes.',
    minutes: 17,
    prerequisites: ['keep-two-versions-working', 'read-a-behaviour-contract'],
    intuition: 'You write to a friend and add a second page with a map. Your friend’s old letter box only takes one sheet, so the whole letter comes back.\n\nThe workshop’s new service sends one extra field with each notice. Nothing was removed, and still an older desk program refuses the reply.',
    figureAfter: 'Give compatibility a direction',
    conceptFigures: {
      'Use explicit translation when meaning changes': 'cents-adapter',
      'Test from real consumer expectations': 'mock-misses',
    },
    lab: 'version-pairs',
    labPrompt: 'Release the service first and step through the rollout. Watch for the moment when a strict old client meets the new service. Then release the client first and step through again. Last, go back to “Service first” and add the adapter.',
    labModelNote: 'Two desks and two copies of the service. In every step, any desk can reach any copy. The new client works without the policy field, as in the worked example.',
    concepts: [
      explanation('Give compatibility a direction', 'The **provider** is the program that answers requests to an **application programming interface (API)**. The **client** is the program that asks. During a rollout, old and new clients can meet old and new providers. That makes four pairs, and each needs an answer.\n\n“Compatible” is a statement about a pair. A new client may cope with an old provider while an old client fails with a new one. An added field is harmless to a client that ignores what it does not know. It breaks a strict client that refuses unknown fields.'),
      explanation('Use explicit translation when meaning changes', 'Sometimes the meaning changes and not only the shape. The new service returns 1230 cents, and the old receipt expects the text `12.30`. An **adapter** is a small piece of code that translates between the two.\n\nThe other way is a new version of the interface under its own address, with a date by which every client has moved. When you add a field, also decide what the new client does if an old provider does not send it.'),
      explanation('Test from real consumer expectations', 'A **consumer contract test** checks what one caller really relies on. A **mock** is a stand-in for the other program. It is fast, but it only knows what somebody told it, so it can be wrong in the same way as you are.\n\nAt least once, let the real service write a reply and the real client read it. Include the strict client, error replies and every pair that can meet, also on the way back after a problem. If a pair cannot work, change the order of the rollout or add an adapter.'),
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
    intuition: 'You copy the phone numbers from an old address book into a new one. Halfway through, your sister writes a changed number into the old book. Both books still have the same number of entries, and one of them is wrong.\n\nThe workshop copies the notice periods of its loans in the same way, while an old program keeps on writing.',
    figureAfter: 'Compare values under a common point of reference',
    conceptFigures: {
      'Expand and control the writers first': 'writer-bypass',
      'Copy history so retries can converge': 'backfill-cursor',
      'Separate engine constraints from business checks': 'range-check',
    },
    labPrompt: 'Expand, copy from text and compare by key. Select Compatible writer and try to promote reads before making an edit. Then switch to Earlier writer, apply the late edit and compare again. Look at loan R2 in the table. Switch back to Compatible writer, apply a new edit, compare by key and promote the reads.',
    labModelNote: 'Three loans and one change at a time. The selection says which program you believe is writing, and each edit shows what such a program does to both fields. Real migrations also have simultaneous changes, unreadable old values and programs nobody knew about.',
    concepts: [
      explanation('Expand and control the writers first', 'Add the new field first and leave it empty. Here it is a whole number called `notice_days_new`, beside the old text. In this old text field both `"00"` and `"0"` mean zero days. That is a rule about storage. The rule for requests, which refuses text, is a different one.\n\nA **dual write** changes both fields. If they are in one database, do it in one transaction, and make sure that no old program can change the text alone. If they are in two separate stores, one write can succeed and the other fail. Then keep one trusted store, save each change so that it can be sent again, and compare the stores regularly.'),
      explanation('Copy history so retries can converge', 'A **backfill** fills the new field for loans that already exist. Copy in small batches and store how far you got, for example the number of the last loan. After an interruption you go on from there.\n\nMake the copy **idempotent**: doing it twice has the same result as doing it once. Always read the current text when you copy, so that a repeated copy does not bring back an older value. Set aside texts that are not numbers, count them and ask the owner what they should mean.'),
      explanation('Compare values under a common point of reference', 'A **dual read** reads both fields in order to compare them. Before the readers move to the new field, compare the values loan by loan under the same key. A **key** is the name that identifies a record, here the loan number. Equal totals are not enough.\n\nCompare both fields at the same moment, or include the changes that arrived during the copy. If a program falls back to the old field when the new one is empty, count how often that happens. Otherwise the fallback hides the gaps.'),
      explanation('Separate engine constraints from business checks', 'A database can enforce simple rules by itself. A **check constraint** such as `notice_days_new BETWEEN 0 AND 30` refuses 45 days. In PostgreSQL 17 you can add it with the option `NOT VALID`. It then applies to new and changed rows at once and leaves the existing rows unchecked. `VALIDATE CONSTRAINT` checks those later, under a weaker lock that lets normal reads and writes go on.\n\nThe rule accepts an empty value, and it accepts a 7 where the text says 9. So it cannot replace the comparison. Remove the old field only when readers, writers and the recovery plan no longer need it.'),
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
    intuition: 'The supermarket has moved to new checkouts. You only want to pay. If the new machine loses your basket halfway through, it does not matter how good it looks.\n\nAn operator starts to change a loan just before the new screen goes live. They must be able to finish.',
    figureAfter: 'Begin with a complete task',
    conceptFigures: {
      'Coordinate state across releases': 'old-tab',
      'Check authorisation and effects at their owner': 'hidden-button',
    },
    concepts: [
      explanation('Begin with a complete task', 'The **frontend** is the part of a program that people see and use. The **back end** stores and checks the data. Move one whole task to a new screen, such as looking at a notice period and changing it, and keep the same back-end writer.\n\nList what the old screen can do beyond its looks: saved links that open the right loan, use without a mouse, where the keyboard focus goes after an error, and a message that says the change was stored. The new screen has to do these too.'),
      explanation('Coordinate state across releases', 'A release does not reach every screen at once. Someone may have opened the old page in the morning and press Save in the afternoon. Saved links live even longer.\n\nTest the old page against the new service, not only the new page. Try opening the page directly and reloading it in the middle of a change. Decide what happens to a half-finished change: carry it over, or warn the person before switching.'),
      explanation('Check authorisation and effects at their owner', '**Authorisation** means checking whether a person may do something. A screen can hide a button, but it cannot protect the data, because anyone can send a request without the screen. The service has to check every request itself.\n\nFor both screens, test a change that is allowed, one that is refused, one whose answer gets lost after it was stored, and the repeat after that. Look at what was stored and at what the person was told.'),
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
