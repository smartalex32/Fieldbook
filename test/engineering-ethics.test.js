import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import ethics from '../src/courses/engineering-ethics/course.js';
import { evaluateRelease, initialReleaseConditions } from '../src/courses/engineering-ethics/labs/release-model.js';
import { applicableSources, appointments, areaCounts, breachNotices, errorRate, influenceChain, lockerEnergy, runCounts } from '../src/courses/engineering-ethics/labs/models.js';

const plan = readFileSync(new URL('../docs/engineering-ethics-course-plan.md', import.meta.url), 'utf8');
const units = ethics.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const lessonIds = new Set(lessons.map(lesson => lesson.id));
const [, inventory, coverage, outline] = plan.split(/^## (?:Sources|Coverage map|Outline|Labs)$/m);
const plannedIds = Array.from(outline.matchAll(/^\| `([a-z-]+)` —/gm), match => match[1]);
const urls = text => new Set(text.match(/https:\/\/[^\s)]+/g));

test('the plan covers every lesson in reading order and cites the same public inventory', () => {
  assert.deepEqual(plannedIds, [...lessonIds]);
  assert.equal(lessonIds.size, lessons.length);
  for (const row of coverage.split('\n').filter(line => line.startsWith('| ') && line.includes('`'))) {
    const destinations = [...row.matchAll(/`([a-z-]+)`/g)];
    assert.ok(destinations.length > 0);
    for (const [, id] of destinations) assert.ok(lessonIds.has(id), id);
  }
  const lessonSources = new Set(lessons.flatMap(lesson => lesson.sources.map(source => source.url)));
  assert.deepEqual(lessonSources, urls(inventory));
});

test('unit openings teach before practice and assessment feedback leads back to the relevant lesson', () => {
  const seen = new Set();
  for (const unit of units) {
    const [intro, practice] = unit.lessons;
    assert.equal(intro.intro, true);
    for (const field of ['examples', 'lab', 'applications', 'knowledgeCheck']) {
      assert.equal(intro[field], undefined, `${intro.id} should introduce ideas before ${field}`);
    }
    assert.deepEqual(intro.questions, []);
    assert.ok(practice.prerequisites.includes(intro.id));

    const unitLessonIds = new Set(unit.lessons.map(lesson => lesson.id));
    for (const item of unit.assessment.questions) assert.ok(unitLessonIds.has(item.lessonId), item.id);

    for (const lesson of unit.lessons) {
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(seen.has(prerequisite), prerequisite);
      if (!lesson.intro) {
        assert.ok(lesson.examples.length > 0, lesson.id);
        assert.ok(lesson.questions.length > 0, lesson.id);
      }
      if (lesson.lab) assert.ok(ethics.labs[lesson.lab], lesson.lab);
      seen.add(lesson.id);
    }
  }

  const catalog = createCatalog([ethics]);
  assert.equal(catalog.resolveRoute('#course/engineering-ethics').lesson.id, lessons[0].id);
  assert.equal(catalog.resolveRoute('#course/engineering-ethics/assessment/' + ethics.capstone.id).assessment.id, ethics.capstone.id);

  const capstoneLinks = Array.from(ethics.capstone.task.matchAll(/#course\/engineering-ethics\/([a-z-]+)/g), match => match[1]);
  assert.ok(capstoneLinks.length > 0);
  for (const id of capstoneLinks) assert.ok(lessonIds.has(id), id);
  for (const item of ethics.capstone.questions) assert.ok(lessonIds.has(item.lessonId), item.id);
});

test('the release rehearsal holds when evidence or enforcement is missing even with sign-off', () => {
  assert.match(evaluateRelease(initialReleaseConditions).finding, /unresolved/);
  for (const evidence of ['open', 'staffed', 'full']) {
    for (const boundaryEnforceable of [false, true]) {
      for (const signOffRecorded of [false, true]) {
        const record = evaluateRelease({ evidence, boundaryEnforceable, signOffRecorded });
        const supported = evidence === 'full' || (evidence === 'staffed' && boundaryEnforceable);
        assert.equal(record.canSignOff, supported);
        if (!supported) assert.equal(record.decision, 'Hold the change');
        else if (!signOffRecorded) assert.equal(record.decision, 'Ready for an authority review');
        else if (evidence === 'staffed') assert.match(record.decision, /staffed scope/);
        else assert.match(record.decision, /full verified scope/);

        assert.ok(record.finding);
        assert.ok(record.nextAction);
        assert.ok(record.reviewTrigger);
        assert.deepEqual(evaluateRelease({ evidence, boundaryEnforceable, signOffRecorded }), record);
      }
    }
  }
  assert.equal(evaluateRelease({ ...initialReleaseConditions, evidence: 'unknown' }).decision, 'Hold the change');
});

test('an adopted code or registration adds a duty and the reason owed to people never lapses', () => {
  for (const agreement of [true, false]) for (const member of [true, false]) for (const registrant of [true, false]) {
    assert.deepEqual(applicableSources({ agreement, member, registrant }), { reason: true, code: agreement || member, law: registrant });
  }
});

test('a late handover leaves every step influenced unless the earlier work is redone', () => {
  assert.ok(influenceChain(3, false).every(step => step.influenced));
  assert.equal(influenceChain(3, false)[3].by, 'independent');
  assert.ok(influenceChain(3, true).every(step => !step.influenced && step.by === 'independent'));
  assert.ok(influenceChain(0, false).every(step => !step.influenced));
});

test('unresolved runs widen the pass rate by exactly their number', () => {
  const open = runCounts({ passes: 24, unresolved: 6, laterPasses: 0, laterFailures: 0 });
  assert.deepEqual([open.rate, open.lowest, open.highest], [1, 0.8, 1]);
  const partly = runCounts({ passes: 24, unresolved: 6, laterPasses: 0, laterFailures: 2 });
  assert.deepEqual([partly.passed, partly.classified, partly.open], [24, 26, 4]);
  for (let f = 0; f <= 6; f++) for (let p = 0; p <= 6; p++) {
    const r = runCounts({ passes: 24, unresolved: 6, laterPasses: p, laterFailures: f });
    assert.equal(r.passed + r.failures + r.open, 30);
    assert.ok(r.lowest <= r.rate && r.rate <= 1 && r.lowest <= r.highest);
  }
});

test('breach notices follow the level of risk and only a needed notice can be late', () => {
  assert.deepEqual(breachNotices({ risk: 'none', hours: 100 }), { regulator: false, people: false, late: false });
  assert.deepEqual(breachNotices({ risk: 'some', hours: 72 }), { regulator: true, people: false, late: false });
  assert.deepEqual(breachNotices({ risk: 'high', hours: 78 }), { regulator: true, people: true, late: true });
});

test('grouping appointments never loses one, and holding back small counts only hides', () => {
  for (const size of [1, 2, 4]) for (const weeks of [1, 2, 3, 4]) {
    const all = areaCounts({ size, weeks, least: 1 });
    assert.equal(all.cells.reduce((sum, cell) => sum + cell.count, 0), weeks * 15);
    assert.equal(all.visible, all.total);
    for (const least of [2, 6]) {
      const held = areaCounts({ size, weeks, least });
      assert.equal(held.alone, 0);
      assert.ok(held.visible <= all.visible);
    }
  }
  assert.ok(areaCounts({ size: 1, weeks: 1, least: 1 }).alone > 0);
  assert.equal(areaCounts({ size: 4, weeks: 4, least: 1 }).alone, 0);
});

test('the privacy prompt works: larger areas hide everyone, and another week can expose someone', () => {
  const alone = (size, weeks) => areaCounts({ size, weeks, least: 1 }).alone;
  assert.ok(alone(1, 1) > alone(2, 1) && alone(2, 1) > alone(4, 1));
  assert.equal(alone(4, 1), 0);
  assert.ok(alone(4, 2) > 0);
  // Every week mixes town and countryside, so no single week is a special case.
  for (const week of [0, 1, 2, 3]) {
    const visits = appointments.filter(visit => visit.week === week);
    const town = visits.filter(({ x, y }) => x >= 4 && x < 8 && y >= 2 && y < 5).length;
    assert.ok(town >= 6 && town <= 11, `week ${week} has ${town} town visits of ${visits.length}`);
  }
});

test('locker electricity matches the lesson and the two options draw level after six years', () => {
  const base = { repairSite: 4.5, replaceSite: 3, repairUpstream: 0, replaceUpstream: 9 };
  const { repair, replace, level } = lockerEnergy(base);
  assert.deepEqual([repair(5), replace(5), level], [22.5, 24, 6]);
  assert.equal(lockerEnergy({ ...base, replaceSite: 4.5 }).level, null);
  assert.equal(lockerEnergy({ ...base, replaceSite: 4.5, replaceUpstream: 0 }).level, 'always');
  assert.equal(lockerEnergy({ ...base, replaceSite: 5.5 }).level, null);
});

test('group error rates keep the published Wilson interval and stay between 0 and 1', () => {
  const small = errorRate(6, 30);
  assert.ok(Math.abs(small.low - 0.0951) < 5e-4 && Math.abs(small.high - 0.3731) < 5e-4);
  assert.ok(errorRate(8, 400).high < small.low);
  assert.deepEqual(errorRate(0, 10).low, 0);
  assert.ok(errorRate(12, 300).high - errorRate(12, 300).low < errorRate(2, 50).high - errorRate(2, 50).low);
});
