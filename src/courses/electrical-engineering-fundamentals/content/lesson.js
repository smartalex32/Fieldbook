export function lesson({ concepts, example, practice, check, ...fields }) {
  return {
    ...fields,
    markdown: true,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: example[0], text: example[1] }],
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [{ ...check, id: 'apply', lessonId: fields.id }],
    },
  };
}
