import { sources } from './sources.js';

export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({
  sourceKeys, concepts, worked, practice, questions = [practice], check, prerequisites = [], ...content
}) {
  return {
    ...content,
    minutes: 22,
    markdown: true,
    illustration: Boolean(content.figureAfter),
    prerequisites,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: worked[0], text: worked[1] }],
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sources(sourceKeys),
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [item('decision', content.id, ...check)],
    },
  };
}
