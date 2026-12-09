import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/mechanical-engineering-materials-science/course.js';
import { results, resultsText } from '../src/courses/mechanical-engineering-materials-science/content/case.js';
import { candidates, materials } from '../src/courses/mechanical-engineering-materials-science/content/materials-data.js';
import {
  assembleAndSolve, beamResponse, beamSummary, compositeModulus, criticalCrackLength, eulerLoad, fatigueLife,
  fatigueMaterials, indices, leverRule, minerDamage, parisCycles, planeStress, rankMaterials, sectionProperties,
  strainEnergyDensity, strengthAtLife, stressIntensity, taperedBar, tensileState, trueCurve,
} from '../src/courses/mechanical-engineering-materials-science/labs/models.js';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} should be within ${tolerance} of ${expected}`);
}

test('curriculum follows its plan and preparation and assessment links resolve', () => {
  const base = definitions.filter(item => item.id !== course.id);
  const catalog = createCatalog([...base, course], { legacyCourseId: 'radar' });
  const registered = catalog.coursesById.get(course.id);
  const plan = readFileSync(new URL('../docs/mechanical-engineering-materials-science-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline\n')[1].split('## Labs and model contracts')[0];
  const plannedIds = [...outline.matchAll(/^\| `([^\s`]+)` — /gm)].map(match => match[1]);
  assert.deepEqual(plannedIds, registered.lessons.map(lesson => lesson.id));
  assert.equal(registered.curriculum.length, 3);
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 10);
  for (const { lessons, assessment } of units) {
    const [intro] = lessons;
    assert.equal(intro.intro, true);
    assert.equal(intro.questions.length, 0);
    assert.ok(lessons.find(lesson => !lesson.intro).prerequisites.includes(intro.id));
    assert.ok(assessment.questions.every(question => lessons.some(lesson => lesson.id === question.lessonId)));
  }
  const labIds = new Set();
  for (const [index, lesson] of registered.lessons.entries()) {
    assert.ok(lesson.sources.length > 0 && lesson.sources.every(source => source.url.startsWith('https://')));
    assert.ok((lesson.prerequisites ?? []).every(id => plannedIds.indexOf(id) >= 0 && plannedIds.indexOf(id) < index));
    assert.ok((lesson.examples ?? []).every(example => typeof example.text === 'string' && example.text.length > 0));
    if (lesson.lab) {
      labIds.add(lesson.lab);
      assert.ok(lesson.labPrompt && lesson.labModelNote);
    }
    for (const [, courseId, lessonId] of (lesson.relevance ?? '').matchAll(/#course\/([^/)]+)\/([^/)]+)/g)) {
      assert.ok(catalog.coursesById.get(courseId)?.lessons.some(target => target.id === lessonId), lesson.relevance);
    }
  }
  assert.deepEqual([...labIds].sort(), Object.keys(course.labs).sort());
  const coverage = plan.split('## Coverage map\n')[1].split('## Outline')[0];
  for (const [, id] of coverage.matchAll(/`([^`]+)`/g)) assert.ok(plannedIds.includes(id), id);
  assert.match(coverage, /MIT 2\.001 lectures 24–27/);
  assert.match(coverage, /IIT Madras lesson 16/);
});

test('tensile presets meet offset, true conversion, unloading and brittle endpoints', () => {
  for (const { modulus, yield: yieldStress, uniformStrain, tensile, ...rest } of Object.values(materials)) {
    const material = { modulus, yield: yieldStress, uniformStrain, tensile, ...rest };
    assert.equal(tensileState(material, 0).stress, 0);
    assert.equal(strainEnergyDensity(material, 0), 0);
    assert.equal(tensileState(material, material.fractureStrain).regime, 'Fractured');
    if (material.ductile) {
      const proof = tensileState(material, yieldStress / (modulus * 1000) + 0.002);
      near(proof.stress, yieldStress);
      near(proof.plasticStrain, 0.002);
      const [trueStrain, trueStress] = trueCurve(material).at(-1);
      near(trueStrain, Math.log1p(uniformStrain));
      near(trueStress, tensile * (1 + uniformStrain));
    } else {
      near(strainEnergyDensity(material, material.fractureStrain), material.fractureStrain * tensile / 2);
      assert.deepEqual(trueCurve(material), []);
    }
  }
});

test('beam response matches four hand solutions, a shifted point load and zero load', () => {
  const base = { span: 4, load: 10, modulus: 200, inertia: 2e-5, section: { c: 0.1, inertia: 2e-5 }, yield: 250 };
  const ei = 4e6;
  for (const [kind, moment, deflection] of [
    ['ss-point', 10, 1e4 * 4 ** 3 / (48 * ei)],
    ['ss-uniform', 5, 5 * 2500 * 4 ** 4 / (384 * ei)],
    ['cantilever-point', 40, 1e4 * 4 ** 3 / (3 * ei)],
    ['cantilever-uniform', 20, 2500 * 4 ** 4 / (8 * ei)],
  ]) {
    const model = beamSummary({ ...base, kind });
    near(model.maxMoment, moment);
    near(model.maxDeflectionMm, deflection * 1000);
    near(model.reactions.reduce((sum, reaction) => sum + reaction), base.load);
    near(model.deflection(0), 0);
    near(model.moment(base.span), 0);
    const x = 1;
    const dx = 0.00001;
    near((model.moment(x + dx) - model.moment(x - dx)) / (2 * dx), model.shear(x), 1e-6);
  }
  const offset = beamSummary({ ...base, kind: 'ss-point', position: 0.13 });
  near(offset.maxMoment, 8.7 * 0.52);
  near(offset.shear(0.52 - 1e-6) - offset.shear(0.52), 10);
  near(offset.deflection(offset.maxDeflectionAt - 0.0001), offset.deflection(offset.maxDeflectionAt + 0.0001));
  near(beamResponse({ ...base, kind: 'ss-point', load: 0 }).deflection(2), 0);
  for (const shape of ['square', 'box', 'wide']) near(sectionProperties(shape).area, 0.0029);
  const pinned = eulerLoad({ modulus: 200, inertia: 2e-5, length: 4 });
  near(eulerLoad({ modulus: 200, inertia: 2e-5, length: 4, effectiveFactor: 2 }), pinned / 4);
});

test('plane stress preserves invariants and handles a collapsed circle', () => {
  const original = planeStress(80, -20, 40);
  near(original.sigma1, 94.0312423743);
  near(original.sigma2, -34.0312423743);
  near(original.tauMax, Math.sqrt(4100));
  const rotated = planeStress(80, -20, 40, original.principalAngle);
  near(rotated.tauPrime, 0);
  near(rotated.sigmaXPrime, original.sigma1);
  near(planeStress(rotated.sigmaXPrime, rotated.sigmaYPrime, rotated.tauPrime).vonMises, original.vonMises);
  const equal = planeStress(60, 60, 0, 45);
  assert.equal(equal.principalAngle, null);
  near(equal.tresca, 60);
});

test('fatigue separates the synthetic endurance plateau, fitted range and static boundary', () => {
  const { steel, aluminium } = fatigueMaterials;
  near(strengthAtLife(steel, 1e6), 180);
  near(strengthAtLife(aluminium, 5e8), 93);
  assert.equal(fatigueLife(steel, { amplitude: 150 }).cycles, Infinity);
  near(fatigueLife(steel, { amplitude: 150, notchFactor: 2 }).cycles, 12889.126709845843, 1e-6);
  near(fatigueLife(steel, { amplitude: 150, mean: 150 }).equivalent, 225);
  assert.equal(fatigueLife(steel, { amplitude: 200, mean: 250 }).cycles, null);
  assert.equal(fatigueLife(aluminium, { amplitude: 30 }).status, 'Above the modelled cycle range');
  near(minerDamage([[1000, 2000], [1000, 4000]]), 0.75);
});

test('critical crack length inverts intensity and Paris growth follows the fixed-endpoint scaling', () => {
  const critical = criticalCrackLength(30, 150);
  near(critical, 0.04 / Math.PI);
  near(stressIntensity(150, critical), 30);
  const growth = { range: 150, initial: 0.001, final: critical };
  const life = parisCycles(growth);
  near(parisCycles({ ...growth, range: 75 }), 8 * life);
  assert.equal(parisCycles({ ...growth, final: growth.initial }), 0);
  near(parisCycles({ ...growth, exponent: 2 }), Math.log(critical / growth.initial) / (6.9e-12 * 150 ** 2 * Math.PI), 1e-6);
});

test('material selectors reproduce ratios and the capstone keeps all four screen outcomes', () => {
  for (const key of Object.keys(indices)) {
    const ranked = rankMaterials(candidates, key);
    near(ranked.find(item => item.id === 'a36').relativeMass, 1);
    assert.ok(ranked.every((item, index) => index === 0 || item.score <= ranked[index - 1].score));
  }
  assert.equal(rankMaterials(candidates, 'stiff-tie')[0].id, 'alumina');
  assert.equal(rankMaterials(candidates, 'stiff-beam')[0].id, 'cfrp');
  near(indices['stiff-beam'].score(candidates[0]), Math.sqrt(200e9) / 7850);
  near(leverRule(30, 10, 60), 0.6);
  near(compositeModulus(200, 10, 0.5).along, 105);
  assert.deepEqual(results.map(item => Object.keys(item.passes).filter(key => !item.passes[key])), [['mass'], ['stiffness'], []]);
  near(results[2].stress, 37.486, 0.001);
  near(results[2].deflection, 6.829, 0.001);
  assert.match(resultsText, /only option C passes all four/);
});

test('tapered-bar elements converge and agree with independent matrix assembly', () => {
  const uniform = { length: 1, rootArea: 0.001, tipArea: 0.001, modulus: 200e9, force: 10e3, elements: 1 };
  near(taperedBar(uniform).tip, 0.00005);
  near(taperedBar(uniform).error, 0);
  near(taperedBar({ ...uniform, force: 0 }).error, 0);
  const tapered = { ...uniform, tipArea: 0.0005, elements: 8 };
  const combined = taperedBar(tapered);
  const matrix = assembleAndSolve(tapered);
  combined.displacement.forEach((displacement, index) => near(displacement, matrix[index], 1e-14));
  near(combined.exactTip, 0.0001 * Math.log(2));
  const fine = taperedBar({ ...tapered, elements: 16 });
  assert.ok(Math.abs(combined.error / fine.error) > 3.9);
});
