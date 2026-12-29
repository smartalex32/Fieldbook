// Distances are in metres. For the local fit the east coordinate stays fixed.
export const upCorrection = residual => residual / 0.8;

export function driftSpread(seconds) {
  const initial = 20, motion = seconds * 0.1;
  return { initial, motion, combined: Math.hypot(initial, motion) };
}

export function weightedMean(readings) {
  const weights = readings.map(([, spread]) => spread ** -2);
  const total = weights.reduce((a,b)=>a+b,0);
  return readings.reduce((sum,[value],i)=>sum+value*weights[i],0)/total;
}
