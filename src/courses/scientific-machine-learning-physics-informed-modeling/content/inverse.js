import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const inverse = [
  reading({
    id: 'inverse-brief',
    title: 'What can a cooling trace tell us about the material?',
    summary: 'A cooling reading can help reveal a material property the station cannot observe directly.',
    outcome: 'Distinguish predicting a temperature from estimating an unknown property.',
    prerequisites: ['heat-baselines'],
    intuition: 'A doctor cannot see an infection directly, but a thermometer gives a clue. A cooling strip gives clues as well. You cannot see how well the material carries heat, but you can watch how fast it cools and work backwards.',
    concepts: [
      concept('Turn the question around', 'So far, you knew the material and predicted the temperature. This is the forward problem.\n\nNow turn it around. The probe reads 0.50 K after some time. Which material would give this reading? This is an inverse problem.\n\nParameter estimation is one way to solve it. Try several values of the unknown property, predict the reading for each, and keep the value with the smallest miss. Here the unknown property is the diffusivity.'),
      concept('Get a reading that separates candidates', 'At the start, all materials have the same temperature, so an early reading tells you nothing about the material. Later the curves spread out. Much later, all of them are close to zero again and the errors of the probe hide the difference.\n\nWhere and when you measure therefore matters as much as how well you measure. In a real mount, several paths for heat can produce similar readings. Then you need readings in more than one place.'),
    ],
    figureAfter: 'Turn the question around',
    conceptFigures: { 'Get a reading that separates candidates': 'best-moment' },
    sources: [sources.mit, sources.inverse],
  }),
  lesson({
    id: 'estimate-diffusivity',
    title: 'Recover diffusivity from a midpoint reading',
    summary: 'A midpoint reading reflects both the starting temperature and the amount of decay.',
    outcome: 'Fit one diffusivity, interpret sensitivity and recognise when the reading cannot identify it.',
    minutes: 22,
    prerequisites: ['inverse-brief', 'heat-baselines'],
    intuition: 'You find a cup of tea at 40 °C. How long has it been standing there? You can work it out if you know how hot it was at first and how fast such a cup cools. If you do not know how hot it was, one reading is not enough. The same trap appears when you estimate a material from a probe.',
    concepts: [
      concept('Undo the forward equation', math`In the middle of the strip, the excess falls along an exponential curve. The logarithm undoes an exponential. Divide the reading by the starting excess, take the natural logarithm and solve for the diffusivity.

$$
\alpha=-\frac{L^2}{\pi^2 t}\log(y/A).
$$

Here $\alpha$ is the diffusivity in m²/s, $L$ is the length of the strip in m and $t$ is the time in s. The reading is $y$ and the starting excess is $A$, both in K.

The formula needs a time after the start and a positive reading. If the reading is above the starting value, the diffusivity comes out negative. That is impossible, so either the reading or the model must be wrong.`),
      concept('Check whether the measurement constrains the property', 'Sensitivity is how much a reading changes when the property changes a little. At time zero it is zero. All diffusivities give the same reading, so the reading cannot tell them apart. Very late in the run it is almost zero again.\n\nThere is a second problem. Suppose that you do not know the starting excess either. A warmer start with faster cooling can give the same reading as a cooler start with slower cooling. One reading cannot separate the two stories.\n\nReadings at two different times can. Their ratio gives the rate of cooling, and then either reading gives the start. Two readings at time zero do not help. They give the starting excess, as their average, but nothing about the material.'),
      concept('Use uncertainty without hiding assumptions', 'Try many diffusivities. For each one, square the difference between the prediction and the reading, and draw the result as a curve. A narrow valley means that the reading picks out one value. A wide, flat valley means that many values fit almost equally well.\n\nThen move the reading by its likely error and repeat the fit. This shows how far the answer can move. It is a test of sensitivity, and not a confidence interval in the statistical sense.\n\nA physics-informed fit can adjust the profile and the property together. It needs enough separate information, and you should compare its result with this simple one.'),
    ],
    examples: [{ title: 'Fit the reading and test a perturbation', text: math`Use $L=1$ m, $t=0.70$ s, $y=0.50$ K and $A=1$ K. The numerator is $-\log(0.50)=0.69315$ and the time factor is $0.70\pi^2=6.9087$ s. Divide and include the squared length to get 0.100329 m²/s. Using 0.49 and 0.51 K instead gives estimates about 0.10325 and 0.09746 m²/s. These limits assume every other input and the model are exact.` }],
    questions: [practice('At time zero a probe reads 0.99 K. Which parameters can you estimate if both the amplitude and diffusivity are unknown?', 'The best starting amplitude is 0.99 K. All diffusivities give the same starting temperature for that amplitude, so diffusivity is unavailable. If 1 K were supplied as the known amplitude, all diffusivities would instead tie at 0.0001 K² squared mismatch.')],
    knowledgeCheck: knowledge('estimate-diffusivity', 'Which change helps identify both unknown initial amplitude and diffusivity in the one-mode model?', ['Fit two reliable readings at different known times', 'Repeat the same measured value in the loss twice', 'Add more diffusivity grid points at one time'], 0, 'A ratio at distinct times isolates the decay rate under the one-mode assumption. The amplitude then follows from either observation.'),
    figureAfter: 'Undo the forward equation',
    conceptFigures: { 'Check whether the measurement constrains the property': 'two-stories', 'Use uncertainty without hiding assumptions': 'reading-range' },
    lab: 'inverse-estimate',
    labPrompt: 'The lab opens with one reading at 0.70 s and finds 0.100 m²/s. Set Starting amplitude to Fit amplitude. Now many pairs fit equally well, and no estimate is given. Choose Two samples, and the estimate returns. Then move the observation time to 0 s. Only the starting excess can be found. Raise the noise bound to 0.04 K, and the fitted start is the average of the two readings.',
    labModelNote: 'The readings are made from the exact curve with a known error added. The lab searches diffusivities from 0.02 to 0.22 m²/s and starting values from 0.2 to 2 K.',
    sources: [sources.mit, sources.inverse],
  }),
  lesson({
    id: 'differentiate-the-solver',
    title: 'Find how a solver output changes with a parameter',
    summary: 'Changing diffusivity affects each time step and carries forward into the final prediction.',
    outcome: 'Check a gradient through numerical time steps against direct finite perturbations.',
    minutes: 18,
    prerequisites: ['derivative-bridge', 'estimate-diffusivity'],
    intuition: 'You turn the shower tap a little and wait to see what happens to the water. Then you turn it again. An engineer who must match a simulation to a reading does the same with a material property. It is quicker if the simulation itself says which way to turn, and how far.',
    concepts: [
      concept('Differentiate the calculation you run', 'A larger solver has no simple formula that you can turn around. But it is a chain of small steps, and you know how to find the slope of a chain.\n\nDifferentiable simulation applies this idea to a whole solver. Along with the state, it carries the sensitivity, which says how much the state would change if the property changed.\n\nIn this lesson the number of steps is fixed. Some solvers choose their own steps. If a tiny change of the property adds one more step, the result can jump, and the slope there is misleading.'),
      concept('Carry the two effects through an update', math`In one step, the height of the hump is multiplied by a factor just below 1. A larger diffusivity makes the factor smaller.

$$
a_{n+1}=(1-c\alpha)a_n.
$$

Here $a_n$ is the height in the middle in K after $n$ steps, and $\alpha$ is the diffusivity in m²/s. The number $c$, in s/m², depends on the step and the spacing of the grid.

The diffusivity affects the new height in two ways. The old height already depended on it, so the old sensitivity is carried on, multiplied by the same factor. The factor of this step depends on it as well, and that adds $-c a_n$.

The start does not depend on the diffusivity, so the sensitivity begins at zero.`),
      concept('Audit gradients as well as predictions', 'A gradient is another word for such a slope. Check it by running the solver twice, with the property a little lower and a little higher. The change in the result, divided by the change in the property, should agree with it.\n\nThis only shows that you have the right slope of your solver. The solver itself is an approximation. Use more and smaller steps to see whether its slope comes close to the slope of the real equation.\n\nReverse mode has to remember the state at every step, which can take a lot of memory. Some programs store only a few states and work out the others again. That saves memory and costs time.'),
    ],
    examples: [{ title: 'Two steps with a known gradient', text: 'For an illustrative factor c = 2 s/m², use α = 0.10 m²/s and an initial amplitude of 1 K. The factor is 0.8, the two-step amplitude is 0.64 K and its derivative is −2 × 2 × 0.8 = −3.2 K per (m²/s). Recompute at 0.09 and 0.11 m²/s: the answers are 0.6724 and 0.6084 K. Subtract lower-input output from higher-input output and divide by 0.02 m²/s to recover −3.2.' }],
    questions: [practice('Why can a centred perturbation give an unexpected gradient when the solver changes its time schedule midway?', 'The two outputs come from different discrete algorithms when their step schedules differ. The difference then includes the effect of changing the algorithm and may not estimate the derivative of a fixed discrete update.')],
    knowledgeCheck: knowledge('differentiate-the-solver', 'The differentiated solver passes a finite-perturbation check. What else tests the physical sensitivity?', ['The number of saved time steps in memory', 'The residual weight from another model', 'The sensitivity under refinement or an exact reference'], 2, 'Agreement with a perturbation checks the derivative of the current calculation. A reference or refinement tests whether that discrete derivative approaches the physical-model sensitivity.'),
    applications: 'Run the JAX two-step check in [Sources](#course/scientific-machine-learning-physics-informed-modeling/sources). Its automatic derivative and centred difference use the same fixed two updates.',
    figureAfter: 'Carry the two effects through an update',
    conceptFigures: { 'Differentiate the calculation you run': 'jump-in-steps', 'Audit gradients as well as predictions': 'refine-slope' },
    lab: 'step-sensitivity',
    labPrompt: 'Set Steps to 2 at 0.10 m²/s. The sensitivity is −3.2 K per m²/s, as in the worked example below, and the check from two extra runs agrees. Go up to 4 steps and it reaches −4.10. At 10 steps it is back to −2.68. By then little heat is left, so the material matters less.',
    labModelNote: 'This is one number, the height in the middle, with a fixed c of 2 s/m². Each step multiplies the height by 1 − 2α. The two extra runs use diffusivities 0.01 m²/s lower and higher. More steps here mean a longer time, and not a finer solver.',
    sources: [sources.diffSolver, sources.jax],
  }),
  lesson({
    id: 'assimilate-readings',
    title: 'Revise a forecast when a reading arrives',
    summary: 'A forecast and a sensor reading can disagree even when both are useful.',
    outcome: 'Combine one uncertain forecast and one uncertain reading in a scalar state update.',
    minutes: 16,
    prerequisites: ['estimate-diffusivity'],
    intuition: 'You think it is about 200 m to the station. A friend with a map says 150 m. You move your guess towards theirs, and you move further if you trust the map more. A program that follows a cooling strip does the same each time a reading arrives.',
    concepts: [
      concept('Update a state as time passes', 'Data assimilation keeps a running estimate of a system by combining a model with readings.\n\nIt works in a loop. The model makes a forecast from the last estimate. A reading arrives. The estimate moves part of the way towards the reading, and the next forecast starts from there.\n\nThe thing that is estimated here is the state, the present temperature. The material property stays fixed. That is the difference from the last two lessons.'),
      concept('Weight the mismatch with variances', math`How far should the estimate move? It depends on how certain each value is. We measure uncertainty with the variance, the square of the spread. The Kalman gain is the share of the gap to apply.

$$
K_g=\frac{P}{P+R},\qquad u_{\rm updated}=u_{\rm forecast}+K_g(y-u_{\rm forecast}).
$$

Here $P$ is the variance of the forecast and $R$ is the variance of the reading, both in K². The gain $K_g$ has no unit. The two estimates $u$ and the reading $y$ are in K.

If the forecast is uncertain, the gain is close to 1 and the estimate follows the reading. If the reading is uncertain, the gain is close to 0. After the update the variance is $(1-K_g)P$, which is smaller than before.

The formula assumes that both errors average out to zero and have nothing to do with each other.`),
      concept('Check what the instrument actually observes', 'One probe sees one place. To correct the rest of the strip, you need to know how an error at the probe goes together with errors elsewhere. The reading cannot tell you this. It has to come from the forecast.\n\nA sensor may also average over some length, or react slowly. An observation operator is the rule that turns the state of the model into what the sensor would show.\n\nWatch the corrections over time. If they always go in the same direction, something is biased. A larger gain does not repair that.'),
    ],
    examples: [{ title: 'Apply an update at the probe', text: 'Forecast 0.60 K with variance 0.04 K². Observe 0.50 K with variance 0.01 K². The gain is 0.04/(0.04 + 0.01) = 0.80. Apply 80% of −0.10 K, giving 0.52 K. The updated variance is (1 − 0.80) × 0.04 = 0.008 K².' }],
    questions: [practice('Keep the same reading and forecast but set the reading variance to 0.04 K². What is the updated state?', 'Equal variances give a gain of 0.5. Move halfway from 0.60 to 0.50 K, giving 0.55 K. The updated variance is 0.02 K² under the independence assumptions.')],
    knowledgeCheck: knowledge('assimilate-readings', 'The forecast varies from run to run and the sensor has a persistent offset. Which evidence would support using the scalar update as written?', ['The probes have equal displayed precision', 'The forecast and reading errors are unbiased and independent', 'The gain has been set to one for all readings'], 1, 'The scalar variance update assumes unbiased independent errors. A persistent offset violates the model and needs investigation or an explicit bias estimate.'),
    figureAfter: 'Weight the mismatch with variances',
    conceptFigures: { 'Update a state as time passes': 'forecast-cycle', 'Check what the instrument actually observes': 'one-probe' },
    lab: 'blend-forecast',
    labPrompt: 'Move to the start and then press Next reading a few times. The first forecast is 0.3 K too low, and the first reading corrects most of that, with a gain of 0.80. Later gains are small, because the forecast has become more certain. Now set the fixed offset of the sensor to 0.20 K. The estimate is pulled away from the truth, and the band does not get any wider.',
    labModelNote: 'The readings are the exact curve plus a fixed list of invented errors. The model has the right diffusivity, and only its starting value is wrong.',
    sources: [sources.kalman],
  }),
];
