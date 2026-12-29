import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { courseEquationTerms } from './fixtures/equation-terms.js';

test('equation symbols have definitions across lessons, practice answers, assessments and references', () => {
  const missing = [];
  for (const course of catalog.courses) {
    for (const term of courseEquationTerms(course)) {
      if (!term.explanation) missing.push({ course: course.id, ...term });
    }
  }
  assert.deepEqual(missing, []);
});

test('dollar signs in code leave nearby practice and reference equations intact', () => {
  const lesson = {
    id: 'example', markdown: true, concepts: [],
    questions: [{ answer: 'Use `$1` and `$2` for the inputs.\n\n```sh\necho "$x" "$y"\n```\n\nThe result is $z$.' }],
  };
  const course = {
    lessons: [lesson],
    reference: { equations: [{ title: 'Rate', text: '\\(r\\)' }] },
  };
  const terms = courseEquationTerms(course);
  assert.deepEqual(terms.map(term => [term.where, term.key]), [['example', 'z'], ['reference: Rate', 'r']]);
});
