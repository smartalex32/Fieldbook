// One-dimensional finite-difference time-domain model of a pulse meeting a dielectric half-space.
// Normalised units: E and eta0*H, with the Courant number S = c dt / dx. Vacuum on the left, relative permittivity epsilonR on the right.
// A first-order Mur condition absorbs at both ends. Source: Gaussian-modulated sine added to the field at one cell.

export const limits = { cellsPerWavelength: [8, 40], courant: [0.5, 1], epsilonR: [1, 16] };

/** Numerical phase velocity divided by c for a plane wave resolved with N cells per wavelength at Courant number S. */
export function numericalPhaseVelocity(cellsPerWavelength, courant) {
  const half = Math.PI * courant / cellsPerWavelength;
  return (Math.PI / cellsPerWavelength) / Math.asin(Math.sin(half) / courant);
}

/** Reflection coefficient of a plane wave at a vacuum-to-dielectric interface at normal incidence. */
export const analyticReflection = epsilonR => (1 - Math.sqrt(epsilonR)) / (1 + Math.sqrt(epsilonR));

function run({ cellsPerWavelength, courant, epsilonR, withSlab, onStep }) {
  const lambda = cellsPerWavelength;
  const cells = Math.round(12 * lambda + 20);
  const sourceCell = 10;
  const probeCell = sourceCell + Math.round(3 * lambda);
  const slabCell = probeCell + Math.round(4 * lambda);
  const period = lambda / courant; // steps per carrier period
  const centre = 3 * period;
  const steps = Math.ceil(16 * period);
  const eps = Float64Array.from({ length: cells }, (_, k) => (withSlab && k >= slabCell ? epsilonR : 1));
  const e = new Float64Array(cells);
  const h = new Float64Array(cells);
  const trace = new Float64Array(steps);
  const rightS = courant / Math.sqrt(withSlab ? epsilonR : 1);
  const leftMur = (courant - 1) / (courant + 1);
  const rightMur = (rightS - 1) / (rightS + 1);
  for (let n = 0; n < steps; n++) {
    for (let k = 0; k < cells - 1; k++) h[k] += courant * (e[k + 1] - e[k]);
    const oldLeft = e[0];
    const oldNearLeft = e[1];
    const oldRight = e[cells - 1];
    const oldNearRight = e[cells - 2];
    for (let k = 1; k < cells - 1; k++) e[k] += courant / eps[k] * (h[k] - h[k - 1]);
    e[sourceCell] += Math.sin(2 * Math.PI * (n - centre) / period) * Math.exp(-(((n - centre) / period) ** 2));
    e[0] = oldNearLeft + leftMur * (e[1] - oldLeft);
    e[cells - 1] = oldNearRight + rightMur * (e[cells - 2] - oldRight);
    trace[n] = e[probeCell];
    onStep?.(n, e);
  }
  return { trace, probeCell, slabCell, steps, cells };
}

/** Simulate with and without the dielectric. The difference at the probe is the reflected pulse. */
export function reflectionExperiment({ cellsPerWavelength, courant, epsilonR }) {
  const clamp = (value, [lo, hi]) => Math.min(hi, Math.max(lo, value));
  const inputs = {
    cellsPerWavelength: Math.round(clamp(cellsPerWavelength, limits.cellsPerWavelength)),
    courant: clamp(courant, limits.courant),
    epsilonR: clamp(epsilonR, limits.epsilonR),
  };
  const reference = run({ ...inputs, withSlab: false });
  const scattered = run({ ...inputs, withSlab: true });
  const reflected = Float64Array.from(scattered.trace, (value, n) => value - reference.trace[n]);
  const peakOf = array => {
    const index = array.reduce((best, value, i) => Math.abs(value) > Math.abs(array[best]) ? i : best, 0);
    return { timePeriods: index * inputs.courant / inputs.cellsPerWavelength, field: array[index] };
  };
  const incidentPeak = peakOf(reference.trace);
  const reflectedPeak = peakOf(reflected);
  return {
    inputs,
    incident: reference.trace,
    reflected,
    incidentPeak,
    reflectedPeak,
    simulatedMagnitude: Math.abs(reflectedPeak.field / incidentPeak.field),
    analyticMagnitude: Math.abs(analyticReflection(inputs.epsilonR)),
    phaseVelocityOverC: numericalPhaseVelocity(inputs.cellsPerWavelength, inputs.courant),
    steps: reference.steps,
    cells: reference.cells,
  };
}

/** A port signal that keeps ringing: exp(−t/3) cos(2π 1.3 t), with t in the same units as `stop`. */
export const ringing = { decay: 3, cycles: 1.3, at: t => Math.exp(-t / 3) * Math.cos(2 * Math.PI * 1.3 * t) };

/** Size of the spectrum of that signal when the run ends at `stop`, in dB below the peak of a full run. `ratio` is frequency over the ringing frequency. */
export function ringingSpectrumDb(ratio, stop = Infinity) {
  const rate = 1 / ringing.decay;
  const centre = 2 * Math.PI * ringing.cycles;
  const part = (f, end) => [1, -1].reduce(([re, im], sign) => {
    const w = centre * (f - sign);
    const left = Math.exp(-rate * end);
    const [a, b] = left ? [1 - left * Math.cos(w * end), left * Math.sin(w * end)] : [1, 0];
    const size = 2 * (rate ** 2 + w ** 2);
    return [re + (a * rate + b * w) / size, im + (b * rate - a * w) / size];
  }, [0, 0]);
  return 20 * Math.log10(Math.hypot(...part(ratio, stop)) / Math.hypot(...part(1, Infinity)));
}

/** The whole field at `perPeriod` moments in each carrier period, for drawing the pulse as it moves. */
export function fieldFrames({ cellsPerWavelength, courant, epsilonR, perPeriod = 10 }) {
  const stepsPerFrame = cellsPerWavelength / courant / perPeriod;
  const frames = [];
  const { probeCell, slabCell, cells } = run({
    cellsPerWavelength, courant, epsilonR, withSlab: true,
    onStep: (n, field) => { while (frames.length * stepsPerFrame <= n) frames.push(Float32Array.from(field)); },
  });
  return { frames, probeCell, slabCell, cells };
}
