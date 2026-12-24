import { practice, reading } from './lesson.js';

const whoDecides = reading({
  id: 'who-decides-next',
  title: 'Who decides what happens next?',
  summary: 'Identify where software makes a fixed choice and where it delegates a choice to a model.',
  intuition: 'A train follows the track that was laid for it. A taxi driver picks the next turn from what they see, but only on streets that are open. Software that uses a language model can work like either one.',
  lines: [
    ['Three rainfall files', 'A watershed team studies the rain that feeds one river. It receives three rainfall files. The collector, a small program, checks the same three required columns in every file: station, time and rain.\n\nThat check cannot settle everything. The third file has all its columns, but it names a station that the collector has never seen. Someone must figure out whether this is a new station or an old station with a new name.'],
    ['Two ways to choose', 'A workflow is a sequence of steps with rules for what happens next. Code can check the required columns and send a bad file for review.\n\nAn agent is a system that lets a model choose its next action from a set of tools. Here a model is a program that reads text and writes text, and a tool is a function it may ask for, such as “read the station notes”. The agent might read those notes first, then ask a maintainer about an ambiguous name.\n\nThe same application can use fixed steps for one decision and delegate another.'],
    ['Set the responsibility first', 'Ask who has enough information to choose, who checks the result, and who can stop the work. Starting with a fixed check makes those responsibilities easy to see. The next readings add choices only where the watershed team needs them.'],
  ],
  figureAfter: 'Two ways to choose',
  conceptFigures: { 'Three rainfall files': 'three-files', 'Set the responsibility first': 'choose-check-stop' },
  references: ['patterns', 'curriculum'],
});

const choose = practice({
  id: 'workflow-or-agent',
  title: 'Choose a rule or give a model a choice',
  outcome: 'Choose the simplest control structure that can finish a stated task.',
  prerequisites: ['who-decides-next'],
  relevance: 'Optional refresher. [Review what a tool call sends and returns](#course/generative-ai-agentic-systems/tool-contracts).',
  intuition: 'One rainfall file has a blank where the number of samples should be. Another has a column called rain_total, and its meaning changed when the software inside the rain gauge was updated. A rule can handle the first file. The second needs someone to look things up.',
  concepts: [
    ['Use a repeatable rule for known inputs', 'A deterministic workflow chooses the same next step whenever the recorded state and inputs are the same. For example, a parser (the code that reads a file row by row) can reject a row with a blank required count. Every run gives the same error on that row.\n\nA model can answer the same question differently from one run to the next. Giving it this decision would add variation to a rule the team already knows.'],
    ['Delegate a choice when the evidence varies', 'The meaning of rain_total may require checking release notes, an installation record or a known sample. Which one helps depends on what the previous one said.\n\nA bounded agent, meaning one with a fixed set of tools and limits, can choose which permitted document to inspect next. Code still decides which tools exist and whether the resulting evidence is sufficient.'],
    ['Keep the boundary visible', 'A workflow can include a model call and still decide the route itself. Code selects the step and its input. Only the text that comes back can vary.\n\nRecord both the route and the observed result if you will need to explain what happened.'],
  ],
  lab: 'rule-or-agent',
  labPrompt: 'A fixed rule returns the faulty file in all three runs. Choose Bounded agent and look at run 3. Then try the other tasks with both choices. For which of them is an agent worth the variation?',
  figureAfter: 'Use a repeatable rule for known inputs',
  conceptFigures: { 'Delegate a choice when the evidence varies': 'what-rain-total-means', 'Keep the boundary visible': 'fixed-route-varied-text' },
  example: ['Two stages with different rules', 'The pipeline checks that every row contains a whole number of samples. Rows that fail get a fixed error message.\n\nAn unknown column name goes to a research task that can read the release notes for each version. The agent suggests what the column means and names the note it used.\n\nThe suggestion is then tested on a small file whose correct result is known. After that a maintainer decides whether the new meaning can enter the collector.'],
  exercise: ['The collector must convert known millimetre readings to metres. A second task must identify mixed units in hand-entered notes. Which task needs a delegated choice?', 'Use the fixed ratio of 1,000 millimetres per metre for known units. The mixed notes may benefit from bounded document selection and an unresolved outcome when the evidence is insufficient. Unit conversion remains a fixed step.'],
  check: { prompt: 'Code always calls a model after validation. Who selects whether that call happens?', choices: ['The model that generates the response', 'The rule that reads validation status', 'The maintainer who reviews the answer'], correct: 1, explanation: 'The rule selects the call. The contents of the model response are a separate source of variation.' },
  references: ['patterns', 'frameworks'],
});

const states = reading({
  id: 'state-transition-table',
  title: 'Write down the allowed changes',
  summary: 'Read a state transition table for a file awaiting validation.',
  prerequisites: ['who-decides-next'],
  relevance: 'Optional refresher. [Review a rule that must hold when state changes](#course/software-architecture-system-design/state-and-invariants).',
  intuition: 'A parcel can be packed, on the van or delivered. It cannot go from packed to delivered without the van. Writing down such steps for a job makes it easy to see which change is allowed next.',
  lines: [
    ['Describe the condition that matters', 'A state describes where the job stands now. A new job is **Waiting for file** even if a worker has already been assigned, because the worker still has nothing to check.\n\nAn event is something the system observes, such as a completed upload or a failed check. The job moves forward when the event it waits for arrives.'],
    ['A table makes a decision visible', 'Each row of a state transition table gives the current state, the event, and the next state.\n\n| Current state | Event | Next state |\n| --- | --- | --- |\n| Waiting for file | Upload recorded | Ready to validate |\n| Ready to validate | Valid result | Done |\n| Ready to validate | Invalid result | Needs correction |\n\nA pair that is not in the table changes nothing. An upload record alone never qualifies as a valid result.'],
    ['Save enough to explain the change', 'Store the uploaded file identifier alongside the state. That way the next worker can read the same file and a reviewer can check which input was validated.\n\nA terminal state ends the current run. Here Done is one. A person may later start a new run.'],
  ],
  figureAfter: 'A table makes a decision visible',
  conceptFigures: { 'Describe the condition that matters': 'waiting-until-upload', 'Save enough to explain the change': 'state-with-file' },
  references: ['workflow', 'patterns'],
});

const loop = practice({
  id: 'bounded-agent-loop',
  title: 'Give a tool-using loop a stopping rule',
  outcome: 'Trace a short tool-using run and identify when it should stop.',
  prerequisites: ['state-transition-table', 'workflow-or-agent'],
  intuition: 'You look for your keys in the drawer. They are not there. Looking in the same drawer again will not help, and at some point you ask somebody. A worker that asks the station catalog for the same unknown station again and again has learned neither lesson.',
  concepts: [
    ['Use each result to update the state', 'An agent works in a loop. It reads the current state, chooses a proposed action, lets code check whether the action is permitted, and records the result. Then it starts again.\n\n“No record found” is also a result. Save it, so that the next choice can go somewhere else.'],
    ['Give the run more than one way to end', 'A successful lookup can lead to Done. When only repeats are left, the run can stop in Needs review.\n\nTwo limits protect against everything else. A step limit caps the number of attempts. A deadline caps the elapsed time. When a limit expires, record what is known so that the useful work is not lost.'],
    ['Keep the policy outside the proposal', 'The model can propose reading a permitted source, and it can suggest that the run should stop. Code checks each proposed action before any tool runs.\n\nA worker that asks to change the source instead of reading it needs a separate permission and a separate reason.'],
  ],
  figureAfter: 'Use each result to update the state',
  conceptFigures: { 'Give the run more than one way to end': 'ways-to-end', 'Keep the policy outside the proposal': 'code-holds-the-door' },
  example: ['A three-attempt limit and an earlier stop', 'The job is to find the station identifier for the name B27. Three attempts are allowed.\n\nAttempt 1 reads revision 6 of the station catalog, which has no record for B27. Attempt 2 reads a deployment note, written when the gauge was installed. It mentions an older spelling, but gives no station identifier.\n\nThe rule requires an identifier, and there is no other source the worker may read. The job stops in Needs review after two attempts and records both observations. The third attempt stays unused.'],
  lab: 'lookup-loop',
  labPrompt: 'The lab adds a third source, the field log. Turn off Save each result and see where the attempts go. Then turn it on again, choose In the field log and find the smallest Attempt limit that ends in Done.',
  exercise: ['A run has four attempts available. The fourth result is a successful file check. Should an extra confirmation tool run within this job?', 'No. The fourth attempt used the last slot and the stated evidence is already available. Record the successful check. If another confirmation is required, plan it as a new run or hand the job to a maintainer.'],
  check: { prompt: 'What best prevents a worker from repeatedly calling an unavailable reader?', choices: ['Repeat after adding each result to the state', 'Reset the remaining steps after timeouts', 'Save each result and enforce the attempt limit'], correct: 2, explanation: 'A recorded outcome lets the workflow see repetition. An enforced bound stops it even if the model keeps proposing the same action.' },
  references: ['patterns', 'workflow'],
});

const separate = reading({
  id: 'separate-the-work',
  title: 'Find the work that can start together',
  summary: 'Identify which parts of a task depend on earlier results.',
  intuition: 'Rice and vegetables can cook at the same time. Serving has to wait for both. Before you ask for a second cook, it helps to know which steps wait for which.',
  lines: [
    ['Follow the information', 'The watershed team has a new job, ticket W-27: reports must handle blank rainfall values correctly. The requirement is written down and will not change.\n\nOne person checks the release notes to learn what a blank means. Another writes a fixture, a small input with a known expected result. Neither needs the other to begin. The final report needs both results.\n\nA dependency means that one task needs a result from another before it can proceed.'],
    ['Place the waiting points', 'Three shapes cover most jobs. A chain runs one step after another. A router sends work to one of several paths. Independent checks can start together if enough workers are free.\n\nIn the third shape the final step still waits for the evidence it needs.'],
  ],
  figureAfter: 'Follow the information',
  conceptFigures: { 'Place the waiting points': 'three-shapes' },
  references: ['patterns', 'frameworks'],
});

const chain = practice({
  id: 'chains-and-routes',
  title: 'Run steps in order or choose a lane',
  outcome: 'Build a chain with a quality gate and specify a default route for uncertain inputs.',
  prerequisites: ['separate-the-work'],
  intuition: 'A station sends “0.55 in”, a reading in inches. The report says that 0.55 mm fell and calls the day almost dry. In fact about 14 mm came down. One lost unit near the start spoiled every later step.',
  concepts: [
    ['Chain steps that consume prior outputs', 'In a prompt chain, the steps are arranged in advance and each model call passes its output to the next. That creates places where you can look in between.\n\nA quality gate is a check that must pass before the next step runs. Put it where something concrete can be checked. A first step extracts the number and its unit. A rule then checks that the unit is on the accepted list, before a second step writes the report.'],
    ['Route inputs that need different treatment', 'Routing puts an input into a class and picks a path for that class. Documentation changes can go to someone who reads the source. Data changes can go to someone who checks the fixture.\n\nSome inputs fit no class, and sometimes the classifier itself is down. Give these a default route, such as a maintainer who sorts them by hand. This sorting is called triage.'],
    ['Measure the failure at the boundary', 'The earlier a mistake is caught, the fewer steps it can spoil. A gate, however, checks only the condition it was written for. “mm” is an accepted unit even when it stands beside the wrong number.\n\nAdd a test with a known sample. Also track how often a request reaches the wrong lane, so that you can improve the routing rule.'],
  ],
  figureAfter: 'Chain steps that consume prior outputs',
  conceptFigures: { 'Route inputs that need different treatment': 'twenty-tickets', 'Measure the failure at the boundary': ['error-travels', 'gate-sees-one-thing'] },
  example: ['Default to triage', 'The team receives 20 tickets. Rules recognise 12 data changes and six documentation edits. The remaining two have no usable labels.\n\nThe router sends the 18 known tickets to their checks. The other two go to triage and are recorded as unclassified. The router does not guess a class for them.'],
  exercise: ['A report generator requires a location and observation date. What should the chain do with an extraction result missing the date?', 'Stop at the gate before generating the report and preserve the available location. Ask for the missing date or route the record for review.'],
  check: { prompt: 'What distinguishes routing from a chain?', choices: ['Routing chooses a path from the input class', 'Routing always runs the same checks in order', 'Routing prevents uncertain classifications'], correct: 0, explanation: 'A router chooses among named paths. Uncertain cases still need an explicit default.' },
  lab: 'route-and-report',
  labPrompt: 'Change Request type from Data change to Documentation change, then to Uncertain. Which branch does each request follow? In the report chain, change Extracted unit to in · inches. Which steps never run?',
  references: ['patterns'],
});

const parallel = practice({
  id: 'parallel-join',
  title: 'Join the results of independent checks',
  outcome: 'Calculate when parallel checks make their shared result available.',
  prerequisites: ['separate-the-work'],
  intuition: 'Two friends each run an errand and meet at a café before driving home. They leave when the slower one arrives. Work in parallel ends in the same way: a source check takes 4 seconds, a fixture check takes 6, and the report waits for both.',
  concepts: [
    ['Start separate branches', 'Fan-out means starting several branches from one task. Independent branches can run at the same time if separate workers are available.\n\nWatch for things the branches share. If two workers save the same file, the later save can wipe out the earlier one. Give each its own file, or let only one write at a time.'],
    ['Write the join condition', 'A join waits for the required branch results and decides what to do with them. If both checks are required, the later branch sets the earliest start of the join.\n\nSay in advance what happens when a branch fails or never answers. A deadline keeps the join from waiting forever.\n\nTwo branches that agree are stronger evidence only if they worked separately. If both read the same wrong note, they share its mistake.'],
    ['Distinguish elapsed time from work', String.raw`One worker does the checks one after the other, so the times add up. With enough workers, only the longer branch counts before the join.

$$T = \max(t_s, t_f) + t_j$$

Here $T$ is the total elapsed time, $t_s$ is the source check time, $t_f$ is the fixture check time and $t_j$ is the join time. All four are in seconds. The expression $\max$ picks the larger of two numbers.

The amount of work stays the same. It is measured in worker-seconds: one worker busy for one second. Real systems also spend time on queues and setup, which this simple model leaves out.`],
  ],
  figureAfter: 'Write the join condition',
  conceptFigures: { 'Start separate branches': 'two-pens-one-file', 'Distinguish elapsed time from work': 'same-work-shorter-day' },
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
  relevance: 'Optional refresher. [Review how to distinguish conditional probability from independent outcomes](#course/probability-statistics-data-analysis/conditional-probability).',
  intuition: 'A friend reads your letter and says “make it better”. You change it, and they say it again. This can go on all evening. “You forgot the date” would have ended it in one round.',
  concepts: [
    ['Give the reviewer a criterion', 'In a generator–reviewer pattern, one step produces a candidate and another checks it. When the findings go back for another revision, the pattern is called an evaluator–optimizer loop.\n\nA useful reviewer says which requirement failed and what change would fix it. The writer can act on that, and the next round can check it.'],
    ['Keep a mechanical check where it fits', 'If a result must equal the total of the fixture, let code compute the difference. For an approximate quantity, set a tolerance in advance, meaning the largest difference you will accept.\n\nA model can help explain a confusing finding. For a numeric requirement, the numeric test gives the verdict.'],
    ['Stop when progress stops', 'End the loop after a pass, at a cap on the number of rounds, or when the same failure comes back and no new evidence is available. Keep the best candidate and a list of what still fails.\n\nEach extra round helps fewer runs, while a run that never passes pays for all of them. Giving two model calls different roles does not give them different knowledge, so they can miss the same mistake.'],
  ],
  figureAfter: 'Give the reviewer a criterion',
  conceptFigures: { 'Keep a mechanical check where it fits': 'tolerance-band', 'Stop when progress stops': 'levels-off' },
  example: ['A missing interval gets corrected once', 'A report states 14 mm for a day in which one of the 24 hourly readings is missing. The report must state how many intervals it covers and call the total partial if any are missing.\n\nThe reviewer marks both omissions and names the fixture that shows them. Revision 2 says “14 mm, partial, 23 of 24 intervals”. The repeated check passes both points and ends the loop.'],
  exercise: ['An evaluator requires a source revision. After two allowed revisions, the report still has no revision identifier. What should the workflow return?', 'Return the best candidate as unverified, explain the missing revision identifier and ask for evidence. Reaching the attempt cap does not convert the omission into a pass.'],
  check: { prompt: 'Which review outcome provides the clearest condition for a repair?', choices: ['The draft needs the tone of the previous report', 'The reviewer would prefer to see the count first', 'The stated count differs from the fixture by one'], correct: 2, explanation: 'The discrepancy names an observable result and a reference value that the next revision can check.' },
  lab: 'review-rounds',
  labPrompt: 'At a 60% pass chance, what share of runs reach the third round? Reduce Maximum review rounds to one. Compare the chance of passing and the average number of rounds. Would extra rounds help if every attempt repeated the same mistake?',
  labModelNote: 'At 60% pass chance per round, failure in all three independent rounds has chance 0.4 × 0.4 × 0.4 = 6.4%. The lab subtracts this from 100% to report 93.6% success. It averages rounds by adding the chance of reaching each round: 1 + 0.4 + 0.16 = 1.56.',
  references: ['patterns', 'frameworks'],
});

export const controlLessons = [whoDecides, choose, states, loop];
export const patternLessons = [separate, chain, parallel, review];
