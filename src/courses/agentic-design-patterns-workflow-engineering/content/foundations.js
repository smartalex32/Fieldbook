import { practice, reading } from './lesson.js';

const whoDecides = reading({
  id: 'who-decides-next',
  title: 'Who decides what happens next?',
  summary: 'Identify where software makes a fixed choice and where it delegates a choice to a model.',
  lines: [
    ['Three rainfall files', 'A watershed team receives three rainfall files. The collector can check the same three required columns in every file. Sometimes a new file has a station name that the collector has never seen. Someone must figure out whether it describes a new station or an old station with a new name.'],
    ['Two ways to choose', 'A workflow is a sequence of steps with rules for what happens next. Code can check the required columns and send a bad file for review. An agent is a system that lets a model choose a next action from a set of tools. The agent might choose to read station notes first, then ask a maintainer about an ambiguous name. The same application can use fixed steps for one decision and delegate another.'],
    ['Set the responsibility first', 'Ask who has enough information to choose, who checks the result, and who can stop the work. Starting with a fixed check makes those responsibilities easy to see. The next readings add choices only where the watershed team needs them.'],
  ],
  illustration: true,
  references: ['patterns', 'curriculum'],
});

const choose = practice({
  id: 'workflow-or-agent',
  title: 'Choose a rule or give a model a choice',
  outcome: 'Choose the simplest control structure that can finish a stated task.',
  prerequisites: ['who-decides-next'],
  markdown: true,
  relevance: 'Optional refresher. [Review what a tool call sends and returns](#course/generative-ai-agentic-systems/tool-contracts).',
  intuition: 'One rainfall file has a blank sample count. Another has a column called rain_total whose meaning changed between firmware releases. The two cases need different kinds of judgement.',
  concepts: [
    ['Use a repeatable rule for known inputs', 'A deterministic workflow chooses the same next step from the same recorded state and inputs. A parser can reject a row with a blank required count. Every parser run should produce the same error on that row. Giving a model the decision would add output variation to a rule the team already knows.'],
    ['Delegate a choice when the evidence varies', 'The meaning of rain_total may require checking release notes, an installation record or a known sample. A bounded agent can choose which permitted document to inspect next. Code still decides which tools exist and whether the resulting evidence is sufficient.'],
    ['Keep the boundary visible', 'A workflow can include a model call with a fixed input and route. The call’s content can vary even though code selected the step. Record both the route and the observed result if you will need to explain what happened.'],
  ],
  example: ['Two stages with different rules', 'The pipeline checks that all rows contain an integer sample count. Failed rows receive a fixed diagnostic. An unknown header goes to a research task that can read versioned release notes. The agent submits candidate mappings and source identifiers. A fixture check and maintainer decision determine whether the mapping can enter the collector.'],
  exercise: ['The collector must convert known millimetre readings to metres. A second task must identify mixed units in hand-entered notes. Which task needs a delegated choice?', 'Use the fixed ratio of 1,000 millimetres per metre for known units. The mixed notes may benefit from bounded document selection and an unresolved outcome when the evidence is insufficient. Unit conversion remains a fixed step.'],
  check: { prompt: 'Code always calls a model after validation. Who selects whether that call happens?', choices: ['The model that generates the response', 'The rule that reads validation status', 'The maintainer who reviews the answer'], correct: 1, explanation: 'The rule selects the call. The contents of the model response are a separate source of variation.' },
  references: ['patterns', 'frameworks'],
});

const states = reading({
  id: 'state-transition-table',
  title: 'Write down the allowed changes',
  summary: 'Read a state transition table for a file awaiting validation.',
  prerequisites: ['who-decides-next'],
  markdown: true,
  relevance: 'Optional refresher. [Review a rule that must hold when state changes](#course/software-architecture-system-design/state-and-invariants).',
  lines: [
    ['Describe the condition that matters', 'A state describes where the job stands now. A new job is Waiting for file even if a worker has already been assigned. The job can move forward when a file arrives. An event is something the system observes, such as a completed upload or a failed check.'],
    ['A table makes a decision visible', 'Each row of a state transition table gives the current state, the event, and the next state. In Waiting for file, Upload recorded leads to Ready to validate. In Ready to validate, Valid result leads to Done and Invalid result leads to Needs correction. An upload record alone never qualifies as a valid result.'],
    ['Save enough to explain the change', 'Store the uploaded file identifier alongside the state. That way the next worker can read the same file and a reviewer can check which input was validated. A terminal state ends the current run, even when a person may later create a new one.'],
  ],
  illustration: true,
  references: ['workflow', 'patterns'],
});

const loop = practice({
  id: 'bounded-agent-loop',
  title: 'Give a tool-using loop a stopping rule',
  outcome: 'Trace a short tool-using run and identify when it should stop.',
  prerequisites: ['state-transition-table', 'workflow-or-agent'],
  intuition: 'A worker resubmits the same station lookup after the catalog reports that the station is unknown.',
  concepts: [
    ['Use each result to update the state', 'An execution loop reads its current state, chooses a proposed action, checks whether it is permitted, and then records the action result. A result stating that no record was found is an observation. Save it so the next action can use the evidence.'],
    ['Give the run more than one way to end', 'A successful lookup can lead to Done. Repeating a lookup with the same missing input can lead to Needs review. A step limit caps the number of action attempts. A deadline caps elapsed time. When a limit expires, record what is known so the user can recover the useful work.'],
    ['Keep the policy outside the proposal', 'The model can propose a permitted reader and suggest that it stop. Code checks the proposed action before invoking a tool. A worker that asks to change the source instead of reading it needs a separate permission and a separate reason.'],
  ],
  example: ['A three-attempt limit and an earlier stop', 'Attempt 1 reads catalog revision 6, which has no record for B27. Attempt 2 reads a deployment note and finds an older spelling with no corresponding station identifier. The rule requires a station identifier. With no new permitted source, the job stops in Needs review after two attempts and records both observations.'],
  exercise: ['A run has four attempts available. The fourth result is a successful fixture check. Should an extra confirmation tool run within this job?', 'No. The fourth attempt used the last slot and the stated evidence is already available. Record the successful check. If another confirmation is required, specify it and budget for it in a new run or escalate.'],
  check: { prompt: 'What best prevents a worker from repeatedly calling an unavailable reader?', choices: ['Repeat after adding each result to context', 'Reset the remaining steps after timeouts', 'Save each result and enforce the attempt limit'], correct: 2, explanation: 'A recorded outcome lets the workflow see repetition. An enforced bound stops it even if the model keeps proposing the same action.' },
  references: ['patterns', 'workflow'],
});

const separate = reading({
  id: 'separate-the-work',
  title: 'Find the work that can start together',
  summary: 'Identify which parts of a task depend on earlier results.',
  lines: [
    ['Follow the information', 'A fixture is a small input with a known expected result. The team can write a fixture from a stable requirement while someone else checks the public release notes. The final report needs both results. A dependency means that one task needs a result from another before it can proceed.'],
    ['Place the waiting points', 'A chain runs one step after another. A router sends work to one of several paths. Independent checks can start together if enough workers are free. The final step still waits for the evidence it needs.'],
  ],
  references: ['patterns', 'frameworks'],
});

const chain = practice({
  id: 'chains-and-routes',
  title: 'Run steps in order or choose a lane',
  outcome: 'Build a chain with a quality gate and specify a default route for uncertain inputs.',
  prerequisites: ['separate-the-work'],
  intuition: 'A report writer creates confident prose from a table that never passed its unit check.',
  concepts: [
    ['Chain steps that consume prior outputs', 'In a prompt chain, one prearranged model step passes its output to another. Insert a quality gate where you can check something concrete. A first step extracts the claimed units. A rule checks whether each unit belongs to the accepted vocabulary before a second step formats the report.'],
    ['Route inputs that need different treatment', 'Routing classifies an input and chooses a path from its class. Known documentation changes can go to a source reader. Data changes can go to a fixture reviewer. When the class is uncertain or when the classifier is unavailable, use a default route with a clear response.'],
    ['Measure the failure at the boundary', 'A gate checks only the condition it implements. A known unit string can still describe the wrong quantity. Add a test that checks a known sample. Track how often a routed request reaches the wrong lane so you can improve the routing rule.'],
  ],
  example: ['Default to triage', 'The team receives 20 tickets. Rules recognise 12 data changes and six documentation edits. The remaining two have no usable labels. The router sends the 18 known cases to their designated checks and records two triage tickets without choosing an unsupported class.'],
  exercise: ['A report generator requires a location and observation date. What should the chain do with an extraction result missing the date?', 'Stop at the gate before generating the report and preserve the available location. Ask for the missing date or route the record for review.'],
  check: { prompt: 'What distinguishes routing from a chain?', choices: ['Routing chooses a path from the input class', 'Routing always runs the same checks in order', 'Routing prevents uncertain classifications'], correct: 0, explanation: 'A router chooses among named paths. Uncertain cases still need an explicit default.' },
  lab: 'route-and-report',
  labPrompt: 'Change Request type from Data change to Documentation change, then to Uncertain. Which branch does each request follow? In the report chain, change Extracted unit to inches. Which steps never run?',
  references: ['patterns'],
});

const parallel = practice({
  id: 'parallel-join',
  title: 'Join the results of independent checks',
  outcome: 'Calculate when parallel checks make their shared result available.',
  prerequisites: ['separate-the-work'],
  intuition: 'A source check takes 4 seconds and a fixture check takes 6 seconds. The report waits for both. Buying time for a second worker helps only if the checks can start independently.',
  concepts: [
    ['Start separate branches', 'Fan-out means starting several branches from one task. Independent branches can run at the same time if separate workers are available. Reserve access to shared files so their actions do not interfere.'],
    ['Write the join condition', 'A join waits for the required branch outcomes and decides what to do with them. If both checks are required, the later branch determines the earliest join start. Separate calculations can independently confirm a result. Shared methods and sources may still create a shared mistake.'],
    ['Distinguish elapsed time from work', String.raw`Sequential execution adds the branch times. Parallel execution with enough workers takes the longer branch time before the join.

\[T = \max(t_s, t_f) + t_j\]

Here \(T\) is total elapsed time, \(t_s\) is source check time, \(t_f\) is fixture check time and \(t_j\) is join time. All four times are in seconds. Both arrangements still consume the same worker-seconds in this simplified model. Work queues and setup cost can change the observed result.`],
  ],
  example: ['Compare schedules for the two checks', 'The source check uses 4 s, the fixture check uses 6 s and integration uses 2 s. Sequential elapsed time is 4 + 6 + 2 = 12 s. With two workers, the join starts at max(4, 6) = 6 s and finishes at 8 s. There are still 12 worker-seconds of scheduled work.'],
  exercise: ['Two independent checks take 3 s and 11 s, with a 2 s join. How much elapsed time does a second worker save under the same assumptions?', 'One worker takes 3 + 11 + 2 = 16 s. Two workers take 11 + 2 = 13 s. The saving is 3 s, the shorter branch time.'],
  check: { prompt: 'Two branches take 2 s and 9 s and the required join takes 1 s. Both start together. When does the result become available?', choices: ['3 s after starting', '10 s after starting', '12 s after starting'], correct: 1, explanation: 'The join waits 9 s for the later branch and then takes 1 s.' },
  lab: 'pattern-comparison',
  labPrompt: 'Which check is Worker 1 waiting for? Reduce Available workers to one and see when the join starts. Switch back to two workers, then adjust Fixture check duration until both checks finish together.',
  equationNotation: { T: 'Total elapsed time in seconds.', 't_s': 'Source check duration in seconds.', 't_f': 'Fixture check duration in seconds.', 't_j': 'Join duration in seconds.' },
  references: ['patterns', 'workflow'],
});

const review = practice({
  id: 'bounded-review-loop',
  title: 'End a review loop with evidence',
  outcome: 'Set a review criterion and a stopping rule for a revision loop.',
  prerequisites: ['bounded-agent-loop', 'parallel-join'],
  markdown: true,
  relevance: 'Optional refresher. [Review how to distinguish conditional probability from independent outcomes](#course/probability-statistics-data-analysis/conditional-probability).',
  intuition: 'A generator and reviewer repeatedly exchange a rainfall report. Neither has agreed what would count as an acceptable report.',
  concepts: [
    ['Give the reviewer a criterion', 'A generator–reviewer pattern separates producing a candidate from checking it. An evaluator–optimizer loop feeds findings back into a revision step. A useful evaluator states what evidence failed and what change would address it.'],
    ['Keep a mechanical check where it fits', 'If a result must equal the fixture total, compute the difference in code. Apply a predeclared tolerance when the quantity is approximate. A model can interpret a confusing finding, but the numeric test supplies the verdict for that criterion.'],
    ['Stop when progress stops', 'Keep the best supported candidate and a record of failing conditions. End after a pass, a cap on revisions, or an unchanged failing result when further attempts have no new evidence. Role separation does not give two model calls independent knowledge.'],
  ],
  example: ['A missing interval gets corrected once', 'A report states 14 mm for a day with one missing interval. The criterion requires the report to state covered intervals and describe the total as partial. The evaluator marks both omissions and identifies the fixture. Revision 2 records 23 of 24 intervals and labels 14 mm as partial. A repeat check passes both statements and ends the loop.'],
  exercise: ['An evaluator requires a source revision. After two allowed revisions, the report still has no revision identifier. What should the workflow return?', 'Return the best candidate as unverified, explain the missing revision identifier and ask for evidence. Reaching the attempt cap does not convert the omission into a pass.'],
  check: { prompt: 'Which review outcome provides the clearest condition for a repair?', choices: ['The draft needs the tone of the previous report', 'The reviewer would prefer to see the count first', 'The stated count differs from the fixture by one'], correct: 2, explanation: 'The discrepancy names an observable result and a reference value that the next revision can check.' },
  lab: 'review-rounds',
  labPrompt: 'At a 60% pass chance, what share of runs reach the third round? Reduce Maximum review rounds to one. Compare the chance of passing and the average number of rounds. Would extra rounds help if every attempt repeated the same mistake?',
  labModelNote: 'At 60% pass chance per round, failure in all three independent rounds has chance 0.4 × 0.4 × 0.4 = 6.4%. The lab subtracts this from 100% to report 93.6% success. It averages rounds by adding the chance of reaching each round: 1 + 0.4 + 0.16 = 1.56.',
  references: ['patterns', 'frameworks'],
});

export const controlLessons = [whoDecides, choose, states, loop];
export const patternLessons = [separate, chain, parallel, review];
