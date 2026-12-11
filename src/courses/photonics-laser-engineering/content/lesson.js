const sections = (entries) => entries.map(([title, text]) => ({ title, text }));

export function reading({ id, title, summary, concepts, sources, prerequisites = [], figure = false }) {
  return {
    id, title, summary, concepts: sections(concepts), sources, prerequisites,
    intro: true, minutes: 5, questions: [], illustration: figure,
  };
}

export function scored(id, lessonId, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, summary, concepts, sources, prerequisites, example, practice, check,
  equationNotation, figure = false, lab, labPrompt, relevance, minutes = 19,
}) {
  return {
    id, title, summary, markdown: true, minutes, prerequisites, relevance,
    concepts: sections(concepts),
    examples: sections([example]),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: [scored('apply', id, check)],
    },
    sources, equationNotation, illustration: figure,
    ...(lab && { lab, labPrompt }),
  };
}
