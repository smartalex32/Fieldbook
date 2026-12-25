import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { transformWithOxc } from 'vite';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/software-design-patterns/course.js';
import { boundaryCases, boundaryPatterns, classifyBoundary } from '../src/courses/software-design-patterns/labs/boundary-model.js';
import { editHistory, initialHistory } from '../src/courses/software-design-patterns/labs/history-model.js';
import {
  attemptTime, clockRuns, commitFrames, connectionAt, connectionParts, connectionRun, connectionStories, framesAgree, freshLimit, packetChoices, packetTrace, selectionCopies, snap, snapRules, wrapperLog, wrapperRun,
} from '../src/courses/software-design-patterns/labs/models.js';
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
    ['snap-rules', 'injected-clock', 'lab-pat-01', 'wrapper-order', 'lab-pat-02', 'connection-modes', 'commit-boundary', 'station-selection', 'lab-pat-03', 'packet-registry']);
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

test('snap rules return a line of their own or the proposed position', () => {
  assert.deepEqual(Object.keys(snapRules).map(rule => snap(rule, 13)), [10, 12, 13]);
  for (let x = 0; x <= 40; x += 1) {
    assert.equal(snap('grid', x) % 10, 0);
    assert.ok(Math.abs(snap('grid', x) - x) <= 5);
    assert.equal(snap('free', x), x);
    assert.equal(snap('guide', x), x >= 7 && x <= 17 ? 12 : x);
  }
});

test('a real clock makes the result depend on the start and a fixed clock does not', () => {
  const passes = options => clockRuns(options).filter(({ result }) => result === 'fresh').length;
  assert.equal(passes({ clock: 'real', firstRun: 58, fixedAt: 60 }), 3);
  for (let firstRun = 50; firstRun <= 70; firstRun += 1) {
    assert.equal(passes({ clock: 'real', firstRun, fixedAt: 60 }), Math.min(5, Math.max(0, freshLimit - firstRun + 1)));
    for (let fixedAt = 50; fixedAt <= 70; fixedAt += 1) assert.equal(passes({ clock: 'fixed', firstRun, fixedAt }), fixedAt <= 60 ? 5 : 0);
  }
});

test('exactly the matching wrapper does each job, and every call follows the one before it', () => {
  for (const { id } of boundaryCases) {
    for (const pattern of Object.keys(boundaryPatterns)) {
      const run = wrapperRun(id, pattern);
      assert.equal(run.fits, classifyBoundary(id, pattern).correct, `${id} with ${pattern}`);
      assert.equal(run.messages.filter(({ from }) => from === 0).length, run.appCalls);
      run.messages.forEach(({ from, at, arrive }, index) => {
        assert.ok(arrive > at && arrive <= 100, `${id} with ${pattern}, message ${index}`);
        const before = run.messages[index - 1];
        // A call can only leave a part after the message that reached it. The app starts by itself.
        if (from !== 0 && !(id === 'import' && pattern === 'Facade')) assert.ok(before.to === from && before.arrive <= at);
        if (before) assert.ok(before.at < at);
      });
      for (const { from, to } of run.spans) assert.ok(to > from && to <= 100);
    }
  }
});

test('the outer timer logs the whole wait and the inner timer leaves out the pauses', () => {
  assert.deepEqual(wrapperLog({ failures: 1, pause: 0, order: 'outside' }).log.map(({ from, to }) => to - from), [13]);
  assert.deepEqual(wrapperLog({ failures: 1, pause: 0, order: 'inside' }).log.map(({ from, to }) => to - from), [5, 8]);
  for (let failures = 0; failures <= 3; failures += 1) {
    for (let pause = 0; pause <= 20; pause += 5) {
      const outer = wrapperLog({ failures, pause, order: 'outside' });
      const inner = wrapperLog({ failures, pause, order: 'inside' });
      assert.equal(outer.waited, failures * (attemptTime.fails + pause) + attemptTime.works);
      assert.ok(outer.waited <= 90, 'fits the time axis');
      assert.equal(outer.logged, outer.waited);
      assert.equal(inner.log.length, failures + 1);
      assert.equal(inner.waited - inner.logged, failures * pause);
    }
  }
});

test('without the check, the last story is right in the end but wrong on the way', () => {
  const log = connectionRun({ story: 'again', checkAttempt: false, saveFirst: true });
  assert.deepEqual(connectionAt(log, 100), { mode: 'ready', badge: 'ready', real: 'ready' });
  assert.deepEqual(connectionParts(log, { mode: 'ready', from: 58, to: 100 }), [{ from: 58, to: 70, wrong: true }, { from: 70, to: 100, wrong: false }]);
  assert.deepEqual(log.filter(({ kind }) => kind === 'success').map(({ number, late }) => [number, late]), [[1, true], [2, false]]);
});

test('the attempt number rejects late answers and saving first keeps the badge right', () => {
  const end = options => connectionAt(connectionRun(options), 100);
  assert.deepEqual(end({ story: 'cancel', checkAttempt: false, saveFirst: true }), { mode: 'ready', badge: 'ready', real: 'idle' });
  assert.deepEqual(end({ story: 'cancel', checkAttempt: true, saveFirst: true }), { mode: 'idle', badge: 'idle', real: 'idle' });
  assert.deepEqual(end({ story: 'cancel', checkAttempt: true, saveFirst: false }), { mode: 'idle', badge: 'connecting', real: 'idle' });
  for (const story of Object.keys(connectionStories)) {
    for (const saveFirst of [true, false]) {
      const log = connectionRun({ story, checkAttempt: true, saveFirst });
      for (let now = 0; now <= 100; now += 1) assert.ok(connectionAt(log, now).mode !== 'ready' || connectionAt(log, now).real === 'ready');
      for (const from of log.map(({ savedAt }) => savedAt).filter(at => at !== null)) assert.ok(connectionParts(log, { mode: connectionAt(log, from).mode, from, to: 100 }).every(({ wrong }) => !wrong));
      const { mode, badge } = connectionAt(log, 100);
      assert.equal(mode === badge, saveFirst, story);
      // The late save always comes after the badge has asked and before the next event.
      log.forEach(({ savedAt, toldAt }, index) => { if (savedAt !== null && !saveFirst) assert.ok(savedAt > toldAt + 6 && savedAt < (log[index + 1]?.at ?? 101)); });
    }
  }
});

test('one transaction never shows a reader half of the change', () => {
  for (const second of [105, 120]) {
    for (const fails of [true, false]) {
      const together = commitFrames({ mode: 'together', fails, second });
      const separate = commitFrames({ mode: 'separate', fails, second });
      assert.equal(together.length, 4);
      assert.equal(separate.length, 4);
      assert.ok(together.every(framesAgree));
      const lost = fails && second === 120;
      assert.equal(framesAgree(separate.at(-1)), !lost);
      assert.equal(separate.at(-1).pointer, lost || second === 105 ? 110 : 120);
      assert.equal(together.at(-1).history.length, lost ? 2 : 3);
    }
  }
});

test('two copies of a selection drift apart when a filter hides the station', () => {
  const start = shared => ({ freshOnly: false, selectedId: 'Hill', detailId: 'Hill', shared });
  const hide = { type: 'filter', freshOnly: true };
  assert.equal(selectionCopies(start(true), hide, selectStation).detailId, '');
  const split = selectionCopies(start(false), hide, selectStation);
  assert.deepEqual([split.selectedId, split.detailId], ['', 'Hill']);
  assert.equal(selectionCopies(split, { type: 'select', id: 'River' }, selectStation).detailId, 'River');
});

test('each packet of the registry lab gets the answer of the course example', () => {
  const all = ['json/v1', 'legacy/v1', 'binary/v1'];
  const answers = Object.keys(packetChoices).map(choice => { const { kind, decoded } = packetTrace(choice, all, ingest); return [choice, kind, decoded]; });
  assert.deepEqual(answers, [
    ['json', 'accepted', 18.3], ['legacy', 'accepted', 18.3], ['binary', 'accepted', 18.3], ['negative', 'accepted', -12],
    ['short', 'invalid', null], ['next', 'unsupported', null], ['early', 'invalid', 18.3],
  ]);
  assert.equal(packetTrace('binary', all.slice(0, 2), ingest).kind, 'unsupported');
});
