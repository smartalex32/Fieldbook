/** Waiting time in hours, one value a week. The first twelve weeks set the limits. All values are invented. */
export const usualWeeks = [20, 23, 19, 22, 24, 18, 21, 23, 20, 22, 19, 21];
const laterScatter = [1, -2, 2, -1, 0, 3, -1, 1, -2, 2, 0, -1];

export const changes = {
  none: { label: 'Nothing', at: () => 0 },
  drift: { label: 'Slow drift', at: (week, size) => size * week / laterScatter.length },
  step: { label: 'Sudden jump', at: (week, size) => size },
};

/** Centre and limits of an individuals chart: three moving-range sigmas either side of the mean. */
export function controlLimits(values) {
  const centre = values.reduce((sum, value) => sum + value, 0) / values.length;
  const steps = values.slice(1).map((value, index) => Math.abs(value - values[index]));
  const usualStep = steps.reduce((sum, value) => sum + value, 0) / steps.length;
  const spread = 3 * usualStep / 1.128;
  return { centre, usualStep, lower: centre - spread, upper: centre + spread };
}

export function weeks(change, size) {
  return [...usualWeeks, ...laterScatter.map((scatter, index) => usualWeeks.reduce((sum, value) => sum + value, 0) / usualWeeks.length + scatter + changes[change].at(index + 1, size))];
}

/** The first week, counted from 1, that breaks each rule. Null when no week does. */
export function firstSignals(values, { centre, lower, upper }, run = 8) {
  const outside = values.findIndex(value => value > upper || value < lower);
  let length = 0;
  let side = 0;
  let sameSide = -1;
  values.forEach((value, index) => {
    const now = Math.sign(value - centre);
    length = now !== 0 && now === side ? length + 1 : Math.abs(now);
    side = now;
    if (sameSide < 0 && length >= run) sameSide = index;
  });
  return { outside: outside < 0 ? null : outside + 1, sameSide: sameSide < 0 ? null : sameSide + 1 };
}
