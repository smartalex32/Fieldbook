import { factorial, lesson, nasa } from './lesson.js';

export const designLessons = [
  lesson({
    id: 'data-provenance',
    title: 'Audit the reference data',
    summary: 'Trace measurements to their origins and decide what claim their quality and coverage can support.',
    outcome: 'Assign data roles and record transformations, coverage and known limitations for the evidence record.',
    minutes: 12,
    prerequisites: ['conceptual-validation'],
    intuition: 'Two friends time the same race. One starts the watch at the whistle, the other when the runner passes the first tree. Their times differ and neither made a mistake. Logged data can hide the same problem. If one bench log starts at heater shutoff and another starts earlier, the same row means two different moments.',
    figureAfter: 'Make transformations reviewable',
    conceptFigures: { 'Check fitness for this comparison': ['different-clocks', 'missing-runs'], 'Use distinct evidence roles': 'three-roles' },
    lab: 'align-clocks',
    labPrompt: 'The lab opens as if the heater went off at logger time 0 s. Read the residual, then move the assumed shutoff to the marker at 45 s. How much of the disagreement came from the clock?',
    labModelNote: 'One synthetic log. It reads 3.8 K at 645 s, as in the worked example. The model predicts 3.68 K, so a small real difference remains after the clocks are aligned.',
    concepts: [
      ['Check fitness for this comparison', '**Data quality** is the degree to which records are fit for a specific use. For bench validation, agree the probe location, quantity, units, common time origin and ambient subtraction before comparing curves.\n\nReview completeness, measurement accuracy, time alignment and which conditions the records represent. A precise record of a different quantity can be poor validation evidence.\n\nA dataset with missing low-vent runs may look complete if every remaining run has all its samples. Check coverage of planned conditions separately from completeness within each run. Log why records are absent, especially if faults are more common in one condition.'],
      ['Make transformations reviewable', '**Data provenance**, also called data pedigree in some guidance, tells you where a record came from and what happened to it before it was used. Preserve original records and link transformations to versioned scripts and identifiable inputs. Capture device or data owner, timestamps, units, calibration or accuracy information, filters, exclusions, output IDs and unresolved quality issues.\n\nCorrect a time-reference mismatch with a documented transformation only if a trustworthy event marker exists. Otherwise preserve the record and state why the 600 s response cannot be recovered. Keep the exclusion visible to the reviewer.'],
      ['Use distinct evidence roles', 'Input records specify conditions such as ambient temperature and observed starting excess. **Calibration data** help choose model parameter values. **Validation data** support a claim about predictive performance. The same measurement campaign can serve several purposes if roles and dependence are controlled. Reusing the output used to choose parameters makes the subsequent comparison evidence about fit. Reserve independent outcomes for the predictive claim.'],
    ],
    example: ['Recover a shared clock', 'A logger starts at recorded time 0 s. An independent heater state marker shows shutoff at recorded time 45 s. The comparison at 600 s after shutoff uses the sample at recorded time 645 s. Its inside and ambient temperatures are 293.8 K and 290.0 K, so its observed excess is 3.8 K. Preserve the marker, sample IDs, subtraction and the script version that implements the rule.'],
    practice: [
      ['Only late timestamps are missing in high-fan runs because a connector vibrates loose. What should the record say?', 'Record the failure mode and affected settings. Report 600 s coverage by setting. Repair the acquisition and repeat the affected conditions before generalising. An average from complete rows can overrepresent low-fan behaviour.'],
      ['The export shows 4.1 K at 600 s but has no probe ID. Can its decimal precision establish validity for the centre probe?', 'Decimal precision reports how the number is formatted. Without a confirmed probe location, the measured quantity is ambiguous. Recover the mapping or flag this row as unusable for the centre-probe claim.'],
    ],
    takeaways: 'Trace raw data through transformations. Check the intended operating envelope against the actual coverage.',
    check: {
      prompt: 'What is most useful for independently checking the 600 s conversion?',
      choices: ['The export and a statement that only complete trials were kept.', 'The raw log, shutoff marker, transformation version and exclusions.', 'The plotted simulation and the analyst’s estimated mean observation.'],
      correct: 1,
      explanation: 'A reviewer needs the event origin and audit trail to reconstruct the same comparison quantity.',
    },
    sources: [nasa('Appendix E.3.2 · Data Pedigree, pp. 65–66', 65), nasa('Appendix E.4.3 · Input Pedigree, pp. 75–76', 75)],
  }),
  lesson({
    id: 'experimental-design',
    title: 'Design a simulation comparison',
    summary: 'Compare fan and vent settings fairly. Decide what to repeat and how to tell whether the two settings affect each other.',
    outcome: 'Choose a run matrix and a defensible experimental unit for a ventilation comparison.',
    minutes: 13,
    prerequisites: ['intended-use', 'data-provenance'],
    intuition: 'A new recipe calls for more yeast and a warmer oven. Change both at once and you cannot tell which one helped. Change only the yeast and you miss that it works better when the oven is warm. The fan and the vent on the bench rig raise the same problem.',
    conceptFigures: { 'Pick the response and the experimental unit': 'one-run-many-samples', 'Cross the factors': 'four-corners', 'Control nuisance variation': 'time-of-day' },
    lab: 'factorial',
    labPrompt: 'At full vent opening, compare the high-fan reductions with the vent shut and open. Set interaction strength to 0 K and compare the reductions again.',
    labModelNote: 'Each cell is a deterministic synthetic endpoint. A physical experiment needs repeated runs and an observation protocol.',
    concepts: [
      ['Pick the response and the experimental unit', 'The **response** is the result used to make a comparison. Use excess at 600 s, anchored to the same start event and measurement definition for each run.\n\nA **replication** is a fresh run under the same planned conditions. Samples every second from one cooldown describe one trajectory. They share the starting state, hardware and thermal history and cannot be counted as independent cooldowns.\n\nThis experiment has a fixed start and end: heater shutoff and 600 s. Recreate the starting conditions between runs. Some studies throw away an early warm-up period. Here the first 60 s are part of what you want to measure, so keep them.'],
      ['Cross the factors', 'A **factor** is a deliberately varied input. A **level** is one setting of that factor. The two factors here are fan setting and vent opening. A **full factorial design** includes every combination of levels. With two levels each, test four combinations. An **interaction** occurs when the effect of changing one factor depends on another factor’s level.\n\nOne-factor-at-a-time tests around a single setting can miss it.\n\nWrite the design before examining outcomes. Include boundaries that might reverse the design choice and plan validation runs across the intended range. Reserve confirmation points if intermediate settings matter. Four corners do not establish what happens in between.'],
      ['Control nuisance variation', 'A **block** groups units sharing a condition that could change the response, such as the same ambient test session. Randomise condition order within blocks where feasible. Reset the enclosure between physical runs to avoid carrying over stored heat.\n\nIn a simulation with random inputs, **common random numbers** give both alternatives in a pair the same random inputs. Use fresh random inputs for each new pair, and analyse the differences within pairs.\n\nGive each physical source, such as the starting temperature, its own list of random numbers. Otherwise two alternatives can use the numbers in a different order and lose their match. Matching helps when both alternatives rise and fall together from pair to pair. Check that benefit in a small pilot.\n\nEstimate precision against the decision margin when choosing how many independent runs to collect. In a deterministic study, repeating an identical input yields the same output apart from implementation or environment effects. Add distinct input cases when the goal is coverage.'],
    ],
    example: ['Separate interaction from a fan main effect', 'Suppose the shut-vent excess is 6 K with the low fan and 4 K with the high fan. At full opening, values are 5 K and 1 K. Raising fan setting reduces excess by 6 − 4 = 2 K when shut and 5 − 1 = 4 K when open. The reduction differs by 4 − 2 = 2 K across vent settings. The fan change and vent opening interact in this synthetic example.\n\nOptional refresher: [Design a controlled comparison](#course/probability-statistics-data-analysis/randomised-experiments).'],
    practice: [
      ['Four settings each run on five independently prepared starts. Each run logs 601 samples. How many independent run endpoints are available if all starts are independent?', '4 × 5 = 20 endpoints. The 601 samples within each run are repeated observations of the same experimental unit.'],
      ['All low-fan trials happen in the morning and high-fan trials in the afternoon. What design change addresses time-of-day effects?', 'Run both settings in each time block, randomise ordering where feasible, and reset before each run. This allows a within-block comparison rather than making fan setting inseparable from time of day.'],
    ],
    takeaways: 'Count independent starts. Test combinations where a mechanism could interact. Match alternatives deliberately and preserve independence across replications.',
    check: {
      prompt: 'Which design can check directly whether the fan effect depends on vent position?',
      choices: ['Run all fan-setting and vent-position pairs with fresh starts.', 'Repeat both fan settings at one preselected vent position.', 'Compare each vent position with a different fixed fan setting.'],
      correct: 0,
      explanation: 'The four combinations let the analyst compare the fan effect at each vent position.',
    },
    sources: [
      factorial,
      { label: 'Glasserman and Yao · Some Guidelines and Guarantees for Common Random Numbers, pp. 884–885, 891', url: 'https://business.columbia.edu/sites/default/files-efs/pubfiles/4261/glasserman_yao_guidelines.pdf' },
      { label: 'Penn State Great Valley · SYSEN 532 Lesson 3, Output Analysis and Decision-Making', url: 'https://coursecompanion.gv.psu.edu/?page_id=4214' },
    ],
  }),
  lesson({
    id: 'sensitivity-analysis',
    title: 'Find what can change the decision',
    summary: 'Compare output responses over plausible input changes and identify conditions that could defeat the ranking.',
    outcome: 'Use a sensitivity result to decide which inputs or assumptions need better evidence.',
    minutes: 12,
    prerequisites: ['experimental-design'],
    intuition: 'Turning a tap a little changes a trickle by a little. With the mains valve wide open, the same small turn soaks your sleeves. How much one control matters can depend on another. A test with the low fan says the vent hardly matters. That may not hold with the high fan.',
    conceptFigures: { 'Ask how much the output changes': 'two-slopes', 'Read the conditional response': 'build-the-response', 'Prioritise a decision-relevant test': 'lead-and-shift' },
    lab: 'factorial',
    labOptions: { initialOpening: 0.5 },
    labPrompt: 'At the default half opening, compare what the high fan saves at the two vent positions. Increase the opening to 1.0. Which fan reduction changes, which stays the same, and by how much?',
    labModelNote: 'Interpolation follows the stated teaching model. It illustrates conditional sensitivity but warrants separate measurements for intermediate openings.',
    concepts: [
      ['Ask how much the output changes', '**Sensitivity analysis** studies how a result changes when its inputs or assumptions change. A local analysis changes one input near a stated setting and reports the change in output per change in input.\n\nA wider analysis considers plausible combinations across the operating envelope. Keep the region, units and fixed assumptions visible. A slope at one setting can conceal an interaction elsewhere.\n\nFor the fixed synthetic test surface, increasing vent opening reduces temperature excess by 1 K per unit opening at the low fan. At the high fan, the decrease is stronger when the interaction is positive.'],
      ['Read the conditional response', String.raw`The lab uses a simple response surface, an equation mapping settings to the endpoint.

$$
y=6\,\mathrm K-(2\,\mathrm K)F-(1\,\mathrm K)V-IFV
$$

Here $y$ is end excess in K, $F$ is a dimensionless indicator (0 for low fan, 1 for high fan), $V$ is dimensionless vent opening from 0 to 1 and $I$ is an interaction coefficient in K. At $I=2\,\mathrm K$, moving from shut to fully open reduces excess by 1 K with low fan and 3 K with high fan. The extra 2 K comes from the interaction term. The teaching equation assumes linear variation in opening within a setting and represents no measurement data.`],
      ['Prioritise a decision-relevant test', 'A large change in the result matters if the input that causes it can change by a realistic amount. A poorly known input can matter even with a modest slope if its range is wide. Compare each plausible shift with the gap between the alternatives. Ask whether it could change which one leads.\n\nUse wider joint exploration when inputs vary together or responses are curved. Exclude combinations that the equipment cannot achieve. Include plausible alternate mechanisms if the model form might change the chosen setting. Sensitivity tells you which assumptions deserve attention. It assigns no probabilities to those assumptions.'],
    ],
    example: ['Put sensitivity in the units of the decision', 'Assume opening can be in error by up to 0.10 of full opening and the interaction coefficient is 2 K. At high fan the endpoint sensitivity is −3 K per unit opening. An opening error of 0.10 can move the estimate by 0.30 K. With a 0.25 K lead over another option, investigate the opening and its dependence on the compared settings before using the lead to choose.'],
    practice: [
      ['At half opening and 2 K interaction, how much does switching from low fan to high fan reduce excess?', 'At half opening the reduction is 2 K + (2 K × 0.50) = 3 K. The opening-only term applies to both alternatives and cancels.'],
      ['A factor has negligible influence under baseline settings but a large influence in one corner. Which result belongs in the credibility report?', 'Record both and identify the conditions. If the corner is inside the intended envelope, it can determine whether the same evidence supports the whole use.'],
    ],
    takeaways: 'State what varied, what stayed fixed and where the output matters. Check sensitivity against plausible variation and the decision margin.',
    check: {
      prompt: 'Which result is most relevant when a nominal 0.25 K lead may change with vent opening?',
      choices: ['The highest count of successful runs across all studied settings.', 'The change in the lead over plausible openings for both alternatives.', 'The smallest error measured in the low-fan baseline alone.'],
      correct: 1,
      explanation: 'The decision depends on the lead. Varying plausible openings for both settings directly tests its robustness.',
    },
    sources: [factorial, nasa('§4.3.5 · Sensitivity Analysis, p. 33', 33)],
  }),
];
