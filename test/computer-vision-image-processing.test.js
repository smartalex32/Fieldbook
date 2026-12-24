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
  cameraRanges, cleanSampleChance, flowFixture, matchFixture, projectPoint, ratioAccepts, solveFlow,
  stereoDepth, translationConsensus,
} from '../src/courses/computer-vision-image-processing/labs/geometry-models.js';
import {
  boxIou, operatingPoint, predictionBoxes, rankDetections, referenceBoxes,
} from '../src/courses/computer-vision-image-processing/labs/evaluation-model.js';
import {
  basinCases, blur, centredWarp, codeBlock, codeImage, crossingRange, deblurLine, decodeSrgb, encodeSrgb, foldedFrequency,
  gaussianWeights, hysteresis, inverseGain, magnitudes, mixCodes, otsuCurve, patchAttention, replayCase, runFrames,
  sampleStripes, shiftScores, smallNetwork, softmax, spectrum2, stripes, thinEdges, toCodes, warpImage, warpPoint,
} from '../src/courses/computer-vision-image-processing/labs/scene-models.js';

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
  assert.equal(indexed.lessons.filter(lesson => lesson.illustration).length, 39);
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

test('the camera lab stays inside the range where the lens model does not fold', () => {
  for (const fx of cameraRanges.focal) {
    for (const k1 of cameraRanges.k1) {
      const corner = [320 / fx, 240 / fx];
      assert.ok(1 + 3 * k1 * (corner[0] ** 2 + corner[1] ** 2) > 0.09, `${fx} and ${k1}`);
      // Points further out in the scene must also land further out in the picture.
      const distances = Array.from({ length: 101 }, (_, n) => projectPoint([corner[0] * n / 100, corner[1] * n / 100, 1], { fx, k1 }).u);
      distances.slice(1).forEach((u, n) => assert.ok(u > distances[n], `${fx} and ${k1} fold at ${n}%`));
    }
  }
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

test('light and codes convert both ways and mix differently', () => {
  for (const value of [0, 0.02, 0.04045, 0.5, 1]) assert.ok(Math.abs(encodeSrgb(decodeSrgb(value)) - value) < 1e-6);
  assert.deepEqual(toCodes([[-1, 0, 0.5, 2]]), [[0, 0, 128, 255]]);
  const mix = mixCodes(0, 255);
  assert.deepEqual([mix.light, mix.lightCode, mix.code], [0.5, 188, 128]);
  const same = mixCodes(90, 90);
  assert.deepEqual([same.lightCode, same.code], [90, 90]);
});

test('sampled stripes fold above half the sample rate and fade behind the filter', () => {
  assert.deepEqual([30, 100, 130, 200].map(frequency => foldedFrequency(frequency, 200)), [30, 100, 70, 0]);
  const [high, low] = [130, 70].map(frequency => sampleStripes({ frequency }).values);
  high.forEach((value, index) => assert.ok(Math.abs(value - low[index]) <= 1 / 255 + 1e-9));
  assert.ok(sampleStripes({ frequency: 130, filtered: true }).contrast < 0.05);
  assert.deepEqual([...new Set(sampleStripes({ frequency: 30, bits: 1 }).values)].sort(), [0, 1]);
  // Stripes the filter has removed must not come back as bold stripes when few levels are stored.
  for (let frequency = 10; frequency <= 190; frequency += 10) {
    const { contrast, light, apparentLight } = sampleStripes({ frequency, filtered: true });
    for (let n = 0; n < 21; n++) assert.ok(Math.abs(light(n / 200) - apparentLight(n / 200)) < 1e-9);
    if (contrast < 0.1) for (const bits of [1, 2]) assert.equal(new Set(sampleStripes({ frequency, filtered: true, bits }).values).size, 1, `${frequency} at ${bits} bits`);
  }
});

test('block coding keeps a flat block exactly and stores fewer numbers with larger steps', () => {
  const flat = codeBlock(grid(8, 8, () => 128), 10);
  assert.deepEqual([flat.kept, flat.decoded], [0, grid(8, 8, () => 128)]);
  const image = grid(16, 8, (col, row) => (col * 37 + row * 53) % 256);
  const fine = codeImage(image, 0.1);
  assert.ok(fine.output.flat().every((value, index) => Math.abs(value - image.flat()[index]) <= 1));
  assert.ok(codeImage(image, 60).kept < codeImage(image, 20).kept);
});

test('smoothing, thinning and hysteresis act on hand-checked edges', () => {
  close(gaussianWeights(1.4).reduce((sum, weight) => sum + weight, 0), 1);
  blur(grid(9, 9, () => 40), 1).flat().forEach(value => close(value, 40));
  const { strength, thin } = thinEdges(grid(8, 5, col => col < 4 ? 40 : 170));
  assert.deepEqual(strength[2], [0, 0, 0, 520, 520, 0, 0, 0]);
  assert.deepEqual(thin[2], [0, 0, 0, 520, 0, 0, 0, 0]);
  assert.deepEqual(hysteresis([[9, 5, 5, 0, 5]], 4, 8), [[1, 1, 1, 0, 0]]);
  assert.deepEqual(hysteresis([[5, 5]], 4, 8), [[0, 0]]);
});

test('erosion and dilation change one pixel and its neighbours', () => {
  const dot = grid(5, 5, (col, row) => Number(col === 2 && row === 2));
  assert.equal(morphology(dot, 'dilation').flat().reduce((sum, value) => sum + value), 9);
  assert.deepEqual(morphology(morphology(dot, 'dilation'), 'erosion'), dot);
  assert.ok(morphology(dot, 'erosion').flat().every(value => value === 0));
});

test('a stripe picture has one pair of spectral peaks about its mean', () => {
  const strength = magnitudes(spectrum2(stripes(16, 4, 3)));
  const peaks = strength.flatMap((row, r) => row.flatMap((value, col) => value > 1e-6 ? [[col - 8, r - 8, Math.round(value)]] : []));
  assert.deepEqual(peaks, [[-4, -3, 64], [0, 0, 128], [4, 3, 64]]);
});

test('the Otsu curve peaks between two groups and is zero without a split', () => {
  const curve = otsuCurve([0, 8, 0, 0, 8, 0]);
  assert.equal(Math.max(...curve), curve[1]);
  close(curve[1], 2.25);
  assert.equal(curve.at(-1), 0);
});

test('held-back restoration beats the recording, and the best strength grows with noise', () => {
  close(inverseGain(0.1, 0), 10);
  close(inverseGain(0.1, 0.04), 2);
  assert.equal(inverseGain(0, 0.01), 0);
  assert.equal(inverseGain(0, 0), Infinity);
  assert.ok(deblurLine({ sigma: 0.5, noise: 0, lambda: 0 }).restoredError < 1e-9);
  // Without noise, a strong blur still fails: rounding errors are multiplied by the huge inverse gain.
  assert.ok(deblurLine({ sigma: 2.5, noise: 0, lambda: 0 }).restoredError < 0.01);
  assert.ok(deblurLine({ sigma: 3, noise: 0, lambda: 0 }).restoredError > 1);
  const strengths = [0, 0.0001, 0.001, 0.01, 0.1, 1];
  const best = noise => {
    const errors = strengths.map(lambda => deblurLine({ sigma: 1.5, noise, lambda }).restoredError);
    const least = Math.min(...errors);
    assert.ok(least < deblurLine({ sigma: 1.5, noise }).observedError);
    return strengths[errors.indexOf(least)];
  };
  assert.deepEqual([best(0.01), best(0.04)], [0.01, 0.1]);
});

test('warps move the centre, mark missing source pixels and leave the identity alone', () => {
  const image = grid(5, 3, (col, row) => 10 * row + col);
  const same = warpImage(image, centredWarp({ cols: 5, rows: 3 }));
  assert.deepEqual(same.output, image);
  assert.ok(same.valid.flat().every(Boolean));
  const moved = warpImage(image, centredWarp({ cols: 5, rows: 3, shift: [2, 0] }));
  assert.deepEqual(moved.output[1], [0, 0, 10, 11, 12]);
  assert.deepEqual(moved.valid[1], [false, false, true, true, true]);
  const [u, v] = warpPoint(centredWarp({ cols: 5, rows: 3, degrees: 90 }), [3, 1]);
  close(u, 2);
  close(v, 2);
  assert.equal(warpPoint([[1, 0, 0], [0, 1, 0], [0, 0, 0]], [1, 1]), null);
});

test('a window changes in no direction, one direction or every direction', () => {
  const changes = image => shiftScores(image, [4, 4]).flat().filter(score => score > 0).length;
  assert.equal(changes(grid(9, 9, () => 1)), 0);
  assert.equal(changes(grid(9, 9, col => Number(col > 4))), 6);
  assert.equal(changes(grid(9, 9, (col, row) => Number(col > 4 && row > 4))), 8);
});

test('crossing rays bracket the true depth and can lose their upper limit', () => {
  const exact = crossingRange(2, 10, 0);
  close(exact.near, 10);
  close(exact.far, 10);
  const span = baseline => { const { near, far } = crossingRange(baseline, 10, 0.005); return far - near; };
  assert.ok(span(1) > span(4));
  assert.equal(crossingRange(0.5, 20, 0.035).far, null);
});

test('a queue ages frames that a fresh policy drops', () => {
  const queued = runFrames({ count: 40 });
  assert.deepEqual([queued.done.length, queued.done[0].age, queued.done.at(-1).age], [40, 55, 250]);
  const fresh = runFrames({ count: 40, fresh: true });
  assert.equal(fresh.done.length + fresh.dropped.length, 40);
  assert.ok(fresh.dropped.length > 0 && Math.max(...fresh.done.map(frame => frame.age)) <= 105);
  assert.ok(runFrames({ service: 50 }).done.every(frame => frame.age === 50));
});

test('the basin replay reproduces the decisions of the Python fixture', () => {
  const rows = Object.fromEntries(basinCases.map(name => { const { baselinePixels, predictedPixels, coverage, area } = replayCase(name); return [name, [baselinePixels, predictedPixels, coverage, area]]; }));
  assert.deepEqual(rows, {
    normal: [8, 8, 1, 2], shadow: [0, 8, 1, 2], stale_reference: [0, 0, 1, null],
    glare: [10, 10, 1, 2.5], occlusion: [8, 8, 24 / 36, null], cropped: [6, 6, 24 / 36, null],
  });
  assert.equal(replayCase('glare').iou, 0.8);
  assert.deepEqual([30, 31].map(glare => replayCase('glare', glare).predictedPixels), [8, 10]);
});

test('the small network ignores position and patches trade detail for pairs', () => {
  close(softmax([1000, 1000])[0], 0.5);
  const bar = at => smallNetwork(grid(8, 8, col => Number(col >= at && col < at + 2)));
  bar(2).logits.forEach((logit, index) => close(logit, bar(4).logits[index]));
  assert.ok(bar(3).probabilities[0] > 0.9);
  const cross = smallNetwork(grid(8, 8, (col, row) => Number([3, 4].includes(col) || [3, 4].includes(row))));
  close(cross.probabilities[0], 0.5);
  const picture = grid(8, 8, (col, row) => (col + row) / 14);
  const [coarse, fine] = [4, 2].map(size => patchAttention(picture, size, 0));
  assert.deepEqual([coarse.tokens, coarse.pairs, fine.tokens, fine.pairs], [4, 16, 16, 256]);
  close(fine.weights.reduce((sum, weight) => sum + weight, 0), 1);
  assert.equal(Math.max(...fine.weights), fine.weights[0]);
});
