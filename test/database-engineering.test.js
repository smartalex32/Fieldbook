import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/database-engineering/course.js';
import {
  expectedMinutes, missing, qualityQuery, rolling, sqliteSchema, stationCounts,
} from '../src/courses/database-engineering/content/sql.js';
import {
  coverageHistory, explainWork, indexWork, joinStations, searchNeighbors,
} from '../src/courses/database-engineering/labs/models.js';

test('database engineering course indexes with complete scope and backward prerequisites', () => {
  const [indexed] = indexCatalog([course]).courses;
  const allLessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const plan = readFileSync(new URL('../docs/database-engineering-course-plan.md', import.meta.url), 'utf8');
  const taught = new Set();
  const labs = new Set();
  assert.equal(course.id, 'database-engineering');
  assert.deepEqual(course.curriculum.map(group => group.units.length), [2, 3, 2]);
  assert.equal(allLessons.length, 24);
  assert.equal(indexed.lessonsById.size, allLessons.length);
  assert.equal(course.overview.minutes, 60 + allLessons.reduce((sum, lesson) => sum + lesson.minutes, 0));
  for (const lesson of allLessons) {
    assert.ok(lesson.prerequisites.every(id => taught.has(id)), lesson.id);
    assert.ok(lesson.sources.every(source => /^DB-\d\d/.test(source.label) && source.url.startsWith('https://')));
    assert.ok(plan.includes('| ' + lesson.id + ' |'), lesson.id);
    assert.ok(lesson.knowledgeCheck.questions.every(question => question.lessonId === lesson.id));
    if (lesson.lab) labs.add(lesson.lab);
    taught.add(lesson.id);
  }
  assert.deepEqual([...labs].sort(), Object.keys(course.labs).sort());
  for (const { units } of course.curriculum) {
    for (const unit of units) {
      assert.equal(unit.assessment.questions.length, 2);
      assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
    }
  }
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const mapped = new Set(coverage.match(/db-[a-z0-9]+(?:-[a-z0-9]+)+/g));
  assert.deepEqual(mapped, taught);
});

test('join model reproduces observed, missing and unmatched temperatures', () => {
  assert.deepEqual(joinStations('left', 120), [
    { station: 'A', times: [180, 480], rows: 2, measurements: 2, mean: 17 },
    { station: 'B', times: [180], rows: 1, measurements: 0, mean: null },
    { station: 'C', times: [], rows: 1, measurements: 0, mean: null },
  ]);
  assert.deepEqual(joinStations('inner', 181).map(row => [row.station, row.times]), [['A', [480]]]);
  assert.deepEqual(joinStations('inner', 481), []);
  assert.ok(joinStations('left', 481).every(row => row.rows === 1 && row.times.length === 0));
});

test('packed tree visits and supported lookup types depend on indexed size and query', () => {
  assert.deepEqual(indexWork(100, 'equality'), {
    levels: [1], leafReads: 1, treeVisits: 1, runCandidates: 4, hashEligible: true,
  });
  assert.deepEqual(indexWork(100_000_000, 'range'), {
    levels: [1, 50, 5000, 500000], leafReads: 2, treeVisits: 5, runCandidates: 4, hashEligible: false,
  });
});

test('plan model distinguishes expression, broad matches, absent index and stale estimates', () => {
  const caseWithRange = { indexed: true, range: true, broad: false, stale: false };
  assert.deepEqual(explainWork(caseWithRange), {
    scan: 'Index Scan', condition: 'Index condition', indexCost: 803, scanCost: 10000,
    estimatedRows: 200, actualRows: 200, candidates: 200, estimatedCost: 803,
  });
  for (const change of [{ range: false }, { indexed: false }, { broad: true }, { stale: true }]) {
    const result = explainWork({ ...caseWithRange, ...change });
    assert.equal(result.scan, 'Seq Scan');
    assert.equal(result.candidates, 1_000_000);
  }
  assert.equal(explainWork({ ...caseWithRange, stale: true }).estimatedRows, 10_000);
});

test('isolation model distinguishes pending changes, committed write skew and a full retry', () => {
  const repeatable = coverageHistory('repeatable-read');
  const serial = coverageHistory('serializable');
  assert.deepEqual(repeatable.slice(0, 5), serial.slice(0, 5));
  assert.deepEqual(repeatable.map(frame => frame.active), [2, 2, 2, 2, 1, 0, 0]);
  assert.deepEqual(serial.map(frame => frame.active), [2, 2, 2, 2, 1, 1, 1]);
  assert.match(serial[5].event, /40001/);
  assert.match(serial.at(-1).event, /declines/);
});

test('fixed graph search finds full ground truth after expanding the connected graph', () => {
  const first = searchNeighbors('east', 2);
  assert.deepEqual(first.expanded, [0, 2]);
  assert.deepEqual(first.exact, [6, 7, 8]);
  assert.equal(first.recall, 0);
  for (const landmark of ['west', 'central', 'east']) {
    let previous = 0;
    for (let budget = 1; budget <= 9; budget += 1) {
      const result = searchNeighbors(landmark, budget);
      assert.equal(result.expanded.length, budget);
      assert.ok(result.recall >= previous);
      previous = result.recall;
    }
    const final = searchNeighbors(landmark, 9);
    assert.deepEqual(final.found, final.exact);
    assert.equal(final.recall, 1);
  }
});

test('published SQLite fixture and analytical queries return the taught results', t => {
  function query(sql) {
    return spawnSync('sqlite3', ['-batch', '-bail', '-separator', '|', ':memory:'], {
      input: 'PRAGMA foreign_keys = ON;\n' + sqliteSchema + '\n' + sql,
      encoding: 'utf8',
    });
  }
  const counts = query(stationCounts);
  if (counts.error?.code === 'ENOENT') {
    t.skip('sqlite3 CLI is optional for Fieldbook.');
    return;
  }
  assert.equal(counts.status, 0, counts.stderr);
  assert.equal(counts.stdout.trim(), 'A|2|2|17.0\nB|1|0|\nC|0|0|');
  for (const [sql, expected] of [
    [missing, 'C'],
    [rolling, 'A|180|14.0|12.0\nA|480|20.0|17.0\nB|180||'],
    [expectedMinutes, '120'],
    [qualityQuery, 'A|1'],
  ]) {
    const actual = query(sql);
    assert.equal(actual.status, 0, actual.stderr);
    assert.equal(actual.stdout.trim(), expected);
  }
  for (const [insert, error] of [
    ["INSERT INTO observation VALUES ('D', 180, 185, NULL);", /FOREIGN KEY constraint failed/],
    ["INSERT INTO observation VALUES ('A', 60, 65, 15);", /UNIQUE constraint failed/],
    ["INSERT INTO observation VALUES ('A', 65, 61, 15);", /CHECK constraint failed/],
    ["INSERT INTO observation VALUES ('A', 65, 68, 'bad');", /cannot store TEXT value in REAL column/],
    ["INSERT INTO observation VALUES ('A', 'bad', 'later', 15);", /cannot store TEXT value in INTEGER column/],
    ["INSERT INTO observation VALUES ('A', 120.5, 125, 15);", /cannot store REAL value in INTEGER column/],
  ]) {
    const invalid = query(insert);
    assert.notEqual(invalid.status, 0);
    assert.match(invalid.stderr, error);
  }
});
