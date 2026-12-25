import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { asq, doe, nasa, sre } from './sources.js';

export const hypotheses = [
  reading('make-room-for-alternatives', 'Keep several explanations in view', 'Keep several possible explanations open and ask what you would see if each were true.', [
    ['Many mechanisms yield the same visible result', 'A 23 in the row for B could come from a missing sample, from a mistake in reading the text, or from looking up the wrong value. The part that reads the text and turns it into a number is the **parser**.\n\nFor each possibility, think of something you would see only if it were true. With a missing sample, there would be no accepted record for B. With a wrong lookup, the record would be right and the value would go wrong later.'],
    ['Start with the people who can expose interactions', 'The operator, the author of the report and the owner of the samples each see a different part of the process. Ask them what they saw and under which conditions. Ask what changed only after that, because the question already suggests an answer.'],
    ['Expand before ranking', 'The next lessons give three ways to collect ideas. You follow a chain of why questions, group the ideas by place, and draw arrows between them. Only then do you test the ones that matter for the decision.'],
  ], ['compare-with-a-baseline']),
  practice({
    id: 'use-five-whys', title: 'Follow a why chain and test its links', minutes: 17,
    prerequisites: ['make-room-for-alternatives'],
    summary: 'Ask why each step happened and check where the answers branch or need more evidence.',
    concepts: [
      ['Ask for a mechanism at each transition', 'Start with the wrong value and ask why it appeared. Ask why again about the answer. This is the **five whys** technique. The number five is only a reminder not to stop too soon.\n\nEach arrow in the chain needs its own evidence. One that sounds sensible is still a guess. The chain may pass through a failed step, a missing check and an old design choice, and all three can matter.'],
      ['Allow more than one next question', 'One why can have two good answers. B received A’s value because both rows use one label. The wrong row was published because no check compared it with the samples. Follow both.\n\nStop when the evidence runs out or when you reach the edge of what you agreed to investigate, not when you have counted to five.'],
      ['Translate human actions into testable conditions', '“Someone forgot” names a person and an outcome. It does not say what to change. Ask what that person could see at the time, which tools they had and why nothing caught the error.\n\nLook for evidence against your account as well, such as a record showing that the check was in fact done.'],
    ],
    examples: [['Make a Cedar chain testable', 'The row for B shows A’s value. Why? Perhaps the lookup returned the value stored for A. Why would it? Perhaps both requests use a label made from the date alone, a day-only key.\n\nTwo checks can test these links. Read how the key is built, and run a replay with both stations. If the value is already wrong before the lookup, drop this chain and follow the parser instead.']],
    questions: [['What question would turn “the reviewer missed it” into an engineering lead?', 'Which test case, review rule or report preview would have shown the mismatch between the two stations? Do the records show that it was used?'], ['Is a cause established because a chain ends in a broad team practice?', 'Only the links with supporting evidence can be treated as findings. A broad practice can remain a hypothesis while the action targets a tested mechanism.']],
    sources: [asq('Five Whys and Five Hows', 'five-whys'), doe('§5.2.1 · Events and causal factors, p. 9', 9), sre],
  }),
  practice({
    id: 'build-a-fishbone', title: 'Group hypotheses with a fishbone diagram', minutes: 17,
    prerequisites: ['use-five-whys'],
    summary: 'Group possible causes by where they could occur and pick a check for each promising group.',
    concepts: [
      ['Put one measurable effect at the head', 'A **fishbone diagram** has the problem at the head and groups of possible causes along the bones. Put something you measured at the head, such as the wrong reading for station B.\n\nChoose groups that fit the system. For Cedar they are the source of the samples, reading the text, the shelf that holds values (the cache) and publishing. Ready-made lists of groups can jog your memory, but your own are often clearer.'],
      ['Keep ownership and evidentiary weight separate', 'A crowded bone means that people had many ideas about that place. It does not mean that the cause is there.\n\nMark each idea as supported, contradicted or open. Put an idea on the bone where you would go to test it. One test may settle ideas on several bones.'],
      ['Promote a branch into a test', 'For each idea that deserves attention, write what you would see if it were true. Then choose tests that you can really carry out and whose answer would change what you do.\n\nMerge ideas that say the same thing twice. If an idea on one bone depends on another bone, show that with arrows in a separate drawing.'],
    ],
    examples: [['Build a Cedar investigation map', 'Give every bone a test. For the source, look up the accepted samples of both stations. For reading the text, run a build in which only the parser is new. For the shelf, look at the label of the cache hit and at who stored the value. For publishing, compare the finished file with what the worker held in memory.']],
    questions: [['How should the drawing show that an input branch’s candidate is contradicted?', 'Retain the candidate and its linked observation, and label it contradicted for the tested case. Keep the assumption about source completeness alongside the evidence.'], ['Which branch is most likely if state contains six ideas and publication contains one?', 'The diagram alone cannot rank their likelihood. Compare each candidate with observations, test consequences and collect additional evidence.']],
    sources: [asq('Fishbone Diagram', 'fishbone'), doe('§5.1 · Assessment and reporting guidance, p. 8', 8)],
  }),
  practice({
    id: 'draw-a-causal-graph', title: 'Distinguish causal links from event order', minutes: 23,
    prerequisites: ['build-a-fishbone', 'bound-event-order'],
    summary: 'Draw arrows for proposed causes and mark which ones the evidence supports.',
    concepts: [
      ['Give an arrow a testable meaning', 'In a **causal graph** each box is an event or a condition, and an arrow says that one can bring about the other. For every arrow, say how and when that would happen.\n\nA timeline tells you what came first. A traced value or a controlled change supports the arrow itself. Draw arrows you only suspect in a different way, and say so in words.'],
      ['Check for a common upstream factor', 'Two things can change together because a third drives both. Suppose Cedar holds a flood exercise. It brings more reports, and somebody also switches on detailed logging. Reports become slower.\n\nMore reports can slow the system without any help from the logging. To learn what the logging adds, compare two runs with the same number of reports.'],
      ['Draw a feedback process at successive times', 'A slow queue makes programs try again. The extra tries make the queue slower. Drawn as a circle, this has no beginning, and you cannot say what came first.\n\nDraw it along a line of time instead: the first delay, the retries it caused, the longer delay after that. Then ask what would have happened without one of the steps. That is where a change could break the loop.'],
    ],
    examples: [['Separate deployment context from the mechanism', 'The Cedar deployment changes both parser logic and cache behavior. Draw arrows to both changes, then separate candidate arrows from each change to the wrong row. \n\nNow run the new parser with a repaired key. Only the cache branch has changed, so the result tells you about that branch.']],
    questions: [['Why does a graph with one arrow from release to defect deserve refinement?', 'It gives a useful intervention boundary but hides changes inside the release and shared changes in data or instrumentation. Name intermediate conditions with ways to measure them.'], ['How should a repair that changes both parser and cache be recorded?', 'Record the intervention as a bundle that repaired the tested output. Preserve the separate candidate arrows until other evidence distinguishes them.']],
    sources: [doe('§5.2.1 and Appendix D · Events and causal factors, p. 9', 9), sre],
  }),
];

export const logic = [
  reading('when-conditions-combine', 'Ask which conditions must occur together', 'Trace the combinations of conditions that can produce one precisely defined event.', [
    ['A failed component may leave a healthy service', 'Cedar has two workers. The primary makes the report, and a standby takes over if the primary’s queue stops moving. One fault does not stop the report. A stuck queue together with a missing standby does.'],
    ['There can also be a separate route to failure', 'A setting that is not valid stops either worker from starting. This one condition is enough by itself. Say so clearly whenever a single condition can do all the damage.'],
    ['Reason through the combinations', 'A **fault tree** is a drawing of this reasoning. It has the failure at the top, the conditions at the bottom and the words AND and OR in between. The next lessons use small ones to see what a check or a spare really changes.'],
  ], ['draw-a-causal-graph']),
  practice({
    id: 'build-a-fault-tree', title: 'Build a fault tree with explicit gate conditions', minutes: 22,
    prerequisites: ['when-conditions-combine'],
    summary: 'Use AND and OR to show what has to fail for the Cedar report to miss its deadline.',
    lab: 'fault-combinations',
    labPrompt: 'Tick only “Q · Primary queue blocked” and read the top event. Then tick “R · Standby unavailable” as well. Finally clear both and tick only “C · Invalid configuration”. Say which route reaches the top each time. The dots in the grid of eight combinations belong to the next lesson, so you can leave them for now.',
    labModelNote: 'Each condition is either true or false for one report and its deadline. A working standby always finishes in time, and an invalid setting stops both workers.',
    concepts: [
      ['State the top event and boundary', 'The **top event** is the failure that the whole tree explains, such as “no valid Cedar report by 09:00”. Every condition in the tree refers to the same report and the same deadline.\n\nBe exact. A stopped worker may only cause a delay. A report can also arrive on time and be wrong. Those are different top events and need different trees.'],
      ['Use gates to make combinations inspectable', 'A **gate** joins conditions. An OR gate passes the failure on when at least one of its inputs is true. An AND gate passes it on only when all of them are true.\n\nOR here includes the case where both are true, so it is called an **inclusive** OR. Check a tree by changing one condition at a time and asking whether the real system would do the same.'],
      ['Use the tree for logic and return to dates for sequence', 'The tree says which conditions are needed together. It does not say in which order they happen. An AND gate gives the same answer either way.\n\nIf a condition matters only before a certain moment, put the time into its description, or go back to a timeline.'],
    ],
    examples: [['Check a blocked report at two workers', 'Let Q mean the primary queue stays blocked, R mean standby recovery is unavailable during the interval, and C mean configuration invalidates both starts. \n\nThe top event is (Q AND R) OR C, as long as the assumptions named here hold. Q alone is insufficient because the standby can complete the valid job.']],
    questions: [['With Q and C true and R false, which route satisfies the top event?', 'The C route. The Q AND R route needs both inputs.'], ['A primary queue first blocks after a valid report was already published. Why might the event be irrelevant?', 'The top event concerns publication by the deadline. Scope Q to the period when the queue can prevent that publication.']],
    knowledgeCheck: checks.gates,
    sources: [nasa, doe('§5.2.3 · Barrier analysis, p. 13', 13)],
  }),
  practice({
    id: 'find-minimal-sets', title: 'Find minimal combinations and repeated conditions', minutes: 20,
    prerequisites: ['build-a-fault-tree'],
    lab: 'fault-combinations',
    labPrompt: 'Set Fault model to “Shared dependency”. Tick only A and read the result. Tick B as well. Then clear both and tick only C. Compare the last two sets with the two dots in the grid. Finally tick A and C together and see which one is not needed.',
    labModelNote: 'C is one store that both workers need, so it is one condition with two wires. The lab lists every combination and marks a set with a dot when nothing in it can be left out.',
    summary: 'Find the smallest combinations that cause the failure and count a shared cause once.',
    concepts: [
      ['Test sufficiency and minimality separately', 'A **cut set** is a group of conditions that is enough to make the top event happen. It is a **minimal cut set** if you cannot leave any of them out, while all other conditions stay false.\n\nA larger set may also cause the failure. It then holds a smaller one and something that is not needed.'],
      ['Preserve repeated identity across branches', 'Suppose both workers read from one shared store. A drawing may show that store twice, once under each worker. It is still one store and one outage. Give both copies the same name and count the event once.\n\nFor a small tree you can list every combination of true and false. Keep the ones that fail, and cross out any that contain a smaller failing one.'],
      ['Use sets to choose useful comparisons', 'A minimal set with a single condition deserves attention first, because one problem gets past every protection. How much it matters also depends on how likely it is, how soon you would notice and what it would do.\n\nWorking out how likely a set is takes a separate step with its own assumptions. Listing combinations also has a limit. Each new condition doubles their number, so 3 conditions give 8 and 20 give more than a million.'],
    ],
    examples: [['Find the minimal sets with a shared service', 'Suppose primary failure is (A OR C) and backup failure is (B OR C). Both must fail for the top event.\n\nC alone stops both. With C false, both A and B are required. The minimal sets are {C} and {A, B}. The set {A, B, C} is sufficient and contains each minimal set.']],
    questions: [['Find the minimal sets for (Q AND R) OR C.', '{Q, R} and {C}. Dropping Q or R from the first set makes that route false, and C alone is sufficient.'], ['Why would treating two copies of C as independent events misrepresent the system?', 'The copies name one shared outage. The same occurrence drives both branches and has to be counted once.']],
    sources: [nasa],
  }),
  practice({
    id: 'identify-failed-barriers', title: 'Identify contributors and failed barriers', minutes: 21,
    prerequisites: ['find-minimal-sets'],
    summary: 'Show what started the failure, what let it spread and which safeguards missed it.',
    concepts: [
      ['Follow the route to an affected decision', 'Three kinds of step let a fault reach people. A **trigger** starts it. An **enabling condition** lets it go further. A **barrier** should stop it, notice it or limit the harm, and here it did not.\n\nThe same part can play different roles in different investigations. Say what each barrier was meant to do and at which moment it was needed.'],
      ['Check actual coverage and independence', 'A check that counts rows cannot see a wrong number in the right number of rows. It passes, and nobody is warned.\n\nAlso ask what the check relies on. If it looks up the expected value in the same place as the report, it repeats the same mistake and agrees with it. A useful check gets its answer from somewhere else.'],
      ['Use failed barriers to choose separate interventions', 'Repair the fault, and ask separately whether something should catch the next one. The two actions work at different places.\n\nAsk what could defeat both at once, such as a shared source, a shared clock or one very busy operator. Record the evidence for a weakness before you give somebody the job of fixing it.'],
    ],
    examples: [['Explain why the Cedar report reached publication', 'The new release is the trigger. A label made from the date alone is the enabling condition, because it lets one station receive the other’s value. The barrier is a check before publishing, called the publication gate. It counts the rows, finds two and lets the report through.\n\nA check that compares each row with the original sample would have caught it.']],
    questions: [['Is a passing row-count check evidence that the Cedar gate worked?', 'It is evidence that the implemented count rule passed. Assess whether that rule could stop this particular mismatch.'], ['How would you test that a backup actually protects a deadline?', 'Hold the primary unavailable in a safe replay and verify valid output via the backup within the declared window. Check shared upstream assumptions.']],
    sources: [doe('§5.2.3 and Appendix F · Barrier analysis, p. 13', 13), nasa],
  }),
];

export const discrimination = [
  reading('what-could-change-your-mind', 'Choose evidence that separates explanations', 'Write down what each possible cause predicts before you run the test.', [
    ['A useful test creates a disagreement', 'Two explanations may both fit what you see today. Think of a small change after which they would predict different results. If they predict the same thing, the test cannot help you to choose.'],
    ['Keep controls and observations visible', 'Use a fixture, the fixed set of inputs that you can run again. Record it with the versions and the one thing you changed.\n\nAdd a **control**, a case where you already know what should happen. If it goes wrong, your setup is at fault and the test tells you nothing.'],
    ['Decide how each result would update the case', 'A result can agree with a prediction or disagree with it. It can also tell you nothing, for example because the trace was not recorded. Write that third kind down too, so that the next person knows what is still open.'],
  ], ['identify-failed-barriers']),
  practice({
    id: 'design-a-discriminator', title: 'Design a discriminating test with predicted outcomes', minutes: 22,
    prerequisites: ['what-could-change-your-mind'],
    summary: 'Test competing explanations by holding the setup steady and changing one relevant condition.',
    concepts: [
      ['Turn a candidate into a bounded prediction', 'Name the inputs and the starting state. Say what you will change, what you will keep and what you expect to see. “The parser is broken” is too wide to test.\n\nTry this instead: “With the new parser and nothing else changed, station B will come out as 23 before the lookup.” One run can now show that this is wrong. It would not clear the parser of every other fault.'],
      ['Keep the test conditions steady and verify the failure', 'Run the faulty build first. Check that the wrong value appears and that you can see every step where it might have changed. A test that never failed cannot show that a repair worked.\n\nKeep the inputs, the settings and the way you observe the same. If timing or leftover state could play a part, repeat the run or change the order.'],
      ['Say what each result shows', 'If the prediction fails, the explanation you tested is out, provided the test could have shown it. If the prediction holds, that supports the explanation only if the others predicted something else.\n\nIf the setup broke or the trace is missing, the result is open. Say which test you would run next.'],
    ],
    examples: [['Separate parser and input completeness', 'Confirm both source inputs, then run the changed parser with previous cache behavior. \n\nIf the output is 23 and 31, the prediction about the parser has failed for this case. A parser fault that appears only when several requests run at the same moment is still possible. This test would not show it.']],
    questions: [['Both candidates predict that station B shows 23 after a combined deployment. What should a useful replay change?', 'Separate the candidate changes or isolate a stage where the predicted values differ. Keep the same input, selected check and reference behavior.'], ['Why reproduce the failing case before altering the code?', 'A baseline failure demonstrates that the setup can express and detect the discrepancy. Otherwise a passing repair test can be uninformative.']],
    sources: [doe('§5.2.2 and Appendix E · Change analysis, p. 13', 13), asq('Problem solving', 'problem-solving')],
  }),
  practice({
    id: 'isolate-a-software-change', title: 'Isolate the change in a reproducible software defect', minutes: 25,
    prerequisites: ['design-a-discriminator'],
    summary: 'Replay the wrong report, change one part at a time and trace where one station gets another’s value.',
    lab: 'diagnostic-replay',
    labPrompt: 'Each step of the Replay stage slider names its run. Compare RUN-3 with RUN-P, where only the parser differs. Compare RUN-4 with RUN-K, where only the key differs. Then go back to RUN-4, set Station sequence to “B then A” and see which row is wrong now. Say which explanation each comparison supports.',
    labModelNote: 'Each run starts with the saved samples C14 and an empty cache. RUN-K has the same settings as RUN-P. It is listed twice because it answers two questions. Parser P3 accepts integer text as recorded. P4 trims surrounding whitespace before applying the same integer check. K1 uses the date alone. K2 uses date and station.',
    concepts: [
      ['Build the smallest case that preserves the mechanism', 'The fault needs two different values from two stations on one day. It also needs both requests to use the same part of the cache, called a **cache namespace**. Leave any of these out and the fault disappears.\n\nThe label under which a value is stored is its **key**. Cedar’s new key holds only the date. Record the order of the requests, what was in the cache and the versions. These can matter as much as the samples.'],
      ['Probe intermediate values', 'Follow the station name and the value from step to step: the sample, the parser, the key, the value that comes back from the cache (the **payload**) and the row in the report.\n\nThe first place where something is wrong tells you where to look. Keep in mind that a wrong value there may come from something stored earlier.'],
      ['Vary direction to expose an order effect', 'The first station fills the slot and the second one reads it. If that is right, turning the order round must give 31 in both rows instead of 23. A parser fault would not care about the order.\n\nKeep this as a **regression test**, one that you run after every change so that the fault cannot return unnoticed. Cover both orders, different dates and a **warm cache**, which already holds values from an earlier run.'],
    ],
    examples: [['Explain the changed build with an isolated intervention', 'Both station records are accepted. The parser-only run emits A=23 and B=31. \n\nKeep the new parser and replace only the cache key. Both expected values return. With the original day-only key, a trace shows B reading A’s payload. The intervention and trace support the cache mechanism together.']],
    questions: [['Which result distinguishes a day-only cache collision from a parser that rewrites B to 23?', 'Keeping the same parser while reversing request order can make both reports 31 under the collision model. Check the parser output and returned payload to establish the route.'], ['Why include two rows with different values in a regression fixture?', 'If both inputs match, a wrong lookup can leave the displayed data unchanged. Different values make cross-station reuse observable.']],
    knowledgeCheck: checks.replay,
    sources: [doe('§5.2.2 and Appendix E · Change analysis, p. 13', 13), sre],
  }),
];
