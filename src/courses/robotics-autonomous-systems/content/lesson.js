export function scoredQuestion(lessonId, id, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, summary, outcome, minutes = 13, prerequisites = [], intuition,
  concepts, example: [exampleTitle, exampleText], practice, extraPractice = [], check, checkRevision = 1,
  sources, lab, labOptions, labPrompt, labModelNote, figureAfter, conceptFigures, takeaway,
}) {
  return {
    id, title, summary, outcome, minutes, prerequisites, intuition, markdown: true,
    concepts: concepts.map(([conceptTitle, text, derivation]) => ({
      title: conceptTitle, text, ...(derivation && { derivation }),
    })),
    examples: [{ title: exampleTitle, text: exampleText }],
    questions: [practice, ...extraPractice].map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: `${id}-check`,
      revision: checkRevision,
      title: 'Check your understanding',
      questions: [scoredQuestion(id, 'apply', check)],
    },
    sources,
    illustration: Boolean(figureAfter || conceptFigures),
    figureAfter, conceptFigures,
    lab, labOptions, labPrompt, labModelNote,
    takeaways: takeaway,
  };
}
