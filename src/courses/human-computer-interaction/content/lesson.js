import { sources } from './sources.js';

export const uxId = (id) => 'ux-' + id;

export function lesson(id, title, summary, {
  minutes = 20, after = [], refs, concepts, practice, check, ...options
}) {
  const lessonId = uxId(id);
  const [prompt, choices, correct, explanation] = check;
  return {
    id: lessonId, title, summary, outcome: options.outcome, minutes, markdown: true,
    prerequisites: after.map(uxId),
    illustration: false,
    ...options,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: lessonId + '-check', title: 'Check your understanding',
      questions: [{ id: 'decision', prompt, choices, correct, explanation, lessonId }],
    },
    sources: refs.map((id) => {
      const [label, url] = sources[id];
      return { label: id + ' · ' + label, url };
    }),
  };
}
