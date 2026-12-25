import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/software-architecture-system-design/course.js';
import {
  bookingCapacity,
  bookingRace,
  cancelRequest,
  changeRequests,
  changeTrace,
  compareDesigns,
  cutoverMinutes,
  cutoverRun,
  eventProjection,
  eventSequences,
  moduleDesigns,
  repeatRequest,
  runtimeDependency,
  runtimeLanes,
  runtimeTrace,
  serviceDays,
  serviceWindow,
} from '../src/courses/software-architecture-system-design/labs/models.js';

const plan = readFileSync(new URL('../docs/software-architecture-system-design-course-plan.md', import.meta.url), 'utf8');

test('software architecture curriculum is indexed with the planned route order, checks and labs', () => {
  const catalog = createCatalog([course]);
  const [indexed] = catalog.courses;
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const plannedIds = [...outline.matchAll(/\| `([a-z-]+)` — /g)].map(([, id]) => id);
  assert.deepEqual(plannedIds, lessons.map(({ id }) => id));
  assert.deepEqual(indexed.lessons.map(({ id }) => id), plannedIds);

  const units = course.curriculum.flatMap(({ units: entries }) => entries);
  for (const unit of units) {
    const unitIds = new Set(unit.lessons.map(({ id }) => id));
    assert.ok(unit.assessment.questions.length >= 2);
    assert.ok(unit.assessment.questions.every(({ lessonId }) => unitIds.has(lessonId)));
  }
  for (const lesson of lessons) {
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    assert.ok(lesson.sources.every(({ url }) => new URL(url).protocol === 'https:'));
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote);
  }
  assert.equal(indexed.assessments.size, lessons.length + units.length + 1);
  assert.deepEqual([...new Set(lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab))].sort(),
    Object.keys(course.labs).sort());
  assert.equal(course.overview.minutes, lessons.reduce((total, lesson) => total + lesson.minutes, 0) + 3 * units.length + 150);
});

test('both independent syllabus maps have destinations from the curriculum or reasons to defer', () => {
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const lessonIds = new Set(course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons.map(({ id }) => id))));
  for (const reference of ['CMU', 'UW']) {
    const rows = coverage.split('\n').filter(line => line.includes('| ' + reference + ' '));
    assert.equal(rows.length, 11, reference);
    for (const row of rows) {
      const destinations = [...row.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);
      assert.ok(destinations.length || row.includes('deferred;'), row);
      for (const id of destinations) assert.ok(lessonIds.has(id), id);
    }
  }
});

test('the capacity and preference equations parse in standard and Markdown lessons', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const texts = [
    ...lessons.flatMap(lesson => lesson.concepts.map(({ text }) => ({ text, markdown: lesson.markdown }))),
    ...course.reference.equations,
  ];
  const standardDelimiters = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;
  const markdownDelimiters = /\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g;
  let displayCount = 0;
  for (const { text, markdown } of texts) {
    const delimiters = markdown ? markdownDelimiters : standardDelimiters;
    for (const [, display, inline] of text.matchAll(delimiters)) {
      if (display) displayCount++;
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, {
        displayMode: Boolean(display), throwOnError: true, strict: 'error',
      }));
    }
    const prose = text.replace(delimiters, '');
    assert.doesNotMatch(prose, /\\[()[\]]/);
    if (markdown) assert.doesNotMatch(prose, /\$/);
  }
  assert.equal(displayCount, 2 * course.reference.equations.length);
});

test('a reminder crash only permits confirmation with a separate process and deferred handoff', () => {
  for (const mode of ['shared', 'separate']) {
    for (const handoff of ['blocking', 'deferred']) {
      const healthy = runtimeDependency({ mode, handoff, failed: false });
      assert.equal(healthy.confirms, true);
      assert.equal(healthy.intentPending, false);

      const failed = runtimeDependency({ mode, handoff, failed: true });
      const separate = mode === 'separate';
      const continues = separate && handoff === 'deferred';
      assert.equal(failed.bookingUp, separate);
      assert.equal(failed.reminderUp, false);
      assert.equal(failed.confirms, continues);
      assert.equal(failed.intentPending, continues);
    }
  }
});

test('the projection keeps latest state after duplicate and out-of-order deliveries', () => {
  assert.deepEqual(eventProjection('ordered', 0), { status: 'Unknown', version: 0, steps: [] });
  assert.equal(eventProjection('ordered', 1).status, 'Booked');
  assert.deepEqual(eventProjection('replay', 3).steps.map(({ result }) => result),
    ['Applied', 'Duplicate', 'Applied']);
  const reverse = eventProjection('reversed', 2);
  assert.deepEqual(reverse.steps.map(({ result }) => result), ['Applied', 'Stale version']);
  assert.deepEqual(reverse.steps.map(({ version }) => version), [2, 2]);
  for (const [sequence, events] of Object.entries(eventSequences)) {
    const { version, status } = eventProjection(sequence, events.length);
    assert.equal(version, 2);
    assert.equal(status, 'Cancelled');
  }
});

test('scaling the application shifts the bottleneck to storage and caps throughput', () => {
  assert.deepEqual(bookingCapacity(70, 1), {
    applicationRate: 40, capacity: 40, bottleneck: 'Application', backlog: 1800,
  });
  assert.equal(bookingCapacity(70, 2).backlog, 0);
  assert.deepEqual(bookingCapacity(100, 3), {
    applicationRate: 120, capacity: 90, bottleneck: 'Booking store', backlog: 600,
  });
  assert.equal(bookingCapacity(100, 4).backlog, 600);
  assert.equal(bookingCapacity(90, 3).backlog, 0);
  assert.equal(bookingCapacity(100, 3, 0).backlog, 0);
  assert.equal(bookingCapacity(0, 1).backlog, 0);
});

test('connection screening precedes ranking, with inclusive feasibility boundaries and an exact tie', () => {
  assert.deepEqual(compareDesigns(31, 80).leaders, []);
  assert.deepEqual(compareDesigns(32, 80).leaders, ['Joint release']);
  assert.deepEqual(compareDesigns(39, 80).results.map(({ score }) => score), [3.4, null]);
  assert.deepEqual(compareDesigns(40, 80).leaders, ['Independent service']);
  assert.deepEqual(compareDesigns(48, 50).results.map(({ score }) => score), [4, 3.5]);
  assert.deepEqual(compareDesigns(48, 60).results.map(({ score }) => score), [3.8, 3.8]);
  assert.deepEqual(compareDesigns(48, 60).leaders, ['Joint release', 'Independent service']);
  assert.deepEqual(compareDesigns(48, 0).results.map(({ score }) => score), [5, 2]);
  assert.deepEqual(compareDesigns(48, 100).results.map(({ score }) => score), [3, 5]);
});

test('every symbol in a displayed equation has a definition', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  for (const lesson of lessons) {
    const equations = lesson.concepts.flatMap(({ text }) => [...text.matchAll(/\$\$([\s\S]+?)\$\$/g)].map(([, body]) => body));
    const defined = new Set(Object.keys(course.equationNotation[lesson.id] ?? {}));
    for (const equation of equations) {
      const symbols = equation.replaceAll('\\lambda', 'λ').replace(/\\[a-z]+/g, ' ').match(/[A-Za-zλ](?:_[a-z])?/g) ?? [];
      for (const symbol of symbols) assert.ok(defined.has(symbol), `${lesson.id}: ${symbol}`);
    }
  }
});

test('one owner takes a closing day in one edit, and no design hides a new answer', () => {
  assert.deepEqual(changeTrace('copies', 'closure').edits, ['web', 'kiosk', 'reminders']);
  assert.deepEqual(changeTrace('module', 'closure').edits, ['availability']);
  assert.deepEqual(changeTrace('module', 'table'), { edits: ['availability'], checks: [], untouched: ['web', 'kiosk', 'reminders', 'reporting'] });
  assert.deepEqual(changeTrace('table', 'table').edits, ['reporting', 'availability']);
  for (const [design, parts] of Object.entries(moduleDesigns)) {
    assert.ok(changeTrace(design, 'answer').edits.length >= 3);
    for (const change of Object.keys(changeRequests)) {
      const { edits, checks, untouched } = changeTrace(design, change);
      assert.deepEqual([...edits, ...checks, ...untouched].sort(), Object.keys(parts).sort(), `${design} ${change}`);
    }
  }
});

test('the same key repeats an answer, and a new key makes a second booking or a wrong refusal', () => {
  const run = (lost, sameKey, anyRoom) => repeatRequest({ lost, sameKey, anyRoom });
  for (const lost of ['none', 'request', 'reply']) {
    for (const sameKey of [true, false]) {
      for (const anyRoom of [true, false]) {
        const { bookings, messages, events, reply, repeated } = run(lost, sameKey, anyRoom);
        assert.equal(repeated, lost !== 'none');
        assert.equal(bookings.length, lost === 'reply' && !sameKey && anyRoom ? 2 : 1);
        assert.equal(reply, lost !== 'reply' || sameKey ? 'R401' : anyRoom ? 'R402' : 'taken');
        assert.equal(events.length, messages.filter(({ from, lost: gone }) => from === 0 && !gone).length);
      }
    }
  }
});

test('looking first allows two bookings until the second look comes after the save', () => {
  for (let gap = 0; gap <= 80; gap += 10) {
    assert.equal(bookingRace({ claim: false, gap }).active, gap < 40 ? 2 : 1, `gap ${gap}`);
    const claimed = bookingRace({ claim: true, gap });
    assert.equal(claimed.active, 1);
    assert.deepEqual(claimed.results, ['R401', 'taken']);
    assert.equal(Boolean(claimed.waits), gap < 40);
  }
});

test('the traced exchange agrees with the outcome and keeps cause before effect', () => {
  const { kiosk, bookings, reminders, store } = runtimeLanes;
  for (const mode of ['shared', 'separate']) {
    for (const handoff of ['blocking', 'deferred']) {
      for (const failed of [false, true]) {
        const options = { mode, handoff, failed };
        const run = runtimeTrace(options);
        const find = (from, to) => run.messages.find(message => message.from === from && message.to === to && !message.lost);
        const answer = find(bookings, kiosk);
        assert.equal(run.confirms, runtimeDependency(options).confirms);
        assert.equal(answer?.label === 'R401', run.confirms);
        assert.equal(Boolean(find(bookings, store)), run.confirms);
        assert.equal(Boolean(answer), run.bookingUp);
        assert.equal(run.answeredAt, answer?.arrive ?? null);
        if (run.confirms) assert.ok(find(store, bookings).at > find(bookings, store).arrive && find(store, bookings).arrive < answer.at);
        if (run.confirms && run.blocking) assert.ok(find(reminders, bookings).arrive < find(bookings, store).at);
        assert.ok(run.messages.every(({ at, arrive }) => at < arrive && arrive <= 100));
        assert.ok(run.steps.every((step, index) => index === 0 || step > run.steps[index - 1]));
        assert.equal(run.steps.at(-1), 100);
      }
    }
  }
});

test('counting bookings without a reply lowers the rate on the day with a full pool', () => {
  for (const [day, { replies, unanswered }] of Object.entries(serviceDays)) {
    assert.equal(replies.reduce((sum, [, count]) => sum + count, 0) + unanswered, 100, day);
  }
  assert.deepEqual([serviceWindow('pool', 0.4, false).timely, serviceWindow('pool', 0.4, false).counted], [87, 96]);
  assert.equal(serviceWindow('pool', 0.4, true).rate, 0.87);
  assert.equal(serviceWindow('reminders', 0.4, true).rate, 1);
  assert.ok(serviceWindow('pool', 0.4, false).average < 0.25);
});

test('only the stored record decides every cancellation correctly', () => {
  const cases = ['web', 'importer'].flatMap(route => ['A', 'B'].flatMap(stored => ['A', 'B'].map(claimed => ({ route, stored, claimed }))));
  assert.ok(cases.every(request => cancelRequest({ ...request, check: 'stored' }).correct));
  assert.equal(cancelRequest({ route: 'importer', stored: 'B', claimed: 'A', check: 'page' }).cancelled, true);
  assert.equal(cancelRequest({ route: 'web', stored: 'B', claimed: 'A', check: 'claimed' }).correct, false);
  assert.equal(cancelRequest({ route: 'web', stored: 'B', claimed: 'A', check: 'page' }).correct, true);
});

test('every change in the handover is refused or accepted, and only a return without a copy loses dates', () => {
  for (let fence = 4; fence <= 16; fence += 1) {
    for (let open = 4; open <= 16; open += 1) {
      for (const goBack of [false, true]) {
        for (const copyBack of [false, true]) {
          const run = cutoverRun({ fence, open, goBack, copyBack });
          const accepted = run.updates.filter(({ writer }) => writer).length;
          assert.equal(accepted + run.refused, cutoverMinutes);
          assert.equal(run.refused, Math.max(0, open - fence));
          assert.equal((goBack ? run.inOld : run.inNew).length + run.missing.length, accepted);
          assert.equal(run.missing.length > 0, goBack && !copyBack);
        }
      }
    }
  }
  const clean = cutoverRun({ fence: 10, open: 10, goBack: true, copyBack: false });
  assert.deepEqual([clean.both, clean.refused, clean.missing.length], [0, 0, 8]);
});
