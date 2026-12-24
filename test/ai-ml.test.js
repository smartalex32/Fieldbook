import assert from 'node:assert/strict';
import test from 'node:test';
import aiMl from '../src/courses/ai-ml/course.js';
import { passAtK, plugInPass } from '../src/courses/ai-ml/labs/evaluation-model.js';
import { driftMetrics, roofline } from '../src/courses/ai-ml/labs/advanced/operations-models.js';
import { captions } from '../src/courses/ai-ml/content/diagrams.js';
import { figurePlaces } from '../src/courses/ai-ml/content/figure-places.js';
import { courses, resolveRoute } from '../src/courses.js';

const manuscriptLessons = [
  'foundations-math-vectors', 'foundations-math-prob', 'foundations-sup-erm',
  'foundations-sup-class', 'foundations-sup-opt', 'foundations-sup-gen',
  'classical-tk-trees', 'classical-tk-ensembles', 'classical-tk-kernels',
  'classical-unsup-cluster', 'classical-unsup-dimred', 'dl-nn-mlp',
  'dl-nn-stability', 'dl-ib-cnn', 'dl-ib-seq', 'genai-tf-arch',
  'genai-tf-scaling', 'genai-aa-peft', 'genai-aa-rlhf', 'genai-aa-rag',
  'genai-cg-diffusion', 'rlprod-rl-mdp', 'rlprod-rl-pg', 'rlprod-ops-deploy',
  'rlprod-ops-risk',
];

test('The AI and ML course registers every manuscript lesson in order with practice and a lab', () => {
  const course = courses.find(entry => entry.id === aiMl.id);
  assert.ok(course);
  const present = course.lessons.filter(lesson => manuscriptLessons.includes(lesson.id));
  assert.deepEqual(present.map(lesson => lesson.id), manuscriptLessons);

  for (const lesson of present) {
    assert.ok(lesson.markdown && lesson.outcome, lesson.id);
    assert.ok(lesson.concepts.length >= 3, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    assert.ok(lesson.sources.length >= 1, lesson.id);
    assert.ok(aiMl.labs[lesson.lab], lesson.id);
    assert.equal(resolveRoute('#course/ai-ml/' + lesson.id).lesson, lesson);
  }
  assert.ok(present.reduce((sum, lesson) => sum + lesson.questions.length, 0) >= 52);
});

test('Every placed AI and ML drawing sits beside an existing concept and has its own caption', () => {
  const placed = [];
  for (const [id, { figureAfter, conceptFigures }] of Object.entries(figurePlaces)) {
    const lesson = aiMl.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons)).find(entry => entry.id === id);
    const titles = lesson.concepts.map(concept => concept.title);
    for (const title of [figureAfter, ...Object.keys(conceptFigures)]) assert.ok(titles.includes(title), id + ': ' + title);
    placed.push(id, ...Object.values(conceptFigures).flat());
  }
  assert.equal(new Set(placed).size, placed.length);
  assert.deepEqual([...placed].sort(), Object.keys(captions).sort());
});

test('The roofline accounts for weight precision and changes bottleneck at large batch size', () => {
  const baseline = roofline({ parameterBillions: 16, bits: 16, batch: 1 });
  const compressed = roofline({ parameterBillions: 16, bits: 4, batch: 1 });
  const batched = roofline({ parameterBillions: 16, bits: 4, batch: 128 });
  assert.equal(baseline.weightGB, 32);
  assert.equal(compressed.weightGB, 8);
  assert.ok(baseline.memoryBound && compressed.memoryBound && !batched.memoryBound);
  assert.ok(Math.abs(baseline.latencyMs / compressed.latencyMs - 4) < 1e-6);
  assert.ok(batched.throughput > compressed.throughput);
});

test('The drift model reproduces the baseline and detects a shifted distribution', () => {
  const baseline = driftMetrics({ mean: 0, scale: 1 });
  const shifted = driftMetrics({ mean: 0.6, scale: 1 });
  assert.ok(baseline.psi < 1e-10);
  assert.ok(Math.abs(shifted.psi - 0.341067) < 1e-6);
  assert.ok(shifted.accuracy < baseline.accuracy);

  // A new link between reading and fault costs accuracy, and the readings alone cannot show it.
  const newRule = driftMetrics({ mean: 0, scale: 1, turning: -0.5 });
  assert.equal(newRule.psi, baseline.psi);
  assert.ok(newRule.accuracy < baseline.accuracy - 0.3);
});

test('The pass@k lab reproduces the two estimates in the generative evaluation exercise', () => {
  assert.ok(Math.abs(passAtK(8, 2, 2) - 13 / 28) < 1e-12);
  assert.ok(Math.abs(passAtK(8, 2, 4) - 55 / 70) < 1e-12);
  assert.equal(plugInPass(8, 2, 2), 0.4375);
  assert.equal(passAtK(8, 0, 4), 0);
  assert.equal(passAtK(8, 2, 8), 1);
});
