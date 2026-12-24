import assert from 'node:assert/strict';
import test from 'node:test';
import course from '../src/courses/digital-image-signal-compression/course.js';
import {
  cosineForward, cosineInverse, decodeReferences, exactRepresentations,
  haarForward, haarInverse, sampleSignals, signalTransform, symbolSequences,
} from '../src/courses/digital-image-signal-compression/labs/representations.js';
import {
  compressImage, decodeImage, imageNames, imageSize, makeImage, pointSourceAperture, quantisationSteps, zigzag,
} from '../src/courses/digital-image-signal-compression/labs/image-model.js';
import {
  blockStep, byteEntropy, chunkSchedule, clickSignal, clickStart, codeGreyBlock, decodeInterval, entropy, filterRows, huffmanCode, imageBlock,
  nestedIntervals, occupancy, pathTimes, predictionErrors, predictionLoop, quantise, rowFilters, scanPoints, shortestCode, unfilterRows, warmingRecord, windowCoding,
} from '../src/courses/digital-image-signal-compression/labs/codec-models.js';
import { subsample, toColour, toPlanes } from '../src/courses/digital-image-signal-compression/labs/colour-model.js';
import { measurementAudit, motionEstimate } from '../src/courses/digital-image-signal-compression/labs/signal-model.js';

const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`);

test('exact encodings conserve samples for runs, repeated pairs and literal-heavy streams', () => {
  for (const sequence of [...Object.values(symbolSequences), 'A'.repeat(300), '']) {
    const result = exactRepresentations(sequence);
    assert.equal(result.runs.map(run => run.symbol.repeat(run.count)).join(''), sequence);
    assert.equal(decodeReferences(result.tokens), sequence);
    assert.equal(result.referenceBits, result.tokens.length * 9);
  }
  const runs = exactRepresentations(symbolSequences['Long runs']);
  assert.equal(runs.rawBits, 256);
  assert.equal(runs.fixedBits, 64);
  assert.equal(runs.runBits, 32);
  assert.equal(runs.prefixBits.length, 48);
  assert.equal(runs.referenceBits, 36);
  const skew = exactRepresentations(symbolSequences['Skewed symbols']);
  assert.equal(skew.fixedBits, 64);
  assert.equal(skew.prefixBits.length, 55);
  assert.ok(exactRepresentations(symbolSequences['Alternating pair']).referenceBits < 256);
});

test('orthonormal transforms round-trip and the fixed-order energy matches reference cases', () => {
  const flat = cosineForward(Array(8).fill(5));
  closeTo(flat[0], 5 * Math.sqrt(8));
  flat.slice(1).forEach(value => closeTo(value, 0));
  const two = haarForward([6, 2]);
  closeTo(two[0] ** 2, 32);
  closeTo(two[1] ** 2, 8);
  for (const signal of Object.values(sampleSignals)) {
    for (const restored of [cosineInverse(cosineForward(signal)), haarInverse(haarForward(signal))]) {
      restored.forEach((value, i) => closeTo(value, signal[i]));
    }
    for (const transform of ['Cosine transform', 'Haar wavelet']) {
      for (let keep = 1; keep <= 8; keep++) {
        const result = signalTransform(signal, transform, keep);
        const originalEnergy = signal.reduce((sum, value) => sum + value ** 2, 0);
        closeTo(signal.length * result.rmse ** 2, originalEnergy * (1 - result.energyShare));
      }
    }
  }
});

test('the stored image bytes are complete, countable and independently decodable', () => {
  const flat = Array(imageSize ** 2).fill(128);
  const packed = compressImage(flat, 2);
  assert.equal(packed.bytes.length, 14, 'four header bytes and five zero runs');
  assert.deepEqual(decodeImage(packed.bytes), flat);
  assert.equal(packed.psnr, null);
  assert.throws(() => decodeImage(packed.bytes.slice(0, -1)), /Invalid zero run/);
  assert.throws(() => decodeImage(Uint8Array.from([...packed.bytes, 3])), /Trailing image data/);
  assert.throws(() => decodeImage(Uint8Array.from([31, 32, 1, 2])), /Invalid image header/);
  assert.throws(() => decodeImage(Uint8Array.from([32, 32, 1, 2, 128])), /Invalid coefficient/);
  for (const image of imageNames) {
    const original = makeImage(image);
    for (const mode of ['Cosine blocks', 'Haar blocks']) {
      for (const step of quantisationSteps) {
        const result = compressImage(original, step, mode);
        assert.equal(result.bpp, 8 * result.bytes.length / original.length);
        assert.deepEqual(result.pixels, decodeImage(result.bytes));
        assert.ok(result.pixels.every(value => Number.isInteger(value) && value >= 0 && value <= 255));
        assert.ok(Number.isFinite(result.psnr) || result.psnr === null);
        const expectedMse = result.pixels.reduce((sum, value, i) => sum + (original[i] - value) ** 2, 0) / original.length;
        assert.equal(result.mse, expectedMse);
      }
    }
  }
});

test('motion search includes both endpoints and retains an occlusion residual', () => {
  for (let shift = -4; shift <= 4; shift++) {
    const correct = motionEstimate(shift, shift, false);
    assert.deepEqual(correct.best, { shift, score: 0 });
    assert.equal(correct.candidateScore, 0);
    assert.ok(motionEstimate(shift, shift, true).candidateScore > 0);
  }
});

test('high global fidelity can conceal bias in a faint point-source aperture', () => {
  const original = makeImage('Faint point source');
  const decoded = compressImage(original, 20, 'Cosine blocks');
  assert.equal(pointSourceAperture(original), 158);
  assert.equal(pointSourceAperture(decoded.pixels), 115);
  assert.equal(decoded.mse, 1.5693359375);
  closeTo(decoded.psnr, 46.17364440744378);
  assert.ok(pointSourceAperture(decoded.pixels) / pointSourceAperture(original) < 0.75);
});

test('temperature rounding respects its error bound yet can change an alarm', () => {
  const exact = measurementAudit(1, 216);
  assert.deepEqual(exact.original, exact.reconstructed);
  assert.equal(exact.changedFlags, 0);
  const rounded = measurementAudit(10, 216);
  assert.equal(rounded.maxError, 0.5);
  assert.equal(rounded.changedFlags, 2);
  assert.equal(rounded.actualFlags[4], false);
  assert.equal(rounded.decodedFlags[4], true);
  for (let step = 1; step <= 10; step++) {
    const result = measurementAudit(step, 216);
    assert.ok(result.maxError <= step / 20);
    assert.ok(result.maxSlopeChange <= 2 * result.maxError);
  }
});

test('every unit has an orientation, scored review and sourced practice', () => {
  for (const unit of course.curriculum.flatMap(group => group.units)) {
    assert.ok(unit.assessment.questions.length);
    assert.ok(unit.lessons[0].intro && !unit.lessons[0].questions.length);
    assert.ok(unit.lessons[1].prerequisites.includes(unit.lessons[0].id));
    assert.ok(unit.lessons.every(lesson => lesson.sources.length));
    assert.ok(unit.lessons.slice(1).every(lesson => lesson.questions.length));
  }
});

test('Huffman codes stay decodable and within one bit of the entropy', () => {
  const shared = huffmanCode({ A: 4, B: 2, C: 1, D: 1 });
  assert.deepEqual(shared.codes, { A: '0', B: '10', C: '110', D: '111' });
  closeTo(shared.mean, 1.75);
  closeTo(shared.entropy, 1.75);
  closeTo(entropy([1, 0]), 0);
  for (const weights of [{ A: 1, B: 1, C: 1, D: 16 }, { A: 16, B: 16, C: 16, D: 16 }, { A: 7, B: 1, C: 9, D: 3 }]) {
    const { codes, mean, entropy: bound } = huffmanCode(weights);
    const words = Object.values(codes);
    closeTo(words.reduce((sum, word) => sum + 2 ** -word.length, 0), 1);
    for (const word of words) assert.ok(words.every(other => other === word || !other.startsWith(word)));
    assert.ok(mean >= bound - 1e-9 && mean < bound + 1);
  }
});

test('interval codes keep every continuation in the final interval and read back', () => {
  const steps = nestedIntervals('AB', 0.75);
  assert.deepEqual([steps.at(-1).low, steps.at(-1).high], [0.5625, 0.75]);
  const digits = (message, share) => { const { low, high } = nestedIntervals(message, share).at(-1); return shortestCode(low, high).bits; };
  assert.deepEqual(shortestCode(0.5625, 0.75), { bits: '101', value: 0.625 });
  assert.deepEqual([0.05, 0.25, 0.5, 0.75, 0.95].map(share => digits('AAAA', share).length), [18, 8, 4, 2, 1]);
  assert.deepEqual(['AA', 'AB', 'BA', 'BB', 'ABA', 'BBBB'].map(message => digits(message, 0.75)), ['0', '101', '110', '1111', '1001', '11111111']);
  assert.deepEqual([nestedIntervals('BA', 0.75).at(-1).low, nestedIntervals('BA', 0.75).at(-1).high], [0.75, 0.9375]);
  for (const share of Array.from({ length: 19 }, (_, k) => (k + 1) / 20)) {
    for (const message of ['AB', 'BA', 'AAAA', 'ABA', 'BBBB']) {
      const { low, high } = nestedIntervals(message, share).at(-1);
      const { bits, value } = shortestCode(low, high);
      assert.ok(value >= low - 1e-12 && value + 2 ** -bits.length <= high + 1e-12);
      assert.ok(bits.length >= -Math.log2(high - low) - 1e-9 && bits.length < 2 - Math.log2(high - low));
      assert.equal(parseInt(bits, 2) / 2 ** bits.length, value);
      assert.equal(decodeInterval(value, share, message.length), message);
    }
  }
});

test('closed-loop prediction bounds the error that an open loop accumulates', () => {
  for (let step = 1; step <= 8; step++) assert.ok(predictionLoop(warmingRecord, { step }).maxError <= step / 2);
  assert.equal(predictionLoop(warmingRecord, { step: 4, closed: false }).maxError, 13);
  assert.equal(predictionLoop(warmingRecord, { damaged: 2 }).errors.filter(Boolean).length, 10);
  assert.deepEqual(predictionLoop(warmingRecord, { damaged: 2, restart: 4 }).errors.map(Boolean).slice(0, 6), [false, false, true, true, false, false]);
});

test('scalar quantiser keeps its bound until the levels run out', () => {
  assert.deepEqual(quantise(-11, 6), { index: -2, decoded: -12, error: -1, saturated: false });
  assert.equal(quantise(17, 8).decoded, 16);
  for (let step = 2; step <= 20; step++) for (let value = -60; value <= 60; value++) assert.ok(Math.abs(quantise(value, step).error) <= step / 2);
  assert.deepEqual(quantise(60, 10, 40), { index: 4, decoded: 40, error: -20, saturated: true });
});

test('grey block stages match the flat worked example and keep the scan order', () => {
  const flat = codeGreyBlock(Array(64).fill(140), 20);
  closeTo(flat.coefficients[0], 96);
  assert.equal(flat.indices[0], 5);
  assert.equal(flat.kept, 1);
  assert.ok(flat.decoded.every(value => value === 141));
  assert.equal(blockStep(7, 7, 20), 90);
  assert.deepEqual(zigzag.slice(0, 6), [0, 1, 8, 16, 9, 2]);
  assert.deepEqual([...zigzag].sort((a, b) => a - b), Array.from({ length: 64 }, (_, k) => k));
  const block = imageBlock('Edge across blocks', 8, 8);
  assert.ok(codeGreyBlock(block, 0.01).maxError === 0);
});

test('row filters reverse exactly and help the pictures with structure', () => {
  for (const name of imageNames) {
    const pixels = makeImage(name);
    const rows = Array.from({ length: 32 }, (_, r) => pixels.slice(32 * r, 32 * r + 32));
    for (const filter of Object.keys(rowFilters)) {
      const filtered = filterRows(rows, filter);
      assert.ok(filtered.flat().every(value => value >= 0 && value < 256));
      assert.deepEqual(unfilterRows(filtered, filter), rows);
      if (filter !== 'none') assert.ok(byteEntropy(filtered) < byteEntropy(rows));
    }
  }
});

test('prediction errors keep their true sign and wrap only in the stored byte', () => {
  const rowsOf = name => { const pixels = makeImage(name); return Array.from({ length: 32 }, (_, r) => pixels.slice(32 * r, 32 * r + 32)); };
  const edge = rowsOf('Edge across blocks');
  const [left, above] = ['left', 'above'].map(filter => predictionErrors(edge, filter));
  assert.equal(left.flat().filter(value => value === 170).length, 32);
  assert.equal(above.flat().filter(value => value === -170).length, 8);
  assert.deepEqual(filterRows(edge, 'above')[1].slice(10, 13), [0, 86, 0]);
  for (const name of [...imageNames, 'Gentle slope']) for (const filter of Object.keys(rowFilters)) {
    const errors = predictionErrors(rowsOf(name), filter).flat();
    assert.ok(errors.every(value => value >= -255 && value <= 255));
    assert.deepEqual(filterRows(rowsOf(name), filter).flat(), errors.map(value => (value + 256) % 256));
  }
  assert.equal(new Set(makeImage('Smooth gradient')).size, 212);
  assert.equal(predictionErrors(rowsOf('Smooth gradient'), 'left').flat().filter(value => value === 4).length, 992);
  const bits = Object.fromEntries(Object.keys(rowFilters).map(filter => [filter, byteEntropy(filterRows(rowsOf('Fine detail'), filter))]));
  closeTo(bits.left, bits.above);
  for (const other of ['none', 'average', 'paeth']) assert.ok(bits[other] > bits.left);
});

test('a gentle slope shows blocking at a coarse step and only two settings meet the lesson limits', () => {
  const { pixels } = compressImage(makeImage('Gentle slope'), 64);
  assert.deepEqual(pixels.slice(16 * 32, 17 * 32), [96, 104, 120, 128].flatMap(value => Array(8).fill(value)));
  const detail = makeImage('Fine detail');
  const meets = ['Cosine blocks', 'Haar blocks'].flatMap(mode => quantisationSteps.map(step => ({ mode, step, ...compressImage(detail, step, mode) })))
    .filter(({ bytes, maxError }) => bytes.length <= 400 && maxError <= 10);
  assert.deepEqual(meets.map(({ mode, step, bytes, maxError }) => [mode, step, bytes.length, maxError]), [['Haar blocks', 20, 372, 10], ['Haar blocks', 28, 308, 9]]);
});

test('long windows carry the click error into the quiet part and short ones lose the hum', () => {
  const [w8, w16, w64] = [8, 16, 64].map(size => windowCoding(clickSignal, size, 20));
  assert.ok(w64.early > 10 * w16.early && w8.early > w16.early);
  assert.equal(clickStart - w16.windowStart, 12);
  assert.equal(w64.windowStart, 0);
  for (const size of [8, 16, 32, 64]) assert.ok(windowCoding(clickSignal, size, 0.001).maxError < 0.01);
});

test('grid cells bound the shift and separate the kinds from five splits on', () => {
  for (let depth = 1; depth <= 6; depth++) {
    const { cell, maxShift, mixed, levels, treeBits } = occupancy(scanPoints, depth);
    assert.ok(maxShift <= cell / Math.SQRT2 + 1e-9);
    assert.equal(mixed > 0, depth < 5);
    assert.equal(treeBits, 4 * levels.slice(0, -1).reduce((sum, level) => sum + level.cells.length, 0));
  }
});

test('transfer times match the worked example and overlap never slows the path', () => {
  const slow = pathTimes({ size: 120, link: 60, ratio: 4, encode: 150, decode: 300 });
  closeTo(slow.raw, 2);
  closeTo(slow.serial, 1.7);
  closeTo(pathTimes({ size: 120, link: 120, ratio: 4, encode: 150, decode: 300 }).serial, 1.45);
  closeTo(chunkSchedule(slow.stages, 1)[0][2].end, slow.serial);
  const schedule = chunkSchedule(slow.stages, 8);
  assert.ok(schedule.at(-1)[2].end < slow.serial && schedule.at(-1)[2].end >= Math.max(...slow.stages));
  for (const [k, chunk] of schedule.entries()) for (let stage = 0; stage < 3; stage++) {
    if (stage) assert.ok(chunk[stage].start >= chunk[stage - 1].end - 1e-12);
    if (k) assert.ok(chunk[stage].start >= schedule[k - 1][stage].end - 1e-12);
  }
});

test('halved colour planes store half the numbers and leave grey pictures alone', () => {
  const grey = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, k) => Array(3).fill(20 * r + 5 * k)));
  const { decoded, stored } = subsample(grey);
  assert.deepEqual(decoded, grey);
  assert.equal(stored, 24);
  for (const colour of [[205, 60, 50], [0, 255, 0], [95, 130, 150]]) assert.deepEqual(toColour(toPlanes(colour)), colour);
});
