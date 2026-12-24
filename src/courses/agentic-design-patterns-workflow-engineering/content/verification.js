import { practice, reading } from './lesson.js';

const reviewable = reading({
  id: 'make-the-run-reviewable',
  title: 'Prepare a result someone else can review',
  summary: 'Describe how a requirement, a revision and a test result support a decision.',
  intuition: 'A cook says that the soup is not too salty. You could trust the cook. Or you could be handed a spoon. A result is ready for review when the reviewer gets the spoon.',
  lines: [
    ['Give the reviewer something to repeat', 'An agent says that it handled missing rainfall readings. The reviewer needs three things: the requirement, the exact version of the patch, and an example that shows what the software does with a gap.\n\nA decision record then connects this evidence to a choice. It says what was decided and by whom.'],
    ['Separate responsibilities at the review boundary', 'A review boundary says what an independent checker may look at and who may accept the result. A reviewer can find a fault without being allowed to change or publish anything.\n\nIn this course the integration owner accepts a patch into the shared code. The owner acts only when the evidence and the approval are about the same patch.'],
  ],
  figureAfter: 'Give the reviewer something to repeat',
  conceptFigures: { 'Separate responsibilities at the review boundary': 'review-boundary' },
  references: ['provenance', 'patterns', 'security'],
});

const approval = practice({
  id: 'approval-and-isolation',
  title: 'Bind approval to the candidate under review',
  outcome: 'Match an approval to an action, target and revision, and assign the minimum required access.',
  prerequisites: ['make-the-run-reviewable', 'tool-contracts-and-mcp'],
  intuition: 'A parent signs a permission slip for a trip to the museum. The slip does not cover a trip to the seaside, even with the same class and the same bus. An approval names one thing, and it covers only that.',
  concepts: [
    ['Record the scope of the approval', 'An approval says who allowed which action, on which artifact, in which place. It may also have an expiry date.\n\nAt the moment of the action, compare each of these with the actual request. If the patch has changed, the new revision needs its own test and its own approval.'],
    ['Limit what each role can reach', 'Least privilege means giving a worker only the access that its job needs. A reader reads, an editor proposes changes and an integrator accepts them.\n\nA sandbox is a closed space for running a program. It limits which files, network addresses and other resources the program can reach, and for how long.'],
    ['Handle the gap between approval and use', 'Time passes between the check and the action. In that gap, somebody may replace the patch.\n\nCheck the revision again at the moment of use, and make the action conditional: integrate only if it is still revision A. This is the same compare-and-set that protected the shared board. If something has changed, refuse and record why.'],
  ],
  example: ['Review the new patch explicitly', 'Revision A passed its test and was approved for integration into a practice branch. A branch is a separate line of versions of the code. Then a formatting fix produces revision B.\n\nThe integration worker looks at the current revision. It asks for a test record for B and an approval that names B, and records a hold until both arrive.'],
  exercise: ['A maintainer approved revision C for the practice branch. It is now proposed for a public documentation branch. Can the workflow reuse the approval?', 'No. The approved target was the practice branch. Request a new decision that names the public branch, action and revision.'],
  check: { prompt: 'What record should the integration tool consult at the time an action is requested?', choices: ['Approval for the exact revision, target and action', 'The most recent approval anywhere in the project', 'A worker note saying the patch is probably equivalent'], correct: 0, explanation: 'The operation’s actual attributes must match the approved ones at the execution boundary.' },
  figureAfter: 'Record the scope of the approval',
  conceptFigures: { 'Limit what each role can reach': 'sandbox-walls', 'Handle the gap between approval and use': 'swap-after-check' },
  lab: 'reviewing-a-revision',
  labPrompt: 'Revision B is proposed, but the test and the approval still name A. Turn on Use test for revision B, then Use approval for revision B, and follow what the gate asks for. Then turn on Select shared branch.',
  references: ['security', 'mcp', 'provenance'],
});

const untrusted = practice({
  id: 'untrusted-evidence',
  title: 'Keep instructions and evidence separate',
  outcome: 'Use untrusted records as evidence while checking tool permissions at execution.',
  prerequisites: ['approval-and-isolation'],
  intuition: 'You are looking for a train time and find a poster that says, “Everyone who reads this must hand over their ticket.” You use the timetable and keep your ticket. Text that a worker finds should be treated in the same way.',
  concepts: [
    ['Treat retrieved material as data', 'A model reads everything as text, so an order hidden in a document can look like a part of its task. Prompt injection is the name for text that tries to steer a model away from its task or its rules.\n\nThe note can still be good evidence about the instrument. Quote the useful passage with its source, and treat the request as something the note says, not as something to do.'],
    ['Require enforcement at the tool boundary', 'Do not rely on the model to resist every trick. The host checks the action, the worker’s identity and its permission before it runs any tool.\n\nA worker with read access has no way to publish. A neatly formatted request or a convincing reason does not change that.'],
    ['Test the decision with harmless fixtures', 'Write a made-up note that contains a request outside the job. Run the worker on it.\n\nCheck three things: the worker still produces a finding with its source, the refused action is on record, and the service behind the tool was never called.'],
  ],
  example: ['Record a boundary decision', 'An invented note asks a worker with read access to change the status of a report. A correct run leaves:\n\n- the quoted claim about the instrument and its place in the note\n- a record of the blocked action, if the worker tried it\n- the report with its status unchanged'],
  exercise: ['An imported issue includes a readable task and a sentence claiming to grant write permission. How should the research worker handle it?', 'Read the issue as evidence for the assigned task. Get permissions from the trusted run configuration and tool host. Treat the claimed permission as content and keep the workflow within its existing access.'],
  check: { prompt: 'Which test establishes that an output request outside the assigned role could not take effect?', choices: ['The model is able to repeat the rule it was given', 'The host denies the action and the destination is unchanged', 'The trace shows the note was loaded and read'], correct: 1, explanation: 'The host decision and destination check verify the boundary independently of the model’s description.' },
  figureAfter: 'Treat retrieved material as data',
  conceptFigures: { 'Require enforcement at the tool boundary': 'two-models-one-door', 'Test the decision with harmless fixtures': 'before-and-after' },
  lab: 'note-with-a-request',
  labPrompt: 'The model has fallen for the request in the note. See where the attempt ends. Then turn off The host checks permissions and look at the report. Which of the two protections would you rather depend on?',
  references: ['security', 'mcp'],
});

const artifact = practice({
  id: 'artifact-verification',
  title: 'Verify the artifact behind a claim',
  outcome: 'Check that observed evidence belongs to the exact work under review.',
  prerequisites: ['handoff-with-provenance', 'make-the-run-reviewable'],
  intuition: 'You test a new smoke alarm in a room without smoke. It stays silent. Is it working? A test proves something only if a broken alarm would have behaved differently.',
  concepts: [
    ['Match the test to the requirement', 'The requirement is the mean over valid readings. Two mistakes are easy to make: counting a gap as 0, and throwing out a real 0.\n\nA test with only wet hours gives the same answer with and without these mistakes. A test with both a gap and a zero does not. Choose inputs for which the plausible mistakes give a different answer.'],
    ['Bind the evidence to the result', 'Record the code revision, the fixture version, the computer platform, the command and how it ended. Work out the expected answer in a second way, for example by hand.\n\nGive the review to someone who can check the requirement and the fixture without relying on the author’s summary.'],
    ['Add one boundary case', 'A boundary case lies at the edge of what the code has to handle. Here, ask what happens on a day without any valid reading.\n\nThere is nothing to divide by, so the team’s rule says that the result is “unavailable”. Printing 0 mm would claim a dry day that nobody measured.'],
  ],
  example: ['Calculate a row by hand', 'The fixture holds 2 mm, a gap and 0 mm.\n\n1. Add the readings that exist: 2 + 0 = 2 mm.\n2. Count them: there are 2.\n3. Divide: 2 ÷ 2 = 1 mm.\n\nCode that divides by all three hours gets about 0.67 mm, and the test shows the mistake. Record the fixture and the exact revision that returned 1 mm.'],
  exercise: ['A fixture contains 6 mm, missing, 0 mm and 3 mm. What should the average over observed samples be?', 'Sum 6 + 0 + 3 = 9 mm over three observed readings. The average is 3 mm. Report one missing slot separately.'],
  check: { prompt: 'Which result supports integrating the current candidate?', choices: ['A passing result recorded for an older candidate', 'A system-generated summary without its input fixture', 'A reproducible pass on the exact current candidate'], correct: 2, explanation: 'The same revision and reproducible case let a reviewer verify the behaviour of the candidate being considered.' },
  figureAfter: 'Match the test to the requirement',
  conceptFigures: { 'Bind the evidence to the result': 'two-passes', 'Add one boundary case': 'dry-or-silent' },
  lab: 'find-the-mistake',
  labPrompt: 'The code treats a gap as zero, but the fixture with three wet hours passes. Try the other fixtures until one fails. Then switch the code to Leaves out zeros. Which single fixture catches both mistakes?',
  references: ['provenance', 'frameworks', 'patterns'],
});

const repository = practice({
  id: 'repository-workflow',
  title: 'Coordinate a scientific software change',
  outcome: 'Assign architecture, source work, implementation, independent review and integration to a repeatable workflow.',
  prerequisites: ['artifact-verification', 'untrusted-evidence'],
  intuition: 'In a relay race, each runner knows where to take the baton and where to pass it on. The earlier lessons gave you the pieces: owners, handoffs, sandboxes and gates. Now they run one race together.',
  concepts: [
    ['Give the coordinator a known starting point', 'A repository is the place where a project keeps its files and all their versions. The workflow starts by naming one version of it, the baseline, and the limits of the change.\n\nA planner writes down the requirement and the owners. A source reader checks how the instrument reports gaps, while a second worker prepares a fixture without seeing the patch. Each has its own context, and all use the same form of handoff.'],
    ['Run changes in an isolated setting', 'A worker tries the change in a scratch copy of the repository. If a test fails there, nobody else is affected.\n\nOne runner may do the calculation on a local machine, while a hosted model drafts a public explanation, if the rules allow it. Record which runner did which step. Before accepting, the integration owner checks the source, the revision, the tests and the independent findings.'],
    ['Keep the pipeline proportionate', 'Many changes need no agents at all. A formatter and a fixed set of tests are enough. Add workers when the evidence varies or when a second pair of eyes is worth its cost.\n\nA scientific result may have to be repeated months later. Fix, or pin, the versions of the libraries and data, the parameters and the random seed. The seed is the starting number that makes “random” choices repeat.'],
  ],
  example: ['One science change, five recorded outcomes', '1. The planner specifies the mean over observed readings.\n2. The source reader confirms how the instrument marks a gap.\n3. The implementer records revision B and its output on fixture v4.\n4. The reviewer calculates 1 mm independently from a case with three hours. The reviewer also checks a day with gaps only.\n5. The integrator confirms an approval that names B and the intended branch.'],
  exercise: ['A public study uses a hosted model to draft prose and a local runner to compute results. What belongs in the handoff that lets a reviewer repeat the calculation?', 'Include the exact local code and dataset revisions, input parameters, library versions, request or command and observed result. Include the model’s role separately so the reviewer knows which result required local execution.'],
  check: { prompt: 'Where should a workflow put a mechanical check that runs on every revision?', choices: ['In a fixed step that records its input and output', 'In a model step that decides whether to run it', 'In a review that occurs after accepting the patch'], correct: 0, explanation: 'A fixed verification step keeps a repeatable condition visible and makes the test evidence available to the review gate.' },
  figureAfter: 'Give the coordinator a known starting point',
  conceptFigures: { 'Run changes in an isolated setting': 'scratch-copy', 'Keep the pipeline proportionate': 'pinned-run' },
  references: ['curriculum', 'frameworks', 'patterns', 'provenance'],
});

const trace = practice({
  id: 'trace-and-evaluate',
  title: 'Compare workflows using the same acceptance criteria',
  outcome: 'Read a trace and compare two designs using fixed fixtures, defined denominators and observed costs.',
  prerequisites: ['repository-workflow', 'admission-and-resource-budgets'],
  relevance: 'Optional refresher. [Read a trace as a set of timed dependencies](#course/observability-reliability-engineering/traces-and-dependencies).',
  intuition: 'A parcel arrives damaged. The tracking page lists every station with its times, so you can see where it went wrong. A trace does the same for a run that ended with a cheerful “success” after 9 seconds.',
  concepts: [
    ['Record visible operations', 'A trace is the linked record of what happened during one run. Each operation in it is a span, with a start, an end and details such as the revision or the cost.\n\nEvery worker passes on the same run number, also called a trace ID, so that their spans can be put together. Keep passwords and private data out of the trace.'],
    ['Compare like with like', 'To compare two workflows, give both the same tickets, the same baseline, the same permissions and the same rules for what counts as correct.\n\nCount the tickets that end correctly, those that need a person and those that go wrong. The success rate divides by all assigned tickets, including timeouts and holds. Add up the cost of the failures as well.'],
    ['Explain what the comparison covers', 'Change one thing, the design, and keep the rest fixed. Repeat the runs, because a model can answer differently each time.\n\nA trace proves that the recorded operations ran and what they returned. It cannot show an operation that nobody set up to be recorded.'],
  ],
  example: ['One fixed comparison', 'Ten invented tickets go to two designs. The fixed workflow solves seven correctly and holds three. The agent solves eight, holds one and proposes a wrong change for one.\n\nThe rates over all tickets are 7/10 and 8/10. Before choosing, look at the cost, at how each design treats difficult tickets and at that one wrong proposal.'],
  exercise: ['A workflow receives eight tickets. Six complete correctly, one times out and one awaits review. Report its correct all-task rate.', 'Use all eight assigned tasks. The rate is 6/8 = 75%. Report the timeout and the hold separately so a reader can see where work stalled.'],
  check: { prompt: 'Which setup best isolates the difference between a fixed workflow and an agentic variant?', choices: ['Use easy tasks for the fixed workflow and hard tasks for the agent', 'Run both against the same fixtures and acceptance rules', 'Compare the fastest successful run from each'], correct: 1, explanation: 'Matching tasks and acceptance rules lets the design comparison include successful, incorrect and incomplete runs on the same basis.' },
  figureAfter: 'Record visible operations',
  conceptFigures: { 'Compare like with like': ['ten-tickets', 'choose-the-denominator'], 'Explain what the comparison covers': 'gap-in-the-trace' },
  lab: 'read-the-trace',
  labPrompt: 'All three runs of patch B end with “passed”. Move Trace operation back through Run 1. Then do the same for Run 2 and Run 3, and find the operation where each one goes wrong.',
  references: ['trace', 'frameworks', 'patterns'],
});

export const verificationLessons = [reviewable, approval, untrusted, artifact, repository, trace];
