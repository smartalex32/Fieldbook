import { C0 } from './core/physics.js';
import { axis, control, curve, db, radians, read, series } from './model-plot.js';

export const applicationModels = {
  'civil-radar-landscape': {
    title: 'A point echo and a beam-filling rain echo',
    controls: [control('range', 'Range relative to reference', 2, 1, 4, 0.1, '×', 1)],
    x: axis('Range relative to reference', 1, 4, [1, 2, 3, 4]),
    y: axis('Power vs reference (dB)', -26, 0, [-24, -18, -12, -6, 0]),
    note: 'The point target follows the free-space fourth-power law. For uniform beam-filling rain and fixed range depth, sampled volume grows as range squared. Both curves use their own unit reference.',
    evaluate({ range }) {
      const point = ratio => db(1 / ratio ** 4);
      const rain = ratio => db(1 / ratio ** 2);
      return { curves: [series('Point reflector', curve([1, 4], point)), series('Beam-filling rain', curve([1, 4], rain))],
        marker: [range, point(range)], metrics: [['Point echo change', read(point(range), 'dB', 2)],
          ['Rain echo change', read(rain(range), 'dB', 2)]] };
    },
  },
  'wind-profilers-scatterometers': {
    title: 'Combining vertical and tilted wind observations',
    controls: [control('horizontal', 'Along-look horizontal wind', 7, -15, 15, 0.5, 'm/s', 1),
      control('vertical', 'Vertical wind', 0.2, -2, 2, 0.1, 'm/s', 1),
      control('tilt', 'Beam tilt from zenith', 15, 5, 30, 1, '°')],
    x: axis('Tilt from zenith (degrees)', 0, 30, [0, 5, 15, 25, 30]),
    y: axis('Radial speed (m/s)', -10, 10),
    note: 'The vertical beam measures vertical motion. Each tilted beam measures a projection. This slice retrieves the horizontal component in one azimuth and assumes both beams sample the same wind.',
    evaluate({ horizontal, vertical, tilt }) {
      const radial = angle => horizontal * Math.sin(radians(angle)) + vertical * Math.cos(radians(angle));
      return { curves: [series('Tilted look', curve([0, 30], radial)), series('Vertical reference', [[0, vertical], [30, vertical]])],
        marker: [tilt, radial(tilt)], metrics: [['Tilted radial speed', read(radial(tilt), 'm/s', 2)],
          ['Recovered horizontal speed', read((radial(tilt) - vertical * Math.cos(radians(tilt))) / Math.sin(radians(tilt)), 'm/s', 2)]] };
    },
  },
  'atmospheric-research-radars': {
    title: 'Wind bias in an acoustic temperature retrieval',
    controls: [control('wind', 'Vertical wind (upward positive)', 2, -5, 5, 0.25, 'm/s', 2)],
    x: axis('Vertical wind (m/s)', -5, 5),
    y: axis('Inferred temperature (°C)', 0, 20),
    note: 'A simplified RASS example holds dry-air temperature at 10 °C. The radar observes the sound pattern rising at sound speed plus vertical wind. Subtract a colocated wind estimate before inferring temperature.',
    evaluate({ wind }) {
      const sound = Math.sqrt(1.4 * 287.05 * 283.15);
      const estimate = speed => (sound + speed) ** 2 / (1.4 * 287.05) - 273.15;
      return { curves: [series('Uncorrected result', curve([-5, 5], estimate)), series('With ideal wind correction', [[-5, 10], [5, 10]])],
        marker: [wind, estimate(wind)], metrics: [['Apparent sound-pattern speed', read(sound + wind, 'm/s', 2)],
          ['Temperature bias', read(estimate(wind) - 10, '°C', 2)]] };
    },
  },
  'air-traffic-surveillance': {
    title: 'Independent primary and cooperative observations',
    controls: [control('time', 'Elapsed scenario time', 12, 0, 24, 0.5, 's', 1)],
    x: axis('Elapsed time (s)', 0, 24, [0, 6, 12, 18, 24]),
    y: axis('Age since observation (s)', 0, 20),
    note: 'In this synthetic replay, primary returns arrive every 6 s and cooperative reports stop after 5 s. The radar can still contribute position observations. The older identity source must carry its own age.',
    evaluate({ time }) {
      const radarAge = time % 6;
      const cooperativeAge = time - Math.min(5, Math.floor(time));
      const primary = [0, 6, 12, 18].flatMap(start => [[start, 0], [start + 6, 6], [start + 6, 0]]);
      const cooperative = [0, 1, 2, 3, 4].flatMap(start => [[start, 0], [start + 1, 1], [start + 1, 0]]);
      return { curves: [series('Primary observation age', primary, 5),
        series('Cooperative observation age', [...cooperative, [24, 19]])],
        marker: [time, radarAge], metrics: [['Primary age', read(radarAge, 's')], ['Cooperative age', read(cooperativeAge, 's')]] };
    },
  },
  'marine-navigation-radar': {
    title: 'Two heights set a marine radar horizon',
    controls: [control('antenna', 'Antenna height', 15, 3, 40, 1, 'm'),
      control('reflector', 'Reflector height', 10, 0, 30, 1, 'm')],
    x: axis('Reflector height (m)', 0, 30, [0, 10, 20, 30]),
    y: axis('Horizon distance (km)', 0, 50, [0, 10, 20, 30, 40, 50]),
    note: 'Use the standard effective Earth-radius approximation from the lesson. This geometric horizon has no allowance for clutter, terrain or changes in refractivity.',
    evaluate({ antenna, reflector }) {
      const horizon = height => 4.12 * (Math.sqrt(antenna) + Math.sqrt(height));
      return { curves: [series('Combined horizon', curve([0, 30], horizon))],
        marker: [reflector, horizon(reflector)], metrics: [['Approximate horizon', read(horizon(reflector), 'km')],
          ['Equivalent nautical miles', read(horizon(reflector) / 1.852, 'NM')]] };
    },
  },
  'coexistence-safety': {
    title: 'Peak, pulse-averaged and scan-averaged power',
    controls: [control('duty', 'Transmit duty cycle', 5, 0.1, 10, 0.1, '%', 1),
      control('dwell', 'Fraction of scan illuminating the location', 10, 1, 100, 1, '%')],
    x: axis('Transmit duty cycle (%)', 0, 10),
    y: axis('Average relative to peak (%)', 0, 10),
    note: 'This exercise averages an ideal on/off pulse train and an ideal on/off scanning beam. It models relative power with no antenna pattern, distance, exposure standard or site assessment.',
    evaluate({ duty, dwell }) {
      const scanned = fraction => fraction * dwell / 100;
      return { curves: [series('Scan-averaged fraction', [[0, 0], [10, scanned(10)]]), series('Pulse-averaged fraction', [[0, 0], [10, 10]])],
        marker: [duty, scanned(duty)], metrics: [['Pulse-averaged fraction of peak', read(duty, '%', 2)],
          ['Scan-averaged fraction of peak', read(scanned(duty), '%', 2)]] };
    },
  },
  'sar-earth-observation': {
    title: 'Projecting SAR resolution onto the ground',
    controls: [control('angle', 'Incidence angle from vertical', 35, 20, 65, 1, '°'),
      control('bandwidth', 'Sweep bandwidth', 100, 50, 250, 5, 'MHz')],
    x: axis('Incidence angle (degrees)', 20, 65, [20, 35, 50, 65]),
    y: axis('Range resolution (m)', 0, 9, [0, 3, 6, 9]),
    note: 'The flat-ground model leaves slant resolution fixed when the viewing angle changes. Ground-projected resolution gets coarser nearer to nadir. Along-track resolution is a separate measurement.',
    evaluate({ angle, bandwidth }) {
      const slant = C0 / (2 * bandwidth * 1e6);
      const ground = incidence => slant / Math.sin(radians(incidence));
      return { curves: [series('Ground range', curve([20, 65], ground)), series('Slant range', [[20, slant], [65, slant]])],
        marker: [angle, ground(angle)], metrics: [['Slant resolution', read(slant, 'm', 2)], ['Ground resolution', read(ground(angle), 'm', 2)]] };
    },
  },
  'radar-altimetry': {
    title: 'Why altimeters read the leading edge',
    controls: [control('delay', 'Echo midpoint relative to tracker', 0, -16, 16, 1, 'ns'),
      control('rise', 'Leading-edge spread', 8, 2, 15, 1, 'ns')],
    x: axis('Delay relative to tracker (ns)', -50, 60, [-50, -25, 0, 25, 50]),
    y: axis('Echo power (relative units)', 0, 1),
    note: 'An illustrative echo shape lets the midpoint and slope vary independently. A true altimeter retracker fits an instrument and surface model. The relative delay gives a range correction, which has the opposite sign from the sea-level correction.',
    evaluate({ delay, rise }) {
      const waveform = time => (1 / (1 + Math.exp((delay - time) / rise))) * Math.exp(-Math.max(0, time - delay - 22) / 30);
      return { curves: [series('Synthetic ocean return', curve([-50, 60], waveform))], marker: [delay, 0.5],
        metrics: [['Round-trip midpoint', read(delay, 'ns', 0)], ['Range correction', read(delay * C0 / 2e9, 'm', 2)]] };
    },
  },
  'spaceborne-sar-polarimetry-products': {
    title: 'Complex phase survives in SLC but not in detected intensity',
    controls: [control('phase', 'Phase of second complex pixel', 90, -180, 180, 5, '°')],
    x: axis('Second-pixel phase (degrees)', -180, 180),
    y: axis('Component or intensity', -1, 1),
    note: 'The first pixel has unit amplitude and zero phase. The second also has unit amplitude. Its I and Q components change with phase, while the detected intensity stays fixed at one.',
    evaluate({ phase }) {
      const real = angle => Math.cos(radians(angle));
      const imaginary = angle => Math.sin(radians(angle));
      return { curves: [series('I component', curve([-180, 180], real)), series('Q component', curve([-180, 180], imaginary)),
        series('Detected intensity', [[-180, 1], [180, 1]])], marker: [phase, real(phase)],
        metrics: [['Phase difference available from complex data', read(phase, '°', 0)], ['Detected intensity', '1.00']] };
    },
  },
  'planetary-delay-doppler-radar': {
    title: 'Two asteroid locations in the same delay–Doppler cell',
    controls: [control('latitude', 'Absolute latitude of the two reflectors', 35, 0, 75, 1, '°'),
      control('look', 'East–west offset along that latitude ring', 50, -100, 100, 1, '%')],
    x: axis('Normalized Doppler', -1, 1),
    y: axis('Echo lead (μs)', 0, 7, [0, 2, 4, 6]),
    note: 'A 1 km radius sphere rotates about its north–south axis and is seen equator-on. East–west offset sets Doppler, while the depth toward the observer sets delay. Opposite latitudes of equal magnitude project to the same trace.',
    evaluate({ latitude, look }) {
      const ringRadius = Math.cos(radians(latitude));
      const delayLead = (east, radius) => 2e9 / C0 * Math.sqrt(Math.max(0, radius ** 2 - east ** 2));
      const east = look * ringRadius / 100;
      return { curves: [series('Selected north and south rings', curve([-ringRadius, ringRadius], x => delayLead(x, ringRadius))),
        series('Equator', curve([-1, 1], x => delayLead(x, 1)))], marker: [east, delayLead(east, ringRadius)],
        metrics: [['Echo lead for either reflector', read(delayLead(east, ringRadius), 'μs', 2)],
          ['North–south separation', read(2 * Math.sin(radians(latitude)), 'km', 2)]] };
    },
  },
};
