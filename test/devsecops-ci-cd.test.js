import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { catalog } from '../src/courses.js';
import course from '../src/courses/devsecops-ci-cd/course.js';
import { diagrams } from '../src/courses/devsecops-ci-cd/content/diagrams.js';
import {
  evaluateDependencies, evaluateRollout, failureScenarios, inspectFailure, schedulePipeline,
} from '../src/courses/devsecops-ci-cd/labs/models.js';

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const plan = readFileSync(new URL('../docs/devsecops-ci-cd-course-plan.md', import.meta.url), 'utf8');

test('the standalone course matches the plan and indexes prerequisites, references and assessments', () => {
  const indexed = catalog.coursesById.get(course.id);
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const ids = [...outline.matchAll(/\| `([a-z-]+)` — /g)].map(([, id]) => id);
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.deepEqual(indexed.lessons.map(lesson => lesson.id), ids);
  assert.equal(lessons.length, 19);
  assert.equal(indexed.assessments.size, 26);
  assert.equal(course.overview.minutes, lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 5 * units.length + 60);

  const earlier = new Set();
  for (const lesson of lessons) {
    assert.ok(lesson.prerequisites?.every(id => earlier.has(id)) ?? true, lesson.id);
    earlier.add(lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    assert.ok(lesson.sources.every(({ url }) => new URL(url).protocol === 'https:'));
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
  }

  assert.deepEqual(Object.keys(diagrams), ids);
  for (const { nodes, edges } of Object.values(diagrams)) {
    for (const [from, to] of edges) {
      assert.ok(nodes[from] && nodes[to] && from !== to);
    }
  }
  for (const unit of units) {
    assert.deepEqual(unit.assessment.questions.map(question => question.lessonId).sort(), unit.lessons.map(lesson => lesson.id).sort());
  }
  const labIds = [...new Set(lessons.flatMap(lesson => lesson.lab ?? []))].sort();
  assert.deepEqual(labIds, Object.keys(course.labs).sort());
  assert.ok(course.reference.equations.every(({ lessonId }) => earlier.has(lessonId)));
  assert.ok(course.reference.sheet.every(({ lessonId }) => earlier.has(lessonId)));

  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [reference, rowCount] of [['HB', 8], ['KTH', 7]]) {
    assert.equal(coverage.split('\n').filter(row => row.includes('| ' + reference + ' ')).length, rowCount);
  }
  for (const [, id] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(earlier.has(id), id);
});

test('each lesson and reference equation parses as KaTeX in its own text mode', () => {
  const expected = new Map([['pipeline-graphs', 5], ['deployment-recovery', 5], ['delivery-metrics', 9]]);
  for (const lesson of lessons) {
    let count = 0;
    for (const concept of lesson.concepts) {
      for (const [, display, inline] of concept.text.matchAll(/\$\$\n([\s\S]+?)\n\$\$|\$([^$\n]+)\$/g)) {
        assert.doesNotThrow(() => katex.renderToString(display ?? inline, {
          displayMode: Boolean(display), strict: 'error',
        }));
        count++;
      }
    }
    assert.equal(count, expected.get(lesson.id) ?? 0, lesson.id);
  }
  for (const { text } of course.reference.equations) {
    for (const [, display, inline] of text.matchAll(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, { displayMode: Boolean(display), strict: 'error' }));
    }
  }
});

test('an explicit job graph reaches 15 minutes on two slots and 14 when unqueued', () => {
  const staged = schedulePipeline('stages', 2);
  assert.equal(staged.elapsed, 18);
  assert.equal(staged.bound, 18);
  assert.deepEqual(staged.jobs.find(job => job.id === 'Unit'), { id: 'Unit', start: 8, finish: 9 });

  const parallel = schedulePipeline('dag', 2);
  assert.equal(parallel.elapsed, 15);
  assert.equal(parallel.bound, 14);
  assert.deepEqual(parallel.jobs, [
    { id: 'Build', start: 0, finish: 4 }, { id: 'Style', start: 0, finish: 8 },
    { id: 'Unit', start: 4, finish: 5 }, { id: 'Integration', start: 5, finish: 12 },
    { id: 'Package', start: 12, finish: 15 },
  ]);
  assert.equal(schedulePipeline('dag', 1).elapsed, 23);
  assert.equal(schedulePipeline('dag', 3).elapsed, 14);
  assert.deepEqual(schedulePipeline('dag', 4), schedulePipeline('dag', 3));
  assert.throws(() => schedulePipeline('dag', 0), RangeError);
});

test('missing approved packages stop a disconnected build even with cache and fresh data', () => {
  const offline = { completeMirror: true, connected: false, warmCache: false, advisoryAge: 7 };
  assert.deepEqual(evaluateDependencies(offline), {
    input: 'Approved mirror', seconds: 45, decision: 'Evidence checks pass',
  });
  assert.deepEqual(evaluateDependencies({ ...offline, warmCache: true }), {
    input: 'Verified cache', seconds: 5, decision: 'Evidence checks pass',
  });
  const missing = { ...offline, completeMirror: false, warmCache: true };
  assert.deepEqual(evaluateDependencies(missing), {
    input: 'Missing approved input', seconds: null, decision: 'Build held',
  });
  assert.deepEqual(evaluateDependencies({ ...missing, connected: true }), {
    input: 'Approved upstream', seconds: 120, decision: 'Evidence checks pass',
  });
  assert.deepEqual(evaluateDependencies({ ...offline, advisoryAge: 8 }), {
    input: 'Approved mirror', seconds: 45, decision: 'Promotion held: stale advisory data',
  });
});

test('a canary can breach independently of aggregate errors and rollback respects state compatibility', () => {
  const healthy = { traffic: 10, candidateError: 2, compatible: true, rollbackRequested: false };
  assert.deepEqual(evaluateRollout(healthy), {
    mixedError: 0.65, candidateBreach: false, serviceBreach: false, decision: 'Within model limits',
  });
  const breach = { ...healthy, candidateError: 8 };
  assert.deepEqual(evaluateRollout(breach), {
    mixedError: 1.25, candidateBreach: true, serviceBreach: false, decision: 'Hold traffic',
  });
  assert.equal(evaluateRollout({ ...breach, traffic: 25 }).mixedError, 2.375);
  assert.equal(evaluateRollout({ ...breach, traffic: 25 }).serviceBreach, true);
  assert.equal(evaluateRollout({ ...breach, traffic: 0 }).candidateBreach, false);
  assert.equal(evaluateRollout({ ...breach, traffic: 100 }).mixedError, 8);
  assert.deepEqual(evaluateRollout({ ...healthy, traffic: 60, candidateError: 3 }), {
    mixedError: 2, candidateBreach: false, serviceBreach: false, decision: 'Within model limits',
  });
  assert.equal(evaluateRollout({ ...breach, rollbackRequested: true }).decision, 'Image rollback eligible');
  assert.equal(evaluateRollout({ ...breach, compatible: false, rollbackRequested: true }).decision,
    'Image rollback blocked by stored state');
});

test('incident evidence localises a fault only after the relevant boundary record is available', () => {
  const expected = [
    ['connectivity', 3, 'Runtime delivery to ingest'],
    ['input', 1, 'Build input resolution'],
    ['admission', 2, 'Production admission'],
    ['state', 3, 'Runtime state compatibility'],
  ];
  assert.equal(expected.length, Object.keys(failureScenarios).length);
  for (const [fault, required, boundary] of expected) {
    for (let layer = 0; layer < required; layer++) {
      const partial = inspectFailure(fault, layer);
      assert.equal(partial.records.length, layer);
      assert.equal(partial.boundary, null);
      assert.equal(partial.confirmation, null);
    }
    assert.equal(inspectFailure(fault, required).boundary, boundary);
    assert.ok(inspectFailure(fault, required).confirmation);
  }
  assert.equal(inspectFailure('input', 0).observation, inspectFailure('admission', 0).observation);
  assert.equal(inspectFailure('state', 0).observation, inspectFailure('connectivity', 0).observation);
});

test('image and provenance lessons teach the labelled trace before the pipeline configuration', () => {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const merge = byId.get('git-integration').examples[0].text;
  for (const term of ['B*', 'Source branch pipeline', 'Merged results pipeline', 'Merge train']) assert.ok(merge.includes(term), term);
  assert.ok(merge.includes('```text'));

  const [trace, graph] = byId.get('container-pipeline').examples;
  assert.ok(trace.text.indexOf('Build context') < trace.text.indexOf('| Artifact |'));
  for (const label of ['Build context', 'Tag', 'Artifact', 'Image index', 'Platform variant']) assert.ok(trace.text.includes('| ' + label + ' |'), label);
  assert.ok(trace.text.includes('sha256:a1') && trace.text.includes('sha256:b2'));
  assert.match(graph.title, /job graph/);

  const [record, hold] = byId.get('signing-and-provenance').examples;
  for (const note of ['1', '2', '3', '4', '5']) assert.ok(record.text.includes('// ' + note), note);
  assert.ok(record.text.includes('Signer') && record.text.includes('Builder ID') && record.text.includes('Subject digest'));
  assert.ok(hold.text.includes('| 4 |') && hold.text.includes('Fail'));

  const links = lessons.flatMap(lesson => [...JSON.stringify(lesson.examples).matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g)]);
  assert.ok(links.length >= 2);
  for (const [, courseId, lessonId] of links) assert.ok(catalog.coursesById.get(courseId)?.lessonsById.has(lessonId), lessonId);
  const refreshers = links.filter(([, courseId]) => courseId === 'containerization').map(([, , lessonId]) => lessonId);
  assert.deepEqual(refreshers, ['build-an-image', 'registry-and-platforms']);
});
