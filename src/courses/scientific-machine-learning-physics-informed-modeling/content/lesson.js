export const math = String.raw;

export const concept = (title, text) => ({ title, text });
export const practice = (prompt, answer) => ({ prompt, answer });

export function reading(content) {
  return { markdown: true, minutes: 6, intro: true, questions: [], ...content, summary: content.outcome };
}

export function lesson(content) {
  return { markdown: true, ...content, summary: content.outcome };
}

export function check(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const knowledge = (id, prompt, choices, correct, explanation) => ({
  id: id + '-check',
  title: 'Check your reasoning',
  questions: [check(id + '-reasoning', id, prompt, choices, correct, explanation)],
});
