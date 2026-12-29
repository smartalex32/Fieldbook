export function lesson({
  concepts, practice, check, ...fields
}) {
  const [prompt, choices, correct, explanation] = check;
  return {
    illustration: Boolean(fields.figureAfter || fields.conceptFigures),
    ...fields,
    minutes: 14,
    markdown: true,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: [{ prompt: practice[0], answer: practice[1] }],
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your decision',
      questions: [{ id: 'decision', prompt, choices, correct, explanation, lessonId: fields.id }],
    },
  };
}
