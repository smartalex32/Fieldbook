import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { asq, doe, sre } from './sources.js';

export const framing = [
  reading('from-symptom-to-question', 'Turn a symptom into an investigation', 'Use a surprising result to ask a question you can answer with evidence.', [
    ['Start with the output that surprised you', 'The Cedar water report is published every morning. It shows one reading for each of two sampling stations, A and B. Today it shows 23 for both.\n\nTwo stations could measure the same value, so the number alone proves nothing. The surprise is that station B sent in 31. The input and the report disagree. Compare those two before you choose an explanation.'],
    ['Follow the evidence across a boundary', 'A reading passes through several steps on its way to the report. It can change at any of them. The investigation follows that passage and looks for a difference that can be made to happen again.\n\nThe steps you agree to look at form the **boundary** of the investigation. Add another system to it when that system could change the result.'],
    ['Arrange the work around decisions', 'First pin down the difference between what was expected and what was seen. This difference is the **discrepancy**. Save the records of what happened. Then compare the possible explanations.\n\nAt the end somebody has to decide on a change. That decision needs evidence about the change and about its effect.'],
  ]),
  practice({
    id: 'define-the-discrepancy', title: 'Define the discrepancy and affected population', minutes: 19,
    prerequisites: ['from-symptom-to-question'],
    summary: 'Write down what should have happened, what you saw and which records you still need to check.',
    concepts: [
      ['Anchor the expectation', 'Say where your expectation comes from. It may be a written requirement, a trusted reference or the way the system behaved before. Record its version and the conditions it applies to.\n\nBe careful with “the way it was before”. A real improvement can make old behaviour a poor guide. An input that was checked separately is a stronger reference than an average of past results.'],
      ['Specifically bound the affected records', 'Record what you checked, which version ran, when it ran and what units the result uses. Look for a similar case that still works, because it helps to narrow the search.\n\nSort the records into three groups: confirmed wrong, checked and right, and not yet checked. If you estimate how much is affected, give the total you counted from, called the **denominator**, and say how those records were picked.'],
      ['Use language you could test', '“Data pipeline defect” is a label. Replace it with two statements that somebody can look up and compare. Say which part of the system produced each one.\n\nThen test the wording. If changing the part you suspect could not remove the difference you describe, the question needs to be rewritten.'],
    ],
    examples: [['Frame the Cedar output', 'For the 09:00 daily report made by version 4 of the program, the accepted input for station B is 31 micrograms per litre (µg/L). Its published row shows 23 µg/L. Station A matches its 23 µg/L input. Two station rows have been checked. Earlier days and other runs are unexamined.']],
    questions: [['What makes “the parser failed” a poor first discrepancy statement?', 'It commits to a particular mechanism before showing a testable difference. The source input and report output define the discrepancy independently.'], ['A sample of 50 reports includes 3 wrong values, all from runs selected by an alarm. How should impact be stated?', 'Three of 50 investigated alarm-selected reports differ. Explain that the selection limits extrapolation to reports without alarms.']],
    knowledgeCheck: checks.frame,
    sources: [doe('§§4 and 5.1 · Data collection and problem definition, pp. 4–5 and 8', 4), asq('Problem solving', 'problem-solving')],
  }),
  practice({
    id: 'contain-and-preserve', title: 'Contain impact and preserve evidence', minutes: 17,
    prerequisites: ['define-the-discrepancy'],
    summary: 'Protect people who depend on the result and save the records you will need to work out what happened.',
    concepts: [
      ['Name the immediate objective', 'To **contain** a problem is to limit the harm while you investigate. You can warn people that a report is unreliable, or pause it.\n\nWrite down which decision and which people the action protects, who may order it, and how normal service will return. Watching a fault without acting has a cost whenever others rely on the result.'],
      ['Preserve evidence that recovery could erase', 'The Cedar worker keeps recent readings in a **cache**, a store it can look things up in quickly. A restart empties the cache, and the best clue may go with it.\n\nWhere operating and privacy rules allow it, save the state, the version and the records before you change anything. If an urgent repair destroys evidence, write down what was lost. Experiment on a copy, and keep the original records apart from anything you cut out of them.'],
      ['Update the boundary as evidence improves', 'Early decisions rest on little evidence, so expect to change them. Record when and why the boundary moved.\n\nKeep three questions apart. Which results are in doubt? Which people need an update? Which observation would narrow the search next?'],
    ],
    examples: [['Preserve the comparison during recovery', 'The team pauses the disputed Cedar report. It keeps the samples as they were accepted and the list of versions, called the version manifest.\n\nThen it runs the known version on a copy. A corrected report goes out by hand, so the people who need it are served. With the saved output, the team can reproduce the fault later without touching the live system.']],
    questions: [['When should an investigator record that no state snapshot was taken?', 'Record it as soon as the gap is identified, together with the recovery action, time and consequence for the causal claims.'], ['Would restoring an earlier version identify which of two simultaneous changes mattered?', 'A successful rollback links restoration to the changed bundle under those conditions. Separate comparisons are needed to distinguish the two changes.']],
    sources: [doe('§4 · Data collection, pp. 4–5', 4), doe('§6 · Corrective action, pp. 14–15', 14), sre],
  }),
];

export const evidence = [
  reading('what-the-record-can-show', 'Ask what each record establishes', 'Ask who made each record, what it shows and how sure you can be when it happened.', [
    ['A timeline starts with particular records', 'The part that writes the report logs what it tried to send. The part that receives it logs what arrived. Both logs can be accurate and still disagree, because they describe different moments.'],
    ['Clocks add a second uncertainty', 'Two machines may disagree about when a request started. A timestamp can show thousandths of a second even though its clock is four seconds fast.\n\nThe smallest time difference a timestamp can show is its **resolution**. It says nothing about whether the clock is right. For that you have to check the clock against a better one.'],
    ['Use bounded comparisons', 'For every time, record how far wrong it could be. For every comparison, use runs made under the same conditions. The next lessons turn these two habits into checks you can repeat.'],
  ], ['define-the-discrepancy']),
  practice({
    id: 'preserve-evidence', title: 'Record provenance and missing observations', minutes: 18,
    prerequisites: ['what-the-record-can-show'],
    summary: 'Record where each observation came from, what you concluded from it and what evidence is missing.',
    concepts: [
      ['Record where the observation came from', 'For each record, note who or what produced it, when you collected it and why you included it. Save its identifier, the version of the software or the calibration, and a link to the exact copy you used. This history is its **provenance**.\n\nInclude the identifier of the request or the station, so that somebody else can match one record with another. If you cut an extract out of a larger log, keep the filter you used.'],
      ['Separate recorded events from inferred ones', 'A program can log “ready to write” before the writing has worked. An alarm may log when it noticed a fault, not when the fault began. Ask which event the log entry really covers.\n\nAnything beyond that is your inference. Say so, and look for a second record that supports it. A record or check that supports a claim is called a **witness**, like a person who saw the event. A good one comes from the receiving end, called the **sink**: its receipt, or a **read-back**, in which you read the stored result again.'],
      ['Evaluate a missing observation against coverage', 'A missing log entry means something only if three things are true. The part that writes the entry was running, it covers this kind of event, and the entry was kept.\n\nLogs miss events for ordinary reasons. Some record only a sample. Some filter, overwrite old entries or fold several retries into one. For each gap, say which explanations it leaves open and which other record could fill it.'],
    ],
    examples: [['Distinguish three Cedar observations', 'Three records are on the table. Input list C14 gives the two readings as they were accepted. Worker record W27 reports a **cache hit**, which means that a value was found in the cache. It names a date but no station. The saved report shows 23 µg/L for B.\n\nThe cache hit is a lead, not a proof. To link it to the row for B, the team needs a trace that shows which label was used and whose value came back.']],
    questions: [['A run’s publish log is absent while collection was disabled. What does its absence establish?', 'It establishes a gap in available evidence. Check an independent sink receipt or read-back before asserting the publication was absent.'], ['What would let another engineer reproduce a report excerpt?', 'Preserve the artifact version, entity and time filters, tool or query, and units, and retain the immutable source reference.']],
    sources: [doe('§4 · Data collection, pp. 4–5', 4), sre],
  }),
  practice({
    id: 'bound-event-order', title: 'Order events with uncertain clocks', minutes: 21,
    prerequisites: ['preserve-evidence'],
    summary: 'Use the possible time range of each event to tell whether one had to happen first.',
    lab: 'event-timeline',
    labPrompt: 'Start with Bound per clock at 4 s and see where the ingress and worker bars overlap. Move it to 1 s, then to 2 s. For each of the three settings, say what you know about the order. At 2 s, look closely at the ends of the bars.',
    labModelNote: 'Each event can fall anywhere within the bound of its own clock. The lab uses the same bound for every clock. The error of one clock tells you nothing about the error of another.',
    concepts: [
      ['Assign each record an interval', String.raw`A recorded time \(t\) with a clock error no larger than \(b\) gives \([t-b,t+b]\) at that timestamp’s resolution. For example, if a clock reads 12 s and can be wrong by at most 4 s, the event could have happened at any time from 8 s to 16 s. 

Record how finely the timestamp is rounded as well as how far the clock may be off. If nobody knows how far off the clock may be, its times cannot settle an order. You then need some other evidence of what came first.`],
      ['Compare the nearest interval endpoints', 'Take the ingress and worker records in the drawing. If the latest possible time of ingress is before the earliest possible time of the worker’s lookup, then ingress happened first. No choice of times inside the two ranges can change that.\n\nIf the ranges only touch, the two events could have happened together. If they overlap, either order is possible.\n\nOther records can settle an order that clocks cannot. Entries numbered by one machine show which came first on that machine. A **monotonic** counter, one that only ever goes up, does the same. A reply always comes after the request it answers.'],
      ['Order is one test of a causal account', 'A cause has to come before its effect. The reverse does not hold: what comes first need not be the cause. Two alarms may both follow from one earlier change.\n\nA recorded time may also show when something was noticed, not when it began. Look for evidence of how one event could produce the other before you call it a cause.'],
    ],
    examples: [['Order independently clocked ingress and worker records', '**Ingress** is the moment the request enters the system. Its timestamp is 12 s, and the worker’s is 16 s.\n\n At ±4 s the intervals are [8,16] and [12,20]. Each ordering and simultaneous occurrence are possible. At ±1 s the intervals are [11,13] and [15,17], so ingress occurred first.']],
    questions: [['At ±2 s, what can you assert about the same pair?', 'Ingress cannot be later, because its latest possible time and the worker’s earliest possible time are both 14 s. Strict precedence remains unverified.'], ['What new evidence would let you tighten the ordering without recalibrating the clocks?', 'Look for a shared message identifier and a verified send–receive relationship or a trustworthy sequence from one monotonic source.']],
    knowledgeCheck: checks.clock,
    equationNotation: { t: 'Reported event time on the study’s reference scale.', b: 'Nonnegative bound on the timing error.' },
    sources: [doe('§5.2.1 · Events and causal factors, p. 9', 9)],
  }),
  practice({
    id: 'compare-with-a-baseline', title: 'Choose a baseline that can answer the question', minutes: 21,
    prerequisites: ['bound-event-order'],
    summary: 'Choose a comparison run that holds relevant conditions steady and check which result changes.',
    concepts: [
      ['Specify the comparison question first', 'A **baseline** is the run you compare against. It is useful when it differs from the faulty run in one way that matters and is the same in every other way.\n\nTo ask whether a release caused the fault, run the old and the new version on the same samples with the same settings. A fixed set of inputs that you save and run again is called a **fixture**. To ask how many reports are affected, choose the reports by a rule, not because they look interesting.'],
      ['Write down coupled changes', 'One release can bring new data, settings, code, machines and logging at the same moment. List everything that changed. Then pick a test that separates the changes.\n\nSometimes the real workload cannot be held steady. Record that limit and look for a smaller case that you can repeat.'],
      ['Compare across the operating range', 'Cedar reports two stations. Tested alone, station A is right and so is station B. The fault appears only when both are in the same run, so a test with one station would miss it.\n\nInclude one case that should change if your idea is right and one that should stay the same. The second is a **negative control**, a case in which you expect no effect. Station A alone is one. Keep the counts from both.'],
    ],
    examples: [['Detect a batch-specific discrepancy', 'Run the old and the new version of the program with both stations in the same run. A run with only one station can look right under both versions, because this fault needs two. Keep the order and the input values the same. Then repeat both runs with the order of the stations turned round.']],
    questions: [['A night shift comparison also changed software version and workload. What can you conclude?', 'The combined conditions coincide with a different outcome. Collect a fixed-workload comparison or separate cohorts before attributing the difference to software.'], ['What makes an unaffected station a useful control in the Cedar case?', 'Station A went through the same program, on the same day, with the same settings, and its value came out right. So the fault does not spoil every row. The next question is what differs between the two stations.']],
    sources: [doe('§5.2.2 and Appendix E · Change analysis, p. 13', 13), asq('Problem solving', 'problem-solving')],
  }),
];
