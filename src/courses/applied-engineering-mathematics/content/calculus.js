import { check, item } from './checks.js';
import { calculus, precalculus, storage } from './sources.js';

const math = String.raw;

export const calculusLessons = [
  {
    id: 'rates-and-derivatives',
    title: 'Derivatives and local rates',
    summary: 'Distinguish an average slope from an instantaneous rate and carry units through derivative rules.',
    outcome: 'Use a depth curve and its derivative to calculate instantaneous storage change.',
    minutes: 15,
    prerequisites: ['engineering-functions', 'exponentials-and-logarithms'],
    intuition: 'Is the water rising faster now than a minute ago? The last two readings give an average. Try moving them closer together.',
    mainFigure: 'rates-and-derivatives',
    figureAfter: 'Approach the tangent with shorter intervals',
    conceptFigures: {
      'Differentiate a rate to learn how it changes': 'rate-ramp',
    },
    lab: 'rise-window',
    labOptions: { mode: 'rise-window' },
    labPrompt: 'Shorten the window from 50 seconds to one. Does the average reach the rate at 100 seconds?',
    labModelNote: 'The water follows the smooth curve exactly. Noise in two real readings can dominate their difference over a short interval.',
    concepts: [
      {
        title: 'Approach the tangent with shorter intervals',
        text: math`Read Δ as the end reading minus the start. Compare the last 100 seconds with just the last 50 seconds. On a rising curve that gets steeper, the shorter window gives a faster rate. The straight line joining two readings is called a chord. The slope between two samples is the depth change divided by the time change. A **limit** describes the value this ratio approaches as the two times approach one another. When the limit exists, it gives the **derivative**.

$$h'(t)=\lim_{\Delta t\to0}\frac{h(t+\Delta t)-h(t)}{\Delta t}.$$

Here $h$ is depth in metres, $t$ and the interval $\Delta t$ are in seconds, and $h'(t)$ is in $\mathrm{m/s}$. It is the slope of the tangent line at time $t$. The formula starts its window at $t$. The drawing and lab use windows that end at $t$, with slope $[h(t)-h(t-\Delta t)]/\Delta t$. On this smooth curve both approach the same rate. A corner can have different slopes from the two sides, so a derivative may fail to exist even when depth is continuous. A slope computed from sampled measurements is an estimate over a finite window. More closely spaced samples can make noise in a difference easier to see.`,
      },
      {
        title: 'Differentiate the whole dependence',
        text: math`Derivatives distribute across sums and constant factors. For a differentiable power on its domain, $(x^n)'=nx^{n-1}$. The product rule is $(fg)'=f'g+fg'$, and the quotient rule is $(f/g)'=(f'g-fg')/g^2$ wherever $g\ne0$. Here $f$ and $g$ are generic functions of $x$ and a prime gives output units divided by input units.

The **chain rule** multiplies rates when one quantity changes through another. For storage $V(h(t))$, $dV/dt=(dV/dh)(dh/dt)$. The first factor is surface area in $\mathrm{m^2}$, the second is in $\mathrm{m/s}$ and the result is in $\mathrm{m^3/s}$. For a dimensionless argument $x$, the derivatives of $e^x$, $\ln x$ (for $x>0$), $\sin x$ and $\cos x$ are $e^x$, $1/x$, $\cos x$ and $-\sin x$, taking angular inputs in radians. For $\cos(\omega t)$ the inner derivative adds a factor of $\omega$.`,
      },
      {
        title: 'Differentiate a rate to learn how it changes',
        text: math`A **second derivative** tells you how fast the first rate changes. If speed rises by 2 m/s every second along a straight line, the acceleration is 2 m/s² in the direction of travel. For a position $u(t)$ in metres, one dot means the first derivative with respect to time. This gives the velocity $\dot u(t)$ in $\mathrm{m/s}$. Two dots mean the second time derivative, the acceleration $\ddot u(t)$ in $\mathrm{m/s^2}$. You may also see these derivatives written as u′ and u″. For motion with two coordinate functions $x(t)$ and $y(t)$, differentiate both to get the velocity components. The track slope $dy/dx=(dy/dt)/(dx/dt)$ exists locally when $dx/dt\ne0$. A vertical path segment can have a well-defined velocity even though this slope is undefined.`,
      },
    ],
    examples: [
      { title: 'Estimate net inflow from rising depth', text: math`For $0\le t\le150\ \mathrm s$, let $h(t)=0.20\ \mathrm m+(2.0\times10^{-5}\ \mathrm{m/s^2})t^2$. The average rate over the first $100\ \mathrm s$ is $(0.40-0.20)\ \mathrm m/(100\ \mathrm s)=0.0020\ \mathrm{m/s}$. At $100\ \mathrm s$, the derivative is $(4.0\times10^{-5}\ \mathrm{m/s^2})(100\ \mathrm s)=0.0040\ \mathrm{m/s}$. With a $100\ \mathrm{m^2}$ water surface the instantaneous net storage gain is $0.40\ \mathrm{m^3/s}$.` },
    ],
    questions: [
      { prompt: 'A basin has surface area 150 m² at the current depth. Its water level is falling at 2 mm/s. What is the volume rate?', answer: math`The depth rate is $-0.002\ \mathrm{m/s}$. Multiplying by instantaneous area gives $(150\ \mathrm{m^2})(-0.002\ \mathrm{m/s})=-0.30\ \mathrm{m^3/s}$. Storage is falling at that instant.` },
      { prompt: 'A vibration displacement is 2 cos(4t) mm, with t in seconds. What is its velocity at t = 0?', answer: math`The first derivative is $-8\sin(4t)\ \mathrm{mm/s}$, which is zero at $t=0$.` },
      { prompt: 'A vibration displacement is 2 cos(4t) mm, with t in seconds. What is its acceleration at t = 0?', answer: math`The second derivative is $-32\cos(4t)\ \mathrm{mm/s^2}$, giving $-32\ \mathrm{mm/s^2}$ at the positive displacement peak.` },
    ],
    knowledgeCheck: check('rates-check', 'Check derivative reasoning',
      item('differentiate-volume', 'A variable-area basin is rising. Which area turns the current depth rate into the current volume rate?',
        ['The area at the current depth.', 'The mean area from the floor to the current depth.', 'The area at the basin’s maximum design depth.'],
        0, 'dV/dh is the surface area at the present depth. The chain rule multiplies that area by dh/dt.')),
    sources: [calculus(1, '§§3.1–3.9 Derivatives', '3-key-concepts'), storage],
  },
  {
    id: 'sensitivity-and-optima',
    title: 'Sensitivity and constrained optima',
    summary: 'Estimate small changes and compare candidates for a best feasible design.',
    outcome: 'Use local sensitivities to compare inputs and distinguish a stationary point from a feasible optimum.',
    minutes: 16,
    prerequisites: ['rates-and-derivatives', 'vectors-and-projections'],
    intuition: 'How wide should a ditch be to use the least lining? Widening the bottom lets you shorten the sides while keeping the same area for water.',
    mainFigure: 'equal-area',
    figureAfter: 'Compare stationary points, corners and bounds',
    conceptFigures: {
      'Use a tangent for a local estimate': 'lining-tangent',
      'Hold other inputs fixed to isolate an effect': 'pool-contours',
      'Compare stationary points, corners and bounds': 'lining-minimum',
    },
    lab: 'ditch-width',
    labOptions: { mode: 'ditch-width' },
    labPrompt: 'Widen the bottom to 2 m and then 3 m. When does extra width cost more than the sides save?',
    labModelNote: 'The walls are vertical and the top stays open. The water covers 2 m² in section at every width.',
    concepts: [
      {
        title: 'Use a tangent for a local estimate',
        text: math`**Sensitivity** measures how much an output changes when an input changes. For a differentiable function $y=g(x)$, $\Delta y\approx g'(x)\Delta x$ for small $\Delta x$. The two factors have units of output per input and input, so their product has output units. Adding this change to $g(x)$ gives the first-order Taylor approximation, a tangent to the curve. Check an actual finite change when curvature is substantial or the change crosses a corner. For $x,y\ne0$, the dimensionless sensitivity $(x/y)g'(x)$ estimates percent output change per percent input change.

A ditch carries 2 m² of water in cross-section. A bottom $w$ metres wide needs two walls of $2/w$ metres each, so the lining length in metres is $P=w+4/w$. At 1 m wide its slope is 1 − 4 = −3. A width increase of 0.1 m predicts a change of −0.30 m. The actual change is about 4.736 − 5 = −0.264 m. The curve bends away from the tangent by about 0.036 m.`,
      },
      {
        title: 'Hold other inputs fixed to isolate an effect',
        text: math`A **partial derivative** differentiates with respect to one input while holding the others fixed. For a smooth volume function $V(x,y)$, the **gradient** is the vector $(\partial V/\partial x,\partial V/\partial y)$. Its dot product with a small change $(\Delta x,\Delta y)$ approximates $\Delta V$. Where $x$ and $y$ are lengths in metres and $V$ is cubic metres, the gradient's components are in $\mathrm{m^2}$. If both coordinates vary in time, the multivariable chain rule gives $dV/dt=V_x x'(t)+V_y y'(t)$ in $\mathrm{m^3/s}$. Compare input variations in realistic units before ranking their effects.

Take a pool 10 m long, 5 m wide and 1 m deep. One extra centimetre of width adds 0.1 m³. One extra centimetre of depth adds 0.5 m³. Draw a curve joining all widths and depths that hold the same volume. This is a **contour**. Along it a little more width offsets a little less depth. With equal metres on both axes, the gradient points straight across the contour towards the fastest increase in volume.`,
      },
      {
        title: 'Compare stationary points, corners and bounds',
        text: math`A stationary point has a level tangent. It could be a high point, a low point or neither. Always compare the allowed ends too. An **objective function** describes what you want to minimise or maximise. A **constraint** limits the allowed values. For a continuous objective on a closed, bounded interval, test the endpoints and every interior candidate where the derivative is zero or undefined. A zero derivative gives a **stationary point**. A positive second derivative there identifies a strict local minimum for a twice differentiable objective. A negative one identifies a strict local maximum. A zero second derivative is inconclusive. Evaluate the actual objective at candidates to pick a global optimum on the feasible interval. Both ditches below carry 2 m² of water in section, but one needs 1 m more lining.`,
      },
    ],
    examples: [
      { title: 'Minimise a lined channel perimeter', text: math`A rectangular open channel needs cross-section $S=2\ \mathrm{m^2}$. Let its width $w$ range from 1 m to 3 m. Depth is $S/w$ and the lined perimeter is $P=w+2S/w$ in metres. Its derivative $dP/dw=1-2S/w^2$ is dimensionless. Setting it to zero gives $w=2\ \mathrm m$ and depth $1\ \mathrm m$. The perimeter there is $4\ \mathrm m$. The endpoints give $5\ \mathrm m$ at $1\ \mathrm m$ and about $4.33\ \mathrm m$ at $3\ \mathrm m$. Thus a 2 m bottom needs the least lining, 4 m, under this geometry and these constraints. Flow performance and constructability would require separate criteria.` },
    ],
    questions: [
      { prompt: 'A 10 m long rectangular pool is 5 m wide and 1 m deep. Compare the first-order volumes added by a 0.2 m width increase and a 0.05 m depth increase.', answer: math`For $V=10wh$ with lengths in metres, $V_w=10h=10\ \mathrm{m^2}$ and $V_h=10w=50\ \mathrm{m^2}$. The separate effects are $2.0\ \mathrm{m^3}$ and $2.5\ \mathrm{m^3}$. Increasing depth adds more for these changes. If both changes occur together, the exact volume change also includes the product term $10(0.2)(0.05)=0.1\ \mathrm{m^3}$.` },
      { prompt: 'The channel width in the example is restricted to 1–1.8 m. Where is the best feasible width?', answer: math`The stationary point at $2\ \mathrm m$ lies outside the interval. The derivative $1-4/w^2$ is negative throughout the smaller interval when $w$ is given in metres, so the minimum occurs at the upper boundary, $1.8\ \mathrm m$.` },
    ],
    knowledgeCheck: check('sensitivity-check', 'Check local and feasible behaviour',
      item('test-endpoints', 'A smooth objective has an interior local minimum. What else must be checked on a closed interval?',
        ['Only the tangent slope at that point.', 'The endpoints and any other interior candidates.', 'Only the point where the interval starts.'],
        1, 'An endpoint or another stationary or nonsmooth point can have a smaller objective value.')),
    sources: [calculus(1, '§§4.2–4.7 Approximation and optima', '4-key-concepts'), calculus(3, '§§4.3–4.6 Partial derivatives, chain rule and gradient', '4-key-concepts')],
  },
  {
    id: 'accumulation-and-balance',
    title: 'Integrals and net change',
    summary: 'Turn a varying rate into a total and use the same idea to compute geometric and time summaries.',
    outcome: 'Compute net volume from a flow record and verify the units and sign of the result.',
    minutes: 16,
    prerequisites: ['rates-and-derivatives'],
    intuition: 'Which delivers more water, a short burst or a steady flow? A peak tells you how fast water arrives. You also need to know how long it lasts.',
    mainFigure: 'accumulation-and-balance',
    figureAfter: 'Total change comes from signed slices',
    conceptFigures: {
      'Total change comes from signed slices': 'net-storm',
      'Use an antiderivative when the rate is known': 'decaying-total',
      'Weight an integral to answer a different question': ['squared-motion', 'plate-strips'],
    },
    concepts: [
      {
        title: 'Total change comes from signed slices',
        text: math`Imagine cutting the area under the flow curve into thin strips. Multiply each flow in cubic metres per second by the strip width in seconds to get cubic metres. A **definite integral** sums small contributions over an interval. At time $t$, a thin slice of flow contributes about $Q(t)\Delta t$ cubic metres. As slices shrink, their sum gives the total. The net-change form of the fundamental theorem of calculus is

$$V(t_1)-V(t_0)=\int_{t_0}^{t_1}[Q_{\mathrm{in}}(t)-Q_{\mathrm{out}}(t)]\,dt.$$

$V$ is stored volume in $\mathrm{m^3}$, $t_0,t_1$ are time bounds in seconds and $Q_{\mathrm{in}},Q_{\mathrm{out}}$ are rates in $\mathrm{m^3/s}$. Integrating negative net flow reduces storage. Split the interval if the rate rule changes. Flow samples joined by straight lines imply exact trapezoid areas for that interpolation. The actual flow between samples may differ.`,
      },
      {
        title: 'Use an antiderivative when the rate is known',
        text: math`An **antiderivative** has the given rate as its derivative. The indefinite integral names the family of antiderivatives, differing by a constant. For a known rate law, evaluate an antiderivative at the upper bound and subtract its value at the lower bound. For example a flow $Q(t)=Q_0e^{-t/\tau}$ has antiderivative $-Q_0\tau e^{-t/\tau}$ in cubic metres with $Q_0$ in $\mathrm{m^3/s}$ and $t,\tau$ in seconds. For an initial 0.5 m³/s and a time constant of 60 s, the first minute delivers 0.5 × 60 × (1 − 1/e), about 18.96 m³.

**Substitution** reverses the chain rule by changing the integration variable and transforming both differential and limits. **Integration by parts** reverses the product rule in the identity $\int f\,dg=fg-\int g\,df$. Use it to trade one product for a simpler one. **Partial fractions** split a rational expression into simpler fractions that may have familiar antiderivatives.`,
        derivation: math`For a dimensionless input $x\ge0$, write $1/[(x+1)(x+2)]=1/(x+1)-1/(x+2)$ by matching numerators. An antiderivative is $\ln[(x+1)/(x+2)]$. As an integration-by-parts example, for dimensionless $x$ take $f=x$ and $dg=e^{-x}dx$. With $g=-e^{-x}$, $\int xe^{-x}dx=-(x+1)e^{-x}+C$, where $C$ is an arbitrary constant. Differentiating either result recovers its integrand.`,
      },
      {
        title: 'Weight an integral to answer a different question',
        text: math`The time **mean** of a flow is its integral divided by the duration, in $\mathrm{m^3/s}$. A **root mean square** (RMS) first squares a quantity, takes the time mean, and takes the square root. It retains the original units and captures magnitude even if positive and negative values cancel in the mean. A full cycle of $U\cos(\omega t)$ has mean zero and RMS $U/\sqrt2$, since the full-cycle mean of $\cos^2$ is $1/2$.

For a planar cross-section of area $S$ in $\mathrm{m^2}$, the vertical centroid is $\overline z=(1/S)\int z\,dS$, in metres, where $z$ is height from the chosen horizontal reference. With uniform surface density, the centroid also locates the centre of mass. The **second moment of area** about that horizontal axis is $\int z^2\,dS$ in $\mathrm{m^4}$. It weights distant area more heavily and is distinct from a mass moment of inertia.`,
      },
    ],
    examples: [
      { title: 'Compute event volume from a triangular hydrograph', text: math`A **hydrograph** charts flow against time. In this one the inflow rises from 0 to $0.60\ \mathrm{m^3/s}$ in $120\ \mathrm s$ and then falls linearly to zero at $300\ \mathrm s$. The two triangle areas are $36\ \mathrm{m^3}$ and $54\ \mathrm{m^3}$, giving $90\ \mathrm{m^3}$ and mean inflow $0.30\ \mathrm{m^3/s}$. If outflow is controlled at $0.20\ \mathrm{m^3/s}$ throughout, the net change is $90-60=30\ \mathrm{m^3}$. That constant outflow assumes there is enough initial storage to supply it even when inflow starts near zero.` },
    ],
    questions: [
      { prompt: 'A rectangular plate is 2 m wide and 1 m tall. What is its second moment of area about the horizontal base?', answer: math`At height $z$, a thin horizontal strip has $dS=(2\ \mathrm m)dz$. Integrate from zero to $1\ \mathrm m$: $(2\ \mathrm m)[z^3/3]_0^{1\,\mathrm m}=2/3\ \mathrm{m^4}$. The centroid height is halfway up by symmetry, or from the first area moment divided by area.` },
      { prompt: 'A sine displacement has a 4 mm peak. What is its mean over an integer number of cycles?', answer: math`The positive and negative halves cancel, giving a mean of 0 mm.` },
      { prompt: 'A sine displacement has a 4 mm peak. What is its root mean square over an integer number of cycles?', answer: math`The mean of the squared sine is $1/2$. Take the square root and multiply by the peak to get $4/\sqrt 2\approx 2.83\ \mathrm{mm}$.` },
    ],
    knowledgeCheck: check('integration-check', 'Check accumulation and sign',
      item('interval-balance', 'Net inflow falls linearly from 0.30 to −0.10 m³/s over 100 s. How does volume change?',
        ['Increases by 10 m³.', 'Increases by 20 m³.', 'Decreases by 10 m³.'],
        0, 'The signed mean is (0.30 − 0.10)/2 = 0.10 m³/s. Multiply by 100 s.')),
    sources: [calculus(1, '§§5.2–5.6 Definite integrals, net change and substitution', '5-key-concepts'), calculus(1, '§6.6 Moments and Centers of Mass', '6-6-moments-and-centers-of-mass'), precalculus('§9.4 Partial Fractions', '9-4-partial-fractions'), calculus(2, '§3.1 Integration by Parts', '3-1-integration-by-parts')],
  },
];
