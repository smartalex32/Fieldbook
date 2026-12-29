import { lesson, nasa } from './lesson.js';

export const scopeLessons = [
  lesson({
    id: 'intended-use',
    title: 'Define the intended use',
    summary: 'Say who will use the model, what choice it will inform, and under which conditions.',
    outcome: 'Write a use statement naming the decision maker, alternatives, quantity, envelope and permitted influence.',
    minutes: 11,
    prerequisites: [],
    intuition: 'A street map is fine for driving across town and useless for digging up a water pipe. The map has not changed, only the job. A simulation is the same. A town’s greenhouse team wants a model to say which of two ventilation settings to try first. Before asking whether the model is good, they must say what it is for.',
    figureAfter: 'Three different questions',
    conceptFigures: { 'Start with the choice': ['two-settings', 'temperature-excess'], 'Draw the operating envelope': 'operating-envelope' },
    concepts: [
      ['Start with the choice', 'A simulation is an execution of a model, a simplified representation of a system. **Intended use** describes the decision for which someone plans to use its results. “Model the greenhouse” gives an analyst no way to tell how much detail is enough. “Choose which setting to try first on the bench rig after heater shutoff” identifies who acts and what they can do with the answer.\n\nStart the use statement with the decision maker, the alternatives and the output. Here the output is air temperature above ambient, called temperature excess, 600 s after shutoff. A smaller excess means faster cooling in this particular trial.'],
      ['Draw the operating envelope', 'The **operating envelope** states the conditions covered by the claim. For the bench rig, start between 8 and 12 K above ambient, with fixed vent positions within each run and a nearly constant **ambient** temperature, which means the temperature of the surrounding air. A difference of 1 K has the same size as a difference of 1 °C. Specify when and where the output is measured, and how an operator will recognise conditions outside the envelope.\n\nA ranking used to pick the order of a supervised trial has limited influence. Using the same ranking to automate operation of a planted greenhouse gives it much greater influence and introduces additional mechanisms, such as solar heating.\n\nEvidence effort should reflect the consequences of a wrong result and how heavily the decision depends on it.'],
      ['Three different questions', '**Verification** checks whether the implementation and its calculations represent the specified model adequately. **Validation** evaluates how adequately the model represents the real system for the intended use. **Accreditation** is a designated authority’s decision to accept a model for a specific use. An organisation may call the third activity approval or acceptance.\n\nA verified calculation can still predict the wrong trend if it omits an important heat source. A validated bench comparison supports a recommendation to the supervisor, who owns the decision and its limits. Together, the evidence that justifies confidence in a particular result forms the basis for a **credibility** judgement.'],
    ],
    example: ['Scope one sentence', 'The bench supervisor will use the model to screen two fixed ventilation settings before a supervised 600 s cooldown trial on bench rig G1, starting 8–12 K above stable ambient with the heater off. Compare excess at 600 s and confirm the ranking in a supervised trial before authorising any operating change. This places the simulated result upstream of the physical test and names the conditions that make its ranking relevant.'],
    practice: [
      ['A colleague seeks approval to reuse a model for daytime operation in a planted greenhouse. How should the use statement describe the new decision?', 'Name what the greenhouse will use the model to decide, such as its contribution to direct control, and state how strongly the decision depends on the model.'],
      ['A colleague seeks approval to reuse a model for daytime operation in a planted greenhouse. What operating envelope should the updated use statement include?', 'Include planted conditions and daytime solar input. Earlier bench evidence can inform validation, but the new conditions need evidence within the stated envelope.'],
      ['A cooling calculation in code has the opposite sign from its specified formula. Which model assurance activity finds that discrepancy?', 'Verification, because it checks the implementation against the specified model.'],
      ['An authorised supervisor records a scoped model approval. Which model assurance activity does this represent?', 'Accreditation or organisational acceptance, because the authority records permission for a particular use.'],
    ],
    takeaways: 'Name the decision first. State the model’s influence and the conditions over which the evidence applies.',
    check: {
      prompt: 'Which statement puts a testable boundary around the greenhouse model’s use?',
      choices: ['Match greenhouse temperature whenever the model is run.', 'Rank two vent settings for a supervised bench cooldown from 8–12 K excess.', 'Demonstrate agreement with every reading the temperature sensor can produce.'],
      correct: 1,
      explanation: 'The statement identifies the choice, activity and initial temperature range. It gives the reviewer a basis for selecting relevant evidence.',
    },
    sources: [nasa('§1.1 · Purpose, p. 8', 8), nasa('Appendix D · Criticality Assessment, pp. 56–61', 56)],
  }),
  lesson({
    id: 'conceptual-validation',
    title: 'Validate the conceptual model',
    summary: 'Use system knowledge and independent observations to test assumptions before judging program output.',
    outcome: 'Identify a decision-relevant assumption, a referent and a condition that would challenge the assumption.',
    minutes: 12,
    prerequisites: ['intended-use'],
    intuition: 'Open a window on a hot day and the air by the window cools quickly. The far corner stays stuffy. One thermometer by the window would tell you the room is fine. A model that gives the whole bench rig a single temperature makes the same bet, so check it before trusting any result.',
    figureAfter: 'Define what the model represents',
    conceptFigures: { 'Look for a mechanism that could defeat the claim': 'warm-corner', 'Record the conditions for transfer': 'evidence-transfer' },
    lab: 'well-mixed',
    labPrompt: 'Start with the vent at 0.1 of full and read the gap at 600 s. Then open the vent one notch at a time. Find the first opening where the gap is within 0.50 K.',
    labModelNote: 'The rig is a synthetic model with two air zones. Its rates were chosen to give the 4.0 K and 5.2 K readings of the worked example, so treat the opening you find as an exercise, not a design value.',
    concepts: [
      ['Define what the model represents', 'A **conceptual model** states the system boundary, dominant processes, variables, assumptions and intended outputs before any program is considered. The bench rig includes the enclosure and air measured by a specified probe arrangement. It exchanges heat with the room and through a vent. After heater shutoff, the simplest representation treats the inside air as well mixed and ambient as stable.\n\n“Air temperature” is ambiguous if probes disagree. Decide whether the output represents a particular probe or a specified spatial average. If the choice at hand concerns cold corners, the one-temperature representation has a structural limitation. Record it before selecting an equation or comparing plots.'],
      ['Look for a mechanism that could defeat the claim', '**Conceptual model validation** examines whether the assumptions and mechanisms are adequate for the use. A **referent** is an external basis for comparison, such as a controlled bench measurement or a well-established physical relation. \n\nTalk through a typical run and an extreme run with someone who knows the equipment. Ask which mechanism could change the result enough to reverse the choice.\n\nOn the bench, vents can divert air past the probe without cooling the whole enclosure. A multi-probe reference run at the smallest intended opening can separate local cooling from enclosure-wide cooling.\n\nIf probes disagree persistently, either change the output definition and intended use or improve the representation and test it again.'],
      ['Record the conditions for transfer', 'Before relying on old evidence for a new use, explain which conditions and model features still match. Matching temperatures in a sheltered rig supports assumptions about that rig under tested conditions.\n\nA larger enclosure may have different circulation and sunlight patterns. An expert walk-through can explain why a mechanism matters, and independent data can show its size. Record what each kind of evidence covers, alongside unresolved assumptions.'],
    ],
    example: ['Challenge the well-mixed assumption', 'At 600 s, a centre probe reads 4.0 K above ambient and a sheltered corner reads 5.2 K above ambient. The gap is 5.2 K − 4.0 K = 1.2 K. If the review allows at most 0.5 K between probes for a whole-enclosure claim, that condition exceeds the allowance. Either limit the screening claim to a specified probe response or extend the model and independently test the spatial response.'],
    practice: [
      ['With the heater commanded off, excess rises from 9 to 10 K in the first 60 s. What should you check?', 'Check actual heater state and timing, probe lag, ambient change and stored heat in the enclosure. Under the intended simple cooling assumptions, a positive excess should fall. The observation raises questions about the test and the assumptions.'],
      ['Would a second program implementing the same one-temperature equations challenge the well-mixed assumption?', 'It can check the calculation. It shares the assumption, so use measurements at several locations to challenge the representation.'],
    ],
    takeaways: 'Use a representative run and a challenge case. Keep evidence tied to the mechanism and the quantity it tests.',
    check: {
      prompt: 'What evidence most directly challenges the well-mixed assumption?',
      choices: ['Agreement between implementations of the same cooling equations.', 'A finer time-step calculation for the centre probe response.', 'Simultaneous readings from centre and corner probes at low vent opening.'],
      correct: 2,
      explanation: 'The assumption concerns spatial differences. Measurements at both locations under a challenging condition can reveal them.',
    },
    sources: [nasa('§4.2.5 · Validation, p. 29', 29), nasa('Appendix E.3.4 · Conceptual and empirical validation, pp. 67–69', 67)],
  }),
];

export const verificationLessons = [
  lesson({
    id: 'software-verification',
    title: 'Verify software behaviour',
    summary: 'Check the program against an answer you can establish independently, then exercise limits and rules that should always hold.',
    outcome: 'Construct a small test set that detects distinct faults and says what evidence each test provides.',
    minutes: 12,
    prerequisites: ['conceptual-validation'],
    intuition: 'A kitchen scale can look perfectly normal and still read 50 g too high. You find out by weighing something you already know, such as a full bag of sugar. Software needs the same treatment. A cooling plot can look smooth while the value labelled 600 s comes from an earlier moment.',
    figureAfter: 'Check an independently known answer',
    conceptFigures: { 'Check a property over a range': 'both-fall', 'Use regression evidence with a purpose': 'saved-snapshot' },
    lab: 'find-the-fault',
    labPrompt: 'The program opens with a report that is one record early. See which check finds it. Switch the test case to 10, 10, 10 K and look again. Then return to the first case and try the other faults.',
    labModelNote: 'The program is a small stand-in with one fault at a time. Real programs can hold several faults that partly cancel.',
    concepts: [
      ['Check an independently known answer', '**Code verification** evaluates whether the algorithms were implemented as specified. Start with a **test oracle**, an independent source of expected behaviour. Hand-calculate a small case, compare against a known exact solution or trace a simple event sequence.\n\nIf the test calculates its expected result with the production function, a shared defect can pass both sides.\n\nCheck each boundary where the meaning of data changes. The bench model has inputs, a **solver** (the part that calculates the temperatures) and a report. A configuration may store minutes while the solver expects seconds. Even when solver outputs are right, a reporting test should check the time, sign and units on the selected sample.'],
      ['Check a property over a range', 'An **invariant** is a property that should hold throughout a specified run. A forward Euler cooling step takes the cooling rate at the start of the step and keeps it for the whole step. The next lesson works through one.\n\nFor positive temperature excess, constant ambient and a step shorter than the reciprocal cooling rate, each step must decrease excess while keeping it positive. Starting at zero excess should keep it exactly zero in this simple model.\n\nProperties can catch sign reversals, values wrongly cut off at a limit, or bad jumps across many inputs. A plausible property leaves room for wrong answers. A rate twice as large could still produce a smooth decrease. Combine properties with checks that can distinguish numerical values.'],
      ['Use regression evidence with a purpose', 'A **regression test** checks whether an established behaviour changes unexpectedly after an edit. A result captured from an earlier run can detect a change, while its correctness depends on the original evidence.\n\nKeep tests tied to their expected behaviour and assumptions. Exercise end-to-end cases alongside small components. If the software uses random numbers, fix them when you trace one run. Use many fresh runs when you check how results spread.'],
    ],
    example: ['Catch a timestamp bug', 'Specify a simple trace at 0, 300 and 600 s with temperature excesses 10, 5 and 2.5 K. The reporting path must select 2.5 K at 600 s. An implementation returning 5 K selects the 300 s record even though the values are monotone and all three solver numbers appear in the trace. This small, fixed set of test data is called a **fixture**. It checks the selection rule independently of the solver.'],
    practice: [
      ['A reviewer changes the fixture to 10, 10, 10 K. Why is it weaker for this fault?', 'The values at 300 and 600 s are now identical. An index error can return the expected value. Keep distinct records and assert both the selected timestamp and excess.'],
      ['A time step is deliberately chosen above the reciprocal cooling rate. Can you still require monotone positive excess for the explicit update?', 'The specified positivity condition no longer holds. Test that the program rejects the unsupported setting if required, and test the update separately within its supported range.'],
    ],
    takeaways: 'Use independent values for correctness, invariants for broad coverage, and regressions to reveal unplanned changes.',
    check: {
      prompt: 'Which design can detect a shared unit-conversion fault in both the solve and report path?',
      choices: ['Compare the current script with its own most recent output.', 'Compare an end-to-end case with a trace computed independently in seconds.', 'Compare the number of solver calls made by two runs with the same input.'],
      correct: 1,
      explanation: 'The independent trace provides expected times and quantities without depending on the potentially faulty conversion.',
    },
    sources: [nasa('§§4.2.3–4.2.4 · Verification, p. 28', 28), { label: 'NASA Glenn · Verification Assessment', url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/verassess.html' }],
  }),
  lesson({
    id: 'numerical-verification',
    title: 'Verify a numerical result',
    summary: 'Use smaller time steps to see how quickly the answer improves and whether the remaining error matters for the decision.',
    outcome: 'Calculate endpoint error and observed order, then select a tested resolution for a stated tolerance.',
    minutes: 15,
    prerequisites: ['software-verification'],
    intuition: 'Draw a circle with four straight lines and you get a square. Use eight, then sixteen, and it starts to look round. A stepped calculation follows a smooth cooling curve in the same way. The question is how many steps are enough for the decision.',
    conceptFigures: { 'Use an exact solution of the specified model': 'two-euler-steps', 'Measure convergence with a controlled change': 'halving-the-step', 'When the exact answer is unavailable': 'without-exact' },
    lab: 'convergence',
    labPrompt: 'Set the coarse count to five, then eight, to compare finest runs of 20 and 32 steps. Compare both errors with the 0.10 K budget. Explain why the 32-step baseline leaves more headroom.',
    labModelNote: 'The exact reference solves the same cooling equation. Every row ends at 600 s, so the comparison isolates the time discretisation under the lab assumptions.',
    concepts: [
      ['Use an exact solution of the specified model', String.raw`Start with 10 K above ambient and a cooling coefficient of $k=1/600$ s⁻¹. The rate of change in K/s is the current excess multiplied by $-k$. Forward Euler estimates the next state by holding this rate constant for one step and adding the resulting change.

| Start time (s) | Temperature excess (K) | Rate (K/s) | Step (s) | Estimated change (K) | Next excess (K) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 10.000 | −10/600 | 150 | −2.500 | 7.500 |
| 150 | 7.500 | −7.5/600 | 150 | −1.875 | 5.625 |

Recalculate the rate from 7.500 K at the second step. Four 150 s updates reach 600 s. Halving the step to 75 s takes eight updates to reach the same endpoint. Both runs start from the same state and use the same rate law.

The update below collects the two operations into one multiplier. The exact exponential solves the same rate equation with the rate changing continuously.

$$
T_{j+1}=(1-kh)T_j,\qquad T^*=T_0\exp(-kt_f)
$$

Here $T_j$ and $T_{j+1}$ are the computed excesses in K at indices $j$ and $j+1$, $T_0$ is the initial excess in K, $T^*$ is the exact end excess in K, $k$ is the cooling coefficient in s⁻¹, $h$ is the time step in s, and $t_f$ is the final time in s. The index $j$ is dimensionless. The example assumes constant ambient and constant $k$. Use an integer number of equal steps so all runs reach the same $t_f$.

Optional refresher: [Check the effect of the time step](#course/modeling-simulation/step-size).`],
      ['Measure convergence with a controlled change', String.raw`**Calculation verification** estimates numerical error in a particular solution. **Discretisation error** is the difference due to representing continuous evolution by discrete steps.\n\nHold the equation, parameters and final time fixed. If an exact answer is available, calculate the absolute error at each step size and compare the error ratios under successive halving.

$$
e_h=|T_j-T^*|,\qquad p=\frac{\log(e_h/e_{h/2})}{\log 2}
$$

Here $T_j$ is the numerical excess in K at the endpoint, $e_h$ and $e_{h/2}$ are errors in K at step sizes $h$ and $h/2$, and $p$ is dimensionless. For this smooth problem, forward Euler is first order in the regime where the leading error term dominates, so $p$ should approach 1. Both errors must be positive to use this calculation.`],
      ['When the exact answer is unavailable', 'Use three equally refined resolutions and check that the differences shrink and have consistent signs. If the main part of the error shrinks in proportion to some power of the step, the ratio of successive solution differences estimates the same order as the ratio of exact errors.\n\nWith halving and first-order behaviour, the last difference approximates the remaining fine-step error. Compare with even finer runs or an independent benchmark before treating that estimate as a guaranteed limit.\n\nOscillation, coarse steps, a kink at a switching event, solver tolerances or round-off can defeat this estimate. A stable numerical result establishes accuracy for the stated equations and resolution. The physical assumptions still require their own evidence.'],
    ],
    example: ['Budget 0.10 K at the endpoint', `At 600 s, the exact end excess is 10 K × exp(−1) = 3.6788 K. Repeat the updates above to the endpoint and subtract each result from that reference.

| Updates | Step (s) | Computed excess (K) | Absolute error (K) |
| ---: | ---: | ---: | ---: |
| 4 | 150 | 3.1641 | 0.5147 |
| 8 | 75 | 3.4361 | 0.2427 |
| 16 | 37.5 | 3.5607 | 0.1181 |
| 32 | 18.75 | 3.6206 | 0.0582 |

The first halving cuts error by a factor of 0.5147 ÷ 0.2427 ≈ 2.12. The observed order is log(2.12) ÷ log(2) ≈ 1.08. The next ratio is 0.2427 ÷ 0.1181 ≈ 2.05, giving order about 1.04. That trend supports first-order behavior here. Of the tested resolutions, 32 steps is the first within the 0.10 K numerical allowance for this case.`],
    practice: [
      ['A repeat uses 60 s as the endpoint with ten times smaller steps and obtains a different temperature. Can the difference estimate discretisation error at 600 s?', 'No. The two outputs refer to different times. Keep the terminal time at 600 s and change only step size for an estimate at that endpoint.'],
      ['Three successive halving runs give end excesses 3.40, 3.55 and 3.62 K. Estimate the observed order without an exact reference under a leading-power assumption.', 'The differences are 0.15 and 0.07 K. The estimated order is log(0.15/0.07) / log(2) ≈ 1.1. Both changes have the same sign and the estimate is near first order. Independent checks are still needed before treating a fine-step error estimate as a justified bound.'],
    ],
    takeaways: 'Refine against a fixed endpoint. Check the convergence pattern and compare error with a budget tied to the use.',
    check: {
      prompt: 'A correct step routine passes its unit tests, but the tested endpoint still changes by 0.24 K after refining. The numerical allowance is 0.10 K. What evidence should the analyst seek?',
      choices: ['A more precise assessment of endpoint error at a finer resolution.', 'Another plot with a narrower vertical axis around the coarse result.', 'A replacement validation margin based on the first coarse output.'],
      correct: 0,
      explanation: 'Unit tests support the implementation. A refinement study for this endpoint addresses the size of its numerical error.',
    },
    sources: [
      { label: 'Jeffrey R. Chasnov · Numerical Methods §7.2.1, Euler Method', url: 'https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_%28Chasnov%29/07%3A_Ordinary_Differential_Equations/7.02%3A_Numerical_Methods_-_Initial_Value_Problem' },
      { label: 'NASA Glenn · Examining Spatial (Grid) Convergence, order and asymptotic range', url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html' },
    ],
  }),
];
