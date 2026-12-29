/** Each concept is [title, text, drawings]. The drawing named after the lesson is its main one. */
export function lesson({ check, sources, concepts, ...content }) {
  const { id } = content;
  const drawn = concepts.map(([title, , figures = []]) => [title, [figures].flat()]);
  const others = drawn.map(([title, figures]) => [title, figures.filter(figure => figure !== id)]).filter(([, figures]) => figures.length);
  const figureAfter = drawn.find(([, figures]) => figures.includes(id))?.[0];
  return {
    markdown: true,
    minutes: 14,
    illustration: Boolean(figureAfter),
    ...(figureAfter ? { figureAfter } : {}),
    ...(others.length ? { conceptFigures: Object.fromEntries(others) } : {}),
    ...content,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: content.examples.map(([title, text]) => ({ title, text })),
    questions: content.questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sources.map(source => Array.isArray(source) ? { label: source[0], url: source[1] } : source),
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: [item(id, check)],
    },
  };
}

export function item(lessonId, [prompt, choices, correct, explanation]) {
  return { id: lessonId, lessonId, prompt, choices, correct, explanation };
}

export function review(id, title, questions) {
  return { id, title, questions: questions.map(([lessonId, ...fields]) => item(lessonId, fields)) };
}
