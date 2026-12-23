// Closed-form performance, power, thermal and offload models. Units are in each function's comment.
// All parameter sets are illustrative teaching values, not measurements of any product.

/** Amdahl's law: p is the fraction of original time that benefits and s the speedup of that fraction. */
export function amdahl(p, s) {
  if (!(p >= 0 && p <= 1) || !(s > 0)) throw new RangeError('p must be in [0, 1] and s positive');
  return 1 / ((1 - p) + p / s);
}

/** Upper bound as the improvable part gets infinitely fast. */
export const amdahlLimit = (p) => (p >= 1 ? Infinity : 1 / (1 - p));

/** Execution time in seconds from instruction count, cycles per instruction and clock frequency in hertz. */
export const cpuTime = (instructions, cpi, frequencyHz) => (instructions * cpi) / frequencyHz;

/** Voltage-frequency operating points: frequency in gigahertz, supply voltage in volts. */
export const operatingPoints = [
  { ghz: 1.0, volts: 0.70 }, { ghz: 2.0, volts: 0.85 }, { ghz: 3.0, volts: 1.05 }, { ghz: 4.0, volts: 1.30 },
];

export const powerParameters = { activity: 0.2, capacitanceNf: 12, staticWatts: 2 };

/** Dynamic power in watts: activity factor, capacitance in nanofarads, volts and gigahertz. */
export function dynamicPower({ activity, capacitanceNf, volts, ghz }) {
  return activity * capacitanceNf * 1e-9 * volts ** 2 * ghz * 1e9;
}

/** Task energy for a fixed number of cycles at one operating point. Returns time in s, power in W, energy in J. */
export function taskEnergy(cycles, point, parameters = powerParameters) {
  const seconds = cycles / (point.ghz * 1e9);
  const dynamic = dynamicPower({ ...parameters, ...point });
  const power = dynamic + parameters.staticWatts;
  return { seconds, dynamic, power, energy: power * seconds };
}

/** Junction temperature in degrees Celsius at steady state for a power in watts and thermal resistance in K/W. */
export const junctionTemperature = (ambient, watts, resistance) => ambient + watts * resistance;

/** Highest sustained power in watts that keeps the junction at or below the limit. */
export const sustainablePower = (ambient, limit, resistance) => Math.max(0, (limit - ambient) / resistance);

/** Fastest operating point whose power fits under a cap, or null when none does. */
export function fastestWithin(cap, parameters = powerParameters) {
  let best = null;
  for (const point of operatingPoints) {
    if (taskEnergy(1e9, point, parameters).power <= cap + 1e-9) best = point;
  }
  return best;
}

/**
 * Offload comparison. work is in operations, hostRate and acceleratorRate in operations per second, bytes in bytes,
 * link and access bandwidths in bytes per second, launch overhead in seconds.
 * Discrete: the data is copied over the link, then read from device memory at accessBytesPerSecond.
 * Unified: no copy; the accelerator reads shared memory at accessBytesPerSecond.
 * The accelerator time after launch and copy is the larger of its compute time and its data-access time.
 */
export function offload({ work, hostRate, acceleratorRate, bytes, linkBytesPerSecond, accessBytesPerSecond, launchSeconds, unified }) {
  const host = work / hostRate;
  const copy = unified ? 0 : bytes / linkBytesPerSecond;
  const compute = work / acceleratorRate;
  const access = bytes / accessBytesPerSecond;
  const accelerator = launchSeconds + copy + Math.max(compute, access);
  return { host, accelerator, copy, compute, access, speedup: host / accelerator, worthwhile: accelerator < host, bound: access > compute ? 'data access' : 'compute' };
}

/** Work in operations above which offloading wins when bytes grow in proportion to work, or Infinity. */
export function breakEvenWork({ hostRate, acceleratorRate, bytesPerOperation, linkBytesPerSecond, accessBytesPerSecond, launchSeconds, unified }) {
  const perOpHost = 1 / hostRate;
  const perOpAccelerator = (unified ? 0 : bytesPerOperation / linkBytesPerSecond) + Math.max(1 / acceleratorRate, bytesPerOperation / accessBytesPerSecond);
  if (perOpAccelerator >= perOpHost) return Infinity;
  return launchSeconds / (perOpHost - perOpAccelerator);
}

/** Teaching platforms from the platform-choice lesson: peak in GFLOP/s and memory bandwidth in GB/s. Platform C is ruled out by its peak. */
export const platforms = [{ name: 'A', peak: 120, bandwidth: 25 }, { name: 'B', peak: 200, bandwidth: 12 }, { name: 'C', peak: 60, bandwidth: 40 }];

/** The roofline ceiling of each platform for one kernel and whether it reaches the target. */
export const screenPlatforms = (intensity, target) => platforms.map(platform => {
  const memory = intensity * platform.bandwidth;
  const ceiling = Math.min(platform.peak, memory);
  return { ...platform, ceiling, limit: memory < platform.peak ? 'memory' : 'compute', passes: ceiling >= target };
});
