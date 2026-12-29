// Displacements from the initial balance point. All other masses stay put.
export const shiftMm = offsetM => 1000 * 1.5 * offsetM / 83.4;

export function recorder(after) {
  const events = [['Start', 0]];
  let stored = 0;
  for (let i = 1; i <= 4; i++) {
    stored += 6 * 60 * 20 / 1000;
    events.push(['Image ' + i, stored]);
    if (i === after) {
      stored = Math.max(0, stored - 8 * 60 * 0.09);
      events.push(['Contact', stored]);
    }
  }
  return { events, peak: Math.max(...events.map(([, value]) => value)), end: stored };
}

export const extensionMicrons = (material, deltaK) => 0.4 * material.expansionPerK * 1e6 * deltaK;
