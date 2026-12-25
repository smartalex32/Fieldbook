import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalog } from '../src/courses.js';
import { feedbackCase, openingParts } from '../src/courses/people-management-for-engineers/labs/feedback-model.js';
import { anchorRating, claimOnDay, firstHelp, firstPractice, handoffLog, nextTalk, questionsRead, requestRoute, reviewAccess, sampleWindow } from '../src/courses/people-management-for-engineers/labs/models.js';
import { workloadCase } from '../src/courses/people-management-for-engineers/labs/workload-model.js';

const course = catalog.coursesById.get('people-management-for-engineers');
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const plan = readFileSync(new URL('../docs/people-management-for-engineers-course-plan.md', import.meta.url), 'utf8');
const outline = plan.split('## Outline')[1].split('## Labs')[0];

test('the management sequence matches the plan and introduces each unit before practice', () => {
  const plannedIds = [...outline.matchAll(/^\|[^|`]*\| `([^\x60]+)` · /gm)].map(match => match[1]);
  assert.deepEqual(plannedIds, lessons.map(lesson => lesson.id));
  const earlier = new Set();
  for (const unit of units) {
    const [intro, firstPractice] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    for (const field of ['examples', 'lab', 'applications', 'knowledgeCheck']) assert.equal(intro[field], undefined);
    assert.ok(firstPractice.prerequisites.includes(intro.id));
    for (const lesson of unit.lessons) {
      assert.ok((lesson.prerequisites ?? []).every(id => earlier.has(id)), lesson.id);
      assert.ok(lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
      earlier.add(lesson.id);
    }
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [, id] of coverage.matchAll(/`([a-z0-9-]+)`/g)) assert.ok(earlier.has(id), id);
  assert.equal(course.overview.minutes, lessons.reduce((total, lesson) => total + lesson.minutes, 0) + units.length * 5 + 35);
});

test('the optional published refreshers and fresh capstone entry all resolve', () => {
  assert.deepEqual(course.overview.prerequisites.filter(item => item.courseId).map(item => item.courseId + '/' + item.lessonId), [
    'technical-writing-communication/constructive-review',
    'engineering-process-cmmi/assign-process-ownership',
  ]);
  for (const { courseId, lessonId } of course.overview.prerequisites.filter(item => item.courseId)) {
    assert.ok(catalog.coursesById.get(courseId)?.lessonsById.has(lessonId));
  }
  const routes = [...course.capstone.task.matchAll(/\]\(#course\/people-management-for-engineers\/([\w-]+)\)/g)].map(match => match[1]);
  assert.equal(routes.length, 5);
  for (const id of routes) assert.equal(catalog.resolveRoute('#course/' + course.id + '/' + id).lesson?.id, id);
  const packet = lessons.find(lesson => lesson.id === 'reconcile-a-people-decision');
  for (const id of ['E1', 'E2', 'E3', 'E4']) assert.ok(packet.examples.some(example => example.title.startsWith(id + ' ·')));
});

test('changing the feedback wording and receiving an alternate record affect different parts of the case', () => {
  const initial = feedbackCase('assumption', false);
  const revisedOpening = feedbackCase('observation', false);
  assert.equal(revisedOpening.evidence, initial.evidence);
  assert.equal(revisedOpening.nextStep, initial.nextStep);
  assert.notEqual(revisedOpening.wordingCheck, initial.wordingCheck);
  assert.match(initial.nextStep, /Keep verification open/);

  const alternate = feedbackCase('observation', true);
  assert.equal(alternate.opening, revisedOpening.opening);
  assert.match(alternate.evidence, /approved before the day-5 review/);
  assert.match(alternate.nextStep, /approved alternate satisfied verification/);
  assert.notEqual(alternate.revisit, initial.revisit);
  assert.throws(() => feedbackCase('prototype', false), RangeError);
});

test('the workload case retains protected work across the baseline, exact fit and remaining shortage', () => {
  assert.deepEqual(workloadCase(0, false), { dashboard: 6, demand: 28, headroom: 0, shortage: 4 });
  assert.deepEqual(workloadCase(0, true), { dashboard: 0, demand: 22, headroom: 2, shortage: 0 });
  assert.deepEqual(workloadCase(2, true), { dashboard: 0, demand: 24, headroom: 0, shortage: 0 });
  assert.deepEqual(workloadCase(4, true), { dashboard: 0, demand: 26, headroom: 0, shortage: 2 });
  assert.deepEqual(workloadCase(8, false), { dashboard: 6, demand: 36, headroom: 0, shortage: 12 });
  for (const invalid of [-1, 9, 0.5, NaN, 2.2]) assert.throws(() => workloadCase(invalid, true), RangeError);
});

test('the first kind of help starts with whatever blocks practice', () => {
  for (const fixedRule of [true, false]) for (const seen of [true, false]) assert.equal(firstHelp({ blocked: true, fixedRule, seen }), 'access');
  assert.equal(firstHelp({ blocked: false, fixedRule: true, seen: true }), 'tell');
  assert.equal(firstHelp({ blocked: false, fixedRule: false, seen: false }), 'show');
  assert.equal(firstHelp({ blocked: false, fixedRule: false, seen: true }), 'ask');
});

test('a problem waits for the next meeting unless an early route is agreed', () => {
  assert.deepEqual(nextTalk({ gap: 10, day: 2, needed: 3, early: false }), { meeting: 10, talk: 10, wait: 8, deadline: 5, late: true });
  assert.equal(nextTalk({ gap: 5, day: 2, needed: 3, early: false }).late, false);
  assert.equal(nextTalk({ gap: 20, day: 1, needed: 0, early: true }).wait, 0);
  for (const gap of [5, 10, 20]) {
    const waits = Array.from({ length: 20 }, (_, k) => nextTalk({ gap, day: k + 1, needed: 0, early: false }).wait);
    assert.equal(Math.max(...waits), gap - 1);
  }
});

test('only technical decisions wait while the lead is away', () => {
  assert.deepEqual(['layout', 'path', 'check', 'hours'].map(request => requestRoute(request, true).waits), [false, true, true, false]);
  assert.ok(requestRoute('path', false).proposes);
});

test('review access counts whole shifts and written input reaches everyone', () => {
  assert.equal(reviewAccess([10], false).attend, 5);
  assert.equal(reviewAccess([10, 16], false).attend, 9);
  assert.deepEqual([reviewAccess([10], true).attend, reviewAccess([10], true).take], [5, 12]);
  for (let hour = 6; hour < 30; hour++) assert.equal(reviewAccess([hour], false).rows.filter(row => row.attends).length, 1);
});

test('the answer rating follows the anchors printed in the lesson', () => {
  assert.equal(anchorRating({ fresh: true, second: true, stop: true, complete: true }), 3);
  assert.equal(anchorRating({ fresh: true, second: false, stop: true, complete: true }), 2);
  assert.equal(anchorRating({ fresh: true, second: false, stop: false, complete: true }), 2);
  assert.equal(anchorRating({ fresh: false, second: false, stop: false, complete: true }), 1);
  assert.equal(anchorRating({ fresh: true, second: true, stop: true, complete: false }), null);
});

test('a first practice shows a skill only when the account and the guide are ready', () => {
  assert.deepEqual(firstPractice({ requested: 3, takes: 7, practice: 4, linkWorks: true }), { ready: 5, latest: -3, observed: 'nothing' });
  assert.equal(firstPractice({ requested: 4, takes: 7, practice: 4, linkWorks: false }).observed, 'asking');
  assert.equal(firstPractice({ requested: 4, takes: 7, practice: 4, linkWorks: true }).observed, 'skill');
});

test('the steps named in the lab prompts lead where the prompts say', () => {
  // Asking on the latest day gives a ready account, and asking one day later does not.
  for (const [takes, practice] of [[7, 4], [1, 9], [10, 1]]) {
    const { latest } = firstPractice({ requested: 0, takes, practice, linkWorks: true });
    assert.equal(latest, practice - takes);
    assert.deepEqual([latest, latest + 1].map(day => firstPractice({ requested: 1 - day, takes, practice, linkWorks: true }).observed), ['skill', 'nothing']);
  }
  // The three-handoff frame can look careless or perfect, and it never shrinks near the end of the log.
  const { low, high, every } = sampleWindow(11, 3);
  assert.deepEqual([low, high, every.length], [0, 2 / 3, 10]);
  assert.equal(nextTalk({ gap: 5, day: 5, needed: 3, early: false }).wait, 0);
});

test('questions are answered only by reading them in the time before the call', () => {
  assert.deepEqual(questionsRead({ questions: 6, minutesEach: 10, before: 30, readFirst: true }), { answered: 3, left: 3, needed: 60 });
  assert.equal(questionsRead({ questions: 6, minutesEach: 10, before: 60, readFirst: true }).left, 0);
  assert.equal(questionsRead({ questions: 6, minutesEach: 10, before: 180, readFirst: false }).answered, 0);
});

test('short samples swing widely while the whole log gives one answer', () => {
  const short = sampleWindow(2, 3);
  assert.deepEqual([short.share, short.low, short.high, short.whole], [2 / 3, 0, 2 / 3, 0.25]);
  const all = sampleWindow(5, 12);
  assert.deepEqual([all.from, all.low, all.high], [0, 0.25, 0.25]);
  assert.equal(handoffLog.length, 12);
});

test('a claim about B is settled on day 6 and a claim about A stays open', () => {
  assert.deepEqual([5, 6].map(day => claimOnDay('b-skipped', day)), ['open', 'no']);
  assert.deepEqual([5, 6].map(day => claimOnDay('b-checked', day)), ['open', 'yes']);
  assert.equal(claimOnDay('a-checked', 7), 'open');
  assert.deepEqual(openingParts('assumption', true).map(part => part[1]), ['wrong', 'guess']);
  assert.ok(openingParts('observation', false).every(part => part[1] === 'seen' || part[1] === 'asked'));
});
