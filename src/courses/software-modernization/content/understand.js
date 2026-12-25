import { lesson, reading, explanation, practice } from './lesson.js';
import { maintenance, sei, rounding } from './sources.js';

export const discovery = [
  reading({
    id: 'why-modernise',
    title: 'Why modernise a working system?',
    summary: 'Name a problem worth fixing and something users must still be able to do after the change.',
    minutes: 5,
    intuition: 'Your bicycle still gets you to work, but every flat tyre means taking the whole back half apart. You would not buy a new bicycle for that. You would fix the part that makes each small repair so slow.\n\nHarbour Workshop, the example in this course, lends tools and has software like that. It works, yet a small change to the fee rule takes two teams and a new release of everything.',
    figureAfter: 'Start with an outcome people depend on',
    conceptFigures: {
      'Name the constraint as well as the goal': 'goal-and-constraint',
    },
    concepts: [
      explanation('Start with an outcome people depend on', 'Before you change a system, find out what people get from it. In this course the system belongs to Harbour Workshop, which lends tools. A **quote** shows the fee an operator can promise before a loan starts. A **notice** tells the borrower when the tool is due back. The **day-end report** lets staff count the loans after the desk closes.\n\nEach of these has somebody who relies on it, and a time at which breaking it would hurt most.'),
      explanation('Choose a reason for change', 'Looking after software while people use it is called **maintenance**. The reasons differ, and it helps to say which one you have:\n\n- A **corrective** change repairs a fault that people have met.\n- An **adaptive** change adjusts the software to new surroundings, such as a new Java version.\n- A **perfective** change improves something that already works, such as a slow report.\n- An **additive** change brings a new ability.\n- A **preventive** change removes something that would cause faults later.\n\nWhen changes keep getting more expensive, it can pay to change the technology or the structure itself. That is **modernisation**. Replacing the whole system is only one way to do it.'),
      explanation('Name the constraint as well as the goal', 'A **goal** says what should get better. Operators want to release a new fee rule without releasing everything else. A **constraint** says what must stay as it is. The day-end report must still show the fee that the borrower was quoted.\n\nWrite down both. With only the goal, the team could finish on time and break the report. A team can improve one part while the rest keeps running, so next you need to know who depends on what.'),
    ],
    sources: [maintenance, sei('chapters 1, 3 and 4')],
  }),
  lesson({
    id: 'map-dependencies',
    title: 'Map dependencies and owners',
    summary: 'List which parts rely on each other and use the list to find callers that a change might affect.',
    minutes: 14,
    prerequisites: ['why-modernise'],
    intuition: 'You plan to turn off the water to repair a tap. You think of your own kitchen. An hour later the neighbours downstairs ring, because their shower hangs on the same pipe.\n\nSoftware has shared pipes too. Changing the fee calculator affects the booking screen that calls it, and also a nightly report that never calls it but prints the saved fee.',
    figureAfter: 'Draw a direction for reliance',
    conceptFigures: {
      'Record what you know about each connection': 'trace-window',
      'Follow data and indirect links': 'indirect-link',
    },
    lab: 'impact-map',
    labPrompt: 'The calculator is about to change, and only the code search is switched on. Count the parts that are known to be affected. Add the daytime trace, then the job schedule. Last, choose the loan ledger as the part that changes.',
    labModelNote: 'Five parts of an invented workshop. Each link is known from one or two sources. A real system has more parts, and its owners know links that no tool shows.',
    concepts: [
      explanation('Draw a direction for reliance', 'A **dependency** means that one part needs another part to do its work. Draw it as an arrow from the part that needs something to the part that supplies it: **dependent → supplier**. The booking screen needs a fee, so the arrow runs from the booking screen to the calculator.\n\nWrite on each arrow whether it is a call, a read or a write. If you plan to change the calculator, follow the arrows that point at it backwards. That is how you find who will notice.'),
      explanation('Record what you know about each connection', 'For each arrow, write down who uses the connection, what they need from it, who owns it and how you know about it. Different sources show different things:\n\n- **Source code** shows calls that are possible.\n- **Configuration**, the settings of a running system, shows how it is put together.\n- A **trace** records what really happened while one request was handled.\n\nA trace covers only the time in which you watched. A job that runs at the end of the day, a file that is dropped in a folder or a table that others read may never appear in it. So note the period you watched, and keep a list of open questions.'),
      explanation('Follow data and indirect links', 'A part can depend on another without ever calling it. Booking asks the calculator for a fee and writes it to the **loan ledger**, the table of all loans. The report reads that ledger. If the calculator starts to round differently, the report changes too.\n\nTo find such links, follow the value and not only the calls. Look at the tables, the settings, the job schedule and the notes of the owners. If you cannot find evidence for a link, mark it as open and write down how you will check it.'),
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
    intuition: 'An old house has a floor plan in a drawer. The plan shows a wall that is no longer there and does not show the pipe you just drilled into. Before you move a wall, you draw what is really there.\n\nThe workshop has a diagram that puts the fee calculator inside Booking. Watching a real quote shows that the request goes through another part first.',
    figureAfter: 'Separate the proposed boundary from the recovered view',
    conceptFigures: {
      'Recover what exists': 'source-and-process',
      'Resolve conflicts where the change can reach': 'evidence-on-the-map',
    },
    concepts: [
      explanation('Recover what exists', '**Architecture recovery** means working out how a system is really put together, using its code, its settings and what you can observe. You need more than one view, because each answers a different question:\n\n- A **module view** shows the parts of the source code and what each one uses.\n- A **running-system view** shows which parts are active and talk to each other while the system works.\n- A **deployment view** shows in which process or on which machine each part runs.\n\nA **process** is one running program. The same code can be loaded in several of them, so one name in the source does not mean one copy at work.'),
      explanation('Resolve conflicts where the change can reach', 'You do not have to map everything. Take one task, such as quoting a fee for a loan. Follow one request through the running system and find the code and the setting behind each step. Then do the same for a scheduled job that uses the same data.\n\nMark each link as **confirmed**, **inferred** or **unresolved**. Confirmed means you saw it happen. Inferred means the code or the settings suggest it. Unresolved means you do not know yet. Stop where your change cannot reach.'),
      explanation('Separate the proposed boundary from the recovered view', 'Keep two maps: one of what exists and one of what you want. Today Booking calls one particular calculator and writes the fee to the ledger. In the proposal Booking calls a **fee interface**, an agreed way to ask for a fee, and one team is responsible for what the answer means.\n\nThe report stays on both maps. It does not call the interface, but it needs the saved fee. The lower map in the figure is still a plan. Nobody has shown yet that it works.'),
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
    intuition: 'You have an ugly kitchen drawer that you never open and a front door that jams every morning. The drawer looks worse. The door costs you time every day.\n\nThe workshop has an old-fashioned report that nobody had to touch for a year, and a fee rule that needs two teams every time it changes.',
    figureAfter: 'Estimate a transition people can operate',
    conceptFigures: {
      'Tie debt to friction': 'where-it-hurts',
    },
    lab: 'debt-break-even',
    labPrompt: 'Start with the worked example: 30 hours of work, 4 hours saved per change and 8 changes. Lower the number of changes to 3. Then find out how many hours each change must save for 3 changes to pay for the work.',
    labModelNote: 'The model compares hours only. It leaves out the risk of the change, a support date and the value of being able to release alone.',
    concepts: [
      explanation('Tie debt to friction', '**Technical debt** is something in the software or around it that makes later changes slower or riskier. Describe it so that somebody can check it: what gets in the way, who pays for it, how often, and what it would take to remove.\n\nA test that needs three teams for every fee change is debt you can count. The age of a program is not enough. Old software that nobody needs to change costs little.'),
      explanation('Estimate a transition people can operate', 'Compare two amounts of work. One is the effort to make the change, including tests with everyone who depends on it and the removal of temporary parts. The other is the effort it saves: the number of later changes times the hours saved per change.\n\nThe point where the two are equal is the **break-even point**. If you are unsure how often the rule will change, calculate a low and a high case. A short look back can also miss a rare problem that would be expensive.'),
      explanation('Set a decision and a way to revisit it', 'You always have at least three choices: leave the part as it is, repair it where it is, or replace it. For the choice you make, write down what should get better, who has to agree and which event would make you decide again.\n\nIf a supplier is involved, check the support dates in your own contract. Then start with the change whose cost you have really observed.'),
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
    intuition: '“See you next Friday,” says one friend and means tomorrow. The other hears a week from tomorrow. Both read the same words and made different plans.\n\nTwo workshop operators see “0” in the notice field. One reads it as “tell the borrower on the due date”. The other reads it as “use the usual seven days”.',
    figureAfter: 'Ask who can settle the ambiguity',
    conceptFigures: {
      'Give each observation a context': 'observation-card',
    },
    concepts: [
      explanation('Give each observation a context', 'A **baseline** is a record of how a known version behaves under known conditions. Write down four things: the version, the starting state, what you did and what happened. For example: version 3.8, notice field empty, saved once, stored as 7 days.\n\nAlso write down what happens when you do it a second time. With all this, someone else can repeat your steps and see the same thing.'),
      explanation('Ask who can settle the ambiguity', 'Watching the software tells you what it does. It does not tell you what was promised. A **contract** is an agreed promise between two sides. It can cover what may be sent in, what comes back and any **side effect**, which is a lasting change such as a saved record or a letter that goes out.\n\nRecord what happens today first. Then ask the person who owns the policy. They can decide what must stay, what may change if people are told in time, and what is a mistake to correct separately.'),
    ],
    sources: [maintenance, sei('chapters 4, 10 and 11')],
  }),
  reading({
    id: 'read-a-behaviour-contract',
    title: 'Read a behaviour contract',
    summary: 'For a request, check what the service accepts, what it returns and what it changes.',
    minutes: 7,
    prerequisites: ['what-must-stay-true'],
    intuition: 'On a paper form, an empty box, a dash, the digit 0 and the word “zero” all look like “nothing much”. The person who processes the form may treat each one differently.\n\nA program that receives a request has to make the same distinctions. For the workshop, 0 days and no answer lead to different letters.',
    figureAfter: 'Give missing, empty and zero different names',
    conceptFigures: {
      'Read the input and the reply': 'request-and-reply',
      'Look for effects outside the reply': 'effects-outside',
    },
    concepts: [
      explanation('Read the input and the reply', 'An **application programming interface (API)** is the agreed way in which one program asks another for something. On the web, a **request** has a method such as GET or PUT, an address and sometimes a body. The **reply** has a status code, a number that says whether it worked, and often a body too.\n\nThe body is often written in **JavaScript Object Notation (JSON)**, which stores names and values, for example `{"noticeDays": 0}`. A caller can depend on every part of this: the name, the kind of value, the status and the meaning.'),
      explanation('Give missing, empty and zero different names', 'These cases look similar and mean different things:\n\n- **Missing**: the field is not there at all.\n- **Null**: the field is there and says “no value”.\n- **Zero**: a number like any other.\n- **"0"**: a text that happens to look like a number.\n\nAt the workshop, a missing field and null both mean “use the usual seven days”. Zero means “send the notice on the due date”. A text is refused, because this interface accepts only numbers.'),
      explanation('Look for effects outside the reply', 'The reply is only part of what a request does. Showing a quote changes nothing. Accepting it stores a loan. If the caller sees no answer and sends the acceptance again, there must be a rule that stops a second loan.\n\nThe usual rule uses a **request identity**: a value such as K17 that the caller sends again with every repeat of the same action. To check the rule, count the records stored under K17 after the repeat. There should be exactly one.'),
    ],
    sources: [maintenance, sei('chapters 4, 10 and 11')],
  }),
  lesson({
    id: 'characterise-before-change',
    title: 'Characterise the unchanged service',
    summary: 'Save examples you can replay to check that the service still behaves the same way after a change.',
    minutes: 18,
    prerequisites: ['what-must-stay-true', 'read-a-behaviour-contract'],
    intuition: 'Before a tailor lets out your favourite coat, they measure how it fits today. Without those numbers, nobody can say afterwards whether the sleeves were always that long.\n\nThe workshop has a new fee program ready. Before anyone uses it, the team runs the old program on a set of chosen amounts and saves every answer.',
    figureAfter: 'Pick boundaries that can fail in different ways',
    conceptFigures: {
      'Pin the baseline, then save examples': 'replay-rig',
      'Classify what you observed': 'observed-and-agreed',
    },
    lab: 'baseline-cases',
    labPrompt: 'The new version contains one fault, and the two saved cases do not notice it. Add cases until one fails. Then try the other faults and find the smallest set of cases that catches all four.',
    labModelNote: 'Four planted faults and six cases of the workshop. Real software can fail in ways that nobody thought of, so a clean result covers only the cases that were run.',
    concepts: [
      explanation('Pin the baseline, then save examples', 'A **characterisation test** records what existing software does, so you can repeat the same check later. Each saved example is a **fixture**: a fixed input together with whatever it needs to run, such as a loan that already exists.\n\nRun the fixtures on the old version first and store the answers. Also store what could change an answer from outside: the version, the Java or Node.js it runs on, the language and region settings, the time it believes it is, and the starting data. Use invented data or data from which personal details were removed.'),
      explanation('Pick boundaries that can fail in different ways', 'Ten ordinary fees tell you little, because almost any program gets them right. Choose examples at the places where rules change. A fee exactly halfway between two cents shows which way the program rounds. Missing, null and zero show whether a default is used only when it should be.\n\nAdd a neighbour on each side of a limit, a value that must be refused and a repeat after a lost answer. Look at the answer and also at what was stored.'),
      explanation('Classify what you observed', 'An observed result is not automatically right. For each example keep two things: what the old version did, and what the person responsible says it should do. Where they differ, keep both and release the correction as a change of its own.\n\nThe expected result has to come from somewhere other than the new program. If you copy it from there, the test agrees with every mistake the program makes.'),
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
    intuition: 'You order the same parcel from two shops. Both send the message “Your order is on its way”. One sends a parcel, the other sends two and charges you twice.\n\nIf you compare only the messages, the shops look equal. The same can happen with two versions of a program.',
    figureAfter: 'Define what equal means at this boundary',
    conceptFigures: {
      'Control comparisons without hiding a difference': 'lost-in-conversion',
      'Report three outcomes': 'three-outcomes',
    },
    concepts: [
      explanation('Define what equal means at this boundary', '**Behavioural equivalence** means that a caller cannot tell two versions apart by anything the contract promises, for the cases you tested. Decide first what belongs to that promise. A fee has to match character by character, because the receipt prints it as it comes. The order of a list matters only if someone relies on it.\n\nReplies are not enough. Compare the status and the lasting effects as well, such as the number of loans that were stored. If a small numeric difference is acceptable, say how small and why.'),
      explanation('Control comparisons without hiding a difference', 'Give both versions the same start: the same records, the same settings and the same clock time. Otherwise you find differences that come from the test.\n\nSometimes you have to bring two results into a common form before you can compare them. This is **normalisation**. Each step can hide something. Turning the texts `12.30` and `12.3` into numbers makes them equal, although the receipt would print them differently. Write down each such step and what it could hide.'),
      explanation('Report three outcomes', 'Use three words and keep them apart:\n\n- A **match**: you have both results and they satisfy the rule.\n- A **divergence**: you have both results and they differ.\n- **Indeterminate**: a result is missing or cannot be used.\n\nA report also names the exact version and the cases that were tested. “No differences” in twenty cases is a statement about those twenty cases. Rare inputs, heavy load and other programs that read the data need tests of their own.'),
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
