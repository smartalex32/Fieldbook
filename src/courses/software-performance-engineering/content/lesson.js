export function scored(lessonId, id, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ check, ...content }) {
  return {
    markdown: true,
    illustration: false,
    minutes: 20,
    ...content,
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [scored(content.id, ...check)],
    },
  };
}
