const cells = 12;
const cellLengthM = 100;
const stepSeconds = 60;
const initialMassKg = 1;

// Water volume is uniform across cells. Each internal face has one signed transfer.
// Upstream advective inflow is clean, downstream advection exports mass, and
// both external faces have zero diffusive flux. Loss follows the transport step.
export function transportPulse({ speedMs, diffusivityM2s, decayPerHour, steps = 30 }) {
  const courant = speedMs * stepSeconds / cellLengthM;
  const diffusion = diffusivityM2s * stepSeconds / cellLengthM ** 2;
  const retainedFraction = Math.exp(-decayPerHour * stepSeconds / 3_600);
  let massKg = Array.from({ length: cells }, (_, index) => index === 1 ? initialMassKg : 0);
  const initialProfile = massKg;
  let exportedKg = 0;
  let transformedKg = 0;
  for (let step = 0; step < steps; step++) {
    const next = [...massKg];
    for (let left = 0; left < cells - 1; left++) {
      const right = left + 1;
      const transfer = courant * massKg[left] + diffusion * (massKg[left] - massKg[right]);
      next[left] -= transfer;
      next[right] += transfer;
    }
    const last = cells - 1;
    const exportKg = courant * massKg[last];
    next[last] -= exportKg;
    exportedKg += exportKg;
    massKg = next.map(transportedKg => {
      const remainingKg = transportedKg * retainedFraction;
      transformedKg += transportedKg - remainingKg;
      return remainingKg;
    });
  }
  const remainingKg = massKg.reduce((total, cell) => total + cell, 0);
  return {
    initialProfile, massKg, remainingKg, exportedKg, transformedKg,
    residualKg: initialMassKg - remainingKg - exportedKg - transformedKg,
    courant, diffusion,
  };
}
