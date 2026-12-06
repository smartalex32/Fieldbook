import assert from 'node:assert/strict';
import test from 'node:test';
import securityPlus from '../src/courses/security-plus/course.js';
import { cases } from '../src/courses/security-plus/content/cases.js';
import { examDomains, objectives, objectiveDocument } from '../src/courses/security-plus/content/exam.js';
import { mockQuestions } from '../src/courses/security-plus/content/mock-exam.js';
import { figures } from '../src/courses/security-plus/figures.js';
import { assembleForm, scoreForm } from '../src/courses/security-plus/labs/exam-model.js';
import { domainReadiness, saveExamReadiness } from '../src/courses/security-plus/labs/readiness.js';
import katex from 'katex';
import { catalog, courseHref, courses, resolveRoute } from '../src/courses.js';

const course = courses.find(entry => entry.id === securityPlus.id);
const lessons = course.lessons;
const objectiveLessons = lessons.filter(lesson => lesson.objective);

test('Security+ publishes a distinct route and covers all SY0-801 objectives in order', () => {
  assert.equal(resolveRoute(courseHref(course)).lesson.id, 'exam-orientation');
  assert.equal(resolveRoute('#pulse-echo').course.id, 'radar');
  assert.equal(lessons.length, 31);
  assert.deepEqual(objectiveLessons.map(lesson => lesson.id), objectives.map(objective => objective.id));
  assert.equal(examDomains.reduce((sum, domain) => sum + domain.weight, 0), 100);

  for (const [index, lesson] of objectiveLessons.entries()) {
    const { page, number } = objectives[index];
    assert.equal(lesson.objective, number);
    assert.equal(lesson.sources[0].url, objectiveDocument + '#page=' + page);
    assert.ok(lesson.concepts.length >= 4, lesson.id + ' concepts');
    assert.ok(lesson.questions.length >= 4, lesson.id + ' practice');
    assert.equal(resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
  }
});

test('Every lesson has a dedicated figure and each workbook has usable original decisions', () => {
  assert.deepEqual(new Set(Object.keys(figures)), new Set(lessons.map(lesson => lesson.id)));
  const labs = lessons.filter(lesson => lesson.lab === 'decision-case');
  assert.deepEqual(new Set(labs.map(lesson => lesson.labOptions.caseId)), new Set(Object.keys(cases)));

  for (const [id, { context, observations, decisions }] of Object.entries(cases)) {
    assert.ok(context && observations.length >= 2 && decisions.length >= 1, id);
    for (const { prompt, choices, correct, explanation } of decisions) {
      assert.ok(prompt && explanation && choices.length >= 3, id);
      assert.equal(new Set(choices).size, choices.length, id);
      assert.ok(Number.isInteger(correct) && correct >= 0 && correct < choices.length, id);
    }
  }
});

test('The mixed-domain form is weighted and scores choices and omitted items by domain', () => {
  const form = assembleForm(mockQuestions);
  assert.equal(form.length, 50);
  assert.equal(new Set(form.map(question => question.id)).size, form.length);
  assert.deepEqual(new Set(form.map(question => question.objective)), new Set(objectives.map(item => item.number)));
  assert.notDeepEqual(form, mockQuestions);

  for (const { choices, correct, explanation } of form) {
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices).size, 4);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < choices.length && explanation);
  }

  const answers = Object.fromEntries(form.map(({ id, correct }) => [id, correct]));
  const first = form[0];
  const second = form[1];
  delete answers[first.id];
  answers[second.id] = (second.correct + 1) % second.choices.length;
  const score = scoreForm(form, answers);

  assert.equal(score.correct, 48);
  assert.equal(score.unanswered, 1);
  assert.deepEqual(score.byDomain.map(domain => domain.total), [8, 12, 9, 14, 7]);
  assert.deepEqual(score.byDomain.map(domain => domain.score), [7, 11, 9, 14, 7]);
});

test('Readiness keeps objective completion and practice evidence independent', () => {
  const values = new Map();
  const browser = { localStorage: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } };
  const form = assembleForm(mockQuestions);
  const question = form[0];
  saveExamReadiness(browser, scoreForm(form, { [question.id]: question.correct }), false);
  const { domains: readiness, attempt } = domainReadiness(browser, ['objective-1-1', 'exam-orientation']);
  assert.equal(readiness[0].studied, 1);
  assert.equal(readiness[0].next.id, 'objective-1-2');
  assert.deepEqual(readiness[0].practice, { number: 1, score: 1, total: 8 });
  assert.equal(readiness[1].studied, 0);
  assert.equal(readiness[1].practice.score, 0);
  assert.equal(attempt.unanswered, 49);
  assert.equal(attempt.timed, false);
  assert.equal(domainReadiness({}, []).domains[0].practice, null);
});

test('preparation lessons use timelines, evidence tables and a trust case before practice', () => {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const text = (id, title) => byId.get(id).concepts.find(concept => concept.title === title).text;

  const orientation = byId.get('exam-orientation');
  assert.equal(orientation.markdown, true);
  const check = text('exam-orientation', 'Check your preparation before objective 1.1');
  assert.equal([...check.matchAll(/^\d\. /gm)].length, 5);
  assert.ok(check.includes('#course/security-plus/network-and-system-primer'));
  assert.ok(check.includes('Networking and Linux courses are only for further study'));
  assert.ok(catalog.coursesById.get('security-plus').lessonsById.has('network-and-system-primer'));
  // The answer to the time-zone question: 04:58:20-05:00 is 09:58:20Z, eight seconds after 09:58:12Z.
  assert.equal(Date.parse('2026-12-03T04:58:20-05:00') - Date.parse('2026-12-03T09:58:12Z'), 8000);
  assert.ok(orientation.concepts.findIndex(concept => concept.title.startsWith('Check your preparation')) < 3);

  const primer = byId.get('network-and-system-primer');
  const timeline = text('network-and-system-primer', 'Follow one benign sign-in on a timeline');
  const rows = timeline.split('\n').filter(line => /^\| 09:00:/.test(line));
  assert.equal(rows.length, 5);
  for (const step of ['Name lookup', 'Connection', 'Service identity', 'Request', 'Login']) assert.ok(timeline.includes('| ' + step + ' |'), step);
  assert.ok(rows.every(row => row.split('|').length === 7));
  assert.ok(primer.concepts.findIndex(concept => concept.title.startsWith('Follow one benign')) === 1);

  const crypto = byId.get('objective-1-3');
  const goals = text('objective-1-3', 'Match each goal to the evidence that supports it');
  for (const goal of ['Confidentiality', 'Integrity', 'Origin', 'Trust']) assert.ok(goals.includes('| ' + goal + ' |'), goal);
  assert.equal(crypto.concepts[0].title, 'Match each goal to the evidence that supports it');
  const [signed] = crypto.examples;
  for (const row of ['| Integrity |', '| Mathematical validity |', '| Chain |', '| Signer policy |']) assert.ok(signed.text.includes(row), row);
  assert.ok(signed.text.includes('**Fail**') && signed.text.includes('not on the approved release-signer list'));
  assert.ok(crypto.questions.length >= 7);
  for (const entry of [crypto.concepts[1].text, ...crypto.questions.map(question => question.answer)]) {
    for (const [, math] of entry.matchAll(/\$([^$\n]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(math, { throwOnError: true, strict: 'error' }));
    }
    assert.doesNotMatch(entry, /\\[()[\]]/);
  }

  const casework = text('defensive-casework', 'Refresh three reading skills before the case');
  for (const part of ['Event or alert', 'Timestamps', 'Asset and owner', '#course/security-plus/network-and-system-primer', '23 seconds']) assert.ok(casework.includes(part), part);
  assert.equal(Date.parse('2026-12-04T02:14:30Z'), Date.parse('2026-12-03T21:14:30-05:00'));
  assert.equal((Date.parse('2026-12-03T21:14:30-05:00') - Date.parse('2026-12-04T02:14:07Z')) / 1000, 23);
  assert.ok(byId.get('defensive-casework').concepts[0].title.startsWith('Refresh three reading skills'));

  assert.ok(securityPlus.overview.prerequisites.some(item => item.label.includes('five-question check')));
  assert.ok(course.overview.prerequisites.every(item => !item.courseId || catalog.coursesById.has(item.courseId)));
  assert.ok(securityPlus.reference.sheet.every(entry => byId.has(entry.lessonId)));
});
