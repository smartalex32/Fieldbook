import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { indexCatalog } from '../src/catalog/manifest.js';
import { catalog } from '../src/courses.js';
import course from '../src/courses/distributed-systems/course.js';
import {
  capacityHistory, clockHistory, commitHistory, compareVectors, electionHistory, exchangeHistory, fanoutSuccess, fencingHistory, interleaveHistory,
  intervalOrder, placeRead, quorumOverlap, redeliveryHistory, replicaHistory, replicaMajority, retryCalls, sagaHistory, voterGroups,
} from '../src/courses/distributed-systems/labs/models.js';

const { courses: [indexed] } = indexCatalog([course]);
const extended = new Map([['distributed-state', [2, 3]], ['latency-and-throughput', [1, 3]], ['raft-and-paxos', [1, 3]]]);
const lessons = indexed.lessons;
const units = course.curriculum.flatMap(group => group.units);

test('the standalone course has linked practice, assessments and media in prerequisite order', () => {
  assert.equal(indexed.id, 'distributed-systems');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 8);
  assert.equal(lessons.length, 24);
  assert.equal(indexed.assessments.size, 33);
  assert.equal(lessons.reduce((minutes, lesson) => minutes + lesson.minutes, 120), course.overview.minutes);
  assert.deepEqual(Object.keys(course.labs), lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab));

  const seen = new Set();
  for (const lesson of lessons) {
    assert.ok(lesson.prerequisites?.every(id => seen.has(id)) ?? true, lesson.id);
    const [examples, questions] = extended.get(lesson.id) ?? [1, 2];
    assert.ok(lesson.questions.length >= questions, lesson.id);
    assert.equal(lesson.examples.length, examples, lesson.id);
    assert.ok(lesson.sources.length > 0, lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
    }
    if (lesson.figureAfter) {
      assert.ok(lesson.illustration && lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    }
    seen.add(lesson.id);
  }
  for (const unit of units) {
    assert.deepEqual(unit.assessment.questions.map(question => question.lessonId), unit.lessons.map(lesson => lesson.id));
  }
  assert.equal(course.capstone.questions.length, 4);
  assert.equal(course.capstone.criteria.length, 5);
  assert.ok(course.capstone.task.includes('120 lookups/s'));
  assert.ok(!course.overview.prerequisites.some(prerequisite => prerequisite.courseId === 'distributed-simulation'));
});

test('the outline follows the course order and coverage resolves every lesson and source', () => {
  const plan = readFileSync(new URL('../docs/distributed-systems-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  assert.deepEqual([...outline.matchAll(/\| \x60([a-z-]+)\x60 — /g)].map(([, id]) => id), lessons.map(lesson => lesson.id));
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const destinations = new Set([...coverage.matchAll(/\x60([a-z-]+)\x60/g)].map(([, id]) => id));
  assert.deepEqual([...destinations].sort(), lessons.map(lesson => lesson.id).sort());

  for (const lesson of lessons) {
    for (const { label, url } of lesson.sources) {
      assert.ok(label && url.startsWith('https://') && plan.includes(url), lesson.id);
    }
  }
});

test('lesson and reference equations parse under KaTeX', () => {
  const options = { throwOnError: true, strict: 'error' };
  const prose = lessons.flatMap(lesson => [
    ...lesson.concepts.map(concept => concept.text),
    ...lesson.examples.map(example => example.text),
    ...lesson.questions.map(question => question.answer),
  ]);
  for (const text of prose) {
    for (const [, inline] of text.matchAll(/\$([^$]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(inline, options));
    }
  }
  for (const { text, lessonId } of course.reference.equations) {
    assert.ok(indexed.lessonsById.has(lessonId));
    for (const [, display, inline] of text.matchAll(/\\\[([^]*?)\\\]|\\\(([^]*?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, { ...options, displayMode: Boolean(display) }));
    }
  }
});

test('missing requests and missing replies have identical caller outcomes and different durable states', () => {
  const missingRequest = exchangeHistory('request').at(-1);
  const missingReply = exchangeHistory('reply').at(-1);
  assert.deepEqual([missingRequest.atMs, missingRequest.caller, missingRequest.holds], [100, 'Unknown', 0]);
  assert.deepEqual([missingReply.atMs, missingReply.caller, missingReply.holds], [100, 'Unknown', 1]);
  assert.deepEqual(exchangeHistory().map(frame => frame.atMs), [0, 20, 40, 60]);
  assert.equal(exchangeHistory('healthy', 60).at(-1).caller, 'Confirmed');
  assert.deepEqual(exchangeHistory('slow', 100).slice(-2).map(frame => [frame.atMs, frame.caller]),
    [[100, 'Unknown'], [140, 'Unknown']]);
  assert.deepEqual(exchangeHistory('slow', 140).slice(-1).map(frame => [frame.atMs, frame.caller]), [[140, 'Confirmed']]);
});

test('vector precedence matches the transitive event graph despite physical clock offsets', () => {
  const events = clockHistory();
  const skewed = clockHistory(-10);
  assert.deepEqual(skewed.map(event => event.scalar), [1, 1, 2, 1, 3]);
  assert.deepEqual(skewed.map(event => event.vector), [[1, 0, 0], [0, 1, 0], [2, 0, 0], [0, 0, 1], [2, 2, 0]]);
  assert.deepEqual(events.map(event => event.vectors), skewed.map(event => event.vectors));
  assert.equal(skewed[3].wallMs, 15);
  assert.equal(events[3].wallMs, 25);

  // Adjacency is independent of the clock algorithm: local order plus the send/receive edge.
  const causalGraph = [[2], [4], [4], [], []];
  function reaches(from, to) {
    return causalGraph[from].some(next => next === to || reaches(next, to));
  }
  for (const [i, left] of events.entries()) {
    for (const [j, right] of events.entries()) {
      const relative = i === j ? 'Equal' : reaches(i, j) ? 'Before' : reaches(j, i) ? 'After' : 'Concurrent';
      assert.equal(compareVectors(left.vector, right.vector), relative, i + ' vs. ' + j);
      if (relative === 'Before') assert.ok(left.scalar < right.scalar);
    }
  }
});

test('partitioned reads expose stale data or unavailability until repair', () => {
  const local = replicaHistory(true);
  const quorum = replicaHistory(true, true);
  assert.deepEqual(local[2].copies, [1, 1, 0]);
  assert.equal(local[2].writeCopies, 2);
  assert.equal(local[3].readVersion, 0);
  assert.equal(quorum[3].readVersion, null);
  assert.equal(local.at(-1).readVersion, 1);
  assert.equal(quorum.at(-1).readVersion, 1);
  assert.equal(replicaHistory(false, true)[3].readVersion, 1);
});

test('the election requires a voting majority and a majority storing the current entry', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(replicaMajority), [1, 2, 2, 3, 3, 4]);
  for (const scenario of ['healthy', 'partition', 'unavailable']) {
    const frames = electionHistory(scenario);
    const commits = frames.filter(frame => frame.committed);
    assert.ok(commits.every(frame => frame.copies >= 2 && frame.votes >= 2), scenario);
    assert.ok(frames.filter(frame => frame.copies === 1).every(frame => !frame.committed), scenario);
    assert.equal(commits.length, scenario === 'unavailable' ? 0 : 1, scenario);
  }
  const partitioned = electionHistory('partition');
  assert.deepEqual(partitioned.at(-1).roles, ['Leader (term 1)', 'Leader', 'Follower']);
  assert.equal(partitioned.at(-1).term, 2);
  assert.equal(electionHistory('unavailable').at(-1).votes, 1);
});

test('the outage accumulates and drains queue by window while backpressure defers the excess', () => {
  const outage = capacityHistory({ workerFault: true });
  assert.deepEqual(outage.slice(1).map(frame => frame.capacity), [50, 50, 50, 100, 100, 100]);
  assert.deepEqual(outage.slice(1).map(frame => frame.queued), [30, 30, 30, 20, 10, 0]);
  assert.deepEqual(outage.slice(1).map(frame => frame.rejected), [10, 40, 40, 0, 0, 0]);
  const throttled = capacityHistory({ workerFault: true, backpressure: true });
  assert.deepEqual(throttled.slice(1).map(frame => frame.deferred), [40, 40, 40, 0, 0, 0]);
  assert.ok(throttled.every(frame => frame.queued === 0 && frame.rejected === 0));
});

test('every queue window conserves work across control settings', () => {
  for (const workerFault of [false, true]) {
    for (const backpressure of [false, true]) {
      for (let offersPerSecond = 0; offersPerSecond <= 150; offersPerSecond += 10) {
        const frames = capacityHistory({ offersPerSecond, workerFault, backpressure });
        for (const [index, frame] of frames.slice(1).entries()) {
          assert.equal(frames[index].queued + frame.offered, frame.served + frame.queued + frame.rejected + frame.deferred);
          assert.ok(frame.queued >= 0 && frame.queued <= 30);
          assert.ok(frame.served >= 0 && frame.served <= frame.capacity);
        }
      }
    }
  }
});

test('the early lessons teach interleaving, probability and the Raft markers before generalising', () => {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const [broken, atomic] = byId.get('distributed-state').examples;
  assert.ok(broken.text.includes('| Handler for kiosk A | Handler for kiosk B |'));
  assert.ok(broken.text.includes('| 4 | | List was empty, so add B | A, B |'));
  assert.ok(atomic.text.includes('Applies B: list not empty, so reject'));
  assert.ok(byId.get('distributed-state').questions.some(question => question.answer.includes('fourth step')));

  const tail = byId.get('latency-and-throughput').concepts.find(concept => concept.title === 'Tail probability grows with fan-out').text;
  assert.ok(tail.indexOf('0.9801') < tail.indexOf('p^n'));
  assert.ok(tail.indexOf('p^n') < tail.indexOf('same database'));
  assert.ok(Math.abs(0.99 * 0.99 - 0.9801) < 1e-12);
  assert.ok(Math.abs(0.95 * 0.95 - 0.9025) < 1e-12);

  const raft = byId.get('raft-and-paxos');
  const replication = raft.concepts.find(concept => concept.title === 'Raft replicates an ordered log').text;
  const paxosIndex = raft.concepts.findIndex(concept => concept.title === 'Paxos chooses a value per instance');
  assert.ok(raft.concepts.findIndex(concept => concept.title === 'Raft replicates an ordered log') < paxosIndex);
  for (const marker of ['**persisted**', '**committed**', '**applied**', '| 3 | S1 returns', '**No**: the entry is from term 2']) assert.ok(replication.includes(marker), marker);
  assert.ok(raft.examples[0].text.startsWith('Compare this with the Raft trace'));
});

test('point-of-use refreshers resolve to published lessons', () => {
  const links = lessons.flatMap(lesson => [...JSON.stringify(lesson).matchAll(/#course\/([a-z-]+)\/([a-z0-9-]+)/g)]);
  assert.deepEqual([...new Set(links.map(([, courseId, lessonId]) => courseId + '/' + lessonId))].sort(),
    ['computer-networking/transport-choices', 'concurrency-parallel-programming/conc-races-deadlocks-liveness']);
  for (const [, courseId, lessonId] of links) assert.ok(catalog.coursesById.get(courseId).lessonsById.has(lessonId));
});

test('two handlers break the rule only when both look before either adds', () => {
  const orders = ['AABB', 'ABAB', 'ABBA', 'BAAB', 'BABA', 'BBAA'];
  const broken = orders.filter(order => interleaveHistory([...order]).at(-1).list.length > 1);
  assert.deepEqual(broken, ['ABAB', 'ABBA', 'BAAB', 'BABA']);
  for (const order of ['AB', 'BA']) assert.deepEqual(interleaveHistory([...order], true).at(-1).list, [order[0]]);
});

test('separate calls multiply their chance of being fast and a shared stall does not', () => {
  assert.ok(Math.abs(fanoutSuccess(5, 0.99) - 0.95099) < 1e-5);
  assert.equal(fanoutSuccess(5, 0.99, true), 0.99);
  assert.equal(fanoutSuccess(1, 0.95), 0.95);
});

test('a crash between the two worker steps repeats or loses the work, and a remembered key does neither', () => {
  const holds = options => redeliveryHistory(options).saves.length;
  assert.equal(holds({ crash: 'between' }), 2);
  assert.equal(holds({ crash: 'between', remembers: true }), 1);
  assert.equal(holds({ crash: 'between', ackFirst: true }), 0);
  for (const crash of ['none', 'start']) for (const ackFirst of [false, true]) for (const remembers of [false, true]) assert.equal(holds({ crash, ackFirst, remembers }), 1);
  assert.equal(redeliveryHistory({ crash: 'none' }).deliveries, 1);
});

test('interval order agrees with every pair of true times inside the bounds', () => {
  for (let b = 90; b <= 120; b += 3) {
    for (const boundA of [0, 4, 10]) {
      for (const boundB of [0, 4, 10]) {
        const [earliest, latest] = [b - boundB - (100 + boundA), b + boundB - (100 - boundA)];
        const expected = earliest > 0 ? 'A first' : latest < 0 ? 'B first' : 'Open';
        assert.equal(intervalOrder({ a: 100, b, boundA, boundB }), expected);
      }
    }
  }
});

test('the worst-case overlap matches an enumeration of all write and read sets', () => {
  const subsets = (count, size) => Array.from({ length: 2 ** count }, (_, mask) => [...Array(count).keys()].filter(index => mask >> index & 1)).filter(set => set.length === size);
  for (let replicas = 3; replicas <= 5; replicas += 1) {
    for (let written = 1; written <= replicas; written += 1) {
      for (let read = 1; read <= replicas; read += 1) {
        const least = Math.min(...subsets(replicas, written).flatMap(left => subsets(replicas, read).map(right => left.filter(index => right.includes(index)).length)));
        assert.equal(quorumOverlap(replicas, written, read), least);
      }
    }
  }
});

test('a legal read always gets two instants inside the operations in the order its value needs', () => {
  for (let readStart = 0; readStart <= 40; readStart += 1) {
    for (let length = 2; length <= 12; length += 1) {
      for (const sawWrite of [false, true]) {
        const readEnd = readStart + length;
        const { legal, read, write } = placeRead({ readStart, readEnd, sawWrite });
        assert.equal(legal, sawWrite ? readEnd >= 8 : readStart <= 22);
        if (!legal) continue;
        assert.ok(write >= 8 && write <= 22 && read >= readStart && read <= readEnd, `${readStart} ${length} ${sawWrite}`);
        assert.ok(sawWrite ? write <= read : read <= write);
      }
    }
  }
});

test('at most one side of a split can decide and stopped voters are counted once', () => {
  for (let voters = 3; voters <= 7; voters += 1) {
    for (let cutOff = 0; cutOff <= Math.floor(voters / 2); cutOff += 1) {
      for (let stopped = 0; stopped <= voters; stopped += 1) {
        const { groups, need, canLose } = voterGroups({ voters, cutOff, stopped });
        assert.ok(groups.filter(({ canDecide }) => canDecide).length <= 1);
        assert.equal(groups.reduce((sum, { live }) => sum + live, 0), voters - stopped);
        assert.equal(need + canLose, voters);
        if (!cutOff) assert.equal(groups[0].canDecide, stopped <= canLose);
      }
    }
  }
});

test('a token check refuses the late write once the store has seen the newer token', () => {
  const late = options => fencingHistory(options).writes.find(({ worker }) => worker === 'A');
  assert.deepEqual([10, 15, 20, 30].map(pause => late({ pause }).accepted), [true, true, false, false]);
  assert.equal(late({ pause: 30, check: false }).accepted, true);
  assert.equal(late({ pause: 15 }).lateOwner, true);
  assert.equal(late({ pause: 10 }).lateOwner, false);
});

test('two-phase commit leaves the branches apart only when a yes voter guesses after a saved commit', () => {
  const broken = [];
  for (const crash of ['none', 'before', 'after']) {
    for (const west of ['waits', 'gives up', 'refuses']) {
      const run = commitHistory({ crash, west });
      if (!run.whole) broken.push([crash, west]);
      assert.ok(run.finish.east <= run.moments.at(-1) && run.finish.west <= run.moments.at(-1));
      if (run.decision === 'commit') assert.ok(run.messages.filter(({ kind }) => kind === 'commit').every(({ at }) => at > run.decided));
      if (run.down) assert.ok(run.messages.every(({ from, at }) => from !== 0 || at < run.down.from || at > run.down.to));
    }
  }
  assert.deepEqual(broken, [['after', 'gives up']]);
  assert.equal(commitHistory({ crash: 'after' }).finish.west - commitHistory({ crash: 'none' }).finish.west, 72);
});

test('a saga ends with every step done or every finished step undone, and a repeated call changes nothing', () => {
  for (const fails of ['none', 'supplies', 'mail']) {
    const plain = sagaHistory({ fails });
    const repeated = sagaHistory({ fails, lostReply: true });
    assert.deepEqual(repeated.changes.map(({ service, state }) => service + ' ' + state), plain.changes.map(({ service, state }) => service + ' ' + state));
    assert.equal(repeated.messages.length, plain.messages.length + 2);
    assert.ok(repeated.end <= 106);
  }
  assert.deepEqual(sagaHistory({ fails: 'mail' }).changes.map(({ service, state }) => service + ' ' + state),
    ['seats held', 'supplies reserved', 'mail refused', 'supplies released', 'seats released']);
  assert.equal(sagaHistory().result, 'confirmed');
});

test('retries multiply through layers and add up at one layer', () => {
  assert.deepEqual(retryCalls({ layers: 3, attempts: 3 }), [1, 3, 9, 27]);
  assert.deepEqual(retryCalls({ layers: 3, attempts: 3, owner: 'last' }), [1, 1, 1, 3]);
  assert.equal(retryCalls({ layers: 3, attempts: 4 }).at(-1), 64);
});
