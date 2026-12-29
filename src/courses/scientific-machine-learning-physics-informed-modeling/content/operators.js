import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const operators = [
  reading({
    id: 'operator-brief',
    title: 'Predict from a new starting shape',
    summary: 'Two heating pulses can leave different starting profiles on the same strip.',
    outcome: 'Distinguish a rule for changes over time from a rule that maps one profile to another.',
    prerequisites: ['heat-model'],
    intuition: 'A weather app can tell you two things. One is how fast the temperature is falling now. The other is the whole map for tomorrow. Learned models of physical systems come in the same two kinds. One learns a rate of change, and the other learns to turn one whole picture into the next.',
    concepts: [
      concept('Learn a rate and let a solver advance it', 'Sometimes you know most of a law, but one part of the rate is uncertain. A model can learn that part from data. An ordinary solver then moves the state forward in small steps.\n\nThe next lesson does this for a mount that swings back and forth. The true law is known there, so you can check the learned rate against it.'),
      concept('Learn the effect on a whole input', 'Suppose that the heater leaves a hump in the middle one day and a hot patch on one side the next day. The material and the waiting time are the same. The later profile is still different, because the start was different.\n\nA solution operator is a rule that takes a whole profile and returns a whole later profile. The word operator is used for a rule that acts on a whole curve, and not on a single number.\n\nWe start with a very simple one that you can inspect. After that you will meet the neural versions.'),
    ],
    figureAfter: 'Learn the effect on a whole input',
    conceptFigures: { 'Learn a rate and let a solver advance it': 'rate-and-step' },
    sources: [sources.eth, sources.ode, sources.deep],
  }),
  lesson({
    id: 'neural-dynamics',
    title: 'Learn a rate and integrate it over time',
    summary: 'A small error in acceleration can accumulate as a solver advances the motion.',
    outcome: 'Compare a fitted rate, a physical baseline and an integrated trajectory.',
    minutes: 19,
    prerequisites: ['operator-brief', 'differentiate-the-solver'],
    intuition: 'A clock that loses one second an hour looks perfect if you check it for a minute. After a month it is twelve minutes slow. A learned rate can have the same fault. It looks accurate at every moment, but its small error adds up over time.',
    concepts: [
      concept('Describe the state and its rate', math`The state is the set of numbers that you need in order to continue. For a swinging mount there are two: where it is and how fast it is moving. An ordinary differential equation (ODE) gives the rate of change of each.

$$
\frac{dq}{dt}=v,\qquad \frac{dv}{dt}=-\omega^2q.
$$

Here $q$ is the displacement from rest in m, $v$ is the velocity in m/s and $t$ is time in s. The angular frequency $\omega$, in rad/s, sets how quickly the mount swings.

The first equation says that velocity changes the position. The second says that the mount is always pulled back towards its rest position, and more strongly the further away it is. When the mount passes through rest, the pull is zero but the velocity is at its largest.`),
      concept('Choose where to put a neural network', 'A neural ordinary differential equation uses a network for all or part of the rate. A solver then turns the rate into a motion.\n\nA hybrid keeps what you know. Velocity always changes position, so there is no need to learn that. The network learns only the unknown force.\n\nYou can train it on measured rates. Or you can train it on whole motions, by finding the slope of the loss through the solver.\n\nYou could also correct the final output instead. That is simpler, but the correction never enters the next step of the simulation.'),
      concept('Evaluate the resulting motion', 'Two kinds of error build up as the solver moves on. The learned rate may be a little wrong, and the solver itself makes an error in every step.\n\nThe result can be swings that are too large or too small, or peaks that come early or late. Being early or late is called a phase error.\n\nTo find the cause, change one thing at a time. If shorter steps remove the error, the solver was to blame. If the error stays, look at the rate.\n\nAlso test starts that were not used in training. Some systems contain very fast and very slow changes together. These are called stiff, and they need a special solver.'),
    ],
    examples: [{ title: 'Recover a restoring rate, then check the motion', text: 'Synthetic displacements −0.2, 0.1 and 0.3 m have accelerations 0.8, −0.4 and −1.2 m/s². All pairs give a ratio of −4 s⁻². A least-squares fit of one linear rate unit recovers that weight. With starting displacement 0.5 m, zero velocity and 0.01 s Euler steps, the runnable example gives −0.2122 m at 1 s. The exact 0.5 × cos(2) value is −0.2081 m. Here the rate is correct and the stepper still contributes error.' }],
    questions: [practice('A fitted oscillation gets the first half-cycle right, then arrives late at each peak. What comparisons could locate the problem?', 'Compare the known and learned rates over the same states. For each rate run the same numerical solver with reduced steps. A phase difference that remains after refinement suggests a rate-model error. A difference that shrinks shows part of the error came from integration.')],
    knowledgeCheck: knowledge('neural-dynamics', 'What does integrating a learned rate provide that a single rate prediction does not?', ['An updated state over elapsed time', 'Proof of matching energy', 'The exact reference trajectory'], 0, 'The solver accumulates the learned changes from an initial state. Test the resulting trajectory and physical invariants separately.'),
    applications: 'The [portable rate-fit example](#course/scientific-machine-learning-physics-informed-modeling/sources) trains one linear unit to make the exact rate check visible. A nonlinear rate network would replace that unit while retaining the time integration and validation.',
    figureAfter: 'Describe the state and its rate',
    conceptFigures: { 'Choose where to put a neural network': 'inside-or-after', 'Evaluate the resulting motion': 'late-peaks' },
    lab: 'rate-to-motion',
    labPrompt: 'The lab opens with the exact rate and Euler steps of 0.05 s. The swings still grow, from 0.50 to 0.80 m, so the solver is at fault. Choose Midpoint, and the motion follows the exact curve closely. Now set the error of the learned rate to −10%. The peaks arrive later and later. Shorten the time step to 0.01 s. This does not help, because now the rate is at fault.',
    labModelNote: 'The exact motion is 0.5 cos(2t) m, with no friction. Midpoint works out the rate a second time, half-way through each step.',
    sources: [sources.ode, sources.eth],
  }),
  lesson({
    id: 'heat-operator',
    title: 'Fit a map from one temperature profile to another',
    summary: 'A fitted map can predict a new cooling profile while the material and elapsed time stay fixed.',
    outcome: 'Use a fitted heat operator and detect failure on a mode absent from training.',
    minutes: 22,
    prerequisites: ['operator-brief', 'pod-surrogates', 'heat-baselines'],
    intuition: 'An interpreter who has only learned words about food can translate a menu perfectly. Given a contract, they skip the words that they do not know. A fitted map from one profile to another behaves in the same way. It handles the shapes that it has learned, and silently drops the rest.',
    concepts: [
      concept('Train on more than one function', 'We want a map that takes the profile at the start and returns the profile 0.25 s later. To learn it, the program needs pairs, each with a start and its later profile.\n\nIt does not work with all the temperatures at once. It first finds how much of each known sine shape is in the start. For each shape it then learns one number, the gain. The gain says how much of the shape is left after 0.25 s.\n\nThis is a very small operator, but you can see everything that it does.'),
      concept('Reuse a known physical structure', math`In the exact solution, every sine shape keeps its form and shrinks by itself. Shape number $k$ shrinks by the factor

$$
g_k=\exp[-\alpha t(k\pi/L)^2].
$$

Here $g_k$ is the gain and $k$ is the number of the shape, and neither has a unit. The diffusivity $\alpha$ is in m²/s, the time $t$ is in s and the length $L$ is in m. Shapes with more humps shrink much faster.

The fitted map borrows this structure, with one gain for each shape. But it is not given the formula. It works out its gains from eight example pairs.`),
      concept('Probe a missing part of the input', 'The map knows only the first two shapes. A new start may contain a third shape. The map cannot represent it, so it drops this part before it makes any prediction. The grid solver keeps it, because it uses all the temperatures.\n\nSo we test with two starts that were never used in training. One contains 0.7 K and 0.1 K of the two known shapes. This tests a new mixture. The other has 0.8 K of the third shape as well. This tests something that was missing from training.\n\nThe map is also tied to one diffusivity and one waiting time. And in some equations the shapes affect each other, which separate gains cannot describe.'),
    ],
    examples: [{ title: 'A change in shape at fixed diffusivity', text: 'With 0.10 m²/s, 0.25 s and 1 m, the fitted gains are about 0.781344 and 0.372708. An input with amounts 0.7 K and 0.1 K has output coefficients about 0.547 K and 0.0373 K. Adding 0.8 K in mode three changes the exact output by about 0.08683 K times its sine shape. The reduced fit misses it, giving about 0.05992 K full-field error on the 21-point grid. Multiply the third mode’s exact gain (about 0.108537) by the root mean square of its sampled sine shape (about 0.690066). The product gives about 0.074898 K of root mean square field error per kelvin of omitted third-mode amplitude. With no higher modes and the same fixed conditions, a 0.03 K gate corresponds to a third-mode amplitude magnitude of about 0.401 K. A 0.40 K input limit is a conservative prescreen for this fixture. The ordinary finite difference calculation gives about 0.000142 K error on the original start and 0.001245 K on the shifted start. Both methods hold the endpoint values at zero. The reduced fit agrees with the exact solution on the original start to arithmetic precision.' }],
    questions: [practice('Would a test profile made only of the two fitted modes prove that the operator works at 0.20 m²/s?', 'No. The gains came from pairs at 0.10 m²/s. The new diffusivity changes both exact gains. Supply diffusivity as an input to a model that has seen several regimes, or solve the new case and verify it directly.')],
    knowledgeCheck: knowledge('heat-operator', 'The omitted third mode is visible to the grid but disappears from the reduced prediction. Where does it disappear?', ['At the projection into two coefficients', 'At the analytic decay from the initial profile', 'At the numerical fixed end conditions'], 0, 'The third sine is perpendicular to the two stored shapes. Projection omits it, although it contributes to both reference outputs.'),
    figureAfter: 'Train on more than one function',
    conceptFigures: { 'Reuse a known physical structure': 'gain-per-shape', 'Probe a missing part of the input': 'lost-shape' },
    lab: 'heat-operator',
    labPrompt: 'The lab opens with 0.8 K of the third shape. The fitted map misses it and is off by 0.060 K, while the grid solver is off by about 0.001 K. Lower the third shape to 0. The error of the map drops to zero. Now raise it slowly. At 0.4 K the error is just under 0.030 K, and at 0.5 K it is above.',
    labModelNote: 'Eight synthetic pairs at 0.10 m²/s and 0.25 s were used for training. The grid has 21 places.',
    sources: [sources.heatPde, sources.deep, sources.pod],
  }),
  lesson({
    id: 'operator-architectures',
    title: 'Choose how a neural operator reads a field',
    summary: 'A grid of temperatures and a set of irregular probe readings call for different prediction interfaces.',
    outcome: 'Explain the input and output of DeepONet and a Fourier neural operator and choose a fair comparison.',
    minutes: 18,
    prerequisites: ['heat-operator', 'neural-surrogates'],
    intuition: 'You can describe a song by its loudness at every moment, or by its notes. Both describe the same song, but some changes are far easier to make to the notes. Two well-known kinds of learned operator differ in this way. One reads a field at fixed places, and the other works with its “notes”.',
    concepts: [
      concept('Encode the input and query the output', 'A deep operator network (DeepONet) has two parts. The branch network reads the input curve at some fixed places, called sensors. The trunk network reads the place and time that you want to know about.\n\nEach part returns a short list of numbers, and the two lists have the same length. Multiply them in pairs and add the products. Then add one more learned number, called the bias. The result is the prediction.\n\nYou can ask about any new place, because the trunk takes care of it. You cannot simply move the sensors, because the branch has learned what each position means.'),
      concept('Mix spatial frequencies on a grid', 'A Fourier neural operator (FNO) reads the whole field on a regular grid. It can hold several numbers at each place. Each such set of values is called a channel.\n\nAny curve on the grid can be written as a sum of waves. The frequency of a wave says how often it repeats along the strip. A fast Fourier transform finds how much of each wave is present.\n\nThe layer multiplies the low frequencies by learned weights, drops the high ones and turns the result back into values on the grid. It adds a second, local contribution at each place. Then it bends the sum with a curved function.\n\nSeveral such layers in a row can describe effects that one gain per shape cannot.'),
      concept('Check sensors, grids and physical regimes independently', 'A model may accept a new place or a finer grid and still be wrong about fine detail.\n\nOne cause is aliasing. If the samples are too far apart, a fast wave looks exactly like a slower one. The information is lost before the model even starts.\n\nThe waves in a Fourier layer also repeat, so the two ends of the strip are treated as neighbours. Real ends need extra care.\n\nCompare both kinds with an ordinary solver. Use the same places, the same measure of error, and starts and materials that were kept out of training.'),
    ],
    examples: [{ title: 'Separate an output query from an input sensor', text: 'Suppose one DeepONet branch emits (2, 1) K and the trunk at an output probe emits (0.4, 0.1), dimensionless. With zero bias the dot product is 0.9 K. Querying another location changes the trunk. Changing the input heating shape at the same query changes the branch. A Fourier layer instead returns the transformed channels at all its current grid sites.' }],
    questions: [practice('An operator has small error on a finer test grid containing only the same smooth starts. What further test probes small-scale physics?', 'Use new profiles carrying shorter-wavelength structure, a reference that resolves it, and output samples fine enough to see it. Check local errors and the physical boundary as well as a field-average score.')],
    knowledgeCheck: knowledge('operator-architectures', 'What would directly stress the input encoding of a branch network trained with fixed probe locations?', ['Evaluate the trunk at another output position', 'Move several input probes before encoding', 'Report temperatures above a different reference after prediction'], 1, 'Sensor values are tied to their input positions. A trunk query asks for a different output location while leaving that encoding intact.'),
    figureAfter: 'Mix spatial frequencies on a grid',
    conceptFigures: { 'Encode the input and query the output': 'branch-and-trunk', 'Check sensors, grids and physical regimes independently': 'false-slow-wave' },
    lab: 'keep-frequencies',
    labPrompt: 'The input contains frequencies 1, 3 and 9. The layer opens with 0 to 3 kept, and the fast ripple is missing. The error is 0.247. Raise the limit to 9 and the error becomes 0. Now switch to 16 samples. The ripple appears at frequency 7, where the input has nothing. Keeping more frequencies no longer helps.',
    labModelNote: 'Every kept frequency passes unchanged here. A trained layer would also multiply each one by a learned weight. The input is synthetic and repeats at its ends.',
    sources: [sources.deep, sources.fourier, sources.eth, sources.deepxde],
  }),
  lesson({
    id: 'conserve-transport',
    title: 'Keep a learned transport update in balance',
    summary: 'An internal transfer should remove the same mass from one cell that it adds to the next.',
    outcome: 'Check conservation in a two-cell tracer calculation and locate missing flux accounting.',
    minutes: 17,
    prerequisites: ['heat-baselines', 'operator-architectures'],
    intuition: 'You move 10 euros from one account to another. The first account shows 10 euros less, and the second shows only 8 euros more. You would call the bank at once. A learned model of dye in water can make the same mistake, and it needs the same kind of check.',
    concepts: [
      concept('Audit the total before judging the local shape', 'Some quantities cannot appear or disappear. They can only move, or enter and leave through known places. We say that they are conserved. The mass of dye in a closed channel is one example.\n\nDivide the channel into cells and add up the dye in all of them. In a closed channel, this total must stay the same in every step. In an open channel, any change must equal what came in minus what went out.\n\nThe amount that crosses a face between two cells each second is called the flux.'),
      concept('Design a shared transfer', math`The safest repair is in the design. Do not predict the new mass of each cell separately. Predict one transfer for the face between them, and use it twice.

$$
m'_1=m_1-F\Delta t,\qquad m'_2=m_2+F\Delta t.
$$

Here $m_1$ and $m_2$ are the masses before the step in g, and $m'_1$ and $m'_2$ are the masses after it. The flux $F$ is in g/s and counts as positive from cell 1 to cell 2. The step $\Delta t$ is in s.

What leaves one cell arrives in the other, so the total cannot change. This stays true even when the learned flux is wrong.`),
      concept('Verify more than the total', 'You can also put a penalty on lost dye into the loss. That makes the error smaller, but it does not remove it. The shared transfer removes it completely.\n\nNeither method shows that the dye moves at the right speed. The total can be perfect while the dye is in the wrong cell. A cell can even end up with less than nothing.\n\nSo check three things separately: the total, that no cell is negative, and the value in each cell against a reference. Then check them again after many steps.'),
    ],
    examples: [{ title: 'Same exchange at the two sides of a face', text: 'Start with 6 g and 2 g. With 2 g/s for 0.5 s, the transfer is 1 g. The next masses are 5 g and 3 g, still 8 g total. If the model independently outputs 5 g and 2.8 g, the 0.2 g deficit needs explanation. A 7 g transfer would conserve total mass but leave −1 g in the first cell, so positivity needs its own check.' }],
    questions: [practice('An additional 0.4 g enters the channel from outside during the step. What is the expected total?', 'The net internal transfer cancels. Total mass should be the old total plus external input, giving 8.4 g if none leaves and there are no sinks.')],
    knowledgeCheck: knowledge('conserve-transport', 'Which result supports the claim that a closed-channel model gets local transport right?', ['The total dye stays constant at every step', 'All cell masses remain nonnegative', 'Cell-by-cell movement agrees with a suitable reference'], 2, 'Balance and positivity are separate checks. A conserved and nonnegative solution could still carry dye to the wrong place or at the wrong rate.'),
    figureAfter: 'Audit the total before judging the local shape',
    conceptFigures: { 'Design a shared transfer': 'one-number-twice', 'Verify more than the total': 'total-is-not-enough' },
    lab: 'shared-transfer',
    labPrompt: 'Press Play. Half of each cell moves on in every step, and the total stays at 8.00 g. Set Missing on the receiving side to 20%, and the total falls with every step. Set it back to 0%, raise the share to 1.2 and press 1 step. The total is 8.00 g again, but the cell that started with 6 g is now at −1.20 g. The total alone did not show this.',
    labModelNote: 'The channel is closed, and nothing leaves the last cell. The share is a simple made-up rule in place of a learned one.',
    sources: [sources.conservation],
  }),
];
