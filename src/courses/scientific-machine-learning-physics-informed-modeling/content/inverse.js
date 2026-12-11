import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const inverse = [
  reading({
    id: 'inverse-brief',
    title: 'What can a cooling trace tell us about the material?',
    summary: 'A cooling reading can help reveal a material property the station cannot observe directly.',
    outcome: 'Distinguish predicting a temperature from estimating an unknown property.',
    prerequisites: ['heat-baselines'],
    intuition: 'The station knows the starting shape and the middle probe reads 0.50 K after cooling. The team suspects its strip material differs from the design sheet.',
    concepts: [
      concept('Turn the question around', 'The forward problem predicts temperatures given a material property and known conditions. An inverse problem asks what property could have produced the readings. Parameter estimation compares predictions under candidate properties and uses their mismatch to select a value. Diffusivity is the property we estimate here.'),
      concept('Get a reading that separates candidates', 'Every candidate produces the same starting temperature. At a later time, strips of different diffusivities cool at different rates. In a more complex mount, several heat pathways may cause similar sensor readings. Choosing where and when to measure can help tell them apart.'),
    ],
    sources: [sources.mit, sources.inverse],
  }),
  lesson({
    id: 'estimate-diffusivity',
    title: 'Recover diffusivity from a midpoint reading',
    summary: 'A midpoint reading reflects both the starting temperature and the amount of decay.',
    outcome: 'Fit one diffusivity, interpret sensitivity and recognise when the reading cannot identify it.',
    minutes: 22,
    prerequisites: ['inverse-brief', 'heat-baselines'],
    intuition: 'A midday heating cycle leaves the usual 1 K starting excess. At the midpoint, a synthetic reading at 0.70 s is 0.50 K. Which diffusivity would make this happen?',
    concepts: [
      concept('Undo the forward equation', math`At the midpoint the sine factor is one. Divide the observation by the initial amplitude, take the natural logarithm and solve for diffusivity.

$$
\alpha=-\frac{L^2}{\pi^2 t}\log(y/A).
$$

Here $\alpha$ is diffusivity in m²/s, $L$ is strip length in m, $t$ is elapsed time in s, and $y$ and $A$ are measured and initial midpoint excess in K. The inversion requires $t>0$ and $y/A>0$. A measured value higher than the initial value implies a negative result, which fails this physical model. A bounded fit can report a limit instead, together with its remaining mismatch.`),
      concept('Check whether the measurement constrains the property', 'Sensitivity is how much the output changes for a small change in the parameter. At time zero the predictions equal the starting amplitude for every diffusivity, so the loss is flat in diffusivity. A midpoint reading at that time can estimate the starting amplitude directly. If you take two readings at time zero, the best least squares amplitude is their average, limited to the allowed bounds. A reading very late can also be weak if every curve has decayed close to the noise floor. If initial amplitude is unknown too, one midpoint reading cannot separate an amplitude change from changed diffusivity. Add reliable measurements at multiple times or constrain the amplitude independently.'),
      concept('Use uncertainty without hiding assumptions', 'Sweep the admissible diffusivities and square the difference between prediction and observation. A broad low region allows many plausible properties. Perturb the reading within its stated error and repeat the fit. That gives a sensitivity study, not automatically a statistical confidence interval. A joint physics-informed fit can adjust both the field weights and a property, but it needs enough independent information and a check against the ordinary inverse result.'),
    ],
    examples: [{ title: 'Fit the reading and test a perturbation', text: math`Use $L=1$ m, $t=0.70$ s, $y=0.50$ K and $A=1$ K. The numerator is $-\log(0.50)=0.69315$ and the time factor is $0.70\pi^2=6.9087$ s. Divide and include the squared length to get 0.100329 m²/s. Using 0.49 and 0.51 K instead gives estimates about 0.10325 and 0.09746 m²/s. These limits assume every other input and the model are exact.` }],
    questions: [practice('At time zero a probe reads 0.99 K. Which parameters can you estimate if both the amplitude and diffusivity are unknown?', 'The best starting amplitude is 0.99 K, within the allowed 0.2–2 K bounds. All diffusivities give the same starting temperature for that amplitude, so diffusivity is unavailable. If 1 K were supplied as the known amplitude, all diffusivities would instead tie at 0.0001 K² squared mismatch.')],
    knowledgeCheck: knowledge('estimate-diffusivity', 'Which change helps identify both unknown initial amplitude and diffusivity in the one-mode model?', ['Fit two reliable readings at different known times', 'Repeat the same measured value in the loss twice', 'Add more diffusivity grid points at one time'], 0, 'A ratio at distinct times isolates the decay rate under the one-mode assumption. The amplitude then follows from either observation.'),
    lab: 'inverse-estimate',
    labPrompt: 'Choose Fit amplitude and Two samples. Move observation time from 0.70 s to zero. Inspect the two parameter readouts, then increase the noise bound and compare the fitted starting amplitude with the two time-zero readings.',
    sources: [sources.mit, sources.inverse],
  }),
  lesson({
    id: 'differentiate-the-solver',
    title: 'Find how a solver output changes with a parameter',
    summary: 'Changing diffusivity affects each time step and carries forward into the final prediction.',
    outcome: 'Check a gradient through numerical time steps against direct finite perturbations.',
    minutes: 18,
    prerequisites: ['derivative-bridge', 'estimate-diffusivity'],
    intuition: 'A larger heat solver has no simple inverse formula. The team needs the direction to move diffusivity so a simulated reading approaches the observed one.',
    concepts: [
      concept('Differentiate the calculation you run', 'Differentiable simulation lets us compute how outputs depend on inputs by applying derivatives through solver operations. The simulated intermediate state changes with the parameter, so each step passes its dependence into the next. Keep the step schedule fixed for this exercise. If an adaptive rule changes the step count, the executed calculation can change abruptly as parameters vary.'),
      concept('Carry the two effects through an update', math`A single spatial sine mode on a fixed grid shrinks by a factor that depends linearly on diffusivity. Write its scalar step as

$$
a_{n+1}=(1-c\alpha)a_n.
$$

Here $a_n$ is the midpoint amplitude in K at step $n$, $\alpha$ is diffusivity in m²/s and $c$ is a fixed factor in s/m² from step size and spacing. To differentiate the product, multiply the previous sensitivity by the decay factor, and add $-c a_n$ for the change in the factor itself. If the initial profile is prescribed independently of diffusivity, its starting sensitivity is zero.`),
      concept('Audit gradients as well as predictions', 'Compare with a centred finite perturbation where the calculation is smooth. A numerical gradient can be correct for the discrete solver and still differ from the derivative of the exact equation. Refine the solver and compare both. With many time steps, keeping all intermediate states for reverse differentiation can cost memory. Recomputing some states or integrating a separate sensitivity equation changes that cost and must be verified too.'),
    ],
    examples: [{ title: 'Two steps with a known gradient', text: 'For an illustrative factor c = 2 s/m², use α = 0.10 m²/s and an initial amplitude of 1 K. The factor is 0.8, the two-step amplitude is 0.64 K and its derivative is −2 × 2 × 0.8 = −3.2 K per (m²/s). Recompute at 0.09 and 0.11 m²/s: the answers are 0.6724 and 0.6084 K. Subtract lower-input output from higher-input output and divide by 0.02 m²/s to recover −3.2.' }],
    questions: [practice('Why can a centred perturbation give an unexpected gradient when the solver changes its time schedule midway?', 'The two outputs come from different discrete algorithms when their step schedules differ. The difference then includes the effect of changing the algorithm and may not estimate the derivative of a fixed discrete update.')],
    knowledgeCheck: knowledge('differentiate-the-solver', 'The differentiated solver passes a finite-perturbation check. What else tests the physical sensitivity?', ['The number of saved time steps in memory', 'The residual weight from another model', 'The sensitivity under refinement or an exact reference'], 2, 'Agreement with a perturbation checks the derivative of the current calculation. A reference or refinement tests whether that discrete derivative approaches the physical-model sensitivity.'),
    applications: 'Run the JAX two-step check in [Sources](#course/scientific-machine-learning-physics-informed-modeling/sources). Its automatic derivative and centred difference use the same fixed two updates.',
    sources: [sources.diffSolver, sources.jax],
  }),
  lesson({
    id: 'assimilate-readings',
    title: 'Revise a forecast when a reading arrives',
    summary: 'A forecast and a sensor reading can disagree even when both are useful.',
    outcome: 'Combine one uncertain forecast and one uncertain reading in a scalar state update.',
    minutes: 16,
    prerequisites: ['estimate-diffusivity'],
    intuition: 'A live forecast says the probe should be at 0.60 K and the latest observation says 0.50 K. How far should the system move toward the observation?',
    concepts: [
      concept('Update a state as time passes', 'Data assimilation combines a forecast with observations to estimate the state of a system, such as its current temperatures. In this simplified example the material parameter is already fixed. The model makes a forecast, we update it when the reading arrives, and the updated state supplies the next forecast. This is a different output from estimating a fixed diffusivity from a batch of times.'),
      concept('Weight the mismatch with variances', math`Variance is the squared spread around an estimate. For a scalar unbiased forecast and an independent direct observation with Gaussian errors, the Kalman gain gives the fraction of their mismatch to apply.

$$
K_g=\frac{P}{P+R},\qquad u_{\rm updated}=u_{\rm forecast}+K_g(y-u_{\rm forecast}).
$$

Here $P$ is forecast error variance and $R$ is observation error variance, both in K². The gain $K_g$ is dimensionless. The state estimates and observed temperature $y$ are in K. The updated variance is $(1-K_g)P$. A small $R$ places more weight on the observation. Correlated errors and biased probes need a different model.`),
      concept('Check what the instrument actually observes', 'A single probe directly observes just one point. To use it to update a full field, the forecast must say how probe error and error elsewhere vary together. An observation operator maps the simulated state to what the sensor would read, potentially averaging nearby material or introducing lag. Repeated changes of the same sign can signal bias or a faulty forecast, rather than a need for a larger gain.'),
    ],
    examples: [{ title: 'Apply an update at the probe', text: 'Forecast 0.60 K with variance 0.04 K². Observe 0.50 K with variance 0.01 K². The gain is 0.04/(0.04 + 0.01) = 0.80. Apply 80% of −0.10 K, giving 0.52 K. The updated variance is (1 − 0.80) × 0.04 = 0.008 K².' }],
    questions: [practice('Keep the same reading and forecast but set the reading variance to 0.04 K². What is the updated state?', 'Equal variances give a gain of 0.5. Move halfway from 0.60 to 0.50 K, giving 0.55 K. The updated variance is 0.02 K² under the independence assumptions.')],
    knowledgeCheck: knowledge('assimilate-readings', 'The forecast varies from run to run and the sensor has a persistent offset. Which evidence would support using the scalar update as written?', ['The probes have equal displayed precision', 'The forecast and reading errors are unbiased and independent', 'The gain has been set to one for all readings'], 1, 'The scalar variance update assumes unbiased independent errors. A persistent offset violates the model and needs investigation or an explicit bias estimate.'),
    sources: [sources.kalman],
  }),
];
