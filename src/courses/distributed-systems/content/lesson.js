export function lesson({ check, sources, ...content }) {
  const { id } = content;
  return {
    markdown: true,
    minutes: 14,
    illustration: false,
    ...content,
    concepts: content.concepts.map(([title, text]) => ({ title, text })),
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
