import { sources } from './sources.js';

export function scored(lessonId, id, prompt, choices, correct, explanation) {
  return { lessonId, id, prompt, choices, correct, explanation };
}

export function lesson({ id, sourceKeys, checks, concepts, examples, questions, ...content }) {
  const entries = pairs => pairs.map(([title, text]) => ({ title, text }));
  return {
    id,
    ...content,
    markdown: true,
    concepts: entries(concepts),
    examples: entries(examples),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sourceKeys.map(key => {
      const [label, url] = sources[key];
      return { label, url };
    }),
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: checks.map((check, index) => scored(id, 'q' + (index + 1), ...check)),
    },
  };
}
