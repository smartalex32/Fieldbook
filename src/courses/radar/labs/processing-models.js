import { C0 } from './core/physics.js';
import { axis, control, curve, db, power, radians, read, series } from './model-plot.js';

const toKm = microseconds => C0 * microseconds / 2e9;
const beamResponse = (offset, positions) =>
  positions.reduce((sum, position) => sum + Math.cos(2 * Math.PI * position * offset), 0) / positions.length;
const sensors = Array.from({ length: 8 }, (_, index) => (index - 3.5) / 2);
const beamLevel = amplitude => db(Math.max(amplitude ** 2, 1e-4));

export const processingModels = {
  'radar-principle-families': {
    title: 'Single-tone phase versus swept frequency',
    controls: [control('range', 'Stationary reflector range', 12, 0, 30, 0.25, 'm', 2)],
    x: axis('Range (m)', 0, 30, [0, 10, 20, 30]),
    y: axis('Beat frequency (kHz)', 0, 650, [0, 200, 400, 600]),
    note: 'A stationary reflector gives no Doppler beat in a single-frequency CW receiver. Under a 3 MHz/μs linear sweep the beat frequency increases with delay. Neither curve models a pulsed receiver.',
    evaluate({ range }) {
      const beat = distance => 6e9 * distance / C0;
      return { curves: [series('Linear FMCW', curve([0, 30], beat)), series('Single-frequency CW beat', [[0, 0], [30, 0]])],
        marker: [range, beat(range)], metrics: [['FMCW beat', read(beat(range), 'kHz', 2)], ['Round-trip delay', read(2e9 * range / C0, 'ns')]] };
    },
  },
  'pulsed-coverage-and-revisit': {
    title: 'Blanking and folded-range coverage',
    controls: [control('blanked', 'Transmit and recovery time', 4, 1, 12, 0.5, 'μs', 1),
      control('delay', 'True echo delay', 230, 0, 400, 1, 'μs')],
    x: axis('True delay (μs)', 0, 400),
    y: axis('Folded delay (μs)', 0, 200),
    note: 'Identical pulses repeat every 200 μs. The receiver is unavailable during the initial blanked portion of each interval. This model treats arrivals exactly at the recovery boundary as visible.',
    evaluate({ blanked, delay }) {
      const relative = delay % 200;
      return { curves: [series('Folded delay', [[0, 0], [200, 200], [200, 0], [400, 200], [400, 0]], 150),
        series('End of blanking', [[0, blanked], [400, blanked]])],
        marker: [delay, relative], metrics: [['Listening starts at', read(toKm(blanked), 'km', 2)],
          ['Echo readout', relative < blanked ? 'Blanked' : read(toKm(relative), 'km', 2)]] };
    },
  },
  'radar-plot-processing': {
    title: 'From neighboring detections to one plot',
    controls: [control('threshold', 'Detection threshold', 5, 2, 10, 0.5, '', 1)],
    x: axis('Range bin', 0, 10, [0, 2, 4, 6, 8, 10]),
    y: axis('Return power (relative units)', 0, 12, [0, 3, 6, 9, 12]),
    note: 'Consolidate the contiguous above-threshold bins from a single synthetic echo. A power-weighted centroid can move when thresholding changes the bins that survive.',
    evaluate({ threshold }) {
      const samples = [1, 1, 2, 4, 10, 8, 6, 3, 2, 1, 1];
      const hits = samples.map((level, bin) => level >= threshold ? [bin, level] : [bin, 0]);
      const total = hits.reduce((sum, [, level]) => sum + level, 0);
      const centroid = hits.reduce((sum, [bin, level]) => sum + bin * level, 0) / total;
      return { curves: [series('Echo samples', samples.map((level, bin) => [bin, level])),
        series('Threshold', [[0, threshold], [10, threshold]])], marker: [centroid, threshold],
        metrics: [['Above-threshold bins', String(hits.filter(([, level]) => level > 0).length)],
          ['Centroid', read(centroid, 'bins', 2)]] };
    },
  },
  'clutter-statistics-attribution': {
    title: 'Clutter spikes and threshold exceedances',
    controls: [control('threshold', 'Threshold relative to mean', 6, 1, 12, 0.25, '×', 2)],
    x: axis('Threshold relative to mean', 0, 12),
    y: axis('Exceedance probability (dB)', -55, 0, [-50, -40, -30, -20, -10, 0]),
    note: 'Compare exponential power with a synthetic mixture of two exponential populations. Both have mean power one. The rare bright population changes the tail without changing the mean.',
    evaluate({ threshold }) {
      const exponential = level => Math.exp(-level);
      const mixture = level => 0.95 * Math.exp(-level / 0.7) + 0.05 * Math.exp(-level / 6.7);
      return { curves: [series('Spiky mixture', curve([0, 12], level => db(mixture(level)))),
        series('Exponential', curve([0, 12], level => db(exponential(level))))],
        marker: [threshold, db(mixture(threshold))], metrics: [['Mixture exceedance', read(100 * mixture(threshold), '%', 3)],
          ['Exponential exceedance', read(100 * exponential(threshold), '%', 3)]] };
    },
  },
  'frequency-diversity': {
    title: 'Two frequencies looking through the same fade',
    controls: [control('spacing', 'Look separation', 5, 0, 50, 1, 'MHz'),
      control('delay', 'Excess path time', 30, 10, 50, 1, 'ns')],
    x: axis('Look separation (MHz)', 0, 50, [0, 10, 20, 30, 40, 50]),
    y: axis('Power relative to direct path', 0, 4),
    note: 'The first frequency sits in an ideal null of two equal-amplitude paths. The second frequency changes their relative phase. This deterministic example illustrates frequency dependence, rather than estimating fade correlation.',
    evaluate({ spacing, delay }) {
      const second = mhz => 4 * Math.sin(Math.PI * mhz * delay / 1000) ** 2;
      return { curves: [series('Second look', curve([0, 50], second)), series('First look', [[0, 0], [50, 0]])],
        marker: [spacing, second(spacing)], metrics: [['Second-look power ratio', read(second(spacing), '', 3)],
          ['Spacing to first maximum', read(500 / delay, 'MHz', 2)]] };
    },
  },
  'gating-association-lifecycle': {
    title: 'A covariance gate changes which plots qualify',
    controls: [control('east', 'East residual', 8, 0, 20, 1, 'm'),
      control('north', 'North residual', 15, 0, 30, 1, 'm')],
    x: axis('East residual (m)', 0, 20),
    y: axis('Squared normalized distance', 0, 35),
    note: 'Slice a two-dimensional gate at the selected north residual. Innovation standard deviations are 4 m east and 10 m north. Passing the 99% gate makes a plot eligible for association.',
    evaluate({ east, north }) {
      const distance = offset => (offset / 4) ** 2 + (north / 10) ** 2;
      return { curves: [series('Squared normalized distance', curve([0, 20], distance)),
        series('99% gate', [[0, 9.21], [20, 9.21]])], marker: [east, distance(east)],
        metrics: [['Squared distance', read(distance(east), '', 2)], ['Gate decision', distance(east) <= 9.21 ? 'Eligible' : 'Outside gate']] };
    },
  },
  'estimation-accuracy-and-models': {
    title: 'Separating range bias from random error',
    controls: [control('bias', 'Fixed range bias', 3, 0, 12, 0.5, 'm', 1),
      control('scatter', 'Random standard deviation', 4, 0, 12, 0.5, 'm', 1)],
    x: axis('Fixed bias (m)', 0, 12),
    y: axis('Error statistic (m)', 0, 18, [0, 6, 12, 18]),
    note: 'For a fixed bias and zero-mean random error, RMSE is the square root of the sum of squared bias and variance. Improvement in repeatability leaves any fixed calibration bias in place.',
    evaluate({ bias, scatter }) {
      const rmse = offset => Math.hypot(offset, scatter);
      return { curves: [series('RMSE', curve([0, 12], rmse)), series('Random deviation', [[0, scatter], [12, scatter]])],
        marker: [bias, rmse(bias)], metrics: [['RMSE', read(rmse(bias), 'm', 2)], ['Bias after averaging many reads', read(bias, 'm', 2)]] };
    },
  },
  'digital-beamforming-adaptive': {
    title: 'Steering a null near a useful receive beam',
    controls: [control('direction', 'Interferer direction', 6, 1, 40, 1, '°')],
    x: axis('Look angle (degrees)', -45, 45, [-45, -30, -15, 0, 15, 30, 45]),
    y: axis('Relative response (dB)', -40, 0),
    note: 'An ideal broadside eight-element receive array projects its weights away from an interferer. The 40 dB display floor represents the ideal zero. Compare the constraint’s effect near and far from broadside.',
    evaluate({ direction }) {
      const sine = Math.sin(radians(direction));
      const overlap = beamResponse(sine, sensors);
      const normal = angle => beamResponse(Math.sin(radians(angle)), sensors);
      const nulled = angle => normal(angle) - overlap * beamResponse(Math.sin(radians(angle)) - sine, sensors);
      return { curves: [series('With one null', curve([-45, 45], angle => beamLevel(nulled(angle)))),
        series('Unconstrained', curve([-45, 45], angle => beamLevel(normal(angle))))],
        marker: [direction, -40], metrics: [['Broadside response with null', read(beamLevel(nulled(0)), 'dB', 2)]] };
    },
  },
  'mimo-virtual-apertures': {
    title: 'How a gap changes a virtual array pattern',
    controls: [control('separation', 'Transmit separation', 2, 1, 4, 0.25, 'λ', 2)],
    x: axis('Look angle (degrees)', -75, 75, [-75, -50, -25, 0, 25, 50, 75]),
    y: axis('Broadside response (dB)', -40, 0),
    note: 'Four receive positions are spaced by half a wavelength. Two separated transmitters produce sum positions. Compare the selected layout with the contiguous array at a separation of 2λ.',
    evaluate({ separation }) {
      const receive = [0, 0.5, 1, 1.5];
      const positions = offset => [...receive, ...receive.map(x => x + offset)];
      const scan = offset => {
        const summed = positions(offset);
        const center = summed.reduce((sum, x) => sum + x, 0) / summed.length;
        const centered = summed.map(x => x - center);
        return curve([-75, 75], angle => beamLevel(beamResponse(Math.sin(radians(angle)), centered)));
      };
      return { curves: [series('Selected virtual array', scan(separation)), series('Contiguous reference', scan(2))],
        metrics: [['Unique sum positions', String(new Set(positions(separation)).size)],
          ['End-to-end aperture', read(separation + 1.5, 'λ', 2)]] };
    },
  },
  'rf-coexistence-assurance': {
    title: 'Receiver SINR as interference rises',
    controls: [control('interference', 'Interference relative to noise', 6, -20, 20, 1, 'dB')],
    x: axis('Interference-to-noise ratio (dB)', -20, 20),
    y: axis('Signal ratio (dB)', -10, 15, [-10, -5, 0, 5, 10, 15]),
    note: 'Signal and noise are fixed at 15 and 1 power units. Add interference and noise in linear units. This in-band model assumes uncorrelated sources and a linear receiver.',
    evaluate({ interference }) {
      const sinr = level => db(15 / (1 + power(level)));
      return { curves: [series('With interference', curve([-20, 20], sinr)), series('Clean reference', [[-20, db(15)], [20, db(15)]])],
        marker: [interference, sinr(interference)], metrics: [['SINR', read(sinr(interference), 'dB', 2)],
          ['Reduction from clean SNR', read(db(15) - sinr(interference), 'dB', 2)]] };
    },
  },
  'requirements-trade-budgets': {
    title: 'Range margin versus a coverage constraint',
    controls: [control('gain', 'Link budget improvement', 6.5, 0, 12, 0.5, 'dB', 1),
      control('horizon', 'Maximum visible range', 40, 25, 60, 1, 'km')],
    x: axis('Link budget improvement (dB)', 0, 12),
    y: axis('Maximum range (km)', 20, 65, [20, 30, 40, 50, 60]),
    note: 'The thermal-noise model starts at 30 km. A separate hard visibility cap limits usable range. The 45 km requirement is checked against both constraints.',
    evaluate({ gain, horizon }) {
      const ideal = change => 30 * 10 ** (change / 40);
      const usable = change => Math.min(ideal(change), horizon);
      return { curves: [series('Usable range in this model', curve([0, 12], usable)),
        series('Thermal limit alone', curve([0, 12], ideal)), series('Requirement', [[0, 45], [12, 45]])],
        marker: [gain, usable(gain)], metrics: [['Usable range', read(usable(gain), 'km', 2)],
          ['45 km coverage check', usable(gain) >= 45 ? 'Meets threshold' : 'Below threshold']] };
    },
  },
};
