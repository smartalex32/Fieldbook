import { sources } from './sources.js';

export function scored(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ check, sourceKeys, concepts, examples, questions, ...content }) {
  return {
    minutes: 30,
    markdown: true,
    illustration: Boolean(content.figureAfter),
    ...content,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sourceKeys.map(key => {
      const [label, url] = sources[key];
      return { label, url };
    }),
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [scored('diagnosis', content.id, ...check)],
    },
  };
}
