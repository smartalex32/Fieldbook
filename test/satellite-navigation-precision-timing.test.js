import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { passedUnitAssessment, readLearningRecords } from '../src/learning.js';
import course from '../src/courses/satellite-navigation-precision-timing/course.js';
import {
  correctionBudget, correctionOutcome, holdoverBudget, positionEstimate, rangeReading, timingDecision,
} from '../src/courses/satellite-navigation-precision-timing/labs/models.js';
import { audit, inertialGap, outage } from '../src/courses/satellite-navigation-precision-timing/labs/assurance.js';
import {
  clockOffset, commonView, coverageMinutes, markHeight, northProjection, phaseReading, ringRadius, skyPoint, visibility,
} from '../src/courses/satellite-navigation-precision-timing/labs/observations.js';

const near = (value, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(value - expected) <= tolerance, value + ' differs from ' + expected);

test('satellite navigation follows its plan and prerequisites through the catalog', () => {
  const plan = readFileSync(new URL('../docs/satellite-navigation-precision-timing-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Lesson sequence')[1].split('## Lab design')[0];
  const plannedRows = outline.split('\n').filter(line => line.startsWith('|') && line.includes('`'));
  const { coursesById, resolveRoute } = catalog;
  const indexed = coursesById.get(course.id);
  const visited = new Set();
  let index = 0;
  let minutes = 0;
  for (const { units } of course.curriculum) {
    for (const { lessons, assessment } of units) {
      assert.ok(lessons[0].intro);
      assert.ok(lessons.find(entry => !entry.intro).prerequisites.includes(lessons[0].id));
      assert.ok(assessment.questions.every(question => lessons.some(lesson => lesson.id === question.lessonId)));
      for (const lesson of lessons) {
        const [expectedId, ...expectedPrerequisites] =
          [...plannedRows[index].matchAll(/`([a-z-]+)`/g)].map(match => match[1]);
        assert.equal(lesson.id, expectedId);
        assert.deepEqual(lesson.prerequisites, expectedPrerequisites);
        assert.ok(lesson.prerequisites.every(id => visited.has(id)));
        assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')));
        assert.equal(resolveRoute('#course/' + course.id + '/' + lesson.id).lesson.id, lesson.id);
        if (lesson.intro) {
          assert.deepEqual(lesson.questions, []);
          assert.equal(lesson.examples, undefined);
          assert.equal(lesson.knowledgeCheck, undefined);
          assert.equal(lesson.lab, undefined);
        } else {
          assert.equal(lesson.examples.length, 1);
          assert.equal(lesson.questions.length, lesson.id === 'station-acceptance' ? 3 : 2);
          assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
        }
        if (lesson.lab) assert.ok(Object.keys(lesson.labOptions).length);
        minutes += lesson.minutes;
        visited.add(lesson.id);
        index += 1;
      }
    }
  }
  assert.equal(index, plannedRows.length);
  assert.equal(course.overview.minutes, minutes + 6 * 8 + 35);
  assert.equal(indexed.assessments.size, 25);
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])),
    new Set(Object.keys(course.labs)));
  for (const assessment of indexed.assessments.values()) {
    for (const question of assessment.questions) {
      assert.ok(question.correct >= 0 && question.correct < question.choices.length);
      assert.ok(question.explanation && visited.has(question.lessonId));
    }
  }
  for (const { courseId, lessonId } of course.overview.prerequisites.filter(item => item.courseId)) {
    assert.equal(resolveRoute('#course/' + courseId + '/' + lessonId).lesson.id, lessonId);
  }
});

test('the registered assessment keys match the intended choices and preserve saved score totals', () => {
  const indexed = catalog.coursesById.get(course.id);
  const answerLedger = {
    'receiving-review': ['Control', 'South at 12°', 'About +15 m'],
    'position-review': ['38 m', '−1.5 m', 'Up and clock'],
    'errors-review': ['+5 m', '13 m', 'An extra observation or independent constraint'],
    'corrections-review': ['+2 m', '+0.60 m', 'Current carrier observations from a compatible surveyed base'],
    'timing-review': ['+6 ns', '+25 ns', '16 s'],
    'assurance-review': ['It grows ninefold.', 'Sustained agreement with an approved independent time reference', 'A false alert'],
    'river-station-capstone': ['1.0 m', 'Keep it provisional and investigate the repeat’s consistency warning.',
      '102 ns', '125 ns', 'Compare recorded event times with an approved independent clock.',
      'Compatible precise orbit and clock products covering the session'],
  };
  const records = { [course.id]: { lastLesson: 'station-acceptance', scores: {} } };
  for (const [id, choices] of Object.entries(answerLedger)) {
    const assessment = indexed.assessments.get(id);
    assert.deepEqual(assessment.questions.map(question => question.choices[question.correct]), choices);
    records[course.id].scores[id] = { correct: choices.length, total: choices.length, revision: 1 };
  }
  const restored = readLearningRecords({ getItem: () => JSON.stringify(records) }, [indexed]);
  assert.deepEqual(restored, records);
  assert.ok(passedUnitAssessment(indexed.assessments.get('position-review'), restored[course.id].scores['position-review']));
});

test('one-way range uses SI seconds and a positive receiver bias increases the observation', () => {
  const result = rangeReading(70, 100);
  near(result.geometricM, 20985472.06);
  near(result.clockM, 29.9792458, 1e-10);
  near(result.observedM, 20985502.0392458);
  near(rangeReading(70, -100).clockM, -29.9792458, 1e-10);
  assert.equal(rangeReading(70, 0).observedM, rangeReading(70, 0).geometricM);
  for (const time of [60, 90]) {
    for (const bias of [-200, 200]) assert.ok(Object.values(rangeReading(time, bias)).every(Number.isFinite));
  }
  for (const [time, bias] of [[59, 0], [91, 0], [60, -201], [90, 201], [NaN, 1], [70, Infinity], ['70', 0]]) {
    assert.equal(rangeReading(time, bias), null);
  }
});

test('cardinal directions and zenith fit east, north, up and positive receiver clock together', () => {
  const result = positionEstimate(90, 'redundant', 0);
  assert.equal(result.rank, 4);
  assert.equal(result.status, 'within-example-threshold');
  assert.equal(result.residualDegrees, 1);
  result.stateM.forEach((value, index) => near(value, [12, -8, 5, 29.9792458][index]));
  result.covarianceDiagonal.forEach((value, index) => near(value, [2 / 3, 2 / 3, 5, 2][index]));
  near(result.clockOffsetNs, 100);
  near(result.pdop, 2.516611478423583);
  near(result.gdop, 2.8867513459481287);
  near(result.peakResidualM, 0);
  const lower = positionEstimate(60, 'redundant', 0);
  assert.ok(lower.pdop > result.pdop);
  lower.stateM.forEach((value, index) => near(value, result.stateM[index]));
  for (const set of ['redundant', 'minimum']) {
    for (const mismatch of [0, 12]) {
      const commonElevation = positionEstimate(30, set, mismatch);
      assert.equal(commonElevation.status, 'unresolved');
      assert.equal(commonElevation.rank, 3);
      for (const unavailable of ['stateM', 'pdop', 'rmsResidualM', 'clockOffsetNs']) {
        assert.equal(Object.hasOwn(commonElevation, unavailable), false);
      }
      assert.ok(commonElevation.observations.every(observation => !Object.hasOwn(observation, 'residualM')));
      const resolved = positionEstimate(35, set, mismatch);
      assert.ok([resolved.pdop, resolved.gdop, resolved.rmsResidualM, ...resolved.stateM].every(Number.isFinite));
    }
  }
});

test('a redundant north observation can trigger a consistency warning without proving fault identity', () => {
  const warning = positionEstimate(90, 'redundant', 8);
  assert.equal(warning.status, 'warning');
  warning.stateM.forEach((value, index) => near(value, [12, -12.6188021535, 9, 33.9792458][index]));
  warning.observations.forEach(({ residualM }, index) => near(residualM, [2, -2, 2, -2, 0][index]));
  near(warning.rmsResidualM, 1.7888543819998317);
  // Independently fit the lesson's symmetric fixture from measured differences.
  const a = Math.sqrt(3) / 2;
  const [n, e, s, w, h] = [42.40744903027551, 17.086940954586738, 20.55104256972449, 37.871550645413264, 24.9792458];
  const up = 2 * ((n + e + s + w) / 4 - h);
  const state = [(w - e) / (2 * a), (s - n) / (2 * a), up, h + up];
  state.forEach((value, index) => near(value, warning.stateM[index]));
  near(n - (-a * state[1] - 0.5 * state[2] + state[3]), warning.observations[0].residualM);
  assert.equal(positionEstimate(90, 'redundant', 6).status, 'within-example-threshold');
  assert.equal(positionEstimate(90, 'redundant', 7).status, 'warning');
  const minimum = positionEstimate(90, 'minimum', 8);
  assert.equal(minimum.status, 'no-redundancy');
  assert.equal(minimum.residualDegrees, 0);
  near(minimum.peakResidualM, 0);
  for (const [elevation, set, mismatch] of [[29, 'redundant', 0], [91, 'minimum', 0],
    [90, 'unknown', 0], [90, 'minimum', 13], [90, 'redundant', -1], [NaN, 'minimum', 0], [90, 'minimum', Infinity]]) {
    assert.equal(positionEstimate(elevation, set, mismatch), null);
  }
});

test('correction feedback distinguishes a match, chance cancellation, overshoot and lost evidence', () => {
  for (const [estimate, tone, sentence] of [
    [6, 'success', /shared \+6 m.*local \+2 m/],
    [8, 'primary', /by chance.*0 m/],
    [12, 'signal', /Overshoot.*-4 m/],
    [0, 'primary', /leaves \+8 m/],
    [-6, 'danger', /\+14 m.*worse than the raw \+8 m/],
  ]) {
    const outcome = correctionOutcome(correctionBudget(estimate, true), true);
    assert.equal(outcome.tone, tone);
    assert.equal(outcome.badge, 'APPLIED');
    assert.match(outcome.sentence, sentence);
  }
  const missing = correctionOutcome(correctionBudget(6, true, false), true);
  assert.equal(missing.badge, 'UNAVAILABLE');
  assert.equal(missing.tone, 'danger');
  assert.match(missing.sentence, /uncorrected.*only in this example/);
  assert.equal(correctionOutcome(correctionBudget(6, false), false).badge, 'RAW');
});

test('reference estimates subtract with a sign and leave uncertainty in a separate budget', () => {
  const before = correctionBudget(6, false);
  assert.equal(before.rawM, 8);
  assert.equal(before.correctedM, 8);
  assert.equal(before.rangeStdM, 13);
  const after = correctionBudget(6, true);
  assert.equal(after.appliedM, -6);
  assert.equal(after.correctedM, 2);
  assert.equal(after.rangeStdM, 13);
  assert.equal(correctionBudget(-6, true).correctedM, 14);
  assert.equal(correctionBudget(12, true).correctedM, -4);
  const unavailable = correctionBudget(6, true, false);
  assert.equal(unavailable.rawM, 8);
  assert.equal(unavailable.appliedM, null);
  assert.equal(unavailable.correctedM, null);
  assert.equal(correctionBudget(-7, true), null);
  assert.equal(correctionBudget(13, true), null);
  assert.equal(correctionBudget(6, 'true'), null);
  assert.equal(correctionBudget(6, true, 'false'), null);
});

test('holdover counts the inclusive limit and passive discrepancies without changing frozen readings', () => {
  assert.deepEqual(holdoverBudget(30, 2), { initialNs: 20, growthNs: 60, allowanceNs: 80, usable: true });
  assert.equal(holdoverBudget(40, 2).allowanceNs, 100);
  assert.equal(holdoverBudget(40, 2).usable, true);
  assert.equal(holdoverBudget(41, 2).allowanceNs, 102);
  assert.equal(holdoverBudget(41, 2).usable, false);
  assert.equal(holdoverBudget(120, 0).allowanceNs, 20);
  assert.equal(holdoverBudget(120, 10).allowanceNs, 1220);
  assert.equal(timingDecision(0, 2, 'valid').status, 'accepted');
  assert.equal(timingDecision(0, 2, 'valid').reason, 'valid-at-acceptance');
  assert.equal(timingDecision(1, 2, 'valid').status, 'holdover');
  assert.equal(timingDecision(1, 2, 'valid').reason, 'earlier-valid-report');
  assert.equal(timingDecision(0, 2, 'unavailable').status, 'holdover');
  assert.equal(timingDecision(0, 2, 'unavailable').reason, 'report-unavailable');
  assert.equal(timingDecision(41, 2, 'unavailable').status, 'withhold');
  assert.equal(timingDecision(41, 2, 'unavailable').reason, 'allowance-exceeded');
  assert.equal(timingDecision(0, 2, 'inconsistent').status, 'withhold');
  assert.equal(timingDecision(41, 2, 'inconsistent').reason, 'inconsistent-report');
  assert.deepEqual(timingDecision(30, 0, 'unavailable').checked, [
    { elapsedS: 0, offsetNs: 10, withinBound: true },
    { elapsedS: 30, offsetNs: 62, withinBound: false },
  ]);
  assert.equal(timingDecision(30, 2, 'unavailable').checked[1].withinBound, true);
  assert.equal(timingDecision(29, 0, 'unavailable').status, 'holdover');
  assert.equal(timingDecision(30, 0, 'unavailable').status, 'withhold');
  assert.equal(timingDecision(30, 0, 'unavailable').reason, 'independent-disagreement');
  for (const [time, rate] of [[-1, 2], [121, 2], [0, -1], [0, 11], [NaN, 2], [0, Infinity]]) {
    assert.equal(holdoverBudget(time, rate), null);
  }
  assert.equal(timingDecision(0, 2, 'unknown'), null);
});

test('the eastern ridge masks a higher part of the sky and includes the boundary', () => {
  assert.deepEqual(visibility(90,15), {cutoff:20,margin:-5,visible:false});
  assert.equal(visibility(270,15).margin,5);
  assert.equal(visibility(90,20).visible,true);
  assert.equal(visibility(270,0).visible,false);
  assert.equal(visibility(90,90).margin,70);
  assert.deepEqual(skyPoint(100,100,90,90,15),[175,100]);
  assert.deepEqual(skyPoint(100,100,90,270,90),[100,100]);
});

test('shell tangency, signed geoid separation and opposite moves have different limits', () => {
  near(ringRadius(2),Math.sqrt(24));
  assert.equal(ringRadius(6),4);
  assert.equal(ringRadius(10),0);
  assert.equal(ringRadius(12),null);
  assert.deepEqual([-50,-27.5,0,27.5,50].map(markHeight),[170,147.5,120,92.5,70]);
  for(const step of [-10,-1,0,1,10]){
    near(northProjection(step,30).change,-step*Math.sqrt(3)/2);
    assert.equal(northProjection(step,90).change,0);
    near(northProjection(step,0).change,-step);
  }
});

test('lowering H worsens dilution and the alarm uses a strict comparison', () => {
  const mid = positionEstimate(60,'redundant',0);
  near(mid.pdop,3.45072,5e-6);
  near(mid.gdop,3.93497,5e-6);
  const limit = positionEstimate(90,'redundant',6);
  near(limit.peakResidualM,1.5);
  near(positionEstimate(35,'redundant',6).knownErrorM,59.055696,1e-6);
  near(positionEstimate(90,'minimum',8).knownErrorM,10.3,0.05);
  assert.equal(limit.status,'within-example-threshold');
  const four = positionEstimate(90,'minimum',8);
  [16.61880215,-12.61880215,13,37.9792458].forEach((v,i)=>near(four.stateM[i],v));
});

test('correction signs are independent of spread and of evidence availability', () => {
  for(const estimate of [-6,0,6,12]){
    for(const apply of [false,true]) {
      const caseData=correctionBudget(estimate,apply);
      assert.equal(caseData.correctedM,apply?8-estimate:8);
      assert.equal(caseData.rangeStdM,13);
      assert.equal(correctionBudget(estimate,apply,false).correctedM,null);
    }
  }
  near(positionEstimate(90,'redundant',0).pdop*13,32.7159492,1e-6);
});

test('whole cycles change distance without moving the dial, while coverage can be split',()=>{
  for(const [whole,part,path] of [[118,0,22.42],[120,.25,22.8475],[121,.25,23.0375],[121,.35,23.0565],[122,.99,23.3681]]){
    near(phaseReading(whole,part).path,path);
    near(phaseReading(whole,part).degrees,360*part);
  }
  assert.equal(coverageMinutes([[0,4],[6,10]]),8);
  assert.equal(coverageMinutes([[0,8]]),8);
});

test('offset includes its initial value and subtracting negative delay increases the clock difference',()=>{
  assert.deepEqual([2,0,-2].map(rate=>clockOffset(60,rate)),[85,-35,-155]);
  assert.equal(clockOffset(17.5,2),0);
  assert.equal(clockOffset(120,-5),-635);
  assert.equal(clockOffset(120,5),565);
  assert.equal(clockOffset(0,5),-35);
  for(const delay of [-20,-8,0,8,20])assert.deepEqual(commonView(delay),{raw:33,corrected:33-delay,spread:5});
});

test('a five-minute job excludes its ending minute and a one-minute outage preserves availability',()=>{
  for(let start=0;start<10;start++){
    assert.equal(outage(start).interrupted,[2,3,4,5,6].includes(start));
    near(outage(start).fraction,.9);
  }
});

test('drift is signed area and vanishes for either zero input',()=>{
  near(inertialGap(10,.02).velocity,.2);
  for(const [seconds,bias,expected] of [[0,.02,0],[10,.02,1],[20,.02,4],[20,0,0],[30,.05,22.5],[30,-.05,-22.5]]){
    near(inertialGap(seconds,bias).drift,expected);
  }
});

test('a missing report counts only in service totals, never in measured error',()=>{
  for(const [alert,m,f,u] of [[0,1,0,2],[1,1,1,1],[2,0,0,2],[3,1,1,1]]){
    const {reports,misses,falseAlerts,usable,labelled,mean,rms}=audit(alert);
    assert.deepEqual([misses,falseAlerts,usable,labelled],[m,f,u,3]);
    assert.equal(reports[3].status,'Missing');
    near(mean,80/3);
    near(rms,Math.sqrt(20200/3));
  }
});

test('all 70 diagrams follow their named concepts, with three adjustable introductory diagrams',()=>{
  const lessons=catalog.coursesById.get(course.id).lessons;
  const figures=lessons.flatMap(l=>[l.mainFigure,...Object.values(l.conceptFigures)]);
  assert.equal(figures.length,70);
  assert.equal(new Set(figures).size,70);
  const interactive=['shell-intersection','negative-slope','availability-strip'];
  assert.equal(lessons.filter(l=>l.lab).length,15);
  for(const id of interactive)assert.ok(lessons.some(l=>l.intro && [l.mainFigure,...Object.values(l.conceptFigures)].includes(id)));
});
