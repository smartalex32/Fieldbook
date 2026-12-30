// Periodic toy domain. Units are m, s, kg/m³, with a 1 m² section and a
// uniform 1 m/s speed. The top-hat begins at 0.8 m and ends at 1.6 m.
export const domainLength = 4;
export const cellCounts = [20, 40, 80];
export const stepLimit = 40;
export const schemes = {
  upwind: 'First-order upwind',
  laxWendroff: 'Lax–Wendroff',
  centred: 'Centred (unstable)',
};

// The same continuous pulse defines the outline and the cell-average reference.
export function pulseSpans(displacement) {
  const start = (0.8 + displacement) % domainLength;
  const end = start + 0.8;
  return end <= domainLength ? [[start, end]] : [[start, domainLength], [0, end - domainLength]];
}

function exactCellAverages(cells, displacement) {
  const width = domainLength / cells;
  const spans = pulseSpans(displacement);
  return Array.from({ length: cells }, (_, i) => {
    const left = i * width;
    const right = (i + 1) * width;
    const overlap = (low, high) => Math.max(0, Math.min(right, high) - Math.max(left, low));
    return Math.min(1, spans.reduce((sum, [a,b]) => sum + overlap(a,b), 0) / width);
  });
}

export function transportPulse(scheme, cells, courant, requestedSteps) {
  if (!Object.hasOwn(schemes, scheme) || !cellCounts.includes(cells) ||
    !Number.isFinite(courant) || courant < 0 || courant > 1.2 ||
    !Number.isInteger(requestedSteps) || requestedSteps < 0 || requestedSteps > stepLimit) return null;

  const width = domainLength / cells;
  const timeStep = courant * width;
  const stable = courant === 0 || (scheme !== 'centred' && courant <= 1);
  let computed = exactCellAverages(cells, 0);
  let steps = 0;
  let haltedAt = null;
  while (steps < requestedSteps) {
    const next = computed.map((value, i) => {
      const left = computed[(i + cells - 1) % cells];
      if (scheme === 'upwind') return (1 - courant) * value + courant * left;
      const right = computed[(i + 1) % cells];
      const centred = value - courant / 2 * (right - left);
      return scheme === 'centred' ? centred : centred + courant ** 2 / 2 * (right - 2 * value + left);
    });
    if (next.some(value => !Number.isFinite(value) || Math.abs(value) > 1e4)) {
      haltedAt = steps + 1;
      break;
    }
    computed = next;
    steps++;
  }

  const time = timeStep * steps;
  const exact = exactCellAverages(cells, time);
  const mass = computed.reduce((sum, value) => sum + value, 0) * width;
  const rmsError = Math.sqrt(computed.reduce((sum, value, i) => sum + (value - exact[i]) ** 2, 0) / cells);
  return {
    width, timeStep, time, steps, haltedAt, stable, computed, exact, mass, rmsError,
    nextStep: haltedAt === null && steps < stepLimit ? steps + 1 : null,
    min: Math.min(...computed),
    max: Math.max(...computed),
    numericalDiffusivity: scheme === 'upwind' && stable && courant > 0 ? width * (1 - courant) / 2 : null,
  };
}
