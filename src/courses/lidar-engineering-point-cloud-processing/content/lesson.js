export const math = String.raw;
export const concept = (title, text, details) => ({ title, text, ...(details && { details }) });
export const question = (prompt, answer) => ({ prompt, answer });
export const example = (title, text) => ({ title, text });

export function reading(lesson) {
  return { markdown: true, intro: true, minutes: 7, illustration: false, questions: [], ...lesson };
}

export function practice(lesson) {
  return { markdown: true, minutes: lesson.lab ? 17 : 13, illustration: false, ...lesson };
}
