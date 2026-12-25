import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import { catalog } from '../src/courses.js';
import { progressKey } from '../src/catalog.js';
import { learningRecordKey, passedUnitAssessment, readLearningRecords } from '../src/learning.js';
import definition from '../src/courses/risk-management-decision-analysis/course.js';
import { inspectionTree, leafLedger } from '../src/courses/risk-management-decision-analysis/labs/decision-model.js';
import { simulateOutages } from '../src/courses/risk-management-decision-analysis/labs/sampling-model.js';
import { compareRisks } from '../src/courses/risk-management-decision-analysis/labs/matrix-model.js';
import { circulationPaths, circulationRisk, mitigationTrade, riskGate } from '../src/courses/risk-management-decision-analysis/labs/mitigation-model.js';

const plan = readFileSync(new URL('../docs/risk-management-decision-analysis-course-plan.md', import.meta.url), 'utf8');
const { coursesById } = indexCatalog([...catalog.courses.filter(course => course.id !== definition.id), definition]);
const course = coursesById.get(definition.id);
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' ≈ ' + expected);

test('risk curriculum implements its planned sequence, sources and prerequisite-first links', () => {
  const sections = plan.split(/^## (?:Coverage map|Outline|Labs)$/m);
  const outline = sections[2];
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 4);
  assert.equal(course.lessons.length, 15);
  assert.equal(course.assessments.size, 6);
  assert.deepEqual([...outline.matchAll(/^\| `([a-z-]+)` · /gm)].map(match => match[1]), course.lessons.map(lesson => lesson.id));
  for (const [, id] of sections[1].matchAll(/`([a-z-]+)`/g)) assert.ok(course.lessonsById.has(id), id);
  for (const unit of units) {
    const [opening] = unit.lessons;
    assert.equal(opening.intro, true);
    const practice = unit.lessons.find(lesson => !lesson.intro);
    assert.ok(practice.prerequisites.includes(opening.id));
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  assert.deepEqual(course.lessons.filter(lesson => lesson.intro).map(lesson => lesson.id), [
    'frame-a-risk-decision', 'structure-a-decision', 'conditional-probability-and-dependence',
    'prepare-a-sampling-model', 'prepare-mitigation-analysis',
  ]);
  for (const lesson of course.lessons) {
    assert.ok(lesson.sources.length > 0, lesson.id);
    for (const source of lesson.sources) {
      assert.ok(source.url.startsWith('https://'), source.label);
      assert.ok(plan.includes(source.url), source.url);
    }
  }
  for (const lab of Object.keys(course.labs)) {
    assert.equal(course.lessons.filter(lesson => lesson.lab === lab).length, 1);
  }
  assert.equal(course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), 185);
  assert.equal(course.overview.minutes, 220);
});

test('new scored reasoning retires prior unit scores while retaining published items and other progress', () => {
  const previousItems = {
    'decision-paths-review': ['branch-product', 'tail-rule', 'adapt-order'],
    'mitigation-review': ['shared-feed', 'check-control', 'option-status'],
  };
  const retained = new Map();
  const scores = {};
  const completed = ['frame-a-risk-decision', 'decision-tree-rollback'];
  for (const [id, assessment] of course.assessments) {
    const published = previousItems[id];
    const total = published?.length ?? assessment.questions.length;
    scores[id] = { correct: total, total, revision: 1 };
    if (published) {
      assert.deepEqual(assessment.questions.slice(0, total).map(question => question.id), published);
      assert.equal(assessment.revision, 2);
      assert.equal(assessment.questions.length, total + 1);
      assert.equal(passedUnitAssessment(assessment, scores[id]), false);
    } else {
      assert.equal(assessment.revision ?? 1, 1);
      retained.set(id, scores[id]);
    }
  }
  const data = new Map([
    [learningRecordKey, JSON.stringify({ [course.id]: { lastLesson: completed[1], scores } })],
    [progressKey, JSON.stringify({ [course.id]: completed })],
  ]);
  const storage = { getItem: key => data.get(key) };
  assert.deepEqual(readLearningRecords(storage, [course])[course.id], {
    lastLesson: completed[1],
    scores: Object.fromEntries(retained),
  });
  assert.deepEqual(catalog.readProgress(storage)[course.id], completed);
});

test('decision rollback agrees with independent policy arithmetic and normalized terminal paths', () => {
  const conditional = inspectionTree(0.3);
  const independent = inspectionTree(0.3, true);
  const [standard, reinforced, inspected] = conditional.children;
  close(standard.node.value, (7 + 18) / 100 * 100);
  close(reinforced.node.value, 18 + (3.5 + 3) / 100 * 100);
  const policyValue = (63 * 8 + 7 * 108 + 27 * 26 + 3 * 126) / 100;
  close(inspected.node.value, policyValue);
  close(conditional.value, 23.4);
  close(independent.value, 24.5);
  close(independent.children[2].node.value, 32.5);
  assert.deepEqual(leafLedger(conditional).filter(row => row.onPolicy && row.path.startsWith('Inspect first')).map(row => row.path), [
    'Inspect first → Ordinary load → Standard → No failure',
    'Inspect first → Ordinary load → Standard → Failure',
    'Inspect first → High load → Reinforced → No failure',
    'Inspect first → High load → Reinforced → Failure',
  ]);
  for (const highLoad of [0, 0.3, 1]) {
    const tree = inspectionTree(highLoad);
    const leaves = leafLedger(tree);
    assert.equal(leaves.length, 16);
    for (const { label, node } of tree.children) {
      const reached = leaves.filter(row => row.onPolicy && row.path.startsWith(label));
      close(reached.reduce((total, row) => total + row.probability, 0), 1);
      close(reached.reduce((total, row) => total + row.probability * row.loss, 0), node.value);
    }
  }
  close(inspectionTree(0).value, 10);
  close(inspectionTree(1).value, 28);
});

test('sampling replay has a fixed witness, exact checkpoints and well-defined boundaries', () => {
  const small = simulateOutages(37, 20, 0.05);
  const large = simulateOutages(37, 2000, 0.05);
  assert.deepEqual(small.firstDraws, large.firstDraws);
  assert.deepEqual(simulateOutages(37, 20, 0.05), small);
  assert.notDeepEqual(simulateOutages(38, 20, 0.05).firstDraws, small.firstDraws);
  close(small.model.mean, (20 * 4 + 5 * 12) / 100);
  assert.deepEqual([small.model.p10, small.model.p90, small.model.exceedance], [0, 4, 0.05]);
  assert.deepEqual(small.rows.map(row => row.count), [17, 3, 0]);
  assert.deepEqual(large.rows.map(row => row.count), [1510, 397, 93]);
  close(large.sample.exceedance, large.rows[2].count / 2000);
  for (const seed of [1, 9999]) {
    const noSevere = simulateOutages(seed, 20, 0);
    assert.equal(noSevere.rows[2].count, 0);
    assert.equal(noSevere.model.mean, 0.8);
    assert.ok(noSevere.firstDraws.every(({ u }) => 0 <= u && u < 1));
  }
  const rareMiss = simulateOutages(37, 20, 0.01);
  assert.equal(rareMiss.sample.exceedance, 0);
  assert.equal(rareMiss.model.exceedance, 0.01);
  assert.equal(simulateOutages(37, 20, 0.10).model.p90, 4);
  assert.equal(simulateOutages(37, 20, 0.20).model.p90, 12);
});

test('mitigation witnesses check the shared path, raw gates and additive switching point', () => {
  close(circulationRisk(0.02, 0.10), (200 + 98) / 10000);
  close(circulationRisk(0, 0.1), 0.01);
  close(circulationRisk(0.02, 0), 0.02);
  close(circulationRisk(1, 0.3), 1);
  const initial = mitigationTrade(0.02, 0.60);
  const [current, pumps, feed] = initial.options;
  assert.equal(current.eligible, false);
  assert.equal(pumps.eligible, true);
  assert.equal(feed.eligible, true);
  close(pumps.risk, (200 + 24.5) / 10000);
  close(feed.risk, (50 + 99.5) / 10000);
  close(initial.margin, -0.11);
  assert.deepEqual(initial.winners.map(option => option.id), ['pumps']);
  close(initial.switchWeight, 10 / 13);
  assert.deepEqual(mitigationTrade(0.02, 10 / 13).winners.map(option => option.id), ['pumps', 'feed']);
  assert.deepEqual(mitigationTrade(0.02, 0.80).winners.map(option => option.id), ['feed']);
  assert.deepEqual(mitigationTrade(0.03, 0).winners.map(option => option.id), ['feed']);
  assert.deepEqual(mitigationTrade(0.08, 1).winners, []);
  assert.equal(mitigationTrade(0, 1).switchWeight, null);
  const sharedAtPumpGate = (riskGate - 0.05 ** 2) / (1 - 0.05 ** 2);
  assert.ok(mitigationTrade(sharedAtPumpGate, 0.5).options[1].eligible);
  assert.ok(!mitigationTrade(sharedAtPumpGate + 0.000001, 0.5).options[1].eligible);
});

test('Alder capstone eligibility changes before the upper bound of the credible range', () => {
  const atEstimate = mitigationTrade(0.04, 0.6);
  const [feed] = atEstimate.options.filter(option => option.eligible);
  assert.deepEqual(atEstimate.winners.map(option => option.id), ['feed']);
  close(feed.risk, (100 + 99) / 10000);
  const residualSharedAtGate = (riskGate - 0.01) / (1 - 0.01);
  const baselineSharedAtGate = 4 * residualSharedAtGate;
  close(baselineSharedAtGate, 2 / 33);
  close(mitigationTrade(baselineSharedAtGate, 0.6).options[2].risk, riskGate);
  assert.deepEqual(mitigationTrade(baselineSharedAtGate, 0.6).winners.map(option => option.id), ['feed']);
  assert.deepEqual(mitigationTrade(baselineSharedAtGate + 0.000001, 0.6).winners, []);
  const upperBound = mitigationTrade(0.08, 0.6);
  close(upperBound.options[2].risk, 0.0298);
  assert.ok(upperBound.options.every(option => !option.eligible));
});

test('matrix scores follow the codes while average losses follow the estimates', () => {
  const start = compareRisks(3, 0.02, 2);
  assert.deepEqual(start.scores, { a: 3, b: 4 });
  close(start.losses.a, 0.12);
  close(start.losses.b, 0.04);
  assert.deepEqual([start.byScore, start.byLoss], ['B', 'A']);
  assert.equal(compareRisks(4, 0.02, 2).byScore, 'tie');
  const recoded = compareRisks(5, 0.02, 2);
  assert.equal(recoded.byScore, 'A');
  assert.deepEqual(recoded.losses, start.losses);
  const moved = compareRisks(3, 0.09, 9);
  assert.deepEqual(moved.scores, start.scores);
  close(moved.losses.b, 0.81);
  assert.equal(moved.byLoss, 'B');
});

test('fault-tree paths add up and agree with the unrelated product only without a shared feed', () => {
  const base = circulationPaths(0.02, 0.1, 0.1);
  close(base.shared + base.pair, base.top);
  close(base.top, 298 / 10000);
  close(base.unrelated, 0.118 ** 2);
  assert.ok(base.unrelated < base.shared);
  const unshared = circulationPaths(0, 0.1, 0.2);
  close(unshared.top, 0.02);
  close(unshared.unrelated, unshared.top);
  close(circulationPaths(0.02, 0.05, 0.05).top, 224.5 / 10000);
  close(circulationPaths(0.01, 0.1, 0.1).top, 0.0199);
});

test('current pumps can pass the limit and win, and treating pumps as unrelated is too low once the feed can fail', () => {
  const trade = mitigationTrade(0.01, 0.20);
  assert.ok(trade.options.every(option => option.eligible));
  assert.deepEqual(trade.winners.map(option => option.id), ['baseline']);
  for (let shared = 0; shared <= 10; shared++) for (const local of [5, 10, 50]) {
    const { top, unrelated } = circulationPaths(shared / 100, local / 100, local / 100);
    assert.equal(top - unrelated > 1e-9, shared > 0);
  }
});
