function concepts(entries) {
  return entries.map(([title, text, details]) => ({ title, text, ...(details && { details }) }));
}

export function reading({ ideas, ...lesson }) {
  return {
    ...lesson,
    intro: true,
    markdown: true,
    minutes: lesson.minutes ?? 4,
    illustration: true,
    concepts: concepts(ideas),
    questions: [],
  };
}

export function practice({ ideas, example, exercises, ...lesson }) {
  return {
    ...lesson,
    markdown: true,
    illustration: true,
    concepts: concepts(ideas),
    examples: [{ title: example[0], text: example[1] }],
    questions: exercises.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
