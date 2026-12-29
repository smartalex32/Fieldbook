import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import { sources } from '../src/courses/space-environment-space-weather/content/sources.js';
import { diagrams } from '../src/courses/space-environment-space-weather/content/diagrams.js';
import course from '../src/courses/space-environment-space-weather/course.js';
import * as m from '../src/courses/space-environment-space-weather/labs/models.js';
import { msisTable } from '../src/courses/space-environment-space-weather/labs/msis-table.js';
import { flarePeak, particleExposure, sunlight } from '../src/courses/space-environment-space-weather/labs/solar.js';

const earth = 6_371_000;
const mu = 3.986004418e14;
const year = 365.25 * 86400;

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected + ' by more than ' + tolerance);
}

test('the course follows the recovered outline and keeps its preparation, scoring and support routes coherent', () => {
  const plan = readFileSync(new URL('../docs/space-environment-space-weather-course-plan.md', import.meta.url), 'utf8');
  const outline = [...plan.matchAll(/^[0-9]+\. \x60([a-z-]+)\x60(.*)$/gm)];
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  assert.equal(units.length, 12);
  assert.equal(lessons.length, 49);
  assert.deepEqual(lessons.map(lesson => lesson.id), outline.map(([, id]) => id));
  assert.equal(lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 6 * units.length + 60, course.overview.minutes);
  assert.equal(lessons.filter(lesson => lesson.knowledgeCheck).length, 37);
  assert.ok(lessons.every(lesson=>lesson.illustration && lesson.figureAfter));
  const sourceRegister = plan.slice(plan.indexOf('## Sources'), plan.indexOf('### Cited, not retrieved'));
  const symbolTable = plan.slice(plan.indexOf('## Symbols'), plan.indexOf('## Visual direction'));
  const seen = new Set();
  for (const unit of units) {
    const [intro, first] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    assert.ok(first.prerequisites.includes(intro.id));
    assert.equal(unit.assessment.questions.length, 4);
    for (const question of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === question.lessonId));
    }
    for (const lesson of unit.lessons) {
      for (const earlier of lesson.prerequisites ?? []) assert.ok(seen.has(earlier), lesson.id + ' needs earlier ' + earlier);
      if (!lesson.intro) {
        assert.ok(lesson.questions.length);
        assert.ok(lesson.examples.length);
        assert.equal(lesson.knowledgeCheck.questions.length, 1);
      }
      if (lesson.lab) assert.ok(course.labs[lesson.lab].Component);
      assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')));
      for (const source of lesson.sources) assert.ok(source.url === sources.chain.url || sourceRegister.includes(source.url + ')'), `${lesson.id} source missing from plan: ${source.label}`);
      for (const symbol of Object.keys(lesson.equationNotation ?? {})) {
        assert.ok(symbolTable.includes(`\\(${symbol}\\)`), `${lesson.id} symbol missing from plan: ${symbol}`);
      }
      seen.add(lesson.id);
    }
  }
  assert.equal(course.capstone.questions.length, 6);
  const catalog = createCatalog([course]);
  const route = '#course/' + course.id;
  assert.equal(catalog.resolveRoute(route).lesson.id, lessons[0].id);
  for (const page of ['overview', 'reference', 'sources']) assert.equal(catalog.resolveRoute(route + '/' + page).page, page);
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    assert.equal(catalog.resolveRoute(route + '/assessment/' + assessment.id).assessment.id, assessment.id);
    for (const { choices, correct, explanation, lessonId } of assessment.questions) {
      assert.ok(choices[correct] && explanation && seen.has(lessonId));
    }
  }
});

test('all lesson and reference TeX parses without HTML rendering', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const text = lessons.flatMap(lesson => [
    ...lesson.concepts.map(section => section.text),
    ...(lesson.examples ?? []).map(section => section.text),
    ...lesson.questions.map(section => section.answer),
  ]);
  const expressions = [
    ...text.flatMap(body => Array.from(body.matchAll(/\$([^$\n]+)\$/g), match => match[1])),
    ...lessons.flatMap(lesson => Object.keys(lesson.equationNotation ?? {})),
    ...course.reference.equations.flatMap(equation => Array.from(equation.text.matchAll(/\\\((.*?)\\\)/g), match => match[1])),
  ];
  assert.ok(expressions.length > 40);
  for (const formula of expressions) katex.renderToString(formula, { throwOnError: true, strict: 'error' });
});

test('uniform gyration matches the Batch 16 proton witness and relativistic electron momentum', () => {
  const e = 1.602176634e-19;
  near(m.eVToJoule(10_000), 1.602176634e-15, 1e-28);
  near(m.kinematics(10_000, 1.672621924e-27).speed, Math.sqrt(2 * 10_000 * e / 1.672621924e-27), 15);
  const proton = m.gyration({ energyEv: 10_000, fieldT: 30e-6 });
  near(proton.speed, 1.3841e6, 60);
  near(proton.gyroradius, 481.66, .08);
  near(m.gyration({ energyEv: 10_000, fieldT: 100e-9 }).gyroradius / 1000, 144.5, .1);
  const protonAlong = m.gyration({ energyEv: 10_000, fieldT: 30e-6, pitchDeg: 0 });
  assert.equal(protonAlong.gyroradius, 0);
  assert.equal(protonAlong.speed, protonAlong.parallelSpeed);
  const electron = m.gyration({ species: 'electron', energyEv: 1e6, fieldT: 1e-7 });
  const c = 299792458;
  const momentum = Math.sqrt((1e6 * e) * (1e6 * e + 2 * 9.1093837e-31 * c * c)) / c;
  near(electron.gyroradius, momentum / (e * 1e-7), .001);
  near(electron.gyroradius / 1000, 47.432, .002);
});

test('trajectory handles zero field, zero energy, aligned launch and an atmospheric start', () => {
  const settings = { mode: 'uniform', energyEv: 10_000, fieldT: 30e-6, pitchDeg: 0, gyrations: 1 };
  const aligned = m.traceParticle(settings);
  assert.ok(aligned.points.every(([, x, y]) => x === 0 && y === 0));
  near(aligned.points.at(-1)[3], 2 * Math.PI * 481.66, .6);
  const stationary = m.traceParticle({ ...settings, energyEv: 0 });
  assert.deepEqual(stationary.points, [[0, 0, 0, 0]]);
  assert.equal(stationary.relativeSpeedChange, 0);
  const free = m.traceParticle({ ...settings, fieldT: 0, pitchDeg: 90, freeFlightSeconds: 2 });
  near(free.points.at(-1)[2], 2 * 1.3841e6, 120);
  near(free.points.at(-1)[3], 0, 1e-8);
  assert.ok(m.traceParticle({ mode: 'dipole', L: 1 }).lost);
  assert.ok(m.traceParticle({ ...settings, gyrations: 0 }).points.flat().every(Number.isFinite));
});

test('dipole magnitude, pitch thresholds, adiabatic mirror and finite-radius trace have distinct witnesses', () => {
  const field = Math.hypot(29350, 1410.3, 4545.5);
  near(m.CONSTANTS.dipoleSurfaceField, field * 1e-9, 1e-9);
  near(Math.acos(29350 / field) * 180 / Math.PI, 9.211, .002);
  const [bx, by, bz] = m.dipoleField(4 * earth, 0, 0);
  near(bx, 0, 1e-15);
  near(by, 0, 1e-15);
  near(bz, field * 1e-9 / 64, 1e-11);
  near(m.mirrorLatitude(30), 33.15349, .00001);
  assert.equal(m.mirrorLatitude(90), 0);
  const rad = 33.15349 * Math.PI / 180;
  near(m.dipoleMagnitude(4, 33.15349) / bz, Math.sqrt(1 + 3 * Math.sin(rad) ** 2) / Math.cos(rad) ** 6, 1e-12);
  const loss = m.lossCone(4);
  near(4 * earth * Math.cos(loss.footLatitudeDeg * Math.PI / 180) ** 2, earth + 100_000, 1e-7);
  near(loss.pitchDeg, 5.47346, .00001);
  assert.equal(m.lossCone(1).pitchDeg, 90);

  const adiabat = m.traceParticle({ energyEv: 100_000, L: 4, pitchDeg: 30 });
  near(adiabat.maxLatitudeDeg, 33.15349, .5);
  const energetic = m.traceParticle({ energyEv: 1e7, L: 4, pitchDeg: 30 });
  assert.ok(energetic.maxLatitudeDeg < 32);
  assert.equal(energetic.capped, true);
  assert.ok(energetic.points.length <= 1200);
  assert.ok(energetic.relativeSpeedChange < 1e-9);
});

test('equatorial drift agrees with an independent momentum expression and a full Boris trace', () => {
  const inputs = { energyEv: 10e6, L: 4, pitchDeg: 90 };
  const q = 1.602176634e-19;
  const protonRestEnergy = 1.672621924e-27 * 299792458 ** 2;
  const energy = inputs.energyEv * q;
  const pv = energy * (energy + 2 * protonRestEnergy) / (energy + protonRestEnergy);
  const period = 4 * Math.PI * q * 29.733e-6 * earth ** 2 / (3 * inputs.L * pv);
  near(m.equatorialDriftPeriod(inputs), period, .001);
  near(m.driftPeriod(inputs), period, .001);
  const gyro = m.gyration({ ...inputs, fieldT: m.dipoleMagnitude(inputs.L) });
  assert.equal(Math.round(period / gyro.period), 445);
  const trace = m.traceParticle(inputs);
  assert.equal(trace.capped, false);
  assert.equal(trace.driftDirection, 'west');
  near(trace.time, period, .05 * period);
  assert.ok(m.bouncePeriod({ ...inputs, pitchDeg: 30 }) < period);
});

test('plasma scale reference values and density limits follow independent scaling', () => {
  near(m.debyeLength(1e6, 1), 7.434, .005);
  near(m.plasmaFrequency(1e12), 8.9787e6, 100);
  near(m.debyeLength(100e6, 1), .7434, .0005);
  near(m.plasmaFrequency(9e12), 3 * 8.9787e6, 300);
  assert.equal(m.plasmaBeta(1e6, 1, 1e-7) / m.plasmaBeta(1e6, 1, 2e-7), 4);
});

test('pressure balance, ECSS and Shue expose their separate witnesses', () => {
  const p = m.dynamicPressure(5, 400);
  near(p * 1e9, 1.3381, .0001);
  near(m.dynamicPressure(5, 800) * 1e9, 5.35, .005);
  near(m.ecssStandoff(5, 400) - m.pressureBalanceStandoff(p), 1.063, .001);
  near(m.pressureBalanceStandoff(p), 10.084, .002);
  near(m.pressureBalanceStandoff(64 * p), 5.042, .001);
  near(m.ecssStandoff(5, 400), 11.147, .001);
  near(m.ecssStandoff(8, 450), 9.910, .001);
  const shape = m.shueMagnetopause(0, p * 1e9);
  near(shape.r0, 10.895, .002);
  near(shape.radiusAt(0), shape.r0, 1e-9);
  assert.ok(shape.radiusAt(Math.PI / 2) > shape.r0);
  assert.ok(m.shueMagnetopause(-20, p * 1e9).r0 < shape.r0);
  near(m.GEOSTATIONARY_RE, 6.618, .001);
  near(m.npaToEvPerCm3(1), 6241.509, .001);
  assert.equal(m.dawnDuskField(600, -10), 6);
  assert.equal(m.dawnDuskField(600, 10), 0);
});

test('Burton integration approaches the analytic constant-driver trajectory', () => {
  const wind = () => ({ speed: 500, density: 5, bz: -6 });
  const storm = m.burtonStorm({ driver: wind, hours: 15.4, stepHours: .05 });
  const Q = -1.5e-3 * 3600 * (3 - .5);
  const tau = 1 / (.000036 * 3600);
  near(storm.series.at(-1).dstStar, Q * tau * (1 - Math.exp(-15.4 / tau)), .12);
  near(m.burtonStorm({ driver: () => ({ ...wind(), bz: 1 }), hours: 7.7, stepHours: .025, initialDstStar: -100 })
    .series.at(-1).dstStar, -100 * Math.exp(-7.7 / tau), .08);
  near(m.ringCurrentEnergy(-100), 3.844e15, .002e15);
  const event = m.syntheticCmeDriver({});
  assert.equal(event(6).phase, 'Shocked sheath');
  assert.equal(event(12).phase, 'Magnetic cloud');
  assert.equal(event(24).phase, 'Recovering wind');
});

test('the storm lab reports minimum Dst in nanoteslas independently of Kp', () => {
  for (const [cloudBz, expected, hour] of [[-20, -468.97, 24], [20, -66.78, 12]]) {
    const driver = m.syntheticCmeDriver({ cloudBz });
    const { minimum } = m.burtonStorm({ driver, hours: 48, stepHours: 0.25 });
    near(minimum.dst, expected, 0.01);
    assert.equal(minimum.hour, hour);
  }
  for (const dst of [-250, -100, -50, 0]) {
    assert.match(m.stormClass(dst), /nT/);
    assert.doesNotMatch(m.stormClass(dst), /G[1-5]/);
  }
  assert.match(m.stormClass(-100), /Intense/);
});

test('frozen MSIS table preserves every node, falls with height and interpolates density in log space', () => {
  for (const quantity of ['massDensity', 'oxygen']) {
    const matrix = msisTable[quantity];
    assert.equal(matrix.length, msisTable.f107.length);
    for (const [i, f107] of msisTable.f107.entries()) {
      assert.equal(matrix[i].length, msisTable.ap.length);
      for (const [j, ap] of msisTable.ap.entries()) {
        const profile = matrix[i][j];
        assert.equal(profile.length, msisTable.altitudesKm.length);
        for (const [k, altitudeKm] of msisTable.altitudesKm.entries()) {
          assert.ok(profile[k] > 0 && (!k || profile[k] < profile[k - 1]));
          const node = m.thermosphereDensity({ altitudeKm, f107, ap, quantity });
          near(node.value / profile[k], 1, 1e-12);
          assert.equal(node.extrapolated, false);
        }
      }
    }
  }
  const d = altitudeKm => m.thermosphereDensity({ altitudeKm }).value;
  near(d(400), 4.019e-12, 1e-24);
  near(d(412.5), Math.sqrt(d(400) * d(425)), 1e-24);
  const quiet = m.thermosphereDensity({ altitudeKm: 400, f107: 65, ap: 7 }).value;
  const active = m.thermosphereDensity({ altitudeKm: 400, f107: 250, ap: 100 }).value;
  near(active / quiet, 24.13, .01);
  assert.equal(m.thermosphereDensity({ altitudeKm: 830 }).extrapolated, true);
  near(m.densityScaleHeight({ altitudeKm: 400 }), 10 / Math.log(d(395) / d(405)), 1e-8);
  assert.equal(m.isothermalScaleHeight({ temperatureK: 1000, massU: 16, altitudeKm: 400 })
    / m.isothermalScaleHeight({ temperatureK: 1000, massU: 32, altitudeKm: 400 }), 2);
});

test('circular drag matches the acceleration witness and integrates a constant-density orbit analytically', () => {
  const densityKgM3 = 4e-12;
  const ballisticCoefficient = 12 / (2.2 * .14);
  const a = mu / 7600 ** 2;
  const rate = m.decayRate({ densityKgM3, altitudeKm: (a - earth) / 1000, ballisticCoefficient });
  near(-rate * 7600 / (2 * a), 2.9650e-6, 1e-10);
  near(m.decayRate({ densityKgM3: densityKgM3 * 3, altitudeKm: (a - earth) / 1000, ballisticCoefficient }), 3 * rate, 1e-15);
  const expected = 2 * ballisticCoefficient * (Math.sqrt(earth + 450_000) - Math.sqrt(earth + 150_000)) / (densityKgM3 * Math.sqrt(mu) * year);
  const run = m.orbitalLifetime({ startKm: 450, densityAt: () => densityKgM3, ballisticCoefficient });
  near(run.years, expected, expected * 1e-7);
  assert.deepEqual(run.track.at(-1), [run.years, 150]);
  assert.equal(m.altitudeAtYears(run.track, run.years + 1), 150);
});

test('exponential decay lifetime agrees with an independently integrated reference', () => {
  // Independent high-resolution midpoint quadrature in metres with an exponential profile.
  const densityAt = km => 4e-12 * Math.exp((400 - km) / 60);
  let seconds = 0;
  for (let h = 150_000.5; h < 450_000; h++) {
    const rho = 4e-12 * Math.exp((400_000 - h) / 60_000);
    seconds += 75.8 / (rho * Math.sqrt(mu * (earth + h)));
  }
  const secondsFromCourse = year * m.orbitalLifetime({ startKm: 450, densityAt }).years;
  near(secondsFromCourse, seconds, seconds * .0001);
});

test('integration cap advances only a fraction of the interrupted step and validates its domain', () => {
  const current = { startKm: 700, endKm: 150, ballisticCoefficient: 100, f107: 65, ap: 0, maxYears: 5, stepKm: 5 };
  const capped = m.orbitalLifetime(current);
  assert.equal(capped.capped, true);
  const midpointDensity = 4.945e-15 * (6e-15 / 4.945e-15) ** (2.5 / 25);
  const rate = midpointDensity * Math.sqrt(mu * (earth + 697_500)) / 100;
  near(capped.track.at(-1)[1], 700 - 5 * year * rate / 1000, 1e-8);
  near(m.altitudeAtYears(capped.track, 2.5), 700 - 2.5 * year * rate / 1000, 1e-8);
  assert.throws(() => m.orbitalLifetime({ stepKm: 0 }), RangeError);
  assert.throws(() => m.orbitalLifetime({ ballisticCoefficient: -100 }), RangeError);
  assert.throws(() => m.orbitalLifetime({ maxYears: NaN }), RangeError);
});

test('dose, event rate, recession, charging and impact models preserve units and limits', () => {
  const dose = m.annualDose('leo-polar', 2.5);
  const expected = 15 * Math.exp(-2.5 / .6) + 1.6 / (1 + 2.5 / 1.5) + .02;
  near(dose.total, expected, 1e-12);
  assert.equal(dose.secondaryXRay, 0);
  assert.equal(m.annualDose('meo', 0).secondaryXRay, 0);
  const thick = m.annualDose('meo', 10);
  near(thick.secondaryXRay, 35 * (1 - Math.exp(-10 / 0.9)) * Math.exp(-10 / 18), 1e-12);
  assert.ok(thick.secondaryXRay > 10 && thick.electron < 1);
  const margin = m.doseMargin({ regime: 'leo-polar', shieldMm: 2.5, years: 3 });
  near(margin.required, 6 * expected, 1e-12);
  near(margin.arealDensityGcm2, .675, 1e-12);
  assert.ok(margin.pass);
  assert.equal(m.weibullCrossSection(5, {}), 0);
  near(m.weibullCrossSection(1000, {}), 1e-4, 1e-12);
  const events = m.singleEventRate({ device: { threshold: 100 } });
  assert.equal(events.perDay, 0);
  const tail = events.bins.slice(-2);
  assert.ok(tail[1].flux > 0 && tail[1].flux < tail[0].flux);
  assert.ok(m.singleEventRate({ regime: 'leo-polar' }).perYear > m.singleEventRate({ regime: 'leo-low' }).perYear);
  const ox = m.atomicOxygen({ altitudeKm: 400 });
  near(ox.density, 1.342e14, 1);
  near(ox.flux, 1.342e14 * 7600, 1e5);
  near(m.aoErosion({ fluxM2s: ox.flux, years: 1 }).recessionUm, 96.56, .03);
  assert.equal(m.atomicOxygen({ altitudeKm: 400, exposure: 0 }).flux, 0);
  near(m.equilibriumTemperature({ absorptance: .5, emissivity: .5 }), (1361 / 5.670374419e-8) ** .25, 1e-10);
  near(m.constrainedThermalStress(3e9, 20e-6, 50), 3e6, 1e-8);
  const charging = m.internalChargingField({ currentDensity: 1e-9, resistivity: 1e14, seconds: 2656.25634384 });
  near(charging.field, 1e5 * (1 - Math.exp(-1)), .001);
  near(m.impactProbability(1e-18, 1, 1), 1e-18, 1e-32);
  near(m.impactEnergy({ diameterM: .001, speedMs: 1e4 }).energy, 70.686, .01);
  near(m.ionosphericDelay(10, 1e9), 4.03, 1e-12);
  assert.equal(m.ringCurrentEnergy(20), 0);
  assert.throws(() => m.debyeLength(0, 1), RangeError);
  assert.throws(() => m.plasmaBeta(1e6, 1, 0), RangeError);
  assert.throws(() => m.ionosphericDelay(10, 0), RangeError);
});

test('forecast transit and seeded ensembles match deterministic, percentile and censoring limits', () => {
  near(m.transitHours(1000), 41.55496, 1e-5);
  near(m.l1LeadMinutes(400), 62.5, 1e-12);
  near(m.l1LeadMinutes(800), 31.25, 1e-12);
  assert.equal(m.cycleF107(0), 65);
  assert.equal(m.cycleF107(5.5), 250);
  assert.equal(m.cycleF107(11), 65);
  const randomA = m.mulberry32(42);
  const randomB = m.mulberry32(42);
  for (let i = 0; i < 4; i++) assert.equal(m.normal(randomA), m.normal(randomB));
  assert.equal(m.percentile([0, 10, 20, 30], 50), 15);
  assert.equal(m.percentile([], 50), null);
  const bins = m.histogram([0, .2, .9, 1], 0, 1, 2);
  assert.deepEqual(bins.map(bin => bin.count), [2, 2]);
  const deterministic = m.arrivalEnsemble({ speedMean: 1000, speedSigma: 0 });
  assert.equal(deterministic.p10, m.transitHours(1000));
  assert.equal(deterministic.p90, deterministic.p10);
  assert.equal(deterministic.probability, 1);
  assert.deepEqual(m.arrivalEnsemble({ seed: 42 }), m.arrivalEnsemble({ seed: 42 }));
  const fixed = m.lifetimeEnsemble({ samples: 5, coefficientSpread: 0, apSpread: 0, f107Spread: 0 });
  assert.equal(fixed.p50, m.orbitalLifetime({ stepKm: 2 }).years);
  const spread = m.lifetimeEnsemble({ samples: 10, seed: 42 });
  assert.ok(spread.p10 < spread.p50 && spread.p50 < spread.p90);
  const cold = m.lifetimeEnsemble({ samples: 20, seed: 42, f107: 70, f107Spread: 0, cycle: true });
  const hot = m.lifetimeEnsemble({ samples: 20, seed: 42, f107: 240, f107Spread: 0, cycle: true });
  assert.ok(cold.p50 > 5 * hot.p50);
  const censored = m.lifetimeEnsemble({ samples: 3, startKm: 700, f107: 65, f107Spread: 0, limitYears: 100 });
  assert.deepEqual(censored.samples, [100, 100, 100]);
  assert.equal(censored.capped, 3);
  assert.equal(censored.probability, 1);
});

test('a short intense exposure equals 120 seconds at the lower rate', () => {
  assert.equal(particleExposure().total, 9000);
  for (let seconds = 0; seconds <= 180; seconds++) {
    const { end, strong, weak, total } = particleExposure(seconds);
    assert.equal(end, 30 + seconds);
    assert.equal(strong, 6000);
    assert.equal(weak, 50 * seconds);
    assert.equal(total, 6000 + 50 * seconds);
  }
  assert.equal(particleExposure(120).weak, particleExposure(120).strong);
  assert.throws(() => particleExposure(-1), RangeError);
});

test('a steady Sun spreads the same power over a larger area', () => {
  for (const [distance, area, watts] of [[0.5, 0.25, 5444], [1, 1, 1361], [1.5, 2.25, 604.888889], [2, 4, 340.25]]) {
    const result = sunlight(distance);
    assert.equal(result.areaRatio, area);
    near(result.irradiance, watts, 1e-6);
  }
  assert.throws(() => sunlight(0), RangeError);
  assert.throws(() => sunlight(NaN), RangeError);
  near(m.CONSTANTS.astronomicalUnit / m.CONSTANTS.speedOfLight, 499, 0.01);
  const density = altitudeKm => m.thermosphereDensity({ altitudeKm }).value;
  near(density(450) / density(700), 34.706, 0.001);
});

test('all lessons place every planned diagram beside its concept', () => {
  const visualPlan = readFileSync(
    new URL('../docs/space-environment-space-weather-visual-plan.md', import.meta.url),
    'utf8',
  );
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const sections = visualPlan.split(/^### [0-9]+\. /m).slice(1);
  for (const [i, lesson] of lessons.entries()) {
    const expected = [...sections[i].matchAll(/^- (?:Replace|Add) `([a-z-]+)` after “([^”]+)”/gm)];
    const extra = lesson.id === 'solar-wind-and-imf' ? [[null, 'parker-spiral', 'Follow a field line from above the Sun']] : [];
    expected.splice(1, 0, ...extra);
    const actual = [[lesson.figureAfter, lesson.figureId], ...Object.entries(lesson.conceptFigures)];
    assert.deepEqual(
      actual,
      expected.map(([, id, title]) => [title, id]),
    );
    for (const [title, id] of actual) {
      assert.ok(lesson.concepts.some(concept => concept.title === title));
      assert.ok(diagrams[id].every(text => text.length));
    }
  }
  assert.equal(lessons.filter(lesson => lesson.lab).length, 28);
  assert.equal(Object.keys(diagrams).length, 113);
});

test('screening, pitch and drift examples use the same parameters as the instruments', () => {
  for (const [n, radius] of [
    [1, 7.43],
    [4, 3.72],
    [9, 2.48],
  ])
    near(m.debyeLength(n * 1e6, 1), radius, 0.005);
  for (const [pitchDeg, r] of [
    [90, 144],
    [30, 72],
    [0, 0],
  ]) {
    const gyro = m.gyration({ fieldT: 1e-7, energyEv: 1e4, pitchDeg });
    near(gyro.gyroradius / 1000, r, 0.5);
    near(gyro.period, 0.656, 0.0005);
  }
  near(m.lossCone(4).footLatitudeDeg, 59.74, 0.005);
  for (const [energyEv, seconds] of [
    [1e7, 63.53],
    [5e6, 126.72],
  ]) {
    const options = { L: 4, pitchDeg: 90, energyEv };
    near(m.driftPeriod(options), seconds, 0.005);
    assert.ok(m.traceParticle(options).longitudeTravelledDeg <= -360);
  }
});

test('one shell and three nose estimates use Earth-centred distances', () => {
  near(m.shellHeightKm(4, 0), 19113, 0.001);
  near(m.shellHeightKm(4, 45), 6371, 0.001);
  assert.ok(m.shellHeightKm(4, 55) > 0);
  for (const [v, expected] of [
    [400, [10.08, 11.15, 10.9]],
    [800, [8, 8.85, 8.83]],
  ]) {
    m.noseDistances(5, v).forEach((r, i) => near(r, expected[i], 0.005));
  }
  assert.deepEqual(
    [-20, -10, 0, 10, 20].map(b => m.dawnDuskField(600, b)),
    [12, 6, 0, 0, 0],
  );
});

test('loss of driving and repeated belt visits have different time laws', () => {
  near(m.recovery(7.7), -36.8, 0.05);
  assert.deepEqual([0, 4, 8, 10].map(m.beltExposure), [0, 720000, 1440000, 1800000]);
});

test('density and radio comparisons reproduce both heights and arrival markers', () => {
  near(m.scaledDensity(50), 1.104, 0.001);
  near(m.thermosphereDensity({ altitudeKm: 450, f107: 250, ap: 100 }).value / 1.77e-12, 4.82, 0.005);
  for (const [startKm, years] of [
    [450, 1.52],
    [700, 66.7],
  ]) {
    near(m.orbitalLifetime({ startKm }).years, years, 0.005);
    near(m.orbitalLifetime({ startKm, densityFactor: 2 }).years, years / 2, 0.005);
  }
  for (const [n, f, delay] of [
    [10, 1, 13.44],
    [10, 2, 3.36],
    [0, 0.5, 0],
    [50, 0.5, 268.85],
  ])
    near(m.pulseDelayNs(n, f), delay, 0.01);
});

test('device threshold changes leave the incident bins fixed', () => {
  for (const [threshold, rate] of [
    [5, 0.00047987],
    [10, 0.00022341],
    [100, 0],
  ]) {
    const r = m.singleEventRate({ device: { threshold } });
    assert.equal(r.bins.length, 120);
    near(r.perYear, rate, 1e-8);
  }
  for (const [regime, total] of [
    ['leo-low', 0.80054],
    ['leo-polar', 2.55767],
  ]) {
    const r = m.doseMargin({ regime, shieldMm: 2.5, years: 3 });
    near(r.dose, total, 0.00001);
    near(r.required, 2 * total, 0.00002);
  }
});

test('two charging time constants, contamination limit and oxygen facing', () => {
  for (const [seconds, field] of [
    [0, 0],
    [2660, 63212],
    [5320, 86466],
    [7980, 95021],
  ])
    near(m.layerField(seconds), field, 0.5);
  assert.deepEqual([0, 2, 3, 12].map(m.massPercent), [0, 0.1, 0.15, 0.6]);
  for (const [altitudeKm, exposure, depth] of [
    [450, 1, 131.41],
    [700, 1, 3.229],
    [700, 0.5, 1.615],
    [350, 0, 0],
  ]) {
    const { flux } = m.atomicOxygen({ altitudeKm, exposure });
    near(m.aoErosion({ fluxM2s: flux, years: 3 }).recessionUm, depth, 0.005);
  }
});

test('a mean count of one or two still allows zero encounters', () => {
  for (const [n, p] of [
    [0, 0],
    [0.0054, 0.539],
    [1, 63.21],
    [2, 86.47],
    [3, 95.02],
  ])
    near(100 * m.impactProbability(n, 1, 1), p, 0.005);
});

test('warning time, mixed deadline bins and censored runs', () => {
  assert.deepEqual(
    [
      [400, 0],
      [800, 0],
      [800, 40],
      [1200, 60],
    ].map(p => m.warningLead(...p)),
    [62.5, 31.25, 0, 0],
  );
  const a = m.arrivalEnsemble({ samples: 160 });
  near(a.p10, 35.486, 0.001);
  near(a.p90, 62.754, 0.001);
  assert.equal(a.probability, 93 / 160);
  assert.equal(m.arrivalEnsemble({ samples: 160, speedSigma: 0 }).probability, 1);
  const sum = (bins, key) => bins.reduce((s, b) => s + b[key], 0);
  assert.equal(sum(m.outcomeBins([47, 48, 49], 0, 200, 48, false), 'matches'), 1);
  for (const [startKm, count] of [
    [450, 7],
    [700, 160],
  ]) {
    const e = m.lifetimeEnsemble({ startKm, samples: 160, limitYears: 8 });
    const bins = m.outcomeBins(e.samples, 0, 110, 8, true, 100);
    assert.equal(sum(bins, 'matches'), count);
    assert.equal(sum(bins, 'stopped'), e.capped);
    if (startKm === 700) assert.equal(e.capped, 64);
  }
});

test('one inclusive optical limit and the medium and geostationary orbit doses', () => {
  for (const t of [70, 84, 85, 87, 90]) assert.deepEqual(m.transmissionTest(t), { loss: 90 - t, pass: t >= 85 });
  for (const [id, dose] of [
    ['meo', 1039.63],
    ['geo', 171.22],
  ])
    near(m.annualDose(id, 2.5).total * 3, dose, 0.005);
});

test('every displayed dose fits the fixed log axis and includes all four sources', () => {
  for (const id of Object.keys(m.REGIMES)) {
    for (let tenths = 10; tenths <= 100; tenths++) {
      const dose = m.annualDose(id, tenths / 10);
      const sources = [dose.electron, dose.proton, dose.secondaryXRay, dose.floor];
      assert.ok(sources.every(value => value >= 0));
      near(sources.reduce((a, b) => a + b) / dose.total, 1, 1e-12);
      assert.ok(dose.total >= 0.01 && 10 * dose.total <= 100000);
    }
  }
});

test('flare slider reaches all five levels and crosses the M5 boundary in one step', () => {
  const peaks = Array.from({ length: 349 }, (_, step) => flarePeak(step));
  assert.ok(peaks.every((item, i) => !i || item.value >= peaks[i - 1].value));
  for (const [name, level] of [['C1', 'Below R1'], ['M1', 'R1'], ['M4.9', 'R1'], ['M5', 'R2'],
    ['X1', 'R3'], ['X2', 'R3'], ['X10', 'R4'], ['X20', 'R5']]) {
    assert.equal(peaks.find(p => p.name === name)?.level, level, name);
  }
  assert.equal(peaks[169].name, 'M4.9');
  assert.equal(peaks[170].name, 'M5');
});

test('nominal and possible geostationary crossings meet the plotted boundary', () => {
  const quiet = m.shueMagnetopause(0, m.dynamicPressure(5, 400) * 1e9);
  assert.equal(m.crossingAngle(quiet), 0);
  const compressed = m.shueMagnetopause(-20, m.dynamicPressure(30, 800) * 1e9);
  near(m.crossingAngle(compressed) * 180 / Math.PI, 59.8, 0.1);
  const marginal = m.shueMagnetopause(-10, m.dynamicPressure(10, 800) * 1e9);
  assert.ok(marginal.r0 > m.GEOSTATIONARY_RE && marginal.r0 - 0.8 < m.GEOSTATIONARY_RE);
  for (const shape of [compressed, marginal]) for (const offset of [0, -0.8]) {
    const angle = m.crossingAngle(shape, offset);
    if (shape.r0 + offset >= m.GEOSTATIONARY_RE) assert.equal(angle, 0);
    else near(shape.radiusAt(angle) + offset, m.GEOSTATIONARY_RE, 1e-9);
  }
});

test('the 30 degree proton shares one shell, field and energy for all three periods', () => {
  const inputs = { energyEv: 10e6, L: 4, pitchDeg: 30 };
  const gyro = m.gyration({ ...inputs, fieldT: m.dipoleMagnitude(inputs.L) });
  near(gyro.period, 0.143, 0.001);
  near(m.bouncePeriod(inputs), 2.39, 0.01);
  near(m.driftPeriod(inputs), 74.7, 0.1);
  near(m.driftPeriod(inputs) / gyro.period, 520, 5);
  const { initialTurns } = m.traceParticle(inputs);
  assert.ok(initialTurns.length >= 3 * 24 + 1);
  near(initialTurns.at(-1)[0], gyro.period * 3, gyro.period / 32);
});
