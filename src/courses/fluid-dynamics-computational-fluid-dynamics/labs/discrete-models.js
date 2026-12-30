export const methods = {
  difference: 'Finite difference',
  volume: 'Finite volume',
  element: 'Finite element',
};

export const exactVelocity = position => Math.sin(Math.PI * position);

// All rows are scaled to have units m/s. Fixed 1 m gap and 1 m/s amplitude.
// Each interior off-diagonal is -1. Dirichlet boundary values are zero.
function solveTridiagonal(diagonal, rhs) {
  const pivots = [...diagonal];
  const values = [...rhs];
  for (let i = 1; i < values.length; i++) {
    pivots[i] -= 1 / pivots[i - 1];
    values[i] += values[i - 1] / pivots[i - 1];
  }
  for (let i = values.length - 1; i >= 0; i--) {
    values[i] = (values[i] + (values[i + 1] ?? 0)) / pivots[i];
  }
  return values;
}

const sourceOverViscosity = position => Math.PI ** 2 * exactVelocity(position);

function weightedElementLoad(node, width) {
  // Two Gauss points on each adjacent element. Positions are normalised to h.
  const gaussA = (1 - 1 / Math.sqrt(3)) / 2;
  const gaussB = 1 - gaussA;
  return width ** 2 / 2 * [gaussA, gaussB].reduce((sum, s) =>
    sum + (1 - s) * (sourceOverViscosity(node - width * s) + sourceOverViscosity(node + width * s)), 0);
}

export function diffusionProfile(method, intervals) {
  // At most 128 intervals in this teaching problem. No zero-width or empty grid.
  if (!Object.hasOwn(methods, method) || !Number.isInteger(intervals) || intervals < 2 || intervals > 128) return null;
  const h = 1 / intervals;
  const cellCentred = method === 'volume';
  const locations = Array.from({ length: cellCentred ? intervals : intervals - 1 },
    (_, i) => (i + (cellCentred ? 0.5 : 1)) * h);
  const diagonal = locations.map((_, i) => cellCentred && (i === 0 || i === intervals - 1) ? 3 : 2);

  const rhs = locations.map(position => {
    if (method === 'difference') return h ** 2 * sourceOverViscosity(position);
    if (method === 'element') return weightedElementLoad(position, h);
    // Exact integral of f/nu over the cell from its left to right face.
    return h * Math.PI * (Math.cos(Math.PI * (position - h / 2)) - Math.cos(Math.PI * (position + h / 2)));
  });
  const values = solveTridiagonal(diagonal, rhs);
  const positions = [0, ...locations, 1];
  const speeds = [0, ...values, 0];
  const velocity = position => {
    const right = positions.findIndex(point => point >= position);
    if (right <= 0) return 0;
    const fraction = (position - positions[right - 1]) / (positions[right] - positions[right - 1]);
    return speeds[right - 1] * (1 - fraction) + speeds[right] * fraction;
  };
  const residual = Math.max(...diagonal.map((value, i) =>
    Math.abs(value * speeds[i + 1] - speeds[i] - speeds[i + 2] - rhs[i])));
  const rmsError = Math.sqrt(Array.from({ length: 256 }, (_, i) => (i + 0.5) / 256)
    .reduce((sum, y) => sum + (velocity(y) - exactVelocity(y)) ** 2, 0) / 256);
  const maxPointError = Math.max(...locations.map((y, i) => Math.abs(values[i] - exactVelocity(y))));
  return { maxPointError, h, points: positions.map((y, i) => [y, speeds[i]]), velocity, residual, rmsError };
}

// Only estimate order under a single leading power of h and a fixed ratio of 2.
export function threeGridEstimate(coarse, medium, fine) {
  if (![coarse, medium, fine].every(Number.isFinite)) return { status: 'No complete finite grid sequence' };
  const earlier = coarse - medium;
  const later = medium - fine;
  const negligible = 1e-9 * Math.max(1, Math.abs(coarse), Math.abs(medium), Math.abs(fine));
  if (Math.abs(later) <= negligible || Math.abs(earlier) <= negligible) {
    return { status: 'A grid difference is negligible. Order is indeterminate' };
  }
  const ratio = earlier / later;
  if (!Number.isFinite(ratio) || ratio <= 1) return { status: 'Changes reverse or fail to shrink. Order is indeterminate' };
  const order = Math.log2(ratio);
  const extrapolated = fine - later / (ratio - 1);
  const uncertainty = 1.25 * Math.abs(fine - extrapolated);
  if (!Number.isFinite(uncertainty)) return { status: 'Error estimate is outside the finite range' };
  const gci = Math.abs(fine) > negligible ? 100 * uncertainty / Math.abs(fine) : null;
  return { status: 'Consistent with a leading power on this sequence', order, extrapolated, uncertainty, gci };
}

export const pressureSequences = {
  systematic: [10.4, 10.1, 10.025],
  equal: [10.1, 10.1, 10.1],
  oscillatory: [10.4, 10.0, 10.1],
};
