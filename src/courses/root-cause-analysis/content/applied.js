import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { asq, doe, nasa, sre } from './sources.js';

export const hypotheses = [
  reading('make-room-for-alternatives', 'Keep several explanations in view', 'Treat early explanations as accounts with consequences you can test.', [
    ['Many mechanisms yield the same visible result', 'A 23 in the wrong report row could come from an incomplete source file, parsing or lookup. A collection of possibilities is valuable when each leaves a distinguishable trace.'],
    ['Start with the people who can expose interactions', 'An operator, report author and source owner see different parts of the process. Ask for facts and observed conditions before asking what changed.'],
    ['Expand before ranking', 'Follow several why questions, group possible contributors and draw candidate links. Later comparisons test the links that matter to the decision.'],
  ], ['compare-with-a-baseline']),
  practice({
    id: 'use-five-whys', title: 'Follow a why chain and test its links', minutes: 17,
    prerequisites: ['make-room-for-alternatives'],
    summary: 'Use repeated why questions to uncover mechanisms, and identify the tool’s stopping and branching limits.',
    concepts: [
      ['Ask for a mechanism at each transition', 'Start at the discrepancy. Ask what condition or action enabled it, then turn that answer into the next question. Evidence must support each arrow independently. An instruction that failed, a missing check and an earlier design choice can all contribute at different levels.'],
      ['Allow more than one next question', 'A Cedar row may receive another station’s value because two requests share a key and because the value is accepted without checking its origin. Both branches deserve examination. Repeating why five times is a prompt for depth. Stop according to evidence and investigation scope, branching when several links remain plausible.'],
      ['Translate human actions into testable conditions', '“Someone forgot” gives a person and an outcome. Ask what information or tools were available under the conditions and what made an error escape. Include evidence that could contradict your account, such as a recorded check that did run.'],
    ],
    examples: [['Make a Cedar chain testable', 'Published B has A’s value. The trace may show a lookup returning A’s cache entry. The two requests may form the same day-only key. The key’s construction and a two-station replay can test those links. If A’s value came from the parser output before the cache lookup, follow the other branch.']],
    questions: [['What question would turn “the reviewer missed it” into an engineering lead?', 'Which fixture, review rule or report preview would expose the two-station mismatch, and what records show whether it was applied?'], ['Is a cause established because a chain ends in a broad team practice?', 'Only the links with supporting evidence can be treated as findings. A broad practice can remain a hypothesis while the action targets a tested mechanism.']],
    sources: [asq('Five Whys and Five Hows', 'five-whys'), doe('§5.2.1 · Events and causal factors, p. 9', 9), sre],
  }),
  practice({
    id: 'build-a-fishbone', title: 'Group hypotheses with a fishbone diagram', minutes: 17,
    prerequisites: ['use-five-whys'], illustration: true,
    summary: 'Use system-specific branches to plan observations and expose missing accounts.',
    concepts: [
      ['Put one measurable effect at the head', 'Use the same expected-versus-observed result from the problem definition. Organize candidate conditions on branches that fit the system, such as input, transformation, state and publication. Existing category sets can prompt recall, and local branches can make the plan clearer.'],
      ['Keep ownership and evidentiary weight separate', 'List one condition where it helps locate a test. A crowded branch says more about brainstorming than probability. Record known, contradicted and unresolved items explicitly. A single test can discriminate between candidates on different branches.'],
      ['Promote a branch into a test', 'Attach an observation or predicted difference to each high-priority candidate. Use feasibility and decision value to choose tests. Group duplicates that refer to one condition and make cross-branch dependencies visible in a separate graph.'],
    ],
    examples: [['Build a Cedar investigation map', 'Under source, collect accepted sample identifiers for both stations. Under transform, test a parser-only build. Under state, inspect the fields and provenance of the cache hit. Under publication, compare the final artifact to the in-memory result. Each branch has a concrete test.']],
    questions: [['How should the drawing show that an input branch’s candidate is contradicted?', 'Retain the candidate and its linked observation, and label it contradicted for the tested case. Keep the assumption about source completeness alongside the evidence.'], ['Which branch is most likely if state contains six ideas and publication contains one?', 'The diagram alone cannot rank their likelihood. Compare each candidate with observations, test consequences and collect additional evidence.']],
    sources: [asq('Fishbone Diagram', 'fishbone'), doe('§5.1 · Assessment and reporting guidance, p. 8', 8)],
  }),
  practice({
    id: 'draw-a-causal-graph', title: 'Distinguish causal links from event order', minutes: 23,
    prerequisites: ['build-a-fishbone', 'bound-event-order'], illustration: true,
    summary: 'Represent hypotheses, shared causes and evidence status in a directed graph.',
    concepts: [
      ['Give an arrow a testable meaning', 'Use a node for a specified state or event. Give the arrow a mechanism, conditions and timescale. An ordered timeline can supply the time relationship while a traced value or controlled change supports the mechanism. Mark conjectured arrows visually and in text.'],
      ['Check for a common upstream factor', 'Two conditions can move together because one factor changes both. For example, an emergency exercise raises report traffic and enables verbose tracing. Traffic can raise delays independently of tracing. Compare runs with the same workload to learn what the tracing change contributes.'],
      ['Draw a feedback process at successive times', 'A slow queue may cause more retries and later retries may make the queue slower. Time-index the nodes to distinguish the original delay from later effects. The initial graph records what is known. A refined graph adds observations, counterfactual predictions and the effect of possible actions.'],
    ],
    examples: [['Separate deployment context from the mechanism', 'The Cedar deployment changes both parser logic and cache behavior. Draw arrows to both changes, then separate candidate arrows from each change to the wrong row. An environment with the same parser and a repaired key changes only the cache branch.']],
    questions: [['Why does a graph with one arrow from release to defect deserve refinement?', 'It gives a useful intervention boundary but hides changes inside the release and shared changes in data or instrumentation. Name intermediate conditions with ways to measure them.'], ['How should a repair that changes both parser and cache be recorded?', 'Record the intervention as a bundle that repaired the tested output. Preserve the separate candidate arrows until other evidence distinguishes them.']],
    sources: [doe('§5.2.1 and Appendix D · Events and causal factors, p. 9', 9), sre],
  }),
];

export const logic = [
  reading('when-conditions-combine', 'Ask which conditions must occur together', 'Trace the combinations of conditions that can produce one precisely defined event.', [
    ['A failed component may leave a healthy service', 'A report run can move to the standby worker when the primary queue stops advancing. The primary problem and an unavailable standby can combine to stop the report.'],
    ['There can also be a separate route to failure', 'An invalid configuration can prevent the report from starting at either worker. State explicitly when a branch is sufficient on its own.'],
    ['Reason through the combinations', 'A fault tree gives the top event, the contributing conditions and their logical combinations. Use small models to check how a preventive check or recovery layer changes those combinations.'],
  ], ['draw-a-causal-graph']),
  practice({
    id: 'build-a-fault-tree', title: 'Build a fault tree with explicit gate conditions', minutes: 22,
    prerequisites: ['when-conditions-combine'],
    summary: 'Translate a start or recovery failure into AND and OR gates using a stated design and mission window.',
    lab: 'fault-combinations',
    labPrompt: 'Enable the primary blockage without disabling recovery. Then disable recovery and observe the top event. Finally enable only invalid configuration and record which path is sufficient.',
    labModelNote: 'A fixed-window Boolean model assumes any valid standby can meet the report deadline and either worker rejects the invalid configuration.',
    concepts: [
      ['State the top event and boundary', 'A top event has a defined system and window, such as “no valid Cedar report by the 09:00 deadline”. Model conditions during that window. A precise top event helps when a worker failure can yield delayed service and a report can be invalid even while scheduling succeeds.'],
      ['Use gates to make combinations inspectable', 'An OR gate is active whenever at least one input condition is true. An AND gate requires all its inputs. The default OR here is inclusive, so two active routes still satisfy the top event. Define each input and check the model with combinations where one condition changes.'],
      ['Use the tree for logic and return to dates for sequence', 'The tree encodes what is jointly required or separately sufficient in its model. Its ordinary AND gate has no ordering rule. If one failure matters only before a handoff, encode the time window in the condition or use an event-sequence model.'],
    ],
    examples: [['Check a blocked report at two workers', 'Let Q mean the primary queue stays blocked, R mean standby recovery is unavailable during the interval, and C mean configuration invalidates both starts. The top event is (Q AND R) OR C under the named assumptions. Q alone is insufficient because the standby can complete the valid job.']],
    questions: [['With Q and C true and R false, which route satisfies the top event?', 'The C route. The Q AND R route needs both inputs.'], ['A primary queue first blocks after a valid report was already published. Why might the event be irrelevant?', 'The top event concerns publication by the deadline. Scope Q to the period when the queue can prevent that publication.']],
    knowledgeCheck: checks.gates,
    sources: [nasa, doe('§5.2.3 · Barrier analysis, p. 13', 13)],
  }),
  practice({
    id: 'find-minimal-sets', title: 'Find minimal combinations and repeated conditions', minutes: 20,
    prerequisites: ['build-a-fault-tree'],
    summary: 'Extract sufficient event sets and check the effects of shared conditions.',
    concepts: [
      ['Test sufficiency and minimality separately', 'A cut set is a set whose simultaneous occurrence satisfies the top event in the specified tree. A minimal cut set loses that sufficiency when any one member is dropped, with other conditions held false. A larger set may include the same route plus irrelevant conditions.'],
      ['Preserve repeated identity across branches', 'If both backends depend on one shared service, a repeated leaf represents the same event. Give it one identity, even if the diagram draws it twice. For a small tree, enumerate assignments and retain only the active sets for which no proper active subset exists.'],
      ['Use sets to choose useful comparisons', 'A singleton exposes a scenario that bypasses otherwise redundant protection. Its practical importance also depends on plausibility, detection and consequence. Assess probability separately with a justified model of dependency. Enumeration grows as 2 to the number of distinct binary conditions, so use structured methods for larger models.'],
    ],
    examples: [['Find the minimal sets with a shared service', 'Suppose primary failure is (A OR C) and backup failure is (B OR C). Both must fail for the top event. C alone stops both. With C false, both A and B are required. The minimal sets are {C} and {A, B}. The set {A, B, C} is sufficient and contains each minimal set.']],
    questions: [['Find the minimal sets for (Q AND R) OR C.', '{Q, R} and {C}. Dropping Q or R from the first set makes that route false, and C alone is sufficient.'], ['Why would treating two copies of C as independent events misrepresent the system?', 'The copies name one shared outage. The same occurrence drives both branches and has to be counted once.']],
    sources: [nasa],
  }),
  practice({
    id: 'identify-failed-barriers', title: 'Identify contributors and failed barriers', minutes: 21,
    prerequisites: ['find-minimal-sets'],
    summary: 'Distinguish the initiating change, enabling conditions and protective layers.',
    concepts: [
      ['Follow the route to an affected decision', 'A trigger initiates a state change. An enabling condition allows the change to propagate. A barrier prevents, detects or limits the consequence. The same system element can play different roles under different event definitions. State its intended function and when that function was needed.'],
      ['Check actual coverage and independence', 'An assertion that compares only row count will miss a correct-looking number in the wrong station row. A check that uses the same lookup as the report may share the defect. Compare the barrier’s inputs, timing, version and test coverage with its expected action.'],
      ['Use failed barriers to choose separate interventions', 'Repair the faulty mechanism and consider an independent detector or recovery check where appropriate. Consider whether the same source, clock or operator load can defeat both. Record the evidence for the weakness before assigning the action.'],
    ],
    examples: [['Explain why the Cedar report reached publication', 'A day-only cache key enables cross-station reuse. The publication gate checks row count and accepts two rows. A source-to-report station-value comparison would detect this fixture’s failure because it consults the original station records.']],
    questions: [['Is a passing row-count check evidence that the Cedar gate worked?', 'It is evidence that the implemented count rule passed. Assess whether that rule could stop this particular mismatch.'], ['How would you test that a backup actually protects a deadline?', 'Hold the primary unavailable in a safe replay and verify valid output via the backup within the declared window. Check shared upstream assumptions.']],
    sources: [doe('§5.2.3 and Appendix F · Barrier analysis, p. 13', 13), nasa],
  }),
];

export const discrimination = [
  reading('what-could-change-your-mind', 'Choose evidence that separates explanations', 'Predict how competing accounts would respond before running the comparison.', [
    ['A useful test creates a disagreement', 'Two candidates can both explain the current symptom. Write what each predicts after a small, controlled change. A useful comparison gives different predictions for at least two candidates.'],
    ['Keep controls and observations visible', 'Choose a fixture and record the versions, inputs and condition changed. A neutral control checks that the setup still performs the expected basic behavior.'],
    ['Decide how each result would update the case', 'A result can support a prediction, contradict it, or leave the test indeterminate. Keep uncertainty in the record so the next investigator can see what remains.'],
  ], ['identify-failed-barriers']),
  practice({
    id: 'design-a-discriminator', title: 'Design a discriminating test with predicted outcomes', minutes: 22,
    prerequisites: ['what-could-change-your-mind'],
    summary: 'Write competing predictions and use matched comparisons to evaluate them.',
    concepts: [
      ['Turn a candidate into a bounded prediction', 'State the fixture, manipulation, comparison and observable result. “The parser is broken” becomes “With the changed parser alone on the same two accepted station inputs, station B receives 23 µg/L before lookup.” The narrower prediction is testable and leaves other parser defects open.'],
      ['Control drivers and add a positive witness', 'Hold input, configurations and observation path fixed. Confirm that the bad build still reproduces the discrepancy and that the witness captures the relevant stages. Random order or repeats can expose timing or state effects when a single deterministic replay is inadequate.'],
      ['Report what each result rules in or out', 'A failed prediction counts against a specified account if the test can detect that prediction. A matching prediction supports an account when it distinguishes alternatives. A setup fault or absent trace gives an indeterminate result. State the new test that would reduce uncertainty.'],
    ],
    examples: [['Separate parser and input completeness', 'Confirm both source inputs, then run the changed parser with previous cache behavior. If the parser-only output gives 23 and 31, the particular parser prediction fails under these conditions. A concurrency-dependent parser problem could remain outside the model.']],
    questions: [['Both candidates predict that station B shows 23 after a combined deployment. What should a useful replay change?', 'Separate the candidate changes or isolate a stage where the predicted values differ. Keep the same input, selected check and reference behavior.'], ['Why reproduce the failing case before altering the code?', 'A baseline failure demonstrates that the setup can express and detect the discrepancy. Otherwise a passing repair test can be uninformative.']],
    sources: [doe('§5.2.2 and Appendix E · Change analysis, p. 13', 13), asq('Problem solving', 'problem-solving')],
  }),
  practice({
    id: 'isolate-a-software-change', title: 'Isolate the change in a reproducible software defect', minutes: 25,
    prerequisites: ['design-a-discriminator'],
    summary: 'Use fixture versions, isolated changes and a mechanism trace to explain a software defect.',
    lab: 'diagnostic-replay',
    labPrompt: 'Compare RUN-3 with RUN-P to isolate the parser. Compare RUN-4 with RUN-K to isolate the key. Reverse station order in RUN-4 and follow the payload source. Record which prediction each comparison supports.',
    labModelNote: 'Each run starts with fixture C14 and an empty cache. Parser P3 accepts integer text as recorded. P4 trims surrounding whitespace before applying the same integer check. K1 uses the date alone. K2 uses date and station.',
    concepts: [
      ['Build the smallest case that preserves the mechanism', 'The Cedar defect needs two different station values on one day with the same cache namespace. Preserve those conditions when reducing the fixture. Record sequence, cached state and versions, which can matter as much as source data.'],
      ['Probe intermediate values', 'Follow identity and value from accepted input to parser output, cache key, returned payload and report row. The first observed divergence localizes the search. A later value can depend on an earlier state that was already inconsistent.'],
      ['Vary direction to expose an order effect', 'In the class model the first station fills the shared entry. Reversing the station order predicts 31 in both rows instead of 23 in both. A two-station regression test should cover both orders, different dates and a warm cache where those cases represent the scope.'],
    ],
    examples: [['Explain the changed build with an isolated intervention', 'Both station records are accepted. The parser-only run emits A=23 and B=31. Hold the parser at its combined-build version and replace only the cache key. Both expected values return. With the original day-only key, a trace shows B reading A’s payload. The intervention and trace support the cache mechanism together.']],
    questions: [['Which result distinguishes a day-only cache collision from a parser that rewrites B to 23?', 'Keeping the same parser while reversing request order can make both reports 31 under the collision model. Check the parser output and returned payload to establish the route.'], ['Why include two rows with different values in a regression fixture?', 'If both inputs match, a wrong lookup can leave the displayed data unchanged. Different values make cross-station reuse observable.']],
    knowledgeCheck: checks.replay,
    sources: [doe('§5.2.2 and Appendix E · Change analysis, p. 13', 13), sre],
  }),
];
