// Lesson builders shared by the Sonar & Underwater Acoustics content files.

export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

/** Explanation-only unit opening: no questions, labs or scored checks. */
export function introduction({ id, title, summary, preparation, concepts, sources, figure = false }) {
  return {
    id, title, summary, intro: true, minutes: 4, markdown: true,
    illustration: figure,
    ...(figure ? { figureAfter: concepts[0][0] } : {}),
    relevance: preparation,
    concepts: concepts.map(([heading, text]) => ({ title: heading, text })),
    questions: [],
    sources,
  };
}

/** Practice lesson with a worked example, transfer questions and one scored check. */
export function lesson({ concepts, examples, practice, check, figureAfter, ...fields }) {
  return {
    minutes: 18,
    markdown: true,
    illustration: Boolean(figureAfter),
    ...(figureAfter ? { figureAfter } : {}),
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: examples.map(([title, text]) => ({ title, text })),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [item('apply', fields.id, ...check)],
    },
  };
}
