import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { courses } from '../src/courses.js';
import course from '../src/courses/materials-characterization-failure-analysis/course.js';
import {
  braggAngle, dossier, echoDepth, engineeringCurve, fatigueSummary, filmSpectrum, massLoss,
  microstructure, phasePattern, retention, specificEnergy, thermalScan,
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
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 7);
  assert.equal(lessons.filter(lesson => lesson.lab).length, 9);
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
  const fixtures = [...courses.filter(definition => definition.id !== course.id), course];
  const published = createCatalog(fixtures).coursesById.get(course.id);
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
    assert.ok(fixtures.find(definition => definition.id === courseId)?.lessonsById.has(lessonId),
      `${courseId}/${lessonId}`);
  }
});

test('microstructure counts usable cells independently of scale and excludes unreadable fields', () => {
  assert.equal(microstructure().fraction, 0.08);
  assert.equal(microstructure('B').fraction, 0.20);
  const combined = microstructure('A', 'both');
  assert.deepEqual([combined.marked, combined.counted, combined.fraction], [28, 200, 0.14]);
  assert.equal(microstructure('unscaled').active.widthUm, null);
  assert.equal(microstructure('unscaled').fraction, 0.08);
  assert.equal(microstructure('unusable').fraction, null);
  const partial = microstructure('unusable', 'both');
  assert.deepEqual([partial.marked, partial.counted, partial.omitted], [20, 100, 1]);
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

test('pattern broadening, matched spectral blank and invalid selection behave predictably', () => {
  const narrow = phasePattern({ mode: 'raman', mixture: 'both', width: 4, offset: 0.4 });
  const broad = phasePattern({ mode: 'raman', mixture: 'both', width: 24 });
  assert.equal(narrow.values.length, 301);
  assert.deepEqual(narrow.lines.map(line => line.centre), [400, 600, 410, 800]);
  assert.equal(narrow.shift, 0);
  const read = (fixture, x) => fixture.values.find(row => row[0] === x)[1];
  assert.ok(read(broad, 404) > read(narrow, 404));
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
  assert.equal(fatigueSummary(180).median, 300000);
  const invalid = fatigueSummary(120, [[0, 'failure'], [-1, 'runout']]);
  assert.equal(invalid.omitted, 2);
  assert.equal(invalid.rows.length, 0);
  assert.equal(invalid.median, null);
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
  assert.match(dossier('composite', 4, false, 304).timing, /Timing remains unresolved/);
  assert.match(dossier('composite', 4, false, 304).records[1][3], /Record unavailable/);
  assert.match(dossier('composite', 4, true, 288).disposition, /gate met/);
  assert.match(dossier('composite', 4, true, 287.999).disposition, /Hold/);
  assert.equal(dossier('electronics', 4).retention, null);
  assert.equal(dossier('aerospace', 4).retention, null);
  assert.equal(retention(0, 320), 0);
  assert.equal(retention(1, 0), null);
});
