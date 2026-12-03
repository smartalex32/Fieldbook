const c = 299_792_458;
const degrees = angle => angle * Math.PI / 180;
const linspace = (start, end, count = 81) =>
  Array.from({ length: count }, (_, index) => start + (end - start) * index / (count - 1));
const curve = (domain, fn) => linspace(...domain).map(x => [x, fn(x)]);
const read = (value, unit, digits = 1) => value.toFixed(digits) + (unit ? ' ' + unit : '');
const control = (id, name, initial, min, max, step, unit, digits = 0) =>
  ({ id, name, initial, min, max, step, unit, digits });
const axis = (label, min, max, ticks) => ({ label, domain: [min, max], ticks });
const series = (label, points, wrapAt) => ({ label, points, wrapAt });

export function waveguideCutoffs(widthMm, heightMm) {
  return [c / (2 * widthMm * 1e6), c / (widthMm * 1e6), c / (2 * heightMm * 1e6)];
}

export const groupSpeed = (frequency, cutoff) =>
  frequency > cutoff ? Math.sqrt(1 - (cutoff / frequency) ** 2) : 0;

export const reflectorLoss = (surfaceMm, wavelengthMm) =>
  10 / Math.LN10 * (4 * Math.PI * surfaceMm / wavelengthMm) ** 2;

export const rainRate = (dbz, coefficient, exponent) =>
  (10 ** (dbz / 10) / coefficient) ** (1 / exponent);

export function radialUncertainty(angle, uncertainty) {
  const theta = degrees(angle);
  return uncertainty * Math.hypot(1, Math.cos(theta)) / Math.abs(Math.sin(theta));
}

export const losChange = (displacement, angle) => displacement * Math.cos(degrees(angle));
export const phaseDegrees = (displacement, wavelength) => 720 * displacement / wavelength;
export const wrappedPhase = phase => ((phase + 180) % 360 + 360) % 360 - 180;

export function excessPath(baseline, offset, alongFraction = 0.5) {
  return Math.hypot(baseline * alongFraction, offset) +
    Math.hypot(baseline * (1 - alongFraction), offset) - baseline;
}

const waveguide = {
  controls: [
    control('frequency', 'Signal frequency', 10, 5, 18, 0.25, 'GHz', 2),
    control('width', 'Guide broad dimension', 24, 20, 30, 1, 'mm'),
  ],
  x: axis('Frequency (GHz)', 4, 20, [4, 8, 12, 16, 20]),
  y: axis('Ideal group speed (fraction of c)', 0, 1, [0, 0.25, 0.5, 0.75, 1]),
  note: 'The ideal guide is air-filled and 10 mm high. Below cutoff the field is evanescent. Zero on the plot marks the absence of a propagating mode, not a measurement of an envelope speed.',
  evaluate({ frequency, width }) {
    const [first, nextAlongWidth, nextAlongHeight] = waveguideCutoffs(width, 10);
    const speed = groupSpeed(frequency, first);
    return {
      curves: [
        series('TE₁₀ group speed', curve([4, 20], f => groupSpeed(f, first))),
        series('TE₂₀ group speed', curve([4, 20], f => groupSpeed(f, nextAlongWidth))),
        series('TE₀₁ group speed', curve([4, 20], f => groupSpeed(f, nextAlongHeight))),
      ],
      marker: [frequency, speed],
      metrics: [
        ['First cutoff', read(first, 'GHz', 2)],
        ['Next cutoff', read(Math.min(nextAlongWidth, nextAlongHeight), 'GHz', 2)],
        ['TE₁₀ envelope speed', speed ? read(speed, 'c', 3) : 'Below cutoff'],
      ],
    };
  },
};

const reflector = {
  controls: [
    control('wavelength', 'Wavelength', 30, 10, 100, 1, 'mm'),
    control('error', 'RMS surface error', 1, 0, 2, 0.05, 'mm', 2),
  ],
  x: axis('Wavelength (mm)', 10, 100, [10, 25, 50, 75, 100]),
  y: axis('Gain change (dB)', -30, 0, [-30, -20, -10, 0]),
  note: 'The Ruze surface-loss model assumes statistically distributed small errors. The severe end of the curve shows sensitivity to short wavelength. A pattern measurement is needed to characterize deterministic shape errors and radome effects.',
  evaluate({ wavelength, error }) {
    const change = -reflectorLoss(error, wavelength);
    return {
      curves: [series('Ruze gain change', curve([10, 100], w => -reflectorLoss(error, w)))],
      marker: [wavelength, change],
      metrics: [['Relative gain change', read(change, 'dB', 2)], ['Gain retained', read(10 ** (change / 10) * 100, '%')]],
    };
  },
};

const calibration = {
  controls: [
    control('delay', 'Uncorrected instrument delay', 10, 0, 40, 1, 'ns'),
    control('truth', 'Reference distance', 4, 1, 8, 0.25, 'm', 2),
  ],
  x: axis('Actual reference distance (m)', 0, 10, [0, 2, 4, 6, 8, 10]),
  y: axis('Reported distance (m)', 0, 16, [0, 4, 8, 12, 16]),
  note: 'Delay is modeled as a constant offset in a two-way air measurement. A real calibration has residual uncertainty and may depend on waveform, frequency and temperature.',
  evaluate({ delay, truth }) {
    const offset = c * delay * 1e-9 / 2;
    return {
      curves: [series('Uncorrected', [[0, offset], [10, 10 + offset]]), series('After subtracting delay', [[0, 0], [10, 10]])],
      marker: [truth, truth + offset],
      metrics: [['Uncorrected range', read(truth + offset, 'm', 2)], ['Corrected range', read(truth, 'm', 2)], ['Bias', read(offset, 'm', 2)]],
    };
  },
};

const platform = {
  controls: [
    control('speed', 'Platform speed', 60, 0, 100, 5, 'm/s'),
    control('look', 'Angle from flight direction', 60, 0, 180, 5, '°'),
  ],
  x: axis('Angle from platform heading (degrees)', 0, 180, [0, 45, 90, 135, 180]),
  y: axis('Apparent closing speed (m/s)', -100, 100, [-100, -50, 0, 50, 100]),
  note: 'All ground points are stationary. This horizontal-ray model omits antenna beamwidth, terrain height, motion variation and calibration errors.',
  evaluate({ speed, look }) {
    const closing = speed * Math.cos(degrees(look));
    return {
      curves: [series('Stationary ground', curve([0, 180], a => speed * Math.cos(degrees(a))))],
      marker: [look, closing],
      metrics: [['Apparent closing speed', read(closing, 'm/s')], ['Doppler at λ = 10 cm', read(20 * closing, 'Hz', 0)]],
    };
  },
};

const spectrum = {
  controls: [
    control('total', 'Planned dwells', 8, 6, 12, 1, ''),
    control('invalid', 'Unavailable dwells', 3, 0, 6, 1, ''),
  ],
  x: axis('Unavailable dwell count', 0, 6, [0, 1, 2, 3, 4, 5, 6]),
  y: axis('Valid dwell count', 0, 12, [0, 3, 6, 9, 12]),
  note: 'This count-only example assumes equal dwells, one product cycle, and a requirement of six valid dwells. A real schedule also constrains spatial coverage, recency and the applicable coordination rules.',
  evaluate({ total, invalid }) {
    const valid = total - invalid;
    return {
      curves: [series('Valid dwells', [[0, total], [6, total - 6]]), series('Minimum required', [[0, 6], [6, 6]])],
      marker: [invalid, valid],
      metrics: [['Valid dwells', String(valid)], ['Dwell shortfall', String(Math.max(0, 6 - valid))]],
    };
  },
};

const rainfall = {
  controls: [
    control('dbz', 'Reflectivity', 40, 10, 55, 1, 'dBZ'),
    control('coefficient', 'Z–R coefficient a', 200, 120, 320, 10, ''),
  ],
  x: axis('Reflectivity (dBZ)', 10, 55, [10, 20, 30, 40, 50, 55]),
  y: axis('Estimated rain rate (mm/h)', 0, 150, [0, 30, 60, 90, 120, 150]),
  note: 'Both curves use an illustrative exponent b = 1.6. This is a liquid-rain model for comparison. Melting ice, hail, partial beam blockage and attenuation can invalidate a direct conversion.',
  evaluate({ dbz, coefficient }) {
    const rate = rainRate(dbz, coefficient, 1.6);
    return {
      curves: [
        series('Selected coefficient', curve([10, 55], z => rainRate(z, coefficient, 1.6))),
        series('Reference a = 200', curve([10, 55], z => rainRate(z, 200, 1.6))),
      ],
      marker: [dbz, rate],
      metrics: [['Estimated rain rate', read(rate, 'mm/h', 2)], ['15 min at constant rate', read(rate / 4, 'mm', 2)]],
    };
  },
};

const ocean = {
  controls: [
    control('angle', 'Look-direction separation', 35, 10, 170, 5, '°'),
    control('noise', 'Radial uncertainty per radar', 0.1, 0.025, 0.2, 0.025, 'm/s', 3),
  ],
  x: axis('Look-direction separation (degrees)', 10, 170, [10, 50, 90, 130, 170]),
  y: axis('Cross-look 1σ uncertainty (m/s)', 0, 1.7, [0, 0.4, 0.8, 1.2, 1.6]),
  note: 'The first look defines the horizontal component. The second adds a projection at the selected angle. Propagated standard deviation assumes independent radial errors with equal variance and fixed bearings.',
  evaluate({ angle, noise }) {
    const uncertainty = radialUncertainty(angle, noise);
    return {
      curves: [series('Cross-look uncertainty', curve([10, 170], a => radialUncertainty(a, noise)))],
      marker: [angle, uncertainty],
      metrics: [['Along first look, 1σ', read(noise, 'm/s', 3)], ['Cross-look, 1σ', read(uncertainty, 'm/s', 3)]],
    };
  },
};

const airport = {
  controls: [
    control('contrast', 'Radial wind contrast', 14, 0, 24, 1, 'm/s'),
    control('age', 'Scan age', 40, 0, 120, 5, 's'),
  ],
  x: axis('Location along corridor (km)', -3, 3, [-3, -2, -1, 0, 1, 2, 3]),
  y: axis('Recorded radial velocity (m/s)', -14, 14, [-12, -6, 0, 6, 12]),
  note: 'The symmetric profile is synthetic. Scan age is shown separately because no validated model predicts how the field evolved after acquisition. This is a reading exercise without hazard thresholds.',
  evaluate({ contrast, age }) {
    return {
      curves: [series('Recorded velocity', curve([-3, 3], range => contrast / 2 * Math.tanh(range / 0.75)))],
      metrics: [['End-to-end wind contrast', read(contrast * Math.tanh(4), 'm/s')], ['Time since observation', read(age, 's', 0)]],
    };
  },
};

const marine = {
  controls: [
    control('offset', 'Across-track offset', 1, 0, 2, 0.1, 'NM'),
    control('closing', 'Relative closing speed', 6, 2, 12, 0.5, 'kt'),
  ],
  x: axis('Future time (minutes)', 0, 90, [0, 15, 30, 45, 60, 75, 90]),
  y: axis('Relative separation (NM)', 0, 16, [0, 4, 8, 12, 16]),
  note: 'Initial along-track separation is 3 nautical miles (NM). The model assumes straight relative motion at constant velocity. One knot (kt) is one nautical mile per hour.',
  evaluate({ offset, closing }) {
    const tcpa = 60 * 3 / closing;
    return {
      curves: [series('Projected distance', curve([0, 90], minutes => Math.hypot(3 - closing * minutes / 60, offset)))],
      marker: [tcpa, offset],
      metrics: [['Closest point of approach', read(offset, 'NM', 2)], ['Time to closest point', read(tcpa, 'min')]],
    };
  },
};

const automotive = {
  controls: [
    control('speed', 'Radial closing speed', 10, 0, 25, 0.5, 'm/s'),
    control('interval', 'Time between TX slots', 50, 10, 100, 5, 'μs'),
  ],
  x: axis('Radial closing speed (m/s)', 0, 25, [0, 5, 10, 15, 20, 25]),
  y: axis('Added motion phase (degrees)', 0, 500, [0, 100, 200, 300, 400, 500]),
  note: 'Phase is shown unwrapped at 78 GHz. This offset is due to radial motion between time-division slots. The range cell is assumed to stay aligned.',
  evaluate({ speed, interval }) {
    const velocityPhase = v => phaseDegrees(v * interval * 1e-6, c / 78e9);
    return {
      curves: [series('Motion phase offset', curve([0, 25], velocityPhase))],
      marker: [speed, velocityPhase(speed)],
      metrics: [['Doppler frequency', read(2 * speed / (c / 78e9) / 1000, 'kHz', 2)], ['TX-slot phase offset', read(velocityPhase(speed), '°')]],
    };
  },
};

const presence = {
  controls: [
    control('stroke', 'Peak displacement', 0.75, 0.1, 3, 0.05, 'mm', 2),
    control('wavelength', 'Wavelength', 5, 3.75, 7, 0.25, 'mm', 2),
  ],
  x: axis('Time (s)', 0, 12, [0, 3, 6, 9, 12]),
  y: axis('Relative phase (degrees)', -600, 600, [-600, -360, -180, 0, 180, 360, 600]),
  note: 'The phase traces model one gently oscillating reflector at 0.25 Hz and no other motion. Wrapped phase stays within one turn. This example demonstrates instrument sensitivity to displacement.',
  evaluate({ stroke, wavelength }) {
    const phase = t => phaseDegrees(stroke * Math.sin(2 * Math.PI * 0.25 * t), wavelength);
    return {
      curves: [series('Continuous phase', curve([0, 12], phase)), series('Wrapped observation', curve([0, 12], t => wrappedPhase(phase(t))), 180)],
      metrics: [['Peak continuous phase', read(phaseDegrees(stroke, wavelength), '°')], ['Displacement per full cycle', read(wavelength / 2, 'mm', 2)]],
    };
  },
};

const insar = {
  controls: [
    control('motion', 'Vertical displacement', 30, 0, 90, 1, 'mm'),
    control('angle', 'Look angle from vertical', 35, 0, 60, 5, '°'),
  ],
  x: axis('Vertical displacement (mm)', 0, 90, [0, 15, 30, 45, 60, 75, 90]),
  y: axis('Motion phase (degrees)', -180, 1200, [-180, 0, 360, 720, 1080]),
  note: 'Pure vertical movement and 56 mm wavelength are assumed. Positive phase is chosen for this illustration. Real products need sign conventions, phase references, a quality mask and corrections for other phase terms.',
  evaluate({ motion, angle }) {
    const phase = mm => phaseDegrees(losChange(mm, angle), 56);
    return {
      curves: [series('Continuous phase model', curve([0, 90], phase)), series('Wrapped phase', curve([0, 90], mm => wrappedPhase(phase(mm))), 180)],
      marker: [motion, wrappedPhase(phase(motion))],
      metrics: [['Line-of-sight displacement', read(losChange(motion, angle), 'mm', 2)], ['Wrapped observation', read(wrappedPhase(phase(motion)), '°')]],
    };
  },
};

const passive = {
  controls: [
    control('baseline', 'Transmitter–receiver baseline', 8, 4, 16, 1, 'km'),
    control('offset', 'Cross-baseline offset', 4, 0, 8, 0.25, 'km', 2),
  ],
  x: axis('Cross-baseline offset (km)', 0, 8, [0, 2, 4, 6, 8]),
  y: axis('Excess path length (km)', 0, 14, [0, 3, 6, 9, 12]),
  note: 'The reflector is midway along the baseline and displaced perpendicular to it. A different position can give the same path excess. The chart shows path length, and the readout converts it to delay.',
  evaluate({ baseline, offset }) {
    const excess = excessPath(baseline, offset);
    return {
      curves: [series('Excess over the direct path', curve([0, 8], cross => excessPath(baseline, cross)))],
      marker: [offset, excess],
      metrics: [['Reflected path', read(baseline + excess, 'km', 2)], ['Excess path', read(excess, 'km', 2)], ['Excess delay', read(excess * 1e9 / c, 'μs', 2)]],
    };
  },
};

export const specialistModels = {
  waveguide, reflector, calibration, platform, spectrum, rainfall, ocean,
  airport, marine, automotive, presence, insar, passive,
};
