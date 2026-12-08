export default {
  'coverage-and-mutation': {
    C: 'Percentage of measured structural coverage obligations exercised by the test suite.',
    N_exercised: 'Number of measured coverage obligations exercised at least once.',
    N_measured: 'Total number of coverage obligations in the declared scope.',
    M: 'Percentage of considered mutants detected by the test suite.',
    N_killed: 'Number of considered mutants that caused at least one test to fail.',
    N_considered: 'Number of mutants included in the stated score denominator.',
  },
  'performance-and-load': {
    n: 'Number of observations in the sorted sample.',
    q: 'Requested percentile expressed as a fraction, such as 0.95 for the 95th percentile.',
    x_q: 'Nearest-rank estimate of the requested percentile, in the same units as the observations.',
    'x_(⌈qn⌉)': 'Observation at the rounded-up rank in the sorted sample, counting ranks from one.',
  },
  'numerical-software': {
    x: 'One finite value in the numerical comparison, in the same units as y.',
    y: 'The other finite value in the numerical comparison, in the same units as x.',
    a: 'Nonnegative absolute tolerance, measured in the same units as the values being compared.',
    r: 'Nonnegative dimensionless relative tolerance that scales with the larger magnitude.',
    K: 'Leading coefficient that scales the discretisation error for this benchmark.',
    h: 'Time step size, in seconds.',
    m: 'Order of convergence, the exponent governing how the leading error scales with step size.',
    m_obs: 'Estimated order of convergence from the two measured errors.',
    E_h: 'Positive error measured against the reference at step size h.',
    'E_h/2': 'Positive error measured against the same reference at half the original step size.',
  },
  'quality-improvement': {
    D: 'Fraction of known defects detected before the release.',
    N_before: 'Number of distinct known defects first detected before release.',
    N_after: 'Number of distinct known defects first detected after release, within the observation window.',
  },
};
