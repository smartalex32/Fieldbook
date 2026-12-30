export function vibrationSum(phaseDegrees) {
  const amplitude = 2;
  const phase = phaseDegrees * Math.PI / 180;
  const real = amplitude * (1 + Math.cos(phase));
  const imaginary = amplitude * Math.sin(phase);
  const magnitude = Math.hypot(real, imaginary);
  return {
    magnitude,
    phaseDegrees: magnitude < 1e-12 ? null : Math.atan2(imaginary, real) * 180 / Math.PI,
    sample(time) {
      const angle = 2 * Math.PI * time;
      return {
        first: amplitude * Math.cos(angle),
        second: amplitude * Math.cos(angle + phase),
        sum: real * Math.cos(angle) - imaginary * Math.sin(angle),
      };
    },
  };
}

export function sensorFit(highOffset) {
  // Fixed reference depths of 0, 1 and 2 m have centred coordinates −1, 0 and 1 m.
  const depths = [0, 1, 2];
  const readings = [0, 1000, 2000 + highOffset];
  const gain = (readings[2] - readings[0]) / 2;
  const meanReading = readings.reduce((sum, value) => sum + value, 0) / readings.length;
  const offset = meanReading - gain;
  const predict = depth => offset + gain * depth;
  return { gain, offset, predict, points: depths.map((depth, index) => ({
    depth,
    reading: readings[index],
    residual: readings[index] - predict(depth),
  })) };
}

export const basin = { area: 100, initialDepth: 0.20, pulseDuration: 300, cap: 0.40 };
export const screeningLimits = { depth: 1.20, discharge: 0.40 };

// During a constant pulse, the linear response first reaches the outlet limit here.
function timeToCap(depth, capDepth, equilibrium, tau) {
  return equilibrium > capDepth
    ? tau * Math.log1p((capDepth - depth) / (equilibrium - capDepth))
    : Infinity;
}

function constantInput({ area, depth, inflow, coefficient, cap, seconds }) {
  const capDepth = cap / coefficient;
  const equilibrium = inflow / coefficient;
  const tau = area / coefficient;

  function linearStep(startDepth, duration) {
    const fraction = -Math.expm1(-duration / tau);
    return {
      depth: startDepth + (equilibrium - startDepth) * fraction,
      outVolume: inflow * duration + (startDepth - equilibrium) * area * fraction,
    };
  }

  function cappedStep(startDepth, duration) {
    return {
      depth: startDepth + (inflow - cap) * duration / area,
      outVolume: cap * duration,
    };
  }

  if (depth > capDepth || (depth === capDepth && inflow > cap)) {
    const crossing = inflow < cap ? area * (depth - capDepth) / (cap - inflow) : Infinity;
    if (crossing >= seconds) return cappedStep(depth, seconds);
    const after = linearStep(capDepth, seconds - crossing);
    return { depth: after.depth, outVolume: cap * crossing + after.outVolume };
  }

  const crossing = timeToCap(depth, capDepth, equilibrium, tau);
  if (crossing >= seconds) return linearStep(depth, seconds);
  const before = linearStep(depth, crossing);
  const after = cappedStep(capDepth, seconds - crossing);
  return { depth: after.depth, outVolume: before.outVolume + after.outVolume };
}

// Analytic routing of a square pulse for positive coefficient and nonnegative inflow.
export function storagePulse({ inflow, coefficient, capped = false }) {
  const { area, initialDepth, pulseDuration } = basin;
  const cap = capped ? basin.cap : Infinity;
  const pulse = seconds => constantInput({ area, depth: initialDepth, inflow, coefficient, cap, seconds });
  const end = pulse(pulseDuration);

  function sample(time) {
    const inVolume = inflow * Math.min(time, pulseDuration);
    if (time <= pulseDuration) {
      const { depth, outVolume } = pulse(time);
      return { depth, discharge: Math.min(coefficient * depth, cap), inVolume, outVolume };
    }
    const after = constantInput({
      area, depth: end.depth, inflow: 0, coefficient, cap, seconds: time - pulseDuration,
    });
    return {
      depth: after.depth,
      discharge: Math.min(coefficient * after.depth, cap),
      inVolume,
      outVolume: end.outVolume + after.outVolume,
    };
  }

  // Depth is monotone during constant input and decreases during drawdown.
  const peakDepth = Math.max(initialDepth, end.depth);
  const crossing = initialDepth * coefficient >= cap ? 0
    : timeToCap(initialDepth, cap / coefficient, inflow / coefficient, area / coefficient);
  const capTime = crossing <= pulseDuration ? crossing : null;
  const releaseTime = capTime === null ? null : pulseDuration + area * (end.depth - cap / coefficient) / cap;
  return { sample, capTime, releaseTime, peakDepth, peakDischarge: Math.min(coefficient * peakDepth, cap) };
}
