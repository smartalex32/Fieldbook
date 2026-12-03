import { cite } from './sources.js';

export const embId = suffix => 'emb-' + suffix;

export function question([id, prompt, choices, correct, explanation], lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export function lesson({
  id, title, summary, minutes, preparation = [], intuition, concepts, example,
  practice, checks, sources, takeaways, ...media
}) {
  const lessonId = embId(id);
  return {
    id: lessonId, title, summary, minutes, markdown: true,
    prerequisites: preparation.map(embId),
    outcome: summary, intuition,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: example[0], text: example[1] }],
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: lessonId + '-check', title: 'Check your understanding',
      questions: checks.map(item => question(item, lessonId)),
    },
    takeaways, sources: cite(sources),
    illustration: !media.lab, ...media,
  };
}
