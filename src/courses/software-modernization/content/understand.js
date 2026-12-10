import { lesson, reading, explanation, practice } from './lesson.js';
import { maintenance, sei, rounding } from './sources.js';

export const discovery = [
  reading({
    id: 'why-modernise',
    title: 'Why modernise a working system?',
    summary: 'Name a problem worth fixing and something users must still be able to do after the change.',
    minutes: 5,
    intuition: 'At Harbour Workshop, the loan desk starts the day by checking renewal notices and ends it by printing a report. The software is still useful, but a routine fee rule change takes two teams and another release of the whole application.',
    concepts: [
      explanation('Start with an outcome people depend on', 'Harbour Workshop lends tools. A quote shows the fee an operator can promise before a loan starts. A notice tells the borrower when a loan is due. The day-end report lets staff account for loans after the desk closes. Each outcome has a person who relies on it and an awkward time to break it.'),
      explanation('Choose a reason for change', 'Software maintenance sustains a product during use. An operator-facing fault may need a corrective change. A new runtime can require an adaptive change, meaning the service adjusts to a different environment. Improving slow report preparation is a perfective change. Adding a lending capability is additive. Removing a known source of future faults is preventive. As changes accumulate, their cost can motivate modernisation, which changes technology or structure to meet a continuing need. Replacement is one possible strategy.'),
      explanation('Name the constraint as well as the goal', 'Suppose operators need independent fee rule releases, and the day-end report must continue to show the fees that were actually quoted. The first goal describes what to improve. The second sets a constraint on the transition. A team can improve one capability while the rest of the service continues to run. To decide where to begin, follow the people and software that depend on each outcome.'),
    ],
    sources: [maintenance, sei('chapters 1, 3 and 4')],
  }),
  lesson({
    id: 'map-dependencies',
    title: 'Map dependencies and owners',
    summary: 'List which parts rely on each other and use the list to find callers that a change might affect.',
    minutes: 14,
    prerequisites: ['why-modernise'],
    intuition: 'The booking screen calls the fee calculator. A nightly report still needs the saved fee even when the booking screen is closed.',
    concepts: [
      explanation('Draw a direction for reliance', 'A dependency is a relationship in which one component needs another component, resource or service. Draw **dependent → supplier**. For example, the booking screen → fee calculator arrow means booking needs a quote. Look upstream from the calculator for clients that feel a change and downstream for the things the calculator itself needs. Label reads, writes and calls separately.'),
      explanation('Record what you know about each connection', 'For each arrow, list who uses the dependency, what it needs, who owns it and how you found it. Record unanswered questions too. Source code shows possible calls. Configuration shows how the running service is set up. A runtime trace records what actually happened during an observed request. A scheduled run, report export, file drop or shared table can be part of the service even if request tracing never sees it. Record the deployment and observation window.'),
      explanation('Follow data and indirect links', 'The booking screen calls the calculator and writes a quote to the loan ledger. The report reads that same ledger. A numeric result can therefore change the report without any direct code reference from the report to the calculator. Search the schema, deployment configuration, job schedule and owners’ records. Treat an edge without usable evidence as unresolved and write down a way to check it.'),
    ],
    examples: [
      explanation('Start with three edges', '| Caller | Relies on | Operation | Evidence and next step |\n| --- | --- | --- | --- |\n| Booking screen | Quote calculator | Call | Source plus daytime trace. Check the support console too. |\n| Booking service | Loan ledger | Write | Staging trace. Confirm field units with the data owner. |\n| Day-end report | Loan ledger | Read | Job configuration. Observe a closure run. |\n\nThe report is an indirect consumer of the fee output. Keep it on the impact list even if the first increment changes only how the fee is calculated.'),
    ],
    questions: [
      practice('A one-hour trace shows no listener of the day-end export. What evidence would resolve the consumer question?', 'Inspect the scheduled job, file destination and readership, and observe a completed closure cycle. An hour of request traffic has no coverage of a job that runs at close.'),
      practice('A support console writes fees to the loan ledger. Where does its write arrow point and whom should you contact?', 'Draw support console → loan ledger and record the console and ledger owners. Ask which fields it writes, how the edit is authorised and whether it bypasses the calculator rule.'),
    ],
    sources: [maintenance, sei('chapters 5 and 6')],
  }),
  lesson({
    id: 'recover-architecture',
    title: 'Recover the architecture around a change',
    summary: 'Compare how the code is organised with what runs, then draw what the proposed change would touch.',
    minutes: 16,
    prerequisites: ['map-dependencies'],
    illustration: true,
    figureAfter: 'Separate the proposed boundary from the recovered view',
    intuition: 'A diagram says the fee calculator belongs to Booking. An observed quote call goes from Booking through a shared adapter, and the nightly report reads the result from the ledger.',
    concepts: [
      explanation('Recover what exists', '**Architecture recovery** means using code, configuration and observations to work out how the system is put together. A **module view** shows parts of the source code and what each part uses. A running-system view shows the communicating components while they run. A deployment view places those components in processes or environments. A shared name does not establish that two things are in one process.'),
      explanation('Resolve conflicts where the change can reach', 'Begin with one use case such as quoting an existing loan. Follow a request through the running system and connect each hop to its code and configuration. Compare it with a job run using the same type of data. Mark confirmed, inferred and unresolved relationships in the ledger. Scope the recovery by possible impact rather than by every file in the repository.'),
      explanation('Separate the proposed boundary from the recovered view', 'On the current path, Booking calls a concrete calculator and writes the quote value to the ledger. On the proposed path, Booking calls through a stable fee interface with an owner responsible for its meaning. The interface is the agreed way to ask for a fee. The reporting relationship remains part of the change boundary because the report relies on the stored result. The right-hand figure shows a design to verify, and the left-hand figure records the architecture recovered for this synthetic case.'),
    ],
    examples: [
      explanation('Reconcile a migration-blocking uncertainty', 'A source search finds one calculator call. The support console loads its implementation through a runtime registry populated by deployment settings. A staging run with those settings records a second caller. Add it to the module and runtime notes, identify the owner, and rehearse its quote path before switching the supplier. Label the empty result from the earlier search “direct calls only”.'),
    ],
    questions: [
      practice('A source dependency points to a fee library. What additional evidence tells you whether it crosses a process boundary?', 'Follow a representative request and inspect the deployment wiring. A local library call stays in the process. An adapter may send a request to another process. Match the trace to the deployed configuration.'),
      practice('A monthly reviewer job is unresolved. Which part of the proposed move would you postpone?', 'Postpone any change to its supported input or the removal of the earlier representation until the job is traced, or exclude that write or route from the increment. A pure fee runner can still be evaluated locally.'),
    ],
    sources: [maintenance, sei('chapters 5, 6 and 12')],
  }),
  lesson({
    id: 'prioritise-debt',
    title: 'Decide which technical debt to address',
    summary: 'Compare what a problem costs each time it comes up with the work and risk of fixing it.',
    minutes: 14,
    prerequisites: ['why-modernise', 'recover-architecture'],
    intuition: 'The quote rule changes often. The old report has an unfashionable user interface and has needed no maintenance in a year.',
    concepts: [
      explanation('Tie debt to friction', 'Technical debt is a property of the software or its surrounding arrangements that raises the cost or risk of future change. Describe the specific constraint, who pays its cost and the work needed to remove it. A costly multi-owner test cycle is evidence of friction. A component’s age alone is weak evidence.'),
      explanation('Estimate a transition people can operate', 'Count the cost of changing the current system and the cost of operating both paths during the transition. Include testing consumers, resolving dependencies, support and removal of temporary adapters. For an initial comparison, multiply the number of impacted changes by the estimated hours saved per change. Use a range when frequency or effort is uncertain. A short observation window may miss rare, severe outcomes.'),
      explanation('Set a decision and a way to revisit it', 'Compare retaining the current component, repairing it in place and replacing it. State the service outcome, the owners who must agree and the trigger that would change the choice. When a vendor dependency is involved, check the team’s actual support and licensing commitments. Use observed change effort and operational constraints to pick the first project.'),
    ],
    examples: [
      explanation('Compare a fee seam against continued coordination', 'Adding the fee interface, checking both implementations and removing the temporary wrapper costs an estimated 30 work-hours. Each fee change currently spends 6 work-hours on avoidable coordination and the seam is expected to save 4 of those. Eight changes save 32 work-hours, roughly the transition effort. At three changes the saving is 12 work-hours. Compare that range alongside the independent-release benefit and the need to preserve the report.'),
    ],
    questions: [
      practice('A 24 work-hour repair avoids 3 work-hours per release. Six releases are expected. What does this estimate support?', 'The expected saving is 18 work-hours over six releases, 6 fewer than the repair effort. The effort case alone favours waiting over that window. Support or reliability risk could still change the decision.'),
      practice('What would make an unsupported component worth moving even with few planned feature changes?', 'Evidence that a support expiry or operational constraint threatens a stated outcome can justify an increment despite low feature churn. Record the date, dependency, consequence and the owners who can evaluate the alternatives.'),
    ],
    sources: [maintenance, sei('chapters 3, 4 and 17')],
  }),
];

export const behaviour = [
  reading({
    id: 'what-must-stay-true',
    title: 'What must stay true?',
    summary: 'Record what today’s software does and ask which results people should be able to rely on.',
    minutes: 5,
    prerequisites: ['why-modernise'],
    intuition: 'Two operators run the same set of loan screens. One expects a notice today when the display shows zero days. The other thinks zero means the system will choose its usual lead time.',
    concepts: [
      explanation('Give each observation a context', 'A **baseline** records the starting version and the conditions for an observation, such as which notice settings were in use. The displayed day count, the saved notice choice and the result when an operator repeats the action are all observable. Record the input, version, state and outcome so someone can repeat the observation.'),
      explanation('Ask who can settle the ambiguity', 'A contract is an agreed promise at a boundary. It can describe an accepted input, a returned value, or a side effect, meaning a lasting or externally visible change such as sending a notice or saving a record. Record current behaviour first. Ask the policy owner which behaviour must remain, which can change with notice and which needs a separate correction.'),
    ],
    sources: [maintenance, sei('chapters 4, 10 and 11')],
  }),
  reading({
    id: 'read-a-behaviour-contract',
    title: 'Read a behaviour contract',
    summary: 'For a request, check what the service accepts, what it returns and what it changes.',
    minutes: 7,
    prerequisites: ['what-must-stay-true'],
    intuition: 'Two screens display the same saved draft. One sends an explicit zero and the other sends no notice period. Decide how to tell the two requests apart.',
    concepts: [
      explanation('Read the input and the reply', 'An application programming interface (API) is a defined way for another program to request work or information. A web request carries a method, an address and sometimes a body. A reply has a status code and may include a body with fields. JavaScript Object Notation (JSON) represents fields as names and values. The name, value type, status and meaning can all be relied on by callers.'),
      explanation('Give missing, empty and zero different names', 'A missing field is absent from a record. Null is an explicit value often used for no value. Zero is a number. At the workshop, a missing notice period or an explicit null selects the seven-day default, and zero means a notice on the due date. A numeric-looking string is a different JSON value type from a number. The workshop treats a string as invalid at this input boundary.'),
      explanation('Look for effects outside the reply', 'A quote can return an amount without changing any records. Accepting the quote stores it. A repeated acceptance needs a rule for whether it can create a second loan. A request identity is a value a caller reuses for the same intended operation. An effect check can count lasting records for that identity after the reply or retry.'),
    ],
    sources: [maintenance, sei('chapters 4, 10 and 11')],
  }),
  lesson({
    id: 'characterise-before-change',
    title: 'Characterise the unchanged service',
    summary: 'Save examples you can replay to check that the service still behaves the same way after a change.',
    minutes: 18,
    prerequisites: ['what-must-stay-true', 'read-a-behaviour-contract'],
    intuition: 'The workshop team has a fee rewrite ready. It postpones comparison until it can run the earlier calculator with the same cases and the same decimal inputs.',
    concepts: [
      explanation('Pin the baseline, then save examples', 'A characterisation test captures existing observable behaviour in repeatable circumstances. Save a fixture, meaning a fixed example with the input and any setup needed to replay it. Record the artifact version, runtime, locale, clock policy and starting data that matter. Use synthetic or appropriately sanitised inputs. Run it on the earlier build before introducing the replacement.'),
      explanation('Pick boundaries that can fail in different ways', 'Group examples by what each one tests. Include a fee exactly halfway between two cents so the test can reveal which way the calculator rounds it. Missing, null and zero distinguish defaults from valid explicit values. Include ordinary inputs, boundary neighbours, invalid values and a recoverable failure such as a retry after a lost reply. Inspect both output and durable effects.'),
      explanation('Classify what you observed', 'An expected result is a value or effect that somebody can justify independently of the new implementation. Record the old output and the requirement or policy owner’s decision side by side. Where they disagree, preserve the observation, record the approved target and release the correction as an intentional contract change. Avoid sharing one calculation between implementation and expected results.'),
    ],
    examples: [
      explanation('Save two small baselines before either upgrade', '| Fixture | Earlier result to record | Reason to retain |\n| --- | --- | --- |\n| Fee text `12.345` | `12.35` | Positive half-cent tie rounds up under the agreed fee policy. |\n| Fee text `12.344` | `12.34` | Adjacent value stays below the tie. |\n| Desk payload `{}` | 7 days | Default for absence. |\n| Desk payload `{"noticeDays":0}` | 0 days | Explicit same-day notice. |\n| Desk payload `{"noticeDays":"0"}` | Invalid | String inputs are outside the boundary contract. |\n\nRecord the currency amount as text for this interface. For the read-only examples, also assert that the loan ledger does not gain a row.'),
    ],
    questions: [
      practice('The old build outputs 7 for an explicit zero. Staff confirm that zero means same-day notice in the agreed policy. What should the fixture say?', 'Record observed 7 and policy target 0 as different entries. Identify the authorised behaviour correction, its release scope and the test that verifies it. An observation alone cannot approve a change in the rule.'),
      practice('The only rounding example is 12.349 → 12.35. Add one example that can distinguish half-up from ties-to-even.', 'Use 12.345. Half-up gives 12.35. Ties-to-even gives 12.34 because the lower option ends in an even digit. Use exact decimal input so the test actually reaches the tie.'),
    ],
    sources: [maintenance, sei('chapters 5 and 10'), rounding],
  }),
  lesson({
    id: 'compare-behaviour',
    title: 'Define and test equivalence',
    summary: 'Check whether two versions produce the same required results, differ or leave you without enough evidence.',
    minutes: 18,
    prerequisites: ['characterise-before-change'],
    intuition: 'An operator gets the same confirmation after retrying on both paths. The candidate leaves a second loan record.',
    concepts: [
      explanation('Define what equal means at this boundary', 'Behavioural equivalence means that clients cannot distinguish the two paths by the observations the contract names, for the inputs, state and environment under test. A fee must match the exact text clients consume. A list can be compared as an unordered collection only if order has no contract meaning. Prove numeric tolerance, if any, against the user’s decision and keep status and effects in the comparison.'),
      explanation('Control comparisons without hiding a difference', 'Start both versions with the same relevant records and settings. Give them the same clock time, or state how much variation is acceptable before you compare them. Normalisation translates two representations into a comparison form. Document each transformation and what it could mask. Converting fee text to a number would hide the difference between `12.30` and `12.3`, which the receipt consumes as distinct strings.'),
      explanation('Report three outcomes', 'Record a **match** when you have the required result and it meets the rule. Record a **divergence** when a required result differs. Mark an absent or unusable paired result as indeterminate. A comparison report should name the exact candidate and what was tested. Zero observed differences in a subset of cases give evidence for that subset. Rare inputs, operational timing and downstream effects need their own coverage.'),
    ],
    examples: [
      explanation('Compare a retry after a lost response', 'Both paths return the same success body on a replay of acceptance K17. Query the ledger by K17. Earlier path shows one record for 12.35. Candidate shows two records for 12.35. The replies match. The saved records show a divergence because the candidate wrote two. If the query times out, the comparison is indeterminate because you cannot tell how many records it saved. To pass, you need evidence of exactly one record.'),
    ],
    questions: [
      practice('A new fee endpoint outputs 12.3 for the agreed text amount 12.30, and the comparators convert both to numbers. Is there enough evidence to pass the fee contract?', 'The comparison has erased a declared observation. Compare the exact wire strings, report the difference, or agree and validate a revised contract with affected clients.'),
      practice('Twenty matching replies are paired with only 19 usable effect records. How should the report count the evidence?', 'Report 20 reply matches and 19 effect matches, with one unresolved effect. A combined contract-and-effect check requiring complete evidence remains indeterminate.'),
    ],
    takeaways: 'For every comparison, record the input scope, pinned artifacts, required observations and the treatment of missing evidence.',
    sources: [maintenance, sei('chapters 10 and 11')],
  }),
];
