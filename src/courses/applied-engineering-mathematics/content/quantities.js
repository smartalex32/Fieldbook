import { check, item } from './checks.js';
import { decibels, differentialEquations, precalculus, si } from './sources.js';

const math = String.raw;

export const quantities = [
  {
    id: 'units-and-scaling',
    title: 'Units, dimensions and scale',
    summary: 'Convert measurements, check an equation and compare a result with the scale that matters.',
    outcome: 'Reconcile a runoff estimate with a sensor reading using consistent units and a dimensionless ratio.',
    minutes: 12,
    intuition: 'How much rain reaches a drain from one roof? The rain gauge measures depth per hour. The drain meter counts litres per second.',
    mainFigure: 'roof-sheet',
    figureAfter: 'Check compatibility before arithmetic',
    conceptFigures: {
      'Compare with a characteristic scale': 'capture-gap',
      'Scale every length together': 'unit-cubes',
    },
    concepts: [
      {
        title: 'Convert the whole unit',
        text: math`A **unit** sets the size of the reference used to report a quantity. A **dimension** tells you its physical kind, such as length or volume per time. In the International System of Units (SI), a millimetre is $10^{-3}$ metres. Squaring the entire conversion for an area gives $1\ \mathrm{mm^2}=10^{-6}\ \mathrm{m^2}$. A litre is $10^{-3}\ \mathrm{m^3}$, and an hour is exactly 3600 seconds.

Write factors so the original units cancel. For example, $7.2\ \mathrm{m^3/h}\times(1\ \mathrm{h}/3600\ \mathrm{s})=0.0020\ \mathrm{m^3/s}=2.0\ \mathrm{L/s}$.`,
      },
      {
        title: 'Check compatibility before arithmetic',
        text: math`Spread one hour of rain over the whole roof to turn depth into volume. A layer 30 millimetres deep is 0.030 metres thick. A uniform rainfall depth per time, multiplied by the receiving area, becomes a volume per time.

$$Q=A_s I.$$

$Q$ is volume flow in $\mathrm{m^3/s}$, $A_s$ is area in $\mathrm{m^2}$ and $I$ is rainfall intensity in $\mathrm{m/s}$. This equation estimates direct capture for a uniform storm on a fully collecting area with no losses or travel delay. Both sides have dimension length cubed per time. Equal dimensions are a necessary check. A wrong coefficient or an omitted loss can still pass it.`,
      },
      {
        title: 'Compare with a characteristic scale',
        text: math`A **characteristic scale** is a reference size chosen for the problem. The nondimensional flow $Q^*=Q/Q_{\mathrm{ref}}$ compares two flows and has no unit. If the reference is the capacity of the drain, a ratio near one means little spare capacity is left. A percentage change uses that same denominator only if it is the intended baseline.`,
      },
      {
        title: 'Scale every length together',
        text: math`Geometrically similar means the same shape at a different size, with every length multiplied by the same number. A cube with 1 m edges has a face area of 1 m² and a volume of 1 m³. With 2 m edges these become 4 m² and 8 m³. For similar basins, multiplying all lengths by a factor $s$ multiplies surface area by $s^2$ and volume by $s^3$. Holding shape fixed is part of the claim. Widening a basin while keeping its depth fixed follows a different scaling law.`,
      },
    ],
    examples: [
      {
        title: 'Compare roof runoff with a meter',
        text: math`An idealised $240\ \mathrm{m^2}$ canopy receives $30\ \mathrm{mm/h}=0.030/3600\ \mathrm{m/s}$. The capture estimate is $240(0.030/3600)=0.0020\ \mathrm{m^3/s}$ or $2.0\ \mathrm{L/s}$. A meter reading of $1.8\ \mathrm{L/s}$ is $1.8/2.0=0.90$ of the estimate. That gap could come from capture losses, storm variation or measurement error. This comparison alone does not distinguish them.`,
      },
    ],
    questions: [
      {
        prompt: 'Two geometrically similar test basins have corresponding lengths of 1 m and 3 m. The small basin holds 0.4 m³. What does the large one hold?',
        answer: math`The length ratio is $3\ \mathrm m/1\ \mathrm m=3$. Multiply the small basin's volume by $3^3=27$. At corresponding fill levels the large basin holds $0.4\times27=10.8\ \mathrm{m^3}$.`,
      },
      {
        prompt: 'An analyst adds rainfall intensity in mm/h to discharge in L/s. What conversion do they need before comparing the quantities?',
        answer: 'Intensity is length per time, so convert it to metres per second and multiply by the relevant collecting area in square metres. That yields cubic metres per second, which can be compared with discharge after converting it to the same unit.',
      },
    ],
    knowledgeCheck: check('units-check', 'Check units and scale',
      item('convert-rate', 'A drain carries 18 m³/h. What does it carry in litres per second?',
        ['0.005 L/s', '5 L/s', '18 L/s'], 1, 'Divide by 3600 s/h and multiply by 1000 L/m³.')),
    takeaways: 'Record the unit with each input, cancel units explicitly and choose the comparison scale before interpreting a ratio.',
    sources: [si],
  },
  {
    id: 'engineering-functions',
    title: 'Functions and operating ranges',
    summary: 'Choose a function that expresses how an engineering quantity changes across its usable range.',
    outcome: 'Read a piecewise outlet law and predict when a phase-shifted cosine reaches its peak.',
    minutes: 15,
    prerequisites: ['units-and-scaling'],
    intuition: 'A valve opens as the water rises. What happens to the flow when the valve runs out of travel?',
    mainFigure: 'outlet-cap',
    figureAfter: 'A limit can change the rule',
    conceptFigures: {
      'Use a repeating function for a repeating quantity': ['pointer-shadow', 'phase-advance'],
    },
    concepts: [
      {
        title: 'Let the operating range choose the function',
        text: math`A **function** assigns exactly one output to each allowed input. Its **domain** is the set of inputs where it is defined. An engineering operating range may be narrower because hardware or calibration imposes limits.

A polynomial adds terms, each a number times a whole-number power of the input. For example, take $V=A_s h+B h^2$. This could describe volume $V$ in $\mathrm{m^3}$ in a widening basin. Here $A_s$ is bottom area in $\mathrm{m^2}$, $h$ is depth in metres and $B$ has units of metres. With a bottom area of 10 m², a coefficient of 2 m and a depth of 1 m, the volume is 10 × 1 + 2 × 1² = 12 m³. Fit or derive the coefficients for the basin and limit the model to the measured depths. A rational function is a quotient of polynomials. For example $h/(h+h_{\mathrm{ref}})$ is a dimensionless fraction where $h_{\mathrm{ref}}>0$ is a reference depth in metres. Its denominator vanishes at $h=-h_{\mathrm{ref}}$. Real depths start at zero, so the division by zero never occurs.`,
      },
      {
        title: 'A limit can change the rule',
        text: math`Read min as “take the smaller flow”. Compare what the open outlet could pass with what the controller allows. A **piecewise function** uses different rules in different parts of its domain. A simplified controller gives $Q_{\mathrm{out}}(h)=\min(k_q h,Q_{\mathrm{cap}})$ for $h\ge 0$. Here flow $Q_{\mathrm{out}}$ and the cap $Q_{\mathrm{cap}}$ are in $\mathrm{m^3/s}$, and the positive coefficient $k_q$ is in $\mathrm{m^2/s}$. The threshold is $h=Q_{\mathrm{cap}}/k_q$. The two branches give equal flow there, so the curve is continuous. Its rate of change with depth jumps from $k_q$ to zero.`,
      },
      {
        title: 'Use a repeating function for a repeating quantity',
        text: math`Watch the horizontal shadow of a pointer as it turns. It starts at the full length, shrinks to zero after a quarter turn and points the other way after half a turn. Cosine gives this signed fraction of the length. A **radian** measures an angle using arc length divided by radius. A full turn is $2\pi$ radians. A cosine expresses an ideal sinusoidal displacement.

$$u(t)=U\cos(\omega t+\phi),\qquad \omega=2\pi f,\qquad T=1/f.$$

$u$ and its peak amplitude $U$ are lengths, $t$ and the period $T$ are in seconds, frequency $f$ is in hertz (cycles per second), $\omega$ is angular frequency in rad/s, and $\phi$ is phase in radians at $t=0$. At phase zero, positive $U$ gives a positive peak at $t=0$. A positive $\phi$ shifts peaks earlier for this sign convention. Supply radians to trigonometric code unless its interface explicitly takes degrees.`,
      },
    ],
    examples: [
      { title: 'Find the change of regime', text: math`If $k_q=0.50\ \mathrm{m^2/s}$ and $Q_{\mathrm{cap}}=0.40\ \mathrm{m^3/s}$, the threshold is $0.40/0.50=0.80\ \mathrm m$. At $0.60\ \mathrm m$ the outlet gives $0.30\ \mathrm{m^3/s}$. At $1.00\ \mathrm m$ the uncapped expression gives $0.50\ \mathrm{m^3/s}$, so the controller instead gives $0.40\ \mathrm{m^3/s}$.` },
      {
        title: 'Read the same four times on two vibration traces',
        text: math`A beam moves with period 4 s and amplitude 1 mm. Its unshifted cosine completes a quarter turn each second. Convert $90^\circ$ to radians by multiplying $90^\circ$ by $\pi/180^\circ$ to get $\pi/2$. For the second trace, add that quarter turn to the angle at every time.

| Time (s) | Unshifted angle | Unshifted displacement (mm) | With a 90° advance (mm) |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 1 | 0 |
| 1 | $\pi/2$ | 0 | −1 |
| 2 | $\pi$ | −1 | 0 |
| 3 | $3\pi/2$ | 0 | 1 |

The second curve reaches its positive peak at 3 s because its angle is $3\pi/2+\pi/2=2\pi$. The unshifted curve next peaks at 4 s. The phase advance moves the peak one second earlier without changing the period or amplitude.`,
      },
    ],
    questions: [
      { prompt: 'A footbridge displacement repeats every 0.50 s. What frequency in hertz goes into its cosine model?', answer: math`The frequency is the reciprocal period, $1/(0.50\ \mathrm s)=2.0\ \mathrm{Hz}$.` },
      { prompt: 'A footbridge displacement repeats at 2.0 Hz. What angular frequency goes into its cosine model?', answer: math`Multiply by $2\pi$ radians per cycle. The result is $4\pi\ \mathrm{rad/s}\approx 12.6\ \mathrm{rad/s}$.` },
      { prompt: 'In the outlet example, can downstream flow alone distinguish depths of 0.9 m and 1.1 m?', answer: 'Both depths exceed the 0.80 m threshold and give 0.40 m³/s. The outlet reading alone cannot distinguish the two depths. A separate depth reading would resolve them.' },
      { prompt: 'A vibration has a phase advance of 180°. What is that advance in radians?', answer: math`Multiply by $\pi/180$ radians per degree to get $\pi$ radians.` },
      { prompt: 'A vibration peaks at t = 0 before any phase advance and has period 4 s. If its phase is advanced by half a turn, when is its first positive peak after time zero?', answer: math`Starting from the unshifted peak at 4 s, advance by half a period. The peak occurs at $4-2=2\ \mathrm s$.` },
    ],
    knowledgeCheck: check('functions-check', 'Check operating regimes',
      item('choose-branch', 'An outlet has a coefficient of 0.25 m²/s and a cap of 0.30 m³/s. What is the flow at 1.6 m?',
        ['0.40 m³/s', '0.30 m³/s', '0.25 m³/s'], 1, 'The linear branch gives 0.40 m³/s. The cap limits the flow to 0.30 m³/s.')),
    sources: [precalculus('§1.2 Domain and Range', '1-2-domain-and-range'), precalculus('§3.7 Rational Functions', '3-7-rational-functions'), precalculus('§6.1 Graphs of the Sine and Cosine Functions', '6-1-graphs-of-the-sine-and-cosine-functions')],
  },
  {
    id: 'exponentials-and-logarithms',
    title: 'Exponentials and logarithmic ratios',
    summary: 'Translate proportional changes between linear, exponential and logarithmic descriptions.',
    outcome: 'Compute a time-to-threshold or a relative level and identify the reference behind it.',
    minutes: 13,
    prerequisites: ['engineering-functions'],
    intuition: 'When can you trust a thermometer brought indoors? Watch how quickly the gap between its reading and the room temperature shrinks.',
    mainFigure: 'logger-gap',
    figureAfter: 'A constant fraction per interval gives an exponential',
    conceptFigures: {
      'A logarithm recovers the exponent': 'wait-backwards',
      'Decibels express a ratio with a stated reference': 'power-quarter',
    },
    concepts: [
      {
        title: 'A constant fraction per interval gives an exponential',
        text: math`Suppose a sensor closes half its remaining gap each minute. A gap of 8 kelvin (K) shrinks to 4, then 2, then 1. A change of 1 K is the same size as a change of one degree Celsius. The fraction is always one half, even though the size of each drop gets smaller. This is **exponential decay**. The number $e$ is a fixed number, about 2.718. Using it as the base makes the time constant the wait for the gap to shrink to $1/e$, about 37% of its starting size. For decay, write $y(t)=y_0e^{-t/\tau}$, where $y$ is the remaining quantity or signed gap in the same unit as its initial value $y_0$, $t$ is elapsed time and the **time constant** $\tau>0$ is in the same time unit. After one time constant, the gap is $e^{-1}\approx0.368$ of its original value. The ratio $t/\tau$ keeps the exponent dimensionless.

A power law instead holds a constant factor for equal *ratios* of inputs. For example $V/V_{\mathrm{ref}}=(h/h_{\mathrm{ref}})^3$ goes up by a factor of eight whenever depth doubles, within the validity of that geometry.`,
      },
      {
        title: 'A logarithm recovers the exponent',
        text: math`The **natural logarithm** $\ln$ answers what power of $e$ produced a positive ratio. If $r=y/y_0>0$, the time for the exponential model to reach $r$ is $t=-\tau\ln(r)$. A **half-life**, the time to reach half the original gap, is $\tau\ln 2$. When a log is used for plotting measurements, first divide by a positive reference in the same units. The slope of $\ln(y/y_0)$ against time is $-1/\tau$ when the exponential model applies. A straight line in log–log coordinates suggests a power law over that range.`,
      },
      {
        title: 'Decibels express a ratio with a stated reference',
        text: math`The base-ten logarithm asks what power of 10 gives a number. For example, log₁₀(100) = 2 because 10² = 100. For same-kind positive powers $P$ and $P_{\mathrm{ref}}$, both in watts, the level difference in **decibels** (dB) is $10\log_{10}(P/P_{\mathrm{ref}})$. An amplitude ratio uses $20\log_{10}$ when power is proportional to amplitude squared with the same constant of proportionality. Specify the quantity and reference. Multiplying power ratios corresponds to adding their level differences. To add independent powers themselves, return to a linear power scale.`,
        derivation: math`The factor of 20 comes from $10\log_{10}(r^2)=20\log_{10}(r)$ for positive amplitude ratio $r$. Squaring the ratio is justified by the power relationship, so compare the proportionality constants before using the shortcut.`,
      },
    ],
    examples: [
      { title: 'Wait for an instrument to settle', text: math`A temperature logger's gap starts at $5.0\ \mathrm K$ and has $\tau=90\ \mathrm s$. A gap of $0.50\ \mathrm K$ corresponds to $r=0.10$, so $t=-90\ln(0.10)\approx207\ \mathrm s$. This predicts the time to reach the threshold if the surroundings stay constant and the logger follows one time constant.` },
    ],
    questions: [
      { prompt: 'A barrier reduces measured acoustic power to one tenth of its reference value. What power-level change does that represent?', answer: math`Use the dimensionless power ratio $0.10$. The change is $10\log_{10}(0.10)=-10\ \mathrm{dB}$. The negative sign represents a reduction relative to the stated reference.` },
      { prompt: 'A material’s excess temperature falls with a 40 s time constant. How long to reach half its initial excess?', answer: math`The ratio is $0.5$. The time is $-40\ln(0.5)\approx27.7\ \mathrm s$, assuming the surrounding temperature stays fixed.` },
    ],
    knowledgeCheck: check('logs-check', 'Check exponential and logarithmic reasoning',
      item('decay-ratio', 'Which factor remains after two time constants of exponential decay?',
        ['About 0.14', 'About 0.27', 'About 0.50'], 0, 'The two intervals multiply: e⁻¹ × e⁻¹ = e⁻² ≈ 0.135.')),
    sources: [precalculus('§4.7 Exponential and Logarithmic Models', '4-7-exponential-and-logarithmic-models'), decibels],
  },
];

export const complexRepresentation = [
  {
    id: 'complex-numbers',
    title: 'Complex numbers in two forms',
    summary: 'Represent a complex number with coordinates or with magnitude and angle, then choose the simpler form for the operation.',
    outcome: 'Convert a complex quantity into polar form, apply a rotation or scale and convert back.',
    minutes: 14,
    prerequisites: ['engineering-functions', 'exponentials-and-logarithms'],
    intuition: 'A vibration meter reports two numbers for one wobble. How big is the movement? Picture the numbers as two steps at right angles.',
    mainFigure: 'complex-numbers',
    figureAfter: 'Coordinates, magnitude and angle',
    conceptFigures: {
      'Add components, multiply rotations': 'turn-by-i',
      'Use angles to find powers and roots': 'two-roots',
    },
    concepts: [
      {
        title: 'Coordinates, magnitude and angle',
        text: math`A complex number is a pair of steps, one sideways and one upwards or downwards. The **imaginary unit** $i$ satisfies $i^2=-1$. A **complex number** $z=a+ib$ has real part $a$ and imaginary part $b$, which share the units of $z$ when it represents a measurement. In the complex plane, also called an Argand diagram, the horizontal axis is real and the vertical axis is imaginary. The **magnitude** $|z|=\sqrt{a^2+b^2}$ has the same unit as $a$ and $b$. Its angle $\theta=\operatorname{atan2}(b,a)$ is measured anticlockwise from the positive real axis, in radians. Keep both signs when finding an angle. The function atan2 uses them to choose the correct quarter of the plane. For $z\ne0$, angles differing by $2\pi$ describe the same number. The **principal argument** picks one representative, here in $(-\pi,\pi]$. Zero has no direction.

Imagine a dot one unit from the origin rotating anticlockwise. Its horizontal coordinate is $\cos\theta$ and its vertical coordinate is $\sin\theta$. At angles $0$, $\pi/2$, and $\pi$, the horizontal and vertical pairs are $(1,0)$, $(0,1)$, and $(-1,0)$. The real and imaginary parts record those two projections of the same rotating dot.

Euler's formula names this unit rotation $e^{i\theta}=\cos\theta+i\sin\theta$. The three points can be written $1$, $i$, and $-1$. Two successive quarter turns multiply their rotations, giving $i\cdot i=-1$. Multiplying the whole point by a magnitude gives the polar form $z=|z|e^{i\theta}$, with the rotation and scale recorded separately.`,
      },
      {
        title: 'Add components, multiply rotations',
        text: math`Add or subtract real and imaginary parts separately. Multiply polar numbers by multiplying magnitudes and adding angles. Divide by a nonzero complex number by dividing magnitudes and subtracting angles. Thus multiplying by $i=e^{i\pi/2}$ rotates a point by 90°.

The **complex conjugate** $\overline z=a-ib$ reflects the point across the real axis. Since $z\overline z=|z|^2$, multiplying numerator and denominator by the denominator's conjugate is another way to divide in rectangular form.`,
      },
      {
        title: 'Use angles to find powers and roots',
        text: math`By De Moivre's theorem, raising $|z|e^{i\theta}$ to an integer power $n$ gives $|z|^n e^{in\theta}$, provided $z\ne0$ for negative $n$. To solve $w^n=z\ne0$ for positive integer $n$, take the magnitude $|z|^{1/n}$ and use the $n$ angles $(\theta+2\pi j)/n$ for integers $j=0,\ldots,n-1$. For $w^2=-4$ the two roots are $2i$ and $-2i$.`,
      },
    ],
    examples: [
      { title: 'Rotate two vibration coefficients', text: math`For $z=(-3+4i)\ \mathrm{mm}$, the magnitude is $5\ \mathrm{mm}$ and the angle is about $126.9^\circ$. Multiplication by $i$ gives $(-4-3i)\ \mathrm{mm}$, still $5\ \mathrm{mm}$, now at $216.9^\circ$ or principal angle $-143.1^\circ$. A single inverse tangent of $4/(-3)$ would place the original point in the wrong quadrant.` },
    ],
    questions: [
      { prompt: 'Divide the dimensionless number 3 + 4i by 1 + i. Use rectangular form.', answer: math`Multiply top and bottom by $1-i$. The numerator becomes $7+i$, and the denominator becomes $2$. The quotient is $3.5+0.5i$.` },
      { prompt: 'A coefficient is 2 mm at −30°. What is its conjugate?', answer: math`Reflect across the real axis. The conjugate has amplitude $2\ \mathrm{mm}$ and angle $+30^\circ$, or $(\sqrt3+i)\ \mathrm{mm}$.` },
    ],
    knowledgeCheck: check('complex-check', 'Check complex arithmetic',
      item('rotate-quarter-turn', 'What is i times (2 − 3i)?',
        ['−3 + 2i', '2 + 3i', '3 + 2i'], 2, 'Distribute i. Since i² = −1, the real term is −3i² = 3.')),
    sources: [precalculus('§3.1 Complex Numbers', '3-1-complex-numbers'), precalculus('§8.5 Polar Form of Complex Numbers', '8-5-polar-form-of-complex-numbers'), differentialEquations('lectures 5–6, complex arithmetic and exponentials')],
  },
  {
    id: 'phasors-and-phase',
    title: 'Phasors and phase',
    summary: 'Combine same-frequency sinusoids and distinguish the phase of each component from the phase of their sum.',
    outcome: 'Predict reinforcement or cancellation from a pair of compatible phasors.',
    minutes: 15,
    prerequisites: ['complex-numbers'],
    lab: 'phasor-sum',
    labPrompt: 'Move Relative phase from 60° to 120° and then to 180°. Compare the sum amplitude and the time trace at each setting.',
    labModelNote: 'Both contributors have a fixed amplitude of 2 mm and frequency of 1 Hz. The zero-phase trace sets the clock reference. At complete cancellation the sum has no phase.',
    intuition: 'Two machines shake the same floor. Each moves it by up to 2 mm at the sensor. Can they cancel each other out?',
    mainFigure: 'rotating-peak',
    figureAfter: 'Keep the shared clock outside the coefficient',
    conceptFigures: {
      'Add contributions before taking magnitude': 'closing-arrows',
    },
    concepts: [
      {
        title: 'Keep the shared clock outside the coefficient',
        text: math`Watch the tip of a rotating arrow from above. Its horizontal position gives the reading. Read Re as “take the horizontal part”. Two sinusoids at the same frequency share the same rotation over time. A **phasor** stores just the part specific to one sinusoid: its peak amplitude and starting phase. In the formula $Z=Ue^{i\phi}$, $U$ is the peak amplitude and $\phi$ is the starting phase. Its real time trace is $u(t)=\operatorname{Re}(Ze^{i\omega t})$ with displacement $u$ and phasor $Z$ in the same length unit, phase $\phi$ in radians, angular frequency $\omega$ in rad/s and time $t$ in seconds. Taking the real part gives the cosine measured by the sensor. A delay of $\Delta t$ seconds multiplies the phasor by $e^{-i\omega\Delta t}$, so positive delay means negative phase in this convention. A signal leads when its peak comes earlier and lags when its peak comes later. For shifts smaller than half a cycle, a lead has positive phase here and a lag has negative phase.

An instrument that instead reports cosine and sine coefficients $a$ and $b$ for $a\cos(\omega t)+b\sin(\omega t)$ has phasor $a-ib$ under this convention. Check the sign and the time reference when comparing instruments.`,
      },
      {
        title: 'Add contributions before taking magnitude',
        text: math`**Superposition** means the model adds the individual responses. For two contributions to the same measured quantity at the same frequency and reference time, add the rectangular coefficients $Z_1+Z_2$. The sum magnitude is the resulting peak, and its argument gives the resulting phase. Equal, opposite phasors cancel exactly. The angle of a zero sum is undefined.

If the frequency differs, the relative angle changes with time. Add the changing readings at each instant instead of adding fixed phasors. If the structure or sensor saturates, the model that adds individual responses may itself fail.`,
        derivation: math`For two equal amplitudes $U$ with phases $0$ and $\phi$, factor the sum as $U(1+e^{i\phi})=2U\cos(\phi/2)e^{i\phi/2}$. In the range $-\pi<\phi<\pi$, the cosine factor is positive, so the sum phase is $\phi/2$.`,
      },
    ],
    examples: [
      { title: 'Two equal contributors one third of a turn apart', text: math`At $0^\circ$ and $120^\circ$, the $2\ \mathrm{mm}$ contributors are $(2+0i)\ \mathrm{mm}$ and $(-1+i\sqrt3)\ \mathrm{mm}$. Their sum is $(1+i\sqrt3)\ \mathrm{mm}$, or a $2\ \mathrm{mm}$ peak at $60^\circ$. The result assumes a linear response at the same sensor and one stable frequency.` },
    ],
    questions: [
      { prompt: 'The observed copy of a 2 Hz displacement signal is delayed by 0.125 s. What is its phase relative to the original?', answer: math`The phase change is $-\omega\Delta t=-2\pi(2)(0.125)=-\pi/2$ radians, or $-90^\circ$, with the course's cosine convention.` },
      { prompt: 'A 3 mm peak leads a 1 mm peak by 180° at the same frequency. What peak remains?', answer: math`With the larger phasor as phase zero, the smaller has rectangular value $-1\ \mathrm{mm}$. The sum is $2\ \mathrm{mm}$ at the larger contributor's phase.` },
    ],
    knowledgeCheck: check('phasor-check', 'Check phase and superposition',
      item('orthogonal-sum', 'Two 2 mm peaks at the same frequency are 90° apart. What is the combined peak?',
        ['2.00 mm', '2.83 mm', '4.00 mm'], 1, 'The rectangular sum has two perpendicular components of 2 mm, so its magnitude is √8 mm.')),
    sources: [differentialEquations('lectures 6–7, complex exponentials and sinusoidal response')],
  },
];
