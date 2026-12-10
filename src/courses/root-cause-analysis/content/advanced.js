import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { asq, doe, sre } from './sources.js';

export const cases = [
  { ...reading('reuse-the-method', 'Carry the method into another system', 'Use the same investigation steps on a simulation, a slow service and a queue that stops completing work.', [
    ['Begin wherever a comparison fails', 'A model, service or performance measurement can disagree with its reference for several reasons. Establish the comparison boundary so you can change a narrow condition in a controlled test.'],
    ['Trace units before comparing magnitudes', 'One millimetre is 0.001 metres, so a speed of 10 mm/s is 0.010 m/s. After 2 s at that speed, travel is 0.020 m. Use a simple expected result when you first check a simulator. The [numerical verification lesson](#course/verification-validation-accreditation/numerical-verification) gives an optional refresher.'],
    ['Count comparable groups and their shares', 'A **workload cohort** is a group of comparable operations, such as requests that do the same kind of work. Add one operation at 10 milliseconds (ms) and three at 30 ms, then divide by four. The average is 25 ms. The same calculation weights the cohort means by one quarter and three quarters. Keep the shares visible when comparing runs.'],
    ['Recognize the same investigation structure', 'For each case, write an expectation, measure the observed result and work backward to a reproducible cause. Account for tests that return unclear or contradictory results.'],
  ], ['isolate-a-software-change']), markdown: true },
  practice({
    id: 'trace-a-simulation-discrepancy', title: 'Trace a simulation discrepancy across model and implementation', minutes: 24,
    prerequisites: ['reuse-the-method'],
    summary: 'Use a small calculation to check where a simulator’s result first differs from the expected value.',
    concepts: [
      ['Identify what is being compared', 'An **analytic solution** uses the equations to give a reference result, such as speed times time for constant speed. Compare the simulation with that result under the same assumptions. A **refinement study** checks whether a smaller step or finer grid changes the simulated result. An independent experimental result evaluates how well a model represents a real situation. An apparent discrepancy can originate at any of these boundaries.'],
      ['Start from dimensions and one known result', 'Trace units at every import, interface and equation. Use a simple reference before interpreting a full-scale plot. Confirm the actual internal value used by the solver. Two models can agree because both misinterpret the same unit.'],
      ['Change resolution independently of parameters', 'Compare coarse and refined runs at the same physical parameters and at aligned output times. If both converge to the same wrong value, test other parts of the chain. If smaller steps approach one result, that tells you how the result behaves as you change the step size. This is evidence about **discretization**, how the model divides continuous time or space into steps or cells. Check calibration and the accuracy of the inputs separately.'],
    ],
    examples: [['Separate a unit conversion from integration', 'At a constant 25 millimetres per second (mm/s) for 4 seconds (s), the distance is 100 millimetres, or 0.10 metres (m). The model uses the International System of Units (SI) and reports 100 m with time steps of both 0.25 s and 0.125 s. A single-step log shows an internal speed of 25 m/s. The interface failed to convert mm/s to m/s. Converting the input to 0.025 m/s gives 0.10 m at the same steps.']],
    questions: [['A model using 0.25 s and 0.125 s steps agrees to six decimals. What would support checking a unit fault?', 'Trace input value and unit at the import boundary and compare with a dimensional or closed-form witness. Refinement alone cannot diagnose a consistently wrong internal input.'], ['If the simple analytic test passes after repair, what evidence is still needed for a full application?', 'Check further trajectories and boundaries, resolution effects when relevant, and intended-use evidence against measurements or suitable references.']],
    sources: [doe('§5.2.2 · Change analysis, p. 13', 13), asq('Problem solving', 'problem-solving')],
  }),
  practice({
    id: 'compare-performance-cohorts', title: 'Explain a performance regression hidden by workload mix', minutes: 24,
    prerequisites: ['trace-a-simulation-discrepancy'],
    summary: 'Check whether each group of requests got slower, even if the overall average fell.',
    concepts: [
      ['Inspect the unit and mix of the statistic', 'Latency is how long a request takes. The overall average can change because a group gets faster or slower, or because the workload has more requests from one group. Preserve the request count in each cohort and state the observation window. Use histograms or per-request records to combine percentiles. An average of cohort percentiles does not reconstruct an aggregate percentile.'],
      ['Standardize to a shared mix for one comparison', String.raw`For a cohort of \(n_i\) requests, its total observed latency is \(n_i m_i\). Add those totals and divide by the total count to obtain the observed mean. For standardization, substitute a shared set of weights \(w_i\) for the observed count shares in each build. \[m=\sum_i w_i m_i\] The means \(m\) and \(m_i\) are in milliseconds, and the dimensionless weights are nonnegative and sum to one. Report both standardized and observed means because they answer different questions. Cohort definitions and comparability remain assumptions.`],
      ['Use the comparison to target a mechanism', 'Measure the regressions under matched load and find which processing stage uses more time. Inspect queue time, execution time and observation effects. A changed bottleneck, workload composition or measurement point can produce the same aggregate direction.'],
    ],
    examples: [['Check the apparent improvement', 'The old build averages 40 ms for fast cases and 80 ms for slow cases, with a 20/80 mix, giving 72 ms. The new build averages 44 and 84 ms with an 80/20 mix, giving 52 ms. Give fast and slow cases equal weight in both builds. The old mean is (40 + 80) / 2 = 60 ms. The new mean is (44 + 84) / 2 = 64 ms. Both cohorts are slower by 4 ms even though the actual aggregate fell by 20 ms.']],
    questions: [['How do the new and old builds compare at the old 20/80 mix?', 'The old mean stays 72 ms. The new mean is 0.2 × 44 + 0.8 × 84 = 76 ms. The standardized regression is 4 ms.'], ['What is a next experiment if only the traced build was measured with verbose instrumentation?', 'Repeat with the same instrumentation and load under each build. Consider a controlled instrument-on/instrument-off comparison to quantify measurement overhead.']],
    equationNotation: { m: 'Mean latency standardized to the declared weights in milliseconds.', i: 'Index of a distinct workload cohort.', n_i: 'Number of observed requests in cohort i.', w_i: 'Dimensionless share assigned to cohort i.', m_i: 'Mean latency observed in cohort i in milliseconds.' },
    sources: [doe('§5.2.2 · Change analysis, p. 13', 13)],
  }),
  practice({
    id: 'diagnose-a-stalled-service', title: 'Diagnose a stalled infrastructure workflow', minutes: 22,
    prerequisites: ['compare-performance-cohorts', 'identify-failed-barriers'],
    summary: 'Count what enters and leaves the queue, then test whether a setting stopped the workers.',
    concepts: [
      ['Match reported health to delivered work', 'An endpoint can return healthy while no jobs are processed. Track accepted work, queue depth, completion count and the configuration that determines capacity. A healthy process indicates that it answered the probe. Link its result to the service’s required operation before relying on it.'],
      ['Check queue balance before proposing an intervention', 'In a fixed inventory with no expired or duplicate jobs, ending backlog equals starting backlog plus arrivals minus completions. If the queue grows, more jobs are arriving than finishing. Check whether arrivals increased, completions fell or both happened. Confirm the balance with independent counters over the same window.'],
      ['Test a reversible change in isolation', 'When a new configuration and changed load coincide, replay a fixed workload and hold scheduler and resource conditions constant. Examine the effective configuration as evaluated by the running service. A recovered queue provides stronger mechanism evidence when the targeted change is narrow and outcomes match predicted counts.'],
    ],
    examples: [['Explain a silent pause', 'A synthetic worker accepts 40 jobs in 10 minutes and completes zero. Starting backlog 5 grows to 45. The intended cap is two concurrent workers, but the applied configuration reads zero jobs allowed. In a fixed 40-job replay the prior cap processes every job. Reproducing zero completions when the cap is restored to zero links the state to the pause in the fixture.']],
    questions: [['If arrivals double and completions rise by 20%, can a queue still get larger?', 'Yes. Backlog grows if arrivals exceed completions within that same interval, even when the completion rate improves.'], ['Suggest a detection test that covers the pause.', 'Use a synthetic tracked job with a completion deadline and observe its actual completion. Include independent backlog or completion telemetry to show how widespread the issue is.']],
    sources: [doe('§§5.2.2–5.2.3 · Change and barrier analysis, p. 13', 13), sre],
  }),
];

export const actions = [
  reading('the-fix-is-a-new-hypothesis', 'Specify how a proposed fix should work', 'Predict what the fix will change and decide how to verify it.', [
    ['A repaired output can be a short-lived result', 'Restarting Cedar clears the wrong value for the moment. The same inputs can restore the defect when the underlying combination of state and identity returns.'],
    ['Give each intervention a target', 'A fix can remove a cause, catch the wrong result before people rely on it or limit how much damage it does. A team can pursue several based on evidence and practical trade-offs.'],
    ['Choose the witness before closing', 'Measure the capability that the action is meant to restore and decide when enough comparable evidence has accumulated. Keep a way to reopen the investigation.'],
  ], ['diagnose-a-stalled-service']),
  practice({
    id: 'choose-a-corrective-action', title: 'Assign actions to mechanisms and barriers', minutes: 22,
    prerequisites: ['the-fix-is-a-new-hypothesis'], illustration: true,
    summary: 'Choose how to prevent, detect or recover from the failure and say who will test each action.',
    concepts: [
      ['Describe what the action changes in the causal account', 'Changing the cache key removes cross-station reuse. An independent station comparison detects a wrong result. A documented roll-back limits exposure while recovery proceeds. Identify which failure paths each action addresses and what would still allow a recurrence.'],
      ['Compare feasible interventions and side effects', 'Disabling caching can prevent this path but may increase report latency and resource use. A station-aware key retains reuse within a station and may increase cache storage. Choose based on expected coverage, feasibility, long-term maintainability and any new risk.'],
      ['Define action and evidence separately', 'Record who owns the change, when it is due, which version contains it and what test will show it is in place. Action completion means the specified change is installed and tested. Effectiveness needs evidence that the targeted process outcome improved under conditions that could produce a recurrence.'],
    ],
    examples: [['Design a paired correction and detector', 'Change the Cedar key to include station identity and date, and test both request orders with different source values. Add an independent source-to-report comparison as a detective barrier. Record the acceptable latency and storage envelope for the cached implementation.']],
    questions: [['How would you check for a side effect of adding a key field?', 'Use matched workload, measure cache hit ratio, storage and report timing, and compare against the stated operating limits. Include natural repeat traffic within stations.'], ['What weakness remains if the independent checker consults the report’s cache to determine the expected value?', 'It shares the lookup and can agree with the same wrong payload. Give it an independent source tied to station identity.']],
    sources: [doe('§6 · Corrective action, pp. 14–15', 14), sre],
  }),
  practice({
    id: 'test-action-effectiveness', title: 'Verify effectiveness under comparable exposure', minutes: 26,
    prerequisites: ['choose-a-corrective-action', 'compare-with-a-baseline'],
    summary: 'Compare failure rates under similar conditions and check whether the results meet the rule for closing the investigation.',
    lab: 'effectiveness-window',
    labPrompt: 'Compare the matched follow-up, short window, changed workload and regression case. Record which requirement stops closure in each case. Change the ceiling to 0.4% and inspect the matched comparison again.',
    labModelNote: 'Cases are deterministic synthetic counts. The rule screens observed performance within a comparable workload. Statistical confidence and causal identification need separate evidence.',
    concepts: [
      ['Choose the failure signal and denominator', String.raw`An observed failure rate \(p=k/n\) uses detected failures \(k\) and eligible runs \(n\). Count the runs where the failure could occur. For Cedar, a daily report with two stations and different input values is one such chance. Exclude rehearsals and missing observations only by a documented rule.`],
      ['State closure conditions before looking', 'For this case, require a regression replay, at least 1,200 follow-up runs matched to the baseline conditions, and an observed failure rate at or below 1%. The lab assumes the replay has passed and evaluates the follow-up criteria. A limited sample can show progress while leaving the closure condition open.'],
      ['Interpret observed rates with appropriate uncertainty', 'An observation of zero failures is compatible with a nonzero underlying probability. A change of workload, detector or sampling can move a before-and-after rate. Record the absolute difference, exposure and matched conditions. Use a suitable inference plan if the decision requires a quantitative assurance claim.'],
    ],
    examples: [['Check a matched follow-up', 'The baseline detected 24 failures in 1,200 runs, or 2%. The follow-up detects 6 in 1,200, or 0.5%. The observed reduction is 1.5 percentage points. The fixture passes its stated rate and exposure criteria. Further alerts or operation outside the matched conditions can warrant renewed investigation.']],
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
      ['Describe impact and timeline before explaining the mechanism', 'State the discrepancy, examined population and impact. Link the timeline to observations with versions, uncertainties and event identifiers. Preserve a short record of recovery decisions and what evidence was unavailable before intervention.'],
      ['Write bounded findings that stand alone', 'For each cause the evidence supports, state when it occurs, what it changes and which test distinguished it from the alternatives. Name the conditions your test covered. Include unresolved or contradicted alternatives with the relevant evidence. Keep dates and publication preparation dependent on facts readers can reproduce.'],
      ['Close, monitor or reopen based on the evidence', 'Record action owners, validation and effectiveness criteria. If a verified condition recurs, the environment moves outside scope, or a new test contradicts the account, revisit the relevant finding and action. Separate remaining risks from the work already established.'],
    ],
    examples: [['Report Cedar’s supported mechanism', 'For version 4 on the two-station fixture, the worker reuses a day-keyed cache value. An unchanged parser and station-aware key restore both report rows. The original reporting gate counted rows and accepted the fixture. The change targets the tested mechanism. Reopen immediately on a confirmed matched station-value divergence, then reassess scope and provenance.']],
    questions: [['What should go in a short executive account if clock order remains uncertain?', 'State the ordering uncertainty and which conclusions remain supported by independent traces or controlled experiments. Preserve bounds and details in the referenced ledger.'], ['How can an action close while the broader claim stays open?', 'Evidence can verify installation and the stated effect for a tested workload while other workloads or alternative causes remain unexamined. Track those explicitly with owners or reopening conditions.'], ['After drafting the Cedar capstone, which observations should your self-review reconcile?', 'At ±4 s the logged order is indeterminate. A B-first replay of RUN-4 predicts 31 for both stations. RUN-K restores 23 and 31 while retaining P4 and the two inputs. F1 alone meets the specified rate and exposure criteria. Check that your report ties each result to its evidence ID and states the scope that remains unknown.']],
    sources: [doe('§§7–8 · Reporting and follow-up, p. 16', 16), sre],
  }),
];
