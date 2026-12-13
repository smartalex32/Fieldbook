import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import course from '../src/courses/containerization/course.js';
import { diagrams } from '../src/courses/containerization/diagrams.js';
import { budgetRollout, checkPlacement, estimatePull } from '../src/courses/containerization/models.js';

test('the authoring outline matches the curriculum, media and coverage map in order', async () => {
  const plan = await readFile(new URL('../docs/containerization-course-plan.md', import.meta.url), 'utf8');
  const [coverageAndSources, outline] = plan.split('## Outline');
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` \| [^|]+ \| ([^|]+) \| (Figure|Lab|—) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), lessons.map(lesson => lesson.id));
  const seen = new Set();
  for (const [index, [, id, prerequisites, media]] of rows.entries()) {
    const lesson = lessons[index];
    for (const match of prerequisites.matchAll(/`([\w-]+)`/g)) {
      assert.ok(seen.has(match[1]), `${id} relies on ${match[1]} before it is taught`);
    }
    assert.equal(Boolean(diagrams[id]), media === 'Figure', id);
    assert.equal(Boolean(lesson.illustration), media === 'Figure', id);
    assert.equal(Boolean(lesson.lab), media === 'Lab', id);
    assert.ok(lesson.sources.length && lesson.questions.length >= 2, id);
    seen.add(id);
  }
  const mapping = coverageAndSources.split('## Coverage map')[1];
  for (const [, id] of mapping.matchAll(/`([\w-]+)`/g)) {
    assert.ok(seen.has(id), `Unmapped destination ${id}`);
  }
  assert.deepEqual(Object.keys(course.labs).sort(), lessons.flatMap(lesson => lesson.lab ?? []).sort());
});

test('a cached image needs no layer transfer, and uncached time scales with rate', () => {
  assert.deepEqual(estimatePull(0, 30), { remainingMiB: 90, seconds: 3 });
  assert.deepEqual(estimatePull(2, 30), { remainingMiB: 30, seconds: 1 });
  assert.deepEqual(estimatePull(2, 60), { remainingMiB: 30, seconds: 0.5 });
  assert.deepEqual(estimatePull(3, 30), { remainingMiB: 0, seconds: 0 });
});

test('placement checks all constraints on a single node, including an exact fit', () => {
  const eligible = (cpu, memory, zone) => checkPlacement(cpu, memory, zone)
    .filter(node => node.reasons.length === 0).map(node => node.name);
  assert.deepEqual(eligible(600, 768, 'East'), ['Node A']);
  assert.deepEqual(eligible(750, 256, ''), ['Node C']);
  assert.deepEqual(eligible(750, 256, 'East'), []);
  assert.deepEqual(eligible(750, 512, ''), []);
});

test('a zero-unavailable rollout needs a spare slot to advance', () => {
  assert.deepEqual(budgetRollout(3, 0, 0), {
    minimumAvailable: 3, maximumActive: 4, canAddFirst: false, canRemoveFirst: false,
  });
  assert.equal(budgetRollout(3, 0, 1).canAddFirst, true);
  assert.deepEqual(budgetRollout(3, 1, 0), {
    minimumAvailable: 2, maximumActive: 4, canAddFirst: false, canRemoveFirst: true,
  });
});

test('the pull schedule and rollout stepper agree with the first-move budgets', async () => {
  const { pullTimeline, simulateRollout } = await import('../src/courses/containerization/models.js');
  const schedule = pullTimeline(1, 20);
  assert.deepEqual(schedule.map(layer => [layer.cached, layer.start, layer.end]), [[true, 0, 0], [false, 0, 1], [false, 1, 2.5]]);
  assert.equal(schedule.at(-1).end, estimatePull(1, 20).seconds);
  for (let replicas = 2; replicas <= 8; replicas++) {
    for (const unavailable of [0, 1]) {
      for (const spare of [0, 1, 2]) {
        const budget = budgetRollout(replicas, unavailable, spare);
        const { steps, complete } = simulateRollout(replicas, unavailable, spare);
        assert.equal(complete, budget.canAddFirst || budget.canRemoveFirst);
        for (const { old, fresh } of steps) {
          assert.ok(old + fresh >= budget.minimumAvailable && old + fresh <= Math.min(budget.maximumActive, replicas + spare));
        }
        if (complete) assert.deepEqual([steps.at(-1).old, steps.at(-1).fresh], [0, replicas]);
      }
    }
  }
  assert.deepEqual(simulateRollout(3, 1, 0).steps.map(step => step.old + step.fresh), [3, 2, 3, 2, 3, 2, 3]);
});
