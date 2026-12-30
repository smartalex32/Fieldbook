import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import { passedUnitAssessment, readLearningRecords, scoreAssessment } from '../src/learning.js';
import { solubility, creepStrain, midspanShape, midspanSlope, buckledOffset, bendAt, responseRatio, reactions, rotor, impact, column, solder, clipForce, ply, expansion, quote } from '../src/courses/mechanical-engineering-materials-science/labs/experiments.js';
import course from '../src/courses/mechanical-engineering-materials-science/course.js';
import { results, resultsText } from '../src/courses/mechanical-engineering-materials-science/content/case.js';
import { candidates, materials } from '../src/courses/mechanical-engineering-materials-science/content/materials-data.js';
import {
  assembleAndSolve, beamResponse, beamSummary, beamView, compositeModulus, criticalCrackLength, eulerLoad, fatigueLife,
  fatigueMaterials, indexThreshold, indices, leverRule, minerDamage, parisCycles, planeStress, rankMaterials, sectionProperties,
  strainEnergyDensity, tensileControl, strengthAtLife, stressIntensity, taperedBar, tensileState, trueCurve,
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
    const intact = tensileState(material, material.fractureStrain / 2);
    near(intact.carriedStress, intact.stress);
    const broken = tensileState(material, material.fractureStrain);
    assert.equal(broken.regime, 'Fractured');
    near(broken.stress, material.ductile ? 0.85 * tensile : tensile);
    assert.equal(broken.carriedStress, 0);
    if (material.ductile) {
      const proof = tensileState(material, yieldStress / (modulus * 1000) + 0.002);
      near(proof.stress, yieldStress);
      near(proof.plasticStrain, 0.002);
      assert.equal(proof.regime, 'At or above the 0.2% proof point');
      const [trueStrain, trueStress] = trueCurve(material).at(-1);
      near(trueStrain, Math.log1p(uniformStrain));
      near(trueStress, tensile * (1 + uniformStrain));
    } else {
      near(strainEnergyDensity(material, material.fractureStrain), material.fractureStrain * tensile / 2);
      assert.deepEqual(trueCurve(material), []);
    }
  }
  const atProof = tensileControl(materials.a36, 0.00325);
  assert.equal(atProof.sliderValue, 13);
  assert.equal(tensileState(materials.a36, atProof.applied).regime, 'At or above the 0.2% proof point');
  assert.equal(tensileState(materials.a36, atProof.fromStep(12)).regime, 'Below the 0.2% proof point');
  const beforeProof = tensileState(materials.a36, 0.002);
  assert.equal(beforeProof.regime, 'Below the 0.2% proof point');
  near(beforeProof.stress, 224, 0.5);
  near(beforeProof.plasticStrain, 0.00088, 0.00001);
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

test('fatigue separates runout, finite fitted life, fit boundaries and the proof screen', () => {
  const { steel, aluminium } = fatigueMaterials;
  near(strengthAtLife(steel, 1e6), 180);
  near(strengthAtLife(aluminium, 5e8), 93);
  assert.equal(fatigueLife(steel, { amplitude: 150 }).cycles, Infinity);
  near(fatigueLife(steel, { amplitude: 150, notchFactor: 1.5 }).cycles, 149448.11, 0.01);
  near(fatigueLife(steel, { amplitude: 100, mean: 100 }).equivalent, 128.5714, 1e-4);
  for (const inputs of [{ amplitude: 150, notchFactor: 2 }, { amplitude: 300 }, { amplitude: 150, mean: 100 }]) {
    const result = fatigueLife(steel, inputs);
    assert.equal(result.cycles, null);
    assert.equal(result.status, 'Outside the elastic stress–life screen');
  }
  assert.equal(fatigueLife(steel, { amplitude: 240, mean: 200 }).status, 'Below the modelled cycle range');
  assert.equal(fatigueLife(steel, { amplitude: 200, mean: 250 }).status, 'Screening peak reaches the synthetic tensile strength');
  for (const [amplitude, expected] of [[93, 5e8], [100, 210.14e6], [105, 117.33e6]]) {
    const result = fatigueLife(aluminium, { amplitude });
    assert.equal(result.status, 'Finite life');
    near(result.cycles, expected, 5000);
    near(strengthAtLife(aluminium, result.cycles), amplitude);
  }
  assert.equal(fatigueLife(aluminium, { amplitude: 90 }).status, 'Above the modelled cycle range');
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
  const edge = { range: 150, initial: 0.001, final: criticalCrackLength(50, 150, 1.12), geometry: 1.12 };
  near(edge.final * 1000, 28.2, 0.1);
  near(parisCycles(edge), 281779, 1);
  near(parisCycles({ ...edge, range: 100 }), 951005, 1);
  near(parisCycles({ ...edge, range: 100, final: 0.05 }), 1005963, 1);
});

test('material selectors reproduce ratios and the capstone keeps all four screen outcomes', () => {
  for (const key of Object.keys(indices)) {
    const ranked = rankMaterials(candidates, key);
    const threshold = indexThreshold(ranked[0].score, 100);
    assert.equal(threshold, ranked[0].score);
    assert.ok(ranked.some(item => indices[key].score(item) >= threshold));
    assert.ok(ranked.every(item => item.relativeMass >= 0.03 && item.relativeMass <= 30));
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
  assert.match(resultsText, /below the synthetic steel knee/);
  assert.match(resultsText, /beyond the 5 × 10⁸-cycle fit/);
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
  const first = taperedBar({ ...tapered, elements: 1 });
  near(first.stresses[0] / 1e6, 40 / 3);
  near(first.stresses[0], first.exactStress(first.nodes[1] / 2));
  near(first.exactStress(0) / 1e6, 10);
  const unequal = { length: 2, rootArea: 0.0005, tipArea: 0.0001, modulus: 200e9, force: 8000, elements: 2 };
  const [root, middle, tip] = assembleAndSolve(unequal);
  near(middle * 1000, 0.1);
  near(tip * 1000, 0.3);
  near(8e7 * (root - middle), -8000);
});

test('revised unit scenarios preserve saved scores and pass behaviour', () => {
  const registered = createCatalog([course], { legacyCourseId: course.id }).coursesById.get(course.id);
  const scores = {
    'fracture-fatigue-creep-check': { correct: 2, total: 2, revision: 1 },
    'selection-and-service-check': { correct: 2, total: 2, revision: 1 },
    'hoist-beam-screening-project': { correct: 4, total: 4, revision: 1 },
  };
  const previous = {
    lastLesson: 'hoist-beam-design-review',
    scores,
  };
  const storage = { getItem: () => JSON.stringify({ [course.id]: previous }) };
  assert.deepEqual(readLearningRecords(storage, [registered]), { [course.id]: previous });
  for (const [id, answers] of [
    ['fracture-fatigue-creep-check', { 'critical-crack': 2, 'creep-case': 0 }],
    ['selection-and-service-check', { 'free-expansion': 2, 'galvanic-pair': 0 }],
    ['hoist-beam-screening-project', { 'passing-option': 2, 'stiffness-reason': 0, 'fatigue-result': 1, evidence: 1 }],
  ]) {
    const assessment = registered.assessments.get(id);
    assert.ok(passedUnitAssessment(assessment, scores[id]));
    assert.equal(scoreAssessment(assessment.questions, answers), scores[id].total);
  }
});


test('a moving load balances about either support, including at the ends', () => {
  for (const x of [0, 1.5, 3, 4]) {
    const { left, right } = reactions(x);
    assert.equal(left + right, 6);
    assert.equal(4 * right, 6 * x);
    assert.equal(4 * left, 6 * (4 - x));
  }
});

test('unbalance has a signed projection and a quadratic amplitude', () => {
  assert.equal(rotor(0, 40).force, 0);
  const start = rotor(1500);
  assert.equal(Math.round(start.force), 2467);
  assert.equal(rotor(3000).force, 4 * start.force);
  assert.ok(Math.abs(rotor(1500, 10).horizontal) < 1e-9);
  assert.equal(rotor(1500, 20).horizontal, -start.force);
});

test('the planned drawings sit beside existing explanations, without duplicate keys', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const ids = lessons.flatMap(lesson => {
    const titles = lesson.concepts.map(concept => concept.title);
    for (const title of [lesson.figureAfter, ...Object.keys(lesson.conceptFigures)]) {
      assert.ok(titles.includes(title), lesson.id + ' / ' + title);
    }
    return [lesson.figureId, ...Object.values(lesson.conceptFigures).flat()];
  });
  assert.equal(ids.length, 119);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(lessons.filter(item => item.lab).length, 18);
});

test('a sudden load retains the factor of two and a long column changes the limiting load', () => {
  near(impact(0), 4);
  near(impact(10), 8.63325, 0.00001);
  near(impact(50), 16.28286, 0.00001);
  const short = column(3);
  near(short.buckling, 628.584, 0.001);
  near(short.yieldLoad, 475);
  near(column(6).buckling, short.buckling / 4);
  assert.ok(column(6).buckling < short.yieldLoad && short.buckling > short.yieldLoad);
});

test('tie line endpoints, exponential relaxation and the matrix limit', () => {
  near(solder(18.3), 1);
  near(solder(40), 21.9 / 43.6);
  near(solder(50), 11.9 / 43.6);
  near(solder(61.9), 0);
  near(clipForce(0), 1);
  near(clipForce(500), Math.sqrt(1 / Math.E));
  near(clipForce(3000), Math.E ** -3);
  near(ply(0).along, 3.5);
  near(ply(0).across, 3.5);
  near(ply(60).along - ply(40).along, 45.3);
  near(ply(40).across, 5.77475, 0.00001);
  near(ply(80).along, 184.7);
});

test('thermal restraint exchanges movement for compression and batch costs cross between whole parts', () => {
  assert.deepEqual(expansion(0, true), { movement: 0, stress: 0 });
  near(expansion(40, false).movement, 14.4);
  near(expansion(40, true).stress, -96);
  near(expansion(60, true).stress, -144);
  near(expansion(60, true).movement, 0);
  for (const [size, expected] of [[1, -39955], [500, -17500], [888, -40], [889, 5], [2000, 50000]]) {
    assert.equal(quote(size).difference, expected);
  }
});

test('the last tensile slider step breaks every preset and the preceding step carries load', () => {
  for (const material of Object.values(materials)) {
    const { maximum, steps, fromStep } = tensileControl(material, 0);
    const last = tensileControl(material, fromStep(steps));
    assert.equal(last.sliderValue, steps);
    assert.equal(last.applied, maximum);
    assert.equal(tensileState(material, last.applied).regime, 'Fractured');
    assert.equal(tensileState(material, last.applied).carriedStress, 0);
    const previous = tensileControl(material, fromStep(steps - 1));
    assert.ok(tensileState(material, previous.applied).carriedStress > 0);
  }
});

test('beam slopes follow the shapes and the supports change the first buckling mode', () => {
  const h = 1e-5;
  for (const x of [0.1, 0.25, 0.5, 0.75, 0.9]) {
    near(midspanSlope(x), (midspanShape(x + h) - midspanShape(x - h)) / (2 * h), 1e-8);
  }
  for (const x of [33, 117, 200, 283, 367]) {
    near(bendAt(x).slope, (bendAt(x + h).y - bendAt(x - h).y) / (2 * h), 1e-7);
  }
  near(midspanShape(0.5, true), 1);
  near(midspanShape(0.25), 0.6875);
  near(responseRatio(1, 0.05), 10);
  for (const factor of [0.5, 0.7, 1, 2]) {
    near(column(6, factor).buckling, column(6).buckling / factor ** 2);
    near(buckledOffset(0, factor), 0);
    near(buckledOffset(1, factor), factor === 2 ? 1 : 0, 1e-8);
  }
});

test('solubility falls on cooling and the constant-load creep rate slows, holds and accelerates', () => {
  near(solubility(183).alpha, 18.3);
  near(solubility(183).beta, 97.8);
  for (let t = 1; t <= 183; t++) {
    assert.ok(solubility(t).alpha > solubility(t - 1).alpha);
    assert.ok(solubility(t).beta < solubility(t - 1).beta);
  }
  near(creepStrain(0), 0.5);
  near(creepStrain(100), 3);
  const gain = start => creepStrain(start + 5) - creepStrain(start);
  assert.ok(gain(0) > gain(10) && gain(10) > gain(20));
  near(gain(20), gain(70));
  assert.ok(gain(95) > gain(80) && gain(80) > gain(70));
});

test('the beam elevation and plot keep their scale until the sag exceeds its range', () => {
  const fixed = beamView(4, 3.25);
  assert.deepEqual(fixed.xTicks, [0, 1, 2, 3, 4]);
  assert.deepEqual(fixed.yTicks, [0, 3, 6, 9, 12]);
  assert.deepEqual(beamView(2, 0.41), fixed);
  assert.deepEqual(beamView(4, 12), fixed);
  assert.equal(beamView(4, 12.01).depth, 48);
  assert.equal(beamView(4, 48).depth, 48);
  assert.equal(beamView(6, 48.01).depth, 192);
  for (const shape of ['square', 'box', 'wide']) {
    const section = sectionProperties(shape);
    for (const span of [1, 2, 4, 6]) {
      for (const kind of ['ss-point', 'ss-uniform', 'cantilever-point', 'cantilever-uniform']) {
        for (const modulus of [69, 200]) {
          for (const load of [2, 10, 20, 40]) {
            const { maxDeflectionMm } = beamSummary({ kind, span, load, modulus, section, inertia: section.inertia, yield: 250 });
            const view = beamView(span, maxDeflectionMm);
            assert.ok(view.extent >= span && view.depth >= maxDeflectionMm);
            assert.equal(view.rescaled, maxDeflectionMm > fixed.depth);
            if (view.rescaled) assert.ok(view.depth / 4 < maxDeflectionMm);
            if (kind === 'ss-point' && shape === 'wide' && span === 4 && load === 10) assert.deepEqual(view, fixed);
          }
        }
      }
    }
  }
});
