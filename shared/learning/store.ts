export type LearningScore = { correct: number; total: number; revision: number };
export type LearningRecords = Record<string, { lastLesson?: string; scores?: Record<string, LearningScore> }>;

export type LearningView = {
  progress: Record<string, string[]>;
  records: LearningRecords;
  sync: 'local' | 'loading' | 'saved' | 'saving' | 'offline' | 'attention';
};

export interface LearningStore {
  getSnapshot(): LearningView;
  subscribe(onChange: () => void): () => void;
  visit(courseId: string, lessonId: string): void;
  setComplete(courseId: string, lessonId: string, completed: boolean): void;
  saveScore(courseId: string, assessmentId: string, score: LearningScore, answers: Record<string, number>): void;
}
