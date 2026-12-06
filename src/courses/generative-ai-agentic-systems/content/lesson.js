import { sources } from './sources.js';

export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  sourceKeys, concepts, worked, practice, check, prerequisites = [], figureAfter, ...content
}) {
  return {
    ...content,
    minutes: 22,
    markdown: true,
    prerequisites,
    illustration: Boolean(figureAfter),
    figureAfter,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: worked[0], text: worked[1] }],
    questions: [{ prompt: practice[0], answer: practice[1] }],
    sources: sources(sourceKeys),
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [item('decision', content.id, ...check)],
    },
  };
}
