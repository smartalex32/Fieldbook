export function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, outcome, intuition, prerequisites = [], concepts, example, application, practice, check,
  sources, lab, labPrompt, labModelNote, figureAfter,
}) {
  return {
    id,
    title,
    summary: outcome,
    outcome,
    minutes: 13,
    prerequisites,
    intuition,
    markdown: true,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: example[0], text: example[1] }],
    applications: [{ title: application[0], text: application[1] }],
    questions: [{ prompt: practice[0], answer: practice[1] }],
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: [question('decision', id, ...check)],
    },
    sources,
    illustration: Boolean(figureAfter),
    figureAfter,
    lab,
    labPrompt,
    labModelNote,
  };
}
