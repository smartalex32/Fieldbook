import { sources } from './sources.js';

const concepts = sections => sections.map(([title, text]) => ({ title, text }));
const references = keys => keys.map(key => sources[key]);

export function reading({ id, title, summary, sections, cites, ...fields }) {
  return {
    id, title, summary, minutes: 6, intro: true, markdown: true,
    illustration: Boolean(fields.figureAfter),
    concepts: concepts(sections),
    questions: [],
    sources: references(cites),
    ...fields,
  };
}

export function practice({ id, title, summary, outcome, prerequisites, sections, worked, exercise, check, cites, ...fields }) {
  const [exampleTitle, text] = worked;
  const [prompt, answer] = exercise;
  const [checkPrompt, choices, correct, explanation] = check;
  return {
    id, title, summary, outcome, prerequisites, minutes: 16, markdown: true,
    illustration: Boolean(fields.figureAfter),
    concepts: concepts(sections),
    examples: [{ title: exampleTitle, text }],
    questions: [{ prompt, answer }],
    knowledgeCheck: {
      id: id + '-check',
      revision: 2,
      title: 'Check your understanding',
      questions: [{ id: 'decision', prompt: checkPrompt, choices, correct, explanation, lessonId: id }],
    },
    sources: references(cites),
    ...fields,
  };
}
