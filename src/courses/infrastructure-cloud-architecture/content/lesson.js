export function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, outcome, intuition, prerequisites = [], concepts, example, application, practice, check,
  sources, lab, labPrompt, labModelNote, figureAfter,
}) {
  const practiceItems = typeof practice[0] === 'string' ? [practice] : practice;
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
    applications: `**${application[0]}.** ${application[1]}`,
    questions: practiceItems.map(([prompt, answer]) => ({ prompt, answer })),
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
