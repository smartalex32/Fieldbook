import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/human-computer-interaction/course.js';
import { sources } from '../src/courses/human-computer-interaction/content/sources.js';
import {
  alarmEvents, alarmQueue, contrastRatio, exceedance, forecastDots, freshness,
  handoffErrors, navTrees, pilot, studySummary, susScore, targetModel,
} from '../src/courses/human-computer-interaction/labs/models.js';

const groups = course.curriculum;
const units = groups.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test('UX manifest validates all lessons, assessments and lab links', () => {
  assert.doesNotThrow(() => indexCatalog([course]));
  assert.equal(course.id, 'human-computer-interaction');
  assert.equal(lessons[0].id, 'ux-perception-gestalt-attention');
  assert.deepEqual([groups.length, units.length, lessons.length], [3, 7, 21]);
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 11);
  assert.deepEqual(new Set(lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  assert.ok(units.every(unit => unit.assessment?.questions.length === 2));
  assert.ok(lessons.every(lesson => lesson.outcome && lesson.questions.length && lesson.knowledgeCheck.questions.length));
  assert.ok(course.capstone.task && course.capstone.criteria.length);
});

test('UX plan covers every lesson and each bibliography ID at point of use', () => {
  const plan = readFileSync(new URL('../docs/human-computer-interaction-course-plan.md', import.meta.url), 'utf8');
  const used = new Set();
  for (const lesson of lessons) {
    const ids = lesson.sources.map(({ label, url }) => {
      const [id, citation] = label.split(' · ');
      assert.deepEqual([citation, url], sources[id]);
      used.add(id);
      return id;
    });
    const row = plan.split('\n').find(line => line.startsWith('| `' + lesson.id.slice(3) + '` |'));
    assert.ok(row, 'Missing sequence row for ' + lesson.id);
    assert.equal(row.split('|').at(-2).trim(), ids.join(', '));
  }
  assert.deepEqual(used, new Set(Object.keys(sources)));
  for (const [id, [citation, url]] of Object.entries(sources)) {
    assert.ok(plan.includes(`**${id}** [${citation}](${url})`));
  }
});

test('WCAG contrast preserves threshold precision and symmetry', () => {
  assert.equal(contrastRatio('#ffffff', '#000000'), 21);
  assert.equal(contrastRatio('#222222', '#222222'), 1);
  assert.equal(contrastRatio('#666666', '#222222').toFixed(2), '2.77');
  assert.equal(contrastRatio('#767676', '#ffffff').toFixed(3), '4.542');
  assert.equal(contrastRatio('#ffffff', '#777777').toFixed(3), '4.478');
  assert.ok(contrastRatio('#767676', '#ffffff') >= 4.5);
  assert.ok(contrastRatio('#777777', '#ffffff') < 4.5);
});

test('Fitts difficulty follows the distance ratio and choice entropy is independent', () => {
  assert.deepEqual(targetModel(0, 24, 1), { difficulty: 0, movement: 70, entropy: 0, choice: 180 });
  const narrow = targetModel(240, 24, 4);
  const wider = targetModel(240, 48, 4);
  assert.ok(Math.abs(narrow.difficulty - 3.4594316186) < 1e-9);
  assert.equal(wider.difficulty, targetModel(120, 24, 4).difficulty);
  assert.ok(wider.movement < narrow.movement);
  assert.equal(wider.choice, narrow.choice);
  assert.equal(targetModel(240, 48, 8).entropy, 3);
});

test('OpenSky freshness boundaries, recoverable handoff inputs and equivalent menu destinations', () => {
  assert.deepEqual([0, 120, 121, null, NaN, -1].map(freshness),
    ['Current', 'Current', 'Stale', 'Unknown', 'Unknown', 'Unknown']);
  assert.deepEqual(handoffErrors('North 07', '  '), { station: '', note: 'Enter a handoff note.' });
  assert.deepEqual(handoffErrors(' ', 'Check this'), { station: 'Enter the station identifier.', note: '' });
  assert.deepEqual(handoffErrors('North 07', 'Stale feed observed'), { station: '', note: '' });
  assert.deepEqual(handoffErrors('Not a station', 'Stale feed observed'), { station: 'Enter a station from the exercise.', note: '' });
  const destinations = node => node.children ? node.children.flatMap(destinations) : [node.destination];
  assert.deepEqual(destinations(navTrees.system), destinations(navTrees.tasks));
});

test('wind exceedance agrees with standard normal benchmarks', () => {
  assert.ok(Math.abs(exceedance(12) - 0.5) < 1e-7);
  assert.ok(Math.abs(exceedance(15) - 0.1586552539) < 1e-7);
  assert.ok(exceedance(9) > exceedance(12));
  assert.ok(exceedance(18) < exceedance(15));
  assert.equal(forecastDots.length, 20);
  assert.equal(forecastDots.filter(value => value > 15).length, 3);
});

test('alarm grouping keeps independent actionable conditions and event counts', () => {
  const queue = alarmQueue(alarmEvents);
  assert.equal(alarmEvents.length, 40);
  assert.deepEqual(queue.map(({ second, key, repeats }) => [second, key, repeats]),
    [[10, 'north-outage', 10], [26, 'south-clock', 1]]);
  assert.deepEqual(alarmQueue([]), []);
});

test('usability metrics keep failures in the denominator and SUS scoring uses both polarities', () => {
  assert.equal(susScore(Array.from({ length: 10 }, (_, index) => index % 2 === 0 ? 4 : 2)), 75);
  assert.equal(susScore(Array.from({ length: 10 }, (_, index) => index % 2 === 0 ? 5 : 1)), 100);
  assert.throws(() => susScore([1, 5]), RangeError);
  assert.throws(() => susScore(Array(10).fill(6)), RangeError);
  assert.deepEqual(studySummary(pilot.a, 45), { attempts: 4, successes: 2, timely: 2, median: 37, meanSus: 61.25 });
  assert.deepEqual(studySummary(pilot.b, 45), { attempts: 4, successes: 3, timely: 2, median: 36, meanSus: 68.125 });
  assert.equal(studySummary(pilot.b, 49).timely, 3);
  assert.deepEqual(studySummary([], 45), { attempts: 0, successes: 0, timely: 0, median: null, meanSus: null });
});

test('runnable capstone example reports the stated evidence', () => {
  const example = fileURLToPath(new URL('../src/courses/human-computer-interaction/examples/evaluate-handoff.mjs', import.meta.url));
  const report = JSON.parse(execFileSync(process.execPath, [example], { encoding: 'utf8' }));
  assert.deepEqual(report.stationStatuses.map(row => row.status), ['Current', 'Stale', 'Unknown']);
  assert.deepEqual(report.alarmReplay, { eventCount: 40, actionableConditions: 2 });
  assert.equal(report.contrast.lightTextOnDark.toFixed(3), '14.593');
  assert.deepEqual([report.pilotA.timely, report.pilotB.successes, report.pilotB.timely], [2, 3, 2]);
});
