export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ concepts, example, practice, check, figureAfter, ...fields }) {
  return {
    ...fields,
    markdown: true,
    ...(figureAfter ? { figureAfter } : { illustration: false }),
    concepts: concepts.map(([title, text, derivation]) => ({ title, text, ...(derivation && { derivation }) })),
    examples: [{ title: example[0], text: example[1] }],
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [item('apply', fields.id, ...check)],
    },
  };
}
