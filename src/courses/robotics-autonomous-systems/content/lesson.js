export function scoredQuestion(lessonId, id, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, summary, outcome, minutes = 13, prerequisites = [], intuition,
  concepts, example: [exampleTitle, exampleText], practice: [prompt, answer], check,
  sources, lab, labOptions, labPrompt, labModelNote, figureAfter, takeaway,
}) {
  return {
    id, title, summary, outcome, minutes, prerequisites, intuition, markdown: true,
    concepts: concepts.map(([conceptTitle, text, derivation]) => ({
      title: conceptTitle, text, ...(derivation && { derivation }),
    })),
    examples: [{ title: exampleTitle, text: exampleText }],
    questions: [{ prompt, answer }],
    knowledgeCheck: {
      id: `${id}-check`,
      title: 'Check your understanding',
      questions: [scoredQuestion(id, 'apply', check)],
    },
    sources,
    illustration: Boolean(figureAfter),
    figureAfter,
    lab, labOptions, labPrompt, labModelNote,
    takeaways: takeaway,
  };
}
