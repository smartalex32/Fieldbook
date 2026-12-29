export const riskGate = 0.025;
const tolerance = 1e-10;

// One shift. Shared loss stops both pumps. Either pump meets demand alone,
// switchover is immediate and a local loss persists through the shift.
// Local losses are independent conditional on no shared supply loss.
export function circulationRisk(shared, localA, localB = localA) {
  return shared + (1 - shared) * localA * localB;
}

// Anchors are fixed independently of the options. Cap value outside the
// anchors and keep the raw risk visible for the separate eligibility check.
export function mitigationOptions(shared) {
  return [
    { id: 'baseline', label: 'Current pumps', labour: 20, shared, local: 0.10 },
    { id: 'pumps', label: 'Better pumps', labour: 24, shared, local: 0.05 },
    // The quarter factor is this scenario's estimate of the residual loss
    // of supply to both pumps. Conditional local probabilities stay fixed.
    { id: 'feed', label: 'Split feed', labour: 44, shared: shared / 4, local: 0.10 },
  ].map(option => {
    const risk = circulationRisk(option.shared, option.local);
    return {
      ...option,
      risk,
      eligible: risk <= riskGate + tolerance,
      riskValue: Math.max(0, 1 - risk / 0.05),
      labourValue: (60 - option.labour) / 40,
    };
  });
}

export function optionValue(option, riskWeight) {
  return riskWeight * option.riskValue + (1 - riskWeight) * option.labourValue;
}

export function mitigationTrade(shared, riskWeight) {
  const options = mitigationOptions(shared).map(option => ({
    ...option,
    value: optionValue(option, riskWeight),
  }));
  const eligible = options.filter(option => option.eligible);
  const best = Math.max(...eligible.map(option => option.value));
  const winners = eligible.filter(option => Math.abs(option.value - best) < tolerance);
  const [, pumps, feed] = options;
  const labourMargin = feed.labourValue - pumps.labourValue;
  const riskMargin = feed.riskValue - pumps.riskValue;
  const difference = riskMargin - labourMargin;
  const tie = Math.abs(difference) < tolerance ? null : -labourMargin / difference;
  const switchWeight = tie !== null && tie >= 0 && tie <= 1 ? tie : null;
  return { options, winners, switchWeight, margin: feed.value - pumps.value };
}

/** Separate shares of shifts for the two paths, and the wrong answer from treating the pumps as unrelated. */
export function circulationPaths(shared, localA, localB) {
  const pair = (1 - shared) * localA * localB;
  const out = local => shared + (1 - shared) * local;
  return { shared, pair, top: circulationRisk(shared, localA, localB), unrelated: out(localA) * out(localB) };
}
