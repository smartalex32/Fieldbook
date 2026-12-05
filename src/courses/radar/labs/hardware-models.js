import { C0 } from './core/physics.js';
import { axis, control, curve, db, power, radians, read, series } from './model-plot.js';

export const hardwareModels = {
  'radar-history-and-bands': {
    title: 'Carrier frequency, wavelength and beam scale',
    controls: [control('frequency', 'Carrier frequency', 3, 1, 12, 0.1, 'GHz', 1),
      control('diameter', 'Aperture diameter', 2, 1, 4, 0.25, 'm', 2)],
    x: axis('Carrier frequency (GHz)', 1, 12, [1, 3, 6, 9, 12]),
    y: axis('Beam scale (degrees)', 0, 18),
    note: 'Keep the aperture fixed and compare S-band near 3 GHz with X-band near 10 GHz. The λ/D angular scale is approximate and carries no assumption about swept bandwidth.',
    evaluate({ frequency, diameter }) {
      const wavelength = C0 / (frequency * 1e9);
      const beam = ghz => C0 / (ghz * 1e9 * diameter) * 180 / Math.PI;
      return { curves: [series('λ/D', curve([1, 12], beam))], marker: [frequency, beam(frequency)],
        metrics: [['Wavelength', read(100 * wavelength, 'cm', 2)], ['Beam scale', read(beam(frequency), '°', 2)]] };
    },
  },
  'waves-polarization-farfield': {
    title: 'Linear polarization coupling',
    controls: [control('angle', 'Receive polarization rotation', 60, 0, 90, 1, '°')],
    x: axis('Feed rotation (degrees)', 0, 90, [0, 30, 60, 90]),
    y: axis('Coupled power (%)', 0, 100),
    note: 'Rotate a receive feed relative to the incident linear polarization. This ideal far-field projection excludes antenna leakage and scattering-induced depolarization.',
    evaluate({ angle }) {
      const coupling = degrees => 100 * Math.cos(radians(degrees)) ** 2;
      const coupled = coupling(angle);
      return { curves: [series('Power coupling', curve([0, 90], coupling))], marker: [angle, coupled],
        metrics: [['Power coupled', read(coupled, '%')], ['Relative level', angle === 90 ? 'Ideal null' : read(db(coupled / 100), 'dB', 2)]] };
    },
  },
  'multipath-terrain-weather': {
    title: 'When a surface reflection reinforces or cancels',
    controls: [control('phase', 'Relative path phase', 180, 0, 360, 5, '°'),
      control('amplitude', 'Reflected field amplitude', 0.5, 0, 1, 0.05, '', 2)],
    x: axis('Relative phase (degrees)', 0, 360),
    y: axis('Power relative to direct path', 0, 4),
    note: 'Two fields at the receiver combine coherently. Move the reflected path through half a wavelength of relative path change to switch between reinforcement and cancellation.',
    evaluate({ phase, amplitude }) {
      const combined = degrees => (1 - amplitude) ** 2 + 4 * amplitude * Math.cos(radians(degrees) / 2) ** 2;
      return { curves: [series('Combined power', curve([0, 360], combined)), series('Direct only', [[0, 1], [360, 1]])],
        marker: [phase, combined(phase)], metrics: [['Combined power ratio', read(combined(phase), '', 3)],
          ['Minimum power ratio', read((1 - amplitude) ** 2, '', 3)]] };
    },
  },
  'decibels-model-ledgers': {
    title: 'Adding independent powers',
    controls: [control('second', 'Second noise source', -95, -115, -75, 1, 'dBm')],
    x: axis('Second source (dBm)', -115, -75),
    y: axis('Combined level (dBm)', -100, -70, [-100, -90, -80, -70]),
    note: 'The first source stays at −95 dBm. Add independent powers in milliwatts before taking a logarithm. Set both sources to the same level and check the increase.',
    evaluate({ second }) {
      const sum = level => db(power(-95) + power(level));
      return { curves: [series('Total power', curve([-115, -75], sum)), series('First source', [[-115, -95], [-75, -95]])],
        marker: [second, sum(second)], metrics: [['Total level', read(sum(second), 'dBm', 2)],
          ['Above first source', read(sum(second) + 95, 'dB', 2)]] };
    },
  },
  'civilian-antenna-families': {
    title: 'Antenna beamwidth and height coverage',
    controls: [control('width', 'Elevation beamwidth', 4, 1, 12, 0.5, '°', 1),
      control('range', 'Distance along beam', 30, 5, 60, 5, 'km')],
    x: axis('Distance along beam (km)', 0, 60),
    y: axis('Beam footprint height (km)', 0, 14, [0, 4, 8, 12]),
    note: 'A wider elevation fan samples more heights at once than a narrow beam. The envelope is geometric and omits curvature, refractivity and variation in gain inside the beam.',
    evaluate({ width, range }) {
      const footprint = km => 2 * km * Math.tan(radians(width / 2));
      return { curves: [series('Vertical footprint', curve([0, 60], footprint))],
        marker: [range, footprint(range)], metrics: [['Sampled height span', read(footprint(range), 'km', 2)]] };
    },
  },
  'transmitters-tr-isolation': {
    title: 'Pulse duty cycle and average transmitter power',
    controls: [control('duration', 'Transmit pulse width', 15, 1, 30, 1, 'μs'),
      control('rate', 'Pulse repetition rate', 1000, 500, 2000, 100, 'Hz')],
    x: axis('Pulse width (μs)', 0, 30, [0, 10, 20, 30]),
    y: axis('Average RF output (W)', 0, 240),
    note: 'A synthetic transmitter delivers 4 kW during each rectangular pulse. Hold peak power fixed and see which changes affect average RF output and average PA heat in this 40% efficiency model.',
    evaluate({ duration, rate }) {
      const average = width => 4000 * width * rate / 1e6;
      return { curves: [series('Average RF output', curve([0, 30], average))], marker: [duration, average(duration)],
        metrics: [['Duty cycle', read(duration * rate / 1e4, '%', 2)], ['Average RF output', read(average(duration), 'W')],
          ['Average PA heat', read(average(duration) * (1 / 0.4 - 1), 'W')]] };
    },
  },
  'rf-transmitter-families': {
    title: 'Coherent addition and transmitter phase drift',
    controls: [control('drift', 'Phase drift per pulse', 20, 0, 90, 1, '°')],
    x: axis('Phase drift per pulse (degrees)', 0, 90, [0, 30, 60, 90]),
    y: axis('Fixed-sum power (%)', 0, 100),
    note: 'Eight equal echoes from a stationary reflector enter a fixed coherent sum. The timing is perfect. A different Doppler reference could compensate a predictable phase drift.',
    evaluate({ drift }) {
      const retained = angle => {
        const pulses = Array.from({ length: 8 }, (_, index) => radians(index * angle));
        const i = pulses.reduce((sum, phase) => sum + Math.cos(phase), 0) / pulses.length;
        const q = pulses.reduce((sum, phase) => sum + Math.sin(phase), 0) / pulses.length;
        return 100 * (i ** 2 + q ** 2);
      };
      return { curves: [series('Fixed-phase sum', curve([0, 90], retained))], marker: [drift, retained(drift)],
        metrics: [['Power retained', read(retained(drift), '%')]] };
    },
  },
  'rf-subassemblies': {
    title: 'Forward and reverse power at a directional coupler',
    controls: [control('reflection', 'Voltage reflection magnitude', 0.3, 0, 1, 0.05, '', 2)],
    x: axis('Voltage reflection magnitude', 0, 1),
    y: axis('Power sampled at port (mW)', 0, 10, [0, 2, 4, 6, 8, 10]),
    note: 'An ideal 20 dB coupler samples a 1 W incident signal at the forward port. The reverse port samples the reflected wave. Real directivity limits separation of the two.',
    evaluate({ reflection }) {
      const reverse = magnitude => 10 * magnitude ** 2;
      return { curves: [series('Reverse sample', curve([0, 1], reverse)), series('Forward sample', [[0, 10], [1, 10]])],
        marker: [reflection, reverse(reflection)], metrics: [['Reflected power on line', read(1000 * reflection ** 2, 'mW')],
          ['Reverse-port sample', read(reverse(reflection), 'mW', 2)]] };
    },
  },
  'receiver-noise-calibration': {
    title: 'Receiver noise figure and loss before the LNA',
    controls: [control('loss', 'Loss before LNA', 2, 0, 6, 0.25, 'dB', 2),
      control('gain', 'LNA gain', 20, 5, 25, 1, 'dB')],
    x: axis('Loss before LNA (dB)', 0, 6, [0, 2, 4, 6]),
    y: axis('Cascaded noise figure (dB)', 0, 15, [0, 3, 6, 9, 12, 15]),
    note: 'The attenuator is at 290 K. The LNA and mixer have 2.5 dB and 9.5 dB noise figures. Reduce pre-LNA loss and change gain to see how much the mixer contributes.',
    evaluate({ loss, gain }) {
      const figure = dbLoss => db(power(dbLoss) * (power(2.5) + (power(9.5) - 1) / power(gain)));
      return { curves: [series('Cascaded noise figure', curve([0, 6], figure))], marker: [loss, figure(loss)],
        metrics: [['Noise figure', read(figure(loss), 'dB', 2)],
          ['Input noise in 8 MHz', read(-174 + db(8e6) + figure(loss), 'dBm', 2)]] };
    },
  },
  'receiver-architectures': {
    title: 'Mixer image frequencies',
    controls: [control('lo', 'Local oscillator', 100, 90, 110, 1, 'MHz'),
      control('rf', 'Input tone', 110, 70, 130, 1, 'MHz')],
    x: axis('Input frequency (MHz)', 70, 130, [70, 90, 110, 130]),
    y: axis('Difference frequency (MHz)', 0, 40),
    note: 'An ideal real mixer followed by a low-pass stage keeps the difference frequency. Compare input frequencies on opposite sides of the local oscillator.',
    evaluate({ lo, rf }) {
      const difference = tone => Math.abs(tone - lo);
      return { curves: [series('Difference product', [[70, difference(70)], [lo, 0], [130, difference(130)]])],
        marker: [rf, difference(rf)], metrics: [['Difference frequency', read(difference(rf), 'MHz', 0)],
          ['Mirror input', rf === lo ? 'Coincides with LO' : read(2 * lo - rf, 'MHz', 0)]] };
    },
  },
  'radar-bench-measurement': {
    title: 'Moving a reflection measurement reference plane',
    controls: [control('length', 'Unremoved cable length', 0.1, 0, 0.2, 0.01, 'm', 2),
      control('frequency', 'Measurement frequency', 1, 0.5, 2, 0.05, 'GHz', 2)],
    x: axis('Measurement frequency (GHz)', 0.5, 2, [0.5, 1, 1.5, 2]),
    y: axis('Phase shift (degrees)', -1600, 0),
    note: 'An ideal lossless cable with velocity factor 0.66 changes the measured reflection phase by the two-way propagation phase. Calibration at the load plane removes the cable contribution.',
    evaluate({ length, frequency }) {
      const phase = ghz => -720 * length * ghz * 1e9 / (C0 * 0.66);
      return { curves: [series('At instrument plane', curve([0.5, 2], phase)), series('After cable correction', [[0.5, 0], [2, 0]])],
        marker: [frequency, phase(frequency)], metrics: [['Unwrapped phase shift', read(phase(frequency), '°')],
          ['Two-way cable delay', read(2 * length * 1e9 / (C0 * 0.66), 'ns', 2)]] };
    },
  },
};
