import { lesson, reading, explanation, practice } from './lesson.js';
import { readinessCheck } from './assessments.js';
import { maintenance, sei, strangler, overlap, deprecation } from './sources.js';

export const release = [
  reading({
    id: 'decide-before-switching',
    title: 'Decide what evidence permits a switch',
    summary: 'Explain what the operator needs to know before changing the live route.',
    minutes: 6,
    prerequisites: ['compare-behaviour', 'migrate-data-formats'],
    intuition: 'Before take-off, the crew reads a checklist aloud. Nobody says “it will probably be fine” when one item is still open. The list was written on the ground, on a quiet day.\n\nThe workshop writes such a list before the new version answers its first real request.',
    figureAfter: 'Say what the proposed release must prove',
    conceptFigures: {
      'Give each step its own decision': 'share-steps',
    },
    concepts: [
      explanation('Say what the proposed release must prove', 'A **release candidate** is one exact version that you are thinking of using. A **verification gate** is a rule that says which results must be there before it may go further. For example, the new calculator must return every agreed fee before it answers live quotes.\n\nWrite the rule before you see the results, or it is tempting to bend it. With each result, note which version it belongs to, which cases were tested and under which conditions.'),
      explanation('Give each step its own decision', 'A **cutover** is the change after which the new version answers people or stores their data. It can happen in steps: first the new version runs privately, then for a small group, then for everyone.\n\nEach step has an owner, a period to watch and its own decision. Sending people back to the old version helps only while the old version can still read and safely change the data that was stored since.'),
    ],
    sources: [maintenance, sei('chapters 3, 13 and 16'), strangler],
  }),
  lesson({
    id: 'gate-the-cutover',
    title: 'Gate a cutover on current evidence',
    summary: 'Use the release rules to decide when a small rollout can grow and when a failed or missing check must stop it.',
    minutes: 21,
    prerequisites: ['decide-before-switching', 'upgrade-the-java-runtime', 'upgrade-node-module-boundaries'],
    knowledgeCheck: readinessCheck,
    lab: 'workshop-cutover',
    intuition: 'A canteen tries a new soup. Ten of a hundred guests take it, and two of them feel ill. “Only 2% of our guests had a problem” is true and hides everything that matters.\n\nWhen the new version serves a small group, look at that group.',
    figureAfter: 'Look at the exposed cohort itself',
    conceptFigures: {
      'Set gates before collecting the results': 'shadow-then-canary',
      'Separate failure and lack of evidence': 'fail-or-missing',
    },
    labPrompt: 'Start shadowing, record the shadow window with Divergent selected, and attempt the canary. Record another window with Missing, then with Matching. Once the canary starts, try cutting over before recording a candidate cohort window. Record a divergent result for that cohort and see whether the share of the new version changes.',
    labModelNote: 'The canary always serves 10% of the live requests here. You supply the results, and the gate applies its rule to them. The next lesson, Recover after a cutover, deals with single saved loans.',
    concepts: [
      explanation('Set gates before collecting the results', 'In a **shadow comparison** the old version answers people, and the new one works on a private copy. In a **canary** the new version really answers a small group. The name comes from the birds that warned miners of bad air.\n\nEach step needs results of its own, from the exact version you want to release. Look at the form and the meaning of the replies, the permissions, the stored data, the number of programs that write and the way back. See [Continuous integration and quality gates](#course/software-testing-quality-engineering/ci-quality-gates) for how to keep such results traceable.'),
      explanation('Separate failure and lack of evidence', 'A fee of `12.34` instead of `12.35` is a **divergence**. It blocks the next step until somebody has fixed it. A result that never arrived is **indeterminate**. It also stops the next step here, but for another reason: nobody knows yet.\n\nKeep the two apart, because the work that follows is different. Record the decision, the reason and who made it. You can stay at the current share, take the group back or collect the missing result.'),
      explanation('Look at the exposed cohort itself', 'The **cohort** is the group whose requests the new version really handled. Work out the error rate from these requests alone. If the group is small, its errors nearly vanish in the total.\n\nA rule such as “no divergence in these nine fees” tells you something about those nine fees. For a wider step you also need ordinary requests over a longer time, the waiting times, the stored data and what the people say.'),
    ],
    examples: [
      explanation('Decide from the canary record', 'Of 100 quote requests, 10 go to the new version, and 2 of those fail. The other 90 go to the earlier version without a failure. Overall that is 2 of 100, or 2%. For the new version it is 2 of 10, or 20%. In this example the gate allows at most 3% failures in the new version and needs a result for every required case. So the new version must not take over. Record both fractions, and send its requests back to the earlier version if the way back has been checked. The 20% describes these ten requests. It does not tell you the failure rate in the long run.'),
    ],
    questions: [
      practice('The new TypeScript version turns a chosen 0 into seven days. Otherwise its canary looks healthy. What do you decide?', 'Do not give it more requests. A program that runs well and gives a wrong notice period still breaks the contract. Record the result, correct the program and test the corrected version under its own version number.'),
      practice('Five compared records of a canary match. For two required cases nobody could see what was stored. What should the gate report?', 'Report five matches and two indeterminate cases, and do not go on yet. Write down how many requests the canary really served. Find the stored results for those same two requests, on the same version and before any later edits. If you cannot recover that evidence, leave the two cases open.'),
    ],
    sources: [maintenance, sei('chapters 3, 10 and 13'), strangler],
  }),
  lesson({
    id: 'recover-after-cutover',
    title: 'Recover after a cutover',
    summary: 'Use the record of successful saves to decide whether to switch back, recover data or fix the running version.',
    minutes: 19,
    prerequisites: ['gate-the-cutover', 'migrate-data-formats'],
    relevance: 'Review deployment and state restoration in [Choose a rollout that can recover](#course/devsecops-ci-cd/deployment-recovery).',
    intuition: 'You restore last night’s backup of your phone because an update went wrong. The phone works again. The photos you took this morning are gone.\n\nThe workshop wants to go back to the old version. Since the last backup, two borrowers have been told that their loans are confirmed.',
    figureAfter: 'Choose a safe route for the current state',
    conceptFigures: {
      'Start with what the system has acknowledged': 'after-the-backup',
      'Rehearse the decision and verify return to service': 'replay-check',
    },
    lab: 'operation-ledger',
    labPrompt: 'The team restores the backup from 09:00. Look at what happens to the three loans. Then replay K41, K42 and K43 under their own numbers until each is there exactly once. Next, keep the current data with K43 in it and see what a repeat does under the same number and under a new number.',
    labModelNote: 'Three invented loans and a service that recognises a repeated number. Real recovery also has to deal with other programs that read the data and with changes that arrive meanwhile.',
    concepts: [
      explanation('Start with what the system has acknowledged', 'An **acknowledged write** is a change for which the service has already said “saved”. Someone relies on it. Find the last moment at which you know that all records were right. Then list every change after it under its request identity, such as K41.\n\nPut the changes into two groups: confirmed ones, and those for which the answer got lost. If necessary, stop further saves while you look. Going back to the old program does not remove the values that the new one has stored.'),
      explanation('Choose a safe route for the current state', 'A **rollback** brings back an earlier version or setting. It is safe only if the old version can read the current data and change it without damage.\n\nIf it cannot, you have two ways. Bring the data into a form that the old version understands, without losing confirmed work. Or go forward and repair, for example with an adapter. A backup helps with the first way. Know how old it is, and restore it once as a test before you need it.'),
      explanation('Rehearse the decision and verify return to service', 'Write down in advance what makes you stop, who decides, which version and settings you go back to and what happens to new saves. Then practise it and measure how long it takes.\n\nBefore you reopen, check that people can do their work, that the ledger holds each confirmed change exactly once, that the scheduled jobs run and that only one program writes. Do not mix up what was tried with what was confirmed.'),
    ],
    examples: [
      explanation('Protect two saves after the backup', [
        'At 09:00 there is a good backup. At 09:02 the new version confirms K41 and K42 and stores them in a new form. The answer for K43 is lost. The earlier version cannot read the new form. Stop the program that writes these loans, and look up all three numbers in the trusted ledger. Going back to 09:00 alone would lose the two confirmed loans.',
        `| Loan | What we know | What to do |
| --- | --- | --- |
| K41 | Confirmed after 09:00 | Store K41 in a form that the running version can read. Check that it is there exactly once. |
| K42 | Confirmed after 09:00 | Store K42 in a form that the running version can read. Check that it is there exactly once. |
| K43, found | K43 is in the ledger, although the answer was lost. | Keep it. If the caller asks again, return the stored result. |
| K43, not found | Nothing is still being written, and a complete search does not find K43. | Repeat it under the same number with a tested version. Check that it is there exactly once. |`,
        'Open the desk again only when these loans can be read, changed and repeated correctly, and when only one program writes. If the earlier version still cannot read the data, do not let it save. Translate the data for it, or repair the new version instead.',
      ].join('\n\n')),
    ],
    questions: [
      practice('A router can send all requests back to the old application in one second. The old application can only read and write the old format. Some live records are already in the new format. Why is the switch not enough?', 'The live data now holds values that the old application cannot read, and it would not keep the new format up to date. First translate the data with something you have tested, or repair the new version. Until then, limit who may save.'),
      practice('Why look in the ledger for K43 before you repeat it?', 'A lost answer does not mean a lost save. If K43 is there, return the stored result. If it is not, run it once under the same number. A tested rule for repeats prevents a second loan.'),
    ],
    sources: [overlap, sei('chapters 8, 10, 13 and 15')],
  }),
  lesson({
    id: 'retire-the-earlier-path',
    title: 'Retire the earlier path with evidence',
    summary: 'Decide when to remove temporary routes, adapters, credentials and old stored formats.',
    minutes: 16,
    prerequisites: ['recover-after-cutover', 'evolve-api-contracts'],
    intuition: 'You have not used the garden hose for weeks, so you throw it away. In June you remember what it was for.\n\nThe old quote route at the workshop has been quiet for nine days. The month-end report has not run yet.',
    figureAfter: 'Show who has actually moved',
    conceptFigures: {
      'Treat irreversible steps as separate decisions': 'last-way-back',
      'Assign ownership after removal': 'left-behind',
    },
    lab: 'quiet-window',
    labPrompt: 'You watch the old route from day 10 to day 18 and see nothing. Make the window longer until one user appears. Then find the shortest window, starting on day 10, that shows both users.',
    labModelNote: 'Two known users with a fixed rhythm. In a real system you also need the list of owners, because a yearly job will not show up in any reasonable window.',
    concepts: [
      explanation('Show who has actually moved', '**Retirement** means removing an old part and all the work of looking after it. First go through your dependency map: scheduled jobs, other sites, programs that connect only now and then. Watch the old route, and any fallback to it, for long enough to include every regular event.\n\nTell the users in time. A **deprecation** notice says that something will go away. On the web, a reply can carry it in a header field called `Deprecation`, defined in Request for Comments (RFC) 9745. The related `Sunset` field can give the date after which it may stop working. A notice does not move anyone. The owners still have to change their programs and test them.'),
      explanation('Treat irreversible steps as separate decisions', 'Some steps can be undone in minutes, such as switching a route off. Others cannot, such as deleting a column. Do the first kind early and wait. Decide the second kind separately, with the people who own the data.\n\nBefore the last step you need a new recovery plan, because the old way back disappears with it. Practise that plan, including a restore from a backup.'),
      explanation('Assign ownership after removal', 'Remove what existed only for the old route: passwords, keys, scheduled jobs and alerts. A forgotten password is an open door. A forgotten alert wakes somebody for nothing.\n\nUpdate the map and the **runbook**, the written instructions for the people who operate the system. Record who the last users were and when they moved. Keep only the records that your organisation has to keep, and name the person responsible for them.'),
    ],
    examples: [
      explanation('Wait for the month-end report', 'The old quote route has had no traffic for nine days. A month-end report still reads the amount in the old format and has never run with the new version. Keep its adapter and a way back for now. Run the report on the same data in both versions. Watch a real month-end run. Remove the temporary routing only if the new report gives the agreed results and nobody uses the old route, even as a fallback, throughout the agreed period including month-end. Whether the old data format can go is a separate decision.'),
    ],
    questions: [
      practice('All readers now use the new notice column. What must you know before you delete the old one?', 'Check every program that reads or writes it, including scheduled jobs, and compare both columns loan by loan. Look at the records of who still used the old column during the agreed time. Find out how long it must be kept, and test a recovery without it. Then get a written decision from the owners of the data and the service.'),
      practice('You search the code of the application for users of the old route. What could this search miss?', 'A scheduled export, a script that someone starts by hand after a failure, or a report that is kept somewhere else. Check the list of jobs, the access records and the last recovery practice, and ask for written confirmation from the owners.'),
    ],
    sources: [maintenance, sei('chapters 13, 16 and 18'), deprecation],
  }),
];
