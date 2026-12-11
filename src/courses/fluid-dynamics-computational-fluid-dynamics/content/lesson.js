const concept = ([title, text, derivation]) => ({ title, text, derivation });

export function introduction({ concepts, ...lesson }) {
  return { markdown: true, intro: true, minutes: 7, questions: [], concepts: concepts.map(concept), ...lesson };
}

export function practice({ concepts, example, examples = [example], exercises, ...lesson }) {
  return {
    markdown: true,
    minutes: 18,
    illustration: false,
    concepts: concepts.map(concept),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: exercises.map(([prompt, answer]) => ({ prompt, answer })),
    ...lesson,
  };
}
