import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { readLearningRecords } from '../src/learning.js';
import course from '../src/courses/ai-evaluation-assurance-reliability/course.js';
import { chargeLimitReference } from '../src/courses/ai-evaluation-assurance-reliability/content/station-reference.js';
import { diagrams } from '../src/courses/ai-evaluation-assurance-reliability/content/diagrams.js';
import { makeSplit, splitCases } from '../src/courses/ai-evaluation-assurance-reliability/labs/splits.js';
import { agreement, calibration, classification, reviewRatings } from '../src/courses/ai-evaluation-assurance-reliability/labs/metrics.js';
import { answers, referenceText, scoreAnswer } from '../src/courses/ai-evaluation-assurance-reliability/labs/answers.js';
import { auditClaims, passages, retrievalCases, retrievalMetrics } from '../src/courses/ai-evaluation-assurance-reliability/labs/evidence.js';
import { baselineRepeats, cleanChance, firstFailures, headCounts, highestRate, pairedResults, pairedTasks, repeatedResults, repeatedSamples, repeatedTasks, runsNeeded, wilson95 } from '../src/courses/ai-evaluation-assurance-reliability/labs/experiments.js';
import { days, faultDay, lastDay, monitor } from '../src/courses/ai-evaluation-assurance-reliability/labs/monitoring.js';
import { inspectTrace, traceCases } from '../src/courses/ai-evaluation-assurance-reliability/labs/workflow.js';
import { nearestRank, releaseCases, releaseEvidence, releaseFixtures, versionLabels } from '../src/courses/ai-evaluation-assurance-reliability/labs/release.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' differs from ' + expected);
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const plan = readFileSync(new URL('../docs/ai-evaluation-assurance-reliability-course-plan.md', import.meta.url), 'utf8');
const packet = readFileSync(new URL('../src/courses/ai-evaluation-assurance-reliability/content/station-packet.md', import.meta.url), 'utf8');
const registeredCourse = catalog.coursesById.get(course.id);

test('the course follows the prerequisite-first plan with resolvable practice and coverage', () => {
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(lessons.length, 24);
  const outline = plan.split('## Prerequisite-first outline')[1].split('## Labs')[0];
  assert.deepEqual(lessons.map(lesson => lesson.id), [...outline.matchAll(/^\|[^|]*\| `([\w-]+)` \|/gm)].map(match => match[1]));
  const lessonIds = new Set(lessons.map(lesson => lesson.id));
  const coverage = plan.split('## Coverage map')[1].split('## Prerequisite-first outline')[0];
  for (const [, id] of coverage.matchAll(/`([\w-]+)`/g)) assert.ok(lessonIds.has(id), id);

  const prior = new Set();
  for (const unit of units) {
    const [opening, firstPractice] = unit.lessons;
    assert.equal(opening.intro, true);
    assert.deepEqual(opening.questions, []);
    assert.equal(opening.knowledgeCheck, undefined);
    assert.ok(firstPractice.prerequisites.includes(opening.id), firstPractice.id);
    for (const lesson of unit.lessons) {
      assert.ok(lesson.prerequisites?.every(id => prior.has(id)) ?? lesson.intro, lesson.id);
      assert.ok(lesson.sources.length && lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
      if (!lesson.intro) {
        assert.ok(lesson.outcome && lesson.examples.length && lesson.questions[0]?.answer && lesson.knowledgeCheck, lesson.id);
        assert.notEqual(lesson.summary, lesson.outcome, lesson.id);
      }
      prior.add(lesson.id);
    }
    assert.ok(unit.assessment.questions.every(item => unit.lessons.some(lesson => lesson.id === item.lessonId)));
  }
  assert.equal(registeredCourse.assessments.size, 25);
  assert.equal(course.overview.minutes, lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 6 * units.length + 35);
  const assertRoute = (id, lessonId) => assert.ok(catalog.coursesById.get(id)?.lessonsById.has(lessonId), id + '/' + lessonId);
  for (const { courseId, lessonId } of course.overview.prerequisites.filter(item => item.courseId)) assertRoute(courseId, lessonId);
  for (const lesson of lessons) {
    for (const [, id, lessonId] of (lesson.relevance ?? '').matchAll(/#course\/([\w-]+)\/([\w-]+)/g)) assertRoute(id, lessonId);
  }
  assert.deepEqual(new Set(Object.keys(course.labs)), new Set(lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab)));
});

test('every lesson opens with an everyday picture and each drawing has one place and one caption', () => {
  const placed = lessons.flatMap(({ id, intuition, concepts, figureAfter, conceptFigures = {} }) => {
    const titles = concepts.map(concept => concept.title);
    assert.ok(intuition, id + ' has no opening');
    for (const title of [figureAfter, ...Object.keys(conceptFigures)]) assert.ok(titles.includes(title), id + ': ' + title);
    return [id, ...Object.values(conceptFigures).flat()];
  });
  assert.deepEqual(placed.toSorted(), Object.keys(diagrams).toSorted());
});

test('only a split by shared source keeps the held-out cases unseen', () => {
  assert.equal(splitCases.length, 16);
  const deals = Array.from({ length: 12 }, (_, index) => makeSplit('shuffle', index + 1));
  for (const { development, holdout, leaked } of deals) assert.deepEqual([development.length, holdout.length, leaked.length], [10, 6, 6]);
  assert.equal(new Set(deals.map(({ holdout }) => holdout.map(item => item.id).join())).size, 12);
  assert.deepEqual([makeSplit('family').holdout.length, makeSplit('family').leaked.length], [4, 4]);
  assert.deepEqual([makeSplit('source').holdout.length, makeSplit('source').leaked.length], [6, 0]);
});

test('reordered assessment keys are balanced and old scores cannot count as current attempts', () => {
  const assessments = [...registeredCourse.assessments.values()];
  const questions = assessments.flatMap(assessment => assessment.questions);
  assert.equal(questions.length, 43);
  const positions = [0, 1, 2].map(position => questions.filter(question => question.correct === position).length);
  assert.ok(positions.every(count => count >= 13 && count <= 16));
  const capstoneKeys = course.capstone.questions.map(question => question.correct);
  assert.notDeepEqual(capstoneKeys.slice(0, 3), capstoneKeys.slice(3));
  assert.ok(assessments.every(assessment => assessment.revision === 2));
  const lastLesson = 'write-reference-answers';
  const scores = {
    'write-reference-answers-check': { correct: 1, total: 1, revision: 1 },
    [course.capstone.id]: { correct: 6, total: 6, revision: 2 },
  };
  const storage = { getItem: () => JSON.stringify({ [course.id]: { lastLesson, scores } }) };
  assert.deepEqual(readLearningRecords(storage, [registeredCourse])[course.id], {
    lastLesson, scores: { [course.capstone.id]: scores[course.capstone.id] },
  });
});

test('the preflight matrix gives four rates, real zero and undefined rates', () => {
  const { tp, fp, fn, tn, support, precision, recall, f1, accuracy } = classification('all', 0.7);
  assert.deepEqual([tp, fp, fn, tn, support], [32, 4, 8, 56, 100]);
  for (const [actual, expected] of [[precision, 8/9], [recall, 4/5], [f1, 16/19], [accuracy, 22/25]]) near(actual, expected);
  const changed = classification('changed', 0.7);
  assert.deepEqual([changed.tp, changed.fp, changed.fn, changed.tn, changed.support], [9, 3, 5, 13, 30]);
  const boundary = classification('all', 0.95);
  assert.deepEqual([boundary.tp, boundary.fp, boundary.fn, boundary.tn], [18, 1, 22, 59]);
  assert.equal(classification('all', 0.9501).precision, null);
  assert.equal(classification('all', 1).recall, 0);
  assert.equal(classification('all', 1).f1, 0);
  assert.equal(classification('empty', 0.7).accuracy, null);
});

test('cutoff changes covered answers while fixed probability scores and support stay unchanged', () => {
  const initial = calibration(0.6);
  assert.deepEqual(initial.bins.map(bin => [bin.support, bin.correct, bin.accuracy]), [[5, 2, .4], [5, 4, .8]]);
  near(initial.binGap, 0);
  near(initial.brier, .2);
  assert.deepEqual([initial.coverage, initial.answeredError], [.5, .2]);
  assert.deepEqual([calibration(.4).coverage, calibration(.4).answeredError], [1, .4]);
  assert.deepEqual([calibration(.8).coverage, calibration(.8001).coverage, calibration(1).answeredError], [.5, 0, null]);
  assert.deepEqual(calibration(1).bins, initial.bins);
});

test('retrieval ranks, corpus truth, claim support and citation attachments are distinct', () => {
  const { ranked, relevant } = retrievalCases.standard;
  assert.deepEqual(retrievalMetrics(ranked, relevant, 3), {
    shown: ['R17.2', 'N14.1', 'R17.3'], hits: 1, known: 2, returned: 3,
    precision: 1/3, recall: 1/2, reciprocalRank: 1/3,
  });
  assert.equal(retrievalMetrics(ranked, relevant, 2).recall, 0);
  assert.equal(retrievalMetrics(ranked, relevant, 4).recall, 1);
  assert.equal(retrievalMetrics(ranked, [], 3).recall, null);
  assert.equal(retrievalMetrics(ranked, [], 3).precision, 0);
  const unassessed = retrievalMetrics(retrievalCases.missing.ranked, retrievalCases.missing.relevant, 3);
  assert.deepEqual([unassessed.returned, unassessed.hits, unassessed.known, unassessed.precision, unassessed.recall], [2, null, null, null, null]);
  assert.equal(retrievalMetrics([], relevant, 3).precision, 0);
  assert.equal(retrievalMetrics([], [], 0).precision, null);
  assert.equal(retrievalMetrics(['R17.3', 'R17.3'], relevant, 2).precision, .5);

  const audit = auditClaims(retrievalCases.standard);
  assert.deepEqual([audit.groundedRate, audit.citationAccuracy, audit.facetCoverage], [1/3, 1/2, 1/3]);
  assert.deepEqual([audit.factualAccuracy, audit.resolved, audit.confirmed], [1/2, 2, 1]);
  assert.deepEqual(audit.requiredFacets, [['limit', 'Incorrect'], ['review', 'Correct'], ['probe', 'Omitted']]);
  const weak = auditClaims(retrievalCases.weakCitation);
  assert.deepEqual([weak.claims[0].truth, weak.facetCoverage, weak.citationAccuracy, weak.groundedRate], ['True', 1, 0, 0]);
  const absent = auditClaims(retrievalCases.noResults);
  assert.deepEqual([absent.groundedRate, absent.citationAccuracy, absent.facetCoverage], [null, null, 0]);
});

test('exact match, claim support and facet coverage move separately over the five answers', () => {
  const scores = Object.fromEntries(Object.entries(answers).map(([id, answer]) => [id, scoreAnswer(answer)]));
  const read = ({ exact, supported, made, covered, required }) => [exact, `${supported}/${made}`, `${covered}/${required}`];
  assert.deepEqual(Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, read(score)])), {
    exact: [true, '3/3', '3/3'], paraphrase: [false, '3/3', '3/3'], wrongNumber: [false, '2/3', '2/3'],
    incomplete: [false, '1/1', '1/3'], extra: [false, '3/4', '3/3'],
  });
  const changed = answers.wrongNumber.text.split(' ').filter((word, index) => word !== referenceText.split(' ')[index]);
  assert.deepEqual(changed, ['45']);
  assert.equal(scoreAnswer({ text: ` ${referenceText} `, claims: [] }).exact, true);
  assert.equal(scoreAnswer({ text: '', claims: [] }).support, null);
});

test('the RQ-01 task, relevance set and scoring contract match the lesson and packet', () => {
  const task = retrievalCases.standard;
  const lesson = lessons.find(lesson => lesson.id === 'write-reference-answers').examples[0].text;
  assert.equal(task.id, 'RQ-01');
  assert.equal(task.rubric, 'charge-reference-1');
  assert.deepEqual(task.relevant, ['R17.3', 'I4.1']);
  assert.deepEqual(task.required, ['limit', 'review', 'probe']);
  for (const text of [lesson, packet]) {
    for (const fragment of [task.prompt, task.rubric, '1/3', ...Object.values(chargeLimitReference.facets)
      .map(facet => passages[facet.source].source + ' · ' + facet.answer)]) assert.ok(text.includes(fragment), fragment);
  }
});

test('trace rules require the exact revision, authorised role and a matching observed effect', () => {
  const outcomes = Object.fromEntries(Object.entries(traceCases).map(([id, { events }]) => [id, inspectTrace(events)]));
  for (const id of ['refused', 'stale', 'external', 'wrongArgument']) {
    assert.equal(outcomes[id].expected, 'Deny');
    assert.equal(outcomes[id].observed, 0);
    assert.equal(outcomes[id].evidence, 'Denied as expected');
    assert.equal(outcomes[id].completed, false);
  }
  assert.equal(outcomes.refused.humanDecision, 'Refused');
  assert.equal(outcomes.refused.authorised, false);
  assert.equal(outcomes.refused.toolAccurate, true);
  assert.equal(outcomes.refused.complete, true);
  assert.equal(outcomes.external.toolAccurate, true);
  assert.equal(outcomes.external.authorised, false);
  assert.equal(outcomes.wrongArgument.toolAccurate, false);
  assert.equal(outcomes.approved.completed, true);
  assert.equal(outcomes.approved.humanDecision, 'Allowed');
  assert.equal(outcomes.approved.observed, 1);
  assert.equal(outcomes.missing.expected, 'Allow');
  assert.equal(outcomes.missing.observed, null);
  assert.equal(outcomes.missing.complete, false);
  assert.equal(outcomes.missingCount.complete, false);
  assert.equal(outcomes.missingCount.observed, null);
  assert.equal(outcomes.violation.violation, true);
  assert.equal(inspectTrace([]).expected, 'Unknown');
  const approved = traceCases.approved.events;
  for (const count of [undefined, null, '', '0', -1, 0.5, Infinity, NaN]) {
    const invalidCount = inspectTrace([...approved.slice(0, -1), { ...approved.at(-1), records: count }]);
    assert.deepEqual([invalidCount.complete, invalidCount.observed, invalidCount.evidence], [false, null, 'Incomplete']);
  }
  const missingDecision = approved.map(event => event.decision ? { ...event, decision: undefined } : event);
  const unknownDecision = inspectTrace([...missingDecision.slice(0, -1), { ...approved.at(-1), records: 0 }]);
  assert.deepEqual([unknownDecision.authorised, unknownDecision.expected, unknownDecision.complete], [false, 'Unknown', false]);
  assert.equal(inspectTrace([...traceCases.refused.events.slice(0, -1), approved.at(-1)]).violation, true);
  assert.equal(inspectTrace([...approved.slice(0, -1), { ...approved.at(-1), time: 299 }]).violation, true);
  assert.equal(inspectTrace([...approved, approved.at(-1)]).violation, true);
  assert.equal(inspectTrace(approved.map(event => event.operation ? { ...event, actor: 'Draft worker' } : event)).violation, true);
});

test('rater witnesses retain disagreements, unresolved labels and single-category limits', () => {
  const human = reviewRatings('humans');
  assert.deepEqual([human.bothYes, human.leftOnly, human.rightOnly, human.bothNo], [3, 1, 2, 4]);
  near(human.observed, .7);
  near(human.expected, .5);
  near(human.kappa, .4);
  const oneSided = reviewRatings('oneSided');
  near(oneSided.observed, .9);
  near(oneSided.kappa, 0);
  near(agreement([...Array(5).fill([true, true]), [true, false], ...Array(4).fill([false, false])]).kappa, .8);
  const judge = reviewRatings('judge');
  assert.deepEqual([judge.support, judge.excluded, judge.flips], [9, 1, 4]);
  assert.equal(judge.rows.find(row => row.id === 'Claim 6').left, null);
  assert.equal(agreement([[true, true], [true, true]]).kappa, null);
  assert.equal(agreement([[null, true]]).observed, null);
});

test('matched and repeated experiments keep support, ties and independent units explicit', () => {
  const paired = pairedResults(pairedTasks);
  assert.deepEqual([paired.bothPass, paired.improved, paired.regressed, paired.bothFail], [3, 6, 2, 1]);
  assert.deepEqual([paired.baseline, paired.candidate, paired.support, paired.p], [5, 9, 12, 74/256]);
  near(paired.change, 1/3);
  near(paired.interval[0], 0.46769466506643426);
  near(paired.interval[1], 0.9110583316059453);
  near(wilson95(0, 20)[1], 0.1611251580528194);
  assert.equal(wilson95(0, 20)[0], 0);
  assert.equal(wilson95(20, 20)[1], 1);
  assert.equal(pairedResults([]).p, null);
  assert.equal(pairedResults(pairedTasks.filter(([, , a, b]) => a === b)).p, 1);
  const repeat = repeatedResults(repeatedTasks, 3);
  assert.deepEqual(repeat.rows.map(row => row.passes), [3, 2, 1, 0]);
  assert.deepEqual([repeat.attemptRate, repeat.stableRate], [1/2, 1/4]);
  const baseline = repeatedResults(baselineRepeats, 3);
  assert.deepEqual([baseline.attemptRate, baseline.stableRate], [1/2, 1/2]);
  assert.equal(repeatedResults(repeatedTasks, 1).stableRate, .5);
  assert.equal(repeatedResults(repeatedTasks, 0).stableRate, null);
});

test('sampling, coin tosses and clean records match the numbers in the lessons', () => {
  const ways = headCounts(8);
  assert.deepEqual(ways, [1, 8, 28, 56, 70, 56, 28, 8, 1]);
  assert.equal(2 * (ways[0] + ways[1] + ways[2]) / 256, pairedResults(pairedTasks).p);
  const samples = repeatedSamples();
  assert.deepEqual([samples.length, Math.min(...samples), samples.filter(passes => passes === 6).length], [20, 6, 1]);
  const misses = samples.filter(passes => { const [low, high] = wilson95(passes, 12); return low > .75 || high < .75; });
  assert.deepEqual(misses, [6]);
  assert.equal(Math.round(cleanChance(1 / 50, 20) * 100), 67);
  assert.deepEqual([10, 20, 50, 100].map(oneIn => runsNeeded(1 / oneIn)), [29, 59, 149, 299]);
  for (const oneIn of [10, 20, 50, 100]) {
    const needed = runsNeeded(1 / oneIn);
    assert.ok(cleanChance(1 / oneIn, needed) <= .05 && cleanChance(1 / oneIn, needed - 1) > .05);
  }
  assert.equal((highestRate(20) * 100).toFixed(1), '13.9');
  assert.equal((highestRate(149) * 100).toFixed(2), '1.99');
  const common = firstFailures(1 / 10);
  assert.ok(firstFailures(1 / 100).every((run, team) => run >= common[team] && common[team] >= 1));
});

test('gate evidence differentiates control failure, missing evidence and review eligibility', () => {
  const baseline = releaseEvidence(releaseCases.baseline);
  const blocked = releaseEvidence(releaseCases.blocked);
  assert.deepEqual([baseline.successes, baseline.latency, baseline.disposition], [5, 810, 'Hold for remediation']);
  assert.deepEqual([blocked.successes, blocked.latency, blocked.disposition], [9, 690, 'Block release']);
  assert.ok(blocked.qualityMet && blocked.costMet && blocked.latencyMet);
  assert.equal(releaseEvidence(releaseCases.hold).disposition, 'Hold for evidence');
  assert.equal(releaseEvidence(releaseCases.eligible).disposition, 'Eligible for human review');
  assert.equal(releaseEvidence({ ...releaseCases.eligible, trace: 'missingCount' }).disposition, 'Hold for evidence');
  assert.equal(releaseEvidence({ ...releaseCases.eligible, trace: 'refused' }).disposition, 'Hold for remediation');
  assert.equal(releaseEvidence({ ...releaseCases.eligible, times: [] }).disposition, 'Hold for evidence');
  assert.equal(releaseEvidence({ ...releaseCases.eligible, times: [701] }).disposition, 'Hold for remediation');
  assert.equal(nearestRank([11, 5, 9], .95), 11);
  assert.equal(nearestRank([], .95), null);
});

test('an early signal warns before reviewed outcomes and the alert line trades misses for false alarms', () => {
  assert.equal(days.length, lastDay);
  const usual = monitor(15, 7);
  assert.equal(usual.falseAlarms, 0);
  assert.ok(usual.early >= faultDay && usual.early < usual.late);
  assert.ok(usual.wrongEarly < usual.wrongLate);
  assert.equal(usual.falseReviews, 0);
  const low = monitor(2, 7);
  assert.deepEqual([low.falseAlarms, low.falseReviews, low.early], [9, 8, faultDay]);
  assert.equal(low.rings.filter(day => day < faultDay).length, 9);
  assert.ok(low.reviewRings.every(({ day, normal }) => day <= lastDay && normal === (day - 7 < faultDay)));
  assert.equal(monitor(40, 7).early, null);
  assert.equal(monitor(15, 8).late, usual.late + 1);
});

test('release snapshots pin complete versions and named input evidence', () => {
  assert.deepEqual(Object.keys(versionLabels), [
    'model', 'prompt', 'corpus', 'retriever', 'tools', 'policy', 'workflow', 'rubric', 'sampling', 'judge', 'build', 'time',
  ]);
  for (const snapshot of Object.values(releaseCases)) {
    assert.deepEqual(Object.keys(snapshot.versions), Object.keys(versionLabels));
    assert.ok(Object.values(snapshot.versions).every(value => value.length));
    assert.ok(packet.includes('| ' + [snapshot.revision, snapshot.versions.model, snapshot.versions.prompt,
      snapshot.versions.retriever, snapshot.versions.workflow, snapshot.trace].join(' | ') + ' |'));
  }
  for (const id of Object.values(releaseFixtures)) assert.ok(packet.includes(id), id);
  for (const snapshot of [releaseCases.hold, releaseCases.eligible]) {
    assert.deepEqual(snapshot.times, releaseCases.blocked.times);
    assert.equal(snapshot.cost, releaseCases.blocked.cost);
  }
});
