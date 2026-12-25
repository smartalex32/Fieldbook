/** Each concept is [title, text, drawings]. `drawings` is a figure ID or a list of them, shown after the text. */
const sections = entries => entries.map(([title, text]) => ({ title, text }));

/** The drawing named after the lesson is its main figure. The others are placed by concept. */
function placeDrawings(id, concepts) {
  let figureAfter;
  const conceptFigures = {};
  for (const [title, , drawings = []] of concepts) {
    const others = [drawings].flat().filter(figure => figure !== id);
    if (others.length < [drawings].flat().length) figureAfter = title;
    if (others.length) conceptFigures[title] = others;
  }
  return { figureAfter, ...(Object.keys(conceptFigures).length && { conceptFigures }) };
}

export function reading({ id, title, summary, intuition, concepts, sources, prerequisites = [] }) {
  return {
    id, title, summary, intuition, concepts: sections(concepts), sources, prerequisites,
    intro: true, minutes: 5, questions: [], ...placeDrawings(id, concepts),
  };
}

export function scored(id, lessonId, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  id, title, summary, intuition, concepts, sources, prerequisites, example, practice, check,
  equationNotation, lab, labOptions, labPrompt, relevance, minutes = 19,
}) {
  return {
    id, title, summary, intuition, markdown: true, minutes, prerequisites, relevance,
    concepts: sections(concepts),
    examples: sections([example]),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: [scored('apply', id, check)],
    },
    sources, equationNotation, ...placeDrawings(id, concepts),
    ...(lab && { lab, labOptions, labPrompt }),
  };
}
