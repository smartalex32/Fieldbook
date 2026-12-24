export const m = String.raw;

export function item(lessonId, id, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, summary, intuition, relevance, prerequisites = [], concepts,
  example: [exampleTitle, exampleText], practice, questions = [practice], check, sources,
  figureAfter, conceptFigures, lab, labOptions, labPrompt, labModelNote, applications,
}) {
  return {
    id, title, summary, minutes: 14, intuition, relevance, prerequisites, markdown: true,
    concepts: concepts.map(([heading, text]) => ({ title: heading, text })),
    examples: [{ title: exampleTitle, text: exampleText }],
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: [item(id, 'apply', check)],
    },
    sources, illustration: Boolean(figureAfter), figureAfter, conceptFigures,
    lab, labOptions, labPrompt, labModelNote, applications,
  };
}
