import { sources } from './sources.js';

export function lesson({ concepts, examples, questions, sourceKeys, ...fields }) {
  return {
    minutes: 15,
    markdown: true,
    illustration: Boolean(fields.figureAfter),
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sourceKeys.map(key => {
      const [label, url] = sources[key];
      return { label, url };
    }),
  };
}

export function codeBlock(language, code) {
  return ['```' + language, code.trim(), '```'].join('\n');
}
