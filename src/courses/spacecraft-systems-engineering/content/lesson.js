// Lesson builders shared by the Spacecraft Systems Engineering content files.

export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

/** Explanation-only unit opening: no questions, labs, worked examples or scored checks. */
export function introduction({ id, title, summary, preparation, concepts, conceptFigures, sources, figure = false, intuition, figureId, figureAfter = figure ? concepts[0][0] : undefined, minutes = 5 }) {
  return {
    id, title, summary, intro: true, minutes, markdown: true,
    illustration: Boolean(figureAfter),
    intuition, figureId,
    ...(conceptFigures ? { conceptFigures } : {}),
    figureAfter,
    relevance: preparation,
    concepts: concepts.map(([heading, text]) => ({ title: heading, text })),
    questions: [],
    sources,
  };
}

/** Practice lesson with worked examples, transfer questions and one scored check. */
export function lesson({ concepts, examples, practice, check, figureAfter, minutes = 20, ...fields }) {
  return {
    minutes,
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

/** Unit review built from [id, lessonId, prompt, choices, correct, explanation] rows. */
export const review = (id, title, questions) => ({
  id, title, questions: questions.map(question => item(...question)),
});

export const math = String.raw;
