import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog, courses } from '../src/courses.js';
import course from '../src/courses/materials-characterization-failure-analysis/course.js';
import {
  creepStrain, loadingStress, proofPoint, energyBin, cycleExtremes, filmBand, gaussian, openingValue, projection,
  braggAngle, dossier, echoDepth, engineeringCurve, fatigueSummary, filmSpectrum, massLoss,
  microstructure, phasePattern, powderGrains, retention, specificEnergy, thermalScan,
} from '../src/courses/materials-characterization-failure-analysis/labs/models.js';

const plan = readFileSync(new URL('../docs/materials-characterization-failure-analysis-course-plan.md', import.meta.url), 'utf8');
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
function near(actual, expected, tolerance = 1e-9) {
  assert.equal(typeof actual, 'number');
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

test('the planned curriculum, media, sources and assessment targets match the manifest', () => {
  const outline = plan.split('## Coverage and lesson sequence')[1].split('## Models, provenance')[0];
  const plannedIds = [...outline.matchAll(/^\| `([a-z-]+)` \|/gm)].map(match => match[1]);
  assert.deepEqual(lessons.map(lesson => lesson.id), plannedIds);
  assert.equal(units.length, 7);
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 30);
  assert.equal(lessons.filter(lesson => lesson.lab).length, 13);
  const drawings = lessons.flatMap(lesson => [lesson.figureId, ...Object.values(lesson.conceptFigures).flat()]);
  assert.equal(drawings.length, 82);
  assert.equal(new Set(drawings).size, drawings.length);
  for (const lesson of lessons) {
    const headings = lesson.concepts.map(concept => concept.title);
    const positions = [lesson.figureAfter, ...Object.keys(lesson.conceptFigures)].map(title => headings.indexOf(title));
    assert.ok(positions.every((index, i) => index >= 0 && (!i || index > positions[i - 1])), lesson.id);
  }
  const known = new Set();
  for (const unit of units) {
    const [opening] = unit.lessons;
    assert.equal(opening.intro, true);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(opening.id));
    const reviewTargets = new Set(unit.assessment.questions.map(question => question.lessonId));
    for (const lesson of unit.lessons) {
      assert.ok(!known.has(lesson.id), lesson.id);
      for (const id of lesson.prerequisites ?? []) assert.ok(known.has(id), `${lesson.id} → ${id}`);
      known.add(lesson.id);
      assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
      if (lesson.figureAfter) assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter));
      if (lesson.lab) assert.ok(course.labs[lesson.lab] && lesson.labPrompt && lesson.labOptions);
      if (lesson.intro) {
        assert.deepEqual(lesson.questions, []);
        assert.equal(lesson.knowledgeCheck, undefined);
      } else {
        assert.ok(reviewTargets.has(lesson.id));
        assert.equal(lesson.examples.length, 1);
        assert.equal(lesson.questions.length, 2);
        assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
      }
    }
  }
  const published = catalog.coursesById.get(course.id);
  assert.ok(published, 'Course has a permanent catalog route');
  assert.equal(published.assessments.size, 30);
  assert.equal([...published.assessments.values()].flatMap(assessment => assessment.questions).length, 52);
  assert.ok(course.capstone.criteria.length >= 4);
  const routeTargets = course.overview.prerequisites.filter(item => item.courseId);
  for (const lesson of lessons) {
    for (const [, courseId, lessonId] of (lesson.relevance ?? '').matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g)) {
      routeTargets.push({ courseId, lessonId });
    }
  }
  for (const { courseId, lessonId } of routeTargets) {
    assert.ok(courses.find(definition => definition.id === courseId)?.lessonsById.has(lessonId),
      `${courseId}/${lessonId}`);
  }
});

test('running counts distinguish an empty scan from a measured zero and include the complete companion', () => {
  const start = microstructure('A', 'selected', 0);
  assert.equal(start.counted, 0);
  assert.equal(start.fraction, null);
  const first = microstructure('A', 'selected', 1);
  assert.equal(first.counted, 10);
  assert.equal(first.fraction, 0);
  assert.equal(microstructure('A', 'selected', 2.5).fraction, 2 / 20);
  assert.equal(microstructure('A', 'both', 1).fraction, 20 / 110);
  assert.equal(microstructure('A', 'both', 10).fraction, 28 / 200);
});

test('microstructure counts usable cells independently of scale and excludes unreadable fields', () => {
  assert.equal(microstructure().fraction, 0.08);
  assert.equal(microstructure('B').fraction, 0.20);
  const combined = microstructure('A', 'both');
  assert.deepEqual([combined.marked, combined.counted, combined.fraction], [28, 200, 0.14]);
  assert.equal(microstructure('A').companion.id, 'C-04-B');
  assert.equal(microstructure('B').companion.id, 'C-04-A');
  assert.deepEqual(microstructure('B', 'both').parts.map(field => field.id), ['C-04-B', 'C-04-A']);
  assert.equal(microstructure('unscaled').active.widthUm, null);
  assert.equal(microstructure('unscaled').fraction, 0.08);
  assert.equal(microstructure('unusable').fraction, null);
  const partial = microstructure('unusable', 'both');
  assert.deepEqual([partial.marked, partial.counted, partial.omitted], [20, 100, 1]);
});

test('the section polygons yield the original grid hits and close but distinct area estimates',()=>{
  const hits=[[11,12,22,36,45,46,55,87],[3,4,13,14,17,26,27,38,39,45,46,47,48,55,56,57,62,72,84,94]];
  for(const [i,key] of ['A','B'].entries()){
    const {voidCells,areaPercent}=microstructure(key).active;
    assert.deepEqual(voidCells,hits[i]);
    assert.ok(Math.abs(areaPercent-hits[i].length)<1);
    assert.notEqual(areaPercent,hits[i].length);
  }
});

test('Bragg geometry has a shared line, distinct second lines and an unsupported short spacing', () => {
  near(braggAngle(0.2027), 44.66981001456);
  near(braggAngle(0.15), 61.79894248499);
  near(braggAngle(0.145), 64.17873650984);
  assert.equal(braggAngle(0.07703), 180);
  assert.equal(braggAngle(0.07), null);
  assert.equal(braggAngle(0), null);
  assert.equal(braggAngle(0.2027, 0.15406, 0), null);
  const pattern = phasePattern({ mixture: 'both', offset: 0.4 });
  assert.equal(pattern.values.length, 351);
  assert.equal(pattern.lines[0].nominal, pattern.lines[2].nominal);
  near(pattern.lines[0].centre, 45.06981001456);
  near(pattern.lines[1].height, 0.25);
  assert.equal(phasePattern({ offset: 1 }).shift, 0);
});

test('only grains with the right phase, spacing and tilt light up at a powder peak', () => {
  const fixed = powderGrains(['A', 'B']);
  assert.equal(fixed.length, 9);
  assert.ok(fixed.every(grain => !grain.active));
  for (const [mixture, expected] of [
    ['both', [[2, 7], [5], [8]]], ['A', [[2], [5]]], ['B', [[7], [8]]],
  ]) {
    for (const offset of [-0.4, 0, 0.4]) {
      const { candidates, peaks } = phasePattern({ mixture, offset });
      const specimen = fixed.filter(grain => candidates.includes(grain.candidate));
      assert.deepEqual(peaks.map(peak => {
        const grains = powderGrains(candidates, peak);
        assert.deepEqual(grains.map(grain => ({ ...grain, active: false })), specimen);
        const lit = grains.filter(grain => grain.active);
        assert.ok(lit.every(grain => grain.tilt === 0 && grain.spacing === peak.spacing));
        return lit.map(grain => grain.id);
      }), expected);
    }
  }
});

test('pattern broadening, matched spectral blank and invalid selection behave predictably', () => {
  for (const offset of [-0.4,0,0.2,0.4]) {
    const narrow = phasePattern({mixture:'both',width:0.2,offset});
    const broad = phasePattern({mixture:'both',width:1,offset});
    assert.deepEqual(narrow.peaks.map(l=>l.spacing),[0.2027,0.15,0.145]);
    for (const l of narrow.peaks) {
      near(l.centre-braggAngle(l.spacing),offset);
      assert.ok(broad.intensity(l.centre+.3)>narrow.intensity(l.centre+.3));
    }
  }
  assert.equal(filmSpectrum().selected.difference, 0.5);
  assert.equal(filmSpectrum('infrared').selected.x, 1730);
  assert.equal(filmSpectrum('infrared', 20).selected.difference, 0.18);
});

test('heat and mass examples use time and initial mass independently', () => {
  assert.equal(specificEnergy([0, 6, 0], 40, 10), 24);
  assert.equal(specificEnergy([0, -6, 0], 40, 10), -24);
  assert.equal(specificEnergy([0, 6, 0], 40, 0), null);
  assert.equal(specificEnergy([], 40, 10), null);
  assert.equal(thermalScan().featureEnergy, 24);
  near(thermalScan().loss, 18);
  assert.equal(thermalScan(true).featureEnergy, 0);
  assert.equal(thermalScan(true).loss, 0);
  near(massLoss(10, 11), -10);
});

test('tensile rows preserve raw measurements and scale the converted curve', () => {
  const base = engineeringCurve();
  assert.deepEqual(base.rows[1], { forceKn: 2, extensionMm: 0.025, stressMpa: 100, strain: 0.0005 });
  assert.equal(base.modulusGpa, 200);
  assert.equal(base.maxStressMpa, 240);
  assert.equal(base.rows.at(-1).stressMpa, 220);
  const changed = engineeringCurve(10, 25);
  assert.equal(changed.rows[1].forceKn, 2);
  assert.equal(changed.rows[1].extensionMm, 0.025);
  assert.equal(changed.rows[1].stressMpa, 200);
  assert.equal(changed.rows[1].strain, 0.001);
  near(engineeringCurve(30, 75).rows[1].stressMpa, 200 / 3);
  assert.equal(engineeringCurve(0, 50), null);
  assert.equal(engineeringCurve(20, -1), null);
});

test('fatigue preserves right-censoring and rejects invalid logarithmic inputs', () => {
  const runouts = fatigueSummary();
  assert.equal(runouts.failures, 1);
  assert.equal(runouts.median, null);
  assert.deepEqual(runouts.rows.slice(1).map(row => [row.cycles, row.status]), [[1000000, 'runout'], [1000000, 'runout']]);
  const observed = fatigueSummary(180);
  assert.equal(observed.median, 300000);
  assert.equal(new Set([...runouts.rows, ...observed.rows].map(row => row.id)).size, 6);
  const invalid = fatigueSummary(120, [[0, 'failure'], [-1, 'runout'], [1.5, 'failure'], [3, 'failure']]);
  assert.equal(invalid.omitted, 3);
  assert.deepEqual(invalid.rows, [{ id: 'B-F120-4', cycles: 3, status: 'failure' }]);
  assert.equal(invalid.median, 3);
});

test('pulse echo distinguishes a local depth from missing, back-wall and out-of-part arrivals', () => {
  assert.deepEqual(echoDepth(10), { status: 'localised', depth: 15 });
  near(echoDepth(2, { speed: 2.8, thickness: 5 }).depth, 2.8);
  for (const [delay, status] of [[null, 'missing'], [50 / 3, 'wall'], [20, 'outside'], [0, 'invalid']]) {
    assert.deepEqual(echoDepth(delay), { status, depth: null });
  }
});

test('dossier evidence and material decisions remain distinct at and around the gate', () => {
  assert.equal(dossier().records.length, 1);
  assert.equal(dossier('composite', 4).retention, 67.5);
  assert.match(dossier('composite', 4).disposition, /Hold/);
  assert.equal(dossier('composite', 4, false, 304).retention, 95);
  assert.match(dossier('composite', 4, false, 304).disposition, /release approval remain pending/);
  assert.match(dossier('composite', 4, true, 288).disposition, /gate met/);
  assert.match(dossier('composite', 4, true, 287.999).disposition, /Hold/);
  assert.equal(dossier('electronics', 4).retention, null);
  assert.equal(dossier('aerospace', 4).retention, null);
  assert.equal(retention(0, 320), 0);
  assert.equal(retention(1, 0), null);
  assert.equal(retention(-1, 320), null);
});

test('dossier reveals records in acquisition order and preserves O1 when the U1 map is withheld', () => {
  const ids = result => result.records.map(([id]) => id);
  const throughOpposite = ['C-17-I1', 'REF-P1', 'C-17-U1', 'C-17-O1'];
  assert.deepEqual(ids(dossier('composite', 2)), throughOpposite.slice(0, 3));
  const throughLoad = [...throughOpposite, 'C-17-L1', 'C-18-L1'];
  assert.deepEqual(ids(dossier('composite', 3)), throughLoad);
  const loaded = dossier('composite', 3);
  assert.equal(loaded.active[0], 'C-17-O1');
  assert.equal(loaded.records.at(-1)[1], '10:40');
  assert.equal(loaded.mapDepth, 15);
  assert.equal(dossier('composite', 1).mapDepth, null);
  assert.equal(dossier('composite', 3, false).mapDepth, null);
  const finalIds = [...throughLoad, 'C-17-U2', 'C-17-S1', 'C-17-D1'];
  const full = dossier('composite', 4);
  const withdrawn = dossier('composite', 4, false);
  assert.deepEqual(ids(full), finalIds);
  assert.deepEqual(ids(withdrawn), finalIds);
  assert.deepEqual(full.records.slice(4,8).map(r=>r[1]),['10:20','10:40','11:05','11:35']);
  assert.equal(full.areaChange, 36);
  assert.equal(withdrawn.areaChange, null);
  assert.equal(withdrawn.retention, full.retention);
  assert.match(withdrawn.records[2][3], /Record withheld/);
  assert.doesNotMatch(withdrawn.records[2][3], /24 mm²/);
  assert.deepEqual(withdrawn.records[3], full.records[3]);
  assert.match(withdrawn.records[3][3], /Face B.*10 mm from B.*matched sound insert/);
  assert.match(withdrawn.timing, /O1 still records a response before the 10:20 load.*separation at 11:35.*start time and cause remain open/);
  assert.equal(dossier('composite', 3, false).retention, 67.5);
  assert.equal(dossier('composite', 3, false).disposition, 'Release decision pending.');
  assert.deepEqual(dossier('electronics', 4, false), dossier('electronics', 4));
  const oppositeDepth = echoDepth(20 / 3).depth;
  assert.equal(oppositeDepth, 10);
  assert.equal(oppositeDepth + echoDepth(10).depth, 25);

  for (const [id, time, kind, observation] of full.records.slice(0, -1)) {
    assert.ok(course.capstone.task.includes(`| ${id} | ${time} · ${kind}`));
    assert.ok(course.capstone.task.includes(observation));
  }
});

test('independent uncertainties widen the interval without moving the film reading', () => {
  const nominal = filmBand(0.05);
  near(nominal.low, 4.05);
  near(nominal.high, 4.31);
  near(filmBand(0).combined, 0.12);
  near(filmBand(0.16).combined, 0.20);
  near(filmBand(0.20).combined, 0.2332380758);
  near(filmBand(0.20).centre, nominal.centre);
});

test('each pattern component has the declared full width between half-height points', () => {
  for (const width of [0.2, 0.4, 1, 4, 8, 24]) {
    near(gaussian(0, width), 1);
    near(gaussian(-width / 2, width), 0.5);
    near(gaussian(width / 2, width), 0.5);
  }
});

test('opening intensity follows square root length and a proportional change in remote stress', () => {
  near(openingValue(2, 80), 7.10228251731);
  near(openingValue(8, 80), 2 * openingValue(2, 80));
  near(openingValue(0.5, 40), 1.77557062933);
  near(openingValue(8, 120), 21.30684755193);
});

test('fatigue amplitudes preserve the assigned ratio and the separate bracket example', () => {
  const bracket = cycleExtremes(80, 1 / 9);
  near(bracket.low, 20);
  near(bracket.mean, 100);
  near(bracket.high, 180);
  near(cycleExtremes(120).high, 800 / 3);
  near(cycleExtremes(180).high, 400);
  near(cycleExtremes(180).low, 40);
});

test('the detector resolves the perpendicular component while the points remain 10 mm apart', () => {
  near(projection(0).spacing, 0);
  near(projection(30).spacing, 5);
  near(projection(60).spacing, 8.66025403784);
  for (let angle = 0; angle <= 60; angle++) {
    const { spacing, along } = projection(angle);
    near(Math.hypot(spacing, along), 10);
  }
});

test('overlapping lines, offset crossing, creep chord and toughness boundary use plotted units', () => {
  assert.deepEqual(energyBin(3), {a:30,b:20,background:10,total:60});
  const {percent,stress} = proofPoint();
  near(loadingStress(0.05),100);
  near(stress,2000*(percent-0.2));
  near(stress,loadingStress(percent));
  near(creepStrain(10),0.002);
  near(creepStrain(30),0.0026);
  const rise = h=>creepStrain(h+1)-creepStrain(h);
  assert.ok(rise(0)>rise(10));
  near(rise(10),rise(29));
  assert.ok(rise(39)>rise(29));
  assert.ok(openingValue(8,140)<25 && openingValue(8,145)>25);
  near(openingValue(8,160),28.40913006924);
  for (const amplitude of [120,180]) {
    assert.ok(cycleExtremes(amplitude).high<600);
    assert.ok(fatigueSummary(amplitude).rows.every(row=>row.id.startsWith('B-F'+amplitude)));
  }
});
