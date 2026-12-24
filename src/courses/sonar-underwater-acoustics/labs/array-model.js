/*
 * Line of equal receivers a fixed distance apart, listening to plane waves. Angles are in degrees from
 * straight ahead. Spacing is in wavelengths. Shading gives the end elements less weight.
 */
const radians = degrees => degrees * Math.PI / 180;

export function elementWeights(elements, shaded = false) {
  return Array.from({ length: elements }, (_, index) => shaded ? 0.08 + 0.92 * Math.sin(Math.PI * (index + 0.5) / elements) ** 2 : 1);
}

/** Phase in turns of each element after the steering delay, for a wave from `angleDeg`. */
export function elementTurns({ elements, spacing, steerDeg = 0, angleDeg }) {
  const step = spacing * (Math.sin(radians(angleDeg)) - Math.sin(radians(steerDeg)));
  return Array.from({ length: elements }, (_, index) => (index - (elements - 1) / 2) * step);
}

/** Power of the weighted sum, as a share of the power when every element lines up. */
export function arrayResponse({ elements, spacing, steerDeg = 0, shaded = false, angleDeg }) {
  const weights = elementWeights(elements, shaded);
  const turns = elementTurns({ elements, spacing, steerDeg, angleDeg });
  const real = weights.reduce((sum, weight, index) => sum + weight * Math.cos(2 * Math.PI * turns[index]), 0);
  const imaginary = weights.reduce((sum, weight, index) => sum + weight * Math.sin(2 * Math.PI * turns[index]), 0);
  return (real ** 2 + imaginary ** 2) / weights.reduce((sum, weight) => sum + weight, 0) ** 2;
}

/** Edges of the main lobe at half power. A side that never falls to half power ends at ±90°. */
export function mainLobe(options) {
  const { steerDeg = 0 } = options;
  const edge = direction => {
    for (let angle = steerDeg; Math.abs(angle) <= 90; angle += 0.05 * direction) {
      if (arrayResponse({ ...options, angleDeg: angle }) < 0.5) {
        // Halve the last step until the edge is exact.
        let [inside, outside] = [angle - 0.05 * direction, angle];
        for (let k = 0; k < 20; k++) {
          const middle = (inside + outside) / 2;
          if (arrayResponse({ ...options, angleDeg: middle }) < 0.5) outside = middle; else inside = middle;
        }
        return outside;
      }
    }
    return 90 * direction;
  };
  const [from, to] = [edge(-1), edge(1)];
  return { from, to, width: to - from };
}

/** Strongest response outside the main lobe, in dB below the peak, or null when there is no other lobe. */
export function highestSideLobe(options) {
  const { steerDeg = 0 } = options;
  const level = angle => arrayResponse({ ...options, angleDeg: angle });
  let best = null;
  for (const direction of [-1, 1]) {
    let angle = steerDeg;
    let previous = level(angle);
    // Walk down the main lobe to its first dip, then keep the strongest later value.
    for (angle += 0.1 * direction; Math.abs(angle) <= 90; angle += 0.1 * direction) {
      const now = level(angle);
      if (now > previous && previous < 0.5) break;
      previous = now;
    }
    for (; Math.abs(angle) <= 90; angle += 0.1 * direction) best = Math.max(best ?? 0, level(angle));
  }
  return best ? 10 * Math.log10(best) : null;
}
