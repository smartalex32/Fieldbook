import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/requirements-engineering/course.js';
import {
  analyzeTrace, freshnessAt, markWords, prioritizeRelease, priorityItems, readSentence, reviewDraft, rewriteCases,
  statedLimit, summariseTimes, traceEdges, traceNodes,
} from '../src/courses/requirements-engineering/labs/models.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);

test('the course outline, exact source IDs and practice match the standalone manifest', () => {
  const plan = readFileSync(new URL('../docs/requirements-engineering-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Sources and coverage')[0];
  const outlineRows = [...outline.matchAll(/^\| [^|]+ \| `([a-z0-9-]+)` \| [^|]+ \| ([^|]+) \|/gm)];
  assert.deepEqual(outlineRows.map(([, id]) => id), course.lessons.map(lesson => lesson.id));
  const sourceInventory = new Set([...plan.matchAll(/^\| (REQ-\d\d) \|/gm)].map(([, id]) => id));

  assert.equal(course.curriculum.length, 3);
  assert.equal(course.curriculum.flatMap(group => group.units).length, 6);
  assert.equal(course.lessons.length, 16);
  assert.equal(course.assessments.size, 23);
  assert.equal(course.lessons.reduce((sum, { minutes }) => sum + minutes, 0), 315);
  assert.equal(course.overview.minutes, 315 + 6 * 15 + 100);
  assert.deepEqual(new Set(Object.keys(course.labs)), new Set(course.lessons.map(lesson => lesson.lab).filter(Boolean)));
  assert.ok(course.capstone.task && course.capstone.criteria.length >= 5);
  for (const [index, lesson] of course.lessons.entries()) {
    const [, id, sourceIds] = outlineRows[index];
    const usedSourceIds = new Set(lesson.sources.map(({ label }) => label.split(' · ')[0]));
    assert.deepEqual(usedSourceIds, new Set(sourceIds.trim().split(', ')), id);
    assert.ok([...usedSourceIds].every(sourceId => sourceInventory.has(sourceId)), id);
    assert.ok(lesson.sources.every(({ url }) => url.startsWith('https://')), id);
    assert.ok(lesson.outcome && lesson.concepts.length >= 3 && lesson.examples.length && lesson.questions.length, id);
    assert.ok(!lesson.lab || (lesson.labPrompt && lesson.labModelNote), id);
    assert.ok(lesson.knowledgeCheck, id);
  }
});

test('learner pages and the downstream UX preparation route resolve in a standalone catalog', () => {
  const base = '#course/' + course.id;
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }
  assert.equal(catalog.resolveRoute(base).lesson.id, 'req-needs-vs-requirements');
  const stakeholderLesson = 'req-stakeholder-analysis-elicitation';
  assert.equal(catalog.resolveRoute(base + '/' + stakeholderLesson).lesson.id, stakeholderLesson);
  for (const { id } of course.lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + id).lesson.id, id);
  }
  for (const { id, scope, questions } of course.assessments.values()) {
    if (scope !== 'Knowledge check') {
      assert.equal(catalog.resolveRoute(base + '/assessment/' + id).assessment.id, id);
    }
    for (const question of questions) {
      assert.ok(question.choices[question.correct] && question.explanation);
      assert.ok(course.lessons.some(lesson => lesson.id === question.lessonId));
    }
  }
});

test('reference equations compile with the Fieldbook math delimiters', () => {
  for (const { title, text } of course.reference.equations) {
    const equations = [...text.matchAll(/\\\((.+?)\\\)/g)];
    assert.ok(equations.length, title);
    for (const [, equation] of equations) {
      assert.doesNotThrow(() => katex.renderToString(equation, { throwOnError: true }), title);
    }
  }
});

test('rewriting exercises contrast blank drafts, selected defects and reference rewrites', () => {
  assert.equal(reviewDraft('   ', 'timing').length, 1);
  for (const [caseId, { draft, reference }] of Object.entries(rewriteCases)) {
    assert.equal(reviewDraft(draft, caseId).length, 4);
    assert.deepEqual(reviewDraft(reference, caseId), []);
  }
  assert.deepEqual(reviewDraft('The workspace shall display the result in 100 ms and cache it.', 'timing'),
    ['Check whether the conjunction joins obligations that need separate checks.']);
});

test('the rewriting picture marks vague words and reads the limit and opening from the sentence', () => {
  assert.deepEqual(markWords(rewriteCases.timing.draft).filter(({ vague }) => vague).map(({ word }) => word), ['quickly', 'clear']);
  assert.deepEqual(readSentence(rewriteCases.timing.draft), { limitSeconds: null, opening: null });
  assert.deepEqual(readSentence(rewriteCases.timing.reference), { limitSeconds: 2, opening: 'when' });
  assert.equal(readSentence('shall respond within 250 ms').limitSeconds, 0.25);
  assert.equal(readSentence('shall respond within 3 milliseconds').limitSeconds, 0.003);
  assert.equal(readSentence(rewriteCases.state.reference).opening, 'while');
  assert.deepEqual(markWords('  '), []);
});

test('a reading ages into Stale without a message and recovers with the next one', () => {
  assert.deepEqual([220, 221, 224, 225].map(clock => [freshnessAt(clock).age, freshnessAt(clock).state]),
    [[120, 'Current'], [121, 'Stale'], [124, 'Stale'], [1, 'Current']]);
  assert.deepEqual([190, 191].map(clock => freshnessAt(clock, 90).state), ['Current', 'Stale']);
  assert.deepEqual([freshnessAt(150, 120, false).age, freshnessAt(150, 120, false).state], [null, 'Unknown']);
});

test('the eight update times reproduce the lesson and keep an unfinished update in the count', () => {
  assert.deepEqual((({ passed, rank, value }) => [passed, rank, value])(summariseTimes(2, 75)), [6, 6, 2]);
  assert.deepEqual((({ rank, value }) => [rank, value])(summariseTimes(2, 95)), [8, 3.4]);
  assert.equal(summariseTimes(1.4, 50).passed, 4);
  const unfinished = summariseTimes(4, 95, true);
  assert.deepEqual([unfinished.times.length, unfinished.passed, unfinished.value], [8, 7, Infinity]);
});

test('the trace shows direct and indirect relationships without conflating intended use and verification', () => {
  assert.equal(Object.keys(traceNodes).length, 17);
  assert.equal(new Set(traceEdges.map(({ from, to }) => from + '/' + to)).size, traceEdges.length);
  assert.ok(traceEdges.every(({ from, to }) => traceNodes[from] && traceNodes[to]));

  const system = analyzeTrace('SYS-01');
  assert.deepEqual(system.upstream.map(node => node.id), ['OS-NEED-01']);
  assert.deepEqual(system.downstream.map(node => node.id),
    ['SW-01', 'SW-02', 'SW-03', 'T-03', 'IF-01', 'D-01', 'T-01', 'D-02', 'T-02', 'T-06', 'T-04']);
  assert.deepEqual(system.orphans, []);
  assert.deepEqual(system.missingChecks, []);

  const check = analyzeTrace('T-01');
  assert.deepEqual(check.upstream, [
    { id: 'SW-01', via: 'T-01', kind: 'checked by' },
    { id: 'SYS-01', via: 'SW-01', kind: 'derives' },
    { id: 'OS-NEED-01', via: 'SYS-01', kind: 'motivates' },
  ]);
  assert.deepEqual(check.downstream, []);
  assert.ok(analyzeTrace('OS-NEED-01').downstream
    .some(({ id, kind }) => id === 'V-01' && kind === 'evaluated by'));
});

test('removing the source reveals transitive orphans and removing a test reveals a separate gap', () => {
  const orphan = analyzeTrace('SYS-01', { sourceLinked: false });
  assert.deepEqual(orphan.upstream, []);
  assert.deepEqual(orphan.orphans, ['SYS-01', 'SW-01', 'SW-02', 'SW-03', 'IF-01']);
  assert.deepEqual(orphan.missingChecks, []);
  const missing = analyzeTrace('SW-01', { checkLinked: false });
  assert.deepEqual(missing.orphans, []);
  assert.deepEqual(missing.missingChecks, ['SW-01']);
  assert.deepEqual(missing.downstream.map(({ id }) => id), ['IF-01', 'D-01', 'T-04']);
});

test('planning reserves binding scope and ranks feasible optional bundles', () => {
  for (const capacity of [0, 4]) {
    const plan = prioritizeRelease(capacity, 24);
    assert.equal(plan.feasible, false);
    assert.equal(plan.mandatoryDays, 5);
    assert.deepEqual(plan.selected, []);
  }
  assert.deepEqual(prioritizeRelease(5, 24).selected, ['timestamp', 'freshness']);
  assert.deepEqual(prioritizeRelease(8, 8), {
    mandatoryDays: 5, feasible: true, selected: ['timestamp', 'freshness', 'diagnostics'],
    deferred: ['history', 'export'], remainingDays: 0,
  });
  assert.deepEqual(prioritizeRelease(11, 8).selected, ['timestamp', 'freshness', 'diagnostics', 'history']);
  assert.deepEqual(prioritizeRelease(11, 20).selected, ['timestamp', 'freshness', 'history', 'export']);
  assert.deepEqual(prioritizeRelease(14, 8).deferred, []);
});

test('all interactive planning inputs keep dependencies ordered and effort within the timebox', () => {
  for (let capacity = 5; capacity <= 14; capacity++) {
    for (let exportPoints = 1; exportPoints <= 24; exportPoints++) {
      const { selected, remainingDays } = prioritizeRelease(capacity, exportPoints);
      const entries = selected.map(id => priorityItems.find(item => item.id === id));
      const used = entries.reduce((total, item) => total + item.days, 0);
      assert.equal(used + remainingDays, capacity);
      assert.ok(remainingDays >= 0);
      for (const [index, item] of entries.entries()) {
        assert.ok(item.prerequisites.every(id => selected.slice(0, index).includes(id)));
      }
    }
  }
});

test('a draft states a limit only where a time follows a limiting word', () => {
  const cases = [['within two seconds', 2], ['within 1 minute', 60], ['within 500 ms', 0.5], ['at most 2.5 s', 2.5],
    ['replay the 30 second fixture and respond within 2 seconds', 2], ['replay the 30 second fixture', null], ['quickly', null],
    ['no longer than 2 seconds after acceptance', 2], ['2 seconds or less after acceptance', 2], ['in not more than 2 seconds', 2],
    ['within a maximum of 2 seconds', 2], ['2 seconds at most', 2], ['shall respond 2 seconds after acceptance', 2], ['within 1,500 ms', 1.5],
    ['for 30 seconds', null], ['every 5 seconds', null], ['while its age is at most 120 seconds', null]];
  for (const [text, limit] of cases) {
    assert.equal(statedLimit(text), limit, text);
    assert.equal(readSentence(text).limitSeconds, limit, text);
    assert.equal(reviewDraft(`The workspace shall answer ${text}.`, 'timing').includes(rewriteCases.timing.measure), limit === null, text);
  }
});

test('a draft with several times states the one that limits the response', () => {
  const cases = [
    ['When a reading less than 30 seconds old arrives, the workspace shall display it within 2 seconds.', 2],
    ['When a reading arrives within 30 seconds of the last one, the workspace shall display it within 2 seconds.', 2],
    ['When no reading arrives within 30 seconds, the workspace shall display Unknown.', null],
    ['When a reading less than 30 seconds of age arrives, the workspace shall display it.', null],
    ['Within 2 seconds of acceptance, the workspace shall display the update.', 2],
    ['The display delay shall not be later than 2 seconds after acceptance.', 2],
    ['When the workspace accepts an update, the workspace shall display it no longer than 2 seconds after acceptance.', 2],
    ['The workspace shall display the update 2 seconds or less after acceptance.', 2],
  ];
  for (const [text, limit] of cases) assert.equal(statedLimit(text), limit, text);
  assert.deepEqual(reviewDraft(cases[0][0], 'timing'), []);
  assert.deepEqual(markWords('An old reading, 30 seconds old').map(({ vague }) => vague), [false, true, false, false, false, false]);
});
