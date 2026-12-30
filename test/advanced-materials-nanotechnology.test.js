import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import course from '../src/courses/advanced-materials-nanotechnology/course.js';
import { catalog } from '../src/courses.js';
import {
  alignments, atomicStructures, carbonForms, compositeModulus, cubeScaling, wellProfile, screenEnclosures,
  stiffnessIndex, stripTransport, wellLevels, electrodeCapacity, filmStrip, filterTest, panelEnergy, sheetConvention, supportLoss,
} from '../src/courses/advanced-materials-nanotechnology/labs/models.js';

const plan = readFileSync(new URL('../docs/advanced-materials-nanotechnology-course-plan.md', import.meta.url), 'utf8');
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const near = (actual, expected, tolerance = 1e-8) => assert.ok(
  Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`,
);

test('approved plan matches the taught sequence, backward prerequisites and media hooks', () => {
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const planned = [...outline.matchAll(/^\| `([a-z-]+)` \|/gm)].map(match => match[1]);
  assert.equal(course.curriculum.length, 4);
  assert.equal(units.length, 8);
  assert.equal(lessons.length, 33);
  assert.deepEqual(lessons.map(lesson => lesson.id), planned);
  const known = new Set();
  const labIds = new Set();
  for (const unit of units) {
    assert.equal(unit.lessons[0].intro, true);
    const firstPractice = unit.lessons.find(lesson => !lesson.intro);
    assert.ok(firstPractice.prerequisites.includes(unit.lessons[0].id));
    const reviewTargets = new Set(unit.assessment.questions.map(question => question.lessonId));
    const unitIds = unit.lessons.map(lesson => lesson.id);
    assert.ok([...reviewTargets].every(lessonId => unitIds.includes(lessonId)));
    assert.ok(unit.lessons.every(lesson => lesson.intro || reviewTargets.has(lesson.id)));
    for (const lesson of unit.lessons) {
      assert.ok(!known.has(lesson.id), lesson.id);
      for (const id of lesson.prerequisites ?? []) assert.ok(known.has(id), id);
      known.add(lesson.id);
      assert.ok(lesson.sources.length);
      if (lesson.figureAfter) assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter));
      if (lesson.intro) {
        assert.equal(lesson.questions.length, 0);
        assert.equal(lesson.knowledgeCheck, undefined);
      } else {
        assert.equal(lesson.examples.length, 1);
        assert.ok(lesson.questions.length);
        assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
      }
      if (lesson.lab) {
        assert.ok(lesson.labPrompt && lesson.labModelNote);
        labIds.add(lesson.lab);
      }
    }
  }
  assert.deepEqual([...labIds].sort(), Object.keys(course.labs).sort());

  for (const prerequisite of course.overview.prerequisites.filter(item => item.courseId)) {
    assert.ok(catalog.coursesById.get(prerequisite.courseId)?.lessonsById.has(prerequisite.lessonId));
  }
});

test('each assessment has a usable key and a lesson to revisit', () => {
  const known = new Set(lessons.map(lesson => lesson.id));
  const assessments = [
    ...units.map(unit => unit.assessment),
    ...lessons.flatMap(lesson => lesson.knowledgeCheck ?? []),
    course.capstone,
  ];
  assert.equal(assessments.length, 33);
  assert.equal(new Set(assessments.map(assessment => assessment.id)).size, assessments.length);
  assert.equal(assessments.flatMap(assessment => assessment.questions).length, 53);
  for (const assessment of assessments) {
    for (const question of assessment.questions) {
      assert.ok(known.has(question.lessonId), question.id);
      assert.equal(new Set(question.choices).size, 3);
      assert.ok(question.choices[question.correct] && question.explanation, question.id);
    }
  }
  assert.equal(course.capstone.criteria.length, 5);
});

test('structure views expose specific counts for geometric models', () => {
  assert.equal(atomicStructures.body.share, '2 atoms per conventional cell');
  assert.equal(atomicStructures.graphene.share, '2 atoms per primitive cell');
  assert.equal(atomicStructures.face.share, '4 atoms per conventional cell');
  assert.equal(carbonForms.tube.layers, '1 wall');
  assert.notEqual(carbonForms.oxide.topology, carbonForms.reduced.topology);
});

test('separated cubes conserve volume and double area when halved per edge', () => {
  const intact = cubeScaling(100, 1);
  const split = cubeScaling(100, 2);
  assert.equal(intact.exposedArea, 60000);
  assert.equal(cubeScaling(100, 2, false).exposedArea, 60000);
  assert.equal(split.exposedArea, 120000);
  assert.equal(intact.ratio, 6e7);
  assert.equal(split.ratio, 1.2e8);
  assert.equal(split.pieces, 8);
  assert.equal(intact.volume, split.volume);
  assert.equal(split.totalArea / intact.totalArea, 2);
  assert.equal(cubeScaling(10, 1).ratio / cubeScaling(10000, 1).ratio, 1000);
  assert.equal(cubeScaling(10, 6).pieces, 216);
});

test('a quarter cycle flattens the real ground state but leaves its density unchanged', () => {
  const initial = wellProfile(1, 0.5, 0);
  const quarter = wellProfile(1, 0.5, Math.PI / 2);
  near(initial.real, 1);
  near(quarter.real, 0);
  near(quarter.density, 1);
  near(wellProfile(2, 0.5, 0).density, 0);
  near(wellProfile(2, 0.125, Math.PI / 2).density, 0.5);
});

test('infinite well follows inverse-square width and preserves tiny positive energies', () => {
  const baseline = wellLevels(2);
  near(baseline.first, 0.09400754, 1e-7);
  near(baseline.second, 0.37603016, 1e-7);
  near(baseline.spacing, 0.28202262, 1e-7);
  near(wellLevels(1).spacing / baseline.spacing, 4);
  near(wellLevels(4, 0.13).first, 0.1808, 0.00005);
  near(wellLevels(2, 0.13).first, 0.7231, 0.0001);
  assert.ok(wellLevels(10000, 0.13).first > 0 && wellLevels(10000, 0.13).first < 1e-7);
});

test('series strip examples account for two contacts and zero contact penalty', () => {
  const baseline = stripTransport(10, 1);
  near(baseline.electricalTotal, 0.02);
  near(baseline.thermalTotal, 600);
  near(baseline.thermalConductance, 1 / 600);
  near(stripTransport(10, 2).thermalTotal, 700);
  near(stripTransport(2, 0).thermalTotal, 100);
  near(stripTransport(20, 5).thermalTotal, 1500);
});

test('composite reproduces ideal witnesses and independently applies load transfer and porosity', () => {
  const baseline = compositeModulus(40);
  near(baseline.equalStrain, 49.8);
  near(baseline.equalStress, 4.9180327869);
  near(compositeModulus(40, 120, alignments.planar.factor, 0.6, 0).porous, 12.6);
  near(compositeModulus(40, 120, alignments.spatial.factor, 0.6, 0).porous, 7.56);
  assert.deepEqual(compositeModulus(0), { equalStrain: 3, equalStress: 3, adjusted: 3, porous: 3 });
  near(compositeModulus(0, 120, 1, 1, 10).porous, 2.7);
  assert.deepEqual(compositeModulus(100), { equalStrain: 120, equalStress: 120, adjusted: 120, porous: 120 });
  assert.deepEqual(compositeModulus(100, 50, 0.2, 0.2), { equalStrain: 50, equalStress: 50, adjusted: 50, porous: 50 });
  near(compositeModulus(100, 1000, 1, 1, 0).equalStrain, 1000);
  const weakInterface = compositeModulus(40, 50, 0.2, 0.2);
  near(weakInterface.adjusted, 2.6);
  assert.ok(weakInterface.adjusted < weakInterface.equalStress);
});

test('enclosure screening admits equality and handles infeasible or multiple passing states', () => {
  const passes = (mass, modulus, wet) => screenEnclosures(mass, modulus, wet)
    .filter(candidate => !candidate.failures.length).map(candidate => candidate.id);
  assert.deepEqual(passes(1.15, 35, 85), ['laminate', 'metal']);
  assert.deepEqual(passes(1.15, 35, 90), ['metal']);
  assert.deepEqual(passes(0.70, 35, 85), []);
  assert.deepEqual(passes(1, 40, 88), ['laminate']);
  near(stiffnessIndex(50, 1.55, 'panel'), 2.377, 0.0003);
  near(stiffnessIndex(70, 2.7, 'tie'), 25.9259259259);
  near(stiffnessIndex(40, 1.55, 'panel'), 2.2064205764);
  near(stiffnessIndex(60, 2.7, 'tie'), 22.2222222222);
  near(stiffnessIndex(24, 1.2, 'panel'), 2.404, 0.0004);
});

test('models reject invalid geometry, masses and material inputs before calculating', () => {
  assert.throws(() => cubeScaling(100, 0), RangeError);
  assert.throws(() => cubeScaling(0, 1), RangeError);
  assert.throws(() => wellLevels(-2, 1), RangeError);
  assert.throws(() => wellLevels(2, 0), RangeError);
  assert.throws(() => stripTransport(0, 0), RangeError);
  assert.throws(() => stripTransport(10, -1), RangeError);
  assert.throws(() => compositeModulus(120), RangeError);
  assert.throws(() => compositeModulus(40, 0), RangeError);
  assert.throws(() => compositeModulus(40, 50, NaN), RangeError);
  assert.throws(() => stiffnessIndex(-40, 1.5, 'panel'), RangeError);
  assert.throws(() => stiffnessIndex(40, 0, 'panel'), RangeError);
  assert.throws(() => stiffnessIndex(40, 1.5, 'sphere'), RangeError);
});

test('each materials figure has one named concept and one stable drawing ID', () => {
  const ids = new Set();
  for (const lesson of lessons) {
    assert.equal(lesson.illustration, true);
    const entries = [[lesson.figureAfter, lesson.figureId], ...Object.entries(lesson.conceptFigures)];
    assert.ok(entries.length >= 2);
    assert.equal(new Set(entries.map(([title]) => title)).size, entries.length);
    for (const [title, id] of entries) {
      assert.equal(lesson.concepts.filter(concept => concept.title === title).length, 1);
      assert.ok(id && !ids.has(id), id);
      ids.add(id);
    }
  }
  assert.equal(ids.size, 87);
  assert.equal(lessons.filter(lesson => lesson.lab).length, 13);
});

test('thickness changes the bulk equivalents while force per width stays fixed', () => {
  for (let step = 60; step <= 120; step++) {
    const t = step / 200;
    const result = sheetConvention(t);
    near(result.modulus * t, 340);
    near(result.strength * t, 42);
  }
  near(sheetConvention(0.335).strength, 125.37313433);
  near(sheetConvention(0.4).strength, 105);
  near(sheetConvention(0.4).modulus, 850);
  near(sheetConvention(0.5).strength, 84);
  near(sheetConvention(0.5).modulus, 680);
  assert.throws(() => sheetConvention(0), RangeError);
});

test('film squares include partial tiles and give the same result at equal aspect ratio', () => {
  for (const [length, width, squares] of [[30, 10, 3], [30, 20, 1.5], [10, 20, 0.5], [60, 5, 12], [60, 20, 3]]) {
    assert.deepEqual(filmStrip(length, width), { squares, resistance: 30 * squares });
  }
  assert.throws(() => filmStrip(30, 0), RangeError);
});

test('supports add independent paths and optical requirements keep opposite directions', () => {
  for (let n = 0; n <= 4; n++) {
    const result = supportLoss(n);
    near(result.total, 0.4 + 0.3 * n);
    near(result.supports + result.insulation, result.total);
  }
  assert.throws(() => supportLoss(1.5), RangeError);
  assert.deepEqual(filterTest(0), { desired: 90, glare: 8, margin: 2 });
  assert.deepEqual(filterTest(30), { desired: 82, glare: 23, margin: -13 });
  assert.throws(() => filterTest(15), RangeError);
});

test('electrode capacity keeps the same charge and six-year totals cross at 12 MJ', () => {
  for (let i = 0; i <= 16; i++) {
    const result = electrodeCapacity(i / 20);
    near(result.charge, 240);
    near(result.perGram * (0.8 + i / 20), 240);
  }
  near(electrodeCapacity(0.4).perGram, 200);
  near(electrodeCapacity(0.8).perGram, 150);
  for (const [repair, saving] of [[0, 12], [6, 6], [12, 0], [15, -3], [20, -8]]) {
    assert.deepEqual(panelEnergy(repair), { replacement: 54, durable: 54 - saving, saving });
  }
  assert.throws(() => panelEnergy(-1), RangeError);
  assert.throws(() => electrodeCapacity(NaN), RangeError);
});
