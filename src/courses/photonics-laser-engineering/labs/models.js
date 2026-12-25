export const LIGHT_SPEED = 299792458;
export const PLANCK_CONSTANT = 6.62607015e-34;
export const ELEMENTARY_CHARGE = 1.602176634e-19;
export const FIRST_HIGHER_MODE_CUTOFF = 2.4048255577; // First zero of J₀.
export const BENCH_WAVELENGTH_NM = 632.8;
export const FIBRE_NUMERICAL_APERTURE = 0.12;
export const DETECTOR_RESPONSIVITY = 0.4;
export const DETECTOR_CURRENT_LIMIT_UA = 10;
const DARK_CURRENT_A = 1e-9;
const ELECTRONICS_NOISE_A_PER_ROOT_HZ = 20e-12;

export function photonEnergy(wavelengthNm) {
  return PLANCK_CONSTANT * LIGHT_SPEED / (wavelengthNm * 1e-9);
}

// One output of an ideal combiner, as a fraction of total input power.
export function fringePower(pathWaves, coherence) {
  return (1 + coherence * Math.cos(2 * Math.PI * pathWaves)) / 2;
}

export function gaussianBeam(wavelengthNm, waistMm, distanceM) {
  const wavelengthM = wavelengthNm * 1e-9;
  const waistM = waistMm * 1e-3;
  const rayleighM = Math.PI * waistM ** 2 / wavelengthM;
  return {
    rayleighM,
    radiusMm: waistMm * Math.hypot(1, distanceM / rayleighM),
    divergenceMrad: 1000 * wavelengthM / (Math.PI * waistM),
    curvatureM: distanceM === 0 ? null : distanceM + rayleighM ** 2 / distanceM,
  };
}

export function cavitySpacing(lengthM) {
  return LIGHT_SPEED / (2 * lengthM);
}

export function cavityTransmission(detuningSpacings, reflectance) {
  const airyCoefficient = 4 * reflectance / (1 - reflectance) ** 2;
  return 1 / (1 + airyCoefficient * Math.sin(Math.PI * detuningSpacings) ** 2);
}

export function fibreVNumber(coreRadiusUm, wavelengthNm, numericalAperture = FIBRE_NUMERICAL_APERTURE) {
  return 2 * Math.PI * coreRadiusUm * 1000 * numericalAperture / wavelengthNm;
}

export function detectorReading(powerUw, bandwidthHz) {
  const signalUa = DETECTOR_RESPONSIVITY * powerUw;
  const shotPa = 1e12 * Math.sqrt(2 * ELEMENTARY_CHARGE * (signalUa * 1e-6 + DARK_CURRENT_A) * bandwidthHz);
  const electronicsPa = 1e12 * ELECTRONICS_NOISE_A_PER_ROOT_HZ * Math.sqrt(bandwidthHz);
  const noisePa = Math.hypot(shotPa, electronicsPa);
  const clipped = signalUa > DETECTOR_CURRENT_LIMIT_UA;
  return {
    signalUa,
    outputUa: Math.min(signalUa, DETECTOR_CURRENT_LIMIT_UA),
    shotPa,
    electronicsPa,
    noisePa,
    signalToNoise: clipped ? null : signalUa * 1e6 / noisePa,
    clipped,
  };
}

export function mirrorFringes(displacementNm, wavelengthNm = BENCH_WAVELENGTH_NM, refractiveIndex = 1) {
  const cycles = 2 * refractiveIndex * displacementNm / wavelengthNm;
  const phaseRad = 2 * Math.PI * cycles;
  return { cycles, phaseRad, cosine: Math.cos(phaseRad), sine: Math.sin(phaseRad) };
}

export function cavityProfile(lengthM, reflectance) {
  const spacingHz = cavitySpacing(lengthM);
  const widthInSpacings = 2 * Math.asin((1 - reflectance) / (2 * Math.sqrt(reflectance))) / Math.PI;
  return { spacingHz, linewidthHz: spacingHz * widthInSpacings, finesse: 1 / widthInSpacings };
}

export const LINK_SCENARIO = {
  launchDbm: -4, fixedLossDb: 3, attenuationDbPerKm: 0.25, dispersionPsPerNmKm: 17,
  sensitivityDbm: -18, allowanceDb: 3, timingAllowancePs: 100,
};

export function fibreLink(lengthKm, widthNm) {
  const { launchDbm, fixedLossDb, attenuationDbPerKm, dispersionPsPerNmKm, sensitivityDbm, allowanceDb, timingAllowancePs } = LINK_SCENARIO;
  const fibreLossDb = attenuationDbPerKm * lengthKm;
  const receivedDbm = launchDbm - fixedLossDb - fibreLossDb;
  const reserveDb = receivedDbm - sensitivityDbm - allowanceDb;
  const spreadPs = Math.abs(dispersionPsPerNmKm) * lengthKm * widthNm;
  return { fibreLossDb, receivedDbm, reserveDb, spreadPs, powerPass: reserveDb >= 0, timingPass: spreadPs <= timingAllowancePs };
}

export function photodiodeResponsivity(wavelengthNm, efficiency) {
  return efficiency * ELEMENTARY_CHARGE / photonEnergy(wavelengthNm);
}

/* Waves, apertures and lenses. */

const radians = degrees => degrees * Math.PI / 180;
const degrees = angle => angle * 180 / Math.PI;

/** Linear light at `input` degrees meets a plate that delays the upright part by `delayCycles`, then an analyser. Powers are fractions of the input. */
export function polarizedLight(inputDeg, delayCycles, analyserDeg) {
  const across = Math.cos(radians(inputDeg));
  const upright = Math.sin(radians(inputDeg));
  const delay = 2 * Math.PI * delayCycles;
  const [ca, sa] = [Math.cos(radians(analyserDeg)), Math.sin(radians(analyserDeg))];
  const passed = (ca * across) ** 2 + (sa * upright) ** 2 + 2 * ca * sa * across * upright * Math.cos(delay);
  return {
    passed: Math.max(0, passed),
    field: phase => [across * Math.cos(phase), upright * Math.cos(phase - delay)],
    alongAxis: phase => ca * across * Math.cos(phase) + sa * upright * Math.cos(phase - delay),
  };
}

/** Ray at a flat surface. `reflected` averages both polarizations, as for unpolarized light. `transmittedDeg` is null in total internal reflection. */
export function surfaceRay(n1, n2, incidentDeg) {
  const incident = radians(incidentDeg);
  const sine = n1 * Math.sin(incident) / n2;
  const criticalDeg = n1 > n2 ? degrees(Math.asin(n2 / n1)) : null;
  if (sine >= 1) return { transmittedDeg: null, reflected: 1, criticalDeg };
  const transmitted = Math.asin(sine);
  const [ci, ct] = [Math.cos(incident), Math.cos(transmitted)];
  const across = ((n1 * ci - n2 * ct) / (n1 * ci + n2 * ct)) ** 2;
  const along = ((n1 * ct - n2 * ci) / (n1 * ct + n2 * ci)) ** 2;
  return { transmittedDeg: degrees(transmitted), reflected: (across + along) / 2, criticalDeg };
}

/** Bessel function of the first kind, from its integral. Accurate for the orders and arguments below 40 used here. */
export function besselJ(order, x) {
  const steps = 96;
  let sum = 0;
  for (let k = 0; k < steps; k++) {
    const t = Math.PI * (k + 0.5) / steps;
    sum += Math.cos(order * t - x * Math.sin(t));
  }
  return sum / steps;
}

/** Modified Bessel function of the second kind, for x above zero. */
export function besselK(order, x) {
  const top = Math.acosh(1 + 40 / x);
  const steps = 240;
  let sum = 0;
  for (let k = 0; k < steps; k++) {
    const t = top * (k + 0.5) / steps;
    sum += Math.exp(-x * Math.cosh(t)) * Math.cosh(order * t);
  }
  return sum * top / steps;
}

/** Brightness across the far pattern of a round opening. `ratio` is the angle divided by wavelength / diameter, so the first dark ring is near 1.22. */
export function airyBrightness(ratio) {
  const x = Math.PI * Math.abs(ratio);
  return x < 1e-6 ? 1 : (2 * besselJ(1, x) / x) ** 2;
}

export function airyAngleMrad(wavelengthNm, diameterMm) {
  return 1.22 * wavelengthNm * 1e-6 / diameterMm * 1000;
}

/** Brightness behind a long slit at `x` half-widths from the centre, relative to the open beam. The Fresnel number is half-width squared over wavelength times distance. */
export function slitBrightness(x, fresnelNumber) {
  const steps = 240;
  let [re, im] = [0, 0];
  for (let k = 0; k < steps; k++) {
    const s = -1 + 2 * (k + 0.5) / steps;
    const phase = Math.PI * fresnelNumber * (x - s) ** 2;
    re += Math.cos(phase);
    im += Math.sin(phase);
  }
  return fresnelNumber * (re * re + im * im) * (2 / steps) ** 2;
}

/** Thin lens. A negative image distance is a virtual image on the object's side. `imageMm` is null when the light leaves parallel. */
export function thinLens(focalMm, objectMm) {
  if (objectMm === focalMm) return { imageMm: null, magnification: null };
  const imageMm = 1 / (1 / focalMm - 1 / objectMm);
  return { imageMm, magnification: -imageMm / objectMm };
}

/* Sources. */

/** Phase that light gains over one trip there and back between mirrors that are `halves` half-wavelengths apart. */
export function roundTripPhase(halves) {
  return -2 * Math.PI * halves;
}

/**
 * Power after each round trip, as a share of the saturation power. Gain falls as (G₀ − 1)/(1 + P) towards 1 while light drains the
 * excited material, so the product of gain and retention settles at one. This is a teaching form of saturation, not a rate equation.
 */
export function roundTrips(smallSignalGain, retention, trips, start = 0.01) {
  const powers = [start];
  while (powers.length <= trips) {
    const power = powers.at(-1);
    powers.push(power * retention * (1 + (smallSignalGain - 1) / (1 + power)));
  }
  const product = smallSignalGain * retention;
  return { powers, product, thresholdGain: 1 / retention, settled: product > 1 ? (smallSignalGain - 1) / (1 / retention - 1) - 1 : 0 };
}

/** Q-switching in scaled units: loss stays high until `openAt`, then falls. Returns [time, loss, stored energy, light] samples. */
export function qSwitchedPulse({ openAt = 6, end = 10, step = 0.002 } = {}) {
  let [stored, light] = [0, 1e-4];
  const samples = [];
  for (let k = 0; k <= Math.round(end / step); k++) {
    const time = k * step;
    const loss = time < openAt ? 6 : 1;
    if (k % 20 === 0) samples.push([time, loss, stored, light]);
    stored += step * (0.9 - 0.2 * stored - stored * light);
    light += step * (6 * light * (stored - loss) + 1e-4);
  }
  return samples;
}

/** Power of `count` equal cavity modes added at `time` round trips, relative to one mode. `phases` are in cycles. */
export function modeSumPower(count, time, phases = []) {
  let [re, im] = [0, 0];
  for (let k = 0; k < count; k++) {
    const angle = 2 * Math.PI * ((k - (count - 1) / 2) * time + (phases[k] ?? 0));
    re += Math.cos(angle);
    im += Math.sin(angle);
  }
  return re * re + im * im;
}

export function pulseTrain(energyJ, repetitionHz, durationS) {
  return { averageW: energyJ * repetitionHz, peakW: energyJ / durationS, onFraction: repetitionHz * durationS };
}

/* Fibres and links. */

/** Mode families of a weakly guiding step-index fibre: name, lobes around the core, and the V-number where each one starts. */
export const FIBRE_FAMILIES = [
  { name: 'LP01', order: 0, cutoff: 0, limit: 2.4048255577 },
  { name: 'LP11', order: 1, cutoff: 2.4048255577, limit: 3.8317059702 },
  { name: 'LP21', order: 2, cutoff: 3.8317059702, limit: 5.1356223018 },
  { name: 'LP02', order: 0, cutoff: 3.8317059702, limit: 5.5200781103 },
  { name: 'LP31', order: 3, cutoff: 5.1356223018, limit: 6.3801618960 },
];

export const guidedFamilies = v => FIBRE_FAMILIES.filter(({ cutoff }) => v > cutoff);

/** Field of one guided family against radius in core radii, with a peak of one. Null when the family is not guided. */
export function fibreMode(v, { order, cutoff, limit }) {
  if (v <= cutoff + 1e-3) return null;
  const mismatch = u => {
    const w = Math.sqrt(v * v - u * u);
    return u * besselJ(order + 1, u) * besselK(order, w) - w * besselK(order + 1, w) * besselJ(order, u);
  };
  let [low, high] = [cutoff + 1e-6, Math.min(v, limit) - 1e-6];
  const sign = Math.sign(mismatch(low));
  for (let k = 0; k < 40; k++) {
    const middle = (low + high) / 2;
    if (Math.sign(mismatch(middle)) === sign) low = middle;
    else high = middle;
  }
  const u = (low + high) / 2;
  const w = Math.sqrt(v * v - u * u);
  const edge = besselJ(order, u) / besselK(order, w);
  const raw = r => r <= 1 ? besselJ(order, u * r) : edge * besselK(order, w * r);
  const peak = Math.max(...Array.from({ length: 60 }, (_, k) => Math.abs(raw(k / 40))));
  return { u, w, field: r => raw(r) / peak };
}

/** Gaussian pulse of full width `width`, spread by `spread`. Its area stays the same, so a wider pulse is lower. */
export function spreadPulse(time, width, spread) {
  const wide = Math.hypot(width, spread);
  return width / wide * Math.exp(-4 * Math.LN2 * (time / wide) ** 2);
}

/** Mach–Zehnder output for a drive given in half-cycles of arm phase. Zero is the bright state. */
export const modulatorPower = drive => (1 + Math.cos(Math.PI * drive)) / 2;

/* Detection. */

/** Fixed list of normally distributed numbers, so that a noisy trace never changes by itself. */
export function normalNoise(count, seed = 1) {
  const uniform = k => { const value = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return value - Math.floor(value); };
  return Array.from({ length: count }, (_, k) => Math.sqrt(-2 * Math.log(1 - uniform(2 * k + 1))) * Math.cos(2 * Math.PI * uniform(2 * k + 2)));
}

/** First-order receiver following a square wave of light. Time and time constant are in periods. */
export function smoothedSquare(time, timeConstant) {
  const phase = time - Math.floor(time);
  if (timeConstant < 1e-3) return phase < 0.5 ? 1 : 0;
  const decay = Math.exp(-0.5 / timeConstant);
  const top = 1 / (1 + decay);
  return phase < 0.5 ? 1 - top * Math.exp(-phase / timeConstant) : top * Math.exp(-(phase - 0.5) / timeConstant);
}

/** Chance of each count for independent arrivals. */
export function poisson(count, mean) {
  let log = -mean + (mean > 0 ? count * Math.log(mean) : count ? -Infinity : 0);
  for (let k = 2; k <= count; k++) log -= Math.log(k);
  return Math.exp(log);
}

/** True and displayed absorbance when a share of the reference light reaches the detector without crossing the sample. */
export function absorbanceReading(absorbance, strayShare = 0) {
  const transmittance = 10 ** -absorbance;
  const shown = (transmittance + strayShare) / (1 + strayShare);
  return { transmittance, shownTransmittance: shown, shownAbsorbance: -Math.log10(shown) };
}

/* Chips and nonlinear light. */

export function ringSpacingGHz(circumferenceUm, groupIndex) {
  return LIGHT_SPEED / (groupIndex * circumferenceUm * 1e-6) / 1e9;
}

/** Power circulating in a ring on resonance, compared with the power that arrives. The field shares are those of `ringThrough`. */
export function ringStored(through, kept) {
  return (1 - through ** 2) / (1 - kept * through) ** 2;
}

/** Power left in the bus guide beside a ring. `through` is the field share that stays in the bus and `kept` the field share left after one loop. */
export function ringThrough(detuningSpacings, through, kept) {
  const cosine = Math.cos(2 * Math.PI * detuningSpacings);
  const cross = 2 * kept * through * cosine;
  return (kept ** 2 - cross + through ** 2) / (1 - cross + (kept * through) ** 2);
}

/** Size and base line of the arrow chain in the phase-matching lab. The highest tip has to stay inside the picture. */
export const PHASE_CHAIN_SCALE = 265;
export const PHASE_CHAIN_BASE = 206;

/** Second-harmonic contributions from equal slices. `slipCycles` is the total phase slip along the crystal. Returns the running sum as [x, y] points. */
export function harmonicBuildup(slices, slipCycles) {
  const points = [[0, 0]];
  for (let k = 0; k < slices; k++) {
    const angle = 2 * Math.PI * slipCycles * (k + 0.5) / slices;
    const [x, y] = points.at(-1);
    points.push([x + Math.cos(angle) / slices, y + Math.sin(angle) / slices]);
  }
  const [x, y] = points.at(-1);
  return { points, power: x * x + y * y };
}

/* Helpers for the labs. */

/** Half-width, in cycles, of an even spread of phases whose average keeps the given coherence: sin(x)/x with x = 2π × half-width. */
export function phaseSpread(coherence) {
  if (coherence >= 1) return 0;
  let [low, high] = [0, Math.PI];
  for (let k = 0; k < 40; k++) {
    const middle = (low + high) / 2;
    if (Math.sin(middle) / middle > coherence) low = middle;
    else high = middle;
  }
  return (low + high) / (4 * Math.PI);
}

/** Weak light switched on for the first half of each 20 ms, read by the receiver of the noise lesson. Each point averages 1/(2B) seconds. */
export function weakLightTrace(powerNw, bandwidthHz, seed = 4) {
  const [duration, finest] = [0.04, 4000];
  const { signalUa, noisePa } = detectorReading(powerNw / 1000, finest);
  const signalPa = signalUa * 1e6;
  const group = Math.round(finest / bandwidthHz);
  const raw = normalNoise(2 * finest * duration, seed).map((noise, k) => (Math.floor(k / 80) % 2 ? 0 : signalPa) + noise * noisePa);
  return {
    signalPa,
    noisePa: detectorReading(powerNw / 1000, bandwidthHz).noisePa,
    points: Array.from({ length: raw.length / group }, (_, k) => {
      const part = raw.slice(k * group, (k + 1) * group);
      return [(k + 0.5) * group / (2 * finest) * 1000, part.reduce((sum, value) => sum + value, 0) / group];
    }),
  };
}

/** Second harmonic power at a share `z` of the crystal, compared with a matched crystal of full length. */
export function harmonicPower(z, slipCycles) {
  if (Math.abs(slipCycles) < 1e-9) return z * z;
  return (Math.sin(Math.PI * slipCycles * z) / (Math.PI * slipCycles)) ** 2;
}
