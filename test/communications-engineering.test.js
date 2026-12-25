import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/communications-engineering/course.js';
import { evenLevels, linkBudget, rateBounds, reportTiming } from '../src/courses/communications-engineering/labs/budget-models.js';
import { burstTrial, convolve, crcEncode, crcRemainder, decodeHamming, encodeHamming, viterbi } from '../src/courses/communications-engineering/labs/coding-model.js';
import { analyticBer, bpskBer, constellationTrial } from '../src/courses/communications-engineering/labs/decision-models.js';
import { binaryChannel, entropy } from '../src/courses/communications-engineering/labs/information-model.js';
import { multipathTrial, toneGain } from '../src/courses/communications-engineering/labs/multipath-model.js';
import { matchScores, pilotRotation, preamble, preambleStart, receivedTrace } from '../src/courses/communications-engineering/labs/receiver-models.js';
import { chipPatterns, despread, toneOverlap, twoStreams } from '../src/courses/communications-engineering/labs/sharing-models.js';
import { capture, chanceOfNoFailures, stationPower, zeroFailureBound } from '../src/courses/communications-engineering/labs/system-models.js';
import { analogState, eyeModel, raisedCosine, waveforms } from '../src/courses/communications-engineering/labs/waveform-models.js';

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
  // The worked example names the parity each check needs, which must match the encoder.
  const { text } = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons)).find(lesson => lesson.id === 'hamming-block-codes').examples[0];
  assert.match(text, /even checks on positions 1,3,5,7 and 4,5,6,7 need parity 0\. The check on 2,3,6,7 needs parity 1\. The word is 0110011\./);
  assert.deepEqual([1, 2, 4].map(position => encodeHamming(data)[position - 1]), [0, 1, 0]);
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

test('report timing, entropy and evenly spaced levels match hand calculations', () => {
  const { frameBits, airtimeS, duty, offeredRate } = reportTiming({ payloadBits: 192, overheadBits: 64, lineRate: 1000, intervalS: 60 });
  assert.equal(frameBits, 256);
  approximately(airtimeS, 0.256);
  approximately(duty, 0.256 / 60);
  approximately(offeredRate, 3.2);
  for (const count of [2, 4, 8, 16]) {
    const levels = evenLevels(count);
    approximately(levels.reduce((sum, level) => sum + level ** 2, 0) / count, 1);
    approximately(levels.reduce((sum, level) => sum + level, 0), 0);
  }
  approximately(entropy([1 / 2, 1 / 4, 1 / 8, 1 / 8]), 1.75);
  assert.equal(entropy([1, 0]), 0);
  const { before, after, removed } = binaryChannel({ pRise: 0.5, flip: 0.125 });
  approximately(before, 1);
  approximately(after, 0.543564443, 1e-8);
  // The uncertainty before is always split between what is learned and what is left.
  for (const rise of [0.05, 0.5, 0.95]) for (const flip of [0, 0.125, 0.5]) {
    const at = binaryChannel({ pRise: rise, flip });
    approximately(at.after + at.removed, at.before);
    if (flip === 0.5) approximately(at.removed, 0);
    if (flip === 0) approximately(at.after, 0);
  }
  assert.ok(removed > 0);
});

test('the cyclic redundancy check misses exactly the multiples of its generator', () => {
  assert.equal(crcEncode([1, 1, 0, 1]).join(''), '1101001');
  const words = Array.from({ length: 16 }, (_, k) => crcEncode([8, 4, 2, 1].map(mask => Number(Boolean(k & mask)))).join(''));
  for (let k = 0; k < 128; k++) {
    const word = k.toString(2).padStart(7, '0');
    assert.equal(crcRemainder([...word].map(Number)).every(bit => bit === 0), words.includes(word), word);
  }
});

test('the Viterbi decoder agrees with a search of every message', () => {
  assert.equal(convolve([1, 1, 0]).flat().join(''), '111001');
  for (let k = 0; k < 64; k++) {
    const bits = [...k.toString(2).padStart(6, '0')].map(Number);
    const pairs = [bits.slice(0, 2), bits.slice(2, 4), bits.slice(4)];
    const costs = [[0, 0], [0, 1], [1, 0], [1, 1]].map(data => convolve([...data, 0]).flat().filter((bit, j) => bit !== bits[j]).length);
    const decoded = viterbi(pairs);
    assert.equal(decoded.cost, Math.min(...costs));
    assert.equal(decoded.unique, costs.filter(cost => cost === decoded.cost).length === 1);
    assert.equal(costs[2 * decoded.data[0] + decoded.data[1]], decoded.cost);
  }
  const example = viterbi([[1, 1], [0, 0], [0, 0]]);
  assert.deepEqual([example.data, example.cost, example.unique], [[1, 0, 0], 1, true]);
});

test('the known pattern is found until noise and an echo win', () => {
  const clean = matchScores(receivedTrace({}));
  assert.equal(clean.best, preambleStart);
  assert.equal(clean.scores[preambleStart], preamble.length);
  assert.ok(clean.scores.every((score, k) => k === preambleStart || score <= 0));
  assert.equal(matchScores(receivedTrace({ noise: 1.5, echo: 0.9 })).best, preambleStart + 2);
  approximately(toneGain({ tone: 2, delaySamples: 2, echoGain: 0.5 }).size, 0.5);
  // The correction must bring the total back to size 1 at angle 0.
  approximately(toneGain({ tone: 1, delaySamples: 2, echoGain: 1 }).phase, -45);
  assert.equal(toneGain({ tone: 2, delaySamples: 2, echoGain: 1 }).phase, null);
  for (let tone = 0; tone < 8; tone++) {
    const { size, phase } = toneGain({ tone, delaySamples: 3, echoGain: 0.7 });
    const [i, q] = multipathTrial({ delaySamples: 3, echoGain: 0.7, prefixSamples: 5 }).referenceTones[tone];
    approximately(i, size * Math.cos(phase * Math.PI / 180));
    approximately(q, size * Math.sin(phase * Math.PI / 180));
  }
  const { referenceTones } = multipathTrial({ delaySamples: 3, echoGain: 0.7, prefixSamples: 5 });
  referenceTones.forEach((pair, tone) => approximately(Math.hypot(...pair), toneGain({ tone, delaySamples: 3, echoGain: 0.7 }).size));
});

test('pilots hide whole turns', () => {
  approximately(pilotRotation({ offsetHz: 125, spacingMs: 2 }).estimateHz, 125);
  approximately(pilotRotation({ offsetHz: 300, spacingMs: 2 }).estimateHz, -200);
  approximately(pilotRotation({ offsetHz: 300, spacingMs: 1.5 }).estimateHz, 300);
  for (let offsetHz = -600; offsetHz <= 600; offsetHz += 25) {
    const { estimateHz, repeatHz } = pilotRotation({ offsetHz, spacingMs: 2 });
    const turnsMissed = (offsetHz - estimateHz) / repeatHz;
    approximately(turnsMissed, Math.round(turnsMissed));
    if (!pilotRotation({ offsetHz, spacingMs: 2 }).half) assert.equal(pilotRotation({ offsetHz, spacingMs: 2 }).turnsMissed, Math.abs(Math.round(turnsMissed)));
  }
  // Half a turn fits either sign, so neither sign may be called right.
  for (const [offsetHz, half] of [[250, true], [-250, true], [225, false], [-275, false]]) assert.equal(pilotRotation({ offsetHz, spacingMs: 2 }).half, half);
  assert.equal(pilotRotation({ offsetHz: 600, spacingMs: 4 }).turnsMissed, 2);
});

test('patterns, tones and antennas separate only under their own conditions', () => {
  assert.equal(chipPatterns.a.reduce((sum, chip, k) => sum + chip * chipPatterns.b[k], 0), 0);
  for (const strength of [0, 1, 4]) assert.equal(despread({ strength, early: 0 }).score, 1);
  approximately(despread({ strength: 3, early: 1 }).score, -0.5);
  approximately(toneOverlap(0).size, 1);
  approximately(toneOverlap(0.5).size, 2 / Math.PI);
  for (const turns of [1, 2, 3]) approximately(toneOverlap(turns).size, 0);
  approximately(twoStreams({ angle: 90, noise: 0.2 }).error[0], 0.2);
  approximately(twoStreams({ angle: 90, noise: 0.2 }).error[1], 0.2);
  assert.equal(twoStreams({ angle: 0, noise: 0.2 }).solvable, false);
  const { rows: [[a, b], [p, q]], error } = twoStreams({ angle: 30, noise: 0.1 });
  approximately(error[0], 0.1 * Math.hypot(b, q) / Math.abs(a * q - b * p));
  for (let angle = 10; angle <= 90; angle += 10) {
    const { growth } = twoStreams({ angle, noise: 0 });
    approximately(growth, Math.max(...twoStreams({ angle, noise: 0.3 }).error) / 0.3);
  }
  approximately(twoStreams({ angle: 90, noise: 0 }).growth, 1);
  approximately(twoStreams({ angle: 60, noise: 0 }).growth, 1.3822747927);
});

test('capture, station energy and trial evidence match the lesson values', () => {
  const folded = capture({ level: 0.8, toneKHz: 7, rateKHz: 8 });
  approximately(folded.seenKHz, 1);
  assert.equal(folded.aliased, true);
  const edge = capture({ level: 1, toneKHz: 4, rateKHz: 8 });
  assert.deepEqual([edge.onLimit, edge.aliased, edge.clipped], [true, false, 0]);
  assert.equal(capture({ level: 1, toneKHz: 3.5, rateKHz: 8 }).onLimit, false);
  assert.equal(folded.clipped, 0);
  folded.samples.forEach(({ t, value }) => approximately(value, 0.8 * Math.cos(2 * Math.PI * t)));
  const loud = capture({ level: 2, toneKHz: 1, rateKHz: 8 });
  assert.ok(loud.clipped > 0 && loud.samples.every(({ value }) => Math.abs(value) <= 1));

  approximately(stationPower({ intervalS: 60, listenS: 1, confirmed: false }).parts.transmit, 0.512);
  approximately(stationPower({ intervalS: 60, listenS: 1, confirmed: true }).parts.transmit, 0.5632);
  approximately(stationPower({ intervalS: 120, listenS: 1, confirmed: false }).parts.transmit, 0.256);
  for (const confirmed of [true, false]) {
    const { parts, total } = stationPower({ intervalS: 900, listenS: 2, confirmed });
    approximately(parts.transmit + parts.listen + parts.sensing + parts.sleep, total);
  }
  approximately(zeroFailureBound(1000), 0.00299, 1e-5);
  for (const trials of [10, 300, 3000]) approximately(chanceOfNoFailures(trials, zeroFailureBound(trials)), 0.05);
});

test('analogue modulation moves only its own property', () => {
  for (const timeMs of [0, 0.7, 1.3, 2.9]) {
    approximately(analogState({ mode: 'AM', strength: 0.5, timeMs }).frequency, 4);
    for (const mode of ['FM', 'PM']) approximately(analogState({ mode, strength: 0.5, timeMs }).envelope, 1);
  }
});
