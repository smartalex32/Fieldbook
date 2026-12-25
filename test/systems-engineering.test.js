import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { scoreAssessment } from '../src/learning.js';
import definition from '../src/courses/systems-engineering/course.js';
import { diagrams } from '../src/courses/systems-engineering/content/diagrams.js';
import { binResponse, classifyLatency, exchangeOutcome, outageTarget, rankReturnOptions, returnExchange, returnOptions } from '../src/courses/systems-engineering/labs/models.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get('systems-engineering');
const base = '#course/systems-engineering';

test('the Systems Engineering manifest exposes its lesson, reference, sources and assessment routes', () => {
  assert.equal(catalog.resolveRoute(base).lesson.id, 'system-lifecycle');
  assert.equal(catalog.resolveRoute(base + '/overview').page, 'overview');
  assert.equal(catalog.resolveRoute(base + '/reference').page, 'reference');
  assert.equal(catalog.resolveRoute(base + '/sources').page, 'sources');

  for (const lesson of course.lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + lesson.id).lesson, lesson);
    assert.ok(lesson.outcome && lesson.concepts.length && lesson.questions.length, lesson.id);
    assert.ok(lesson.sources.length && lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
  }

  for (const [id, assessment] of course.assessments) {
    const route = catalog.resolveRoute(base + '/assessment/' + id);
    if (assessment.scope === 'Knowledge check') {
      assert.equal(route.page, 'catalog');
      assert.equal(assessment.owner.knowledgeCheck.id, id);
    } else {
      assert.equal(route.assessment, assessment);
    }
  }
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 35);
});

test('the outline, coverage map and planned media agree with the indexed lessons', async () => {
  const plan = await readFile(new URL('../docs/systems-engineering-course-plan.md', import.meta.url), 'utf8');
  const [, coverageAndOutline] = plan.split('## Coverage map');
  const [coverage, outline] = coverageAndOutline.split('## Outline');
  const outlineRows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` \| [^|]+ \| ([^|]+) \| (\d+) figures?(, lab)? \|$/gm)];
  assert.deepEqual(outlineRows.map(([, id]) => id), course.lessons.map(({ id }) => id));
  for (const [, id, prerequisites, figures, lab] of outlineRows) {
    const lesson = course.lessonsById.get(id);
    assert.deepEqual([...prerequisites.matchAll(/`([\w-]+)`/g)].map(([, id]) => id), lesson.prerequisites ?? [], id);
    assert.ok(Object.hasOwn(diagrams, id) && lesson.figureAfter, id);
    assert.equal(1 + Object.values(lesson.conceptFigures ?? {}).flat().length, Number(figures), id);
    assert.equal(Boolean(lesson.lab), Boolean(lab), id);
  }
  const destinations = new Set([...coverage.matchAll(/`([\w-]+)`/g)].map(([, id]) => id));
  assert.deepEqual(destinations, new Set(course.lessonsById.keys()));
  assert.deepEqual(new Set(Object.keys(course.labs)), new Set(course.lessons.flatMap(({ lab }) => lab ?? [])));
});

test('the trade screens capacity before scoring and detects a real tie', () => {
  const scores = percent => rankReturnOptions(percent).results.map(({ score }) => score);
  assert.deepEqual(scores(50), [null, 3, 3.5]);
  assert.deepEqual(scores(60), [null, 3.2, 3.2]);
  assert.deepEqual(scores(75), [null, 3.5, 2.75]);
  assert.deepEqual(scores(0), [null, 2, 5]);
  assert.deepEqual(scores(100), [null, 4, 2]);
  assert.deepEqual(rankReturnOptions(59).leaders, ['branch']);
  assert.deepEqual(rankReturnOptions(60).leaders, ['kiosk', 'branch']);
  assert.deepEqual(rankReturnOptions(61).leaders, ['kiosk']);

  assert.deepEqual(rankReturnOptions(75, 150).leaders, ['kiosk']);
  assert.deepEqual(rankReturnOptions(75, 151).leaders, ['branch']);
  assert.deepEqual(rankReturnOptions(75, 180).leaders, ['branch']);
  assert.deepEqual(rankReturnOptions(75, 181).leaders, []);
  for (const weight of [-1, 1.5, 101, NaN]) assert.throws(() => rankReturnOptions(weight), RangeError);
  assert.throws(() => rankReturnOptions(50, 0), RangeError);
});

test('a timing result must lie entirely on one side of the inclusive limit to establish conformance or failure', () => {
  assert.deepEqual(classifyLatency(27, 2), { lower: 25, upper: 29, status: 'Pass' });
  assert.deepEqual(classifyLatency(29, 2), { lower: 27, upper: 31, status: 'Inconclusive' });
  assert.deepEqual(classifyLatency(31, 2), { lower: 29, upper: 33, status: 'Inconclusive' });
  assert.deepEqual(classifyLatency(33, 2), { lower: 31, upper: 35, status: 'Fail' });
  assert.deepEqual(classifyLatency(29, 1), { lower: 28, upper: 30, status: 'Pass' });
  assert.deepEqual(classifyLatency(32, 2), { lower: 30, upper: 34, status: 'Inconclusive' });
  assert.deepEqual(classifyLatency(30, 0), { lower: 30, upper: 30, status: 'Pass' });
  assert.deepEqual(classifyLatency(31, 0), { lower: 31, upper: 31, status: 'Fail' });
  assert.deepEqual(classifyLatency(0, 1), { lower: 0, upper: 1, status: 'Pass' });
  assert.throws(() => classifyLatency(30, -1), RangeError);
  assert.throws(() => classifyLatency(29.5, 1), RangeError);
});

test('the capstone scores the Alder packet decisions and includes criteria for the open brief', () => {
  const capstone = course.assessments.get('alder-release-review');
  const packetDecisions = {
    'pilot-trade': 1,
    'second-timing-run': 2,
    'repeated-post': 0,
    'full-rollout': 1,
    'wording-change': 2,
  };
  assert.equal(scoreAssessment(capstone.questions, packetDecisions), capstone.questions.length);
  assert.equal(scoreAssessment(capstone.questions, { ...packetDecisions, 'second-timing-run': 1 }), capstone.questions.length - 1);
  assert.match(capstone.task, /A2 is the tested configuration/);
  assert.ok(capstone.criteria.some(criterion => criterion.includes('outage evidence carries forward to A3')));
});

test('a repeat with the same identifier never posts one book twice', () => {
  const last = options => returnExchange(options).at(-1);
  assert.deepEqual(last({ loss: 'none' }).posted, ['E17']);
  for (const loss of ['request', 'reply']) {
    assert.deepEqual(last({ loss }).posted, ['E17']);
    assert.equal(returnExchange({ loss })[loss === 'request' ? 0 : 1].waiting, true);
    assert.equal(last({ loss }).waiting, false);
  }
  assert.deepEqual(last({ loss: 'request', keepId: false }).posted, ['E18']);
  assert.deepEqual(last({ loss: 'reply', keepId: false }).posted, ['E17', 'E18']);
});

test('bin headroom agrees with the lesson, its practice answer and the capacity limit', () => {
  assert.deepEqual(binResponse({ rate: 15, alertAt: 120, response: 1.5 }), { headroom: 2, closed: 0, turnedAway: 0, atArrival: 142.5 });
  assert.equal(binResponse({ rate: 30, alertAt: 120, response: 0 }).headroom, 1);
  for (const rate of [5, 15, 40]) for (const alertAt of [60, 120, 150]) for (const response of [0, 2, 5]) {
    const { atArrival, turnedAway } = binResponse({ rate, alertAt, response });
    assert.ok(Math.abs(alertAt + rate * response - atArrival - turnedAway) < 1e-9, 'every arrival is either in the bin or turned away');
    assert.ok(atArrival <= 150);
  }
  assert.throws(() => binResponse({ rate: 0, alertAt: 120, response: 1 }), RangeError);
});

test('a site survey that finds 119 places removes branch storage from the ranking', () => {
  const surveyed = returnOptions.map(option => option.id === 'branch' ? { ...option, capacity: 119 } : option);
  assert.deepEqual(rankReturnOptions(50, outageTarget, surveyed).leaders, ['kiosk']);
});

test('the verdict on a lost message separates a safe design from a lucky one', () => {
  const outcome = (loss, keepId) => exchangeOutcome({ loss, keepId });
  assert.deepEqual(['none', 'request', 'reply'].map(loss => outcome(loss, true)), ['first', 'safe', 'safe']);
  assert.deepEqual(['none', 'request', 'reply'].map(loss => outcome(loss, false)), ['first', 'luck', 'twice']);
});
