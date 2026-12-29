import { debtItemIds, debtItems, debtWindows, evidenceLine, protectedHours, reviewPackets } from './case.js';
import { sources } from './sources.js';

const { adapter: lateAdapter, direct: untestedRollback } = reviewPackets.change.outcomes;
const { adapter: repeatAdapter, direct: repeatDirect } = reviewPackets.repeat.outcomes;
const { pilot, expansion } = debtWindows;

export const directionLessons = [
  {
    id: 'when-a-pilot-becomes-a-precedent',
    title: 'When a pilot becomes a precedent',
    summary: 'See how a bounded engineering choice becomes a candidate for a shared standard and how temporary work creates future cost.',
    outcome: 'Identify a default, a time-limited exception and a continuing cost in the Alder case.',
    minutes: 5,
    intro: true,
    prerequisites: ['coordinate-the-pilot', 'mentor-through-a-review'],
    intuition: 'Somebody puts a key under a flowerpot “just for today”. A year later it is still there, and three neighbours know about it. Small temporary choices become habits when nobody decides to end them.',
    figureAfter: 'Turn repeated needs into a common rule',
    conceptFigures: {
      'Look for the future cost of the choice': 'pay-each-time',
      'Revisit the choice with the right people': 'three-sides-of-one-box',
    },
    concepts: [
      {
        title: 'Turn repeated needs into a common rule',
        text: 'Alder’s teams keep asking which replay results belong to a given release. An engineering standard is a shared rule for recurring work. Teams can use one evidence rule for every change to the path that supplies the archive.\n\nAn exception is an authorised departure from a particular rule within stated limits. The bench team might use a different place to store evidence for one review while a shared store is being restored. An expiry tells the owner when to close or reconsider it.',
      },
      {
        title: 'Look for the future cost of the choice',
        text: 'The adapter lets Alder keep the old importer, and maintaining two mapping files adds work when a branch joins. Technical debt is a design or implementation compromise that adds cost or limits later change. A team can consciously keep the adapter while the cost is small and the old receiver still matters. Naming the compromise and its effects lets the next team compare it with other work.',
      },
      {
        title: 'Revisit the choice with the right people',
        text: 'When operating needs change, participants may see different costs. Collections Data wants a trustworthy history, Gallery Operations wants a recoverable pilot, and Engineering wants fewer mapping edits. Make the disagreement explicit so the owners can agree on facts, expose difficult trade-offs and decide within their authority. A new test or a change in capacity can make yesterday’s plan worth reopening.',
      },
    ],
    questions: [],
    sources: [sources.interfaces, sources.debt, sources.conflict],
  },
  {
    id: 'set-an-engineering-standard',
    title: 'Set an engineering standard people can apply',
    summary: 'Draft an observable default, limits on exceptions and a review route for technical evidence.',
    outcome: 'Write a standard with an evidence check, owner and dated exception path.',
    minutes: 13,
    markdown: true,
    prerequisites: ['when-a-pilot-becomes-a-precedent', 'lead-the-design-review'],
    relevance: 'Optional refresher: [Assign process ownership](#course/engineering-process-cmmi/assign-process-ownership) shows how to match upkeep and approval to a role and item of evidence.',
    intuition: 'A recipe that says “bake until done” works for the person who wrote it. “Bake until a knife comes out clean” works for everyone. It names something any cook can look at.\n\nDuring a later review, two teams cite different runs with the same informal name. Operations cannot tell which one the pilot will use.',
    figureAfter: 'Alder evidence standard S-02',
    conceptFigures: {
      'Give a rule scope, evidence and upkeep': 'rule-and-tool',
      'Check how the rule works in practice': 'why-exceptions',
    },
    concepts: [
      {
        title: 'Give a rule scope, evidence and upkeep',
        text: 'Start from a repeated failure and define when the rule applies. Name the observable check and the role that maintains it. A required check expresses an invariant, a condition the team needs to preserve across changes.\n\nA recommended tool can make that check easy to run. Keep the requirement and the tool visibly distinct. A repeatable fixture and a short evidence template can reduce the effort of adoption.',
      },
      {
        title: 'Alder evidence standard S-02',
        text: `Every change proposed for live use on the Alder return-from-outage path must link one versioned release packet. The packet identifies recorder and receiver builds, expected readings, both reconciliations (the record-by-record checks that each receiver got every expected reading), replay time and the rollback rehearsal. The packet normally lives in the shared evidence store. Sol prepares it, Ivo checks the archive receipt and Nadia confirms recovery. Mara maintains the standard and reviews it after the first two pilots with the affected owners.

For one review, Mara may approve an exception to the storage location if both reviewers can read the alternate copy and the file’s identity and age are clear. Record who moves the packet back, the expiry and the required receipt. A request to omit reconciliation or rollback changes the pilot conditions. It goes back through the charter and the applicable owners before any live use.`,
      },
      {
        title: 'Check how the rule works in practice',
        text: 'Review whether people can produce the expected evidence and whether downstream reviewers can actually find and verify it. Look at the reasons exceptions recur. An alternate evidence store that consistently works may be worth adopting through the owners. Repeated missing rollback records may instead expose a friction point that needs a better rehearsal fixture. When you retire a rule or an exception, update the records people use at review time.',
      },
    ],
    examples: [{
      title: 'A one-review storage exception',
      text: 'The standard store is temporarily unavailable. Mara records an alternate read-only copy identified as packet A-04 with its build IDs and dated revision. Ivo and Nadia confirm access. Sol links the copy in the review and returns it to the shared store by the next working day. Mara verifies the permanent link and closes the exception. Integrity, replay and recovery requirements still apply.',
    }],
    lab: 'close-the-exceptions',
    labPrompt: 'See how many exceptions are open after a year when none has an end date. Then give every exception an end date and change how long it lasts.',
    labModelNote: 'With end dates, the number open settles at the new ones each month multiplied by the months each one lasts. Without them it keeps growing.',
    questions: [
      { prompt: 'A team requests an S-02 exception to store its release packet elsewhere. Nadia cannot read that copy. What needs to change before approval?', answer: 'Use an alternate location both Ivo and Nadia can read, and record the exact copy, owner, expiry and permanent receipt. Mara can approve the storage exception after access is confirmed.' },
      { prompt: 'A team requests an S-02 storage exception because rollback has never been rehearsed for the proposed build. How should Mara route it?', answer: 'Keep the recovery requirement open and hold technical entry. A storage exception can change where existing evidence is kept. Ask Nadia and Sol for a rehearsal on the proposed combination, or use the charter’s decision path for any proposed change to the pilot conditions.' },
    ],
    sources: [sources.interfaces, sources.assessment, sources.planning],
  },
  {
    id: 'prioritise-technical-debt',
    title: 'Prioritise technical debt within capacity',
    summary: 'Compare debt items under the same operating commitments, then test whether an expansion changes the plan.',
    outcome: 'Recommend a feasible debt plan with a quantified projection, an owner and a review trigger.',
    minutes: 17,
    markdown: true,
    prerequisites: ['when-a-pilot-becomes-a-precedent', 'set-an-engineering-standard'],
    intuition: 'A drawer in your kitchen sticks. You lose ten seconds every time, and mending it would take an hour. Whether to mend it depends on how often you open it, and on what else you have to do today.\n\nAfter the bench work, each team proposes a cleanup. The contributions draw on the same staff time. The team also needs to keep its current operational commitments.',
    figureAfter: 'Name the compromise and how it costs time',
    conceptFigures: {
      'Alder debt and capacity ledger': 'hours-that-fit',
      'Choose an objective and name what would change it': 'every-plan',
    },
    concepts: [
      {
        title: 'Name the compromise and how it costs time',
        text: 'Record the design choice, affected users, recurring friction and cost to remove or reduce it. The principal is the work needed to change the implementation. Interest is the additional effort or exposure that arises as people operate or change it. In this exercise the model compares only hours of recurring effort avoided.\n\nA lost archive receipt is an immediate gate concern, a problem that blocks the pilot from going live until it is fixed. The time spent setting up every future replay is part of the debt comparison.',
      },
      {
        title: 'Alder debt and capacity ledger',
        text: [
          `The available engineering pool is ${pilot.totalHours} working h for each normal window, with ${protectedHours} h protected for current operational commitments. Reserve those hours first: ${pilot.totalHours} − ${protectedHours} = ${pilot.totalHours - protectedHours} h for debt work. Leena confirms the pool. Mara proposes the work, and Ivo agrees to work on the archive side.`,
          ...debtItemIds.map(id => {
            const item = debtItems[id];
            return `- **${item.title} (${item.owner}).** ${item.cost} h to complete. Estimated ${item.avoidedPerUse} h of recurring effort avoided per ${item.activity}. ${item.reason} Forecast uses: ${pilot.uses[id]} in the pilot month or ${expansion.uses[id]} in branch expansion.`;
          }),
          'For each item, multiply the hours avoided per activity by the expected number of activities in the comparison window. Add the candidate work costs and compare with the available hours. Add the projected savings only when the activities and savings are independent. Keep repayment effort and avoided recurring effort separate. Here assume each item is completed before the counted activities, with costs paid from the selected window and the same pool able to do all three items.',
        ].join('\n\n'),
      },
      {
        title: 'Choose an objective and name what would change it',
        text: 'If the objective is to reduce recurring effort in the coming window, compare the total projected hours avoided across all feasible sets. Ordering by the size of individual items can miss a feasible pair. If the purpose changes to reducing a gate risk or preparing a specific team, state that separately.\n\nAn estimate from one audit is weaker than one backed by repeated measurements. Name who checks actual activities and savings, and when the decision will be revisited. If the direct upgrade retires the adapter, drop mappings and compare the remaining work again.',
      },
    ],
    examples: [{
      title: 'A pilot-month plan and a change in demand',
      text: 'Pilot-month savings are 2 h for mappings, 5 h for the fixture and 3 h for archive evidence. Fixture plus archive evidence costs 6 + 8 = 14 h and projects 5 + 3 = 8 h avoided. Mappings plus fixture costs 10 + 6 = 16 h and projects 2 + 5 = 7 h avoided. Mappings plus archive evidence costs 18 h, beyond the 16 h allowance. Choose fixture plus archive evidence if the only objective is projected pilot-month effort. Ask Sol and Ivo to log actual setup and lookup effort. In a branch expansion month, mappings plus fixture would avoid 10 + 3 = 13 h and fit in 16 h. Revisit when the expansion bookings firm up.',
    }],
    lab: 'alder-debt-planning',
    labPrompt: 'Start with the replay fixture and the evidence links. Then swap the links for the adapter mappings, which fit the same 16 h allowance. Change the planning window to “Expansion” and then to “Reduced hours”. For each window say which feasible set avoids the most recurring effort and which estimate you would retest.',
    labModelNote: 'The forecast separates repayment and avoided hours. It assumes known activity counts, independent savings, an interchangeable skill pool, indivisible work and completion before use. The comparison models one window and leaves operational exposure and estimate confidence to review.',
    questions: [
      { prompt: 'During branch expansion, Leena confirms 18 h total and protects 8 h. What feasible plan offers the largest projected saving if the adapter remains in use and the item costs and use estimates stay fixed?', answer: 'The debt allowance is 18 − 8 = 10 h. No two items fit. Mappings cost 10 h and project 2 h × 5 = 10 h avoided, while the fixture and archive links each project 3 h. Choose mappings under the stated objective and revisit when branch bookings or the adapter’s use change. If the adapter is retired and the other figures hold, either remaining item fits and projects 3 h avoided. Their 14 h combined cost exceeds the 10 h allowance.' },
      { prompt: 'In the pilot month, Nadia adds a required rollback rehearsal because the old evidence was collected on a different build. Can the estimated saving from fixture automation close that gate?', answer: 'Schedule and record the required rehearsal on the proposed build. The automation estimate describes future effort and cannot demonstrate recovery. If the additional rehearsal changes protected hours or changes when the fixture can be used, recompute the debt comparison.' },
    ],
    sources: [sources.debt, sources.decision],
  },
  {
    id: 'work-through-disagreement',
    title: 'Resolve disagreement and influence across teams',
    summary: 'Use Alder’s new evidence to separate a disputed fact, a competing interest and a decision beyond your authority.',
    outcome: 'Make an evidence-based request to a peer and preserve dissent and ownership when a decision escalates.',
    minutes: 16,
    markdown: true,
    prerequisites: ['prioritise-technical-debt', 'coordinate-the-pilot', 'map-decision-rights'],
    intuition: 'Two people argue about a window. One wants it open for the air, and the other wants it shut because of the noise. Once they say so, they can open the window in the next room.\n\nA new importer build arrives. Nadia wants a predictable recovery procedure, Ivo wants correct archive records, and Sol prefers a simpler direct path. The booked window is getting close.',
    figureAfter: 'Find the kind of disagreement',
    conceptFigures: {
      'Updated replay evidence': 'updated-runs',
      'Make a request a peer can accept': 'offer-both-ways',
      'Escalate the decision and continue the relationship': 'carry-the-objection',
    },
    concepts: [
      {
        title: 'Updated replay evidence',
        text: [
          evidenceLine(reviewPackets.change, lateAdapter), evidenceLine(reviewPackets.change, untestedRollback),
          'Both runs use the new importer build and the same 200-record, one-gallery bench envelope. The direct build used a proposed archive contract that Ivo has yet to approve. A-04 referred to E-17 and the older importer. Nadia has kept the slot provisional, and Ruth asks whether a later slot or narrower scope would help.',
        ].join('\n\n'),
      },
      {
        title: 'Find the kind of disagreement',
        text: 'Restate the proposed action in a way the other team recognises. Separate the evidence everyone can inspect, the outcome each person needs and the role that can decide.\n\n“The archive is fine” is a claim to check against both reconciliations. “We need a simpler path to maintain next month” expresses an interest, the underlying need behind a position. “We should release on Tuesday” combines a preference with a decision about permissions and timing. Fix the evidence question with a joint observation. For trade-offs, agree on the conditions and ask the authorised owner to weigh them.',
      },
      {
        title: 'Make a request a peer can accept',
        text: 'Influence without authority means getting people to consider or commit to an action when you cannot direct their work. Ask what would make the work feasible for them. Offer a bounded exchange such as one shared test slot, a fixture maintained by your team, and a specific decision after both receipts arrive.\n\nName the deadline and alternatives openly. Ask the peer to accept the commitment or state the obstacle. Share the record and check that it reflects their concern accurately.',
      },
      {
        title: 'Escalate the decision and continue the relationship',
        text: 'If an approval is missing or teams cannot resolve competing obligations, escalate the decision to the named owner with options, evidence, dissent and consequences. At Alder, changing scope belongs to Ruth. Ivo owns the archive contract and Nadia owns activation. Record any continuing dissent with a way to check it and a review trigger. Afterward, confirm responsibilities with the people doing the work and check whether any earlier statement needs correction.',
      },
      {
        title: 'Optional follow-up packet',
        text: [
          evidenceLine(reviewPackets.repeat, repeatAdapter), evidenceLine(reviewPackets.repeat, repeatDirect),
          'Both technical evidence sets satisfy the one-gallery replay and rollback requirements in this recorded follow-up. Any contract change still requires Ivo’s approval. Technical eligibility gives the team two feasible engineering alternatives to compare under the case charter.',
        ].join('\n\n'),
      },
    ],
    examples: [{
      title: 'A joint request before Tuesday',
      text: `Mara to Ivo and Nadia: “E-19 missed our 15 min gate by 1 min. E-20 matched both receipts in 9 min but still needs recovery evidence and the new contract decision. Could we use one bench slot before Tuesday’s decision? Sol will prepare the fixed record set. Ivo, can your team confirm the archive fields and tell us whether you can accept the proposed contract? Nadia, can you confirm retained records during rollback? I will record a hold now and bring a new technical recommendation after those checks. If the slot is unavailable I will ask Ruth to move the planned window.”

The record keeps Operations’ recovery concern attached to the decision. After the conversation, Mara checks with Nadia that the request respects the operating constraint and sends Ivo the draft wording for the archive commitment.`,
    }],
    lab: 'does-it-change-the-choice',
    labPrompt: 'Sol and Ivo disagree about the hours for each branch. Both estimates keep the adapter at 6 branches. Add branches until they no longer agree. When is it worth timing the work to settle the argument?',
    labModelNote: 'If both estimates fall on the same side of the dashed line, settling the dispute would not change which design costs less effort. The lab leaves out every mandatory condition.',
    questions: [
      { prompt: 'Sol argues that the adapter’s 16 min result is close enough. Nadia says the museum cannot rely on the proposed direct rollback. What action belongs in a joint record now?', answer: 'Record a technical hold for both on this packet. E-19 exceeds a mandatory limit and E-20 lacks the rehearsal. Ask Sol for an in-envelope retest or Nadia for a direct rollback rehearsal, with Ivo reviewing the applicable contract and archive receipt. If the necessary checks will miss the window, bring timing options to Ruth.' },
      { prompt: 'Ivo accepts the adapter’s measured behaviour and disputes the cost of maintaining it. What request would help resolve that dispute?', answer: 'Ask Ivo and Sol to time the same mapping change for a branch, specify which work counts and record the result with its scope. Agree when Mara will revisit the estimate and alternative. The discussion can continue in parallel with the mandatory pilot checks.' },
    ],
    sources: [sources.conflict, sources.teamwork, sources.decision],
  },
];
