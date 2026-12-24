import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { definitions } from '../src/courses.js';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/knowledge-graphs-semantic-engineering/course.js';
import { diagrams } from '../src/courses/knowledge-graphs-semantic-engineering/content/diagrams.js';
import { constructionState, typesFromSubclasses } from '../src/courses/knowledge-graphs-semantic-engineering/labs/construction-model.js';
import { candidateScore, identityView, reportLedger, revisionPaths } from '../src/courses/knowledge-graphs-semantic-engineering/labs/revision-model.js';
import { candidateProjection, dayProjection, projectedQueries } from '../src/courses/knowledge-graphs-semantic-engineering/labs/revision-queries.js';
import { cosineSimilarity, documents, question, retrievalMetrics, retrievalState, sharedWords } from '../src/courses/knowledge-graphs-semantic-engineering/labs/retrieval-model.js';
import { migrateEvidence, reportKnown, reviewPair } from '../src/courses/knowledge-graphs-semantic-engineering/labs/integration-models.js';
import { evidenceFacts, evidenceQuery, expansionWork } from '../src/courses/knowledge-graphs-semantic-engineering/labs/query-models.js';
import { readStatements, storedResults } from '../src/courses/knowledge-graphs-semantic-engineering/labs/record-models.js';
import { applyRules, partVerdicts, readBlank, shareFacts } from '../src/courses/knowledge-graphs-semantic-engineering/labs/rule-models.js';
import { collectEvidence, offsetScores, relationDistance } from '../src/courses/knowledge-graphs-semantic-engineering/labs/search-models.js';
import { releaseReport } from '../src/courses/knowledge-graphs-semantic-engineering/labs/shape-model.js';

const courseFile = name => readFileSync(new URL('../src/courses/knowledge-graphs-semantic-engineering/' + name, import.meta.url), 'utf8');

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
  assert.deepEqual(identityView('same', true).rows, [{ asset: 'Pump41', sourceIds: ['ROW-1', 'ROW-2'] }]);
});

test('copyable projections use the selected revision and preserve raw identity', () => {
  const dayTwo = dayProjection(revisionPaths({ day: 2, depth: 1 }), 'sparql');
  assert.match(dayTwo, /st:T1 st:hasReport st:D1/);
  assert.match(dayTwo, /st:T2 st:hasReport st:D1/);
  assert.match(dayTwo, /rdf:subject st:T1 ; rdf:predicate st:hasReport ; rdf:object st:D1 ;\n   st:source "Report ledger v2" ; st:validFrom 1 ; st:validUntil 3 ; st:recordedDay 4/);
  assert.doesNotMatch(dayTwo, /st:T1 st:hasReport st:D2|st:seeAlso/);
  for (const day of [1, 2, 3, 4]) {
    const text = dayProjection(revisionPaths({ day }), 'sparql');
    assert.equal(text.match(/rdf:predicate st:hasReport/g).length, reportLedger.length, 'the data keeps all four ledger entries');
    assert.match(text, /st:validUntil 5 ; st:recordedDay 1 ; st:replacedDay 4/);
    assert.equal(text.match(/^st:T\d st:hasReport/gm).length, 2, 'only the entries in force become links');
  }
  assert.match(projectedQueries.distinctReports.sparql, /SELECT DISTINCT \?report WHERE/);
  assert.match(projectedQueries.distinctReports.cypher, /RETURN DISTINCT r\.id/);
  const dayThree = dayProjection(revisionPaths({ day: 3, cycle: true }), 'cypher');
  assert.match(dayThree, /\(T1\)-\[:HAS_REPORT \{source: "Report ledger v2", from: 3, until: 5, logged: 4\}\]->\(D2\)/);
  assert.match(dayThree, /\(D1\)-\[:SEE_ALSO .*\]->\(R17\)/);

  const { candidates } = identityView('same', true);
  assert.deepEqual(candidates.map(({ source, asset, assetKey }) => [source, asset, assetKey]), [
    ['ROW-1', 'Pump41', 'NS-044'], ['ROW-2', 'Pump42', 'NS-044'],
  ]);
  assert.match(candidateProjection(candidates, 'sparql'), /st:ROW-2 .*st:candidateAsset st:Pump42/);
  assert.match(candidateProjection(candidates, 'cypher'), /id: "ROW-2".*verifiedInventoryKey: "NS-044".*id: "Pump42"/);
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

test('every lesson has a drawing, and each drawing, caption and lab has a place', () => {
  const { lessons, labs } = createCatalog(definitions).coursesById.get(course.id);
  for (const { id, concepts, figureAfter, conceptFigures = {}, illustration } of lessons) {
    const titles = concepts.map(concept => concept.title);
    assert.ok(illustration && figureAfter, id);
    assert.ok([figureAfter, ...Object.keys(conceptFigures)].every(title => titles.includes(title)), id);
  }
  const placed = lessons.flatMap(({ id, conceptFigures = {} }) => [id, ...Object.values(conceptFigures).flat()]).sort();
  assert.deepEqual(placed, Object.keys(diagrams).sort());
  const drawn = readdirSync(new URL('../src/courses/knowledge-graphs-semantic-engineering/figures/', import.meta.url))
    .flatMap(name => [...courseFile('figures/' + name).split('export default')[1].matchAll(/'?([\w-]+)'?: \[\d+, \w+\]/g)].map(match => match[1])).sort();
  assert.deepEqual(drawn, placed);
  assert.deepEqual(new Set(lessons.flatMap(({ lab }) => lab ?? [])), new Set(Object.keys(labs)));
});

test('where a result is stored decides what survives and what can be cited', () => {
  const kept = place => storedResults(place, 3).filter(run => run.kept).map(run => run.id);
  assert.deepEqual(kept('pump'), ['Test19']);
  assert.deepEqual(kept('link'), ['Test17', 'Test18', 'Test19']);
  assert.deepEqual(kept('run'), ['Test17', 'Test18', 'Test19']);
  assert.deepEqual(['pump', 'link', 'run'].map(place => storedResults(place, 1)[0].citable), [false, false, true]);
});

test('a repeated line adds no statement and a quoted name breaks the path', () => {
  const read = readStatements(6);
  assert.deepEqual([read.read.length, read.statements.length, read.repeated, read.reachesReport], [6, 5, 1, true]);
  assert.equal(readStatements(4).reachesReport, false);
  assert.equal(readStatements(6, true).reachesReport, false);
  assert.deepEqual(readStatements(0).statements, []);
});

test('the four RDFS rules agree with the subclass model and stop when nothing is new', () => {
  const facts = [['Pump17', 'type', 'CirculationPump'], ['CirculationPump', 'subClassOf', 'Pump'], ['Pump', 'subClassOf', 'Component']];
  assert.deepEqual(applyRules(facts), [[['Pump17', 'type', 'Pump']], [['Pump17', 'type', 'Component']]]);
  assert.deepEqual(applyRules(facts).flat().map(fact => fact[2]), constructionState().derived.map(triple => triple[2]));
  assert.deepEqual(applyRules([...facts, ['Component', 'subClassOf', 'CirculationPump']]).flat().map(fact => fact[2]), ['Pump', 'Component']);
  assert.deepEqual(applyRules([['Pump17', 'hasTest', 'Test17'], ['hasTest', 'subPropertyOf', 'hasEvidence']]), [[['Pump17', 'hasEvidence', 'Test17']]]);
  assert.deepEqual(applyRules([['Pump17', 'hasTest', 'Test17'], ['hasTest', 'domain', 'Pump'], ['hasTest', 'range', 'TestRun']]),
    [[['Pump17', 'type', 'Pump'], ['Test17', 'type', 'TestRun']]]);
  assert.deepEqual(applyRules([]), []);
});

test('identity copies facts both ways, and open lists leave a claim open', () => {
  assert.deepEqual(shareFacts([['A', 'hasTest', 'T1'], ['B', 'hasTest', 'T2']], ['A', 'B']), [['B', 'hasTest', 'T1'], ['A', 'hasTest', 'T2']]);
  const cases = [[{}, 'open', 'open'], [{ pumps: 1 }, 'follows', 'open'], [{ others: 1 }, 'open', 'ruled out'],
    [{ complete: true }, 'ruled out', 'follows'], [{ pumps: 1, complete: true }, 'follows', 'follows'], [{ pumps: 1, others: 1, complete: true }, 'follows', 'ruled out']];
  for (const [parts, some, only] of cases) assert.deepEqual(partVerdicts(parts), { some, only });
  assert.deepEqual(['blank', 'stated', 'none'].map(statement => readBlank(statement).hasSerial), ['unknown', 'yes', 'no']);
  assert.deepEqual(['blank', 'stated', 'none'].map(statement => readBlank(statement).passes), [false, true, false]);
});

test('the step-by-step query reads the facts of station.ttl and gives the published row', () => {
  const turtle = courseFile('examples/station.ttl');
  const block = id => turtle.match(new RegExp(`^st:${id.replace('-', '')} a st:[\\s\\S]*?\\.$`, 'm'))[0];
  const names = { flow: 'flowLitresPerSecond', minimumFlow: 'minimumFlowLitresPerSecond' };
  const values = { 'clean filter': 'st:CleanFilter12V', 'clogged filter': 'st:CloggedFilter12V' };
  for (const [subject, relation, object] of evidenceFacts) {
    const line = block(subject).split(/[;\n]/).find(part => part.includes(`st:${names[relation] ?? relation} `));
    assert.ok(line?.includes(typeof object === 'number' ? object.toFixed(2) : values[object] ?? object), [subject, relation, object].join(' '));
  }
  const runs = options => evidenceQuery(options).map(rows => rows.length);
  assert.deepEqual(runs(), [1, 2, 1, 1, 1]);
  const [row] = evidenceQuery().at(-1);
  assert.deepEqual([row['?run'], row['?flow'], row['?report']], ['Test17', 0.43, 'Report17']);
  assert.deepEqual(runs({ minimum: 0.43 }), [1, 2, 1, 1, 1]);
  assert.deepEqual(runs({ minimum: 0.44 }), [1, 2, 1, 0, 0]);
  assert.deepEqual(runs({ sameCondition: false }), [1, 2, 2, 2, 2]);
  assert.equal(evidenceQuery({ reportLinked: false }).at(-1)[0]['?report'], undefined);
});

test('an index shortens the lookup and leaves the spread of the search', () => {
  assert.deepEqual(expansionWork({ pumps: 2, tests: 3, reports: 2 }), { levels: [2, 6, 12], visits: 20, paths: 12, recordsRead: 1 });
  assert.equal(expansionWork({ pumps: 2, tests: 3, reports: 2, indexed: false }).recordsRead, 40);
  assert.equal(expansionWork({ pumps: 4, tests: 4, reports: 4 }).paths, 64);
});

test('a score only suggests a review and the inventory key decides', () => {
  assert.deepEqual([reviewPair().score, reviewPair().outcome], [0.9, 'to review']);
  assert.equal(reviewPair({ model: false }).outcome, 'unresolved');
  assert.equal(reviewPair({ inventory: 'conflicting', confirm: true }).outcome, 'conflict');
  assert.equal(reviewPair({ inventory: 'same', threshold: 1 }).outcome, 'may be confirmed');
  assert.equal(reviewPair({ inventory: 'same', confirm: true }).rows.length, 1);
  assert.equal(reviewPair({ confirm: true }).rows.length, 2);
});

test('the late report is known from day 4 and applies from day 3', () => {
  const row = known => [1, 2, 3, 4].map(day => reportKnown({ day, known }).T1);
  for (const known of [1, 2, 3]) assert.deepEqual(row(known), ['D1', 'D1', 'D1', 'D1']);
  assert.deepEqual(row(4), ['D1', 'D1', 'D2', 'D2']);
  for (const day of [1, 2, 3, 4]) {
    const latest = Object.fromEntries(revisionPaths({ day }).reports.map(([run, report]) => [run.object, report.object]));
    assert.deepEqual(reportKnown({ day, known: 4 }), latest);
  }
});

test('only the check on names notices a swapped record', () => {
  assert.deepEqual(migrateEvidence().checks, { broad: true, count: true, names: true });
  assert.deepEqual(migrateEvidence().broad, ['Test17', 'Sim17', 'Run9']);
  assert.deepEqual(migrateEvidence({ swapped: true }).checks, { broad: true, count: true, names: false });
  assert.deepEqual(migrateEvidence({ unclear: 'measured' }).measured, ['Test17', 'Run9']);
  assert.deepEqual(migrateEvidence({ unclear: 'drop' }).checks, { broad: false, count: true, names: true });
});

test('the shape reports count and datatype separately and can select nothing', () => {
  const components = options => releaseReport(options).results.map(({ component }) => component);
  assert.deepEqual(components(), ['minCount']);
  assert.deepEqual(components({ serial: 'string' }), []);
  assert.deepEqual(components({ serial: 'integer' }), ['datatype']);
  assert.deepEqual(components({ serial: 'two' }), []);
  assert.deepEqual(components({ serial: 'two', atMostOne: true }), ['maxCount']);
  assert.deepEqual(components({ target: 'class' }), ['minCount']);
  const empty = releaseReport({ target: 'class', subclassInFile: false });
  assert.deepEqual([empty.focus, empty.conforms], [[], true]);
  assert.equal(releaseReport({ subclassInFile: false }).focus.length, 1, 'a target by name needs no class');
  assert.equal(releaseReport().results.length, constructionState().violations);
});

test('translation distances match the worked examples', () => {
  assert.equal(relationDistance([1, 0], [0, 2], [1, 2]), 0);
  assert.equal(relationDistance([1, 0], [0, 2], [4, 2]), 3);
  assert.equal(relationDistance([2, 1], [-1, 1], [1, 4]), 2);
  assert.deepEqual([3, -1].map(end => relationDistance([1], [0], [end])), [2, 2]);
  assert.deepEqual([3, -1].map(end => relationDistance([1], [1], [end])), [1, 3]);
  assert.equal(offsetScores([0, 2]).shortfall, 0);
  assert.ok(offsetScores([2, 0]).recorded > offsetScores([2, 0]).other);
});

test('old and simulated passages can crowd out the measured report', () => {
  const handed = options => collectEvidence(options).handed.map(({ id }) => id);
  assert.deepEqual(handed(), ['RequirementsV0', 'RequirementsV1', 'Guide4']);
  assert.deepEqual(handed({ currentOnly: true, skipSimulations: true }), ['RequirementsV1', 'Guide4', 'Report17']);
  assert.deepEqual(collectEvidence({ currentOnly: true, skipSimulations: true }).missing, []);
  assert.deepEqual(collectEvidence({ hops: 2, room: 5 }).missing, ['Report17']);
  assert.deepEqual(collectEvidence({ room: 1 }).missing, ['RequirementsV1', 'Report17']);
  assert.equal(collectEvidence({ room: 5 }).outdated, true);
});

test('the word counts are the words that question and passage really share', () => {
  assert.deepEqual(documents.map(({ passage }) => sharedWords(passage)), [['flow', 'R-17'], [], ['minimum', 'required', 'R-17'], ['pump']]);
  assert.deepEqual(documents.map(({ lexical }) => lexical), [2, 0, 3, 1]);
  const asked = question('R-17');
  assert.ok(courseFile('examples/capstone-packet.md').includes(asked));
  assert.ok(courseFile('content/retrieval.js').includes(asked));
  assert.ok(diagrams['judged-pool'][1].includes(asked));
});

test('the correction, not the test, generates the corrected report', () => {
  const turtle = courseFile('examples/station.ttl');
  const block = id => turtle.match(new RegExp(`^st:${id} a prov:[\\s\\S]*?\\.$`, 'm'))[0];
  assert.match(block('Measurement17'), /prov:value 0\.43 ;\s+prov:wasGeneratedBy st:Test17/);
  assert.match(block('Report17'), /prov:wasGeneratedBy st:Correction17/);
  assert.match(block('Report17'), /prov:wasRevisionOf st:Report17-v1/);
  assert.doesNotMatch(block('Report17'), /wasGeneratedBy st:Test17/);
});

test('captions carry the values that a drawing is about', () => {
  const values = {
    'station-evidence': ['0.40', '0.43', '0.46'], 'optional-or-required': ['0.44'], 'two-plans': ['12', '400'], 'graph-indexes': ['40'], 'sixty-four-walks': ['4', '16', '64'],
    'import-with-evidence': ['25.8', '60', '0.43'], 'sentence-to-candidates': ['0.43', '0.46'], 'entity-resolution': ['0.90', '0.80', 'P-022'], 'provenance-time': ['3 May', '0.41', '0.43'],
    'entity-activity-agent': ['3 May', '0.43'], 'report-revision': ['3 May', '4 May', '10 May', '0.41', '0.43'], 'named-graphs': ['0.41', '0.43'], 'release-gate': ['P-022', 'P-017'],
    'claim-against-source': ['0.46', '0.43'], 'finding-evidence': ['0.40', '0.43'], 'vector-bridge': ['3', '4', '25', '5'], directions: ['0.60', '−1'], 'graph-embeddings': ['3'], 'training-step': ['2', '1', '3'],
    'graphrag-architectures': ['0.40', '0.43'], 'missing-evidence': ['0.40', '0.46'], 'retrieval-evaluation': ['2 of 2', '1 of 2'], 'returned-and-needed': ['1', '2'], 'first-hit': ['0.5', '1'], 'claim-by-claim': ['0.40', '0.46', '0.43'],
  };
  for (const [id, expected] of Object.entries(values)) for (const value of expected) assert.ok(diagrams[id][1].includes(value), `${id} caption has no ${value}`);
});
