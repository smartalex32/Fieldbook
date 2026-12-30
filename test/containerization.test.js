import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import course from '../src/courses/containerization/course.js';
import { diagrams } from '../src/courses/containerization/diagrams.js';
import { budgetRollout, checkPlacement, estimatePull } from '../src/courses/containerization/models.js';

test('the authoring outline matches the curriculum, media and coverage map in order', async () => {
  const plan = await readFile(new URL('../docs/containerization-course-plan.md', import.meta.url), 'utf8');
  const [coverageAndSources, outline] = plan.split('## Outline');
  const lessons = course.curriculum.flatMap((group) => group.units.flatMap((unit) => unit.lessons));
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` \| [^|]+ \| ([^|]+) \| (Figure|Lab|—) \|$/gm)];
  assert.deepEqual(
    rows.map((row) => row[1]),
    lessons.map((lesson) => lesson.id),
  );
  const seen = new Set();
  for (const [index, [, id, prerequisites, media]] of rows.entries()) {
    const lesson = lessons[index];
    for (const match of prerequisites.matchAll(/`([\w-]+)`/g)) {
      assert.ok(seen.has(match[1]), `${id} relies on ${match[1]} before it is taught`);
    }
    assert.equal(Boolean(diagrams[id]), media === 'Figure', id);
    const figures = [
      lesson.primaryFigure ?? (lesson.illustration ? id : null),
      ...Object.values(lesson.conceptFigures).flat(),
    ].filter(Boolean);
    for (const key of figures) assert.ok(diagrams[key], key);
    if (media === 'Figure') assert.ok(figures.includes(id), id);
    if (media === 'Lab') assert.ok(lesson.lab, id);
    assert.ok(lesson.sources.length && lesson.questions.length >= 2, id);
    seen.add(id);
  }
  const mapping = coverageAndSources.split('## Coverage map')[1];
  for (const [, id] of mapping.matchAll(/`([\w-]+)`/g)) {
    assert.ok(seen.has(id), `Unmapped destination ${id}`);
  }
  assert.deepEqual(Object.keys(course.labs).sort(), lessons.flatMap((lesson) => lesson.lab ?? []).sort());
});

test('a cached image needs no layer transfer, and uncached time scales with rate', () => {
  assert.deepEqual(estimatePull(0, 30), { remainingMiB: 90, seconds: 3 });
  assert.deepEqual(estimatePull(2, 30), { remainingMiB: 30, seconds: 1 });
  assert.deepEqual(estimatePull(2, 60), { remainingMiB: 30, seconds: 0.5 });
  assert.deepEqual(estimatePull(3, 30), { remainingMiB: 0, seconds: 0 });
});

test('placement checks all constraints on a single node, including an exact fit', () => {
  const eligible = (cpu, memory, zone) =>
    checkPlacement(cpu, memory, zone)
      .filter((node) => node.reasons.length === 0)
      .map((node) => node.name);
  assert.deepEqual(eligible(600, 768, 'East'), ['Node A']);
  assert.deepEqual(eligible(750, 256, ''), ['Node C']);
  assert.deepEqual(eligible(750, 256, 'East'), []);
  assert.deepEqual(eligible(750, 512, ''), []);
});

test('a zero-unavailable rollout needs a spare slot to advance', () => {
  assert.deepEqual(budgetRollout(3, 0, 0), {
    minimumAvailable: 3,
    maximumActive: 4,
    canAddFirst: false,
    canRemoveFirst: false,
  });
  assert.equal(budgetRollout(3, 0, 1).canAddFirst, true);
  assert.deepEqual(budgetRollout(3, 1, 0), {
    minimumAvailable: 2,
    maximumActive: 4,
    canAddFirst: false,
    canRemoveFirst: true,
  });
});

test('the pull schedule and rollout stepper agree with the first-move budgets', async () => {
  const { pullTimeline, simulateRollout } = await import('../src/courses/containerization/models.js');
  const schedule = pullTimeline(1, 20);
  assert.deepEqual(
    schedule.map((layer) => [layer.cached, layer.start, layer.end]),
    [
      [true, 0, 0],
      [false, 0, 1],
      [false, 1, 2.5],
    ],
  );
  assert.equal(schedule.at(-1).end, estimatePull(1, 20).seconds);
  for (let replicas = 2; replicas <= 8; replicas++) {
    for (const unavailable of [0, 1]) {
      for (const spare of [0, 1, 2]) {
        const budget = budgetRollout(replicas, unavailable, spare);
        const { steps, complete } = simulateRollout(replicas, unavailable, spare);
        assert.equal(complete, budget.canAddFirst || budget.canRemoveFirst);
        for (const { old, fresh } of steps) {
          assert.ok(
            old + fresh >= budget.minimumAvailable &&
              old + fresh <= Math.min(budget.maximumActive, replicas + spare),
          );
        }
        if (complete) assert.deepEqual([steps.at(-1).old, steps.at(-1).fresh], [0, replicas]);
      }
    }
  }
  assert.deepEqual(
    simulateRollout(3, 1, 0).steps.map((step) => step.old + step.fresh),
    [3, 2, 3, 2, 3, 2, 3],
  );
});

test('local exercises distinguish a tie, a hidden directory and a detached volume', async () => {
  const { drain, folder, cache, tunnel, markers } = await import('../src/courses/containerization/models.js');
  assert.equal(drain(8, 5).cut, 3);
  assert.equal(drain(8, 8).cut, 0);
  assert.equal(drain(8, 10).spare, 2);
  assert.equal(drain(12, 0).done, 0);
  assert.deepEqual(folder(true, true), { stored: 60, a: 0, b: 60, hidden: true });
  assert.equal(folder(false, false).b, 0);
  assert.equal(folder(false, true).hidden, false);
  assert.deepEqual(
    ['None', 'Source', 'Lockfile'].map((edit) => cache(edit).reused),
    [4, 2, 0],
  );
  assert.equal(tunnel(1450, 1450).spare, -50);
  assert.equal(tunnel(1450, 1400).spare, 0);
  assert.deepEqual(
    ['Stop', 'Replace', 'Host loss'].map((e) => markers(e, true).local),
    [2, 1, 0],
  );
  assert.ok(markers('Replace', false).detached);
  assert.equal(markers('Replace', false).local, 0);
});

test('placement, readiness and time distinguish starting from serving', async () => {
  const { checks, packing, waves, setting, endpoints, scale } = await import(
    '../src/courses/containerization/models.js'
  );
  assert.equal(checks('Readiness', 2).eligible, 1);
  assert.equal(checks('Readiness', 3).eligible, 0);
  assert.equal(checks('Readiness', 4).tested, 4);
  assert.equal(checks('Readiness', 4).eligible, 0);
  assert.equal(checks('Liveness', 4).tested, 3);
  assert.equal(checks('Liveness', 3).restarts, 1);
  assert.deepEqual(
    [packing(250, 512), packing(250, 768), packing(125, 768)].map((m) => m.count),
    [4, 2, 2],
  );
  assert.deepEqual(
    [3, 4, 5].map((n) => waves(12, n).seconds),
    [120, 90, 90],
  );
  assert.equal(waves(12, 5).empty, 3);
  for (const n of [3, 4, 5]) assert.equal(waves(12, n).referenceRounds, 4);
  assert.equal(waves(24, 1).seconds, 720);
  assert.equal(setting('File', 1).input, 'v2');
  assert.equal(setting('File', 1).app, 'v1');
  assert.equal(setting('File', 2).app, 'v2');
  assert.equal(setting('Environment', 2).app, 'v1');
  assert.equal(setting('subPath', 3).app, 'v2');
  assert.equal(endpoints('other', 2).listed, 0);
  assert.equal(endpoints('pages', 0).listed, 2);
  assert.deepEqual(
    [75, 76, 50].map((u) => scale(4, u, 50, 5).waiting),
    [1, 2, 0],
  );
  assert.equal(scale(8, 150, 25, 8).waiting, 40);
});

test('release gates, retry fan-out and independent recovery limits', async () => {
  const { evidence, drift, attempts, restore, firstRequest, queue } = await import(
    '../src/courses/containerization/models.js'
  );
  assert.equal(evidence('D', 'D', 'E').matches, 2);
  assert.equal(evidence('D', 'D', 'D').matches, 3);
  assert.equal(evidence('D', 'D', 'D', 'Unknown').allowed, false);
  assert.equal(evidence('D', 'D', 'D', 'Pages CI').allowed, true);
  assert.equal(evidence('D', 'Missing', 'D', 'Pages CI').allowed, false);
  assert.equal(evidence('Missing', 'D', 'D').missing, 1);
  assert.equal(drift(3, 4, true).beforeGap, -1);
  assert.equal(drift(3, 4, false).afterGap, -1);
  assert.equal(drift(3, 4, true).afterGap, 0);
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) assert.equal(attempts(i, j).total, 1 + i + j + i * j);
  assert.deepEqual(
    [restore(30, 20, 12), restore(15, 20, 12), restore(15, 18, 12)].map((m) => [m.ageFits, m.timeFits]),
    [
      [false, false],
      [true, false],
      [true, true],
    ],
  );
  assert.equal(firstRequest(true, 7, 1).total, 1);
  assert.equal(firstRequest(false, 1, 1).total, 2);
  assert.deepEqual(
    [0, 15, 30, 60].map((n) => queue(3, n).finish),
    [10, 20, null, null],
  );
  assert.equal(queue(1, 60).remaining(30), 1800);
  for (let workers = 1; workers <= 6; workers++)
    for (let a = 0; a <= 60; a += 5) {
      const q = queue(workers, a);
      assert.equal(q.maximum, q.remaining(30) > 600 ? 1800 : 600);
      assert.ok(q.maximum >= q.remaining(30));
    }
  assert.equal(queue(6, 0).remaining(30), 0);
});

test('each planned visual occurs once after its concept and every lesson has an opening', async () => {
  const plan = await readFile(new URL('../docs/containerization-visual-plan.md', import.meta.url), 'utf8');
  const lessons = course.curriculum.flatMap((g) => g.units.flatMap((u) => u.lessons));
  const seen = [];
  for (const l of lessons) {
    assert.ok(l.intuition);
    const byTitle = { ...l.conceptFigures, [l.figureAfter]: l.primaryFigure ?? l.id };
    for (const c of l.concepts) if (byTitle[c.title]) seen.push([byTitle[c.title], c.title]);
  }
  const planned = Array.from(plan.matchAll(/^- (?:Keep|Replace|Add) `([\w-]+)` after “([^”]+)”/gm), (m) => [
    m[1],
    m[2],
  ]);
  // Review separated the volume exercise from the new health-check timeline.
  planned.splice(
    planned.findIndex(([id]) => id === 'compose-a-stack'),
    2,
    ['compose-a-stack', 'Declare the parts together'],
    ['renderer-marker', 'Read the service and storage declarations'],
    ['renderer-ready', 'Started and ready mean different things'],
  );
  planned.splice(planned.findIndex(([id]) => id === 'desired-gap') + 1, 0, [
    'api-watch',
    'Carry out the work on the node',
  ]);
  for (const [before, id, concept] of [
    ['two-sided-policy', 'role-grant', 'Constrain API actions and workload admission'],
    ['error-window', 'request-spans', 'Ask different signals different questions'],
    ['pilot-paths', 'platform-choices', 'Start with a workload and constraints'],
  ])
    planned.splice(
      planned.findIndex(([name]) => name === before),
      0,
      [id, concept],
    );
  assert.deepEqual(seen, planned);
  assert.equal(Object.keys(diagrams).length, 77);
  assert.equal(lessons.filter((l) => l.lab).length, 20);
});
