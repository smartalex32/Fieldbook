import { dlmf, fnc, ieee } from './sources.js';

const math = String.raw;

export const errorLessons = [
  {
    id: 'binary-floating-point',
    title: 'Binary floating-point and precision',
    summary: 'Predict the effect of rounding a value to the nearest representable binary number.',
    outcome: 'Predict when a binary32 calculation loses a small increment and explain how to preserve it.',
    minutes: 12,
    intuition: 'A clock stops showing every second as its count grows.',
    mainFigure: 'binary-tiles',
    figureAfter: 'A finite binary significand',
    conceptFigures: {
      'Spacing grows with magnitude': 'binary-floating-point',
    },
    lab: 'clock-spacing',
    labOptions: { mode: 'clock-spacing' },
    labPrompt: 'Compare the stored offset with the requested one. Lower the exponent to 23. When does the clock move?',
    labModelNote: 'These are positive powers of two in the normal range of binary32. Equal distances round to the value with an even last bit.',
    concepts: [
      { title: 'A finite binary significand', text: math`A computer keeps a limited number of digits and a scale. The stored digits are the significand. The exponent sets the scale. A computer can store only a finite set of numbers. **Binary floating-point** records a sign, a limited number of binary digits and a power of two that sets the scale. A normal binary floating-point number has the form $(-1)^s m 2^e$ where $s$ is the sign bit, $1\le m<2$ is the significand and $e$ is an integer exponent. The format limits both the number of bits in $m$ and the range of $e$. Binary32 has 24 bits of normal precision and binary64 has 53, including the implicit leading 1. For example, $0.625 = 2^{-1}+2^{-3}$ is exact in both. The binary expansion of decimal 0.1 repeats, so storing it requires rounding.` },
      { title: 'Spacing grows with magnitude', text: math`Inside $[2^e,2^{e+1})$, normal numbers with $p$ significand bits are spaced by $2^{e-p+1}$. With round-to-nearest, ties-to-even, a midpoint goes to the value with even last significand bit. For a tiny format with three significand bits at exponent zero, the representable values are 1.00₂, 1.01₂, 1.10₂ and 1.11₂, or 1, 1.25, 1.5 and 1.75. The midpoint 1.375 lies equally far from the neighbours 1.25 and 1.50. It rounds to 1.50 because 1.10₂ ends in 0. By contrast, 1.30 rounds to 1.25 because that neighbour is closer. At 1 the upward gap is $2^{-52}$ in binary64 and the unit roundoff is $u=2^{-53}$. For a normal rounded result away from overflow and underflow, $\mathrm{fl}(x)=x(1+\delta)$ with $|\delta|\le u$. The absolute size of that error depends on the scale of $x$.` },
      { title: 'Range and exceptional values', text: 'The exponent limits finite magnitudes. Near zero, subnormal values extend the range with fixed spacing, so the usual relative bound can fail. An overflow under round-to-nearest can produce infinity. Invalid operations such as zero divided by zero produce NaN. Check for finite inputs and outputs before passing values to a solver.' },
    ],
    examples: [
      { title: 'A one-second increment on a large clock', text: math`Binary32 spacing on $[2^{24},2^{25})$ is $2^{24-24+1}=2$ s for a timestamp in seconds. $2^{24}+1$ s lies halfway between $2^{24}$ s and $2^{24}+2$ s and rounds to $2^{24}$ s. If an integer clock retains both timestamps, first choose the starting timestamp as origin and subtract it in the integer representation. The offsets are 0 and 1 s, which binary32 stores exactly. If both absolute times are converted first, both store as 2²⁴ s. Subtracting those rounded values gives 0 s and cannot recover the second. For a typical epoch count around 1.8 billion seconds, the exponent is 30. Binary32 spacing is 128 s, which erases millisecond detail, while binary64 spacing is about 2.38 × 10⁻⁷ s.` },
    ],
    questions: [
      { prompt: 'In the tiny three-bit binary format, the clock reads 1.125 s and its origin is 1.000 s. What elapsed time do you get if you round both timestamps before subtracting?', answer: 'The midpoint 1.125 s rounds to 1.00₂ = 1.000 s. The difference of the stored timestamps is 0 s.' },
      { prompt: 'In the tiny three-bit binary format, the clock reads 1.125 s and its origin is 1.000 s. What elapsed time do you get if subtraction happens exactly before rounding?', answer: 'The difference is 0.125 s, an exact binary fraction if the format supports exponent −3.' },
      { prompt: 'What is the binary32 spacing just above 1 s? Express it in seconds.', answer: math`Use $e=0$ and $p=24$, giving $2^{-23}\,\mathrm{s}\approx 1.19\times10^{-7}\,\mathrm{s}$. Moving up a power of two doubles the spacing.` },
      { prompt: 'Will binary64 represent decimal 0.1 exactly if the interface displays 0.100000?', answer: 'The binary expansion still repeats. Printed digits are a formatting decision. Binary64 stores a nearby representable value.' },
    ],
    takeaways: 'Choose a representation for both the range and the differences the calculation must retain.',
    sources: [ieee, dlmf(1, 'Floating-point arithmetic, Table 3.1.1')],
  },
  {
    id: 'error-and-convergence',
    title: 'Error sources and convergence',
    summary: 'Separate finite arithmetic, approximation and measurement effects, then estimate an observed refinement rate.',
    outcome: 'Use a fixed reference and two refinements to estimate convergence order while holding other error sources fixed.',
    minutes: 14,
    prerequisites: ['binary-floating-point'],
    intuition: 'Two volume estimates disagree. Which can you compare with a known answer?',
    mainFigure: 'volume-miss',
    figureAfter: 'Use a reference and a scale',
    conceptFigures: {
      'Recognise the range where a rate applies': 'order-line',
    },
    concepts: [
      { title: 'Use a reference and a scale', text: math`Give the absolute error in the original units first. Divide by a non-zero reference only if you want a relative comparison. For reference $q$ and estimate $\hat q$, the signed error is $\hat q-q$ and the absolute error is $|\hat q-q|$, in the units of $q$. Relative error divides the absolute error by $|q|$ when $q\ne0$. Near zero, use a meaningful absolute tolerance with units, such as a sensor resolution. Record the reference and its own uncertainty.` },
      { title: 'Track the source of each difference', text: 'Roundoff comes from finite precision. Truncation comes from a finite approximation, such as using a straight line to stand in for a curve over a short distance. Discretisation replaces continuous variables with a finite time or spatial grid. Truncation of a local derivative formula contributes to its discretisation error. An iterative solver may add further error when stopped early. Sensor bias and idealised physics also affect agreement with measurements and can persist at very fine resolution.',
        details: math`A per-step error can propagate through later steps. For a scalar recurrence with error update $e_{n+1}=a e_n+\delta_n$, $a$ is the step's error multiplier and $\delta_n$ is fresh roundoff or local approximation error in solution units. When $a=1$ and every $\delta_n=0.002$ m, five steps from an exact start accumulate 0.010 m. With $a=0.5$ the same five errors contribute about 0.00388 m. Signs and amplification matter when combining sources.` },
      { title: 'Recognise the range where a rate applies', text: math`A method **converges** under refinement if the numerical result approaches the target. In an **asymptotic range**, the step is small enough for one term to dominate the error. A leading error $E(h)\approx C h^p$ gives $p\approx\log(E(h)/E(h/2))/\log 2$. Here $h$ is the spacing and $p$ is the order. This comparison requires the same quantity, same problem, and a leading term that dominates. When roundoff, iteration error, discontinuities or changes in another spacing dominate, two runs can give a misleading estimate.` },
    ],
    examples: [
      { title: 'A controlled logger replay', text: math`Replay one noiseless signal with known integral. Absolute errors at $h=2,1,0.5$ s are $0.8,0.2,0.05$ m³. Both error ratios are 4, giving $p\approx 2$. If that regime persists, another halving predicts about $0.0125$ m³. Repeat the comparison at the finer step to test the prediction.` },
    ],
    questions: [
      { prompt: 'A result has errors 0.04 m and 0.02 m at spacings 0.2 m and 0.1 m. Estimate the order in this range.', answer: 'The error ratio is 2 and the spacing ratio is 2, giving order 1. Compare another pair before using that rate to forecast effort.' },
      { prompt: 'A calibrated benchmark shows second-order convergence, while a field comparison plateaus at 0.2 m³. What would you isolate next?', answer: 'Check the remaining numerical error against the benchmark and compare the plateau with sensor uncertainty, inputs and modelling assumptions. Refinement alone cannot identify the cause of a field discrepancy.' },
    ],
    takeaways: 'Hold the reference, observation point and problem fixed. Check two ratios and report the interval over which the rate was observed.',
    sources: [dlmf(1, 'Error measures'), fnc('5.5', 'Convergence of finite differences', 'fd-converge')],
  },
  {
    id: 'conditioning-and-stability',
    relevance: 'Review [Derivatives and local rates](#course/applied-engineering-mathematics/rates-and-derivatives) if you need a reminder of how slopes describe changes.',
    title: 'Conditioning, stability and error propagation',
    summary: 'Distinguish sensitivity of the underlying problem from errors introduced by an algorithm.',
    outcome: 'Estimate a first-order input error and choose an equivalent formula that avoids cancellation.',
    minutes: 15,
    prerequisites: ['error-and-convergence'],
    intuition: 'Can a gauge resolve a tiny level difference?',
    mainFigure: 'gauge-bands',
    figureAfter: 'The problem can amplify input errors',
    conceptFigures: {
      'Different formulas can compute the same map': 'lost-increment',
    },
    concepts: [
      { title: 'The problem can amplify input errors', text: math`If the question asks for the difference of two close readings, the gauges themselves may limit the answer. **Conditioning** asks how much the exact answer changes when the inputs change a little. If two water levels differ by only a millimetre, even small errors in either level can change that difference substantially. The **derivative** $f'(x)$ is the local slope, so a small input change is multiplied by about that slope. For a smooth function, keeping the value and slope in a **Taylor expansion** gives $\Delta y \approx f'(x)\Delta x$ for small input change $\Delta x$. If $x$ and $f(x)$ are nonzero, the relative condition number is $|xf'(x)/f(x)|$. With several inputs, a **partial derivative** is the slope when one input varies and the others stay fixed. Multiply each slope by the change in its input, then add the results to estimate the total change. A conservative first-order bound sums the absolute contributions. This bound assumes the changes are small enough to ignore higher terms.` },
      { title: 'The algorithm controls additional error', text: 'Forward error compares the computed answer with the exact answer for the original input. A backward error asks how much input must change to make the computed answer exact. A backward stable algorithm keeps that perturbation small on an appropriate input scale. Good conditioning then makes small backward errors translate into small forward errors. With poorly conditioned data, even a stable algorithm can lose useful digits.' },
      { title: 'Different formulas can compute the same map', text: math`Sometimes the subtraction comes only from the formula. Rearranging it can then save the small change. For small positive $x$, direct evaluation of $\sqrt{1+x}-1$ subtracts nearly equal numbers. Errors already present in the square root can dominate the difference. Rationalising gives $x/(\sqrt{1+x}+1)$, which divides by a quantity near 2. Near zero the original mathematical map is well-conditioned in relative terms because $f(x)\approx x/2$. The large relative loss comes from the direct formula.

Try $x=10^{-18}$ in binary64. Adding it to 1 rounds back to 1. The direct formula returns zero, while the exact answer is about $5\times10^{-19}$. That difference is the absolute forward error. Only an input of zero gives an exact answer of zero, so the required change in input is 100%. That is the relative backward error. The rearranged formula returns about $5\times10^{-19}$, the exact answer for an input very close to the original.` },
    ],
    examples: [
      { title: 'Propagate two level errors', text: math`The level difference is $2.002-2.000=0.002$ m. Each reading may shift by $0.001$ m, so the worst-case absolute change of their difference is $0.002$ m. For example, shifting the first up and the second down produces $0.004$ m. Reading more digits into the solver leaves the original measurement bound in place.` },
    ],
    questions: [
      { prompt: 'An ideal tank uses V = Ah with fixed A = 4 m². Estimate the volume change from a +0.003 m level perturbation.', answer: math`Here $\partial V/\partial h=A=4\,\mathrm{m}^2$. Multiplying by $0.003$ m gives $+0.012$ m³. The estimate is exact for this linear map.` },
      { prompt: 'In binary64, 1 + 10⁻¹⁸ rounds to 1. What does the direct expression for the change in square root return?', answer: 'It subtracts 1 from the rounded square root of 1 and returns zero.' },
      { prompt: 'In binary64, 1 + 10⁻¹⁸ rounds to 1. What does the rearranged expression for the change in square root return?', answer: 'It divides $10^{-18}$ by a denominator essentially equal to 2 and gives about $5\\times10^{-19}$.' },
    ],
    takeaways: 'Perturb the data to assess conditioning. Compare mathematically equivalent implementations to investigate algorithmic loss.',
    sources: [dlmf(1, 'Floating-point arithmetic and error measures'), fnc('1.2', 'Conditioning', 'conditioning'), fnc('1.3', 'Stability', 'stability')],
  },
];

export const rootLessons = [
  {
    id: 'bracketed-roots',
    title: 'Bracket a root and bound its error',
    summary: 'Use a sign change and continuity to locate a root and bound its position.',
    outcome: 'Carry out bisection updates and use the remaining bracket to certify an absolute tolerance.',
    minutes: 14,
    prerequisites: ['error-and-convergence'],
    intuition: 'What depth gives two cubic metres per second?',
    lab: 'root-comparison',
    labOptions: { initialIterations: 2, bracketOnly: true },
    labPrompt: 'Increase Iterations from 2 to 5. Compare the bisection midpoint error with the bracket bound.',
    labModelNote: 'The calibration is restricted to positive depths. Its exact root supplies a benchmark. A sign bracket would still give a position bound if that exact root were unavailable.',
    mainFigure: 'depth-zero',
    figureAfter: 'Turn a target into a zero',
    conceptFigures: {
      'Halve the interval': 'bracketed-roots',
    },
    concepts: [
      { title: 'Turn a target into a zero', text: math`Subtract the target flow from the calculated flow. This difference is the residual. To guarantee a crossing from opposite signs, the curve must be continuous throughout the interval. If a continuous prediction $Q(x)$ must reach target $Q_*$, solve $f(x)=Q(x)-Q_*=0$ on the physical domain. A zero is a **root**. If finite endpoint values are nonzero with opposite signs, continuity guarantees at least one root in between. An exact endpoint zero can be returned immediately. A sign change across a pole does not give the guarantee. A root that just touches zero may have no sign change.` },
      { title: 'Halve the interval', text: math`Evaluate $f(m)$ at midpoint $m=a+(b-a)/2$ on a bounded engineering interval $[a,b]$. If it is zero, stop. Otherwise keep the half whose endpoints have opposite signs. After $n$ successful halvings the width in exact arithmetic is $(b-a)/2^n$, and the new centre lies within half that width of at least one root. If floating-point rounding makes the midpoint equal an endpoint, report stagnation or the existing bound.` },
      { title: 'Translate a tolerance into a budget', text: math`With initial width $W$ and desired absolute error $\tau$, choose a nonnegative integer $n$ with $W/2^{n+1}\le\tau$ if reporting the centre after $n$ halvings. Cache endpoint values and use one new evaluation per halving. Safeguarded hybrids use fast proposals and keep a bracket to fall back on. They are useful when evaluating the model is expensive.` },
    ],
    examples: [
      { title: 'Depth for a normalised flow target', text: math`Let $x$ be depth divided by 1 m. In this ideal calibration $Q=x^2\,\mathrm{m^3/s}$. Target 2 m³/s gives $f(x)=x^2-2$ and a bracket $[1,2]$. At 1.5 the residual, the computed mismatch f(1.5), is 0.25, so keep $[1,1.5]$. At 1.25 the residual is $-0.4375$, so keep $[1.25,1.5]$. Its centre gives 1.375 m with a certified bound of 0.125 m under the model.` },
    ],
    questions: [
      { prompt: 'How many halvings of a 1 m bracket guarantee that the final centre is within 0.01 m of a root?', answer: math`Six. At five halvings the half-width is $1/2^6\approx0.015625$ m. At six it is $1/2^7\approx0.0078125$ m.` },
      { prompt: 'Why does a positive residual at both ends fail to rule out a root?', answer: 'The curve may cross twice or touch zero between the endpoints. For example, the continuous function f(x) = (x − 1)² has a zero at 1 and positive values at 0 and 2.' },
    ],
    takeaways: 'A valid bracket gives a position guarantee with units, even on a shallow curve.',
    sources: [dlmf(8, 'Nonlinear equations, bracketing and bisection'), fnc('4.1', 'The rootfinding problem', 'rootproblem')],
  },
  {
    id: 'open-root-solvers',
    title: 'Newton, secant and safeguarded steps',
    relevance: 'Before making a Newton step, review [Derivatives and local rates](#course/applied-engineering-mathematics/rates-and-derivatives) or bring equivalent slope skills.',
    summary: 'Compare open root updates with a bracketed method and diagnose failure.',
    outcome: 'Select a root solver using derivative availability, start quality, domain and error tolerance.',
    minutes: 15,
    prerequisites: ['conditioning-and-stability', 'bracketed-roots'],
    intuition: 'Can a straightedge find the crossing faster?',
    lab: 'root-comparison',
    labPrompt: 'Set Newton start to 0.10 m, then return to 2.50 m. Compare the first updates and the final position errors after four iterations.',
    labModelNote: 'Bisection uses a separate fixed bracket. The secant trace starts at the selected depth and the selected depth plus 0.5 m. A positive model domain allows a Newton jump beyond the plotted range.',
    mainFigure: 'tangent-jump',
    figureAfter: 'Newton follows a tangent',
    conceptFigures: {
      'A secant estimates the slope': 'chord-jump',
    },
    concepts: [
      { title: 'Newton follows a tangent', text: math`Extend the tangent to the zero line. Read its crossing as a proposed next depth. A horizontal tangent gives no unique crossing. At $x_k$, the tangent crosses zero at $x_{k+1}=x_k-f(x_k)/f'(x_k)$. The derivative has units of residual per input, so the correction has input units. At a smooth simple root with a sufficiently close start and nonzero slope, the error can shrink quadratically. Outside that local regime, a flat slope can make a huge step and a step can leave the physical domain.` },
      { title: 'A secant estimates the slope', text: math`Replace $f'(x_k)$ with $(f(x_k)-f(x_{k-1}))/(x_k-x_{k-1})$. Two starting values are needed, and thereafter each update can reuse the last residual. Under suitable local smoothness and a simple root, the method converges faster than linearly, with order about 1.618. Nearly equal residuals can cause an unreliable update. A fixed-point update $x_{k+1}=g(x_k)$ is another option. For example, $g(x)=(x+2/x)/2$ leaves $\sqrt{2}$ fixed and maps a start of 1.5 to about 1.4167. Check that updates stay in the region where the slope magnitude is less than one.` },
      { title: 'Stop using evidence appropriate to the problem', text: math`Near a simple root $x_*$, $f(\hat x)\approx f'(x_*)(\hat x-x_*)$. A **residual** measures how far the function is from zero. On a nearly flat curve it can be small even when the input is far from the root. Use a physical bracket when available, and reject fast proposals outside it or when they make inadequate progress. Monitor non-finite values, iteration limits and step stagnation. A small step is useful diagnostic evidence, especially alongside a scaled residual and slope or bracket evidence.` },
    ],
    examples: [
      { title: 'Take a Newton update on the station curve', text: math`For $f(x)=x^2-2$ and $x_0=1.5$, the residual is 0.25 and derivative is 3. The first update is $1.5-0.25/3=1.41667$, implying depth 1.41667 m. Starting instead at 0.10 m gives a first iterate of 10.05 m, far beyond the initial bisection bracket $[1,2]$ m. A safeguarded solver rejects that proposal and uses the bracket midpoint, 1.5 m.` },
    ],
    questions: [
      { prompt: 'For f(x) = x² − 2, take the first secant update with x₀ = 1 and x₁ = 2.', answer: math`Residuals are $-1$ and $2$, so the secant slope is $3/1=3$. Update from $x_1$ to $2-2/3=4/3$, or about 1.333 in normalised depth.` },
      { prompt: 'Near a root, a flow residual is 0.002 m³/s and the local slope is 0.01 (m³/s)/m. What position error does linearisation predict?', answer: 'Divide the residual by the slope. The estimate is 0.2 m if the slope stays representative over that distance.' },
      { prompt: 'Does a residual of 0.002 m³/s establish 0.01 m accuracy near a root with slope 0.01 (m³/s)/m?', answer: 'No. The residual and local slope imply an approximate error of 0.2 m, too large for the stated claim.' },
    ],
    takeaways: 'Fast local progress requires a suitable start. Keep a physical bracket when the application needs a reliable position bound.',
    sources: [dlmf(8, 'Nonlinear equations, Newton and secant methods'), fnc('4.2', 'Fixed point iteration', 'fixed-point')],
  },
];
