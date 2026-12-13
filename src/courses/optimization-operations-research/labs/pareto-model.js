// Both objectives are normalised, and smaller values are preferred.
export const designs = [
  { id: 'A', cost: 2, emissions: 8 },
  { id: 'B', cost: 5, emissions: 6 },
  { id: 'C', cost: 8, emissions: 2 },
  { id: 'D', cost: 6, emissions: 7 },
];

export function dominates(a, b) {
  return a.cost <= b.cost && a.emissions <= b.emissions
    && (a.cost < b.cost || a.emissions < b.emissions);
}

export function paretoFront(candidates) {
  return candidates.filter(candidate => !candidates.some(other => dominates(other, candidate)));
}

export function selectDesigns({ rule, costWeight, emissionsCap }) {
  const feasible = rule === 'cap' ? designs.filter(design => design.emissions <= emissionsCap) : designs;
  const score = rule === 'cap'
    ? design => design.cost
    : design => costWeight * design.cost + (1 - costWeight) * design.emissions;
  if (!feasible.length) return { score: null, selected: [] };
  const best = Math.min(...feasible.map(score));
  return { score: best, selected: feasible.filter(design => score(design) - best < 1e-9) };
}

// An efficient design is supported when some nonnegative weighting selects it.
// In two objectives that fails exactly when it lies strictly above a segment joining two other designs.
export function isSupported(design, candidates = designs) {
  return !candidates.some(left => candidates.some(right => {
    if (!(left.cost < design.cost && design.cost < right.cost)) return false;
    const t = (design.cost - left.cost) / (right.cost - left.cost);
    return design.emissions > left.emissions + t * (right.emissions - left.emissions) + 1e-9;
  }));
}
