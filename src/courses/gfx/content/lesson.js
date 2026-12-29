export const gfxId = id => 'gfx-' + id;

export function item(id, lesson, prompt, choices, correct, explanation) {
  return { id, lessonId: gfxId(lesson), prompt, choices, correct, explanation };
}

export function lesson(id, fields) {
  const { prerequisites = [], check, ...content } = fields;
  return {
    id: gfxId(id),
    markdown: true,
    illustration: Boolean(content.figureAfter || content.conceptFigures),
    ...content,
    prerequisites: prerequisites.map(gfxId),
    knowledgeCheck: {
      id: gfxId(id) + '-check',
      title: 'Check your understanding',
      questions: check.map(([prompt, choices, correct, explanation], index) =>
        item('question-' + (index + 1), id, prompt, choices, correct, explanation)),
    },
  };
}

export const concept = (title, text, derivation) => ({ title, text, derivation });
export const worked = (title, text) => ({ title, text });
export const practice = (prompt, answer) => ({ prompt, answer });
export const code = (language, text) => '\n\n```' + language + '\n' + text.trim() + '\n```';
