import type { CatalogIndex } from '../catalog-index.ts';

const offlineWindowMs = 30 * 24 * 60 * 60 * 1000;

export function clampOccurredAt(occurredAt: string, now: Date): Date {
  const upper = now.getTime();
  return new Date(Math.max(upper - offlineWindowMs, Math.min(upper, Date.parse(occurredAt))));
}

export function isNewerLessonChange(
  change: { changedAt: Date; opId: string },
  previous: { changedAt: Date; opId: string },
): boolean {
  const difference = change.changedAt.getTime() - previous.changedAt.getTime();
  return difference > 0 || (difference === 0 && change.opId.toLowerCase() > previous.opId.toLowerCase());
}

export function compareEpoch(expected: number, current: number): 'current' | 'stale_epoch' | 'invalid' {
  if (expected === current) return 'current';
  return expected < current ? 'stale_epoch' : 'invalid';
}

export function scoreSubmission(
  assessment: CatalogIndex['courses'][number]['assessments'][number],
  submission: { revision: number; total: number; answers: Record<string, number> },
): number | null {
  const { revision, questions } = assessment;
  const { answers } = submission;
  if (submission.revision !== revision || submission.total !== questions.length ||
      Object.keys(answers).length !== questions.length) return null;

  let correct = 0;
  for (const question of questions) {
    const choice = answers[question.id];
    if (!Object.hasOwn(answers, question.id) ||
        !Number.isInteger(choice) || choice < 0 || choice >= question.choices) return null;
    if (choice === question.correct) correct++;
  }
  return correct;
}
