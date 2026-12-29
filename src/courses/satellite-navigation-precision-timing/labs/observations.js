// This station compares only east and west. All angles are degrees.
export function visibility(bearing, elevation) {
  const cutoff = bearing === 90 ? 20 : 10;
  return { cutoff, margin: elevation - cutoff, visible: elevation >= cutoff };
}

export function skyPoint(x, y, radius, bearing, elevation) {
  const distance = radius * (1 - elevation / 90);
  const angle = (bearing * Math.PI) / 180;
  return [x + distance * Math.sin(angle), y - distance * Math.cos(angle)];
}

// Two 5 km spheres. Zero is tangency and null means no shared point.
export function ringRadius(distance) {
  return distance > 10 ? null : Math.sqrt(25 - (distance / 2) ** 2);
}

export const markHeight = (separation) => 120 - separation;

// Metres on the local north axis. An overhead ray has exactly zero horizontal slope.
export function northProjection(step, elevation) {
  const angle = (elevation * Math.PI) / 180;
  const north = elevation === 90 ? 0 : Math.cos(angle);
  const up = Math.sin(angle);
  const along = step * north;
  return { north, up, along, change: along === 0 ? 0 : -along };
}

// Synthetic wavelength in metres, with the fraction in [0, 1).
export function phaseReading(whole, fraction) {
  return { path: 0.19 * (whole + fraction), degrees: 360 * fraction };
}

export function coverageMinutes(intervals) {
  return intervals.reduce((total, [start, end]) => total + end - start, 0);
}

// Clock gain in parts per billion contributes that many ns per second.
export const clockOffset = (seconds, rate) => -35 + rate * seconds;

export function commonView(equipment) {
  const raw = 52 - 19;
  return { raw, corrected: raw - equipment, spread: Math.hypot(3, 4) };
}
