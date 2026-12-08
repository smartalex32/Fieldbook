import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/communications-engineering/course.js';
import { linkBudget, rateBounds } from '../src/courses/communications-engineering/labs/budget-models.js';
import { burstTrial, decodeHamming, encodeHamming } from '../src/courses/communications-engineering/labs/coding-model.js';
import { analyticBer, bpskBer, constellationTrial } from '../src/courses/communications-engineering/labs/decision-models.js';
import { multipathTrial } from '../src/courses/communications-engineering/labs/multipath-model.js';
import { eyeModel, raisedCosine, waveforms } from '../src/courses/communications-engineering/labs/waveform-models.js';

const approximately = (actual, expected, tolerance = 1e-8) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'Expected ' + actual + ' within ' + tolerance + ' of ' + expected);
};

test('communications plan and manifest agree on ordered lessons, preparation, media and reviews', async () => {
  indexCatalog([course]);
  const plan = await readFile(new URL('../docs/communications-engineering-course-plan.md', import.meta.url), 'utf8');
  const [afterHeading] = plan.split('## Outline\n').slice(1);
  const [outline] = afterHeading.split('## Labs');
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const rows = [...outline.matchAll(/^\| ([a-z]+(?:-[a-z]+)*) \| (.+?) \| (.+?) \| (.+?) \/ (\d+) \|$/gm)];
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.deepEqual(rows.map(row => row[1]), lessons.map(lesson => lesson.id));
  assert.equal(course.overview.prerequisites.some(item => item.courseId), false);
  assert.deepEqual(new Set(lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));

  for (const [index, [, id, treatment, preparation, media, minutes]] of rows.entries()) {
    const lesson = lessons[index];
    assert.equal(lesson.minutes, Number(minutes), id);
    assert.deepEqual(lesson.prerequisites ?? [], preparation === 'Entry' ? [] : preparation.split(', '), id);
    assert.equal(Boolean(lesson.intro), /· (Intro|Bridge):/.test(treatment), id);
    assert.equal(lesson.illustration, media.includes('F'), id);
    assert.equal(lesson.lab, media.match(/L ([a-z-]+)/)?.[1], id);
    assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')), id);
    if (lesson.lab) assert.ok(lesson.labPrompt, id);
    if (!lesson.intro) assert.ok(lesson.examples.length && lesson.questions.length >= 2, id);
  }
  for (const unit of units) {
    assert.equal(unit.lessons[0].intro, true);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(unit.lessons[0].id));
    assert.ok(outline.includes('Review `' + unit.assessment.id + '`'));
    assert.ok(unit.assessment.questions.every(item => unit.lessons.some(lesson => lesson.id === item.lessonId)));
  }
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const destinations = [...coverage.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);
  assert.ok(destinations.length >= 20 && destinations.every(id => lessons.some(lesson => lesson.id === id)));
  assert.ok(course.capstone.questions.length >= 4 && course.capstone.criteria.length >= 4);
});

test('power and capacity budgets match independent free-space, thermal and rate references', () => {
  const input = { distanceKm: 1, excessLossDb: 20, bandwidthKHz: 12.5 };
  const nominal = linkBudget(input);
  approximately(nominal.pathLossDb, 91.67620510321234);
  approximately(nominal.noiseDbm, -127.00608706414755);
  approximately(nominal.marginDb, 9.32988196093521);
  approximately(linkBudget({ ...input, excessLossDb: 32 }).marginDb, -2.67011803906479);
  approximately(linkBudget({ ...input, distanceKm: 2 }).pathLossDb - nominal.pathLossDb, 6.020599913279624);
  approximately(linkBudget({ ...input, bandwidthKHz: 25 }).noiseDbm - nominal.noiseDbm, 3.010299956639812);

  const narrow = rateBounds({ bandwidthKHz: 12.5, snrDb: 6, levels: 2 });
  const widerAlphabet = rateBounds({ bandwidthKHz: 12.5, snrDb: 6, levels: 4 });
  assert.equal(narrow.nyquistKbps, 25);
  assert.equal(widerAlphabet.nyquistKbps, 50);
  approximately(narrow.capacityKbps, 28.95570224532825);
  assert.equal(widerAlphabet.capacityKbps, narrow.capacityKbps);
  assert.equal(rateBounds({ bandwidthKHz: 12.5, snrDb: 0, levels: 4 }).capacityKbps, 12.5);
});

test('digital and analogue waveforms expose the intended carrier changes', () => {
  const zero = mode => waveforms({ mode, strength: 0 }).map(point => point.value);
  assert.deepEqual(zero('AM'), zero('FM'));
  assert.deepEqual(zero('PM'), zero('AM'));

  const bpsk = waveforms({ mode: 'BPSK', strength: 0.5 });
  approximately(bpsk[0].value, -1);
  approximately(bpsk[120].value, 1);
  assert.deepEqual([0, 120, 240, 360].map(index => bpsk[index].reference), [-1, 1, 1, -1]);

  const fsk = waveforms({ mode: 'FSK', strength: 0.5 });
  approximately(fsk[120].value, 1);
  approximately(fsk[132].value, -1);
  approximately(fsk[20].value, -1);
});

test('seeded decisions respect constellation energy, labels and coherent BPSK reference probabilities', () => {
  approximately(bpskBer(0), 0.07864960352514258);
  approximately(bpskBer(6), 0.002388290780932807, 1e-10);
  approximately(bpskBer(10), 0.00000387210821552, 1e-11);
  approximately(analyticBer('QPSK', 6), 0.002388290780932807, 1e-10);
  approximately(analyticBer('16-QAM', 10), 0.00175415061789273, 1e-10);
  const binary = constellationTrial({ mode: 'BPSK', ebN0Db: 0 });
  approximately(binary.noiseDeviation ** 2, 0.5);
  assert.equal(binary.bitErrors, binary.symbolErrors);
  assert.equal(binary.bitCount, 2048);
  assert.equal(binary.bitErrors, binary.samples.filter(point => point.error).length);
  assert.ok(Math.abs(binary.ber - bpskBer(0)) < 0.02);
  assert.deepEqual(constellationTrial({ mode: 'BPSK', ebN0Db: 0 }), binary);
  assert.equal(constellationTrial({ mode: 'BPSK', ebN0Db: 10 }).bitErrors, 0);

  for (const [mode, bits, minimum] of [['BPSK', 1, 2], ['QPSK', 2, Math.SQRT2], ['16-QAM', 4, 2 / Math.sqrt(10)]]) {
    const { ideal, bitCount, symbolCount } = constellationTrial({ mode, ebN0Db: 6 });
    approximately(ideal.reduce((sum, point) => sum + point.i ** 2 + point.q ** 2, 0) / ideal.length, 1);
    assert.equal(bitCount, symbolCount * bits);
    for (const point of ideal) {
      const neighbors = ideal.filter(other => other !== point);
      const distances = neighbors.map(other => Math.hypot(point.i - other.i, point.q - other.q));
      approximately(Math.min(...distances), minimum);
      neighbors.filter((other, index) => Math.abs(distances[index] - minimum) < 1e-8).forEach(other => {
        assert.equal([...point.bits].filter((bit, index) => bit !== other.bits[index]).length, 1);
      });
    }
  }
});

test('raised-cosine pulse limits and symbol-spaced echo give independently known decision levels', () => {
  approximately(raisedCosine(0, 0.35), 1);
  approximately(raisedCosine(1, 0.35), 0);
  approximately(raisedCosine(0.5, 0), 2 / Math.PI);
  approximately(raisedCosine(0.5, 1), 0.5);
  const centred = eyeModel({ rolloff: 0.35, echoGain: 0, samplePhase: 0 });
  assert.deepEqual([centred.lowestPositive, centred.highestNegative, centred.opening], [1, -1, 2]);
  const echoed = eyeModel({ rolloff: 0.35, echoGain: 0.5, samplePhase: 0 });
  assert.deepEqual([echoed.lowestPositive, echoed.highestNegative, echoed.opening], [0.5, -0.5, 1]);
  const sinc = eyeModel({ rolloff: 0, echoGain: 0, samplePhase: 0.25 });
  approximately(sinc.worstGap, -3.563035, 1e-4);
  const balanced = eyeModel({ rolloff: 0.35, echoGain: 0, samplePhase: 0.25 });
  approximately(balanced.worstGap, 0.5077, 1e-4);
  const symbols = centred.traces.map(trace => trace.symbol);
  const patterns = [...symbols, ...symbols.slice(0, 4)];
  assert.equal(new Set(symbols.map((_, index) => patterns.slice(index, index + 5).join(','))).size, 32);
  const edge = eyeModel({ rolloff: 1, echoGain: 0.9, samplePhase: 0.5 });
  assert.ok(Number.isFinite(edge.opening) && edge.opening < echoed.opening);
});

test('Hamming(7,4) corrects one flip and interleaving changes the measured burst result', () => {
  const data = [1, 0, 1, 1];
  assert.deepEqual(encodeHamming(data), [0, 1, 1, 0, 0, 1, 1]);
  for (let word = 0; word < 16; word++) {
    const payload = [3, 2, 1, 0].map(shift => (word >> shift) & 1);
    const encoded = encodeHamming(payload);
    encoded.forEach((bit, index) => {
      const received = encoded.with(index, bit ^ 1);
      assert.deepEqual(decodeHamming(received), { syndrome: index + 1, payload });
    });
  }
  const contiguous = burstTrial({ startBit: 1, burstLength: 2, interleaved: false });
  assert.deepEqual(contiguous.results[0], { syndrome: 3, payload: [0, 0, 1, 1], payloadErrors: 1 });
  const interleaved = burstTrial({ startBit: 1, burstLength: 2, interleaved: true });
  assert.deepEqual(interleaved.results.map(result => [result.syndrome, result.payloadErrors]), [[1, 0], [1, 0]]);
  const lastPosition = burstTrial({ startBit: 14, burstLength: 6, interleaved: true });
  assert.equal(lastPosition.transmitted.filter((bit, index) => bit !== lastPosition.received[index]).length, 1);
  assert.ok(lastPosition.results.every(result => result.payloadErrors === 0));
});

test('OFDM prefix boundary distinguishes linear receive samples from independent circular convolution', () => {
  const input = { delaySamples: 2, echoGain: 0.5, prefixSamples: 2 };
  const enough = multipathTrial(input);
  assert.deepEqual(enough.received, [1, 0.25, 0.5, 0, 0, 0, 0, 0.5]);
  assert.deepEqual(enough.received, enough.circular);
  approximately(enough.referenceTones[0][0], 1.5);
  approximately(enough.referenceTones[1][0], 1);
  approximately(enough.referenceTones[1][1], -0.5);
  approximately(enough.referenceTones[2][0], 0.5);
  approximately(enough.usefulFraction, 0.8);
  const short = multipathTrial({ ...input, prefixSamples: 1 });
  assert.deepEqual(short.residual, [0.5, 0, 0, 0, 0, 0, 0, 0]);
  approximately(short.actualTones[0][0], 11 / 6);
  const silent = multipathTrial({ ...input, guard: 'zeros' });
  assert.deepEqual(silent.residual, [0, -0.25, 0, 0, 0, 0, 0, 0]);
  approximately(silent.actualTones[0][0], 4 / 3);
  assert.equal(multipathTrial({ delaySamples: 5, echoGain: 0, prefixSamples: 0 }).maxResidual, 0);
  assert.equal(multipathTrial({ delaySamples: 0, echoGain: 1, prefixSamples: 0 }).maxResidual, 0);
});
