import assert from 'node:assert/strict';
import test from 'node:test';
import securityPlus from '../src/courses/security-plus/course.js';
import { cases } from '../src/courses/security-plus/content/cases.js';
import { examDomains, objectives, objectiveDocument } from '../src/courses/security-plus/content/exam.js';
import { mockQuestions } from '../src/courses/security-plus/content/mock-exam.js';
import { figures } from '../src/courses/security-plus/figures.js';
import { assembleForm, scoreForm } from '../src/courses/security-plus/labs/exam-model.js';
import { domainReadiness, saveExamReadiness } from '../src/courses/security-plus/labs/readiness.js';
import { courseHref, courses, resolveRoute } from '../src/courses.js';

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
