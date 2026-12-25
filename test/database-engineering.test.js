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
  blockRangeReasons, blockRanges, coverageHistory, crashState, explainWork, filterAfterJoin, indexWork, joinStations, poolSchedule, radiusSearch, replicaState,
  searchNeighbors, shardLoad, trailingMeans, versionPages,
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

test('trailing frame keeps a reading on its edge and drops it one second later', () => {
  const last = options => trailingMeans({ frame: 'seconds', span: 300, ...options }).at(-1);
  assert.deepEqual([last({ lastAt: 480 }).mean, last({ lastAt: 480 }).used], [17, [180, 480]]);
  assert.deepEqual([last({ lastAt: 481 }).mean, last({ lastAt: 481 }).used], [20, [481]]);
  assert.equal(last({ lastAt: 600, frame: 'rows' }).mean, 17);
});

test('a restart keeps exactly the changes whose commit record was flushed', () => {
  assert.deepEqual(crashState(1).restarted, { A: 10, B: null });
  assert.deepEqual(crashState(2).restarted, { A: 10, B: 11.5 });
  // The checkpoint has stored T2's row in the file, yet its commit is missing.
  assert.equal(crashState(4).file.A, 12);
  assert.deepEqual(crashState(4).restarted, { A: 10, B: 11.5 });
  assert.deepEqual(crashState(5).restarted, { A: 12, B: 11.5 });
  for (let moment = 0; moment < 6; moment += 1) {
    const { told, restarted } = crashState(moment);
    assert.ok(!told.T1 || restarted.B === 11.5, 'an honest answer survives');
    assert.ok(!told.T2 || restarted.A === 12, 'an honest answer survives');
  }
  assert.ok(crashState(1, { replyEarly: true }).told.T1 && crashState(1, { replyEarly: true }).restarted.B === null);
});

test('a pool never lends more connections than it has', () => {
  for (const size of [1, 2, 4, 6]) {
    const requests = poolSchedule({ size, hold: 40 });
    for (const { starts } of requests) assert.ok(requests.filter(other => other.starts <= starts && other.ends > starts).length <= size);
    assert.equal(requests.every(({ waits }) => waits === 0), size >= 4);
  }
});

test('waiting for the standby removes the loss and makes answers later', () => {
  const state = acknowledge => replicaState({ time: 6, link: 0.5, replay: 1.5, acknowledge });
  assert.deepEqual([state('primary').told, state('primary').lost], [6, 1]);
  for (const acknowledge of ['received', 'applied']) assert.equal(state(acknowledge).lost, 0);
  assert.ok(state('applied').told < state('received').told && state('received').told < 6);
});

test('time placement loads one shard and hashing cannot split one busy station', () => {
  assert.deepEqual(shardLoad({ rule: 'time', shards: 4, busy: 10 }).totals, [0, 0, 0, 80]);
  assert.deepEqual(shardLoad({ rule: 'hash', shards: 4, busy: 10 }).totals, [20, 20, 20, 20]);
  assert.equal(Math.max(...shardLoad({ rule: 'hash', shards: 4, busy: 120 }).totals), 130);
});

test('vacuum reuses places unless an open snapshot still needs the versions', () => {
  const pages = options => versionPages({ minutes: 6, ...options });
  assert.equal(pages({ vacuum: true }).pages.length, 1);
  const held = pages({ vacuum: true, reportFrom: 2 });
  assert.deepEqual([held.live, held.read + held.held, held.pages.length], [3, 12, 3]);
  assert.deepEqual([pages({ vacuum: false }).live, pages({ vacuum: false }).dead], [3, 18]);
});

test('box index finds every station that a full distance scan finds', () => {
  for (const x of [-8, 0, 5]) for (const y of [-6, 0, 8]) for (const radius of [1, 5, 9]) {
    const { groups, matches } = radiusSearch({ x, y, radius });
    assert.equal(matches, groups.flatMap(({ sites }) => sites).filter(({ distance }) => distance <= radius).length);
  }
  assert.deepEqual([radiusSearch({ x: 0, y: 0, radius: 5 }).matches, radiusSearch({ x: 0, y: 0, radius: 5 }).corners], [3, 2]);
});

test('block ranges are never skipped while they hold a wanted row', () => {
  const read = options => blockRanges(options).filter(range => range.read).length;
  assert.equal(read({ late: 0, from: 125 }), 1);
  assert.equal(read({ late: 5, from: 125 }), 3);
  for (let late = 0; late <= 5; late += 1) for (let from = 0; from <= 705; from += 5) {
    const ranges = blockRanges({ late, from });
    assert.ok(ranges.every(range => range.read || range.matches === 0));
    assert.ok(ranges.reduce((sum, range) => sum + range.matches, 0) >= 15);
  }
});

test('the reason given for each block range is true at every setting', () => {
  let explainedByLateRow = 0;
  for (let late = 0; late <= 5; late += 1) for (let from = 0; from <= 705; from += 5) {
    const reasons = blockRangeReasons({ late, from });
    const read = blockRanges({ late, from }).filter(range => range.read);
    assert.equal(reasons.own.length + reasons.late.length + reasons.wasted.length, read.length);
    assert.equal(reasons.own.length, Math.floor(from / 120) === Math.floor((from + 14) / 120) ? 1 : 2);
    if (read.length > reasons.own.length && !reasons.wasted.length) explainedByLateRow += 1;
  }
  assert.ok(explainedByLateRow > 0);
});

test('WHERE after a left join removes placeholders for having no time and readings for being early', () => {
  for (const cutoff of [0, 120, 181, 481]) {
    const groups = filterAfterJoin(cutoff);
    const report = joinStations('left', cutoff, true);
    assert.equal(groups.flatMap(({ rows }) => rows).length, 5);
    for (const { station, rows, removed } of groups) {
      const result = report.find(row => row.station === station);
      assert.equal(rows.filter(({ kept }) => kept).length, result?.rows ?? 0);
      assert.equal(removed === null, Boolean(result));
      if (removed === 'early') assert.ok(rows.every(({ time }) => time < cutoff && time !== null));
      if (removed === 'placeholder') assert.equal(station, 'C');
    }
  }
});

test('the vector prompt compares budgets that exist, and only East has to compute every distance', () => {
  const needed = query => { for (let budget = 1; budget <= 9; budget += 1) { const result = searchNeighbors(query, budget); if (result.recall === 1) return [budget, result.discovered.length]; } return null; };
  assert.deepEqual(['east', 'central', 'west'].map(needed).map(([, computed]) => computed), [9, 7, 3]);
});

test('a hot station shares its shard only while the others stay there', () => {
  for (let shards = 2; shards <= 4; shards += 1) for (let busy = 10; busy <= 120; busy += 10) {
    const { totals } = shardLoad({ rule: 'hash', shards, busy });
    assert.ok(totals.every(value => value > 0), 'new readings reach every machine');
    assert.equal(Math.max(...totals) >= busy, true);
  }
});
