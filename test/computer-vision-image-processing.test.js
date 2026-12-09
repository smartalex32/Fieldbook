import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/computer-vision-image-processing/course.js';
import {
  applyKernel, componentAreas, corruptedPatch, displayStretch, edgeFixture, filterImage, grid, histogram,
  maskOverlap, median3, morphology, segmentationImage, segmentationTruth, sobelMagnitude, thresholdImage,
} from '../src/courses/computer-vision-image-processing/labs/image-models.js';
import {
  cleanSampleChance, flowFixture, matchFixture, projectPoint, ratioAccepts, solveFlow,
  stereoDepth, translationConsensus,
} from '../src/courses/computer-vision-image-processing/labs/geometry-models.js';
import {
  boxIou, operatingPoint, predictionBoxes, rankDetections, referenceBoxes,
} from '../src/courses/computer-vision-image-processing/labs/evaluation-model.js';

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `Expected ${expected}, received ${actual}`);
}

test('the vision manifest indexes alongside published courses and its plan covers every lesson', () => {
  const catalog = createCatalog([...definitions.filter(entry => entry.id !== course.id), course], { legacyCourseId: 'radar' });
  const indexed = catalog.coursesById.get(course.id);
  assert.equal(createCatalog([course]).courses[0].lessons.length, indexed.lessons.length);
  const plan = readFileSync(new URL('../docs/computer-vision-image-processing-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.slice(plan.indexOf('## Coverage map'), plan.indexOf('## Outline'));
  assert.equal(course.overview.discipline, 'signal-processing-sensing');
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.equal(indexed.lessons.length, 39);
  assert.equal(indexed.lessons.filter(lesson => lesson.illustration).length, 6);
  assert.equal(indexed.assessments.size, 40);
  assert.equal([...indexed.assessments.values()].reduce((total, assessment) => total + assessment.questions.length, 0), 50);
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  assert.equal(course.overview.minutes, indexed.lessons.reduce((total, lesson) => total + lesson.minutes, 8 * 5 + 45));
  const earlierLessons = new Set();
  for (const lesson of indexed.lessons) {
    for (const prerequisite of lesson.prerequisites ?? []) {
      assert.ok(earlierLessons.has(prerequisite), lesson.id + ': ' + prerequisite);
    }
    earlierLessons.add(lesson.id);
    if (lesson.intro) continue;
    assert.ok(coverage.includes('`' + lesson.id + '`'), lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    assert.ok(lesson.questions.length && lesson.examples.length && lesson.sources.length);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote);
  }
  const destinations = indexed.lessons.flatMap(({ relevance = '' }) =>
    [...relevance.matchAll(/#course\/([a-z-]+)\/([a-z0-9-]+)/g)].map(([, courseId, lessonId]) => {
      assert.ok(catalog.coursesById.get(courseId)?.lessonsById.has(lessonId), courseId + '/' + lessonId);
      return courseId;
    }));
  assert.deepEqual(new Set(destinations), new Set([
    'ai-ml', 'digital-signal-processing', 'electro-optical-infrared-engineering',
    'coordinate-systems-transformations', 'robotics-autonomous-systems', 'gfx',
  ]));
  assert.equal(catalog.resolveRoute('#course/' + course.id + '/optical-flow').lesson.id, 'optical-flow');
});

test('histograms conserve counts and the display stretch preserves exact clipping boundaries', () => {
  assert.deepEqual(histogram([0, 15, 16, 255]), [2, 1, ...Array(13).fill(0), 1]);
  assert.deepEqual(displayStretch([0, 5, 90, 91, 255], 3, 5), {
    output: [0, 0, 255, 255, 255], clippedLow: 1, clippedHigh: 2,
  });
  assert.deepEqual(displayStretch([0, 255], 0, 128), { output: [0, 0], clippedLow: 0, clippedHigh: 0 });
});

test('noise starts from an exact constant and deterministic byte corruption stays in range', () => {
  for (const kind of ['gaussian', 'impulse']) {
    const zero = corruptedPatch(kind, 0);
    assert.deepEqual([zero.mean, zero.median, zero.rmse, zero.changed], [128, 128, 0, 0]);
    const noisy = corruptedPatch(kind, 50);
    assert.deepEqual(noisy, corruptedPatch(kind, 50));
    assert.notDeepEqual(noisy.image, corruptedPatch(kind, 50, 143).image);
    assert.ok(noisy.image.flat().every(value => Number.isInteger(value) && value >= 0 && value <= 255));
  }
  const impulses = corruptedPatch('impulse', 25);
  const counts = impulses.image.flat().reduce((total, value) => total + (value === 0 ? 1 : 0), 0);
  const high = impulses.changed - counts;
  assert.equal(impulses.median, 128);
  close(impulses.rmse, Math.sqrt((counts * 128 ** 2 + high * 127 ** 2) / 192));
});

test('kernel orientation, signed differences, padding and finite filters agree with hand cases', () => {
  const row = [[20, 40, 70]];
  const h = [[-1, 0, 1]];
  assert.deepEqual(applyKernel(row, h), [[20, 50, 30]]);
  assert.deepEqual(applyKernel(row, h, { convolution: true }), [[-20, -50, -30]]);
  assert.deepEqual(applyKernel(row, h, { border: 'zero' }), [[40, 50, -40]]);
  const impulse = grid(5, 5, (col, r) => col === 2 && r === 2 ? 160 : 0);
  const blurred = filterImage(impulse, 'gaussian', { border: 'replicate' });
  assert.deepEqual(blurred[2], [0, 20, 40, 20, 0]);
  assert.equal(blurred.flat().reduce((total, value) => total + value, 0), 160);
  assert.equal(median3(impulse)[2][2], 0);
  assert.equal(filterImage(impulse, 'sharpen', { border: 'replicate' })[2][2], 280);
  assert.equal(filterImage([[100]], 'gaussian', { border: 'replicate' })[0][0], 100);
  assert.equal(filterImage([[100]], 'gaussian', { border: 'zero' })[0][0], 25);
});

test('Sobel has zero DC and the binary morphology operations alter components predictably', () => {
  const magnitude = sobelMagnitude(edgeFixture);
  assert.deepEqual(magnitude[5], [0, 0, 0, 0, 0, 0, 520, 520, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(sobelMagnitude([[80, 80]]), [[0, 0]]);
  assert.equal(thresholdImage(magnitude, 520).flat().filter(Boolean).length, 0);
  assert.equal(thresholdImage(magnitude, 519).flat().filter(Boolean).length, 20);
  const diagonal = [[1, 0], [0, 1]];
  assert.deepEqual(componentAreas(diagonal, 4), [1, 1]);
  assert.deepEqual(componentAreas(diagonal, 8), [2]);
  const isolated = grid(7, 7, (x, y) => Number(x === 3 && y === 3));
  const hole = grid(7, 7, (x, y) => Number(x > 0 && x < 6 && y > 0 && y < 6 && (x !== 3 || y !== 3)));
  assert.deepEqual(componentAreas(morphology(isolated, 'opening'), 8), []);
  assert.deepEqual(componentAreas(morphology(hole, 'closing'), 8), [25]);
});

test('segmentation handles equality, missing foreground and a known uneven-light fixture', () => {
  assert.deepEqual(thresholdImage([[79, 80, 81]], 80), [[0, 0, 1]]);
  assert.deepEqual(thresholdImage([[20]], 0, 'adaptive'), [[0]]);
  assert.deepEqual(maskOverlap([[1, 1, 0, 0]], [[0, 1, 1, 0]]), {
    intersection: 1, union: 3, falsePositive: 1, falseNegative: 1, iou: 1 / 3,
  });
  assert.equal(maskOverlap([[0]], [[0]]).iou, null);
  assert.equal(maskOverlap([[0]], [[1]]).iou, 0);
  const global = maskOverlap(thresholdImage(segmentationImage, 126), segmentationTruth);
  const adaptive = maskOverlap(thresholdImage(segmentationImage, 126, 'adaptive', 6), segmentationTruth);
  assert.deepEqual([global.intersection, global.falsePositive, global.falseNegative], [15, 43, 15]);
  assert.deepEqual([adaptive.intersection, adaptive.falsePositive, adaptive.falseNegative], [30, 0, 0]);
});

test('pinhole projection agrees with similar triangles, movement and radial point checks', () => {
  assert.deepEqual(projectPoint([0.2, -0.1, 2], { fx: 400 }), { u: 360, v: 220 });
  assert.deepEqual(projectPoint([0.2, -0.1, 4], { fx: 400 }), { u: 340, v: 230 });
  assert.deepEqual(projectPoint([0, 0, 1], { fx: 400, k1: -0.2 }), { u: 320, v: 240 });
  assert.deepEqual(projectPoint([0.3, 0, 2], { fx: 400, translation: [-0.3, 0, 0] }), { u: 320, v: 240 });
  const rotation = [[0, -1, 0], [1, 0, 0], [0, 0, 1]];
  assert.deepEqual(projectPoint([0.2, 0.3, 2], { fx: 400, fy: 200, rotation }), { u: 260, v: 260 });
  const distorted = projectPoint([0.4, 0.2, 1], { fx: 400, k1: -0.2 });
  close(distorted.u, 473.6);
  close(distorted.v, 316.8);
  assert.equal(projectPoint([1, 1, 0], { fx: 400 }), null);
  assert.equal(projectPoint([1, 1, -1], { fx: 400 }), null);
});

test('the ratio and geometric tests reject unsupported and inconsistent matches', () => {
  assert.equal(ratioAccepts([7, 10], 0.7), false);
  assert.equal(ratioAccepts([0, 0], 0.9), false);
  assert.equal(ratioAccepts([4], 0.9), false);
  const fit = translationConsensus(matchFixture, 0.75, 0.5);
  assert.equal(fit.candidates.length, 5);
  assert.equal(fit.inliers.length, 4);
  assert.deepEqual(fit.translation, [2, 1]);
  assert.deepEqual(translationConsensus(matchFixture, 0.1, 0.5), { candidates: [], inliers: [], translation: null });
  close(cleanSampleChance(0.5, 4, 2), 31 / 256);
  assert.equal(cleanSampleChance(0, 4, 10), 0);
  assert.equal(cleanSampleChance(1, 4, 1), 1);
});

test('stereo and flow mark loss of observability explicitly', () => {
  assert.deepEqual(stereoDepth(400, 0.1, 10), { depth: 4, near: 40 / 11, far: 40 / 9 });
  assert.deepEqual(stereoDepth(400, 0.1, 1), { depth: 40, near: 20, far: null });
  assert.equal(stereoDepth(400, 0.2, 10).depth, 8);
  assert.equal(stereoDepth(400, 0.1, 0), null);
  assert.equal(stereoDepth(400, 0.1, -1), null);
  assert.deepEqual(solveFlow([[2, 0, -4], [0, 4, 4]]), { du: 2, dv: -1 });
  assert.deepEqual(solveFlow(flowFixture(-3, 0.25, true)), { du: -3, dv: 0.25 });
  assert.equal(solveFlow(flowFixture(2, -1, false)), null);
  assert.equal(solveFlow([[0, 0, 1]]), null);
});

test('ranking counts duplicates once, and confidence differs from localisation IoU', () => {
  assert.equal(boxIou([0, 0, 4, 4], [2, 0, 6, 4]), 1 / 3);
  assert.equal(boxIou([0, 0, 4, 4], [4, 0, 8, 4]), 0);
  assert.equal(boxIou([0, 0, 0, 0], [0, 0, 0, 0]), null);
  const { points, ap } = rankDetections(predictionBoxes, referenceBoxes, 0.5);
  assert.deepEqual(points.map(point => point.match), [0, null, 1, null]);
  close(ap, 5 / 6);
  const detection = course.curriculum.flatMap(group => group.units)
    .flatMap(unit => unit.lessons).find(lesson => lesson.id === 'object-detection');
  assert.deepEqual(operatingPoint(points, 2, detection.labOptions.initialConfidence), {
    truePositive: 1, falsePositive: 0, falseNegative: 1, precision: 1, recall: 0.5,
  });
  assert.deepEqual(operatingPoint(points, 2, 0.85), {
    truePositive: 1, falsePositive: 1, falseNegative: 1, precision: 0.5, recall: 0.5,
  });
  assert.deepEqual(operatingPoint(points, 2, 1), {
    truePositive: 0, falsePositive: 0, falseNegative: 2, precision: null, recall: 0,
  });
  assert.equal(rankDetections(predictionBoxes, referenceBoxes, 0.8).ap, 0.5);
  assert.equal(rankDetections([], referenceBoxes, 0.5).ap, 0);
  assert.equal(rankDetections(predictionBoxes, [], 0.5).ap, null);
  assert.equal(rankDetections(predictionBoxes, [], 0.5).points[0].recall, null);
  const tied = predictionBoxes.slice(0, 2).reverse().map(prediction => ({ ...prediction, score: 0.95 }));
  assert.deepEqual(rankDetections(tied, referenceBoxes, 0.5).points.map(point => point.box), tied.map(point => point.box));
});
