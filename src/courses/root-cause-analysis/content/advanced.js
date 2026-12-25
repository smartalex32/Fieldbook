import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { asq, doe, sre } from './sources.js';

export const cases = [
  { ...reading('reuse-the-method', 'Carry the method into another system', 'Use the same investigation steps on a simulation, a slow service and a queue that stops completing work.', [
    ['Begin wherever a comparison fails', 'A water report, a simulation and a queue of jobs have little in common. In each, something you measured disagrees with something you expected. Decide what you are comparing, and the same method applies.'],
    ['Trace units before comparing magnitudes', 'One millimetre is 0.001 metres, so a speed of 10 mm/s is 0.010 m/s. After 2 s at that speed, travel is 0.020 m. Use a simple expected result when you first check a simulator.\n\nThe [numerical verification lesson](#course/verification-validation-accreditation/numerical-verification) gives an optional refresher.'],
    ['Count comparable groups and their shares', 'A **workload cohort** is a group of comparable operations, such as requests that do the same kind of work. \n\nTake one light job of 10 milliseconds (ms) and three heavy jobs of 30 ms. Add them up and divide by four. The average is 25 ms. The same calculation weights the cohort means by one quarter and three quarters. Keep the shares visible when comparing runs.'],
    ['Recognize the same investigation structure', 'For each case, write down what you expect, measure what you get and work back to a cause you can reproduce. Say what to do with tests that give no clear answer.'],
  ], ['isolate-a-software-change']), markdown: true },
  practice({
    id: 'trace-a-simulation-discrepancy', title: 'Trace a simulation discrepancy across model and implementation', minutes: 24,
    prerequisites: ['reuse-the-method'],
    summary: 'Use a small calculation to check where a simulator’s result first differs from the expected value.',
    concepts: [
      ['Identify what is being compared', 'For simple cases you can work out the right answer with a formula, such as distance equals speed times time. This is an **analytic solution**, also called a closed-form result. Compare the simulation with it under the same assumptions.\n\nA **refinement study** runs the simulation again with smaller steps and checks whether the result changes. A real experiment answers another question: does the model describe the world? Know which of these comparisons has failed before you start to search.'],
      ['Start from dimensions and one known result', 'Write the unit beside every number that enters the program, passes between two parts or goes into an equation. Look at the value the program really uses inside, not at the one you typed.\n\nDo this with a simple case before you study a complicated plot. Two models can agree with each other because both read the same unit wrongly.'],
      ['Change resolution independently of parameters', 'A simulation cuts continuous time or space into small steps. This is called **discretization**, and the steps add an error. Run the same case with smaller steps and compare the results at the same moments.\n\nIf the result settles, the steps are small enough. It may have settled on the wrong value. In that case the fault is somewhere else, such as in a unit or an input, and smaller steps will never find it.'],
    ],
    examples: [['Separate a unit conversion from integration', 'At a constant 25 millimetres per second (mm/s) for 4 seconds (s), the distance is 100 millimetres, or 0.10 metres (m). \n\nThe model uses the International System of Units (SI). It reports 100 m with time steps of both 0.25 s and 0.125 s. A single-step log shows an internal speed of 25 m/s. The interface failed to convert mm/s to m/s. \n\nConverting the input to 0.025 m/s gives 0.10 m at the same steps.']],
    questions: [['A model using 0.25 s and 0.125 s steps agrees to six decimals. What would support checking a unit fault?', 'Look at the value and its unit at the point where the program reads the input. Then compare the result with a simple case worked out by hand. Smaller steps alone cannot find this fault, because every run repeats the same wrong input.'], ['If the simple analytic test passes after repair, what evidence is still needed for a full application?', 'Check further trajectories and boundaries, resolution effects when relevant, and intended-use evidence against measurements or suitable references.']],
    sources: [doe('§5.2.2 · Change analysis, p. 13', 13), asq('Problem solving', 'problem-solving')],
  }),
  practice({
    id: 'compare-performance-cohorts', title: 'Explain a performance regression hidden by workload mix', minutes: 24,
    prerequisites: ['trace-a-simulation-discrepancy'],
    summary: 'Check whether each group of requests got slower, even if the overall average fell.',
    concepts: [
      ['Inspect the unit and mix of the statistic', '**Latency** is how long a request takes. The mean latency can fall because requests got faster. It can also fall because there were more of the quick ones. Keep the number of requests in each group and say which period they come from.\n\nA **percentile** says how long the slower requests take. For example, 95 out of 100 requests finish within the 95th percentile. You cannot average the percentiles of two groups to get the percentile of both. Go back to the single requests.'],
      ['Standardize to a shared mix for one comparison', String.raw`For a cohort of \(n_i\) requests, its total observed latency is \(n_i m_i\). Add those totals and divide by the total count to obtain the observed mean. 

To compare two builds fairly, give both the same mix. This is called **standardizing**. Use one shared set of weights \(w_i\) in place of the real shares. \[m=\sum_i w_i m_i\] The means \(m\) and \(m_i\) are in milliseconds, and the dimensionless weights are nonnegative and sum to one. 

Report both means, because they answer different questions. The observed mean says what users felt. The standardized mean says what the build did. Both rely on the groups being defined in the same way in each build.`],
      ['Use the comparison to target a mechanism', 'Once you know that a group is slower, find out where the time goes. Time the waiting, the work and the writing separately, with the same load in both builds.\n\nRecording more detail, called **instrumentation**, takes time as well. If only one of the builds was recorded in detail, the difference may come from the recording.'],
    ],
    examples: [['Check the apparent improvement', 'The old build averages 40 ms for fast cases and 80 ms for slow cases, with a 20/80 mix, giving 72 ms. The new build averages 44 and 84 ms with an 80/20 mix, giving 52 ms. \n\nNow give fast and slow cases equal weight in both builds. The old mean is (40 + 80) / 2 = 60 ms. The new mean is (44 + 84) / 2 = 64 ms. \n\nBoth groups are slower by 4 ms, even though the overall mean fell by 20 ms.']],
    questions: [['How do the new and old builds compare at the old 20/80 mix?', 'The old mean stays 72 ms. The new mean is 0.2 × 44 + 0.8 × 84 = 76 ms. The standardized regression is 4 ms.'], ['What is a next experiment if only the traced build was measured with verbose instrumentation?', 'Repeat with the same instrumentation and load under each build. Consider a controlled instrument-on/instrument-off comparison to quantify measurement overhead.']],
    equationNotation: { m: 'Mean latency standardized to the declared weights in milliseconds.', i: 'Index of a distinct workload cohort.', n_i: 'Number of observed requests in cohort i.', w_i: 'Dimensionless share assigned to cohort i.', m_i: 'Mean latency observed in cohort i in milliseconds.' },
    sources: [doe('§5.2.2 · Change analysis, p. 13', 13)],
  }),
  practice({
    id: 'diagnose-a-stalled-service', title: 'Diagnose a stalled infrastructure workflow', minutes: 22,
    prerequisites: ['compare-performance-cohorts', 'identify-failed-barriers'],
    summary: 'Count what enters and leaves the queue, then test whether a setting stopped the workers.',
    concepts: [
      ['Match reported health to delivered work', 'A **health check** asks a program whether it is alive. The program can say yes while it finishes no work at all. Look at the work: jobs accepted, jobs waiting, jobs finished and the setting that limits how many run.\n\nCounts and measurements that a running system sends out are called **telemetry**. Use the kind that shows whether the service does what people need it for.'],
      ['Check queue balance before proposing an intervention', 'A queue is like a tank. What is waiting at the end is what was waiting at the start, plus what arrived, minus what finished. This holds if no job expires and none is counted twice.\n\nIf the queue grows, more jobs are arriving than finishing. Check whether arrivals went up, finishes went down, or both. Count them separately over the same period, and see whether the sum works out.'],
      ['Test a reversible change in isolation', 'Often a new setting and a busier day arrive together. Replay a fixed set of jobs and change only the setting. Read the value that the running service uses, which may not be the one in the file.\n\nChange it, change it back, and compare the counts with what you predicted. If the stop comes and goes with the setting, you have strong evidence about this setup.'],
    ],
    examples: [['Explain a silent pause', 'A synthetic worker accepts 40 jobs in 10 minutes and completes zero. Starting backlog 5 grows to 45. The queue should allow two workers at a time, but the setting in use allows none.\n\nThe team replays a fixed set of 40 jobs with the old limit of two, and every job finishes. It sets the limit back to zero, and none finishes. In this replay the stop comes and goes with the setting.']],
    questions: [['If arrivals double and completions rise by 20%, can a queue still get larger?', 'Yes. Backlog grows if arrivals exceed completions within that same interval, even when the completion rate improves.'], ['Suggest a detection test that covers the pause.', 'Use a synthetic tracked job with a completion deadline and observe its actual completion. Include independent backlog or completion telemetry to show how widespread the issue is.']],
    sources: [doe('§§5.2.2–5.2.3 · Change and barrier analysis, p. 13', 13), sre],
  }),
];

export const actions = [
  reading('the-fix-is-a-new-hypothesis', 'Specify how a proposed fix should work', 'Predict what the fix will change and decide how to verify it.', [
    ['A repaired output can be a short-lived result', 'Suppose somebody restarts Cedar, and the next reports are right. After the restart only one station reported for two days, so nothing could be mixed up. The label has not changed. Once two stations report on one day again, the fault can return.'],
    ['Give each intervention a target', 'A change can prevent the fault, catch the wrong result before people use it, or limit the harm. A team may do all three. Say which one each change is for.'],
    ['Choose the evidence before closing', 'A fix is a prediction: after this change, the fault will stay away. Decide now what you will measure and how much of it you need to see. Decide as well what would make you open the investigation again.'],
  ], ['diagnose-a-stalled-service']),
  practice({
    id: 'choose-a-corrective-action', title: 'Assign actions to mechanisms and barriers', minutes: 22,
    prerequisites: ['the-fix-is-a-new-hypothesis'],
    summary: 'Choose how to prevent, detect or recover from the failure and say who will test each action.',
    concepts: [
      ['Describe what the action changes in the causal account', 'Putting the station into the key stops B from finding A’s value. Comparing the report with the samples notices a wrong row. Going back to the old version, a **roll-back**, limits the harm while you work.\n\nFor each action, name the path it blocks and the ways in which the fault could still come back.'],
      ['Compare feasible interventions and side effects', 'Cedar could stop using the cache. That blocks this path, but reports may take longer and use more computing. A key with date and station keeps the cache useful and may need more storage.\n\nCompare what each choice covers, whether you can do it, how hard it is to maintain and which new risks it brings.'],
      ['Define action and evidence separately', 'Record who makes the change, by when, in which version, and which test shows that it is in place.\n\nThen keep two questions apart. Is the change **complete**, that is, installed and tested? Is it **effective**, that is, does the fault stay away under conditions in which it could return? The second takes longer to answer.'],
    ],
    examples: [['Design a paired correction and detector', 'Change the Cedar key to include station identity and date, and test both request orders with different source values. \n\nAdd a check that compares the report with the samples. This is a **detective** barrier, one that notices a wrong result instead of preventing it. Write down how slow the report may become and how much storage it may use.']],
    questions: [['How would you check for a side effect of adding a key field?', 'Use matched workload, measure cache hit ratio, storage and report timing, and compare against the stated operating limits. Include natural repeat traffic within stations.'], ['What weakness remains if the independent checker consults the report’s cache to determine the expected value?', 'It shares the lookup and can agree with the same wrong payload. Give it an independent source tied to station identity.']],
    sources: [doe('§6 · Corrective action, pp. 14–15', 14), sre],
  }),
  practice({
    id: 'test-action-effectiveness', title: 'Verify effectiveness under comparable exposure', minutes: 26,
    prerequisites: ['choose-a-corrective-action', 'compare-with-a-baseline'],
    summary: 'Compare failure rates under similar conditions and check whether the results meet the rule for closing the investigation.',
    lab: 'effectiveness-window',
    labPrompt: 'Choose each Follow-up window in turn: Matched follow-up, Short window, Changed workload and Recurring failures. Say which requirement keeps the case open, if any. Then go back to Matched follow-up, set Maximum observed rate to 0.40% and read the result again.',
    labModelNote: 'The counts are invented and do not change. The rule looks only at what was observed for comparable work. How sure you can be about the future, and what caused the change, need separate evidence.',
    concepts: [
      ['Choose the failure signal and denominator', String.raw`An observed failure rate \(p=k/n\) uses detected failures \(k\) and eligible runs \(n\). Count the runs where the failure could occur. For Cedar, a daily report with two stations and different input values is one such chance. Exclude rehearsals and missing observations only by a documented rule.

The program makes about 30 reports a day, one for each water district, and each district has its own shelf. That is how 1,200 runs fit into about six weeks.

Most of these runs come out right even before the repair. A live shelf is small, and other readings soon push a value out. B finds A’s value only when the two requests come close together. The replay in the earlier lab always puts them close together.`],
      ['State closure conditions before looking', 'Decide when the case may close before you see the results. Otherwise it is tempting to stop on a good day.\n\nCedar uses four conditions. The replay of the old fault must pass. At least 1,200 runs must be followed up. Those runs must do the same kind of work as before. The failure rate must be 1% or lower. The lab takes the replay as passed and checks the other three.'],
      ['Interpret observed rates with appropriate uncertainty', 'Seeing no failures does not prove that there will be none. Suppose one run in 200 still fails. You would have about a 41% chance of seeing no failure at all in 180 runs.\n\nA rate can also change because the work, the detector or the way of sampling changed. Report the difference together with the number of runs and the conditions. A firm promise about future failures needs a proper statistical plan.'],
    ],
    examples: [['Check a matched follow-up', 'The baseline detected 24 failures in 1,200 runs, or 2%. The follow-up detects 6 in 1,200, or 0.5%. The rate fell by 1.5 percentage points.\n\nThe team read the traces of the six failures. In all six, a sample was corrected after the report had gone out. None came from the shared label.\n\nThis window meets the rule for the rate and for the number of runs. New alarms, or use under other conditions, can still be a reason to look again.']],
    questions: [['Which criterion is unmet by zero failures out of 180 comparable runs?', 'The minimum count of 1,200 eligible runs. The limited sample can provide early evidence and must be labelled accordingly.'], ['If 6/1,200 became 3/1,200 after shifting to single-station jobs, how should the change be reported?', 'Record the changed workload and compare at like exposure. Single-station jobs can avoid the cross-station collision, so the aggregate difference cannot check that mechanism as designed.']],
    knowledgeCheck: checks.effect,
    equationNotation: { p: 'Observed failure fraction.', k: 'Detected failures among the eligible runs.', n: 'Count of eligible runs in the stated observation window.' },
    sources: [doe('§8 · Follow-up, p. 16', 16), asq('Problem solving', 'problem-solving'), sre],
  }),
  practice({
    id: 'write-the-investigation-record', title: 'Write a reviewable causal account and reopen rule', minutes: 23,
    prerequisites: ['test-action-effectiveness', 'isolate-a-software-change'],
    summary: 'Write what happened, what the evidence supports, what still needs checking and when to reopen the investigation.',
    concepts: [
      ['Describe impact and timeline before explaining the mechanism', 'Start with what was wrong, which records you checked and who was affected. Then give the timeline, with the version, the possible clock error and the identifier of each record.\n\nMention what was done to restore the service. Say which evidence was already gone. Keep the full list of records in one place, the evidence **ledger**, and refer to it.'],
      ['Write bounded findings that stand alone', 'For each cause that the evidence supports, say when it occurs, what it does and which test told it apart from the others. Name the conditions you tested.\n\nList the explanations you ruled out and the ones still open, with the evidence for each. A reader should be able to repeat the steps from the record alone.'],
      ['Close, monitor or reopen based on the evidence', 'Record who owns each action, how it was tested and which rule decides whether it worked. Then say what would open the case again. The same mix-up might be traced again, the system might be used in a new way, or a new test might disagree with the finding.\n\nKeep the risks that remain apart from what you have shown.'],
    ],
    examples: [['Report Cedar’s supported mechanism', 'For version 4 and the two saved samples, the worker uses a value stored under the date alone. With the same parser and a key that includes the station, both rows are right again. The check before publishing only counted rows, so it let the wrong report pass.\n\nThe change addresses the cause that was tested. Reopen the case at once if a trace shows a row filled from another station’s slot, or if the rate of wrong rows goes above 1%. Then check first how far the problem reaches and where the records come from.']],
    questions: [['What should go in a short executive account if clock order remains uncertain?', 'State the ordering uncertainty and which conclusions remain supported by independent traces or controlled experiments. Preserve bounds and details in the referenced ledger.'], ['How can an action close while the broader claim stays open?', 'Evidence can verify installation and the stated effect for a tested workload while other workloads or alternative causes remain unexamined. Track those explicitly with owners or reopening conditions.'], ['After drafting the Cedar capstone, which observations should your self-review reconcile?', 'At ±4 s the logged order is indeterminate. A B-first replay of RUN-4 predicts 31 for both stations. RUN-K restores 23 and 31 while retaining P4 and the two inputs. F1 alone meets the specified rate and exposure criteria. Check that your report ties each result to its evidence ID and states the scope that remains unknown.']],
    sources: [doe('§§7–8 · Reporting and follow-up, p. 16', 16), sre],
  }),
];
