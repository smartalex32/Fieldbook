export const concept = (title, text) => ({ title, text });
export const worked = (title, text) => ({ title, text });
export const practice = (prompt, answer) => ({ prompt, answer });
export const scored = (id, prompt, choices, correct, explanation, lessonId) => ({
  id, prompt, choices, correct, explanation, ...(lessonId ? { lessonId } : {}),
});

export function lesson({ check, ...content }) {
  return {
    markdown: true,
    illustration: false,
    ...content,
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [{ ...check, lessonId: content.id }],
    },
  };
}
