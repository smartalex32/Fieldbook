import { sources } from './sources.js';

export function item(id, lessonId, [prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function lesson({ sourceKeys, checks, ...content }) {
  const { id } = content;
  const entries = values => values.map(([title, text]) => ({ title, text }));
  return {
    markdown: true,
    illustration: false,
    ...content,
    concepts: entries(content.concepts),
    examples: entries(content.examples),
    questions: content.questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sourceKeys.map(key => {
      const [label, url] = sources[key];
      return { label, url };
    }),
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: checks.map((check, index) => item('q' + (index + 1), id, check)),
    },
  };
}
