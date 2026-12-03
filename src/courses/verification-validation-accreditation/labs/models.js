// The benchmark holds ambient and cooling rate constant. Apply 2–16
// coarse steps, then double and quadruple that count at the same 600 s endpoint.
export function convergenceStudy(coarseSteps) {
  const start = 10; // Temperature excess, K.
  const duration = 600; // s.
  const rate = 1 / duration; // s⁻¹.
  const exact = start * Math.exp(-rate * duration);
  const runs = [coarseSteps, 2 * coarseSteps, 4 * coarseSteps].map(steps => {
    const step = duration / steps;
    let excess = start;
    for (let index = 0; index < steps; index += 1) {
      excess -= rate * step * excess;
    }
    return { steps, step, excess, error: Math.abs(exact - excess) };
  });
  const orders = [
    Math.log2(runs[0].error / runs[1].error),
    Math.log2(runs[1].error / runs[2].error),
  ];
  return { exact, runs, orders };
}

// Fan setting is 0 (low) or 1 (high), opening is a fraction of full travel,
// and the interaction coefficient is in K. This synthetic surface has no noise.
export function factorialComparison(opening, interaction) {
  const excess = (fan, vent) => 6 - 2 * fan - vent - interaction * fan * vent;
  const shut = [excess(0, 0), excess(1, 0)];
  const open = [excess(0, opening), excess(1, opening)];
  const shutEffect = shut[0] - shut[1];
  const openEffect = open[0] - open[1];
  return { shut, open, shutEffect, openEffect, contrast: openEffect - shutEffect };
}

export const agreementMargin = 0.5; // K, inclusive.
export const agreement = {
  supported: 'Within margin',
  inconclusive: 'Inconclusive',
  outside: 'Outside margin',
};

export function classifyAgreement(lower, upper) {
  if (lower >= -agreementMargin && upper <= agreementMargin) return agreement.supported;
  if (upper < -agreementMargin || lower > agreementMargin) return agreement.outside;
  return agreement.inconclusive;
}

const residualOffsets = [-0.4, 0.2, 0.1, -0.2, 0.4, -0.1, 0, 0, -0.3, 0.3];
const studentCritical = 2.262; // Two-sided 95%, nine degrees of freedom (NIST table).

// Shift and offsets are in K. Scale is dimensionless. These ten values
// illustrate interval mechanics and do not represent collected observations.
export function pairedComparison(shift, scale) {
  const differences = residualOffsets.map(offset => shift + scale * offset);
  const count = differences.length;
  const mean = differences.reduce((total, difference) => total + difference, 0) / count;
  const sumSquares = differences.reduce((total, difference) => total + (difference - mean) ** 2, 0);
  const deviation = Math.sqrt(sumSquares / (count - 1));
  const halfWidth = studentCritical * deviation / Math.sqrt(count);
  const lower = mean - halfWidth;
  const upper = mean + halfWidth;
  return { differences, mean, deviation, lower, upper, status: classifyAgreement(lower, upper) };
}

export const numericalBudget = 0.10; // K, inclusive.
export const numericalEvidence = {
  supported: 'Within 0.10 K budget',
  exceeded: 'Exceeds 0.10 K budget',
  missing: 'Missing',
};

// The three variable gates assume the other eligibility evidence is already met.
export function evidenceRecommendation({ inScope, numerical, comparison }) {
  const reasons = [];
  if (!inScope) reasons.push('Production control is outside the bench screening envelope.');
  if (numerical === numericalEvidence.exceeded) reasons.push('Numerical error exceeds the benchmark budget.');
  if (numerical === numericalEvidence.missing) reasons.push('The numerical error study is missing.');
  if (comparison === agreement.inconclusive) reasons.push('The observed interval crosses an agreement boundary.');
  if (comparison === agreement.outside) reasons.push('The observed interval lies entirely outside the agreement margin.');

  if (!inScope || numerical === numericalEvidence.exceeded || comparison === agreement.outside) {
    return { status: 'Decline as proposed', reasons };
  }
  if (reasons.length) return { status: 'Collect more evidence', reasons };
  return {
    status: 'Eligible for scoped review',
    reasons: ['Screen two fixed bench settings with supervised physical confirmation. The bench supervisor owns acceptance.'],
  };
}
