export function item(id, prompt, choices, correct, explanation, lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export function check(id, title, ...questions) {
  return { id, title, questions };
}
