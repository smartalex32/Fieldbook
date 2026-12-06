export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ concepts, example, examples, practice, check, ...fields }) {
  return {
    minutes: 15,
    markdown: true,
    illustration: Boolean(fields.figureAfter),
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples ?? [{ title: example[0], text: example[1] }],
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [item('apply', fields.id, ...check)],
    },
  };
}
