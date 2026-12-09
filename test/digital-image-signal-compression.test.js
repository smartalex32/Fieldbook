import assert from 'node:assert/strict';
import test from 'node:test';
import course from '../src/courses/digital-image-signal-compression/course.js';
import {
  cosineForward, cosineInverse, decodeReferences, exactRepresentations,
  haarForward, haarInverse, sampleSignals, signalTransform, symbolSequences,
} from '../src/courses/digital-image-signal-compression/labs/representations.js';
import {
  compressImage, decodeImage, imageNames, imageSize, makeImage, pointSourceAperture, quantisationSteps,
} from '../src/courses/digital-image-signal-compression/labs/image-model.js';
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
  assert.equal(runs.runBits, 64);
  assert.equal(runs.prefixBits.length, 72);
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
