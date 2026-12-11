export function source(label, url) {
  return { label, url };
}

const concepts = entries => entries.map(([title, text]) => ({ title, text }));
const refresher = ([course, lesson, why]) => `${why} [Open the refresher](#course/${course}/${lesson}).`;

// An explanation-only unit opening.
export function intro(id, title, summary, entries, sources, fields = {}) {
  return { id, title, summary, intro: true, minutes: 7, markdown: true,
    illustration: false, concepts: concepts(entries), questions: [], sources, ...fields };
}

function item(id, [prompt, choices, correct, explanation], lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

// A practice lesson with a worked example, revealable questions, one scored check and one review item.
export function practice(id, title, summary, {
  outcome, teach, example, questions, check, review, sources, refreshers = [], relevance, ...fields
}) {
  const notes = [relevance, ...refreshers.map(refresher)].filter(Boolean).join(' ');
  return {
    lesson: {
      id, title, summary, outcome, minutes: 18, markdown: true, illustration: false,
      concepts: concepts(teach), examples: [{ title: example[0], text: example[1] }],
      questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
      knowledgeCheck: { id: `${id}-check`, revision: 2, title: 'Check your understanding', questions: [item('apply', check, id)] },
      sources, ...(notes ? { relevance: notes } : {}), ...fields,
    },
    review: item(id, review, id),
  };
}

export function unit(id, title, opening, ...practiceLessons) {
  return {
    id, title,
    lessons: [opening, ...practiceLessons.map(({ lesson }, index) => ({
      ...lesson,
      prerequisites: [index === 0 ? opening.id : practiceLessons[index - 1].lesson.id],
    }))],
    assessment: {
      id: `${id}-review`, revision: 2, title: `${title} review`,
      description: 'Apply the unit’s decisions to new cases in the Alder Basin network. Each answer links to the lesson that teaches the reasoning.',
      questions: practiceLessons.map(entry => entry.review),
    },
  };
}

export const lab = (kind, prompt, note, options = {}) => ({
  lab: kind, labOptions: { kind, ...options }, labPrompt: prompt, ...(note ? { labModelNote: note } : {}),
});
