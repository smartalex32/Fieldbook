export function gaussianTail(value) {
  const x = Math.abs(value) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const approximation = ((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t
    - 0.284496736) * t + 0.254829592;
  const tail = approximation * t * Math.exp(-x * x) / 2;
  return value < 0 ? 1 - tail : tail;
}

export function trackBuoy(measurementDeviation, processDeviation) {
  const residuals = [-.3, .65, -1.2, .5, .2, -.7, 1.4, -.6, .5, .75, -.4, -1.4, .6, .85, -.4, .3, 1.25, -.7, -.55, .3, -.9, .84, .4, -.6, .5];
  const variance = measurementDeviation ** 2;
  const q = processDeviation ** 2;
  let position = 0;
  let velocity = 1;
  let p00 = 16;
  let p01 = 0;
  let p11 = 4;
  return residuals.map((standardized, time) => {
    const truth = 1.2 * time + 0.13 * Math.max(0, time - 11) ** 2;
    const measurement = truth + measurementDeviation * standardized;
    if (time > 0) {
      position += velocity;
      p00 += 2 * p01 + p11 + q / 4;
      p01 += p11 + q / 2;
      p11 += q;
    }
    const prediction = position;
    const innovationVariance = p00 + variance;
    const positionGain = p00 / innovationVariance;
    const velocityGain = p01 / innovationVariance;
    position += positionGain * (measurement - prediction);
    velocity += velocityGain * (measurement - prediction);
    p11 -= velocityGain * p01;
    p01 *= 1 - positionGain;
    p00 *= 1 - positionGain;
    return { time, truth, measurement, position, prediction, velocity, uncertainty: Math.sqrt(p00) };
  });
}

export function weatherSample(east, north, range, elevation) {
  const d = ((east - 24) / 35) ** 2 + ((north - 24) / 21) ** 2;
  const secondary = ((east + 38) / 20) ** 2 + ((north + 26) / 34) ** 2;
  const texture = 1 + .11 * Math.sin(east * .6 + north * .7) * Math.cos(north * .49);
  const height = range * Math.sin(elevation * Math.PI / 180) + range ** 2 / (2 * 8495);
  const intensity = (360000 * Math.exp(-3.5 * d) + 31000 * Math.exp(-4.4 * secondary)) * texture
    * Math.exp(-.5 * ((height - 1.3) / 2.1) ** 2);
  return {
    range,
    height,
    dbz: 10 * Math.log10(Math.max(intensity, 1)),
    radial: range === 0 ? 0 : (14 * east + 5 * north) / range,
  };
}

export const imagingReflectors = [[-9, 44, .9], [2, 49, 1], [5, 49, .85], [10, 57, .75]];

export function imageField(width, height, aperture, bandwidth) {
  const positions = Array.from({ length: 41 }, (_, i) => aperture * (i / 40 - .5));
  const weights = positions.map((_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / 40));
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const ranges = positions.map(x => imagingReflectors.map(([east, north]) => Math.hypot(east - x, north)));
  const wavelength = .5;
  const data = new Float32Array(width * height);
  for (let row = 0; row < height; row++) {
    const north = 60 - 22 * row / (height - 1);
    for (let col = 0; col < width; col++) {
      const east = -15 + 30 * col / (width - 1);
      let real = 0;
      let imaginary = 0;
      positions.forEach((x, i) => {
        const testRange = Math.hypot(east - x, north);
        ranges[i].forEach((range, k) => {
          const delta = testRange - range;
          const argument = 4 * Math.PI * bandwidth / 300 * delta;
          const envelope = argument === 0 ? 1 : Math.sin(argument / 2) / (argument / 2);
          const phase = 4 * Math.PI * delta / wavelength;
          const weight = envelope * imagingReflectors[k][2] * weights[i];
          real += weight * Math.cos(phase);
          imaginary += weight * Math.sin(phase);
        });
      });
      data[row * width + col] = Math.hypot(real, imaginary) / weightSum;
    }
  }
  return data;
}

export function wrappedDoppler(frequency, prf) {
  return ((frequency + prf / 2) % prf + prf) % prf - prf / 2;
}

export function dopplerResponse(frequency, count, tapered) {
  let inPhase = 0;
  let quadrature = 0;
  let weightSum = 0;
  for (let i = 0; i < count; i++) {
    const weight = tapered ? .5 - .5 * Math.cos(2 * Math.PI * i / (count - 1)) : 1;
    const phase = 2 * Math.PI * frequency * i;
    inPhase += weight * Math.cos(phase);
    quadrature += weight * Math.sin(phase);
    weightSum += weight;
  }
  return [inPhase / weightSum, quadrature / weightSum];
}

export function clockBudget(stages, deadline) {
  const total = stages.reduce((sum, stage) => sum + stage, 0);
  return { total, margin: deadline - total };
}

export function zeroEventBound(trials, confidence) {
  return -Math.expm1(Math.log1p(-confidence) / trials);
}

export function ambiguityMagnitude(delay, doppler, product) {
  const overlap = Math.max(0, 1 - Math.abs(delay));
  const argument = Math.PI * (doppler - product * delay) * overlap;
  return overlap * Math.abs(argument === 0 ? 1 : Math.sin(argument) / argument);
}
