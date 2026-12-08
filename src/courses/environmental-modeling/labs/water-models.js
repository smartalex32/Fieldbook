const basinAreaM2 = 2_000_000;
const stormHours = 4;
const sampleHours = 0.25;

export function partitionRain({ rainMm, imperviousFraction, perviousLossMm }) {
  const rainM3 = rainMm / 1_000 * basinAreaM2;
  const retainedM3 = Math.min(rainMm, perviousLossMm) / 1_000 * basinAreaM2 * (1 - imperviousFraction);
  return { rainM3, retainedM3, runoffM3: rainM3 - retainedM3 };
}

// Route the partitioned event runoff at a constant rate over four hours.
// Use the exact solution at each quarter-hour with constant forcing on the step.
export function routeStorm({ routingHours, ...rain }) {
  const partition = partitionRain(rain);
  const stormInput = partition.runoffM3 / stormHours;
  const releaseFraction = -Math.expm1(-sampleHours / routingHours);
  let storageM3 = 0;
  let releasedM3 = 0;
  const points = [{ hour: 0, storageM3, dischargeM3s: 0, releasedM3 }];
  for (let hour = sampleHours; hour <= 24; hour += sampleHours) {
    const inputM3h = hour <= stormHours ? stormInput : 0;
    const storageChange = (inputM3h * routingHours - storageM3) * releaseFraction;
    storageM3 += storageChange;
    releasedM3 += inputM3h * sampleHours - storageChange;
    points.push({ hour, storageM3, dischargeM3s: storageM3 / routingHours / 3_600, releasedM3 });
  }
  return {
    ...partition,
    points,
    peakM3s: points[stormHours / sampleHours].dischargeM3s,
    releasedM3,
    storageM3,
    residualM3: partition.rainM3 - partition.retainedM3 - releasedM3 - storageM3,
  };
}

const transectLengthM = 200;
const crossSectionM2 = 100;
const effectivePorosity = 0.25;

// Heads use a common datum. Positive flux is from the bank toward the stream.
export function darcyTransect({ bankHeadM, streamHeadM, conductivityMd }) {
  const headDropPerM = (bankHeadM - streamHeadM) / transectLengthM;
  const fluxMd = conductivityMd * headDropPerM;
  return {
    headDropPerM,
    fluxMd,
    dischargeM3d: fluxMd * crossSectionM2,
    poreVelocityMd: fluxMd / effectivePorosity,
    profile: [[0, bankHeadM], [transectLengthM, streamHeadM]],
  };
}

// Applies to independent annual maxima with a constant annual exceedance probability.
export function multiYearExceedance(annualProbability, years) {
  return 1 - (1 - annualProbability) ** years;
}
