// Shape the course's editorial rows into Fieldbook lesson and assessment records.
const concept = ([title, text]) => ({ title, text });
const question = ([prompt, answer]) => ({ prompt, answer });

export function item([id, lessonId, prompt, choices, correct, explanation]) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function reading({ concepts, ...fields }) {
  return { intro: true, minutes: 6, markdown: true, illustration: false, questions: [], ...fields, concepts: concepts.map(concept) };
}

export function lesson({ concepts, example, practice, check, figureAfter, ...fields }) {
  return {
    minutes: 18,
    markdown: true,
    illustration: Boolean(figureAfter),
    figureAfter,
    ...fields,
    concepts: concepts.map(concept),
    examples: [concept(example)],
    questions: practice.map(question),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [item(['apply', fields.id, ...check])],
    },
  };
}

export const math = String.raw;
