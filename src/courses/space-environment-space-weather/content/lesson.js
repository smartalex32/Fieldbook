export function introduction(id, title, summary, concepts, sources) {
  return { id, title, summary, intro: true, minutes: 4, concepts: sections(concepts), questions: [], sources, ...drawings(concepts) };
}

// The first named drawing occupies the lesson’s main figure slot.
function drawings(concepts) {
  const [first, ...others] = concepts.filter(([, , id]) => id);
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
  lab, mode, labPrompt, relevance, equationNotation,
}) {
  return {
    id, title, summary, markdown: true, minutes, prerequisites, relevance, equationNotation,
    concepts: sections(concepts), examples: sections([example]),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: { id: `${id}-check`, title: 'Check your understanding', questions: [scoredQuestion('apply', check, id)] },
    sources, ...drawings(concepts),
    ...(lab && { lab, labOptions: { mode }, labPrompt }),
  };
}
