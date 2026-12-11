const sections = entries => entries.map(([title, text, derivation]) => ({ title, text, derivation }));

export function introduction({ id, title, summary, concepts, sources, figure = false }) {
  return { id, title, summary, intro: true, markdown: true, minutes: 4, concepts: sections(concepts), questions: [], sources, illustration: figure };
}

export function scored(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, summary, intuition, concepts, example, practice, check, sources, prerequisites,
  relevance, figure = false, figureAfter, lab, settings, labPrompt, labModelNote, applications, takeaways, minutes = 14,
}) {
  return {
    id, title, summary, intuition, markdown: true, minutes, prerequisites, relevance,
    concepts: sections(concepts), examples: sections([example]),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: { id: id + '-check', title: 'Check your understanding', questions: [scored('apply', id, ...check)] },
    sources, illustration: figure, figureAfter, applications, takeaways,
    ...(lab && { lab, labOptions: settings, labPrompt, labModelNote }),
  };
}
