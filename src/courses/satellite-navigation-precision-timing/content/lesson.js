const sections = (entries) => entries.map(([title, text]) => ({ title, text }));

export function reading({ concepts, prerequisites = [], figure = false, ...fields }) {
  return { ...fields, prerequisites, intro: true, markdown: true, minutes: 6, concepts: sections(concepts), questions: [], illustration: figure };
}

export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ concepts, example, practice, check, figure = false, ...fields }) {
  return {
    minutes: 19,
    ...fields,
    markdown: true,
    concepts: sections(concepts),
    examples: sections([example]),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [item('apply', fields.id, ...check)],
    },
    illustration: figure,
  };
}
