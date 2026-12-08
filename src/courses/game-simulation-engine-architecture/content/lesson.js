export const concept = (title, text) => ({ title, text });
export const exercise = (prompt, answer) => ({ prompt, answer });

export function reading(lesson) {
  return { markdown: true, intro: true, illustration: false, questions: [], ...lesson };
}

export function practice(lesson) {
  return { markdown: true, illustration: false, ...lesson };
}
