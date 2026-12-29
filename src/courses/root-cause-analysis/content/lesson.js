import { placement } from './placement.js';
import { asq, doe } from './sources.js';

export const item = (id, lessonId, prompt, choices, correct, explanation) => ({ id, lessonId, prompt, choices, correct, explanation });

export function reading(id, title, summary, concepts, prerequisites = []) {
  return {
    id, title, minutes: 6, summary, prerequisites, intro: true, ...placement[id], questions: [],
    concepts: concepts.map(([title, text]) => ({ title, text })),
    sources: [doe('Overview and assessment'), asq('Problem-solving tools')],
  };
}

export function practice({ concepts, examples, questions, ...lesson }) {
  return {
    ...lesson, ...placement[lesson.id],
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
