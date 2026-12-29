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
      explanation('Quotes first, accepting loans later', 'In the workshop, a quote returns a text and leaves nothing behind. Accepting a loan changes the ledger, and the caller may send the request again if the answer is lost. So move the quotes first and leave acceptance with one writer. Receipts and reports read the saved fee, so they belong to the later step. If the new quotes have to be switched off, an operator can still finish a loan.'),
    ],
    questions: [
      practice('A team wants to replace the whole web part and all tables in one night, so that it needs no temporary code. What should it compare with moving the quotes first?', 'Compare how long the system would be closed, how the converted data is checked, which other programs read it and how confirmed saves are recovered if the night goes wrong. Practise the night and time it. For the move in steps, add the cost of running and removing the temporary parts. Both plans have costs and risks.'),
      practice('Two versions show the same quote, but store an accepted loan under different numbers. What can go into the first release?', 'Only the quotes, because they store nothing. Keep acceptance with the earlier version until the new one uses the agreed loan number and recognises a repeated request.'),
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
      explanation('Move the route while keeping one writer', 'The router sends quote requests from the training desk to the new calculator, which stores nothing. Everyone else gets the old quote, and every accepted loan still goes to the one earlier writer. A shadow quote can safely be calculated twice. A shadow of an accepted loan is different. It needs its own copy of the ledger, and it must not send letters or messages to real people.'),
    ],
    questions: [
      practice('The router sends 10% of the quotes to the new version. A billing job that uses only the earlier application reports “no failures”. What does that tell you about the new version?', 'Nothing, because the job never uses it. Look at the requests that the new version really answered. Keep the job on the list of callers, because it has to move before the earlier application is switched off.'),
      practice('During one session, a user is sometimes answered by the old version and sometimes by the new one. How could the router make this steadier?', 'Let it decide by something that stays the same, such as the desk or the session, and record which version each one gets. Also check that users can read what they have just saved.'),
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
      explanation('Plan two releases', 'In release one, every caller asks through the new fee interface, and the old calculator still answers. Run the saved cases again and look at the report. Release two adds the new calculator. Compare it on 12.345, the amount exactly halfway, and check that the text still has two decimals. Then let a small group use it. This change inside the program can be combined with a router at the door, as in the lesson before.'),
    ],
    questions: [
      practice('Two callers still use the old calculator directly. What does the switch cover?', 'Only the calls that go through the interface. Move and test the two direct callers first. If they have to stay for now, write that down and keep the old calculator until they have moved.'),
      practice('Why should the new interface and the new calculator be tested separately?', 'The first test shows that callers still reach the same calculator through the interface. The second compares two calculators behind one interface. If a fee is wrong, you know which of the two changes caused it.'),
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
      explanation('Check the four pairs for the notice reply', 'Version 1 of the service returns `{"noticeDays":0}`. Version 2 keeps `noticeDays` and also sends `"policy":"same-day"`. The old desk program refuses fields that it does not know. The new one works with or without `policy`.\n\n| Desk program | Service version 1 | Service version 2 |\n| --- | --- | --- |\n| Old, strict | Works | Refuses the extra field |\n| New, tolerant | Works without the policy field | Works |\n\nRelease the new desk program first, or use an adapter that leaves out the new field for old desks. A test of the new desk with the new service does not show that the old desk can use it.'),
    ],
    questions: [
      practice('Version 1 of the service sends no policy field. The new desk program insists on one. Which pair fails first if the desks are updated first?', 'The new desk with the old service. Let the desk use an agreed default when the field is missing, or make sure that this pair never meets, neither during the rollout nor on the way back.'),
      practice('A reply keeps the field name fee, but the number now means cents instead of dollars. How do you keep the old receipt right?', 'Treat the reply as a new contract. Put an adapter in front of the old receipt that turns cents back into a dollar text with two decimals. Then test the receipt with every version of the service that it can meet.'),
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
    labPrompt: 'Expand, copy from text and compare by key. Select Compatible writer and try to promote reads before making an edit. Then switch to Earlier writer, apply the late edit and compare again. Look at loan R2 in the drawing. Switch back to Compatible writer, apply a new edit, compare by key and promote the reads.',
    labModelNote: 'Three loans and one change at a time. The selection says which program you believe is writing, and each edit shows what such a program does to both fields. Real migrations also have simultaneous changes, unreadable old values and programs nobody knew about.',
    concepts: [
      explanation('Expand and control the writers first', 'Add the new field first and leave it empty. Here it is a whole number called `notice_days_new`, beside the old text. In this old text field both `"00"` and `"0"` mean zero days. That is a rule about storage. The rule for requests, which refuses text, is a different one.\n\nA **dual write** changes both fields. If they are in one database, do it in one transaction, and make sure that no old program can change the text alone. If they are in two separate stores, one write can succeed and the other fail. Then keep one trusted store, save each change so that it can be sent again, and compare the stores regularly.'),
      explanation('Copy history so retries can converge', 'A **backfill** fills the new field for loans that already exist. Copy in small batches and store how far you got, for example the number of the last loan. After an interruption you go on from there.\n\nMake the copy **idempotent**: doing it twice has the same result as doing it once. Always read the current text when you copy, so that a repeated copy does not bring back an older value. Set aside texts that are not numbers, count them and ask the owner what they should mean.'),
      explanation('Compare values under a common point of reference', 'A **dual read** reads both fields in order to compare them. Before the readers move to the new field, compare the values loan by loan under the same key. A **key** is the name that identifies a record, here the loan number. Equal totals are not enough.\n\nCompare both fields at the same moment, or include the changes that arrived during the copy. If a program falls back to the old field when the new one is empty, count how often that happens. Otherwise the fallback hides the gaps.'),
      explanation('Separate engine constraints from business checks', 'A database can enforce simple rules by itself. A **check constraint** such as `notice_days_new BETWEEN 0 AND 30` refuses 45 days. In PostgreSQL 17 you can add it with the option `NOT VALID`. It then applies to new and changed rows at once and leaves the existing rows unchecked. `VALIDATE CONSTRAINT` checks those later, under a weaker lock that lets normal reads and writes go on.\n\nThe rule accepts an empty value, and it accepts a 7 where the text says 9. So it cannot replace the comparison. Remove the old field only when readers, writers and the recovery plan no longer need it.'),
    ],
    examples: [
      explanation('Find and repair a late edit', 'Loans R1, R2 and R3 are copied as 0, 7 and 14 days. Then an old program changes R2 from the text `"7"` to `"9"`. Both columns still hold three values. Only a comparison loan by loan finds the difference: R2 has 9 in the text field and 7 in the number field. The text is the trusted copy, so repair the number from it. You can also make a new, permitted edit with a program that writes both fields, as in the lab. Check that no old writer is left, and compare again before the readers move.'),
    ],
    questions: [
      practice('The database allows only 0 to 30 in the new column, and both columns have the same number of values. R2 still holds an outdated 7. Which check finds it?', 'Compare the old and the new value of each loan at the same moment. The limit accepts 7 as well as 9, and the count says nothing about the values.'),
      practice('A program saves to two stores. The first save succeeds and the second gets no answer. What does a safe repeat need?', 'Decide which store is the trusted one. Keep the change together with a number of its own, so that it can be sent again and recognised. No answer does not mean that nothing was stored, so the repeat must do no harm in either case. At the end, compare the value in both stores.'),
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
      explanation('Save zero days from both screens', 'An operator who uses only the keyboard opens a loan by its saved link, enters 0 days and saves. After a reload the screen still shows 0, and a screen reader says “Notice on the due date”. Look at the stored record, then send the same request again under the same number. Do all this on the old screen and on the new one. Both must give the same result through the same writer. Also try it with an expired login and after a lost connection.'),
    ],
    questions: [
      practice('A new form goes live while someone still has the old page open. What must the service be able to do?', 'It must answer both pages for the agreed time. Test reading and saving with each of them, and keep one trusted place where the value is stored.'),
      practice('The new screen looks right, but it saves twice when an answer is lost. What should the team do?', 'Leave saving with the earlier writer, or stop the rollout, until a repeat is handled correctly. Record the two stored changes as a divergence. Then test what the user does after a lost answer, and not only what the service stores.'),
    ],
    sources: [strangler, overlap, sei('chapters 2 and 11')],
  }),
];
