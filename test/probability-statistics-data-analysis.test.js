import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/probability-statistics-data-analysis/course.js';
import {
  alertOutcomes, baseline, binomialMasses, calibrationInfluence, fitLine, proportionStandardError,
} from '../src/courses/probability-statistics-data-analysis/labs/models.js';

const { resolveRoute, courses: [indexed] } = createCatalog([course]);
const root = '#course/' + course.id;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, actual + ' ≈ ' + expected);

test('probability curriculum implements the plan and exposes its course routes', () => {
  const plan = readFileSync(new URL('../docs/probability-statistics-data-analysis-course-plan.md', import.meta.url), 'utf8');
  const visuals = readFileSync(new URL('../docs/probability-statistics-data-analysis-visual-plan.md', import.meta.url), 'utf8').split(/^### \d+\. /m).slice(1);
  const outline = plan.split('## Outline\n')[1].split('## Labs\n')[0];
  const planned = [...outline.matchAll(/^\|[^|]*\| `([a-z-]+)` \|[^|]*\|[^|]*\| ([^|]+) \|$/gm)];
  assert.deepEqual(indexed.lessons.map(lesson => lesson.id), planned.map(([, id]) => id));
  assert.equal(resolveRoute(root).lesson.id, 'data-collection');
  assert.equal(resolveRoute(root + '/overview').page, 'overview');
  assert.equal(resolveRoute(root + '/reference').page, 'reference');
  assert.equal(resolveRoute(root + '/sources').page, 'sources');
  assert.equal(indexed.overview.minutes, indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 36 + 48);

  const usedLabs = new Set();
  indexed.lessons.forEach((lesson, index) => {
    assert.equal(resolveRoute(root + '/' + lesson.id).lesson.id, lesson.id);
    assert.ok(lesson.outcome && lesson.examples.length && lesson.questions.length);
    assert.ok(lesson.sources.length && lesson.sources.every(({ url }) => url.startsWith('https://')));
    const visual = visuals[index];
    assert.ok(visual.includes('`' + lesson.id + '`'));
    const expected = [...visual.matchAll(/^- .*?`([\w-]+)` after “/gm)].map(match => match[1]);
    // Reviewed additions keep every original drawing, with the weighting example after sampling designs.
    if (lesson.id === 'sampling-designs') {
      expected.reverse();
      expected.unshift('weekday-frame');
    }
    if (lesson.id === 'describing-data') expected.splice(1, 0, 'delivery-histogram');
    if (lesson.id === 'sampling-distributions') expected.push('mean-shape');
    if (lesson.id === 'tests-and-decisions') expected.push('ten-trial-power');
    if (lesson.id === 'categorical-inference') expected.splice(1, 0, 'defect-counts');
    if (lesson.id === 'regression-diagnostics') expected.unshift('residual-patterns');
    if (lesson.id === 'adjusted-regression') expected.unshift('parallel-duration', 'interacting-duration');
    if (lesson.id === 'factorial-experiments') expected.push('group-spread');
    assert.deepEqual([lesson.mainFigure, ...Object.values(lesson.conceptFigures).flat()], expected, lesson.id);
    assert.equal(Boolean(lesson.lab), /\*\*(New lab|Reuse)/.test(visual));
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote);
      usedLabs.add(lesson.lab);
    }
  });
  assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
});

test('unit assessments cumulatively revisit every lesson in their unit', () => {
  for (const group of indexed.curriculum) {
    for (const unit of group.units) {
      const route = resolveRoute(root + '/assessment/' + unit.assessment.id);
      assert.equal(route.page, 'assessment');
      assert.deepEqual(new Set(route.assessment.questions.map(q => q.lessonId)), new Set(unit.lessons.map(l => l.id)));
    }
  }
  for (const lesson of indexed.lessons.filter(item => item.knowledgeCheck)) {
    assert.equal(indexed.assessments.get(lesson.knowledgeCheck.id).owner.id, lesson.id);
    assert.equal(resolveRoute(root + '/assessment/' + lesson.knowledgeCheck.id).page, 'catalog');
  }
});

test('lesson and reference formulas pass KaTeX parsing', () => {
  function verifyMath(prose, pattern, location) {
    for (const [, block, inline] of prose.matchAll(pattern)) {
      assert.doesNotThrow(() => katex.renderToString((block ?? inline).trim(), {
        throwOnError: true, displayMode: Boolean(block),
      }), location + ' ' + (block ?? inline));
    }
  }
  for (const lesson of indexed.lessons) {
    const prose = [
      ...lesson.concepts.flatMap(({ text, derivation }) => [text, derivation]),
      ...lesson.examples.map(({ text }) => text),
      ...lesson.questions.map(({ answer }) => answer),
    ];
    for (const text of prose.filter(Boolean)) {
      verifyMath(text, /\$\$([^$]+)\$\$|\$([^$\n]+)\$/g, lesson.id);
    }
  }
  for (const { title, text } of indexed.reference.equations) {
    verifyMath(text, /\\\[([^]+?)\\\]|\\\(([^]+?)\\\)/g, title);
  }
});

test('alerts model uses both causes and handles no possible alert', () => {
  const { trueAlerts, falseAlerts, alerts, posterior } = alertOutcomes(0.02, 0.9, 0.05);
  near(trueAlerts, 180);
  near(falseAlerts, 490);
  near(alerts, 670);
  near(posterior, 18 / 67);
  near(alertOutcomes(0.20, 0.9, 0.05).posterior, 9 / 11);
  assert.equal(alertOutcomes(0, 0.9, 0.05).posterior, 0);
  assert.equal(alertOutcomes(1, 0.9, 0.05).posterior, 1);
  assert.equal(alertOutcomes(0, 0.9, 0).posterior, null);
});

test('binomial masses match direct enumeration and the proportion’s theoretical moments', () => {
  const small = binomialMasses(4, 0.5);
  [1, 4, 6, 4, 1].forEach((coefficient, k) => near(small[k], coefficient / 16));
  assert.deepEqual(binomialMasses(3, 0), [1, 0, 0, 0]);
  assert.deepEqual(binomialMasses(3, 1), [0, 0, 0, 1]);
  for (const n of [5, 10, 40, 80]) {
    for (const p of [0.05, 0.30, 0.50, 0.95]) {
      const masses = binomialMasses(n, p);
      near(masses.reduce((sum, mass) => sum + mass, 0), 1);
      near(masses[0], (1 - p) ** n);
      near(masses[n], p ** n);
      near(masses.reduce((sum, mass, k) => sum + k / n * mass, 0), p);
      const variance = masses.reduce((sum, mass, k) => sum + (k / n - p) ** 2 * mass, 0);
      near(Math.sqrt(variance), proportionStandardError(n, p));
    }
  }
  near(proportionStandardError(10, 0.3), 2 * proportionStandardError(40, 0.3));
});

test('regression lab fits the analytical line and a high-leverage contrast', () => {
  assert.deepEqual(fitLine([[1, 3], [2, 5], [4, 9]]), { slope: 2, intercept: 1 });
  assert.equal(fitLine([[2, 3], [2, 4]]), null);
  assert.equal(fitLine([[2, 3]]), null);
  const original = fitLine(baseline);
  near(original.slope, 2);
  near(original.intercept, 1.2);
  const nearby = fitLine([...baseline, [6, 20]]);
  near(nearby.slope, 104 / 35);
  near(20 - (nearby.intercept + nearby.slope * 6), 68 / 21);
  const farther = fitLine([...baseline, [10, 20]]);
  near(farther.slope, 568 / 305);
  assert.ok(Math.abs(20 - (farther.intercept + farther.slope * 10)) < 0.3);
});

test('capstone’s keyed bounds follow from the supplied pilot and rule', () => {
  const route = resolveRoute(root + '/assessment/' + course.capstone.id);
  assert.equal(route.page, 'assessment');
  const { task, questions, criteria } = route.assessment;
  assert.equal(criteria.length, 5);
  const differences = [...task.matchAll(/^\| \d+ \| (\d+) \| (\d+) \|$/gm)]
    .map(([, current, candidate]) => Number(current) - Number(candidate));
  assert.equal(differences.length, 8);
  const mean = differences.reduce((sum, value) => sum + value, 0) / differences.length;
  const sumSquared = differences.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  const margin = 2.365 * Math.sqrt(sumSquared / (differences.length - 1) / differences.length);
  const roundedInterval = [mean - margin, mean + margin].map(value => value.toFixed(2)).join(', ');
  const n = Number(task.match(/0 restart failures in (\d+)/)[1]);
  const upper = 1 - 0.05 ** (1 / n);
  const keyed = id => {
    const question = questions.find(q => q.id === id);
    return question.choices[question.correct];
  };
  assert.ok(keyed('mean-interval').includes('[' + roundedInterval + ']'));
  assert.ok(keyed('audit-bound').includes((100 * upper).toFixed(2) + '%'));
  assert.ok(mean - margin < 4 && upper > 0.05);
  assert.match(keyed('adoption'), /^Defer adoption/);
});

test('an added point at the mean shifts only the intercept and leverage explains the residual', () => {
  const centre = calibrationInfluence(3, 5);
  near(centre.leverage, 1 / 6);
  near(centre.slopeChange, 0);
  near(centre.residual, 25 / 6);
  for (const load of [2, 3, 5, 10]) {
    for (const offset of [-5, 0, 5, 7]) {
      const { leverage, residual, slopeChange } = calibrationInfluence(load, offset);
      near(residual, offset * (1 - leverage));
      if (!offset) near(slopeChange, 0);
    }
  }
  const far = calibrationInfluence(10, 5);
  assert.ok(far.residual < centre.residual && far.slopeChange > 0);
});

import {
  adjusted, budget, defectCounts, deliveries, durationAt, fillTail, interaction, jobs, longShare,
  meanDensity, pairCount, peaks, precisionCheck, requestMass, residualPatterns, runTimes, tail, tankMargins,
} from '../src/courses/probability-statistics-data-analysis/labs/illustrations.js';

test('missing rows, tied counts, both normal tails and the discrete rejection threshold', () => {
  assert.deepEqual([0,2,5].map(longShare), [18,22,28]);
  assert.deepEqual(peaks(jobs(50)), [2,3]);
  near(jobs(20)[2], 0.2048);
  near(tail(9),11/1024);
  near(tail(8),56/1024);
  for (const [limit, expected] of [[491,.9986501],[494,.9772499],[500,.5],[506,.0227501],[509,.0013499]]) {
    assert.ok(Math.abs(fillTail(limit)-expected)<1e-7);
  }
});

test('the illustrated residuals balance for a fitted line with an intercept', () => {
  for (const [, residuals] of residualPatterns) {
    near(residuals.reduce((sum, r) => sum + r, 0), 0);
  }
  // The first two panels order the points by equally spaced fitted values.
  for (const [, residuals] of residualPatterns.slice(0, 2)) {
    near(residuals.reduce((sum, r, index) => sum + index * r, 0), 0);
  }
});

test('exposure, calibration and sample size respond to the planned contrasts', () => {
  near(budget(9)**2,.05);
  assert.ok(budget(1)>budget(100) && budget(100)>.2);
  const [a,b]=adjusted(20,100);
  assert.deepEqual([a.lightPass,b.lightPass,a.heavyPass,b.heavyPass],[19,90,70,13]);
  assert.deepEqual([a.total,b.total,a.label,b.label],[89,103,'74.2%','85.8%']);
  for (let light=0;light<=120;light+=20) {
    const [left,right]=adjusted(light,light);
    near(left.rate-right.rate,5);
  }
  const [left,right]=adjusted(0,24);
  near(left.rate,right.rate);
  assert.deepEqual([38,42,46].map(interaction),[-4,0,4]);
  assert.deepEqual([2,4,8].map(pairCount),[197,50,13]);
});

test('the same ten-trial decision rule gives different false alarm and detection rates', async () => {
  const { tenTrialPower } = await import('../src/courses/probability-statistics-data-analysis/labs/illustrations.js');
  assert.equal(tenTrialPower(0), 0);
  assert.equal(tenTrialPower(1), 1);
  assert.ok(Math.abs(tenTrialPower(0.5) - 11 / 1024) < 1e-12);
  assert.ok(Math.abs(tenTrialPower(0.9) - (10 * 0.1 * 0.9 ** 9 + 0.9 ** 10)) < 1e-12);
});

test('equation pop-ups give complete definitions in the lesson context', () => {
  const terms = courseEquationTerms(indexed);
  for (const { where, key, explanation } of terms) {
    assert.ok(explanation?.trim(), where + ' ' + key);
    assert.doesNotMatch(explanation, /[\uE000-\uF8FF]|^(?:In |Of |Own )|(?:-| of| at| about| with| only needs)\.$/u, where + ' ' + key);
  }
  const matches = terms.filter(term => term.where === 'least-squares' && term.key === '\\barx');
  assert.ok(matches.length);
  for (const term of matches) assert.match(term.explanation, /Mean of the predictor/i);
});

test('delivery bins, quartiles and centre describe the same 40 times', () => {
  assert.deepEqual(deliveries(), {
    mean: 15.65, median: 12.5, lower: 9.5, upper: 17.5,
    counts: [0, 10, 15, 7, 2, 2, 1, 1, 1, 1], width: 5,
  });
});

test('shown request counts leave the stated tail and the mean curves have the stated spreads', () => {
  const shown = [0, 1, 2, 3, 4, 5].map(requestMass);
  near(shown[0], 1/Math.E);
  near(shown[1], shown[0]);
  assert.equal((100 * (1 - shown.reduce((a,b) => a+b))).toFixed(2), '0.06');
  for (const n of [1, 4, 36]) {
    let area = 0, mean = 0, variance = 0;
    for (let i = 0; i < 30000; i++) {
      const seconds = (i + 0.5) / 100;
      const mass = meanDensity(seconds, n) / 100;
      area += mass;
      mean += seconds * mass;
      variance += (seconds - 12) ** 2 * mass;
    }
    assert.ok(Math.abs(area - 1) < 1e-6);
    assert.ok(Math.abs(mean - 12) < 1e-6);
    assert.ok(Math.abs(Math.sqrt(variance) - 12 / Math.sqrt(n)) < 1e-5);
  }
});

test('the normal approximation needs ten expected outcomes of each kind', () => {
  for (const [n, p] of [[40, 0.2], [20, 0.3], [5, 0.5], [25, 0.2]]) {
    assert.ok(precisionCheck(n, p).warn);
    assert.ok(precisionCheck(n, 1 - p).warn);
  }
  for (const p of [0.2, 0.8]) assert.equal(precisionCheck(50, p).warn, false);
  assert.deepEqual(precisionCheck(20, 0.5), {events: 10, others: 10, warn: false});
});

test('comparisons use the stated spreads, category shares and temperature effects', () => {
  assert.deepEqual(tankMargins().map(m => m.toFixed(2)), ['2.31', '8.99']);
  const statistic = defectCounts().reduce((sum, [o, e]) => sum + (o - e) ** 2 / e, 0);
  near(statistic, 49 / 12);
  // For two degrees of freedom the chi-square upper tail is exponential.
  assert.equal(Math.exp(-statistic / 2).toFixed(2), '0.13');
  for (const interaction of [false, true]) {
    near(durationAt(25, false, interaction), 23);
    near(durationAt(25, true, interaction), interaction ? 22.5 : 21);
  }
  const { machines, means, grand } = runTimes();
  const between = means.reduce((sum, m, i) => sum + machines[i].length * (m - grand) ** 2, 0);
  const within = machines.flatMap((row, i) => row.map(v => (v - means[i]) ** 2)).reduce((a,b) => a+b, 0);
  near((between / 2) / (within / 6), 12);
});
