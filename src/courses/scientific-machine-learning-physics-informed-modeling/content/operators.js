import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const operators = [
  reading({
    id: 'operator-brief',
    title: 'Predict from a new starting shape',
    summary: 'Two heating pulses can leave different starting profiles on the same strip.',
    outcome: 'Distinguish a rule for changes over time from a rule that maps one profile to another.',
    prerequisites: ['heat-model'],
    intuition: 'On the first start-up, heat is concentrated at the centre. On the next, the heating pattern has a hot patch off to one side.',
    concepts: [
      concept('Learn a rate and let a solver advance it', 'If some physical rates are uncertain, add a fitted rate term to an equation you already use. A numerical solver still moves the state through time. An oscillating mount gives a small case in which a learned acceleration can be checked against a known law.'),
      concept('Learn the effect on a whole input', 'A solution operator maps an input function to an output function. Our heat operator receives a whole starting temperature profile and supplies a whole later profile. The output changes even if the material and elapsed time stay fixed. A few known shapes make that distinction visible before considering larger neural models.'),
    ],
    sources: [sources.eth, sources.ode, sources.deep],
  }),
  lesson({
    id: 'neural-dynamics',
    title: 'Learn a rate and integrate it over time',
    summary: 'A small error in acceleration can accumulate as a solver advances the motion.',
    outcome: 'Compare a fitted rate, a physical baseline and an integrated trajectory.',
    minutes: 19,
    prerequisites: ['operator-brief', 'differentiate-the-solver'],
    intuition: 'A vibration sensor reads the instrument mount after a nudge. A fitted acceleration at sampled displacements looks accurate. Will it also predict the position a second later?',
    concepts: [
      concept('Describe the state and its rate', math`An ordinary differential equation (ODE) describes how a state evolves with one independent variable, here time. A state of displacement and velocity is enough for the simple oscillating mount. Its undamped reference uses

$$
\frac{dq}{dt}=v,\qquad \frac{dv}{dt}=-\omega^2q.
$$

Here $q$ is displacement in m, $v$ velocity in m/s, $t$ time in s and $\omega$ angular frequency in rad/s, with radians dimensionless. The second rate is acceleration in m/s². Velocity need not be zero just because the displacement passes through zero.`),
      concept('Choose where to put a neural network', 'A neural ordinary differential equation uses a neural network to supply part or all of the rate, with a solver integrating the result. A hybrid might keep the known relation between velocity and position and learn only an unknown damping or restoring force. A fully learned rate tries to fit the complete change. Either model can be fitted to sampled rates where available or to trajectories by differentiating a loss through the solve. A post-processing correction to the final output, by contrast, does not feed back into the next simulated state.'),
      concept('Evaluate the resulting motion', 'Rate error, integration error, drift and phase error can accumulate in predictions after many time steps, even when individual rate samples look good. Phase here means where the mount is in its oscillation cycle. Change the integrator or step size separately from changing the fitted rate, and compare motion at held-out starting states or amplitudes. Stiff dynamics, where fast and slow changes coexist, may still require a suitable stiff solver.'),
    ],
    examples: [{ title: 'Recover a restoring rate, then check the motion', text: 'Synthetic displacements −0.2, 0.1 and 0.3 m have accelerations 0.8, −0.4 and −1.2 m/s². All pairs give a ratio of −4 s⁻². A least-squares fit of one linear rate unit recovers that weight. With starting displacement 0.5 m, zero velocity and 0.01 s Euler steps, the runnable example gives −0.2122 m at 1 s. The exact 0.5 × cos(2) value is −0.2081 m. Here the rate is correct and the stepper still contributes error.' }],
    questions: [practice('A fitted oscillation gets the first half-cycle right, then arrives late at each peak. What comparisons could locate the problem?', 'Compare the known and learned rates over the same states. For each rate run the same numerical solver with reduced steps. A phase difference that remains after refinement suggests a rate-model error. A difference that shrinks shows part of the error came from integration.')],
    knowledgeCheck: knowledge('neural-dynamics', 'What does integrating a learned rate provide that a single rate prediction does not?', ['An updated state over elapsed time', 'Proof of matching energy', 'The exact reference trajectory'], 0, 'The solver accumulates the learned changes from an initial state. Test the resulting trajectory and physical invariants separately.'),
    applications: 'The [portable rate-fit example](#course/scientific-machine-learning-physics-informed-modeling/sources) trains one linear unit to make the exact rate check visible. A nonlinear rate network would replace that unit while retaining the time integration and validation.',
    sources: [sources.ode, sources.eth],
  }),
  lesson({
    id: 'heat-operator',
    title: 'Fit a map from one temperature profile to another',
    summary: 'A fitted map can predict a new cooling profile while the material and elapsed time stay fixed.',
    outcome: 'Use a fitted heat operator and detect failure on a mode absent from training.',
    minutes: 22,
    prerequisites: ['operator-brief', 'pod-surrogates', 'heat-baselines'],
    intuition: 'The same material experiences two heating pulses of different shapes. A profile-to-profile map can use the whole starting pattern, even when the time and diffusivity remain unchanged.',
    concepts: [
      concept('Train on more than one function', 'An operator maps a whole function to another. We supply sampled starting fields and targets at a fixed 0.25 s. It can help to begin with an interpretable reduced operator. A projection computes how much of each known sine mode is in a profile. The operator fits one gain per mode from the projected training input and output pairs.'),
      concept('Reuse a known physical structure', math`In the exact linear heat equation, every mode keeps its shape and evolves separately. For mode number $k$ the exact gain is

$$
g_k=\exp[-\alpha t(k\pi/L)^2].
$$

Here $g_k$ and $k$ are dimensionless, $\alpha$ is diffusivity in m²/s, $t$ is elapsed time in s and $L$ is strip length in m. Higher modes decay faster. The browser fit assumes separate gains. It uses eight seeded profiles and fits gains from their known input and output fields, rather than entering the exact factors as weights.`),
      concept('Probe a missing part of the input', 'The fit uses only modes one and two. A third mode can be present in a new sampled profile yet contribute nothing to its encoded coefficients. The ordinary numerical baseline still receives all the starting samples. In a nonlinear equation, modes can also interact, which this diagonal gain fit cannot represent. Test new profiles and physical parameters separately. The lab holds diffusivity and elapsed time fixed. In the runnable benchmark, all samples from each of the eight seeded starts stay in training. Two complete new profiles, (0.7, 0.1, 0) K and (0.7, 0.1, 0.8) K in sine coefficients, stay in testing. The first tests transfer to a new mix of known shapes. The second tests the effect of a shape absent from training.'),
    ],
    examples: [{ title: 'A change in shape at fixed diffusivity', text: 'With 0.10 m²/s, 0.25 s and 1 m, the fitted gains are about 0.781344 and 0.372708. An input with amounts 0.7 K and 0.1 K has output coefficients about 0.547 K and 0.0373 K. Adding 0.8 K in mode three changes the exact output by about 0.08683 K times its sine shape. The reduced fit misses it, giving about 0.05992 K full-field error on the 21-point grid. Multiply the third mode’s exact gain (about 0.108537) by the root mean square of its sampled sine shape (about 0.690066). The product gives about 0.074898 K of root mean square field error per kelvin of omitted third-mode amplitude. With no higher modes and the same fixed conditions, a 0.03 K gate corresponds to a third-mode amplitude magnitude of about 0.401 K. A 0.40 K input limit is a conservative prescreen for this fixture. The ordinary finite difference calculation gives about 0.000142 K error on the original start and 0.001245 K on the shifted start. Both methods hold the endpoint values at zero. The reduced fit agrees with the exact solution on the original start to arithmetic precision.' }],
    questions: [practice('Would a test profile made only of the two fitted modes prove that the operator works at 0.20 m²/s?', 'No. The gains came from pairs at 0.10 m²/s. The new diffusivity changes both exact gains. Supply diffusivity as an input to a model that has seen several regimes, or solve the new case and verify it directly.')],
    knowledgeCheck: knowledge('heat-operator', 'The omitted third mode is visible to the grid but disappears from the reduced prediction. Where does it disappear?', ['At the projection into two coefficients', 'At the analytic decay from the initial profile', 'At the numerical fixed end conditions'], 0, 'The third sine is perpendicular to the two stored shapes. Projection omits it, although it contributes to both reference outputs.'),
    lab: 'heat-operator',
    labPrompt: 'Compare the same initial profile in the exact, numerical and learned outputs. Increase the third mode from 0 to 0.8 K and observe which output misses it.',
    sources: [sources.heatPde, sources.deep, sources.pod],
  }),
  lesson({
    id: 'operator-architectures',
    title: 'Choose how a neural operator reads a field',
    summary: 'A grid of temperatures and a set of irregular probe readings call for different prediction interfaces.',
    outcome: 'Explain the input and output of DeepONet and a Fourier neural operator and choose a fair comparison.',
    minutes: 18,
    prerequisites: ['heat-operator', 'neural-surrogates'],
    intuition: 'One team needs predictions at a few irregular probe sites. Another needs a complete temperature map on a regular grid. Their input and output interfaces differ.',
    figureAfter: 'Mix spatial frequencies on a grid',
    concepts: [
      concept('Encode the input and query the output', 'A deep operator network (DeepONet) commonly uses a branch network to encode values of the input function at chosen sensor positions. Its trunk network encodes a requested output coordinate, such as position and time. Take the dot product of their equal-length outputs and add a bias to get the prediction. A new output position can be passed to the trunk. Changing the input sensor layout requires an encoding designed or trained for that change.'),
      concept('Mix spatial frequencies on a grid', 'A Fourier neural operator (FNO) often begins with an input field sampled on a regular grid. It represents each grid site with several numbers called channels. A spatial frequency describes how many cycles of a pattern fit over a given distance. A fast Fourier transform rewrites each channel as a combination of patterns with different spatial frequencies. A layer mixes selected frequency coefficients using learned weights. The inverse transform returns to the grid, where the layer also combines a local contribution and applies a nonlinear function. Repeating layers allows more interactions than the diagonal gain example.'),
      concept('Check sensors, grids and physical regimes independently', 'A model can accept a new query location or a new grid resolution and still miss small-scale physics. Aliasing occurs when samples are too sparse to distinguish two spatial frequencies. A Fourier grid representation can also mishandle nonperiodic boundaries unless the design treats them carefully. Compare both operator families and an ordinary solver on the same output sites, field norm, end constraints, held-out functions and physical parameters.'),
    ],
    examples: [{ title: 'Separate an output query from an input sensor', text: 'Suppose one DeepONet branch emits (2, 1) K and the trunk at an output probe emits (0.4, 0.1), dimensionless. With zero bias the dot product is 0.9 K. Querying another location changes the trunk. Changing the input heating shape at the same query changes the branch. A Fourier layer instead returns the transformed channels at all its current grid sites.' }],
    questions: [practice('An operator has small error on a finer test grid containing only the same smooth starts. What further test probes small-scale physics?', 'Use new profiles carrying shorter-wavelength structure, a reference that resolves it, and output samples fine enough to see it. Check local errors and the physical boundary as well as a field-average score.')],
    knowledgeCheck: knowledge('operator-architectures', 'What would directly stress the input encoding of a branch network trained with fixed probe locations?', ['Evaluate the trunk at another output position', 'Move several input probes before encoding', 'Report temperatures above a different reference after prediction'], 1, 'Sensor values are tied to their input positions. A trunk query asks for a different output location while leaving that encoding intact.'),
    sources: [sources.deep, sources.fourier, sources.eth, sources.deepxde],
  }),
  lesson({
    id: 'conserve-transport',
    title: 'Keep a learned transport update in balance',
    summary: 'An internal transfer should remove the same mass from one cell that it adds to the next.',
    outcome: 'Check conservation in a two-cell tracer calculation and locate missing flux accounting.',
    minutes: 17,
    prerequisites: ['heat-baselines', 'operator-architectures'],
    intuition: 'A closed water channel transfers dye between two cells. Its learned next-step model removes 1 g from the left cell and adds only 0.8 g on the right.',
    concepts: [
      concept('Audit the total before judging the local shape', 'Conservation means tracking a quantity that can change only through accounted sources, sinks or transfers. A flux is the rate at which material crosses a boundary. In a closed channel with no dye sources, the sum of dye mass over cells stays constant. In an open channel, the net boundary flux and sources explain any change. A balance on two cells tells you what has to cancel.'),
      concept('Design a shared transfer', math`Predict one mass transfer across the shared face and apply it with opposite signs.

$$
m'_1=m_1-F\Delta t,\qquad m'_2=m_2+F\Delta t.
$$

Here $m_1,m_2$ and $m'_1,m'_2$ are masses before and after the step in g. The signed flux $F$ is in g/s, positive from cell 1 to cell 2, and $\Delta t$ is in s. The sum stays constant because the same transfer appears twice with opposite signs. A solver can use the learned flux in the same bookkeeping as a physical flux.`),
      concept('Verify more than the total', 'A conservation-aware model may use an exact shared update or put a balance penalty in a training loss. A penalty can reduce observed imbalance, and an exact construction removes that particular kind of imbalance. Neither determines whether dye travels at the right rate or stays nonnegative. Test cell values, integrated mass and boundary and source accounting independently, including repeated steps.'),
    ],
    examples: [{ title: 'Same exchange at the two sides of a face', text: 'Start with 6 g and 2 g. With 2 g/s for 0.5 s, the transfer is 1 g. The next masses are 5 g and 3 g, still 8 g total. If the model independently outputs 5 g and 2.8 g, the 0.2 g deficit needs explanation. A 7 g transfer would conserve total mass but leave −1 g in the first cell, so positivity needs its own check.' }],
    questions: [practice('An additional 0.4 g enters the channel from outside during the step. What is the expected total?', 'The net internal transfer cancels. Total mass should be the old total plus external input, giving 8.4 g if none leaves and there are no sinks.')],
    knowledgeCheck: knowledge('conserve-transport', 'Which result supports the claim that a closed-channel model gets local transport right?', ['The total dye stays constant at every step', 'All cell masses remain nonnegative', 'Cell-by-cell movement agrees with a suitable reference'], 2, 'Balance and positivity are separate checks. A conserved and nonnegative solution could still carry dye to the wrong place or at the wrong rate.'),
    sources: [sources.conservation],
  }),
];
