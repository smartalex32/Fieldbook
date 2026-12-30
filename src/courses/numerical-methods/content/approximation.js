import { dlmf, fnc } from './sources.js';

const math = String.raw;

export const approximationLessons = [
  {
    id: 'interpolation-and-splines',
    title: 'Interpolate samples with polynomials and splines',
    summary: 'Compare global and piecewise interpolants and identify where exact sample agreement can mislead.',
    outcome: 'Choose a reconstruction for a smooth sampled signal and test it between sample locations.',
    minutes: 15,
    prerequisites: ['error-and-convergence', 'direct-linear-solvers'],
    intuition: 'What happened between two thermometer readings?',
    lab: 'interpolation-comparison',
    labPrompt: 'Raise Sample intervals from 6 to 12. At position 0.9, which curve moves away from the exact reading?',
    labModelNote: 'All methods pass through the noiseless nodes of the known benchmark curve. Each maximum is measured on a dense display grid, so it is a sampled estimate of the continuous maximum.',
    mainFigure: 'thermal-chord',
    figureAfter: 'Start with two neighbouring samples',
    conceptFigures: {
      'Know what a global polynomial guarantees': 'runge-edge',
      'Join local cubics smoothly': 'spline-join',
    },
    concepts: [
      { title: 'Start with two neighbouring samples', text: math`A curve through every dot can still miss between dots. Interpolation estimates values inside the sampled domain with a function that passes through the observed nodes. For neighbours $(x_0,y_0),(x_1,y_1)$, use $(1-w)y_0+wy_1$ with $w=(x-x_0)/(x_1-x_0)$. For smooth functions the piecewise linear value error scales as $O(h^2)$ with maximum spacing $h$. The slope usually jumps at nodes. Outside the sampled domain the same expression extrapolates, and its error can grow quickly.` },
      { title: 'Know what a global polynomial guarantees', text: math`Distinct nodes $x_0,\ldots,x_n$ determine a unique interpolating polynomial of degree at most $n$. In the Lagrange basis,

$$
p(x)=\sum_{i=0}^n y_i\prod_{j\ne i}\frac{x-x_j}{x_i-x_j}.
$$

Each basis is 1 at its own node and 0 at the others. Barycentric evaluation is a more efficient form. A high-degree polynomial at equally spaced nodes may oscillate near endpoints even in exact arithmetic, as the Runge benchmark $1/(1+25x^2)$ demonstrates. If nodes can be chosen, clustering Chebyshev nodes near the endpoints can improve global polynomial interpolation of smooth functions.` },
      { title: 'Join local cubics smoothly', text: 'A **cubic spline** uses a separate cubic curve between each pair of samples. It passes through each sample, and at each interior join the slopes and the rates of change of those slopes agree. Two end conditions close the system. A natural spline sets second derivatives at both ends to zero. A clamped spline prescribes endpoint slopes. Cubic smoothness alone does not guarantee monotonicity. Use linear interpolation or a shape-preserving piecewise cubic if overshoot would violate a physical limit.' },
    ],
    examples: [
      { title: 'Fill a short gap in a weather trace', text: math`A sensor reads 280 K at 0 s and 286 K at 6 s. The linear estimate at 2 s has weight $2/6=1/3$, giving $280+(286-280)/3=282$ K. A changing rate inside the gap can change the estimate. If the temperature rose and fell quickly between readings, no curve through these two samples can reveal it.` },
    ],
    questions: [
      { prompt: 'Two interpolants match every sample. One produces negative water levels between positive readings. Which check caught a failure the training residual missed?', answer: 'The between-node physical bound caught overshoot. At the measured nodes both have zero residual. Compare values on a denser grid and consider a shape-preserving method.' },
      { prompt: 'What does a natural spline prescribe at each endpoint?', answer: 'It sets the second derivative to zero. The endpoint slopes can be nonzero and follow from the fitted pieces.' },
    ],
    takeaways: 'Evaluate between nodes. Choose smoothness, end conditions and physical bounds based on the intended use.',
    sources: [dlmf(3, 'Interpolation, Lagrange interpolation'), fnc('5.3', 'Cubic splines', 'splines'), fnc('9.3', 'Stability of polynomial interpolation', 'stability-1')],
  },
  {
    id: 'least-squares-approximation',
    title: 'Fit polynomial models with least squares',
    summary: 'Fit a low-degree trend to noisy data and distinguish residual quality from coefficient accuracy and prediction quality.',
    outcome: 'Construct a polynomial design matrix and choose a reliable fit and a prediction check.',
    minutes: 15,
    prerequisites: ['interpolation-and-splines', 'direct-linear-solvers'],
    intuition: 'Three pressure readings refuse to line up.',
    mainFigure: 'pressure-misses',
    figureAfter: 'Fit a basis in an overdetermined system',
    conceptFigures: {
      'Use QR and diagnose rank': 'centred-basis',
    },
    concepts: [
      { title: 'Fit a basis in an overdetermined system', text: math`For readings $(x_i,y_i)$, choose scaled predictor $z_i=(x_i-x_c)/s$, where centre $x_c$ and positive scale $s$ have the units of $x$. The degree-$d$ model uses design row $[1,z_i,\ldots,z_i^d]$. With matrix $X$ formed from those rows and coefficients $\beta$, least squares minimises $\|X\beta-y\|_2^2$, the sum of squared reading residuals. With more observations than coefficients, the goal is a trend and exact agreement is generally impossible.` },
      { title: 'Use QR and diagnose rank', text: math`QR factorisation turns the independent design columns into perpendicular unit arrows and records the weights needed to reconstruct each original column. Your model can vary only in the directions represented by the columns of $X$. At the best fit, none of those directions can reduce the squared residual further. The residual is perpendicular to all the columns, giving $X^TX\beta=X^Ty$. The matrix $X^TX$ is called the **Gram matrix**. The normal equations square the 2-norm condition number of full-column-rank $X$. Instead, thin QR writes $X=QR$ with orthonormal columns of $Q$ and upper triangular $R$. Solve $R\beta=Q^Ty$. A rank-revealing factorisation or singular value decomposition helps when columns are nearly dependent. Scaling and a better basis can improve the coefficient problem.` },
      { title: 'Separate fitting from checking predictions', text: 'Higher degree can decrease the training residual while amplifying noise and worsening predictions. Reserve independent calibration points or use a split that respects time dependence. Inspect residuals across the operating range and compare predictions in the units that matter. Numerical conditioning and statistical uncertainty require separate assessments.' },
    ],
    examples: [
      { title: 'Solve two coupled fit coefficients with QR', text: math`Take pressures 100, 101 and 104 kPa at 0, 1 and 2 h. Use uncentred, dimensionless $z=t/(1\,\mathrm{h})$. The two design columns $a=[1,1,1]^\mathsf T$ and $b=[0,1,2]^\mathsf T$ have dot product 3. Normalise $a$ to $q_1=a/\sqrt3$. The projection coefficient $q_1^\mathsf Tb$ is $\sqrt3$. Subtract $\sqrt3q_1$ from $b$ to get $[-1,0,1]^\mathsf T$, of norm $\sqrt2$. Dividing gives $q_2$.

The triangular system from the two projection rows is

$$
\begin{bmatrix}\sqrt3&\sqrt3\\0&\sqrt2\end{bmatrix}
\begin{bmatrix}\beta_0\\\beta_1\end{bmatrix}
=
\begin{bmatrix}305/\sqrt3\\4/\sqrt2\end{bmatrix}\mathrm{kPa}.
$$

The lower row gives $\beta_1=2$ kPa. Substituting into the upper row gives $\beta_0=305/3-2=99.667$ kPa. Predicted pressures are 99.667, 101.667 and 103.667 kPa. If all three predictors had been the same, the second orthogonal component would vanish and the rank warning would mean that slope and intercept could not be identified separately. With this identifiable fit, a large error on a new calibration point would instead show that the fitted line did not predict that reading well.` },
      { title: 'Check the fit in centred coordinates', text: math`Use the same data, with $z=(t-1\,\mathrm{h})/(1\,\mathrm{h})$. The design columns $[1,1,1]^T$ and $[-1,0,1]^T$ are perpendicular. Projecting gives intercept $(100+101+104)/3=101.667$ kPa and slope coefficient $(-100+104)/2=2$ kPa. Predicted readings are $99.667,101.667,103.667$ kPa. The measured-minus-predicted residuals sum to zero and have zero dot product with the scaled time column.` },
    ],
    applications: 'Fit pressures [100, 100.5, 101.1, 101.75, 102.55, 103.5] kPa at hours 10000 through 10005. In a raw cubic design, the final row contains powers up to roughly 10¹². Centre at 10002.5 h and divide by 2.5 h, then the corresponding scaled row is [1, 1, 1, 1]. In binary64, the scaled matrix has a 2-norm condition number about 6.91 (about 47.8 after forming the normal equations), while the raw matrix is numerically close to rank deficient. Use thin QR on the scaled columns. At a held-out time of 10003.5 h, the prediction is about 102.136 kPa. Against a separate 102.160 kPa reading, the absolute prediction error is about 0.024 kPa. Use multiple holdouts for a performance claim.',
    questions: [
      { prompt: 'Keep the uncentred design columns from the worked fit and use readings 10, 12 and 16 kPa. What triangular right-hand side results after projecting onto the orthonormal columns?', answer: 'The transformed readings are 38/√3 and 6/√2 kPa.' },
      { prompt: 'Keep the uncentred design columns from the worked fit and use readings 10, 12 and 16 kPa. What slope coefficient does triangular back-substitution give?', answer: 'The second row divides 6/√2 kPa by the second diagonal entry √2, yielding 3 kPa per design-coordinate unit.' },
      { prompt: 'Keep the uncentred design columns from the worked fit and use readings 10, 12 and 16 kPa. What intercept does the fitted line have?', answer: 'With slope coefficient 3, the first triangular row gives 38/3 − 3 ≈ 9.667 kPa. Prediction on fresh observations still needs separate evidence.' },
      { prompt: 'What is the quadratic design row at z = −0.5?', answer: 'Use [1, z, z²], giving [1, −0.5, 0.25].' },
      { prompt: 'What units do the coefficients of a quadratic design in dimensionless z have when its readings are in kelvins?', answer: 'Every design entry is dimensionless, so each coefficient carries kelvins.' },
      { prompt: 'A full column rank least-squares design has 2-norm condition number 10⁵. What is the normal-equation matrix condition number?', answer: 'It is the square of the design\'s condition number, $(10^5)^2=10^{10}$.' },
      { prompt: 'A least-squares design has condition number 10⁵. What solving method avoids squaring that condition number?', answer: 'Use QR on the design matrix, with a rank or singular-value check when needed. Assess prediction on separate evidence.' },
    ],
    takeaways: 'Scale before building polynomial powers, use a stable factorisation and verify predictions on separate data.',
    sources: [{ label: 'LAPACK Users’ Guide, 3rd ed., Linear Least Squares (LLS) Problems', url: 'https://www.netlib.org/lapack/lug/node27.html' }, fnc('3.3', 'The QR factorisation', 'qr'), dlmf(11, 'Approximation techniques, least squares')],
  },
  {
    id: 'numerical-differentiation',
    title: 'Differentiate sampled signals',
    summary: 'Balance finite-difference truncation with roundoff and measurement noise.',
    outcome: 'Select a derivative stencil and use an error curve to choose a useful spacing.',
    minutes: 15,
    prerequisites: ['conditioning-and-stability', 'interpolation-and-splines'],
    intuition: 'How fast was the water rising at five seconds? The gauge recorded the levels at four and six seconds.',
    lab: 'difference-error',
    labPrompt: 'Move Selected log₁₀ step from −2 to −10. Switch from binary64 to binary32 and compare where the central difference stops improving.',
    labModelNote: 'The smooth benchmark is a noiseless 1 V exponential with a 1 s time constant. Binary32 mode rounds sample values with Math.fround and evaluates the remaining arithmetic in binary64.',
    mainFigure: 'slope-window',
    figureAfter: 'Replace a local slope by nearby differences',
    conceptFigures: {
      'Small differences magnify input errors': 'noise-wedge',
    },
    concepts: [
      { title: 'Replace a local slope by nearby differences', text: math`A stencil lists the neighbouring readings to use and the weight to give each one. For a smooth signal $f$ and positive spacing $h$, the forward difference is $[f(t+h)-f(t)]/h$, with truncation error $O(h)$. The central difference is $[f(t+h)-f(t-h)]/(2h)$, with truncation error $O(h^2)$ when the third derivative is bounded nearby.

From 4 s to 6 s the level rises from 1.03 to 1.07 m. Divide the rise of 0.04 m by 2 s to estimate the slope at 5 s as 0.02 m/s. The straight line through the two readings is a **chord**. Its slope stands in for the slope of the **tangent** at the middle time.

For the dimensionless cubic $f(t)=t^3$ at $t=1$, the central difference gives $3+h^2$ and the exact slope is 3. Halving the spacing cuts the error to a quarter.

If the two available gaps are unequal, use their actual timestamps and a stencil derived for those gaps, such as by differentiating a fitted local quadratic. When samples are available only on one side, use a suitable one-sided stencil.`,
        derivation: math`Expand the two samples about $t$. Write $f_2$ and $f_3$ for the second and third derivatives at that time. The expansions start as $f(t)\pm hf'(t)+h^2f_2/2\pm h^3f_3/6$ for a sufficiently smooth function. Subtract the minus-side expansion from the plus-side expansion. Both copies of $f(t)$ and $h^2f_2/2$ cancel, while the slope terms add to $2hf'(t)$. The next surviving term is $h^3 f_3/3$. Dividing by $2h$ leaves a leading slope error of $h^2f_3/6$. For example, at $t=1$ in the dimensionless cubic $f(t)=t^3$, the two expansions are exactly $1\pm3h+3h^2\pm h^3$. The central difference gives $3+h^2$ and the exact slope is 3.` },
      { title: 'Small differences magnify input errors', text: math`If each measured value can differ by up to $\epsilon$ in signal units, the central derivative can differ by up to $\epsilon/h$ from the same stencil on exact samples. This is a worst-case bound, not a noise distribution. Finite arithmetic also adds absolute sample errors that are enlarged by division. Approximate truncation and roundoff terms $C h^2+D u/h$ explain why an intermediate step can work best. Here $u$ is the unit roundoff from the first lesson. The coefficients $C$ and $D$ scale the truncation and rounding terms respectively. The observed curve can be jagged when samples round to the same number.` },
      { title: 'Match the stencil to the signal and available data', text: 'An offline estimate may use later samples. A live derivative must use past and current data or accept a delay. Fitting a smooth local polynomial before differentiating can suppress noise at the cost of bandwidth. Interpolating extra points into a fixed noisy record does not create independent measurements. Check the response on a known signal at a relevant frequency.' },
    ],
    examples: [
      { title: 'Slope of a rising level', text: math`At times 4 s and 6 s, the readings are 1.03 m and 1.07 m. The central estimate at 5 s is $(1.07-1.03)/2=0.02$ m/s. With each level uncertain by at most 0.002 m, the slope perturbation from those readings is bounded by $0.002/1=0.002$ m/s before considering truncation.` },
    ],
    questions: [
      { prompt: 'When h is halved, how does the leading central-difference truncation error change?', answer: 'The leading term is proportional to h², so it falls to about a quarter.' },
      { prompt: 'When h is halved and the absolute reading uncertainty stays fixed, how does the worst-case central-difference measurement error bound change?', answer: 'The bound is inversely proportional to h, so it doubles.' },
      { prompt: 'Why might computing the slope from two adjacent samples of a nearly constant signal give zero?', answer: 'Both values can round to the same stored value. The resulting finite difference can be zero even when the analytic slope is nonzero.' },
    ],
    takeaways: 'A finer derivative stencil spacing trades lower truncation against greater sensitivity to value error.',
    sources: [dlmf(4, 'Numerical differentiation'), fnc('5.5', 'Convergence of finite differences', 'fd-converge')],
  },
  {
    id: 'numerical-quadrature',
    title: 'Integrate rates with numerical quadrature',
    relevance: 'Before quadrature, review [Integrals and net change](#course/applied-engineering-mathematics/accumulation-and-balance) or bring equivalent accumulation and units skills.',
    summary: 'Estimate totals from rates and select fixed or adaptive quadrature using smoothness and sample availability.',
    outcome: 'Compute a composite quadrature estimate and check its error and evaluation budget.',
    minutes: 15,
    prerequisites: ['error-and-convergence', 'interpolation-and-splines'],
    intuition: 'A flow meter gives three readings. How much passed between them?',
    mainFigure: 'flow-panels',
    figureAfter: 'Integrate an interpolant',
    conceptFigures: {
      'Use higher order when smoothness warrants it': 'weighted-arc',
    },
    lab: 'trapezia',
    labOptions: { mode: 'trapezia' },
    labPrompt: 'Double the panel count to four. Use the two excess volumes to predict the excess at eight panels, then check your prediction.',
    labModelNote: 'The smooth flow equals time squared in the units shown. Missing bursts between readings could invalidate the estimate.',
    concepts: [
      { title: 'Integrate an interpolant', text: math`Quadrature estimates area by fitting simple shapes between readings. A sloping straight edge gives a trapezium. Numerical **quadrature** estimates a total from a set of values, giving some values more weight than others. For example, you can estimate water volume by giving each pair of flow readings a weight based on the time between them. With consecutive times $t_i,t_{i+1}$ and flows $q_i,q_{i+1}$, trapezoidal area is $(t_{i+1}-t_i)(q_i+q_{i+1})/2$. Sum the panels for a composite rule. On a uniform mesh and a twice continuously differentiable integrand the composite trapezoid has error $O(h^2)$ over a fixed interval. The formula also integrates a piecewise linear trace exactly on an irregular grid.` },
      { title: 'Use higher order when smoothness warrants it', text: math`Number the samples from zero. For pair j, Simpson’s rule combines the start, middle and end flows with weights 1, 4 and 1. The volume across two panels of equal width $h$ is $(h/3)(q_{2j}+4q_{2j+1}+q_{2j+2})$. It is exact for polynomial degree up to three and has $O(h^4)$ global error for sufficiently smooth data, for example with a continuous fourth derivative. Use an even number of intervals. Gaussian rules instead choose interior nodes and weights for polynomial exactness. An $n$-node Gauss–Legendre rule is exact through degree $2n-1$ on a finite unweighted interval.` },
      { title: 'Refine where the integrand needs it', text: 'When you can evaluate the integrand, adaptive quadrature compares a coarse panel with subdivided panels, accepts the region if the estimated local error fits its budget and otherwise splits again. Widely spaced samples can miss narrow pulses or sudden jumps. Split at known changes and check work limits and missed features. For a fixed logger record, handle gaps and sampling explicitly because additional model evaluations are unavailable.' },
    ],
    examples: [
      { title: 'Total a synthetic two-second flow', text: math`Use $q(t)=(t/1\,\mathrm{s})^2\,\mathrm{m^3/s}$ on $[0,2]$ s, so the exact total is $8/3$ m³. Readings at 0, 1 and 2 s are 0, 1 and 4 m³/s. The two trapezoids give $0.5+2.5=3$ m³. Simpson gives $(1\,\mathrm{s})[0+4(1)+4] /3=8/3$ m³, exact because this example is quadratic.` },
    ],
    questions: [
      { prompt: 'Readings at times 0, 1 and 3 s are 2, 4 and 6 m³/s. Calculate the piecewise linear total.', answer: 'The 1 s panel has average 3 m³/s, contributing 3 m³. The 2 s panel has average 5 m³/s, contributing 10 m³. The sum is 13 m³. Equal-step Simpson weights do not apply.' },
      { prompt: 'A smooth callable integrand shows a second-order trapezoid regime. Error is 0.12 m³ at h = 1 s. Predict error at h = 0.25 s.', answer: math`If the regime continues, the leading error shrinks by $(1/4)^2=1/16$, giving $0.0075$ m³. Confirm it against a reference or another refinement.` },
    ],
    takeaways: 'The spacing and units of samples belong in every panel calculation. Check smoothness and coverage before relying on formal order.',
    sources: [dlmf(5, 'Quadrature, trapezoidal, Simpson and Gaussian rules'), fnc('5.7', 'Adaptive integration', 'adaptive')],
  },
];
