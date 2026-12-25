import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { curriculum } from '../src/courses/radar/content/curriculum.js';
import {
  arrayPower, arraySum, channelSteps, crossResolution, groundClosing, lineArray, nulledResponse, nullKeeps,
  rangeHistory, sarResponse, slantPosition, slantResolution, strongestSidelobe, toDb, twoWayPhase, virtualPositions,
} from '../src/courses/radar/labs/applications/array-models.js';

const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
const root = new URL('../src/courses/radar/', import.meta.url);
const captionFolder = new URL('content/diagrams/', root);
const units = curriculum.flatMap(group => group.units);
const mine = ['arrays-and-imaging'];

for (const id of mine) {
  test(`${id} places every captioned drawing once beside an existing concept`, async () => {
    const { default: diagrams } = await import(new URL(`${id}.js`, captionFolder));
    const source = readFileSync(new URL(`figures/${id}.jsx`, root), 'utf8');
    const placed = [];
    for (const lesson of units.find(unit => unit.id === id).lessons) {
      const titles = lesson.concepts.map(concept => concept.title);
      if (lesson.figureAfter) {
        assert.ok(titles.includes(lesson.figureAfter), `${lesson.id} places its main drawing after a missing concept`);
        placed.push(lesson.id);
      }
      for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
        assert.ok(titles.includes(title), `${lesson.id} has no concept called ${title}`);
        placed.push(...[figures].flat());
      }
      assert.ok(lesson.figureAfter || lesson.conceptFigures, `${lesson.id} has no drawing`);
      assert.ok(lesson.intuition, `${lesson.id} has no everyday opening`);
      if (lesson.lab) assert.ok(lesson.labPrompt, `${lesson.id} has a lab without a task`);
    }
    assert.deepEqual([...placed].sort(), Object.keys(diagrams).sort());
    for (const figure of placed) {
      assert.ok(source.includes(`'${figure}': [`), `${figure} is not drawn`);
      const [title, caption] = diagrams[figure];
      assert.ok(title && caption, `${figure} needs a title and a caption`);
    }
  });
}

test('No drawing of these units shares an ID with another', () => {
  const ids = readdirSync(captionFolder).flatMap(file => [...readFileSync(new URL(file, captionFolder), 'utf8').matchAll(/^ {2}'?([a-z0-9-]+)'?: \[/gm)].map(match => match[1]));
  assert.equal(new Set(ids).size, ids.length);
});

test('A null removes one direction and its channel arrows still add up to the response', () => {
  const eight = lineArray(8);
  near(arrayPower(eight, 0), 1);
  near(nulledResponse(eight, 6, 6), 0);
  for (const [angle, blocked] of [[0, 6], [6, 6], [-20, 6], [0, null]]) {
    const total = channelSteps(eight, angle, blocked).reduce(([re, im], step) => [re + step[0], im + step[1]], [0, 0]);
    near(total[0], blocked === null ? arraySum(eight, angle)[0] : nulledResponse(eight, angle, blocked));
    near(total[1], 0);
  }
  near(10 * Math.log10(nullKeeps(eight, 6)), -3.44, 0.01);
  near(nullKeeps(eight, 30), 1);
});

test('Virtual positions, ground speeds and synthetic apertures match the worked examples', () => {
  const receive = [0, 0.5, 1, 1.5];
  assert.deepEqual(virtualPositions([0, 2], receive).map(([at]) => at), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  assert.equal(virtualPositions([0, 1], receive).length, 6);
  assert.equal(virtualPositions([0, 1], receive).reduce((sum, [, count]) => sum + count, 0), 8);
  const side = separation => { const places = virtualPositions([0, separation], receive).map(([at]) => at); return strongestSidelobe(places); };
  near(side(2), -12.8, 0.1);
  near(side(3), -5.9, 0.1);

  near(groundClosing(60, 60), 30);
  near(groundClosing(60, 90), 0);
  near(groundClosing(60, 180), -60);

  near(slantResolution(200), 0.75, 0.001);
  near(crossResolution(0.03, 3000, 60), 0.75);
  near(rangeHistory(3000, 30), 0.15, 0.001);
  near(twoWayPhase(3.75, 30), 90);
  const point = { aperture: 60, range: 3000, wavelength: 0.03 };
  near(sarResponse({ ...point, across: 0 }), 1);
  assert.ok(sarResponse({ ...point, across: 0.75 }) < 0.05);
  assert.ok(sarResponse({ ...point, across: 0, error: 0.006 }) < 0.6);
  assert.ok(slantPosition(193, 90, 40) < slantPosition(130, 0, 40), 'the hilltop comes first');
  assert.equal(toDb(0), -40);
});
