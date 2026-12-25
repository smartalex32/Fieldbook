import { davis, georgia } from './sources.js';

export const item = (id, lessonId, prompt, choices, correct, explanation) => ({ id, lessonId, prompt, choices, correct, explanation });

export function reading(id, title, minutes, summary, visuals, concepts, prerequisites = []) {
  return {
    id, title, minutes, summary, prerequisites, intro: true, questions: [], ...visuals,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    sources: [davis('Lecture topics'), georgia('Course outcomes and topics')],
  };
}

export function practice({ concepts, examples = [], questions, ...lesson }) {
  return {
    ...lesson,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
