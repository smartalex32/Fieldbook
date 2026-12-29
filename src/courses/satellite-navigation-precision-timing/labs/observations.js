export function visibility(bearing, elevation) {
  const cutoff = bearing === 90 ? 20 : 10;
  return { cutoff, margin: elevation - cutoff, visible: elevation >= cutoff };
}

export function skyPoint(x, y, radius, bearing, elevation) {
  const distance = radius * (1 - elevation / 90);
  const angle = bearing * Math.PI / 180;
  return [x + distance * Math.sin(angle), y - distance * Math.cos(angle)];
}

export function ringRadius(distance) {
  return distance > 10 ? null : Math.sqrt(25 - (distance / 2) ** 2);
}

export const markHeight = separation => 120 - separation;

export function northProjection(step,elevation) {
  const angle = elevation * Math.PI / 180;
  const north = elevation === 90 ? 0 : Math.cos(angle);
  const up = Math.sin(angle);
  const along = step * north;
  return { north, up, along, change: along === 0 ? 0 : -along };
}

export function phaseReading(whole,fraction) {
  return {path: .19*(whole+fraction), degrees: 360*fraction};
}

export function coverageMinutes(intervals) {
  return intervals.reduce((total,[start,end])=>total+end-start,0);
}

export const clockOffset = (seconds,rate) => -35 + rate*seconds;

export function commonView(equipment) {
  const raw=52-19;
  return { raw, corrected: raw-equipment, spread: Math.hypot(3,4) };
}
