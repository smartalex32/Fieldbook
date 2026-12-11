import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const constraints = [
  reading({
    id: 'constraints-brief',
    title: 'Give the fit a physical rule',
    summary: 'A curve that fits a probe reading can still miss the starting temperature or warm a fixed end.',
    outcome: 'Distinguish checks at the start, at the mounts and inside the material.',
    prerequisites: ['heat-model'],
    intuition: 'Two smooth curves pass through the same sparse thermometer reading. One begins at the wrong temperature. The other warms the fixed ends.',
    concepts: [
      concept('Ask a different question in each place', 'The initial condition tells us the distribution of heat at the start. The boundary condition tells us how the ends behave throughout the run. Inside the strip, heat changes according to local curvature. Compare the predicted changes with that rule at several places and times. The equation residual is the difference between the two sides of the equation.'),
      concept('Use the rule to guide a fit', 'A physics-informed neural network fits a neural prediction with guidance from an equation or physical conditions. It can include a cost for getting the equation wrong or build a known condition into its output. We first use simple curves so you can see exactly what the fit changes. A small neural implementation uses the same checks with a more flexible shape.'),
    ],
    sources: [sources.pinn, sources.eth],
  }),
  reading({
    id: 'derivative-bridge',
    title: 'Follow a derivative through a calculation',
    summary: 'A temperature prediction changes as position or time moves through each operation in the model.',
    outcome: 'Trace a derivative through a model and distinguish it from a finite difference.',
    minutes: 13,
    prerequisites: ['constraints-brief', 'heat-model'],
    intuition: 'To check the heat equation, a model needs slopes at points between thermometer readings. The model already computes a smooth curve from time and position.',
    concepts: [
      concept('Break the curve into simple operations', math`Suppose $a=2t$ and $f=a^2$, with all three numbers scaled to be dimensionless for this example. A small increase in $t$ first raises $a$, then raises $f$. At $t=0.5$, $a=1$. The chain rule combines local slopes.

$$
\frac{df}{dt}=\frac{df}{da}\frac{da}{dt}=(2a)(2)=4.
$$

Here $t$ is the scaled input, $a$ the intermediate value and $f$ the scaled output. The derivatives here are dimensionless. In the heat equation, differentiate temperature in K with respect to seconds or metres.`),
      concept('Carry the slope in either direction', 'Automatic differentiation (AD) applies derivative rules to the operations a program executes. Forward mode carries how each intermediate changes when an input changes. Reverse mode starts with one output and sends contributions back to earlier inputs, adding them where paths meet. A scalar training loss with many weights often suits reverse mode. A second spatial derivative differentiates the first derivative again, so the prediction must have useful second derivatives.'),
      concept('Check what the program actually computes', 'A finite difference estimates a derivative by evaluating nearby inputs; too large a perturbation introduces truncation error and too small a perturbation can amplify rounding. Automatic differentiation computes the derivative of the chosen differentiable operations up to arithmetic error. It differentiates your assumed model and the executed path. A conditional, discontinuity or incorrect equation can still give a misleading gradient.'),
      concept('Check a computed slope independently', 'At scaled times 0.49 and 0.51 the square of twice time gives 0.9604 and 1.0404. Divide their difference by 0.02 to get 4. This centred difference agrees here because the curve is quadratic. At a branching point, checking slopes from both sides is more informative than averaging them.'),
    ],
    sources: [sources.mit, sources.jax, sources.torch],
  }),
  lesson({
    id: 'residual-fit',
    title: 'Fit a curve to readings and the heat equation',
    summary: 'The cold zero field satisfies the heat equation even though the strip starts warm.',
    outcome: 'Interpret a weighted residual fit and check solution error separately.',
    minutes: 21,
    prerequisites: ['constraints-brief', 'derivative-bridge', 'heat-baselines'],
    intuition: 'A fitting program reports an excellent equation score for the strip. On inspection, it predicts 0 K everywhere even though the starting middle was 1 K warmer than the mounts.',
    concepts: [
      concept('Check the equation at sampled coordinates', math`A collocation point is a chosen location and time where the fit is asked to satisfy an equation. At each interior point calculate

$$
r(x,t)=\frac{\partial\hat u}{\partial t}-\alpha\frac{\partial^2\hat u}{\partial x^2}.
$$

Here $r$ is the equation residual in K/s, $\hat u$ is the predicted excess in K, $x$ is position in m, $t$ is time in s and $\alpha$ is diffusivity in m²/s. A zero field has zero residual. At the midpoint and 0.50 s it still differs from the reference by 0.610498 K. Sparse collocation can also miss violations between samples.`),
      concept('Put losses on explicit scales', math`A physics-informed neural network (PINN) may minimise a loss that adds terms for the observed data, interior equation, initial profile and boundary values. With each difference divided by a characteristic scale before squaring, the four mean squared terms share dimensionless units.

$$
J=J_{\rm data}+w_r J_{\rm eq}+w_i J_{\rm init}+w_b J_{\rm end}.
$$

Here $J$ is the dimensionless total and the subscripted terms refer to the four families of differences. The weights $w_r,w_i,w_b$ are dimensionless. Use a K scale on temperature differences and a K/s scale on residuals. Increasing a weight changes which mistakes the fit is most costly to make. The browser displays the scaled terms before weighting and the total after weighting. It also includes a penalty of 10⁻⁸ times the sum of squared free coefficients after dividing them by 1 K. Using $x/L$ (with $L=1$ m) and $t/t_0$ (with $t_0=1$ s) makes the spatial and time features dimensionless, so all fitted coefficients have units of K.`),
      concept('Fit a small family you can inspect', 'The browser fits polynomial time terms times a few fixed spatial shapes, including the first sine. It solves a small weighted least squares system with analytic feature derivatives. The model is a physics-informed trial fit with a deliberately high 0.70 K reading at 0.50 s. The optional neural version uses automatic differentiation. The lab’s 0.50 s comparison with the exact field includes the probe coordinate used in training. The separate interior residual readout uses 16 fresh positions and times. Compare the two readouts because they answer different questions.'),
    ],
    examples: [{ title: 'What a reweighting actually changed', text: 'At weight 0 in the soft fit, the equation loss contributes zero to the weighted total, but the held-out interior root mean square residual is about 0.278 K/s. In the soft fit, increasing equation weight from 1 to 20 lowers the held-out interior root mean square residual from about 0.039 to 0.018 K/s. The initial-profile root mean square error rises from about 0.032 to 0.039 K. Record both changes. The direction can vary with scales, model capacity and data.' }],
    questions: [practice('A run gives 0.008 K/s residual and 0.12 K field error. Can you report that it is accurate within 0.008 K?', 'No. The residual measures mismatch of derivatives in K/s. The field error measures mismatch of temperatures in K. Check the initial and boundary data, the independent reference and how densely both were evaluated.')],
    knowledgeCheck: knowledge('residual-fit', 'Which pair of checks catches the cold zero field in this cooling problem?', ['Residual at two more interior points', 'Residual near each mounting end', 'Starting profile error and reference field error'], 2, 'The field satisfies the interior equation and fixed zero endpoints but starts from the wrong temperature distribution.'),
    lab: 'constraint-fit',
    labPrompt: 'At equation weight 0, compare the unweighted equation loss and its weighted contribution with the held-out interior residual. Compare the soft fit again at weights 1 and 20. Then try the zero field and check its residual and field error.',
    sources: [sources.pinn, sources.eth, sources.deepxde],
  }),
  lesson({
    id: 'enforce-constraints',
    title: 'Build the known conditions into the prediction',
    summary: 'A correction that vanishes at both ends can leave their prescribed temperatures intact.',
    outcome: 'Compare a loss penalty with a construction that always meets the stated conditions.',
    minutes: 20,
    prerequisites: ['residual-fit'],
    intuition: 'The mount temperatures are fixed by the teaching model. A penalty still lets the network choose warmer endpoints in exchange for a better fit elsewhere.',
    concepts: [
      concept('Use factors that vanish at prescribed places', math`A soft constraint is a penalty in the loss. A hard constraint is satisfied by construction. Take a known initial profile $g(x)$ with zero fixed ends. Add a learned correction whose multiplier vanishes at initial time and both endpoints.

$$
\hat u(x,t)=g(x)+(t/t_0)(x/L)(1-x/L)N(x,t).
$$

Here $\hat u$ and $g$ are in K, $N$ is a learned function in K, $x$ and $L$ are position and length in m, and $t$ and $t_0$ are time and a nonzero reference time in s. If $t=0$ the correction is zero. If $x=0$ or $x=L$ it is also zero. This construction assumes the corner values agree.`),
      concept('Prescribe only what is known', 'The hard browser fit fixes the constant-in-time sine coefficient at 1 K and removes the flat and slope shapes. The two remaining coefficients multiply terms that vanish at time zero. The soft fit has nine free coefficients across its three shapes. The comparison tests two complete constructions, with different features and different penalties. The hard fit can still have interior errors. A smooth factor that imposes fixed temperatures would be inappropriate for unknown or insulated ends, which constrain heat flux. Noisy measurements may be better represented by an uncertain penalty.'),
      concept('Audit each effect of the constraint', 'Compare endpoint, initial and interior checks on the same scales and sample locations. Report the whole profile error as a fourth number. Where the model needs a soft term, vary its weight and the sampling density. Watch for a small average hiding an isolated spike or a large weight overwhelming the data. Try fresh times and initial profiles when the intended use requires them.'),
    ],
    examples: [{ title: 'Hard conditions still leave interior error', text: 'At equation weight 1, the hard browser fit gives zero starting and endpoint error by construction. Its held-out residual is about 0.053 K/s and the field error about 0.022 K. The soft fit has a smaller residual, about 0.039 K/s, but a larger field error, about 0.037 K, and incurs violations of its conditions.' }],
    questions: [practice('If an end is insulated, is multiplying the correction by position sufficient to enforce it?', 'No. The value of the correction then vanishes at that end, but its spatial derivative may be nonzero. For constant conductivity, the heat flux there depends on the derivative. Design and check the correct condition.')],
    knowledgeCheck: knowledge('enforce-constraints', 'Which change preserves the exact zero endpoints in the hard construction?', ['Increase the residual weight', 'Use any finite learned correction with the same vanishing factors', 'Add more endpoint samples to the training set'], 1, 'The product is zero at the endpoints for any finite correction. Weight and sampling still matter for the interior fit.'),
    lab: 'constraint-fit',
    labPrompt: 'At equation weight 1, switch the condition treatment from soft to hard. Compare the endpoint, initial, interior and field metrics before changing the weight.',
    sources: [sources.hardBoundary],
  }),
];
