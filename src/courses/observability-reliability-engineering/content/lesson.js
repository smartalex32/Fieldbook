export function scored(lessonId, id, prompt, choices, correct, explanation) {
  return { lessonId, id, prompt, choices, correct, explanation };
}

export function lesson({ check, ...content }) {
  return {
    markdown: true,
    illustration: Boolean(content.figureAfter),
    ...content,
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [scored(content.id, ...check)],
    },
  };
}
