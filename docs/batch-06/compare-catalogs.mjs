import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve, sep } from 'node:path';

const [baselinePath, candidatePath = process.cwd()] = process.argv.slice(2);
if (!baselinePath) {
  throw new Error('Pass the baseline checkout path, followed optionally by the candidate checkout path.');
}
const baselineUrl = pathToFileURL(resolve(baselinePath) + sep);
const rootUrl = pathToFileURL(resolve(candidatePath) + sep);
const { catalog: baseline } = await import(new URL('src/courses.js', baselineUrl));
const { assessmentHref, courseHref, progressKey } = await import(new URL('src/catalog.js', baselineUrl));
const { learningRecordKey, readLearningRecords } = await import(new URL('src/learning.js', baselineUrl));
const { catalog: candidate } = await import(new URL('src/courses.js', rootUrl));
const { readLearningRecords: readCandidateRecords } = await import(new URL('src/learning.js', rootUrl));
const completions = {};
const learnerRecords = {};
const bookmarks = new Set();
let lessons = 0;
let assessments = 0;

for (const oldCourse of baseline.courses) {
  const { id } = oldCourse;
  const newCourse = candidate.coursesById.get(id);
  assert.ok(newCourse, id);
  const ids = oldCourse.lessons.map(lesson => lesson.id);
  assert.deepEqual(newCourse.lessons.map(lesson => lesson.id), ids, id + ' ordered lessons');
  assert.deepEqual([...newCourse.assessments.keys()], [...oldCourse.assessments.keys()], id + ' assessment IDs');
  assert.deepEqual(Object.keys(newCourse.labs ?? {}), Object.keys(oldCourse.labs ?? {}), id + ' lab IDs');

  lessons += ids.length;
  completions[id] = ids;
  learnerRecords[id] = { lastLesson: ids.at(-1), scores: {} };
  const home = courseHref(oldCourse);
  for (const suffix of ['', '/overview', '/reference', '/sources']) {
    const route = home + suffix;
    if (baseline.resolveRoute(route).page !== 'catalog') bookmarks.add(route);
  }
  for (const lesson of oldCourse.lessons) bookmarks.add(courseHref(oldCourse, lesson));
  for (const assessment of oldCourse.assessments.values()) {
    if (assessment.scope !== 'Knowledge check') bookmarks.add(assessmentHref(oldCourse, assessment));
    const nextAssessment = newCourse.assessments.get(assessment.id);
    assert.deepEqual(nextAssessment.questions, assessment.questions, assessment.id);
    assert.equal(nextAssessment.revision ?? 1, assessment.revision ?? 1);
    learnerRecords[id].scores[assessment.id] = {
      correct: assessment.questions.length,
      total: assessment.questions.length,
      revision: assessment.revision ?? 1,
    };
    assessments++;
  }
  if (id === 'radar') {
    for (const item of ['#sources', '#labs', ...ids.map(id => '#' + id),
      ...Object.keys(oldCourse.labs).map(id => '#lab/' + id)]) {
      if (baseline.resolveRoute(item).page !== 'catalog') bookmarks.add(item);
    }
  }
}

function identity({ page, course, lesson, assessment, section }) {
  return [page, course?.id, lesson?.id, assessment?.id, section];
}

for (const bookmark of bookmarks) {
  assert.deepEqual(identity(candidate.resolveRoute(bookmark)), identity(baseline.resolveRoute(bookmark)), bookmark);
}

const values = {
  [progressKey]: completions,
  [learningRecordKey]: learnerRecords,
};
const storage = { getItem: key => JSON.stringify(values[key] ?? null) };
assert.deepEqual(candidate.readProgress(storage), baseline.readProgress(storage));
assert.deepEqual(readCandidateRecords(storage, candidate.courses), readLearningRecords(storage, baseline.courses));
const radarOnly = { getItem: key => key === 'radar-fieldbook-progress' ? JSON.stringify(completions.radar) : null };
assert.deepEqual(candidate.readProgress(radarOnly), baseline.readProgress(radarOnly));
console.log({ courses: baseline.courses.length, lessons, bookmarks: bookmarks.size, assessments });
