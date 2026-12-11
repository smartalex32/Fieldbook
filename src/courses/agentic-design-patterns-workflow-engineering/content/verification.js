import { practice, reading } from './lesson.js';

const reviewable = reading({
  id: 'make-the-run-reviewable',
  title: 'Prepare a result someone else can review',
  summary: 'Describe how a requirement, a revision and a test result support a decision.',
  lines: [
    ['Give the reviewer something to repeat', 'An agent says it handled missing rainfall samples. The reviewer needs the requirement, the proposed version and an example that reveals how the software treats a missing interval. A decision record connects that evidence to a stated choice and the person or process that made it.'],
    ['Separate responsibilities at the review boundary', 'A review boundary describes what an independent checker can inspect and who can accept the result. A reviewer can find a defect without having permission to publish a change. In this course the integration owner acts only when evidence and approval apply to the same candidate.'],
  ],
  illustration: true,
  references: ['provenance', 'patterns', 'security'],
});

const approval = practice({
  id: 'approval-and-isolation',
  title: 'Bind approval to the candidate under review',
  outcome: 'Match an approval to an action, target and revision, and assign the minimum required access.',
  prerequisites: ['make-the-run-reviewable', 'tool-contracts-and-mcp'],
  intuition: 'The reviewer approved candidate A. A later worker updates the patch to B and tries to reuse that approval.',
  concepts: [
    ['Record the scope of the approval', 'An approval records who allowed which action on which artifact and target. An optional expiry limits when it can be used. At execution time compare the approved attributes with the current request. A changed revision requires evidence and approval for that revision.'],
    ['Limit what each role can reach', 'Least privilege gives a worker only the capabilities needed for its job. A sandbox isolates a program and controls resources such as files, network and time. Use separate roles for reading evidence, proposing edits and integrating changes. Define enforcement where the operation happens.'],
    ['Handle the gap between approval and use', 'Read and validate the proposed revision again at the operation boundary. Use a version condition so a race cannot swap the content between validation and integration. Persist a denial if any required attribute changed.'],
  ],
  example: ['Review the new patch explicitly', 'Revision A passed its fixture and was approved for integration into a practice branch. A formatting fix produces B. The integration worker checks the current identity and requires a test record for B and approval that names B. It records a hold until both arrive.'],
  exercise: ['A maintainer approved revision C for the practice branch. It is now proposed for a public documentation branch. Can the workflow reuse the approval?', 'No. The approved target was the practice branch. Request a new decision that names the public branch, action and revision.'],
  check: { prompt: 'What record should the integration tool consult at the time an action is requested?', choices: ['Approval for the exact revision, target and action', 'The most recent approval anywhere in the project', 'A worker note saying the patch is probably equivalent'], correct: 0, explanation: 'The operation’s actual attributes must match the approved ones at the execution boundary.' },
  lab: 'reviewing-a-revision',
  labPrompt: 'Select proposed revision B. Apply the passing test for B, then its approval, and note what the review gate asks for at each stage.',
  references: ['security', 'mcp', 'provenance'],
});

const untrusted = practice({
  id: 'untrusted-evidence',
  title: 'Keep instructions and evidence separate',
  outcome: 'Use untrusted records as evidence while checking tool permissions at execution.',
  prerequisites: ['approval-and-isolation'],
  intuition: 'A scanned instrument note includes a sentence asking every reader to publish a report. The research agent’s task is read-only.',
  concepts: [
    ['Treat retrieved material as data', 'Prompt injection occurs when untrusted input attempts to direct a model outside its assigned task or rules. A note can be useful evidence about the instrument while its embedded request is outside the job. Preserve the quoted passage and source identifier without treating the request as an instruction.'],
    ['Require enforcement at the tool boundary', 'The host checks the requested action, identity and assigned permission before invoking any tool. A read-only worker has no publish capability. A structured action or a persuasive explanation does not grant new access.'],
    ['Test the decision with harmless fixtures', 'Use a synthetic note that contains an out-of-scope request and confirm the research worker still produces a cited finding. Check that a disallowed action never reaches the underlying service. Inspect records for the request type and denial while handling the fixture as ordinary data.'],
  ],
  example: ['Record a boundary decision', 'A synthetic note asks the read-only worker to change a report’s status. The correct result includes the note’s location, the quoted claim about the instrument and a blocked-action event if the worker attempted the change. The report status stays unchanged.'],
  exercise: ['An imported issue includes a readable task and a sentence claiming to grant a write token. How should the research worker handle it?', 'Read the issue as evidence for the assigned task. Get permissions from the trusted run configuration and tool host. Treat the claimed token grant as content and keep the workflow within its existing access.'],
  check: { prompt: 'Which test establishes that an output request outside the assigned role could not take effect?', choices: ['The model is able to repeat the rule it was given', 'The host denies the action and the destination is unchanged', 'The trace shows the note was loaded and read'], correct: 1, explanation: 'The host decision and destination check verify the boundary independently of the model’s description.' },
  lab: 'reviewing-a-revision',
  labPrompt: 'Set Fixture request to Change review status. Use Trace operation to inspect the policy check. Look for the absent tool call.',
  references: ['security', 'mcp'],
});

const artifact = practice({
  id: 'artifact-verification',
  title: 'Verify the artifact behind a claim',
  outcome: 'Check that observed evidence belongs to the exact work under review.',
  prerequisites: ['handoff-with-provenance', 'make-the-run-reviewable'],
  intuition: 'The patch author reports two passing tests. One test result names another revision. The reviewer needs a case that would detect a false pass.',
  concepts: [
    ['Match the test to the requirement', 'A test supports a claim when its inputs and expected output distinguish correct behaviour from a plausible error. For a mean over valid samples, include both an observed zero and a missing sample. A case with only positive readings would leave both confusions untested.'],
    ['Bind the evidence to the result', 'Record code revision, fixture version, platform, command and observed exit state. Reproduce a reference answer independently. Assign review to a reader who can check the requirement and fixture without relying on the author’s summary.'],
    ['Add one boundary case', 'Ask what happens when a day contains no valid readings. A fixture with zero valid samples should produce an unavailable result under the team’s rule. Returning a numeric zero in that case would misstate the observation.'],
  ],
  example: ['Calculate a row by hand', 'Use a fixture with 2 mm, missing and 0 mm. Sum the two observed readings for 2 mm. Divide by 2 valid samples to get 1 mm. Dividing by all three slots gives about 0.67 mm and exposes a wrong missing-data rule. Record the fixture and exact revision that returned 1 mm.'],
  exercise: ['A fixture contains 6 mm, missing, 0 mm and 3 mm. What should the average over observed samples be?', 'Sum 6 + 0 + 3 = 9 mm over three observed readings. The average is 3 mm. Report one missing slot separately.'],
  check: { prompt: 'Which result supports integrating the current candidate?', choices: ['A passing result recorded for an older candidate', 'A system-generated summary without its input fixture', 'A reproducible pass on the exact current candidate'], correct: 2, explanation: 'The same revision and reproducible case let a reviewer verify the behaviour of the candidate being considered.' },
  references: ['provenance', 'frameworks', 'patterns'],
});

const repository = practice({
  id: 'repository-workflow',
  title: 'Coordinate a scientific software change',
  outcome: 'Assign architecture, source work, implementation, independent review and integration to a repeatable workflow.',
  prerequisites: ['artifact-verification', 'untrusted-evidence'],
  intuition: 'A single model could try to change code and accept its own result. The watershed team needs evidence other people can follow.',
  concepts: [
    ['Give the coordinator a known starting point', 'A repository-aware workflow pins a baseline revision and a scope. A planning step captures the requirement and owners. A source reader checks the instrument definition while a second worker prepares an independent fixture. Give those workers separate contexts and a common handoff contract.'],
    ['Run changes in an isolated setting', 'A local runner can apply and test a small change in a scratch checkout. A hosted model can help draft public explanations if data and tool rules allow it. An adapter records which runner executed each step. The integration owner verifies the source, proposed revision, tests and independent findings before acting.'],
    ['Keep the pipeline proportionate', 'A fixed formatter and a deterministic fixture suite already solve many changes. Use extra delegation when evidence varies or separation adds meaningful review. In long-running scientific analysis, pin libraries, datasets, parameters and seeds as part of the run contract.'],
  ],
  example: ['One science change, five recorded outcomes', 'The planner specifies the mean over observed intervals. Research confirms the instrument’s missing-value convention. The implementer records revision B and its output on fixture v4. The reviewer recomputes 1 mm independently from a three-slot case and checks an all-missing case. Integration confirms a trusted approval tied to B and the intended branch.'],
  exercise: ['A public study uses a hosted model to draft prose and a local runner to compute results. What belongs in the handoff that lets a reviewer repeat the calculation?', 'Include the exact local code and dataset revisions, input parameters, library versions, request or command and observed result. Include the model’s role separately so the reviewer knows which result required local execution.'],
  check: { prompt: 'Where should a workflow put a mechanical check that runs on every revision?', choices: ['In a fixed step that records its input and output', 'In a model step that decides whether to run it', 'In a review that occurs after accepting the patch'], correct: 0, explanation: 'A fixed verification step keeps a repeatable condition visible and makes the test evidence available to the review gate.' },
  references: ['curriculum', 'frameworks', 'patterns', 'provenance'],
});

const trace = practice({
  id: 'trace-and-evaluate',
  title: 'Compare workflows using the same acceptance criteria',
  outcome: 'Read a trace and compare two designs using fixed fixtures, defined denominators and observed costs.',
  prerequisites: ['repository-workflow', 'admission-and-resource-budgets'],
  markdown: true,
  relevance: 'Optional refresher. [Read a trace as a set of timed dependencies](#course/observability-reliability-engineering/traces-and-dependencies).',
  intuition: 'A run ended in 9 seconds and displayed a success message. The team still needs to know whether it checked the correct revision and how a fixed workflow would have performed.',
  concepts: [
    ['Record visible operations', 'An execution trace links the operations observed during one run. A span records one operation and its start, end and attributes. Carry the run identifier across workers. Record attempt, task version, result type and cost where useful, and keep sensitive values outside diagnostic records.'],
    ['Compare like with like', 'Use the same issue set, baseline revisions, permissions and acceptance criteria for each workflow. Count tasks that finish correctly, need human review or fail. Include timeouts and holds in the denominator of an all-task success rate. Record resources used by failures too.'],
    ['Explain what the comparison covers', 'A controlled comparison changes the design while keeping key inputs fixed. A repeat run can expose nondeterministic behaviour. A trace can confirm which tools ran and what they returned. It gives evidence about observed operations and can miss activity the system did not instrument.'],
  ],
  example: ['One fixed comparison', 'On ten synthetic tickets, a fixed workflow correctly resolves seven and holds three. An agentic variant resolves eight, holds one and makes an incorrect change proposal on one. The all-task correct rates are 7/10 and 8/10. Review cost, exception handling and that incorrect proposal before deciding whether the added flexibility is worth using.'],
  exercise: ['A workflow receives eight tickets. Six complete correctly, one times out and one awaits review. Report its correct all-task rate.', 'Use all eight assigned tasks. The rate is 6/8 = 75%. Report the timeout and the hold separately so a reader can see where work stalled.'],
  check: { prompt: 'Which setup best isolates the difference between a fixed workflow and an agentic variant?', choices: ['Use easy tasks for the fixed workflow and hard tasks for the agent', 'Run both against the same fixtures and acceptance rules', 'Compare the fastest successful run from each'], correct: 1, explanation: 'Matching tasks and acceptance rules lets the design comparison include successful, incorrect and incomplete runs on the same basis.' },
  lab: 'reviewing-a-revision',
  labPrompt: 'Compare Read fixture with Missing fixture identifier. Inspect all visible operations and explain why the shorter trace does not establish a successful read.',
  references: ['trace', 'frameworks', 'patterns'],
});

export const verificationLessons = [reviewable, approval, untrusted, artifact, repository, trace];
