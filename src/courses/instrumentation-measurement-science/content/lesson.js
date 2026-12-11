const sections = entries => entries.map(([title, text]) => ({ title, text }));

export function reading({ concepts, illustration = false, ...lesson }) {
  return { ...lesson, markdown: true, intro: true, concepts: sections(concepts), questions: [], illustration };
}

export function scored(id, lessonId, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function practice({ concepts, example, transfer, check, illustration = false, ...lesson }) {
  return {
    ...lesson,
    markdown: true,
    concepts: sections(concepts),
    examples: sections([example]),
    questions: transfer.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: lesson.id + '-check',
      title: 'Check your understanding',
      questions: [scored('apply', lesson.id, check)],
    },
    illustration,
  };
}
