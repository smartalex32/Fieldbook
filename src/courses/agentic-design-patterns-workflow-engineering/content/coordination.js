import { practice, reading } from './lesson.js';

const assign = reading({
  id: 'assign-the-parts',
  title: 'Give each part of the work an owner',
  summary: 'Divide a repository change into contributions with separate responsibilities.',
  intuition: 'Four friends plan a dinner. If nobody says who brings what, there are three salads and no bread. Splitting work goes well when each part has a name on it.',
  lines: [
    ['Divide the request by evidence', 'The watershed team wants its reports to tell a missing measurement from a true zero. A day without rain is 0 mm. A day with a broken gauge has no value at all.\n\nThe person reading the instrument notes can explain the difference. A second person can design a test that exposes it. Their work meets when the report code uses both.'],
    ['Name the decision maker', 'An owner is responsible for the result of a task. A coordinator can assign the reader and the test writer their parts.\n\nDecide in advance who settles a conflict, who checks the combined work and where the accepted results are kept.'],
  ],
  figureAfter: 'Divide the request by evidence',
  conceptFigures: { 'Name the decision maker': 'who-settles-it' },
  references: ['patterns', 'curriculum'],
});

const orchestrator = practice({
  id: 'orchestrator-and-supervisor',
  title: 'Choose who breaks the work into tasks',
  outcome: 'Distinguish dynamic orchestration from fixed parallel work and delegated supervision.',
  prerequisites: ['assign-the-parts'],
  intuition: 'A dripping tap needs one plumber. Building a house needs a site manager who decides which trades to call. Requests to a team of agents differ in the same way.',
  concepts: [
    ['Let the request determine the task list', 'With a fixed fan-out, every request starts the same branches. An orchestrator is a coordinator that reads the request first and then decides which tasks to create. The workers carry them out. This is called an orchestrator–worker design. Working out a new task list for each request is dynamic decomposition.\n\nEach branch still has a named result and a limit.'],
    ['Delegate responsibility along with work', 'A supervisor owns the decisions for one area. In a hierarchy, supervisors work under other supervisors.\n\nFor example, the integration lead asks a test supervisor for convincing evidence. The test supervisor assigns the fixture and the test run. A worker who gets stuck needs a way to escalate, meaning to pass the question up to someone who can decide.'],
    ['Set a cost for extra coordination', 'Compare a split with the simplest plan: one worker who does everything. Every helper has to read the ticket. Somebody has to divide the work and put the results back together.\n\nMore helpers therefore shorten the wait only up to a point, while the total work keeps rising. Give each task a name, its prerequisites and an owner, so that overlaps are noticed when the results are joined.'],
  ],
  figureAfter: 'Let the request determine the task list',
  conceptFigures: { 'Delegate responsibility along with work': 'question-goes-up', 'Set a cost for extra coordination': 'helpers-time-and-work' },
  lab: 'team-size',
  labPrompt: 'With 4 separate parts, raise Helpers from 2 to 4. What happens to the finish and to the extra work? Then set Separate parts to 1. Is a team still worth it?',
  example: ['A deeper branch only when needed', 'Request 1 asks for a new glossary entry about blank readings. The answer is already in a trusted document, so one worker writes it.\n\nRequest 2 changes how two old data formats are read. The coordinator first finds out which formats are affected. Then it creates two tasks for each format: read its description, and build a fixture for it. One independent reviewer checks the final change. That makes five tasks.'],
  exercise: ['Every report file must be read in once and pass one checksum check. A checksum is a short code computed from a file, which shows whether the file was damaged on the way. Both steps are specified and independent. Should a coordinator ask a model to invent branches for each report?', 'A fixed fan-out expresses the known dependency structure. Add dynamic decomposition when the task structure genuinely changes with the request.'],
  check: { prompt: 'Which choice is an example of dynamic decomposition?', choices: ['The coordinator raises the worker limit to two', 'The coordinator adds a check for a newly seen format', 'The second of two fixed branches finishes first'], correct: 1, explanation: 'The inputs change the set of tasks. The other examples change scheduling or duration for fixed tasks.' },
  references: ['patterns', 'curriculum'],
});

const planner = practice({
  id: 'planner-executor',
  title: 'Check a plan before running it',
  outcome: 'Validate task dependencies and identify when a plan needs revision.',
  prerequisites: ['orchestrator-and-supervisor'],
  intuition: 'You cannot frost a cake before it is baked. A plan written by a model can contain exactly this kind of mistake, such as a test that runs before its input exists. Reading the plan first is much cheaper than running it.',
  concepts: [
    ['Treat the plan as a record', 'In a planner–executor pattern, one step proposes the tasks and what each one needs first. Another step runs a permitted task as soon as its inputs are ready.\n\nA dependency graph draws tasks as points, with an arrow from each task to those that need its result. If the arrows form a circle, called a cycle, every task in it waits for another one and none can start.'],
    ['Validate before execution', 'Check the plan before any work is spent. Task names must be unique. Every input must come from somewhere. The requested tools must be permitted, and the work must fit its budget.\n\nKeep progress and results in a separate record, so that the plan itself still shows what was intended.'],
    ['Replan using a recorded reason', 'Plans change. A new version of the instrument may need a different fixture. Record what changed, stop the tasks it affects and decide which results still count.\n\nA result can be kept if none of its inputs changed.'],
  ],
  figureAfter: 'Treat the plan as a record',
  conceptFigures: { 'Validate before execution': 'plan-with-faults', 'Replan using a recorded reason': 'replan-keeps' },
  lab: 'run-the-plan',
  labPrompt: 'Move Round from 1 to 4 and see which tasks run together. Then choose Tasks wait in a circle. Finally choose Fixture changes after the test and find the results that are kept.',
  example: ['Find what can run soonest', 'Plan gives three tasks: define the fixture, inspect the release note, then run the test using both. Neither first task depends on the other. The executor can start both together. It holds the test until both results identify compatible instrument versions.'],
  exercise: ['Task A requires B. B requires C. C requires A. Which should the executor run first?', 'None is ready under those dependency rules. Report the cycle. Find which dependency expresses an actual need and revise the plan.'],
  check: { prompt: 'Which condition should an executor reject before attempting an operation?', choices: ['A task names an available fixture', 'Two tasks can finish in either order', 'A task requests a tool outside its allowed set'], correct: 2, explanation: 'The executor enforces tool capability constraints, including for syntactically valid plan entries.' },
  references: ['curriculum', 'patterns', 'workflow'],
});

const board = practice({
  id: 'shared-work-board',
  title: 'Coordinate workers through a shared board',
  outcome: 'Use versioned shared artifacts to expose work and reject overlapping changes.',
  prerequisites: ['orchestrator-and-supervisor'],
  intuition: 'Two people take a copy of the same shopping list. One adds milk and puts the list back. The other adds eggs to the old copy and puts that back. The milk is gone, and nobody noticed. Two workers who edit revision 7 of the same record can do the same.',
  concepts: [
    ['Use a board to hold partial results', 'In a blackboard architecture, workers with different skills put partial results on a shared board. Others read the parts they need and add to them. A control rule decides who acts next.\n\nEach record on the board needs an author, a version and a status, such as draft or accepted.'],
    ['Protect a current result from a stale write', 'A write is stale when it is based on an old copy. Compare-and-set prevents it: the board updates a record only if it still has the version that the writer read.\n\nThe second worker is told about the clash. It can read the newer record, then apply its change again or withdraw it.'],
    ['Give each worker a useful view', 'Publish source notes and fixture records under names that do not change. Let each reader see the evidence it needs.\n\nLimit who may write which kind of record. A proposed edit should never be able to change an accepted result directly.'],
  ],
  figureAfter: 'Use a board to hold partial results',
  conceptFigures: { 'Protect a current result from a stale write': 'only-if-still-seven', 'Give each worker a useful view': 'views-of-the-board' },
  lab: 'board-race',
  labPrompt: 'Worker A has just saved. Move Moment to 3 and see how the board answers Worker B. Then turn off Check the version when saving and compare what the board holds.',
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
  intuition: 'The post brings the same invoice twice. You check its number and pay once. Another invoice never arrives, and you find out only when you compare your records with the supplier’s. Messages between workers go astray in the same two ways.',
  concepts: [
    ['Treat an event as an observation', 'An event is a small message that says something happened, such as “test passed”. An event-driven workflow starts or updates work when such messages arrive.\n\nMessages can arrive twice, late or not at all. Each event therefore carries its own number. A transition guard checks that number, the task and the revision before it changes anything.'],
    ['Compare the current record with the required result', 'A lost message never arrives, so waiting longer does not help. Reconciliation means comparing the board with what really exists.\n\nA task may still wait for a test whose result is already in the store. A regular check finds the difference and moves the task on, under the same guard.'],
    ['Record why the state changed', 'Save the evidence and the change of state together, in one step, when both are in the same store. After a crash, either both are there or neither is.\n\nA repeated event then only confirms what is already recorded. Set evidence about another revision aside for someone to look at.'],
  ],
  figureAfter: 'Treat an event as an observation',
  conceptFigures: { 'Compare the current record with the required result': 'look-in-the-store', 'Record why the state changed': 'both-or-neither' },
  lab: 'event-guard',
  labPrompt: 'E12 is old and E17 has just arrived. Move Moment to 3, when E17 comes a second time. Then turn off Check number and revision and count the review requests. At Moment 4, turn off Compare with the store and look at T4.',
  example: ['Process duplicate and missing observations', 'A test publishes E17 for task T3 on revision 8. The first receipt updates T3 to verified. A second E17 leaves it verified. T4 has no event, but a later reconciliation finds a passing result recorded for T4 at exactly revision 8. T4 advances using that evidence.'],
  exercise: ['You receive a passed-test event for revision 6. The current review is for revision 8. What should happen?', 'Keep the event with its original revision and hold the current review until evidence for revision 8 is available. Changing the review state would use evidence outside its scope.'],
  check: { prompt: 'What evidence supports advancing a task when the completion message was lost?', choices: ['A worker planned to complete the task', 'The time since submission is unusually long', 'A stored result matches the task and revision'], correct: 2, explanation: 'The matching record establishes that the required result exists. Time and intent do not establish completion.' },
  references: ['workflow', 'reconciliation', 'provenance'],
});

export const coordinationLessons = [assign, orchestrator, planner, board, events];
