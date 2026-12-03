import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import katex from 'katex';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/verification-validation-accreditation/course.js';
import {
  agreement, agreementMargin, classifyAgreement, convergenceStudy, evidenceRecommendation,
  factorialComparison, numericalBudget, numericalEvidence, pairedComparison,
} from '../src/courses/verification-validation-accreditation/labs/models.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);
const base = '#course/' + definition.id;

function close(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' should be within ' + tolerance + ' of ' + expected);
}

test('the course indexes independently and its lesson and assessment routes resolve', () => {
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.equal(course.lessons.length, 14);
  assert.equal(catalog.resolveRoute(base).lesson.id, 'intended-use');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }

  for (const lesson of course.lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + lesson.id).lesson, lesson);
    assert.ok(lesson.outcome && lesson.concepts.length >= 3 && lesson.examples.length && lesson.questions.length >= 2, lesson.id);
    assert.ok(lesson.sources.length && lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
    assert.ok(course.assessments.has(lesson.knowledgeCheck.id), lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
  }

  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 6);
  for (const unit of units) {
    const route = catalog.resolveRoute(base + '/assessment/' + unit.assessment.id);
    assert.equal(route.assessment.id, unit.assessment.id);
    assert.ok(route.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  const capstone = catalog.resolveRoute(base + '/assessment/' + course.capstone.id).assessment;
  assert.equal(capstone.questions.length, 4);
  assert.equal(capstone.criteria.length, 5);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 75);
});

test('both independent curricula are mapped and the plan matches the published sequence and labs', async () => {
  const plan = await readFile(new URL('../docs/verification-validation-accreditation-course-plan.md', import.meta.url), 'utf8');
  const [coverage, outlineAndLabs] = plan.split('## Coverage map')[1].split('## Outline');
  const [outline] = outlineAndLabs.split('## Labs');

  for (const [syllabus, count] of [['UTSA', 14], ['Penn State', 7]]) {
    const rows = [...coverage.matchAll(new RegExp('\\| ' + syllabus + ' (\\d+) \\| ([^|]+) \\|', 'g'))];
    assert.deepEqual(rows.map(([, number]) => Number(number)), Array.from({ length: count }, (_, index) => index + 1));
    for (const [, , destination] of rows) {
      assert.match(destination, /^(`[a-z-]+`|Deferred\b)/);
    }
  }
  const idsIn = section => section.match(/(?<=`)[a-z-]+(?=`)/g);
  assert.deepEqual(new Set(idsIn(coverage)), new Set(course.lessonsById.keys()));
  assert.deepEqual(idsIn(outline), course.lessons.map(lesson => lesson.id));
  assert.deepEqual(new Set(Object.keys(course.labs)), new Set(course.lessons.flatMap(({ lab }) => lab ?? [])));
});

test('lesson and reference equations use recognised delimiters and render in KaTeX', () => {
  const dollarMath = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const referenceMath = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;

  for (const { id, concepts } of course.lessons) {
    for (const { text } of concepts) {
      const formulas = [...text.matchAll(dollarMath)];
      assert.doesNotMatch(text.replace(dollarMath, ''), /\$/, id);
      if (formulas.length === 0) continue;
      const rendered = renderToStaticMarkup(createElement(Markdown, { remarkPlugins: [remarkMath] }, text));
      assert.equal([...rendered.matchAll(/class="language-math math-/g)].length, formulas.length, id);
      for (const [, display, inline] of formulas) {
        katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
      }
    }
  }
  for (const { title, text } of course.reference.equations) {
    const formulas = [...text.matchAll(referenceMath)];
    assert.ok(formulas.length, title);
    assert.doesNotMatch(text.replace(referenceMath, ''), /\\[()[\]]/, title);
    for (const [, display, inline] of formulas) {
      katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
    }
  }
});

test('coincident endpoint studies converge toward the analytic solution at first order', () => {
  const { exact, runs, orders } = convergenceStudy(4);
  close(exact, 3.678794411714423);
  assert.deepEqual(runs.map(run => run.step), [150, 75, 37.5]);
  close(runs[0].excess, 3.1640625);
  close(runs[2].excess, 3.5607413045179284);
  close(orders[0], 1.084615889994841);
  assert.ok(orders[0] > orders[1] && orders[1] > 1);

  for (let coarseSteps = 2; coarseSteps <= 16; coarseSteps += 1) {
    const study = convergenceStudy(coarseSteps);
    assert.ok(study.runs.every(run => run.steps * run.step === 600 && run.excess > 0 && run.excess < study.exact));
    assert.ok(study.runs[0].error > study.runs[1].error && study.runs[1].error > study.runs[2].error);
  }
  assert.ok(convergenceStudy(4).runs[2].error > numericalBudget);
  const capstoneRun = convergenceStudy(8).runs[2];
  close(capstoneRun.excess, 3.620552892563166);
  close(capstoneRun.error, 0.058241519151257);
  assert.ok(capstoneRun.error < numericalBudget);
});

test('factorial contrasts vary with the interaction and vent opening', () => {
  assert.deepEqual(factorialComparison(1, 2), {
    shut: [6, 4], open: [5, 1], shutEffect: 2, openEffect: 4, contrast: 2,
  });
  assert.equal(factorialComparison(0.5, 2).openEffect, 3);
  assert.equal(factorialComparison(1, 0).contrast, 0);
  assert.deepEqual(factorialComparison(0, 3).open, [6, 4]);
  assert.deepEqual(factorialComparison(1, 3).open, [5, 0]);
});

test('paired comparisons implement the sample deviation, 95% interval and inclusive margin', () => {
  const result = pairedComparison(0.2, 1);
  assert.equal(result.differences.length, 10);
  close(result.mean, 0.2);
  close(result.deviation, Math.sqrt(1 / 15));
  close(result.lower, 0.0153084733941484);
  close(result.upper, 0.3846915266058516);
  assert.equal(result.status, agreement.supported);
  assert.equal(pairedComparison(0.2, 2).status, agreement.inconclusive);
  assert.equal(pairedComparison(0.8, 1).status, agreement.outside);

  assert.equal(classifyAgreement(-agreementMargin, agreementMargin), agreement.supported);
  assert.equal(classifyAgreement(agreementMargin, 0.7), agreement.inconclusive);
  assert.equal(classifyAgreement(-0.7, -agreementMargin), agreement.inconclusive);
  assert.equal(classifyAgreement(-0.7, -0.51), agreement.outside);
  assert.equal(classifyAgreement(0.51, 0.7), agreement.outside);

  const capstone = pairedComparison(0.3, 1);
  assert.deepEqual(capstone.differences.map(value => Number(value.toFixed(2))),
    [-0.1, 0.5, 0.4, 0.1, 0.7, 0.2, 0.3, 0.3, 0, 0.6]);
  close(capstone.lower, 0.1153084733941484);
  close(capstone.upper, 0.4846915266058516);
  assert.equal(capstone.status, agreement.supported);
});

test('each recommendation gate responds to insufficient or contrary evidence and preserves simultaneous findings', () => {
  const fullySupported = { inScope: true, numerical: numericalEvidence.supported, comparison: agreement.supported };
  const withGate = changes => evidenceRecommendation({ ...fullySupported, ...changes });
  assert.equal(withGate({}).status, 'Eligible for scoped review');
  assert.equal(withGate({ numerical: numericalEvidence.missing }).status, 'Collect more evidence');
  assert.equal(withGate({ comparison: agreement.inconclusive }).status, 'Collect more evidence');
  assert.equal(withGate({ numerical: numericalEvidence.exceeded }).status, 'Decline as proposed');
  assert.equal(withGate({ comparison: agreement.outside }).status, 'Decline as proposed');
  const outOfScope = withGate({ inScope: false, numerical: numericalEvidence.missing, comparison: agreement.inconclusive });
  assert.equal(outOfScope.status, 'Decline as proposed');
  assert.equal(outOfScope.reasons.length, 3);
});
