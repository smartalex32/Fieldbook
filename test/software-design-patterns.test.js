import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { transformWithOxc } from 'vite';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/software-design-patterns/course.js';
import { classifyBoundary } from '../src/courses/software-design-patterns/labs/boundary-model.js';
import { editHistory, initialHistory } from '../src/courses/software-design-patterns/labs/history-model.js';
import { emptySelection, selectStation, visibleStations } from '../src/courses/software-design-patterns/labs/selection-model.js';

// Run the same TypeScript that Vite builds for learners, including on Node 20.
async function loadExample(name) {
  const url = new URL('../src/courses/software-design-patterns/examples/' + name, import.meta.url);
  const { code } = await transformWithOxc(readFileSync(url, 'utf8'), name);
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}

const [{ runFreshnessStage }, { assembleIngest, ingest }] = await Promise.all([
  loadExample('freshness.ts'),
  loadExample('telemetry.ts'),
]);

const lessonIds = [
  'pat-coupling-cohesion-deep-modules',
  'pat-solid-principles-tradeoffs',
  'pat-composition-over-inheritance',
  'pat-dependency-injection-ioc',
  'pat-creational-patterns-modern',
  'pat-structural-adapter-facade-proxy',
  'pat-structural-decorator-composite',
  'pat-behavioral-strategy-command',
  'pat-behavioral-observer-state',
  'pat-functional-alternatives-adts',
  'pat-enterprise-data-boundaries',
  'pat-frontend-component-patterns',
  'pat-code-smells-antipatterns',
  'pat-refactoring-toward-patterns',
  'pat-extensible-plugin-architectures',
  'pat-selection-tradeoffs-adrs',
];

test('design patterns resolves each handoff lesson and review with the shared catalog', () => {
  const { courses: [indexed], resolveRoute } = createCatalog([course]);
  const root = '#course/software-design-patterns';
  assert.deepEqual(indexed.lessons.map(({ id }) => id), lessonIds);
  assert.equal(resolveRoute(root).lesson.id, lessonIds[0]);
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(resolveRoute(root + '/' + page).page, page);
  }
  for (const lesson of indexed.lessons) {
    assert.equal(resolveRoute(root + '/' + lesson.id).lesson.id, lesson.id);
    assert.equal(lesson.knowledgeCheck.questions.length, 2, lesson.id);
    assert.ok(lesson.examples.length && lesson.questions.length && lesson.sources.length, lesson.id);
  }
  assert.deepEqual(indexed.lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab),
    ['lab-pat-01', 'lab-pat-02', 'station-selection', 'lab-pat-03']);
  assert.equal(indexed.assessments.size, 23);
  const units = indexed.curriculum.flatMap(group => group.units);
  for (const assessment of [...units.map(unit => unit.assessment), indexed.capstone]) {
    assert.equal(resolveRoute(root + '/assessment/' + assessment.id).assessment.id, assessment.id);
  }
});

test('the course plan maps all 23 GoF patterns to lessons teaching their intent', () => {
  const { courses: [indexed] } = createCatalog([course]);
  const plan = readFileSync(new URL('../docs/software-design-patterns-course-plan.md', import.meta.url), 'utf8');
  const names = [
    'Abstract Factory', 'Builder', 'Factory Method', 'Prototype', 'Singleton',
    'Adapter', 'Bridge', 'Composite', 'Decorator', 'Facade', 'Flyweight', 'Proxy',
    'Chain of Responsibility', 'Command', 'Interpreter', 'Iterator', 'Mediator',
    'Memento', 'Observer', 'State', 'Strategy', 'Template Method', 'Visitor',
  ];
  for (const name of names) {
    const row = plan.split('\n').find(line => line.startsWith(`| ${name} | PAT-01`));
    assert.ok(row, name + ' coverage row');
    const lessonId = row.match(/`(pat-[a-z-]+)`/)?.[1];
    const lesson = indexed.lessonsById.get(lessonId);
    assert.ok(lesson?.concepts.some(concept => concept.text.includes(`**${name}**`)), lessonId + ' teaches ' + name);
  }
});

test('wrapper intents produce concrete contrasting traces and mark an incorrect choice', () => {
  const legacy = classifyBoundary('legacy', 'Proxy');
  assert.equal(legacy.correct, false);
  assert.equal(legacy.pattern, 'Adapter');
  assert.deepEqual(legacy.trace, ['Client calls readC(Hill)', 'Wrapper calls readDeciC(Hill)', 'Sensor returns 183', 'Client receives 18.3 °C']);
  for (const [caseId, pattern, operation] of [
    ['import', 'Facade', 'Wrapper calls decode and validate'],
    ['lazy', 'Proxy', 'Wrapper opens connection on first call'],
    ['timing', 'Decorator', 'Wrapper records elapsed time'],
  ]) {
    const result = classifyBoundary(caseId, pattern);
    assert.equal(result.correct, true);
    assert.ok(result.trace.includes(operation));
  }
});

test('editor undo and redo restore exact snapshots and a new edit abandons the redo branch', () => {
  const original = initialHistory();
  assert.deepEqual(original.shape, { x: 28, width: 54, colour: 'gold' });
  const undone = editHistory(editHistory(original, 'undo'), 'undo');
  assert.deepEqual(undone.shape, { x: 28, width: 36, colour: 'blue' });
  assert.deepEqual(undone.future.map(entry => entry.action), ['recolour', 'resize']);
  const redone = editHistory(undone, 'redo');
  assert.deepEqual(redone.shape, { x: 28, width: 54, colour: 'blue' });
  const moved = editHistory(redone, 'move');
  assert.deepEqual(moved.shape, { x: 40, width: 54, colour: 'blue' });
  assert.equal(moved.future.length, 0);
  assert.equal(editHistory(moved, 'redo'), moved);
  assert.deepEqual(editHistory(moved, 'undo').shape, redone.shape);
  assert.deepEqual(original.shape, { x: 28, width: 54, colour: 'gold' });
});

test('bounded history retains the last 20 edits and clearing history retains the document', () => {
  const cleared = editHistory(initialHistory(), 'clear');
  assert.equal(editHistory(cleared, 'undo'), cleared);
  let history = cleared;
  for (let count = 0; count < 24; count++) history = editHistory(history, 'move');
  assert.equal(history.past.length, 20);
  for (let count = 0; count < 20; count++) history = editHistory(history, 'undo');
  assert.deepEqual(history.shape, { ...cleared.shape, x: 4 });
  assert.equal(editHistory(history, 'undo'), history);
  assert.equal(editHistory(history, 'clear').shape, history.shape);
});

test('all four refactoring stages preserve exact boundary and precedence outputs', () => {
  const expected = ['fresh', 'stale', 'fresh', 'stale', 'fresh', 'stale', 'future', 'unsupported'];
  for (let stage = 0; stage < 4; stage++) {
    const rows = runFreshnessStage(stage);
    assert.deepEqual(rows.map(row => row.actual), expected, 'stage ' + stage);
    assert.deepEqual(rows.map(row => row.expected), expected);
  }
  const advanced = runFreshnessStage(3, 1);
  assert.deepEqual(advanced.map(row => row.actual), ['stale', 'stale', 'stale', 'stale', 'stale', 'stale', 'fresh', 'unsupported']);
  assert.deepEqual(advanced.map(row => row.ageSeconds), [61, 62, 31, 32, 301, 302, 0, 0]);
});

test('shared selection clears when hidden and does not silently return when filters clear', () => {
  const selected = selectStation(emptySelection, { type: 'select', id: 'Hill' });
  assert.equal(selected.selectedId, 'Hill');
  const filtered = selectStation(selected, { type: 'filter', freshOnly: true });
  assert.deepEqual(visibleStations(filtered).map(station => station.id), ['River', 'North']);
  assert.equal(filtered.selectedId, '');
  assert.equal(selectStation(filtered, { type: 'select', id: 'Hill' }), filtered);
  assert.equal(selectStation(filtered, { type: 'filter', freshOnly: false }).selectedId, '');
  const river = selectStation(filtered, { type: 'select', id: 'River' });
  assert.equal(selectStation(river, { type: 'filter', freshOnly: false }).selectedId, 'River');
  assert.deepEqual(emptySelection, { freshOnly: false, selectedId: '' });
});

const envelope = { stationId: 'Hill', observedSecond: 100 };
function packet(format, payload) {
  return { ...envelope, format, payload };
}

test('three decoder strategies normalise equivalent packets and preserve signed binary values', () => {
  for (const [format, payload] of [
    ['json/v1', '{"celsius":18.3}'],
    ['legacy/v1', '183'],
    ['binary/v1', Uint8Array.from([44, 0, 183, 44]).subarray(1, 3)],
  ]) {
    assert.deepEqual(ingest(packet(format, payload)), {
      kind: 'accepted',
      observation: { ...envelope, temperatureC: 18.3 },
    });
  }
  assert.equal(ingest(packet('binary/v1', Uint8Array.of(255, 136))).observation.temperatureC, -12);
});

test('decoder assembly rejects duplicate keys and distinguishes malformed packets from unknown formats', () => {
  assert.deepEqual(ingest(packet('binary/v2', Uint8Array.of(0, 183))), { kind: 'unsupported' });
  for (const invalid of [
    packet('json/v1', 'bad-json'),
    packet('json/v1', '{"celsius":"18.3"}'),
    packet('json/v1', '{"celsius":1e999}'),
    packet('legacy/v1', ' '),
    packet('binary/v1', Uint8Array.of(183)),
    { ...packet('legacy/v1', '183'), observedSecond: -1 },
    { ...packet('legacy/v1', '183'), stationId: '' },
  ]) {
    assert.deepEqual(ingest(invalid), { kind: 'invalid' });
  }
  const custom = ['custom/v1', () => () => 2.5];
  assert.throws(() => assembleIngest([custom, custom]), /Duplicate decoder: custom\/v1/);
  const extended = assembleIngest([custom]);
  assert.deepEqual(extended(packet('custom/v1', 'measured')), {
    kind: 'accepted',
    observation: { ...envelope, temperatureC: 2.5 },
  });
});
