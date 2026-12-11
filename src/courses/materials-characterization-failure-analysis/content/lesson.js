const passage = ([title, text]) => ({ title, text });

export function item([id, lessonId, prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function reading({ concepts, ...fields }) {
  return {
    intro: true, markdown: true, minutes: 6, illustration: false, questions: [],
    ...fields, concepts: concepts.map(passage),
  };
}

export function lesson({ concepts, example, practice, check, checkRevision, figureAfter, ...fields }) {
  return {
    markdown: true, minutes: 18, illustration: Boolean(figureAfter), figureAfter,
    ...fields,
    concepts: concepts.map(passage),
    examples: [passage(example)],
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: { id: fields.id + '-check', title: 'Check your understanding', revision: checkRevision,
      questions: [item(['apply', fields.id, ...check])] },
  };
}

export const math = String.raw;
