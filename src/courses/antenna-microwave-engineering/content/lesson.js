export function reading({ concepts, ...fields }) {
  return {
    intro: true,
    markdown: true,
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: [],
  };
}

export function lesson({ concepts, examples, questions, ...fields }) {
  return {
    markdown: true,
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
