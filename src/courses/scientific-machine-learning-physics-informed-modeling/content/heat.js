import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const heat = [
  reading({
    id: 'heat-brief',
    title: 'When can the station take a reading?',
    summary: 'The station needs to know how long its instrument mount stays warm.',
    outcome: 'Explain three ways to predict when a mounting strip has cooled.',
    intuition: 'A field station stops heating its instrument mount. A reading taken too soon can be affected by the warm mount. A probe measures the middle, but the team wants to estimate cooling along the strip before taking a reading.',
    figureAfter: 'Follow the excess heat',
    concepts: [
      concept('Follow the excess heat', 'Imagine a narrow strip with both ends held at the same reference temperature. A brief heating pulse leaves the middle warmer. The plotted value is temperature above that reference, measured in kelvins (K). When an end is at the reference temperature its excess is 0 K. Our station, timings and probe readings are invented so we can tell which model changes produced which results.'),
      concept('Three models can answer the same question', 'A physics-based model predicts a quantity by applying physical laws and stated conditions. Here it describes how heat spreads and what the mounts hold fixed. A data-driven model learns a rule from examples, such as pairs of cooling times and probe readings. A hybrid model combines the two. For example, retain a heat solver and learn a correction for an uncertain heat leak. Scientific machine learning studies how to combine and test these approaches for scientific and engineering problems.'),
      concept('Define the decision before comparing', 'If the station needs a centre reading within 0.05 K of a valid reference, record the centre error at the scheduled read time. If a warm patch elsewhere can affect the sensor, check an entire temperature profile as well. You will build a baseline, a reference calculation that later models must be compared with, before fitting an approximation.'),
    ],
    sources: [sources.mit, sources.eth],
  }),
  reading({
    id: 'heat-model',
    title: 'What makes a hot spot cool?',
    summary: 'Two equally warm points can cool at different rates because their neighbours differ.',
    outcome: 'Use local curvature and the strip conditions to predict the direction of temperature change.',
    minutes: 14,
    prerequisites: ['heat-brief'],
    intuition: 'Two points are equally warm. One has colder neighbours, and one sits on a straight slope. Their temperatures can change at different rates.',
    concepts: [
      concept('Compare a point with its neighbours', 'At equally spaced positions, suppose three excess readings are 0.8, 1.0 and 0.8 K. The centre is 0.2 K warmer than the average of its neighbours. Heat flows away in both directions. Curvature describes how the slope changes along the strip. It is negative at this rounded peak. On a straight slope with readings 0.6, 0.8 and 1.0 K, local heat entry and departure balance when the material is uniform.'),
      concept('Turn curvature into a rate', math`The temperature field gives a temperature for each position and time. A partial derivative gives a rate with respect to one input while holding the other fixed. A partial differential equation relates those rates. For a uniform strip with no internal heating or side losses, the heat equation relates cooling to the second spatial derivative, which gives the curvature.

$$
\frac{\partial u}{\partial t}=\alpha\frac{\partial^2 u}{\partial x^2}
$$

Here $u$ is temperature above reference in K, $t$ is time in s, $x$ is position in m, and $\alpha$ is thermal diffusivity in m²/s, the factor converting curvature in K/m² into a rate in K/s. We assume it is constant.`),
      concept('Specify where and when the values are fixed', math`An initial condition specifies the whole starting profile. A boundary condition specifies how the ends interact with the rest of the system. Put both ends at 0 K excess throughout, and start with $u(x,0)=(1\,\mathrm K)\sin(\pi x/L)$, where $L=1$ m is the strip length and the sine takes a dimensionless angle. The ends start at zero, so the two conditions agree at the corners of space and time. Heat flux is the rate of heat transfer per unit area, measured in watts per square metre. An insulated end has zero heat flux across it and can still be warm. A loose mount that loses heat to air would also need a different boundary condition.`),
      concept('Three readings near the centre', math`With 0.1 m spacing the curvature estimate is $(0.8-2\cdot1.0+0.8)\,\mathrm K/(0.1\,\mathrm m)^2=-40$ K/m². For diffusivity 0.10 m²/s, the estimated rate is −4 K/s. After 0.01 s, holding this rate briefly gives 0.96 K. A solver updates the rate as the neighbours change.`),
    ],
    sources: [sources.heatPde],
  }),
  lesson({
    id: 'heat-baselines',
    title: 'Check the heat solver against an exact answer',
    summary: 'An exact cooling profile gives you a benchmark for the time-stepping code.',
    outcome: 'Compare a grid update with the exact cooling profile and test whether refinement helps.',
    minutes: 22,
    prerequisites: ['heat-brief', 'heat-model'],
    intuition: 'A screen reports 0.609 K at the middle after half a second. Before training an approximation, find out how much difference the numerical method has introduced.',
    concepts: [
      concept('Start with a profile that keeps its shape', math`A sine mode is a spatial sine shape that decays at a single rate here. Its curvature is its own value times the negative factor $-(\pi/L)^2$. Substituting that curvature into the heat equation gives a temperature change proportional to the current excess, with a negative constant of proportionality. In equal short time intervals, the strip loses the same fraction of its remaining excess. That is the pattern of a shrinking exponential. Each position shrinks by the same factor, so the shape stays fixed. The exact solution for our stated model is

$$
u(x,t)=A\sin(\pi x/L)\exp[-\alpha t(\pi/L)^2].
$$

Here $A$ is initial midpoint excess in K, $x$ is position in m, $t$ is time in s, $L$ is the length in m and $\alpha$ is diffusivity in m²/s. The exponential's input is dimensionless. This analytic baseline follows the given equation exactly. Whether the equation represents a real mount requires separate measurements.`),
      concept('Advance one row of samples', math`A finite difference replaces a derivative with differences between values sampled on a grid. Evaluate the curvature from three values in the old row. The forward Euler step multiplies this rate, curvature times diffusivity, by a short step duration and adds the change to the old centre. Repeat for every interior point before replacing the row.

$$
u_i^{n+1}=u_i^n+\mathrm{Fo}(u_{i-1}^n-2u_i^n+u_{i+1}^n),\qquad \mathrm{Fo}=\alpha\Delta t/\Delta x^2.
$$

Here $u_i^n$ is the temperature in K at position index $i$ and time step $n$. The distances between samples and time levels are $\Delta x$ in m and $\Delta t$ in s. The diffusion number $\mathrm{Fo}$ is dimensionless. For this uniform, explicit one-dimensional method, keep it at or below 0.5. At 0.25 the update takes 50% from the centre and 25% from each neighbour. [Refresh the method in Numerical Methods](#course/numerical-methods/partial-differential-equations) and [review error and convergence](#course/numerical-methods/error-and-convergence).`),
      concept('Compare the same query', 'Compare both methods at identical positions, time, diffusivity, starting profile and end conditions. Absolute midpoint error is one difference in K. The full-field error asks how the complete sampled profile changed. As you refine the grid, reduce the time step as well. One smooth, easy case does not test all shapes or boundary treatments.'),
    ],
    examples: [{ title: 'The half-second witness', text: math`Take $A=1$ K and $\alpha=0.10$ m²/s. At the midpoint the sine is 1. The exact temperature is $\exp(-0.05\pi^2)\,\mathrm K=0.610498$ K. With 10 intervals of 0.10 m, $\Delta t=0.025$ s gives a diffusion number of 0.25. The starting midpoint is 1 K and each neighbour is $(1\,\mathrm K)\sin(0.4\pi)\approx 0.951057\,\mathrm K$. On the first step the midpoint becomes $[0.25(0.951057)+0.50(1)+0.25(0.951057)]\,\mathrm K\approx 0.975528\,\mathrm K$. Twenty time steps at nine interior points give 180 updates and 0.609252 K at the midpoint. The midpoint error is 0.001246 K. Doubling the interval count quarters the step to 0.00625 s and gives 0.610188 K at 1,520 updates.` }],
    questions: [practice('What time step preserves the diffusion number if a 0.10 m grid using 0.025 s steps is refined to 0.05 m?', 'The spatial spacing appears squared. Halving it requires a quarter of the time step, so use 0.00625 s. Keeping the old step would give a diffusion number of 1 and cross the stability limit.')],
    knowledgeCheck: knowledge('heat-baselines', 'The coarse and refined grids agree to 0.002 K. Which claim follows from that observation?', ['The instrument will measure within 0.002 K', 'The mount model describes any end condition', 'The two calculated values agree for that case'], 2, 'Agreement compares two numerical outputs under the same assumptions. Compare against an independent solution for numerical accuracy and against measurements for physical validity.'),
    figureAfter: 'Compare the same query',
    lab: 'heat-reference',
    labPrompt: 'Keep elapsed time at 0.50 s, then switch from 10 to 20 intervals. Compare the midpoint error and interior updates.',
    sources: [sources.heatPde, sources.heatStencil],
  }),
];
