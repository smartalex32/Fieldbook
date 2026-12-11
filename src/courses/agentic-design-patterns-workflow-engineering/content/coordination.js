import { practice, reading } from './lesson.js';

const assign = reading({
  id: 'assign-the-parts',
  title: 'Give each part of the work an owner',
  summary: 'Divide a repository change into contributions with separate responsibilities.',
  lines: [
    ['Divide the request by evidence', 'A watershed team wants its reports to distinguish missing measurements from true zero rainfall. The person reading the instrument notes can explain the difference. A second person can design a test that exposes it. Their work meets when the report code uses their evidence.'],
    ['Name the decision maker', 'An owner is responsible for the result of a task. A coordinator can assign readers and test writers their parts. Decide who can resolve a conflict, who checks the combined work and where the accepted results are kept.'],
  ],
  illustration: true,
  references: ['patterns', 'curriculum'],
});

const orchestrator = practice({
  id: 'orchestrator-and-supervisor',
  title: 'Choose who breaks the work into tasks',
  outcome: 'Distinguish dynamic orchestration from fixed parallel work and delegated supervision.',
  prerequisites: ['assign-the-parts'],
  intuition: 'A narrow documentation change needs one reader. An unfamiliar sensor change can need research, test design and help from a maintainer.',
  concepts: [
    ['Let the request determine the task list', 'An orchestrator is a coordinator that selects and assigns the work items. With a fixed parallel design, every request starts the same branches. In an orchestrator–worker design, the coordinator can create branches from the actual request. Each branch still has a named result and a limit.'],
    ['Delegate responsibility along with work', 'A supervisor owns decisions for one area. A hierarchy gives that role to multiple levels. The integration lead can ask a test supervisor for credible evidence while that supervisor assigns fixture and runtime work. Each worker needs enough context for its own decision and a route to escalate.'],
    ['Set a cost for extra coordination', 'Score a decomposition against a simpler schedule. Excessive task splitting adds waiting, repeated reading and conflicts. Keep identity, prerequisites and the owner on each task so the integration step can detect overlaps.'],
  ],
  example: ['A deeper branch only when needed', 'A trusted schema states that blank readings use null. Updating the glossary takes one document worker. A change to two archived packet formats requires separate source and fixture work. The coordinator adds those branches after identifying the affected formats, with one independent reviewer for the final change.'],
  exercise: ['Every report needs exactly one parse and one checksum check. Both are specified and independent. Should a coordinator ask a model to invent branches for each report?', 'A fixed fan-out expresses the known dependency structure. Add model-led decomposition when the task structure genuinely changes with the request.'],
  check: { prompt: 'Which choice is an example of dynamic decomposition?', choices: ['A worker limit increases from one to two', 'The coordinator adds a format-specific check after seeing the affected files', 'Two fixed branches produce results at different speeds'], correct: 1, explanation: 'The inputs change the set of tasks. The other examples change scheduling or duration for fixed tasks.' },
  references: ['patterns', 'curriculum'],
});

const planner = practice({
  id: 'planner-executor',
  title: 'Check a plan before running it',
  outcome: 'Validate task dependencies and identify when a plan needs revision.',
  prerequisites: ['orchestrator-and-supervisor'],
  intuition: 'A proposed plan runs a test before the test input exists.',
  concepts: [
    ['Treat the plan as a record', 'In a planner–executor pattern, one step proposes tasks and prerequisites. Another step executes permitted tasks when their inputs are ready. A dependency graph represents tasks as points and required ordering as arrows. A cycle means the tasks in the cycle cannot satisfy one another’s prerequisites under this rule.'],
    ['Validate before execution', 'Check that task names are unique, dependencies exist, requested tools are permitted and the proposed work fits its budget. Publish progress and captured outcomes separate from the plan.'],
    ['Replan using a recorded reason', 'A new instrument version may change which fixture is required. Record what changed, stop affected tasks, and decide which results still apply. A replan should preserve any verified result whose inputs are unchanged.'],
  ],
  example: ['Find what can run soonest', 'Plan gives three tasks: define the fixture, inspect the release note, then run the test using both. Neither first task depends on the other. The executor can start both together. It holds the test until both results identify compatible instrument versions.'],
  exercise: ['Task A requires B. B requires C. C requires A. Which should the executor run first?', 'None is ready under those dependency rules. Report the cycle. Find which dependency expresses an actual need and revise the plan.'],
  check: { prompt: 'Which condition should an executor reject before attempting an operation?', choices: ['A task carries a linked fixture name', 'Two independent tasks can finish in either order', 'A task requests a tool outside its allowed capabilities'], correct: 2, explanation: 'The executor enforces tool capability constraints, including for syntactically valid plan entries.' },
  references: ['curriculum', 'patterns', 'workflow'],
});

const board = practice({
  id: 'shared-work-board',
  title: 'Coordinate workers through a shared board',
  outcome: 'Use versioned shared artifacts to expose work and reject overlapping changes.',
  prerequisites: ['orchestrator-and-supervisor'],
  intuition: 'Two contributors read proposed schema revision 7. Each proposes a different edit to the same field.',
  concepts: [
    ['Use a board to hold partial results', 'In a blackboard architecture, specialist processes contribute partial results to a shared work area. Other specialists can read the parts relevant to them. A control rule decides which worker can act on the changing material. The board needs authorship, version and status on its records.'],
    ['Protect a current result from a stale write', 'Compare-and-set means updating a record only if it still has the version the writer read. It makes an overlapping edit visible. The second worker can read the newer record and reapply or withdraw its proposal.'],
    ['Give each worker a useful view', 'Publish source notes and fixture records under stable names. Give a reader access to the evidence it needs. Restrict writes by record type and owner so a proposed edit cannot update an accepted result directly.'],
  ],
  example: ['Handle a revision race', 'Both contributors read revision 7. Worker A records a change conditioned on revision 7 and produces revision 8. Worker B submits another change conditioned on 7. The board rejects that attempted update. B compares its intent with revision 8 and leaves a new proposal for review.'],
  exercise: ['A source reader finished its evidence note. A conflicted fixture change remains open on the board. Can the source note be published?', 'Yes, if its own version and ownership checks pass and it does not depend on the unsettled fixture. Record the unresolved dependency where the combined result will use it.'],
  check: { prompt: 'What lets a worker detect that a record changed after it read the record?', choices: ['A version condition on the update', 'An extra paragraph in the prompt', 'A longer retry delay without a version check'], correct: 0, explanation: 'The version condition is evaluated against the stored record when the write occurs.' },
  references: ['blackboard', 'provenance'],
});

const events = practice({
  id: 'events-and-reconciliation',
  title: 'Recover the state when events arrive twice or late',
  outcome: 'Use durable evidence and allowed transitions to reconcile an event-driven workflow.',
  prerequisites: ['shared-work-board'],
  intuition: 'A test completion message arrives twice. Later, the team discovers a different completed test whose message never arrived.',
  concepts: [
    ['Treat an event as an observation', 'An event-driven workflow starts or updates work in response to records of things that happened. An event ID identifies a published event. A transition guard checks that the observation belongs to the current run, task version and allowed state before changing anything.'],
    ['Compare the current record with the required result', 'Reconciliation reads stored state and compares it with the result the workflow should have. A task waiting for a test may already have a matching result in the artifact store. A periodic check can detect the mismatch and apply the same guarded transition.'],
    ['Record why the state changed', 'Save the event or reconciliation evidence and the transition together when they share one store. A duplicate observation can then confirm the state without running the next effect again. Keep an explicit conflict path for evidence about a different revision.'],
  ],
  example: ['Process duplicate and missing observations', 'A test publishes E17 for task T3 on revision 8. The first receipt updates T3 to verified. A second E17 leaves it verified. T4 has no event, but a subsequent reconciliation finds a passing result with T4’s recorded operation key and exact revision. T4 advances using that evidence.'],
  exercise: ['You receive a passed-test event for revision 6. The current review is for revision 8. What should happen?', 'Keep the event with its original revision and hold the current review until evidence for revision 8 is available. Changing the review state would use evidence outside its scope.'],
  check: { prompt: 'What evidence supports advancing a task when the completion message was lost?', choices: ['A worker says it intended to run the task', 'The time since submission is longer than usual', 'A stored result matches the task identity and current revision'], correct: 2, explanation: 'The matching record establishes that the required result exists. Time and intent do not establish completion.' },
  references: ['workflow', 'reconciliation', 'provenance'],
});

export const coordinationLessons = [assign, orchestrator, planner, board, events];
