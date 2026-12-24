// Width and emissions describe an instructional crosswind-average box.
// Without ventilation there is no finite steady enhancement for a positive source.
export function airBox({ windMs, depthM, sourceGs = 2 }) {
  const ventilationM3s = windMs * 200 * depthM;
  return {
    ventilationM3s,
    enhancementMicrogramsM3: sourceGs === 0 ? 0 : ventilationM3s > 0 ? sourceGs * 1e6 / ventilationM3s : null,
  };
}

const effectiveHeatCapacity = 20; // W year per m² K

// Linear one-box energy balance around a reference state, with fixed external forcing.
export function energyResponse({ forcingWm2, feedbackWm2K, years }) {
  const equilibriumK = forcingWm2 / feedbackWm2K;
  const warmingK = equilibriumK * -Math.expm1(-years * feedbackWm2K / effectiveHeatCapacity);
  return { equilibriumK, warmingK, imbalanceWm2: forcingWm2 - feedbackWm2K * warmingK };
}

// Analytical logistic growth, with capacity and intrinsic rate fixed for the whole run.
export function logisticCount({ initialCount, capacity, growthPerMonth, months }) {
  if (initialCount === 0) return 0;
  return capacity / (1 + (capacity / initialCount - 1) * Math.exp(-growthPerMonth * months));
}

const preyGrowthPerMonth = 0.3;
const preyLossPerPredatorMonth = 0.02;
const predatorGainPerPreyMonth = 0.005;
const predatorMortalityPerMonth = 0.1;

export const coexistence = {
  prey: predatorMortalityPerMonth / predatorGainPerPreyMonth,
  predators: preyGrowthPerMonth / preyLossPerPredatorMonth,
};

export function interactionRates(prey, predators) {
  return {
    prey: prey * (preyGrowthPerMonth - preyLossPerPredatorMonth * predators),
    predators: predators * (predatorGainPerPreyMonth * prey - predatorMortalityPerMonth),
  };
}

// Alternate exact exponential substeps with the other population held constant.
// Half prey step, full predator step, half prey step (second-order splitting).
// A count of zero stays at zero, even when the other count grows without limit.
export function predatorPrey({ initialPrey, initialPredators, months = 18 }) {
  const steps = Math.ceil(months * 20);
  const stepMonths = steps ? months / steps : 0;
  let prey = initialPrey;
  let predators = initialPredators;
  const points = [{ month: 0, prey, predators }];
  for (let step = 1; step <= steps; step++) {
    prey *= Math.exp((preyGrowthPerMonth - preyLossPerPredatorMonth * predators) * stepMonths / 2);
    if (predators > 0) predators *= Math.exp((predatorGainPerPreyMonth * prey - predatorMortalityPerMonth) * stepMonths);
    prey *= Math.exp((preyGrowthPerMonth - preyLossPerPredatorMonth * predators) * stepMonths / 2);
    points.push({ month: step * stepMonths, prey, predators });
  }
  return points;
}
