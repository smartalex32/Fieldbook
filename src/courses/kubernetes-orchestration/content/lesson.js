export function lesson({ concepts, examples, practice = [], figure = false, ...fields }) {
  return {
    markdown: true,
    illustration: figure,
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    ...(examples && { examples: examples.map(([title, text]) => ({ title, text })) }),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
