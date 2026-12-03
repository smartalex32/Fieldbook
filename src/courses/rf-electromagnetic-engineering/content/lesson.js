export const math = String.raw;
export const concept = (title, text) => ({ title, text });
export const practice = (prompt, answer) => ({ prompt, answer });

export function item(id, prompt, choices, correct, explanation, lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export function check(lessonId, title, prompt, choices, correct, explanation) {
  return {
    id: lessonId + '-check',
    title,
    questions: [item('apply', prompt, choices, correct, explanation, lessonId)],
  };
}
