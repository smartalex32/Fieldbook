// Uniform prior, two pose hypotheses, identical-strength independent cues favouring one gate.
// Reliability is in [0.5, 1]; count is a nonnegative integer.
export function gateBelief(reliability, count, favouredGate = 0) {
  const otherWeight = count === 0 ? 1 : ((1 - reliability) / reliability) ** count;
  const favouredProbability = 1 / (1 + otherWeight);
  const otherProbability = otherWeight / (1 + otherWeight);
  return favouredGate === 0 ? [favouredProbability, otherProbability] : [otherProbability, favouredProbability];
}

// Ordered cells along one beam and a known sensor pose. A null hit is a *valid*
// clear-to-range observation; a lost or invalid observation is represented by count = 0.
export function rayOccupancy(cellCount, hitIndex, count) {
  return Array.from({ length: cellCount }, (_, index) => {
    const observed = count > 0 && (hitIndex === null || index <= hitIndex);
    const sign = index === hitIndex ? 1 : -1;
    const logOdds = observed ? sign * count * Math.log(3) : 0;
    return { observed, probability: 1 / (1 + Math.exp(-logOdds)) };
  });
}
