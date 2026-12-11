import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { definitions } from '../src/courses.js';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/knowledge-graphs-semantic-engineering/course.js';
import { constructionState, typesFromSubclasses } from '../src/courses/knowledge-graphs-semantic-engineering/labs/construction-model.js';
import { candidateScore, identityView, revisionPaths } from '../src/courses/knowledge-graphs-semantic-engineering/labs/revision-model.js';
import { candidateProjection, dayProjection } from '../src/courses/knowledge-graphs-semantic-engineering/labs/revision-queries.js';
import { cosineSimilarity, retrievalMetrics, retrievalState } from '../src/courses/knowledge-graphs-semantic-engineering/labs/retrieval-model.js';

test('lesson order and cumulative practice match the published course plan', () => {
  const plan = readFileSync(new URL('../docs/knowledge-graphs-semantic-engineering-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const plannedIds = [...outline.matchAll(/\(`([\w-]+)`\)/g)].map(match => match[1]);
  const registered = createCatalog(definitions).coursesById.get(course.id);
  const seen = new Set();
  for (const { units } of course.curriculum) {
    for (const { lessons, assessment } of units) {
      assert.equal(lessons[0].intro, true);
      assert.ok(lessons.find(lesson => !lesson.intro).prerequisites.includes(lessons[0].id));
      for (const lesson of lessons) {
        assert.ok(lesson.prerequisites?.every(id => seen.has(id)) ?? true, lesson.id);
        assert.ok(lesson.sources.length && lesson.concepts.length, lesson.id);
        if (lesson.intro) {
          assert.ok(!lesson.lab && !lesson.questions.length && !lesson.examples, lesson.id);
        } else {
          assert.ok(lesson.questions.length && lesson.examples.length && lesson.outcome, lesson.id);
        }
        seen.add(lesson.id);
      }
      assert.ok(assessment.questions.every(question => lessons.some(lesson => question.lessonId === lesson.id)));
    }
  }
  assert.deepEqual([...seen], plannedIds);
  assert.equal(registered.assessments.size, 8);
});

test('subclass witnesses and serial reports change independently', () => {
  const starting = constructionState();
  assert.equal(starting.assertedComponents, 0);
  assert.equal(starting.inferredComponents, 1);
  assert.deepEqual(starting.derived.map(triple => triple[2]), ['Pump', 'Component']);
  assert.equal(starting.violations, 1);
  const broken = constructionState({ pumpSubclass: false });
  assert.deepEqual(broken.derived.map(triple => triple[2]), ['Pump']);
  assert.equal(broken.inferredComponents, 0);
  assert.equal(broken.violations, 1);
  const repaired = constructionState({ serial: true });
  assert.equal(repaired.violations, 0);
  assert.equal(repaired.inferredComponents, 1);
  assert.equal(repaired.serialCount, 1);
  const empty = constructionState({ pumpType: false, circulationSubclass: false, pumpSubclass: false, serial: false });
  assert.equal(empty.derived.length, 0);
  assert.equal(empty.violations, 1);
  assert.deepEqual(constructionState({ serial: 'yes', pumpSubclass: NaN }), starting);
  assert.deepEqual(typesFromSubclasses([['A', 'B'], ['B', 'A'], ['A', 'C'], ['B', 'C']], ['A']), ['A', 'B', 'C']);
});

test('revision paths preserve duplicates, cutoff, exclusive end and separate recorded time', () => {
  const defaultView = revisionPaths();
  assert.equal(defaultView.reports.length, 2);
  assert.deepEqual(defaultView.distinctReports, ['D1']);
  assert.deepEqual(revisionPaths({ day: 1 }).distinctReports, ['D1']);
  const thirdDay = revisionPaths({ day: 3 });
  assert.deepEqual(thirdDay.distinctReports, ['D1', 'D2']);
  assert.deepEqual(revisionPaths({ day: 4 }).distinctReports, ['D1', 'D2']);
  assert.equal(thirdDay.edges.find(edge => edge.object === 'D2').logged, 4);
  assert.ok(thirdDay.edges.every(edge => !(edge.subject === 'T1' && edge.object === 'D1')));
  assert.deepEqual(revisionPaths({ depth: 1 }).reports, []);
  assert.deepEqual(revisionPaths({ day: -1, depth: 90000, cycle: 'yes' }), defaultView);
  const withCycle = revisionPaths({ depth: 3, cycle: true });
  assert.equal(withCycle.walks.length, 6);
  assert.equal(withCycle.walks.filter(path => path.at(-1).object === 'R-17').length, 2);
  assert.deepEqual(withCycle.distinctReports, ['D1']);
});

test('record linkage retains both source keys and refuses unsupported confirmation', () => {
  assert.equal(candidateScore({ name: true, model: true, station: true }), 0.90);
  assert.equal(candidateScore({ name: true }), 0.30);
  assert.equal(candidateScore({ name: true, model: true, station: true, serial: true }), 1);
  assert.equal(candidateScore({ name: 1 }), 0);
  for (const inventory of ['missing', 'conflicting', 'toString']) {
    assert.equal(identityView(inventory, true).confirmed, false);
    assert.equal(identityView(inventory, true).rows.length, 2);
  }
  assert.equal(identityView('same', false).rows.length, 2);
  assert.deepEqual(identityView('same', true).rows, [{ asset: 'Pump17', sourceIds: ['REG-A', 'REG-B'] }]);
});

test('copyable projections use the selected revision and preserve raw identity', () => {
  const dayTwo = dayProjection(revisionPaths({ day: 2, depth: 1 }), 'sparql');
  assert.match(dayTwo, /st:T1 st:hasReport st:D1/);
  assert.match(dayTwo, /st:T2 st:hasReport st:D1/);
  assert.match(dayTwo, /rdf:subject st:T1 ; rdf:predicate st:hasReport ; rdf:object st:D1 ;\n   st:source "Report ledger v1" ; st:validFrom 1 ; st:validUntil 3 ; st:recordedDay 1/);
  assert.doesNotMatch(dayTwo, /st:D2|st:seeAlso/);
  const dayThree = dayProjection(revisionPaths({ day: 3, cycle: true }), 'cypher');
  assert.match(dayThree, /\(T1\)-\[:HAS_REPORT \{source: "Report ledger v2", from: 3, until: 5, logged: 4\}\]->\(D2\)/);
  assert.match(dayThree, /\(D1\)-\[:SEE_ALSO .*\]->\(R17\)/);

  const { candidates } = identityView('same', true);
  assert.deepEqual(candidates.map(({ source, asset, assetKey }) => [source, asset, assetKey]), [
    ['REG-A', 'Pump17', 'NS-044'], ['REG-B', 'Pump22', 'NS-044'],
  ]);
  assert.match(candidateProjection(candidates, 'sparql'), /st:REG-B .*st:candidateAsset st:Pump22/);
  assert.match(candidateProjection(candidates, 'cypher'), /id: "REG-B".*verifiedInventoryKey: "NS-044".*id: "Pump22"/);
});

test('lesson query blocks match the scripts available in Sources', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const code = id => lessons.find(lesson => lesson.id === id).examples[0].text.match(/~~~\w+\n([\s\S]+?)\n~~~/)[1];
  const file = name => readFileSync(new URL(
    '../src/courses/knowledge-graphs-semantic-engineering/examples/' + name, import.meta.url
  ), 'utf8').trim();
  assert.equal(code('sparql-queries').replace(/\n\n/, '\n'), file('test-evidence.rq').replace(/\n\n/, '\n'));
  assert.equal(code('cypher-queries') + ';', file('station.cypher').split(';\n\n')[1]);
});

test('rank witnesses agree across lexical, cosine and graph-assisted retrieval', () => {
  const cases = [
    ['lexical', ['C', 'A', 'D'], 0.5, 0.5],
    ['embedding', ['A', 'C', 'B'], 0.5, 1],
    ['graph', ['A', 'B', 'C'], 1, 1],
  ];
  for (const [method, ids, ratio, reciprocalRank] of cases) {
    const state = retrievalState({ method });
    assert.deepEqual(state.results.map(result => result.id), ids.slice(0, 2));
    assert.equal(state.metrics.precision, ratio);
    assert.equal(state.metrics.recall, ratio);
    assert.equal(state.metrics.reciprocalRank, reciprocalRank);
    assert.deepEqual(retrievalState({ method, k: 3 }).results.map(result => result.id), ids);
  }
  assert.equal(cosineSimilarity([1, 0], [3, 4]), 0.6);
  assert.equal(cosineSimilarity([1, 0], [-1, 0]), -1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  for (const invalid of [[0, 0], [1], [2, Infinity], ['1', 0], null]) {
    assert.equal(cosineSimilarity([1, 0], invalid), null);
  }
});

test('retrieval handles duplicate evidence, zero support and invalid restored selection', () => {
  assert.deepEqual(retrievalState({ method: 'unknown', k: -1 }), retrievalState());
  assert.deepEqual(retrievalState({ k: 0 }).metrics, {
    hits: 0, returned: 0, relevant: 2, precision: null, recall: 0, reciprocalRank: 0,
  });
  assert.deepEqual(retrievalState({ question: 'unrecorded' }), {
    results: [],
    metrics: { hits: 0, returned: 0, relevant: 0, precision: null, recall: null, reciprocalRank: null },
    answerable: false,
  });
  assert.deepEqual(retrievalMetrics(['B', 'B', 'C'], ['A', 'B', 'B'], 2), {
    hits: 1, returned: 2, relevant: 2, precision: 0.5, recall: 0.5, reciprocalRank: 1,
  });
});
