export const disciplines = {
  mathematics: 'Engineering mathematics and science',
  sensors: 'Sensors, aerospace and physical systems',
  modeling: 'Modeling, simulation and data science',
  software: 'Software engineering and architecture',
  infrastructure: 'Infrastructure and cybersecurity',
  professional: 'Engineering management and professional development',
  energy: 'Energy and environmental engineering',
};

export const difficultyLevels = ['Foundations', 'Applied', 'Advanced'];
export const learningRecordKey = 'fieldbook-learning-records';

export function resumeLesson(course, completed, lastVisited) {
  const previous = course.lessonsById.get(lastVisited);
  const unfinished = course.lessons.find(lesson => !completed.includes(lesson.id));
  if (previous && !completed.includes(previous.id)) return previous;
  return unfinished ?? previous ?? course.lessons[0];
}

export function studyTime(minutes) {
  if (minutes < 60) return minutes + ' min';
  const remaining = minutes % 60;
  return Math.floor(minutes / 60) + ' hr' + (remaining ? ' ' + remaining + ' min' : '');
}

export function scoreAssessment(questions, answers) {
  return questions.filter(({ id, correct }) => answers[id] === correct).length;
}

export function readLearningRecords(storage, courses) {
  let saved;
  try {
    saved = JSON.parse(storage.getItem(learningRecordKey));
  } catch {
    return {};
  }
  return Object.fromEntries(courses.flatMap(course => {
    const record = saved?.[course.id];
    if (!record) return [];
    const scores = Object.fromEntries([...course.assessments].flatMap(([id, assessment]) => {
      const score = record.scores?.[id];
      const total = assessment.questions.length;
      const revision = assessment.revision ?? 1;
      return Number.isInteger(score?.correct) && score.correct >= 0 && score.correct <= total
        && score.total === total && score.revision === revision
        ? [[id, { correct: score.correct, total, revision }]]
        : [];
    }));
    return [[course.id, {
      lastLesson: course.lessonsById.has(record.lastLesson) ? record.lastLesson : undefined,
      scores,
    }]];
  }));
}
