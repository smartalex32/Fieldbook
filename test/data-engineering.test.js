import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import dataEngineering from '../src/courses/data-engineering/course.js';
import { diagrams } from '../src/courses/data-engineering/content/diagrams.js';
import {
  applyStationChanges, dailyTasks, deliveryTrace, featureAt, feedSignals, joinStationHistory, madeFrom, reachedBy,
  readDuringRewrite, resample, runDailyTasks, scanPlan, sensorPipeline, sensorSchemaRead, sensorTimeline, shuffleLoad,
  timelineTimes, transformSensorBatch, uplinkBacklog,
} from '../src/courses/data-engineering/labs/models.js';

test('Data Engineering curriculum, coverage and assessments follow the manifest outline', () => {
  const catalog = createCatalog([dataEngineering]);
  const course = catalog.coursesById.get('data-engineering');
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(course.overview.discipline, 'ai-data');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 7);
  assert.equal(course.lessons.length, 19);
  assert.equal(course.assessments.size, 27);
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 19);
  for (const { id, concepts, figureAfter, conceptFigures } of course.lessons) {
    const titles = concepts.map(concept => concept.title);
    assert.ok([figureAfter, ...Object.keys(conceptFigures)].every(title => titles.includes(title)), id);
  }
  assert.deepEqual(
    course.lessons.flatMap(({ id, conceptFigures }) => [id, ...Object.values(conceptFigures).flat()]).sort(),
    Object.keys(diagrams).sort(),
  );
  assert.deepEqual(new Set(course.lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));
  assert.equal(catalog.resolveRoute('#course/data-engineering').lesson.id, 'de-workloads');
  assert.ok(units.every(unit => unit.assessment.task && unit.assessment.criteria.length === 3));
  assert.equal(course.capstone.criteria.length, 5);
  assert.ok(course.capstone.task.includes('fixture'));

  const plan = readFileSync(new URL('../docs/data-engineering-course-plan.md', import.meta.url), 'utf-8');
  const coverage = plan.split('## Coverage map\n')[1].split('## Outline\n')[0];
  assert.equal([...coverage.matchAll(/Berkeley outcome [1-8]/g)].length, 8);
  assert.equal([...coverage.matchAll(/RH ch\. \d+/g)].length, 11);
  assert.equal([...coverage.matchAll(/15445\.courses\.cs\.cmu\.edu\/fall2025\/notes\//g)].length, 10);
  for (const id of new Set(coverage.match(/\bde-[a-z-]+\b/g))) assert.ok(course.lessonsById.has(id), id);
  for (const lesson of course.lessons) {
    assert.ok(plan.includes(lesson.id), lesson.id);
    assert.ok(lesson.outcome && lesson.intuition && lesson.concepts.length >= 3, lesson.id);
    assert.ok(lesson.questions.length >= 2 && lesson.examples.length && lesson.sources.length, lesson.id);
    assert.ok(lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
  }
  for (const assessment of course.assessments.values()) {
    assert.ok(assessment.questions.every(question => course.lessonsById.has(question.lessonId)), assessment.id);
  }
});

test('course reference equations and Markdown maths parse in KaTeX', () => {
  const lessons = dataEngineering.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const concepts = lessons.flatMap(lesson => lesson.concepts.map(concept => concept.text));
  const inline = concepts.flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(match => match[1]));
  assert.ok(inline.length > 0);
  for (const expression of inline) assert.ok(katex.renderToString(expression, { throwOnError: true }));
  for (const entry of dataEngineering.reference.equations) {
    const expression = entry.text.match(/\\\[([^]+?)\\\]/)?.[1];
    assert.ok(expression, entry.title);
    assert.ok(katex.renderToString(expression, { throwOnError: true, displayMode: true }));
  }
});

test('pipeline reconciles attempts, keeps K values and blocks a duplicate dimension', () => {
  const base = sensorPipeline(false);
  assert.deepEqual(base.accepted.map(row => [row.key, row.kelvins]), [
    ['A/1', 292], ['A/2', 294], ['B/1', 296],
  ]);
  assert.deepEqual(base.records.map(row => row.status), [
    'accepted', 'accepted', 'accepted', 'replay', 'quarantined', 'quarantined',
  ]);
  assert.equal(base.records[4].reason, 'Invalid temperature or unit');
  assert.equal(base.records[5].sequence, '2');
  assert.equal(base.records[5].key, null);
  assert.equal(base.records[5].reason, 'Sequence must be a positive safe integer');
  assert.equal(base.accepted.length + base.replayed + base.quarantined, base.records.length);
  assert.equal(base.meanKelvins, 294);
  assert.equal(base.joined.length, 3);
  assert.ok(base.publishable);

  const duplicate = sensorPipeline(true);
  assert.deepEqual(duplicate.accepted, base.accepted);
  assert.deepEqual(duplicate.joined.map(row => row.key), ['A/1', 'A/1', 'A/2', 'A/2', 'B/1']);
  assert.deepEqual(duplicate.joined.slice(0, 2).map(row => row.match), ['Station A', 'Station A copy']);
  assert.equal(duplicate.joined.reduce((sum, row) => sum + row.kelvins, 0) / 5, 293.6);
  assert.equal(duplicate.publishable, false);
});

test('the capstone input can be copied into the pipeline with its original types and order', () => {
  const fixture = dataEngineering.capstone.task.match(/```json\n([^]+?)\n```/)?.[1];
  assert.ok(fixture, 'copyable JSON lines fixture');
  const attempts = fixture.split('\n').map(line => JSON.parse(line));
  const actual = transformSensorBatch(attempts, new Set(['A', 'B']));
  assert.deepEqual(actual, sensorPipeline(false).records);
});

test('pipeline rejects invalid physical values and distinguishes conflict from exact replay', () => {
  const baseline = { station: 'A', sequence: 1, value: 300, unit: 'K' };
  const candidates = [
    baseline, { ...baseline, value: 301 }, baseline,
    { ...baseline, sequence: 2, value: 0 },
    { ...baseline, sequence: 3, value: -273.15, unit: '°C' },
    { ...baseline, sequence: 4, value: Number.NaN },
    { ...baseline, sequence: 5, unit: 'F' },
    { ...baseline, sequence: 6, value: '300' },
    { ...baseline, station: 'C' },
  ];
  assert.deepEqual(transformSensorBatch(candidates, new Set(['A'])).map(record => record.reason), [
    'Valid observation',
    'Conflicting observation identity',
    'Identical observation',
    ...Array(5).fill('Invalid temperature or unit'),
    'Unknown station',
  ]);
  assert.deepEqual(transformSensorBatch([], new Set()), []);
});

test('pipeline requires a positive safe integer before forming an observation key', () => {
  const payload = { station: 'A', value: 300, unit: 'K' };
  const max = Number.MAX_SAFE_INTEGER;
  const invalid = [payload, ...[null, '1', 0, -1, 1.5, max + 1, NaN, Infinity].map(sequence => ({ ...payload, sequence }))];
  const minimum = { ...payload, sequence: 1 };
  const maximum = { ...payload, sequence: max };
  const records = transformSensorBatch([...invalid, minimum, maximum, minimum, maximum], new Set(['A']));
  for (const [index, attempt] of invalid.entries()) {
    assert.deepEqual(records[index], {
      ...attempt,
      attempt: index + 1,
      key: null,
      status: 'quarantined',
      reason: 'Sequence must be a positive safe integer',
    });
  }
  assert.deepEqual(records.slice(invalid.length).map(({ key, status, kelvins }) => [key, status, kelvins]), [
    ['A/1', 'accepted', 300], [`A/${max}`, 'accepted', 300],
    ['A/1', 'replay', undefined], [`A/${max}`, 'replay', undefined],
  ]);
});

test('published correction example reproduces both releases and checks retries', () => {
  const script = dataEngineering.capstone.task.match(/```js\n([\s\S]+?)\n```/)?.[1];
  assert.ok(script);
  execFileSync(process.execPath, ['--input-type=module'], { input: script });
});

test('single Avro field addition distinguishes all supported reader and writer directions', () => {
  const base = { station_id: 'A', sequence: 1, temperature_k: 292 };
  for (const readerDefault of [true, false]) {
    assert.deepEqual(sensorSchemaRead(1, 1, readerDefault).record, base);
    assert.deepEqual(sensorSchemaRead(2, 1, readerDefault).record, base);
    assert.deepEqual(sensorSchemaRead(2, 2, readerDefault).record, { ...base, quality: 'calibrated' });
  }
  assert.deepEqual(sensorSchemaRead(1, 2, true).record, { ...base, quality: 'unknown' });
  assert.equal(sensorSchemaRead(1, 2, false).record, null);
});

test('timeline uses event time for membership and previous watermark for closure', () => {
  const trace = sensorTimeline(timelineTimes, 5);
  assert.deepEqual(trace.map(row => row.windowStart), [0, 10, 0, 10, 0, 10]);
  assert.deepEqual(trace.map(row => row.priorWatermark), [null, -3, 5, 5, 12, 12]);
  assert.deepEqual(trace.map(row => row.late), [false, false, false, false, true, false]);
  assert.ok(sensorTimeline(timelineTimes, 15).every(row => !row.late));
  assert.deepEqual(sensorTimeline([0, 9, 10, 19, 20], 0).map(row => row.windowStart), [0, 0, 10, 10, 20]);
  assert.equal(sensorTimeline([15, 9], 5)[1].late, true, 'window end equals prior watermark');
  assert.equal(sensorTimeline([14, 9], 5)[1].late, false, 'window end above prior watermark');
  assert.deepEqual(sensorTimeline([], 5), []);
});

test('crash phases expose append duplicates, offset-first loss and coordinated Kafka visibility', () => {
  const expectedRows = { append: 2, replace: 1, 'progress-first': 0, transaction: 1 };
  for (const [strategy, rows] of Object.entries(expectedRows)) {
    const ordinary = deliveryTrace(strategy, false);
    assert.equal(ordinary.rows, 1, strategy);
    assert.equal(ordinary.nextOffset, 13, strategy);
    const replay = deliveryTrace(strategy, true);
    assert.equal(replay.rows, rows, strategy);
    assert.equal(replay.nextOffset, 13, strategy);
  }

  const visibleState = strategy => deliveryTrace(strategy, true).steps.map(step => [step.rows, step.nextOffset]);
  assert.deepEqual(visibleState('append'), [[1, 12], [1, 12], [2, 12], [2, 13]]);
  assert.deepEqual(visibleState('replace'), [[1, 12], [1, 12], [1, 12], [1, 13]]);
  assert.deepEqual(visibleState('progress-first'), [[0, 13], [0, 13]]);
  assert.deepEqual(visibleState('transaction'), [[0, 12], [0, 12], [0, 12], [1, 13]]);
});

test('station history keeps one row per reading only when the time is matched', () => {
  const summary = (...options) => {
    const { rows, meanKelvins } = joinStationHistory(720, ...options);
    return [rows.map(({ key, site }) => `${key} ${site}`), rows.filter(({ correct }) => !correct).length, meanKelvins];
  };
  assert.deepEqual(summary(true, false), [['A/1 North', 'A/1 West', 'B/1 South', 'A/2 North', 'A/2 West'], 2, 293.6]);
  assert.deepEqual(summary(true, true), [['A/1 North', 'B/1 South', 'A/2 West'], 0, 294]);
  assert.deepEqual(summary(false, false), [['A/1 West', 'B/1 South', 'A/2 West'], 1, 294]);
  assert.equal(joinStationHistory(725, true, true).rows[2].site, 'West', 'a new row is valid from its start time');
  assert.equal(joinStationHistory(715, false, false).rows.every(({ correct }) => correct), true);
});

test('only a published version gives a complete table during a rewrite', () => {
  assert.deepEqual([0, 1, 2, 3].map(step => readDuringRewrite(step, 'folder').rows), [48, 60, 72, 72]);
  assert.deepEqual([0, 1, 2, 3].map(step => readDuringRewrite(step, 'latest').version), [41, 41, 41, 42]);
  assert.deepEqual([0, 1, 2, 3].map(step => readDuringRewrite(step, 'latest').rows), [48, 48, 48, 48]);
  assert.deepEqual(readDuringRewrite(3, 'latest').read, ['day3', 'day4-part1', 'day4-part2']);
  assert.deepEqual(readDuringRewrite(3, 'pinned').read, ['day3', 'day4-old']);
});

test('a scan skips by day, column and stored range', () => {
  const bytes = options => scanPlan({ byColumn: true, wholeRow: false, oneDay: true, atLeast: 285, ...options }).bytes;
  assert.equal(scanPlan({ byColumn: false, wholeRow: false, oneDay: false, atLeast: 303 }).bytes, 1600);
  assert.equal(bytes({ byColumn: false }), 800);
  assert.equal(bytes({}), 120);
  assert.equal(bytes({ atLeast: 295 }), 120, 'a range that touches the limit can still match');
  assert.equal(bytes({ atLeast: 297 }), 60);
  assert.equal(bytes({ atLeast: 303 }), 0);
  assert.equal(bytes({ wholeRow: true, oneDay: false }), 1600);
});

test('a repeated old change is harmless only with the position check', () => {
  assert.deepEqual(applyStationChanges(0, true).rows, { A: { site: 'North', position: 100 }, B: { site: 'South', position: 100 } });
  assert.deepEqual(applyStationChanges(3, true).rows.A, { site: null, position: 121 });
  assert.deepEqual(applyStationChanges(4, true), { rows: applyStationChanges(3, true).rows, ignored: true });
  assert.deepEqual(applyStationChanges(4, false).rows.A, { site: 'West', position: 105 });
});

test('a failed task holds back exactly the tasks that depend on it', () => {
  const inState = (states, state) => Object.keys(states).filter(id => states[id] === state);
  assert.deepEqual(inState(runDailyTasks('stage', false), 'held'), ['check', 'publish']);
  assert.deepEqual(inState(runDailyTasks('uploadB', false), 'held'), ['stage', 'archive', 'check', 'publish']);
  assert.deepEqual(inState(runDailyTasks('map', false), 'held'), []);
  assert.deepEqual(inState(runDailyTasks('stage', true), 'rerun'), ['stage', 'check', 'publish']);
  const order = dailyTasks.map(({ id }) => id);
  assert.ok(dailyTasks.every(({ id, after }) => after.every(task => order.indexOf(task) < order.indexOf(id))));
});

test('extra tasks help a busy key only after it is split', () => {
  assert.deepEqual([2, 4, 8].map(tasks => shuffleLoad(tasks, 70, false).busiest), [70, 70, 70]);
  assert.deepEqual([4, 8].map(tasks => shuffleLoad(tasks, 70, true).busiest), [27.5, 17.5]);
  for (const split of [false, true]) {
    const { tasks } = shuffleLoad(5, 40, split);
    assert.ok(Math.abs(tasks.reduce((sum, { total }) => sum + total, 0) - 100) < 1e-9);
  }
});

test('lineage runs back to the inputs and forward to the results', () => {
  assert.deepEqual(madeFrom('dashboard'), new Set(['v42', 'R42', 'M19', 'S12']));
  assert.deepEqual(madeFrom('M19'), new Set());
  assert.deepEqual(reachedBy('M19'), new Set(['R42', 'v42', 'dashboard', 'features']));
  assert.equal(reachedBy('S12').size, 7);
});

test('a silent source and a closed check look alike to liveness and lag', () => {
  const signals = fault => Object.values(feedSignals(fault, 60));
  assert.deepEqual(signals('source'), [true, 0, 0, 0, 60]);
  assert.deepEqual(signals('check'), [true, 60, 0, 60, 60]);
  assert.deepEqual(signals('worker'), [true, 60, 60, 0, 60]);
  assert.deepEqual(signals('stopped'), [false, 60, 60, 0, 60]);
});

test('a feature lookup leaves out versions published after the prediction', () => {
  assert.equal(featureAt(720, 15, true).kelvins, 286);
  assert.equal(featureAt(720, 15, false).kelvins, 288);
  assert.equal(featureAt(723, 15, true).kelvins, 286);
  assert.equal(featureAt(724, 15, true).kelvins, 288);
  assert.equal(featureAt(725, 15, true).kelvins, 288, 'the oldest accepted age is included');
  assert.equal(featureAt(726, 15, true), null);
});

test('resampling reports the count and leaves thin windows empty', () => {
  assert.deepEqual(resample(20, 1).map(({ count }) => count), [4, 1, 0, 2, 2, 2]);
  assert.deepEqual(resample(20, 1).map(({ mean }) => mean === null), [false, false, true, false, false, false]);
  assert.deepEqual(resample(20, 2).map(({ mean }) => mean === null), [false, true, true, false, false, false]);
  assert.ok(Math.abs(resample(20, 1)[3].mean - 296.1) < 1e-9);
  assert.ok(resample(60, 4).every(({ mean }) => mean !== null));
  assert.ok(resample(10, 4).every(({ mean }) => mean === null));
});

test('an outage backlog drains through the spare part of the link', () => {
  const base = uplinkBacklog(5000, 1, 10);
  assert.ok(Math.abs(base.peak - 600) < 1e-9 && Math.abs(base.drainSeconds - 2400) < 1e-6);
  assert.ok(Math.abs(base.at(10) - 600) < 1e-9 && base.at(50) < 1e-6);
  assert.equal(uplinkBacklog(6250, 1, 10).drainSeconds, Infinity, 'no spare capacity');
  assert.ok(uplinkBacklog(6500, 1, 0).at(60) > 0, 'an overfull link needs no outage to fall behind');
  assert.equal(uplinkBacklog(1000, 1, 0).drainSeconds, 0);
  assert.ok(uplinkBacklog(5000, 4, 10).drainSeconds < 300);
});
