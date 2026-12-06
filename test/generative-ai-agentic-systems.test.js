import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/generative-ai-agentic-systems/course.js';
import { ask } from '../src/courses/generative-ai-agentic-systems/examples/assistant.js';
import {
  advanceToolRun, attentionRow, contextBudget, cosine, evaluatePolicy, inferenceMemory, retrieve,
  sampleContinuation, simulateToolRun, startToolRun, tokenise,
} from '../src/courses/generative-ai-agentic-systems/labs/models.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} ≈ ${expected}`);

test('the course indexes independently with backward prerequisites and complete media links', () => {
  const catalog = createCatalog([definition]);
  const course = catalog.coursesById.get(definition.id);
  assert.equal(course.overview.discipline, 'modeling');
  assert.equal(course.curriculum.length, 3);
  assert.equal(course.curriculum.flatMap(group => group.units).length, 7);
  assert.equal(course.lessons.length, 22);
  assert.equal(course.assessments.size, 30);
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 5);
  assert.deepEqual(new Set(course.lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));
  assert.equal(catalog.resolveRoute('#course/' + definition.id).lesson.id, 'generative-models');
  assert.equal(catalog.resolveRoute('#course/' + definition.id + '/assessment/' + course.capstone.id).assessment.id, course.capstone.id);

  const plan = readFileSync(new URL('../docs/generative-ai-agentic-systems-course-plan.md', import.meta.url), 'utf-8');
  const coverage = plan.split('## Coverage map\n')[1].split('## Outline\n')[0];
  const outlined = new Set(plan.split('## Outline\n')[1].split('## Figures')[0].match(/(?<=`)[a-z][a-z0-9-]+(?=`)/g));
  for (const id of new Set(coverage.match(/(?<=`)[a-z][a-z0-9-]+(?=`)/g))) assert.ok(course.lessonsById.has(id), id);
  assert.deepEqual(outlined, new Set(course.lessons.map(lesson => lesson.id)));
  const seen = new Set();
  for (const lesson of course.lessons) {
    assert.ok(lesson.prerequisites.every(prerequisite => seen.has(prerequisite)), lesson.id);
    assert.ok(lesson.outcome && lesson.concepts.length >= 3 && lesson.examples.length && lesson.questions.length, lesson.id);
    assert.ok(lesson.sources.length && lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    seen.add(lesson.id);
  }

  for (const assessment of course.assessments.values()) {
    assert.ok(assessment.questions.every(question => course.lessonsById.has(question.lessonId)), assessment.id);
  }
});

test('lesson and reference equations parse in KaTeX', () => {
  const lessons = definition.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const expressions = lessons.flatMap(lesson => lesson.concepts.flatMap(concept => (
    [...concept.text.matchAll(/\$([^$]+)\$/g)].map(match => match[1])
  )));
  assert.ok(expressions.length > 20);
  for (const expression of expressions) assert.ok(katex.renderToString(expression, { throwOnError: true }));
  for (const entry of definition.reference.equations) {
    const expression = entry.text.match(/\\\((.+?)\\\)/)?.[1];
    assert.ok(expression, entry.title);
    assert.ok(katex.renderToString(expression, { throwOnError: true }));
  }
});

test('toy tokenizer distinguishes vocabulary pieces and UTF-8 bytes', () => {
  assert.deepEqual(tokenise('café', 'pieces').map(token => token.id), [256]);
  assert.deepEqual(tokenise('café', 'bytes').map(token => token.id), [99, 97, 102, 195, 169]);
  assert.deepEqual(tokenise('', 'bytes'), []);
});

test('causal attention excludes futures and normalises over allowed keys', () => {
  assert.deepEqual(attentionRow(1), { weights: [1, 0, 0], output: 2 });
  const { weights, output } = attentionRow(2);
  [0.25, 0.75, 0].forEach((expected, index) => close(weights[index], expected));
  close(output, 5);
  close(attentionRow(3).output, 7.5);
});

test('sampling reproduces the fixed distribution and top-p and top-k limits', () => {
  sampleContinuation(1, 3, 1, 0.7).weights.forEach((value, index) => close(value, [0.6, 0.3, 0.1][index]));
  const nucleus = sampleContinuation(1, 3, 0.8, 0.7);
  [2 / 3, 1 / 3, 0].forEach((expected, index) => close(nucleus.weights[index], expected));
  assert.equal(nucleus.selected, 'Check');
  assert.deepEqual(sampleContinuation(2, 1, 0.1, 0.99).weights, [1, 0, 0]);
  assert.ok(sampleContinuation(0.5, 3, 1, 0.7).weights[0] > 0.6);
});

test('inference memory separates decimal weight bytes, binary cache and independent precision', () => {
  const normal = inferenceMemory(4096, 1, 4);
  assert.equal(normal.perTokenBytes / 1000, 98.304);
  assert.equal(normal.perTokenBytes / 1024, 96);
  assert.equal(normal.kvBytes / 2 ** 20, 384);
  assert.equal(normal.weightBytes, 2_000_000_000);
  assert.equal(normal.totalBytes, 2_402_653_184);
  assert.equal(inferenceMemory(4096, 2, 16).kvBytes / 2 ** 20, 768);
  assert.equal(inferenceMemory(4096, 2, 16).weightBytes, 8_000_000_000);
  assert.equal(inferenceMemory(0, 1, 4).kvBytes, 0);
});

test('context checks exact fit and exposes overcommit independently of evidence capacity', () => {
  assert.deepEqual(contextBudget(4096, 384, 512, 768), { evidence: 2432, overage: 0 });
  assert.deepEqual(contextBudget(4096, 384, 2944, 768), { evidence: 0, overage: 0 });
  assert.deepEqual(contextBudget(4096, 384, 3584, 768), { evidence: 0, overage: 640 });
});

test('retrieval models cosine, rank fusion, relevant recall and first hit separately', () => {
  assert.equal(cosine([0, 0], [1, 0]), null);
  const dense = retrieve('exact', 'dense', 3, false);
  assert.deepEqual(dense.hits.map(hit => hit.record.id), ['D2', 'D1', 'D3']);
  dense.hits.forEach((hit, index) => close(hit.score, [1, 0.8, 0.6][index]));
  assert.equal(retrieve('exact', 'dense', 1, false).recall, 0);
  const two = retrieve('exact', 'dense', 2, false);
  assert.equal(two.recall, 0.5);
  assert.equal(two.reciprocalRank, 0.5);
  assert.equal(retrieve('exact', 'lexical', 1, false).hits[0].record.id, 'D1');
  assert.equal(retrieve('exact', 'dense', 1, true).hits[0].record.id, 'D1');
  const fused = retrieve('exact', 'fusion', 3, false);
  assert.deepEqual(fused.hits.map(hit => hit.record.id), ['D1', 'D3', 'D2']);
  close(fused.hits[0].score, 1 / 61 + 1 / 62);
});

test('tool decisions preserve policy, charge timeouts and stop at the cap', () => {
  assert.equal(simulateToolRun('denied', 3, true).attempts, 0);
  assert.equal(simulateToolRun('approval', 3, false).status, 'Waiting for approval');
  assert.equal(simulateToolRun('approval', 3, true).status, 'Verified');
  assert.equal(simulateToolRun('read', 0, false).attempts, 0);
  const timeout = advanceToolRun(startToolRun('timeout', 2, false), 'timeout');
  assert.equal(timeout.remaining, 1);
  const resumed = advanceToolRun(JSON.parse(JSON.stringify(timeout)), 'timeout');
  assert.equal(resumed.status, 'Verified');
  assert.equal(resumed.remaining, 0);
  assert.equal(advanceToolRun(resumed, 'timeout'), resumed);

  assert.deepEqual(
    [simulateToolRun('timeout', 1, false).status, simulateToolRun('timeout', 2, false).attempts],
    ['Budget exhausted', 2],
  );
});

test('evaluation compares the same cases and counts all token charges', () => {
  const grounded = evaluatePolicy('grounded', 1, 2, 8);
  assert.equal(grounded.successRate, 0.75);
  close(grounded.cost, 0.0048);
  close(grounded.perSuccess, 0.0016);
  const lookup = evaluatePolicy('lookup', 1, 2, 8);
  assert.equal(lookup.cost, 0);
  assert.deepEqual(grounded.results.map(result => result.name), lookup.results.map(result => result.name));
  assert.notDeepEqual(evaluatePolicy('grounded', 2, 2, 8).results, grounded.results);
});

test('fixture and mock adapters preserve source provenance and gate hosted data', async () => {
  const query = 'What is the North Bench inspection schedule?';
  const fixture = await ask('CAL-17');
  assert.deepEqual(fixture.sourceIds, ['CAL-17@2']);
  assert.equal((await ask('unknown')).status, 'insufficient');
  let calls = 0;
  const response = body => ({ ok: true, json: async () => body });
  await assert.rejects(ask(query, {
    route: 'hosted', model: 'fixture', key: 'fake',
    fetchImpl: async () => { calls++; },
  }), /approved synthetic data/);
  assert.equal(calls, 0);
  const local = await ask(query, {
    route: 'local', model: 'fixture',
    fetchImpl: async (url, request) => {
      assert.equal(url, 'http://127.0.0.1:11434/api/chat');
      assert.equal(JSON.parse(request.body).stream, false);
      return response({ done: true, done_reason: 'stop', message: { content: JSON.stringify(fixture) }, prompt_eval_count: 12, eval_count: 3 });
    },
  });
  assert.deepEqual(local, { ...fixture, usage: { input: 12, output: 3 } });
  const hosted = await ask(query, {
    route: 'hosted', dataScope: 'synthetic-public', model: 'fixture', key: 'fake',
    fetchImpl: async (_url, request) => {
      assert.equal(request.headers.Authorization, 'Bearer fake');
      return response({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ ...fixture, sourceIds: ['stale'] }) } }] });
    },
  });
  assert.equal(hosted.status, 'insufficient');
});

test('adapters distinguish unverified, refused, truncated and failed responses', async () => {
  const query = 'What is the North Bench inspection schedule?';
  const valid = { done: true, done_reason: 'stop', message: { content: JSON.stringify(await ask('CAL-17')) } };
  const local = (response) => ask(query, {
    route: 'local', model: 'fixture', fetchImpl: async () => response,
  });
  for (const [data, reason] of [
    [null, 'response'],
    [{ ...valid, message: { content: [valid.message.content] } }, 'response'],
    [{ ...valid, done_reason: 'length' }, 'incomplete'],
    [{ ...valid, eval_count: -1 }, 'response'],
    [{ ...valid, message: { content: 'not valid JSON' } }, 'unverified'],
  ]) {
    const answer = await local({ ok: true, json: async () => data });
    assert.equal(answer.status, 'insufficient');
    assert.equal(answer.reason, reason);
    assert.deepEqual(answer.sourceIds, []);
  }
  assert.equal((await local({ ok: false, status: 503 })).reason, 'transport');
  assert.equal((await local({ ok: true, json: async () => { throw new SyntaxError(); } })).reason, 'response');
  const refused = await ask(query, {
    route: 'hosted', dataScope: 'synthetic-public', model: 'fixture', key: 'fake',
    fetchImpl: async () => ({ ok: true, json: async () => ({
      choices: [{ finish_reason: 'stop', message: { refusal: 'unavailable' } }],
    }) }),
  });
  assert.equal(refused.reason, 'refusal');
});

test('top-p keeps the minimal prefix at the exact 0.90 cutoff', () => {
  const atCutoff = sampleContinuation(1, 3, 0.90, 0.95);
  close(atCutoff.weights[0], 2 / 3);
  close(atCutoff.weights[1], 1 / 3);
  assert.equal(atCutoff.weights[2], 0);
  assert.ok(sampleContinuation(1, 3, 0.91, 0.95).weights[2] > 0);
});
