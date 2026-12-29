export const concept = (title, text) => ({ title, text });
export const exercise = (prompt, answer) => ({ prompt, answer });

const drawn = lesson => ({ illustration: Boolean(lesson.figureAfter || lesson.conceptFigures), ...lesson });

export function reading(lesson) {
  return { markdown: true, intro: true, questions: [], ...drawn(lesson) };
}

export function practice(lesson) {
  return { markdown: true, ...drawn(lesson) };
}
