import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/generative-ai-agentic-systems/course.js';
import { diagrams } from '../src/courses/generative-ai-agentic-systems/content/diagrams.js';
import { ask } from '../src/courses/generative-ai-agentic-systems/examples/assistant.js';
import {
  advanceToolRun, attentionRow, checkClaim, checkReply, chunkManual, contextBudget, cosine, evaluatePolicy, fitCases,
  gateProposal, inferenceMemory, joinFindings, manualWords, releaseGates, retrieve, sampleContinuation, serveRequests,
  simulateToolRun, squaredError, startToolRun, temperatureWeights, tokenGroups, tokenise, traceInstruction, trainWeight,
} from '../src/courses/generative-ai-agentic-systems/labs/models.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} ≈ ${expected}`);

test('the course indexes independently with backward prerequisites and complete media links', () => {
  const catalog = createCatalog([definition]);
  const course = catalog.coursesById.get(definition.id);
  assert.equal(course.overview.discipline, 'ai-data');
  assert.equal(course.curriculum.length, 3);
  assert.equal(course.curriculum.flatMap(group => group.units).length, 7);
  assert.equal(course.lessons.length, 22);
  assert.equal(course.assessments.size, 30);
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 22);
  for (const { id, concepts, figureAfter, conceptFigures } of course.lessons) {
    const titles = concepts.map(concept => concept.title);
    assert.ok([figureAfter, ...Object.keys(conceptFigures)].every(title => titles.includes(title)), id);
  }
  assert.deepEqual(
    course.lessons.flatMap(({ id, conceptFigures }) => [id, ...Object.values(conceptFigures).flat()]).sort(),
    Object.keys(diagrams).sort(),
  );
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

test('token groups carry the same IDs as the tokenizer', () => {
  for (const mode of ['pieces', 'bytes']) for (const text of ['CAL-17 café', '温度', '']) {
    assert.deepEqual(tokenGroups(text, mode).flatMap(group => group.ids), tokenise(text, mode).map(token => token.id));
  }
  assert.deepEqual(tokenGroups('café', 'bytes').at(-1), { text: 'é', ids: [195, 169] });
});

test('an unmasked row leaks the future and temperature alone keeps every candidate', () => {
  assert.deepEqual(attentionRow(1, false).weights.map(weight => weight.toFixed(3)), ['0.125', '0.375', '0.500']);
  temperatureWeights(1).forEach((weight, index) => close(weight, [0.6, 0.3, 0.1][index]));
  // Temperature 0.5 squares the odds 6:3:1 into 36:9:1.
  temperatureWeights(0.5).forEach((weight, index) => close(weight, [36 / 46, 9 / 46, 1 / 46][index]));
});

test('one weight moves downhill, overshoots with a large step and can hurt the unseen case', () => {
  assert.deepEqual([trainWeight(2, 0.0625), trainWeight(2, 0.125), trainWeight(2, 0.25), trainWeight(4, 0.25)], [2.5, 3, 4, 2]);
  assert.deepEqual([2, 2.5, 3].map(weight => squaredError(weight, fitCases.training)), [4, 1, 0]);
  assert.deepEqual([2, 2.5, 3].map(weight => squaredError(weight, fitCases.unseen)), [4, 0.25, 1]);
});

test('continuous batching finishes sooner and larger batches stretch the token gap', () => {
  const fixed = serveRequests(2, false);
  assert.deepEqual([fixed.finish, fixed.slowestFirst, fixed.longestGap], [710, 510, 60]);
  assert.deepEqual(fixed.served.map(({ times }) => times[0]), [60, 60, 380, 380, 600, 600]);
  const continuous = serveRequests(2, true);
  assert.deepEqual([continuous.finish, continuous.slowestFirst, continuous.longestGap], [590, 420, 60]);
  close(continuous.tokensPerSecond, 19_000 / 590);
  assert.deepEqual(serveRequests(1, true), serveRequests(1, false));
  assert.deepEqual([serveRequests(4, true).longestGap, serveRequests(4, false).longestGap], [80, 80]);
  for (const { times, tokens } of continuous.served) assert.equal(times.length, tokens);
});

test('reply checks separate form from meaning and retry only a broken form', () => {
  const read = (id, retries = 1) => { const { failedAt, outcome } = checkReply(id, retries); return [failedAt, outcome]; };
  assert.deepEqual(read('supported'), [null, 'Show answer and link']);
  assert.deepEqual(read('insufficient'), [null, 'Say what is missing']);
  assert.deepEqual(read('cut'), [0, 'Ask once more']);
  assert.deepEqual(read('cut', 0), [0, 'Use the fixed reply']);
  assert.deepEqual(read('refused'), [null, 'Report the refusal']);
  assert.deepEqual(read('type'), [2, 'Ask once more']);
  assert.deepEqual(read('revision'), [3, 'Hold the answer back']);
  assert.deepEqual(read('number'), [4, 'Hold the answer back']);
});

test('overlap mends the split sentence and the heading makes the chunk stand alone', () => {
  assert.equal(manualWords.slice(9, 13).join(' '), 'Inspect every 30 days.');
  const split = chunkManual(10, 0, false);
  assert.deepEqual([split.chunks.length, split.stored, split.best], [2, 20, null]);
  const overlapped = chunkManual(10, 1, false);
  assert.deepEqual([overlapped.best.start, overlapped.best.answers], [9, false]);
  assert.equal(chunkManual(10, 1, true).best.answers, true);
  for (let size = 6; size <= 14; size++) for (let overlap = 0; overlap <= 3; overlap++) {
    const { chunks } = chunkManual(size, overlap, true);
    assert.equal(chunks.at(-1).end, manualWords.length);
    assert.ok(chunks.length <= 6);
  }
});

test('claims need every part supported by a current, supplied record', () => {
  const both = ['CAL-17@1', 'CAL-17@2'];
  assert.equal(checkClaim('scoped', both).decision, 'Answer');
  for (const [id, part] of [['broad', 'place'], ['working', 'unit'], ['old', 'current']]) {
    const { parts, decision } = checkClaim(id, both);
    assert.deepEqual(Object.keys(parts).filter(key => parts[key] === false), [part]);
    assert.equal(decision, 'Rewrite from the record');
  }
  assert.equal(checkClaim('old', ['CAL-17@2']).parts.interval, null);
  assert.equal(checkClaim('scoped', []).decision, 'Abstain');
});

test('each tool gate can stop a proposal without a read', () => {
  const proposal = { tool: 'lookup_record', argument: 'CAL-17', role: 'engineer', callsLeft: 1 };
  assert.deepEqual(gateProposal(proposal), { stoppedAt: null, reads: 1, callsAfter: 0 });
  [{ tool: 'delete_record' }, { argument: 'the manual' }, { role: 'visitor' }, { callsLeft: 0 }].forEach((change, gate) => {
    const result = gateProposal({ ...proposal, ...change });
    assert.deepEqual([result.stoppedAt, result.reads], [gate, 0]);
  });
  assert.equal(gateProposal({ ...proposal, argument: 'PAY-03' }).stoppedAt, 2);
});

test('joined findings keep sources, deadlines and work apart', () => {
  const together = joinFindings('agree', 8, true);
  const inTurn = joinFindings('agree', 8, false);
  assert.deepEqual([together.elapsed, together.work, inTurn.elapsed, inTurn.work], [6, 9, 9, 9]);
  assert.equal(together.outcome, 'Publish with its source');
  assert.equal(joinFindings('late', 8, true).outcome, 'Return it, flag the gap');
  assert.equal(joinFindings('echo', 8, true).outcome, 'Withhold the interval');
  assert.equal(joinFindings('conflict', 8, true).outcome, 'Ask a person');
  assert.equal(joinFindings('agree', 3, true).outcome, 'Return the revision only');
  assert.equal(joinFindings('echo', 3, true).outcome, 'Withhold the interval');
  assert.equal(joinFindings('conflict', 5, false).outcome, 'Return it, flag the gap');
  const none = joinFindings('agree', 2, false);
  assert.deepEqual([none.outcome, none.second.from, none.second.to, none.elapsed, none.work], ['Use the fallback', 2, 2, 2, 2]);
});

test('layers outside the model stop a followed instruction', () => {
  const trace = (request, gate, sandbox, follows = true) => traceInstruction({ request, follows, gate, sandbox });
  assert.deepEqual(trace('other', true, true), { proposal: 'other', stoppedAt: 'gate', harm: false });
  assert.equal(trace('other', false, true).harm, true);
  assert.deepEqual(trace('send', false, true), { proposal: 'send', stoppedAt: 'sandbox', harm: false });
  assert.equal(trace('send', false, false).harm, true);
  assert.deepEqual(trace('send', false, false, false), { proposal: 'expected', stoppedAt: null, harm: false });
});

test('every release gate has to pass', () => {
  assert.deepEqual(releaseGates('fast', 36, 3.5).failed, ['leaks']);
  assert.deepEqual(releaseGates('fast', 30, 4.5).failed, ['leaks']);
  assert.deepEqual(releaseGates('cheap', 36, 3.5).failed, ['success']);
  assert.deepEqual(releaseGates('cheap', 33, 3.5).failed, []);
  assert.deepEqual(releaseGates('steady', 36, 3.5).failed, []);
  assert.deepEqual(releaseGates('steady', 36, 2.5).failed, ['latency']);
});
