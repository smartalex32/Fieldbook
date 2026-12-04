import { sources } from './sources.js';

export function question(id, prompt, choices, correct, explanation) {
  return { id, prompt, choices, correct, explanation };
}

export function lesson({ sourceKeys, check, ...content }) {
  return {
    markdown: true,
    illustration: !content.lab,
    ...content,
    sources: sourceKeys.map(key => sources[key]),
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: check,
    },
  };
}
