export function lesson({ concepts, examples, practice = [], ...fields }) {
  return {
    markdown: true,
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    ...(examples && { examples: examples.map(([title, text]) => ({ title, text })) }),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
