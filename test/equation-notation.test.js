import assert from 'node:assert/strict';
import test from 'node:test';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import { notationKey } from '../src/components/lesson/equation-notation.js';

test('a command keeps its letter when a subscript follows it', () => {
  assert.equal(notationKey('\\sigma_R'), 'σ_R');
  assert.equal(notationKey('\\sigma_{R}'), 'σ_R');
  assert.equal(notationKey('\\varepsilon_\\mathrm{r}'), 'ε_r');
  assert.equal(notationKey('\\Delta t_i'), 'Δt_i');
  assert.equal(notationKey('\\hat{x}_k'), '\\hatx_k');
});

test('a function name in a subscript matches the rendered symbol', () => {
  assert.equal(notationKey('Q_{\\max}'), 'Q_max');
  assert.equal(notationKey('Q_max\u2061'), 'Q_max');
});

test('a tilde keeps a transformed matrix distinct from the original matrix', () => {
  const lesson = {
    concepts: [{ text: '\\(\\tilde A=A+I\\)' }],
    questions: [],
    equationNotation: { '\\tilde A': 'With self-links.', A: 'Original links.', I: 'Identity.' },
  };
  const terms = courseEquationTerms({ lessons: [lesson] });
  assert.deepEqual(terms.map(term => term.explanation), ['With self-links.', 'Original links.', 'Identity.']);
});
