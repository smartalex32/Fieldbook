export function scored(lessonId, id, prompt, choices, correct, explanation) {
  return { lessonId, id, prompt, choices, correct, explanation };
}

export function lesson({ check, conceptFigures = {}, ...content }) {
  // The lesson renderer reserves a separate section for an unplaced main figure.
  const extra = { ...conceptFigures };
  if (!content.figureAfter && Object.keys(extra).length) {
    const [title, id] = Object.entries(extra)[0];
    content.figureAfter = title;
    content.primaryFigure = id;
    delete extra[title];
  }
  return {
    markdown: true,
    illustration: Boolean(content.figureAfter),
    ...content,
    conceptFigures: extra,
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [scored(content.id, ...check)],
    },
  };
}
