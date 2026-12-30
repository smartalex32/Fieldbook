import assert from 'node:assert/strict';
import test from 'node:test';
import course from '../src/courses/fluid-dynamics-computational-fluid-dynamics/course.js';
import { balance, dispersion, flap, nozzle, probeTrace, refinement } from '../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/comparison-models.js';

test('each flow diagram follows an existing heading and each lesson has at least two', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const ids = [];
  for (const lesson of lessons) {
    const titles = lesson.concepts.map(concept => concept.title);
    const entries = [[lesson.figureAfter, lesson.figureId], ...Object.entries(lesson.conceptFigures)];
    assert.ok(entries.length >= 2);
    for (const [heading, id] of entries) {
      assert.ok(titles.includes(heading), heading);
      ids.push(...[id].flat());
    }
  }
  assert.equal(ids.length, 80);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(lessons.filter(lesson => lesson.lab).length, 16);
});

test('the slot keeps the same volume flow and a correction balances both sides of one face', () => {
  for (let area = 500; area <= 2000; area += 50) {
    assert.ok(Math.abs(area * nozzle(area).speed - 600) < 1e-10);
  }
  for (let i = 8; i <= 16; i++) {
    const { outlet, correction } = balance(i/100);
    assert.ok(Math.abs(outlet + correction - 0.12) < 1e-12);
    assert.equal(Math.sign(correction), Math.sign(12-i));
  }
});

test('spreading conserves tracer and leaves the peak centred at five metres', () => {
  for (let i = 1; i <= 8; i++) {
    const { centre, sigma, density } = dispersion(i/200);
    assert.equal(centre, 5);
    let mass = 0, variance = 0;
    for (let j = -1000; j <= 1000; j++) {
      const dx = j/100;
      const portion = density(5+dx)/100;
      mass += portion;
      variance += portion * dx * dx;
    }
    assert.ok(Math.abs(mass - 1) < 1e-10);
    assert.ok(Math.abs(variance - i/5) < 1e-10);
    assert.ok(Math.abs(sigma * sigma - variance) < 1e-10);
  }
});

test('refinement counts bytes separately from work and the static flap stays clear', () => {
  assert.deepEqual([1,2,4].map(r => refinement(r).megabytes), [80,640,5120]);
  assert.deepEqual([1,2,4].map(r => refinement(r).updates), [1,16,256]);
  assert.deepEqual([200,400,800,1000].map(k => flap(k).clearance), [10,15,17.5,18]);
});

test('both upper-surface observations retain their signed coefficient and experimental conditions', () => {
  const lesson = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons))
    .find(item => item.conceptFigures['Match the conditions before reading the comparison'] === 'chord-mark');
  const example = lesson.examples.find(item => item.title.includes('10°'));
  assert.match(example.text, /CP_Gregory_expdata\.dat.*alpha=10/);
  assert.match(example.text, /0\.00873362 it is −5\.24068/);
  assert.match(example.text, /0\.515284 it is −0\.543461/);
  assert.match(example.text, /6 million and 2\.88 million/);
});

test('the fixed probe first reaches a tenth of peak, then peaks before the mean time', () => {
  const { first, peak, mean, concentration } = probeTrace();
  assert.ok(Math.abs(concentration(first) / concentration(peak) - 0.1) < 1e-10);
  assert.ok(first < peak && peak < mean);
  assert.equal(peak.toFixed(1), '19.8');
  assert.equal(mean.toFixed(1), '20.3');
  assert.ok(concentration(peak) > Math.max(concentration(peak - .01), concentration(peak + .01)));
  let total = 0, moment = 0;
  for (let i = 1; i <= 6000; i++) {
    const t = i / 100;
    const c = concentration(t);
    total += c;
    moment += c * t;
  }
  assert.ok(Math.abs(moment / total - mean) < 1e-7);
});
