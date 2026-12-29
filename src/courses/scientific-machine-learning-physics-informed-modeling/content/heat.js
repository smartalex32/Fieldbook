import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const heat = [
  reading({
    id: 'heat-brief',
    title: 'When can the station take a reading?',
    summary: 'The station needs to know how long its instrument mount stays warm.',
    outcome: 'Explain three ways to predict when a mounting strip has cooled.',
    intuition: 'A baking tray is too hot to touch when it leaves the oven. A few minutes later the edge is cool, but the middle is still warm. A strip of metal under a scientific instrument behaves in the same way. Here you will meet that strip, and three different ways to predict when it has cooled.',
    concepts: [
      concept('Follow the excess heat', 'A field station heats the mount of an instrument and then switches the heater off. The mount is a narrow strip. Clamps hold both of its ends at one fixed temperature.\n\nOnly the difference from that temperature matters, so we plot the temperature above it. This difference is called the excess, and we give it in kelvins (K). A difference of 1 K is the same size as a difference of 1 °C. At the ends the excess is always 0 K.\n\nWe invented the station, its times and its probe readings. This lets us know the right answer, and see exactly which change in a model caused which result.'),
      concept('Three models can answer the same question', 'A physics-based model predicts a quantity from physical laws and stated conditions. Here it says how heat spreads and what the clamps hold fixed.\n\nA data-driven model learns a rule from examples, such as pairs of cooling times and probe readings.\n\nA hybrid model combines the two. It might keep the law for heat and learn a correction for an unknown leak.\n\nScientific machine learning is the study of how to combine and test such models in science and engineering.'),
      concept('Define the decision before comparing', 'First ask what the station must decide. If it needs the middle temperature within 0.05 K, then compare the middle temperatures at the planned reading time.\n\nA warm patch elsewhere might also disturb the instrument. In that case one probe is not enough, and you must compare the temperature along the whole strip. We call that set of temperatures the profile.\n\nYou will also need a baseline. This is a trusted calculation that every later model is compared with. You will build one before you fit anything.'),
    ],
    figureAfter: 'Follow the excess heat',
    conceptFigures: { 'Three models can answer the same question': 'three-models', 'Define the decision before comparing': 'probe-and-profile' },
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'heat-model',
    title: 'What makes a hot spot cool?',
    summary: 'Two equally warm points can cool at different rates because their neighbours differ.',
    outcome: 'Use local curvature and the strip conditions to predict the direction of temperature change.',
    minutes: 14,
    prerequisites: ['heat-brief'],
    intuition: 'Hold a warm mug between two cold hands and it cools quickly. Put it between two warm mugs and it hardly cools at all. How fast something cools depends on its neighbours, and not only on its own temperature. The same is true of each small piece of the strip.',
    concepts: [
      concept('Compare a point with its neighbours', 'Take three places with equal spaces between them. Their excess temperatures are 0.8, 1.0 and 0.8 K. The middle is 0.2 K warmer than the average of its neighbours, so heat flows away from it on both sides and it cools.\n\nNow take 0.6, 0.8 and 1.0 K. The middle equals the average. As much heat arrives from the warm side as leaves on the cold side, so its temperature stays the same.\n\nThe word for this is curvature. It says how the slope changes along the strip. On a rounded peak the curvature is negative. On a straight slope it is zero.'),
      concept('Turn curvature into a rate', math`The temperature depends on both place and time. A partial derivative is a rate of change for one of them while the other stays fixed. A partial differential equation is a rule that connects such rates.

For a uniform strip with no heater inside and no loss from its sides, the rule is the heat equation. It says that the temperature changes at a rate in proportion to the curvature.

$$
\frac{\partial u}{\partial t}=\alpha\frac{\partial^2 u}{\partial x^2}
$$

Here $u$ is the excess temperature in K, $t$ is time in s and $x$ is position in m. On the left is the rate of change in time, in K/s. On the right is the curvature, in K/m².

The factor $\alpha$ is the thermal diffusivity in m²/s. It says how quickly the material evens out differences in temperature. We assume that it is the same everywhere.`),
      concept('Specify where and when the values are fixed', math`The equation alone does not give one answer. You must also state how the strip starts and what happens at its ends.

An initial condition gives the whole profile at the start. Ours is $u(x,0)=(1\,\mathrm K)\sin(\pi x/L)$. This is a single smooth hump, 1 K high in the middle. Here $L=1$ m is the length of the strip.

A boundary condition gives the rule at an end. We hold both ends at 0 K excess all the time. The starting hump is also zero at the ends, so the two conditions agree.

Other ends need other rules. An insulated end lets no heat through, so its heat flux is zero, but it can still be warm. Heat flux is the heat that crosses each square metre every second. A loose mount that loses heat to the air would need yet another rule.`),
      concept('Three readings near the centre', math`The three readings 0.8, 1.0 and 0.8 K are 0.1 m apart. The curvature is about $(0.8-2\cdot1.0+0.8)\,\mathrm K/(0.1\,\mathrm m)^2=-40$ K/m².

With a diffusivity of 0.10 m²/s, the rate is −4 K/s. If this rate lasts for 0.01 s, the middle falls to 0.96 K.

By then the neighbours have changed too, so the rate has changed. A solver is a program that repeats this small calculation again and again.`),
    ],
    examples: [{ title: 'A dip gets warmer', text: 'The excess at three places 0.1 m apart is 0.5, 0.4 and 0.6 K. The two neighbours average 0.55 K, so the middle is colder than its surroundings.\n\nThe curvature is (0.5 − 2 × 0.4 + 0.6)/0.1² = 30 K/m². With 0.10 m²/s, the rate is +3 K/s. After 0.01 s, the middle has risen to about 0.43 K. No heater is needed for this.' }],
    questions: [practice('The excess at three places 0.1 m apart is 0.3, 0.5 and 0.7 K. What happens to the middle one next?', 'The two neighbours average 0.5 K, the same as the middle. The curvature is zero, so the middle does not change. Heat still flows through it, from the warm side to the cold side.')],
    knowledgeCheck: knowledge('heat-model', 'Places A and B are both at 1.0 K. The neighbours of A are both at 0.9 K. The neighbours of B are at 0.7 K and 1.3 K. What happens next?', ['Both cool at the same rate', 'A cools and B stays the same', 'B cools faster than A'], 1, 'The neighbours of A average 0.9 K, so A cools. The neighbours of B average 1.0 K, so as much heat reaches B as leaves it.'),
    figureAfter: 'Compare a point with its neighbours',
    conceptFigures: { 'Turn curvature into a rate': 'curvature-rates', 'Specify where and when the values are fixed': 'two-ends' },
    lab: 'cooling-rate',
    labPrompt: 'The lab opens with the peak: 0.8, 1.0 and 0.8 K. Read the rate, −4.0 K/s. Now make a straight slope: set Left to 0.6 K, Centre to 0.8 K and Right to 1.0 K. The rate becomes zero. Then lower Centre to 0.6 K. The centre now lies below the average of its neighbours, so it warms at 4.0 K/s.',
    labModelNote: 'The strip is uniform, with a diffusivity of 0.10 m²/s. The last value is 0.01 s later. It keeps the first rate for the whole of that time.',
    sources: [sources.heatPde],
  }),
  lesson({
    id: 'heat-baselines',
    title: 'Check the heat solver against an exact answer',
    summary: 'An exact cooling profile gives you a benchmark for the time-stepping code.',
    outcome: 'Compare a grid update with the exact cooling profile and test whether refinement helps.',
    minutes: 22,
    prerequisites: ['heat-brief', 'heat-model'],
    intuition: 'Before you trust kitchen scales, you put something on them whose weight you know. A program that calculates cooling needs the same test. For one starting shape the exact answer is known, so you can measure how far off the program is.',
    concepts: [
      concept('Start with a profile that keeps its shape', math`The starting hump is one half of a sine wave. It has a special property. Its curvature at every place is the height there times the same negative number, $-(\pi/L)^2$.

So every place loses the same share of its excess in the same time. The hump gets lower but keeps its shape. A quantity that loses the same share in every equal time follows an exponential curve. The exact solution is

$$
u(x,t)=A\sin(\pi x/L)\exp[-\alpha t(\pi/L)^2].
$$

Here $u$ is the excess in K, and $A$ is the excess in the middle at the start, in K. Position $x$ and length $L$ are in m, time $t$ is in s and diffusivity $\alpha$ is in m²/s. The function $\exp$ is the exponential.

A sine shape like this is called a sine mode. This answer is exact for our equation. Whether the equation fits a real mount is a separate question, which only measurements can answer.`),
      concept('Advance one row of samples', math`Most problems have no exact formula, so a program works with values at separate places, called a grid. It estimates the curvature from three neighbouring values. An estimate like this, made from differences between nearby values, is a finite difference.

Then it takes a short step in time. It multiplies the rate by the length of the step and adds the result to the old value. This is the forward Euler method.

$$
u_i^{n+1}=u_i^n+\mathrm{Fo}(u_{i-1}^n-2u_i^n+u_{i+1}^n),\qquad \mathrm{Fo}=\alpha\Delta t/\Delta x^2.
$$

Here $u_i^n$ is the temperature in K at place number $i$ after $n$ steps. The spacing $\Delta x$ is in m and the time step $\Delta t$ is in s.

The diffusion number $\mathrm{Fo}$ has no unit. At 0.25, half of the new value comes from the old centre and a quarter from each neighbour. For this method it must not be above 0.5. Beyond that, errors can grow from step to step. This is called instability.

[Refresh the method in Numerical Methods](#course/numerical-methods/partial-differential-equations) and [review error and convergence](#course/numerical-methods/error-and-convergence).`),
      concept('Compare the same query', 'A fair comparison uses the same places, time, diffusivity, start and ends for both methods.\n\nThe absolute error in the middle is one difference, in K. The error over the whole profile combines the differences at all places.\n\nA finer grid needs shorter time steps as well. Halve the spacing, and the step must become a quarter as long to keep the diffusion number the same.\n\nRemember that this is one smooth, easy case. It does not test sharp shapes or other kinds of ends.'),
    ],
    examples: [{ title: 'The half-second witness', text: math`Take $A=1$ K and $\alpha=0.10$ m²/s. At the midpoint the sine is 1. The exact temperature is $\exp(-0.05\pi^2)\,\mathrm K=0.610498$ K. With 10 intervals of 0.10 m, $\Delta t=0.025$ s gives a diffusion number of 0.25. The starting midpoint is 1 K and each neighbour is $(1\,\mathrm K)\sin(0.4\pi)\approx 0.951057\,\mathrm K$. On the first step the midpoint becomes $[0.25(0.951057)+0.50(1)+0.25(0.951057)]\,\mathrm K\approx 0.975528\,\mathrm K$. Twenty time steps at nine interior points give 180 updates and 0.609252 K at the midpoint. The midpoint error is 0.001246 K. Doubling the interval count quarters the step to 0.00625 s and gives 0.610188 K at 1,520 updates.` }],
    questions: [practice('What time step preserves the diffusion number if a 0.10 m grid using 0.025 s steps is refined to 0.05 m?', 'The spatial spacing appears squared. Halving it requires a quarter of the time step, so use 0.00625 s. Keeping the old step would give a diffusion number of 1 and cross the stability limit.')],
    knowledgeCheck: knowledge('heat-baselines', 'The coarse and refined grids agree to 0.002 K. Which claim follows from that observation?', ['The instrument will measure within 0.002 K', 'The mount model describes any end condition', 'The two calculated values agree for that case'], 2, 'Agreement compares two numerical outputs under the same assumptions. Compare against an independent solution for numerical accuracy and against measurements for physical validity.'),
    figureAfter: 'Compare the same query',
    conceptFigures: { 'Start with a profile that keeps its shape': 'same-fraction', 'Advance one row of samples': 'weighted-step' },
    lab: 'heat-reference',
    labPrompt: 'Keep the elapsed time at 0.50 s. With 10 intervals the error at the midpoint is about 0.0012 K. Switch to 20 intervals and it falls to about 0.0003 K, a quarter of the size. Now compare the interior updates. They grow from 180 to 1,520.',
    labModelNote: 'The time step is chosen so that the diffusion number stays at or just below 0.25. The strip and its values are invented for teaching.',
    sources: [sources.heatPde, sources.heatStencil],
  }),
];
