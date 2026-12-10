export function source(label, url) {
  return { label, url };
}

const concepts = entries => entries.map(([title, text]) => ({ title, text }));
const follow = (course, lesson, why) => `${why} [Open the refresher](#course/${course}/${lesson}).`;

export function intro(id, title, summary, entries, sources, fields = {}) {
  return { id, title, summary, intro: true, minutes: 7, markdown: true,
    illustration: false, concepts: concepts(entries), questions: [], sources, ...fields };
}

function item(id, [prompt, choices, correct, explanation], lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export function practice(id, title, summary, {
  teach, example, questions, check, review, sources, refresher, ...fields
}) {
  return {
    lesson: {
      id, title, summary, outcome: summary, minutes: 18, markdown: true, illustration: false,
      concepts: concepts(teach), examples: [{ title: example[0], text: example[1] }],
      questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
      knowledgeCheck: { id: `${id}-check`, title: 'Check your understanding', questions: [item('apply', check, id)] },
      sources, ...(refresher ? { relevance: follow(...refresher) } : {}), ...fields,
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
      id: `${id}-review`, title: `${title} review`,
      description: 'Apply the unit’s decisions to new cases. Each answer links to the lesson that teaches the reasoning.',
      questions: practiceLessons.map(entry => entry.review),
    },
  };
}
