import { sources } from './sources.js';

export function scored(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ sourceKeys, concepts, examples, questions, check, ...content }) {
  return {
    minutes: 15,
    markdown: true,
    illustration: Boolean(content.figureAfter || content.conceptFigures),
    ...content,
    concepts: concepts.map(([title, text, derivation]) => ({ title, text, derivation })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sourceKeys.map(key => {
      const [label, url] = sources[key];
      return { label, url };
    }),
    knowledgeCheck: {
      id: `${content.id}-check`,
      title: 'Check your understanding',
      questions: [scored('reasoning', content.id, ...check)],
    },
  };
}
