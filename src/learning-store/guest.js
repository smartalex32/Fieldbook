import { progressKey } from '../catalog.js';
import { learningRecordKey, readLearningRecords } from '../learning.js';
import { portableProgress } from '../../shared/contracts/learning.ts';
import { writeJSON } from './storage.js';

export function createGuestStore(storage, catalog) {
  const listeners = new Set();

  function read() {
    let progress = {};
    try {
      progress = catalog.readProgress(storage);
    } catch {
      // A missing or malformed legacy record starts with empty completion.
    }
    return { progress, records: readLearningRecords(storage, catalog.courses), sync: 'local' };
  }
  let view = read();

  function publish(next) {
    view = next;
    for (const listener of listeners) listener();
  }

  return {
    getSnapshot: () => view,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    reload() {
      publish(read());
    },
    visit(courseId, lessonId) {
      if (view.records[courseId]?.lastLesson === lessonId) return;
      const records = { ...view.records, [courseId]: { ...view.records[courseId], lastLesson: lessonId } };
      writeJSON(storage, learningRecordKey, records);
      publish({ ...view, records });
    },
    setComplete(courseId, lessonId, completed) {
      const ids = new Set(view.progress[courseId] ?? []);
      if (completed) ids.add(lessonId);
      else ids.delete(lessonId);
      const progress = { ...view.progress, [courseId]: [...ids] };
      writeJSON(storage, progressKey, progress);
      publish({ ...view, progress });
    },
    saveScore(courseId, assessmentId, score) {
      const record = view.records[courseId];
      const scores = { ...record?.scores, [assessmentId]: score };
      const records = { ...view.records, [courseId]: { ...record, scores } };
      writeJSON(storage, learningRecordKey, records);
      publish({ ...view, records });
    },
    reset(input) {
      const affected = new Set(input.scope === 'course'
        ? [input.courseId]
        : [...Object.keys(view.progress), ...Object.keys(view.records)]);
      const progress = Object.fromEntries(Object.entries(view.progress).filter(([id]) => !affected.has(id)));
      const records = Object.fromEntries(Object.entries(view.records).flatMap(([id, record]) => {
        if (!affected.has(id)) return [[id, record]];
        return Object.keys(record.scores ?? {}).length ? [[id, { scores: record.scores }]] : [];
      }));
      writeJSON(storage, progressKey, progress);
      writeJSON(storage, learningRecordKey, records);
      publish({ ...view, progress, records });
    },
    importProgress(input) {
      const data = portableProgress.parse(input);
      const progress = { ...view.progress };
      const records = { ...view.records };
      for (const course of catalog.courses) {
        const imported = data.completion[course.id]?.filter(id => course.lessonsById.has(id)) ?? [];
        if (imported.length) progress[course.id] = [...new Set([...(progress[course.id] ?? []), ...imported])];
        const resume = data.resume[course.id];
        const existing = records[course.id];
        const scores = { ...existing?.scores };
        for (const [id, candidate] of Object.entries(data.latestScores[course.id] ?? {})) {
          const assessment = course.assessments.get(id);
          if (scores[id] || !assessment || candidate.revision !== (assessment.revision ?? 1)
            || candidate.total !== assessment.questions.length) continue;
          scores[id] = candidate;
        }
        const lastLesson = existing?.lastLesson ?? (course.lessonsById.has(resume) ? resume : undefined);
        if (lastLesson || Object.keys(scores).length) records[course.id] = { lastLesson, scores };
      }
      writeJSON(storage, progressKey, progress);
      writeJSON(storage, learningRecordKey, records);
      publish({ ...view, progress, records });
    },
  };
}

export function exportProgress(view, origin) {
  return {
    format: 'fieldbook-progress',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...(origin ? { origin } : {}),
    completion: view.progress,
    resume: Object.fromEntries(Object.entries(view.records)
      .flatMap(([courseId, record]) => record.lastLesson ? [[courseId, record.lastLesson]] : [])),
    latestScores: Object.fromEntries(Object.entries(view.records)
      .filter(([, record]) => Object.keys(record.scores ?? {}).length)
      .map(([courseId, record]) => [courseId, record.scores])),
  };
}
