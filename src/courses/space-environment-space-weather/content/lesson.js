export function introduction(id, title, summary, concepts, sources, illustration = false) {
  return { id, title, summary, intro: true, minutes: 4, concepts: sections(concepts), questions: [], sources, ...drawings(concepts, illustration) };
}

// The first named drawing occupies the lesson’s main figure slot.
// Lessons without inline IDs retain their original end-of-lesson drawing.
function drawings(concepts, illustration) {
  const [first, ...others] = concepts.filter(([, , id]) => id);
  if (!first) return { illustration };
  return {
    illustration: true, figureAfter: first[0], figureId: first[2],
    conceptFigures: Object.fromEntries(others.map(([title, , id]) => [title, id])),
  };
}

function sections(entries) {
  return entries.map(([title, text]) => ({ title, text }));
}

export function scoredQuestion(id, [prompt, choices, correct, explanation], lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export function lesson({
  id, title, summary, concepts, example, practice, check, sources, prerequisites = [], minutes = 18,
  figure = false, lab, mode, labPrompt, relevance, equationNotation,
}) {
  return {
    id, title, summary, markdown: true, minutes, prerequisites, relevance, equationNotation,
    concepts: sections(concepts), examples: sections([example]),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: { id: `${id}-check`, title: 'Check your understanding', questions: [scoredQuestion('apply', check, id)] },
    sources, ...drawings(concepts, figure),
    ...(lab && { lab, labOptions: { mode }, labPrompt }),
  };
}
