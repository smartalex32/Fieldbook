export function source(label, url) {
  return { label, url };
}

function sections(entries) {
  const figures = entries.filter(([, , figure]) => figure);
  if (!figures.length) return { concepts: entries.map(([title, text]) => ({title, text})), illustration: false };
  const [[figureAfter, , figureId], ...others] = figures;
  return {
    concepts: entries.map(([title, text]) => ({ title, text })),
    illustration: true, figureAfter, figureId,
    conceptFigures: Object.fromEntries(others.map(([title, , figure]) => [title, figure])),
  };
}
const course = 'space-mission-operations-ground-systems';
// The revised choices can change which answer a saved choice index denotes.
const assessmentRevision = 2;
export const refresher = (courseId, lessonId, why) => `${why} [Open the refresher](#course/${courseId}/${lessonId}).`;

/** Explanation-only unit opening. */
export function intro(id, title, summary, entries, sources, fields = {}) {
  return { id, title, summary, intro: true, minutes: 7, markdown: true,
    ...sections(entries), questions: [], sources, ...fields };
}

function item(id, [prompt, choices, correct, explanation], lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

/**
 * Practice lesson with a worked example, revealable practice on fresh cases,
 * one scored knowledge check and one unit-review item.
 */
export function practice(id, title, summary, {
  outcome, teach, examples, questions, check, review, sources, lab, labOptions, labPrompt, labModelNote, minutes, ...fields
}) {
  return {
    lesson: {
      id, title, summary, outcome, minutes: minutes ?? (lab ? 22 : 18), markdown: true,
      ...sections(teach), examples: examples.map(([exampleTitle, text]) => ({ title: exampleTitle, text })),
      questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
      knowledgeCheck: { id: `${id}-check`, revision: assessmentRevision, title: 'Check your understanding', questions: [item('apply', check, id)] },
      ...(lab ? { lab, labOptions, labPrompt, labModelNote } : {}),
      sources, ...fields,
    },
    review: item(id, review, id),
  };
}

/** A unit: opening, practice lessons in order, and a cumulative review linked back to each lesson. */
export function unit(id, title, description, opening, ...practiceLessons) {
  return {
    id, title, description,
    lessons: [opening, ...practiceLessons.map(({ lesson }, index) => ({
      ...lesson,
      prerequisites: [index === 0 ? opening.id : practiceLessons[index - 1].lesson.id],
    }))],
    assessment: {
      id: `${id}-review`, title: `${title} review`,
      revision: assessmentRevision,
      description: 'Apply the unit’s decisions to new Larkspur situations. Each answer links to the lesson that teaches the reasoning.',
      questions: practiceLessons.map(entry => entry.review),
    },
  };
}

export const courseId = course;
