function item(lessonId, prompt, choices, correct, explanation) {
  return { id: lessonId, lessonId, prompt, choices, correct, explanation };
}

function assessment(id, title, questions) {
  return { id, title, questions };
}

const checks = [
  item('binary-floating-point', 'What does binary32 store when 2²⁴ + 1 is converted using nearest-even rounding?',
    ['2²⁴ − 1', '2²⁴', '2²⁴ + 1', '2²⁴ + 2'], 1,
    'The spacing above 2²⁴ is two. The input is a tie and the lower neighbour has an even last bit.'),
  item('error-and-convergence', 'Halving the spacing reduces absolute error from 0.040 to 0.010 m³. What order does that pair suggest?',
    ['First order', 'Fourth order', 'Second order', 'Half order'], 2,
    'The reduction factor is four, which equals two raised to power two. Another mesh tests whether that rate persists.'),
  item('conditioning-and-stability', 'An exact map is very sensitive to small input changes. A backward stable algorithm solves it. Which error can still be large?',
    ['Forward error', 'Backward error', 'Input representation width', 'Local Taylor order'], 0,
    'Even a small backward perturbation can be amplified by the problem’s conditioning.'),
  item('bracketed-roots', 'A continuous function has opposite signs on [2, 4] m. After four successful halvings, what is the final midpoint error bound?',
    ['0.2500 m', '0.1250 m', '0.03125 m', '0.0625 m'], 3,
    'The bracket width is 2/16 = 0.125 m. Its midpoint lies within half the width of a bracketed root.'),
  item('open-root-solvers', 'Which update is appropriate when a Newton proposal leaves a reliable physical bracket?',
    ['Accept the Newton step outside the bracket', 'Take a bisection step inside the bracket', 'Return the last Newton point as the root', 'Discard the bracket and use the Newton correction twice'], 1,
    'A bisection fallback preserves the sign bracket and shrinks its width.'),
  item('direct-linear-solvers', 'The relative residual is 10⁻⁶ and the condition number is 10⁵ in compatible norms. What forward error bound follows?',
    ['10⁻¹', '10⁻⁵', '10⁻⁶', '10⁻¹¹'], 0,
    'Multiply the relative residual by the condition number. The bound is an upper limit and may be loose.'),
  item('iterative-linear-solvers', 'One Jacobi sweep multiplies an error mode by −1.1. What happens to that mode?',
    ['It decays without changing sign', 'It decays while alternating sign', 'It grows while alternating sign', 'It grows without changing sign'], 2,
    'The sign reverses each sweep and the magnitude increases by a factor 1.1.'),
  item('interpolation-and-splines', 'Which condition distinguishes a natural spline from one clamped to known slopes?',
    ['The values at both ends are zero', 'The first derivatives at both ends are zero', 'The cubic coefficients at both ends are zero', 'The second derivatives at both ends are zero'], 3,
    'Natural endpoint conditions fix the second derivatives at zero. Clamped conditions fix first derivatives.'),
  item('least-squares-approximation', 'A full-rank design matrix has a large 2-norm condition number. Which method avoids squaring it during the solve?',
    ['Factor the Gram matrix by Cholesky', 'Factor the design matrix by QR', 'Invert the Gram matrix explicitly', 'Eliminate with pivoting in the Gram matrix'], 1,
    'QR works with the design matrix. Every option that forms its normal-equation matrix squares its 2-norm condition number.'),
  item('numerical-differentiation', 'Which pattern is expected when halving h in a central difference with smooth data and fixed sample error bound?',
    ['Leading truncation falls to one-quarter and the reading-error bound doubles',
      'Leading truncation halves and the reading-error bound falls to one-quarter',
      'Leading truncation doubles and the reading-error bound halves',
      'Leading truncation falls to one-quarter and the reading-error bound stays fixed'], 0,
    'The truncation scales with h² and the worst-case contribution from sample error scales with 1/h.'),
  item('numerical-quadrature', 'Which integral is exactly reproduced by one standard Simpson pair with equally spaced nodes?',
    ['A step jump inside the first panel', 'A quartic rate function', 'A cubic rate function', 'A general exponential rate function'], 2,
    'The symmetric Simpson weights integrate polynomials exactly through degree three.'),
  item('euler-and-runge-kutta', 'For a smooth stable run, which quantities fairly compare the efficiency of fixed-step Euler and RK4?',
    ['Number of steps and plot resolution', 'Time-step size and order alone', 'Residual at the initial state and number of steps', 'Error at the same final time and rate evaluations'], 3,
    'RK4 spends four slope evaluations per step. Compare endpoint accuracy and total rate evaluations at the same target.'),
  item('adaptive-time-stepping', 'A scalar local error estimate is 0.004 m³ and its tolerance scale is 0.002 m³. What should a controller do?',
    ['Accept the step and double the next one', 'Reject the step and retry with a smaller step', 'Accept the step since the error is below 1 m³', 'Reject the step and retry with a larger step'], 1,
    'The scaled ratio is two. Reducing the step gives another attempt to meet the local error target.'),
  item('stiffness-and-stability', 'For k = 5 s⁻¹ and h = 0.5 s, which pair of forward and backward Euler amplification factors is correct?',
    ['−1.5 and about 0.286', '−1.5 and about 0.667', '1.5 and about 0.286', '0.5 and about 0.667'], 0,
    'Use 1 − kh = −1.5 and 1/(1 + kh) = 1/3.5. The explicit mode grows in magnitude and the implicit mode decays.'),
  item('partial-differential-equations', 'For the same diffusion number, what time step is needed when the spatial spacing is halved in explicit 1-D diffusion?',
    ['Twice the original step', 'Half the original step', 'One-quarter of the original step', 'One-eighth of the original step'], 2,
    'The diffusion number is proportional to the step divided by spacing squared.'),
  item('numerical-optimization', 'A solution minimizes a smooth objective at an active upper bound. Which observation is compatible with a minimum?',
    ['The derivative must vanish', 'All feasible directions strictly decrease the objective', 'The boundary point must have negative curvature', 'A small feasible move into the domain increases the objective'], 3,
    'At a bound, stationarity is assessed in feasible directions. An outward decrease can be inaccessible.'),
  item('verify-a-numerical-result', 'Which evidence directly supports validation for the city station?',
    ['Matching the analytic solution of an ideal rod', 'Comparing the enclosure model with relevant measured temperatures', 'Obtaining the expected grid refinement order', 'Reducing the discrete residual to the solver tolerance'], 1,
    'Validation uses physical observations for the intended use. The other checks address numerical implementation or solution error.'),
];

export const knowledgeChecks = Object.fromEntries(checks.map(question => [
  question.lessonId,
  assessment(`${question.lessonId}-check`, 'Check your reasoning', [question]),
]));

export const errorAssessment = assessment('numerical-error-assessment', 'Assess numerical error', [
  item('binary-floating-point', 'A binary32 clock near 2²⁴ seconds loses 1 s increments. Which processing change preserves elapsed seconds when an original integer timestamp is available?',
    ['Convert both values and increase display precision', 'Subtract integers first and convert the elapsed time', 'Convert both values, subtract, and multiply by 2', 'Convert both values and choose a larger absolute error scale'], 1,
    'Subtracting the original integers retains the difference before floating-point rounding.'),
  item('error-and-convergence', 'At h = 4, 2 and 1 s, errors are 0.16, 0.04 and 0.01 m³. What does the data support?',
    ['First-order convergence over these steps', 'Fourth-order convergence over these steps', 'Second-order convergence over these steps', 'A universal error bound for any future step'], 2,
    'Both halving ratios are four. This is evidence of order two in the measured range.'),
  item('conditioning-and-stability', 'A formula loses digits by subtracting two computed values close to 1. An equivalent formula gives accurate results on the same inputs. Which diagnosis fits?',
    ['The first formula amplifies intermediate rounding', 'The reference solution must differ between formulas', 'The second formula changes the exact input problem', 'Both computations require equally large backward errors'], 0,
    'Equivalent formulas describe the same map. Different floating-point sequences can propagate intermediate errors differently.'),
]);

export const rootAssessment = assessment('root-solver-assessment', 'Assess root selection', [
  item('bracketed-roots', 'A continuous monotone calibration has a root in [1, 2] m. Its midpoint has residual with the same sign as the lower endpoint. Which next interval preserves the sign change?',
    ['[1, 1.5] m', '[1.25, 1.75] m', '[1.5, 2] m', '[1.5, 2.5] m'], 2,
    'The right endpoint has the opposite sign to the midpoint, so the upper half preserves the bracket.'),
  item('open-root-solvers', 'The proposed Newton update remains inside the bracket but successive residuals barely change. What is the most defensible policy?',
    ['Require a safeguarded progress test with bisection fallback', 'Release the bracket because one step stayed inside', 'Declare success from the residual difference alone', 'Replace the solver with repeated steps at the current point'], 0,
    'A safeguarded method keeps the position bound and can fall back to a guaranteed interval reduction when the fast proposal is ineffective.'),
]);

export const linearAssessment = assessment('linear-solver-assessment', 'Assess linear solver evidence', [
  item('direct-linear-solvers', 'A fixed dense matrix is used for a new load every minute. What is the main saving from retaining its LU factors?',
    ['A smaller condition number for the original matrix', 'One factorization followed by cheaper triangular solves', 'Automatic conversion of dense storage to sparse', 'A zero residual regardless of the loads'], 1,
    'The matrix factorization is independent of the right-hand side. It can be reused with the same matrix.'),
  item('iterative-linear-solvers', 'At coupling 0.95 the synthetic Jacobi error barely falls over eight sweeps. Which observation explains this?',
    ['The system is exactly singular', 'The residual and forward error have the same scale', 'The error factor is close to one', 'The update is strictly increasing in norm'], 2,
    'The benchmark error direction is multiplied by 0.95 each sweep. Its magnitude decreases slowly.'),
]);

export const approximationAssessment = assessment('approximation-assessment', 'Assess reconstruction and calculus', [
  item('interpolation-and-splines', 'A global polynomial matches every calibration reading but overshoots sharply between end nodes. Which comparison addresses the failure?',
    ['Compare values only at the original nodes', 'Compare polynomial coefficient counts', 'Compare endpoint residuals to greater display precision', 'Compare intersample values with a shape-preserving candidate'], 3,
    'The failure is between nodes. A physically constrained candidate and independent intersample evidence address it.'),
  item('least-squares-approximation', 'A higher-degree fit lowers residuals in training and increases error on held-back recordings. Which conclusion follows for prediction?',
    ['The lower-degree fit has better evidence on these held-back recordings', 'The higher degree has better evidence because training residuals fell', 'The higher degree must be numerically unstable', 'Both fits have identical prediction error'], 0,
    'The held-back comparison evaluates predictive performance on the specified recordings. A training improvement alone cannot establish that.'),
  item('numerical-differentiation', 'At a sampling gap, the next available value is much later than the nominal stencil step. What should be revised?',
    ['Only the output units', 'The stencil and its actual time spacings', 'Only the arithmetic precision', 'The reading values to force the nominal step'], 1,
    'A stencil’s coefficients depend on sample locations. Use a stencil appropriate to the timestamps or report insufficient data.'),
  item('numerical-quadrature', 'A station has two panels of 2 s and 3 s with average flows 2 and 4 m³/s. What volume does the trapezoid calculation imply?',
    ['12 m³', '15 m³', '16 m³', '20 m³'], 2,
    'Weight each panel average by its duration. The total is 2 × 2 + 3 × 4 = 16 m³.'),
]);

export const timeAssessment = assessment('time-integration-assessment', 'Assess integration and stability', [
  item('euler-and-runge-kutta', 'Euler and RK4 are both stable on a benchmark. At a shared step, RK4 error is much smaller. What next tests efficiency?',
    ['Count rate evaluations at comparable accuracy', 'Compare the count of stored output times', 'Choose the solver with the smaller formal order', 'Choose the solver with fewer stages at the shared step'], 0,
    'The methods may need very different numbers of steps to meet the same accuracy target.'),
  item('adaptive-time-stepping', 'A tank nearly empties. Which tolerance component prevents the error scale from tending to zero with its volume?',
    ['Final output sampling interval', 'Local slope evaluation count', 'Relative tolerance', 'Absolute tolerance'], 3,
    'Absolute tolerance carries state units and supplies the near-zero scale.'),
  item('stiffness-and-stability', 'A fast decaying mode forces an explicit solver to take tiny steps even after the slow output looks smooth. Which comparison helps diagnose stiffness?',
    ['Match output timestamps and compare the plot colours', 'Run an implicit solver and compare output error and total work', 'Use fewer output timestamps with the same explicit settings', 'Loosen the tolerance until the explicit solution diverges'], 1,
    'An implicit method may relax the stability restriction. Compare its costs and the accuracy of the same quantity.'),
]);

export const advancedAssessment = assessment('engineering-verification-assessment', 'Assess discretization and decisions', [
  item('partial-differential-equations', 'Which construction cancels shared contributions when summing balances over adjacent cells?',
    ['Independent interface estimates from each cell', 'Separate time grids at every cell face', 'A single face flux applied with opposite signs', 'A zero residual test applied only at the boundary'], 2,
    'The same numerical flux is an outflow for one cell and an inflow for the other.'),
  item('numerical-optimization', 'A gradient method has almost stopped changing its objective but reports a large gradient away from bounds. Which investigation follows?',
    ['Check scaling and whether the line search is taking tiny steps', 'Declare stationarity from the small objective change', 'Declare a global minimum from convergence of the objective', 'Increase the printed precision of the objective alone'], 0,
    'Small objective changes can result from tiny steps or scaling, even when the gradient is appreciable.'),
  item('verify-a-numerical-result', 'Two runs approach a threshold from opposite sides after refinement. What would strengthen the engineering claim?',
    ['Report only the run that passed', 'Round each result to the threshold', 'Choose the run with lowest wall time', 'Refine further and estimate error relative to the decision margin'], 3,
    'A defensible decision needs numerical uncertainty small enough relative to the margin, followed by evidence about model and data adequacy.'),
]);

export const capstone = {
  id: 'station-calculation-capstone',
  title: 'Verify a station drawdown calculation',
  description: 'Scored questions assess numerical decisions. The project criteria assess the reproducible calculation and evidence record.',
  task: String.raw`A municipal monitoring station uses an ideal tank model to decide whether the residual volume at 4 s is at most 0.020 m³. Use $V'=-kV$, $V(0)=1$ m³ and $k=1$ s⁻¹. Here $V$ is water volume in m³. The rate $V'$ denotes the volume change per second. The parameter $k$ is the decay rate in reciprocal seconds. There is no inflow. The engineering team requests an absolute numerical error at 4 s below 0.001 m³.

1. Implement Forward Euler and classical RK4, or reproduce both updates on a spreadsheet. Run 8, 16 and 32 equal steps with the same initial data and final time. Continue halving if a method still misses the error target. Record steps, rate evaluations, endpoint and signed and absolute errors against $V(4)=e^{-4}$ m³. Estimate observed orders from at least two successive error ratios. Explain any departure from the asymptotic rates.
2. Compute the threshold time for 0.020 m³. Bracket it in [3, 4] s using $f(t)=e^{-t/(1\,\mathrm{s})}\,\mathrm{m^3}-0.020\,\mathrm{m^3}$, then bisect to a final midpoint bound below 0.01 s. Here $f$ denotes the model volume minus the threshold, in m³. The variable $t$ is time since drawdown began, in seconds. Compare with the analytic time. Label this bracket as a bound for the ideal model.
3. Compare the best verified endpoint to the 0.020 m³ boundary. Write a decision for the ideal calculation and specify what independent field data and uncertainty would be needed for operational validation. Include model parameters, recurrence or code, units, a work comparison and solver settings in the record.`,
  criteria: [
    'Both methods run to 4 s and the record reports a benchmark value near 0.0183156 m³ with signed and absolute errors in m³.',
    'Three or more step counts are reported for both methods, observed orders are supported by two comparisons, and the compared candidates meet the stated numerical criterion or are explicitly rejected.',
    'A valid bisection bracket contains the analytic crossing near 3.912 s. The final half-width is below 0.01 s.',
    'The conclusion compares numerical error with the threshold margin and specifies independent drawdown measurements and uncertainty for validation.',
  ],
  questions: [
    item('bracketed-roots', 'What initial evidence guarantees a threshold crossing on [3, 4] s for the ideal model?',
      ['Continuous residual with opposite endpoint signs', 'Negative derivatives at both endpoints alone', 'Small volume at the final endpoint alone', 'Equal numerical and exact initial volume alone'], 0,
      'The continuous residual is positive at 3 s and negative at 4 s. Bisection preserves a sign change.'),
    item('euler-and-runge-kutta', 'At 32 steps Euler gives about 0.01394 m³ and the exact endpoint is about 0.01832 m³. Does Euler satisfy the numerical target?',
      ['Yes, because it predicts the same side of the boundary', 'Yes, because its signed error is negative', 'No, because the absolute error is about 0.0044 m³', 'No, because it uses fewer evaluations than RK4'], 2,
      'Numerical accuracy is a separate criterion. The absolute error exceeds 0.001 m³ even though both answers are below the boundary.'),
    item('verify-a-numerical-result', 'What can the ideal benchmark and refinement study establish for the drawdown decision?',
      ['The city tank always obeys the model', 'The chosen calculation meets the numerical tolerance on this ideal test', 'The field instrument’s calibration is accurate', 'The fitted parameter is correct for all temperatures'], 1,
      'Agreement verifies the numerical calculation for the stated model. Independent observations are needed for a physical-use claim.'),
  ],
};
