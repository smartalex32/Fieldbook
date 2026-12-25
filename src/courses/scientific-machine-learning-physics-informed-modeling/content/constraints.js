import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const constraints = [
  reading({
    id: 'constraints-brief',
    title: 'Give the fit a physical rule',
    summary: 'A curve that fits a probe reading can still miss the starting temperature or warm a fixed end.',
    outcome: 'Distinguish checks at the start, at the mounts and inside the material.',
    prerequisites: ['heat-model'],
    intuition: 'Join three dots with a smooth line and you can draw many different curves. Now add a rule, for example that the curve may only go down. Most of those curves are no longer allowed. A physical law helps a fitted model in the same way. It fills the gaps between a few readings with something sensible.',
    concepts: [
      concept('Ask a different question in each place', 'You can check a prediction for the strip in three places. Each place has its own question.\n\nAt the start, the initial condition gives the whole warm profile. Does the prediction begin there?\n\nAt the two ends, the boundary condition holds the excess at 0 K. Does the prediction stay there?\n\nInside the strip, the heat equation links the rate of change to the curvature. Work out both sides of the equation from the prediction and subtract them. The difference is the equation residual. It is zero where the prediction obeys the law.'),
      concept('Use the rule to guide a fit', 'A physics-informed neural network is a network that learns from a physical law as well as from readings. Breaking the law adds to its loss. A known condition can also be built into the way it makes its output.\n\nThe drawing shows a small network and a simple law for the middle of the strip. The rate of change is −k times the temperature, and k is about 0.99 per second. You can train the same network yourself. Open [the network lab](#course/scientific-machine-learning-physics-informed-modeling/neural-surrogates) again and choose Both or Cooling rule.\n\nThe next lessons use simpler curves for the whole strip, so that you can see exactly what the fit changes.'),
    ],
    figureAfter: 'Ask a different question in each place',
    conceptFigures: { 'Use the rule to guide a fit': 'guided-fit' },
    sources: [sources.pinn, sources.eth],
  }),
  lesson({
    id: 'derivative-bridge',
    title: 'Follow a derivative through a calculation',
    summary: 'A temperature prediction changes as position or time moves through each operation in the model.',
    outcome: 'Trace a derivative through a model and distinguish it from a finite difference.',
    minutes: 13,
    prerequisites: ['constraints-brief', 'heat-model'],
    intuition: 'Turn the pedals of a bicycle a little faster and the chain moves faster. The back wheel then turns faster again. To know how much the pedals change your speed, you multiply the effect of each link. A computer finds the slope of a long calculation in the same way, one link at a time.',
    concepts: [
      concept('Break the curve into simple operations', math`To check the heat equation, we need slopes of the prediction. The prediction is a chain of simple operations, so we can find its slope link by link.

Take $a=2t$ and then $f=a^2$. A small rise in $t$ makes $a$ rise twice as much. The rise in $a$ then makes $f$ rise by $2a$ times as much. At $t=0.5$ we have $a=1$. The chain rule multiplies the two slopes.

$$
\frac{df}{dt}=\frac{df}{da}\frac{da}{dt}=(2a)(2)=4.
$$

Here $t$ is the input, $a$ is the value in between and $f$ is the output. In this example none of them has a unit. In the heat equation the slopes have units, such as K/s.`),
      concept('Carry the slope in either direction', 'Automatic differentiation (AD) applies the chain rule to every operation that a program carries out. You do not have to work out the formula yourself.\n\nForward mode starts at one input and carries its effect forward to the output. Reverse mode starts at one output and sends the shares back to every input. Where two paths meet, it adds them.\n\nTraining has one output, the loss, and many weights. One reverse pass gives the slope for all the weights, so training uses reverse mode.\n\nCurvature is the slope of a slope. To get it, the program applies the same method twice. That only helps if the prediction really is curved.'),
      concept('Check what the program actually computes', 'There is a second way to get a slope. Work out the output at two nearby inputs, subtract, and divide by the distance. This is a finite difference.\n\nIf the inputs are far apart, the curve bends between them and the estimate is off. This is called truncation error. If they are extremely close, their outputs agree in nearly all their digits. Rounding then spoils the result.\n\nAutomatic differentiation has neither problem. But it gives you the slope of the program as it is written. If the equation in the program is wrong, the slope is a correct slope of a wrong model.'),
      concept('Check a computed slope independently', 'For our example, take one input below 0.5 and one above it. At 0.49 the output is 0.9604, and at 0.51 it is 1.0404. The difference is 0.08, over a distance of 0.02, and the slope is 4. It agrees with the chain rule.\n\nBe careful where a function has a sharp bend. The slope is different on the two sides, and a line across the bend gives a value that is true on neither. Check each side by itself.'),
    ],
    examples: [{ title: 'Check a chain with two slopes', text: 'Take a = 3t and f = a³ at t = 1, where a = 3. The slope of a is 3. The slope of f with respect to a is 3a² = 27. The chain rule gives 27 × 3 = 81.\n\nCheck it with two nearby inputs. At t = 0.99, f is 26.1981, and at t = 1.01 it is 27.8181. The difference is 1.6200 over a distance of 0.02, which gives 81.00.' }],
    questions: [practice('Take a = 5t and f = 4a. How fast does f change with t, and how much does it rise if t rises by 0.1?', 'Multiply the two slopes: 4 × 5 = 20. If t rises by 0.1, then a rises by 0.5 and f rises by 2.')],
    knowledgeCheck: knowledge('derivative-bridge', 'A loss depends on 10,000 weights. Why does training use reverse mode?', ['One backward pass gives the slope for every weight', 'It needs no memory for the values in between', 'It removes all rounding errors'], 0, 'Reverse mode starts from the single loss and reaches every weight in one pass. It does have to keep the values in between, and it still rounds.'),
    figureAfter: 'Break the curve into simple operations',
    conceptFigures: { 'Carry the slope in either direction': 'two-directions', 'Check a computed slope independently': 'slope-at-a-bend' },
    lab: 'derivative-steps',
    labPrompt: 'At t = 0.5 with a step of 0.1, the two-point slope is 4.4 and the chain rule gives 4. Make the step smaller. The error falls until the step is 10⁻⁴ and then grows again. At 10⁻⁷ it is larger than at the start. Go back to 0.1 and choose Behind and ahead. The error almost disappears, because the two sides of this simple curve balance.',
    labModelNote: 'The lab works with 32-bit numbers, which keep about seven digits. Many neural networks use the same kind. With more digits, the error would start to grow at a smaller step.',
    sources: [sources.mit, sources.jax, sources.torch],
  }),
  lesson({
    id: 'residual-fit',
    title: 'Fit a curve to readings and the heat equation',
    summary: 'The cold zero field satisfies the heat equation even though the strip starts warm.',
    outcome: 'Interpret a weighted residual fit and check solution error separately.',
    minutes: 21,
    prerequisites: ['constraints-brief', 'derivative-bridge', 'heat-baselines'],
    intuition: 'A pupil hands in a blank page and says that there is not one spelling mistake on it. That is true, and it is worth nothing. A prediction of “no heat anywhere” gets a perfect score from the heat equation in the same way. This lesson shows which other checks you need.',
    concepts: [
      concept('Check the equation at sampled coordinates', math`Nobody can check the equation everywhere. Instead the program picks some places and times, called collocation points, and works out the residual at each.

$$
r(x,t)=\frac{\partial\hat u}{\partial t}-\alpha\frac{\partial^2\hat u}{\partial x^2}.
$$

Here $r$ is the residual in K/s and $\hat u$ is the predicted excess in K. Position $x$ is in m, time $t$ is in s and diffusivity $\alpha$ is in m²/s.

Now predict 0 K everywhere. The field never changes and never curves, so its residual is zero at every point. Yet after 0.50 s the true middle is still at 0.610 K.

The points can also be too far apart. The prediction may break the rule in a gap between them, and nobody notices.`),
      concept('Put losses on explicit scales', math`A physics-informed neural network (PINN) adds several misses into one loss: the readings, the equation, the start and the ends. These have different units. So each difference is first divided by a typical size, and then squared and averaged.

$$
J=J_{\rm data}+w_r J_{\rm eq}+w_i J_{\rm init}+w_b J_{\rm end}.
$$

Here $J$ is the total loss and has no unit. The four terms belong to the readings, the equation, the start and the ends. The numbers $w_r$, $w_i$ and $w_b$ are weights that you choose. They say how much each kind of miss counts. They are not the weights inside a network.

A larger weight makes one kind of miss more costly. The fit then reduces it and often accepts more of another kind.

The lab also adds a very small penalty for large coefficients, 10⁻⁸ times the sum of their squares. This keeps the calculation stable.`),
      concept('Fit a small family you can inspect', 'The lab does not use a network. It mixes three fixed shapes, and the amount of each can change with time. The best mixture comes from solving a small set of equations, so you get the answer at once. This is still a physics-informed fit.\n\nIt has one reading, 0.70 K at 0.50 s. We made that reading 0.09 K too high on purpose.\n\nThe lab gives you two separate checks. The residual is tested at 16 fresh places and times. The error at 0.50 s compares the whole profile with the exact one, and that profile includes the place of the reading. Look at both, because they answer different questions.'),
    ],
    examples: [{ title: 'What a reweighting actually changed', text: 'At weight 0 in the soft fit, the equation loss contributes zero to the weighted total, but the held-out interior root mean square residual is about 0.278 K/s. In the soft fit, increasing equation weight from 1 to 20 lowers the held-out interior root mean square residual from about 0.039 to 0.018 K/s. The initial-profile root mean square error rises from about 0.032 to 0.039 K. Record both changes. The direction can vary with scales, model capacity and data.' }],
    questions: [practice('A run gives 0.008 K/s residual and 0.12 K field error. Can you report that it is accurate within 0.008 K?', 'No. The residual measures mismatch of derivatives in K/s. The field error measures mismatch of temperatures in K. Check the initial and boundary data, the independent reference and how densely both were evaluated.')],
    knowledgeCheck: knowledge('residual-fit', 'Which pair of checks catches the cold zero field in this cooling problem?', ['Residual at two more interior points', 'Residual near each mounting end', 'Starting profile error and reference field error'], 2, 'The field satisfies the interior equation and fixed zero endpoints but starts from the wrong temperature distribution.'),
    figureAfter: 'Put losses on explicit scales',
    conceptFigures: { 'Check the equation at sampled coordinates': 'cold-field', 'Fit a small family you can inspect': 'trial-shapes' },
    lab: 'constraint-fit',
    labPrompt: 'Set the equation weight to 0. The equation loss is about 0.053, but after weighting it adds 0 to the total, so the fit ignores it. The residual at the 16 fresh points is 0.278 K/s. At weight 1 the residual falls to 0.039 K/s, and at weight 20 to 0.018 K/s. The error of the starting profile rises from 0.032 to 0.039 K between those two. Then choose the Zero field. It has no residual at all, but its error is 0.421 K.',
    labModelNote: 'The fit uses polynomials in time and three fixed shapes, and its slopes are exact. The weights for the start and the ends stay fixed.',
    sources: [sources.pinn, sources.eth, sources.deepxde],
  }),
  lesson({
    id: 'enforce-constraints',
    title: 'Build the known conditions into the prediction',
    summary: 'A correction that vanishes at both ends can leave their prescribed temperatures intact.',
    outcome: 'Compare a loss penalty with a construction that always meets the stated conditions.',
    minutes: 20,
    prerequisites: ['residual-fit'],
    intuition: 'You can ask people not to walk on the grass, and most will listen. Or you can put up a fence. A penalty in the loss is like the sign: breaking the rule costs something, but it still happens. This lesson shows how to build the fence.',
    concepts: [
      concept('Use factors that vanish at prescribed places', math`A soft constraint is a penalty in the loss. A hard constraint is built into the prediction, so it cannot be broken.

Start with the known profile $g(x)$, which is zero at both ends. Then add a learned correction, multiplied by factors that are zero wherever the value is already known.

$$
\hat u(x,t)=g(x)+(t/t_0)(x/L)(1-x/L)N(x,t).
$$

Here $\hat u$ and $g$ are in K, and $N$ is the learned correction, also in K. Position $x$ and length $L$ are in m. Time $t$ and the reference time $t_0$ are in s.

At the start, $t=0$ makes the correction zero. At the ends, $x=0$ or $x=L$ makes it zero. Whatever $N$ learns, these values stay correct.`),
      concept('Prescribe only what is known', 'A hard constraint is only as good as the condition you build in. If an end is really insulated, it stays warm. A factor that is zero there forces the wrong answer, and more data cannot repair it.\n\nIf you know a value only from a noisy reading, a penalty is usually the better choice, because it can bend a little.\n\nIn the lab, the hard version fixes the starting hump at 1 K and leaves out the two shapes that would warm the ends. Only two numbers are left to fit. The soft version has nine. So you are comparing two complete methods, and not just two penalties.'),
      concept('Audit each effect of the constraint', 'Check the ends, the start and the inside separately, at the same places and with the same scales. Report the error of the whole profile as a fourth number.\n\nA small average can hide one bad spot. A very large weight can drown out the readings. Try several weights, and test with fresh times.\n\nIf the model will be used with other starts, test those as well.'),
    ],
    examples: [{ title: 'Hard conditions still leave interior error', text: 'At equation weight 1, the hard browser fit gives zero starting and endpoint error by construction. Its held-out residual is about 0.053 K/s and the field error about 0.022 K. The soft fit has a smaller residual, about 0.039 K/s, but a larger field error, about 0.037 K, and incurs violations of its conditions.' }],
    questions: [practice('If an end is insulated, is multiplying the correction by position sufficient to enforce it?', 'No. The value of the correction then vanishes at that end, but its spatial derivative may be nonzero. For constant conductivity, the heat flux there depends on the derivative. Design and check the correct condition.')],
    knowledgeCheck: knowledge('enforce-constraints', 'Which change preserves the exact zero endpoints in the hard construction?', ['Increase the residual weight', 'Use any finite learned correction with the same vanishing factors', 'Add more endpoint samples to the training set'], 1, 'The product is zero at the endpoints for any finite correction. Weight and sampling still matter for the interior fit.'),
    figureAfter: 'Use factors that vanish at prescribed places',
    conceptFigures: { 'Prescribe only what is known': 'wrong-end', 'Audit each effect of the constraint': 'four-checks' },
    lab: 'constraint-fit',
    labOptions: { show: 'ends' },
    labPrompt: 'At equation weight 1, the soft fit misses the start by 0.032 K and an end by up to 0.017 K. Switch to Hard constraints and both become 0. The residual rises from 0.039 to 0.053 K/s, but the error of the field falls from 0.037 to 0.022 K. Now raise the weight to 20. For the hard fit the field error falls to about 0.002 K.',
    labModelNote: 'Both versions must also pass near one reading that is 0.09 K too high. The two versions use different shapes and different numbers of free values.',
    sources: [sources.hardBoundary],
  }),
];
