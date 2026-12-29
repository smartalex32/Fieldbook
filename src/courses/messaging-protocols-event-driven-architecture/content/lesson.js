export function source(label, url) {
  return { label, url };
}

/** Each concept is [title, text, drawings]. The drawing named after the lesson is its main one. */
function concepts(id, entries) {
  const drawn = entries.map(([title, , figures = []]) => [title, [figures].flat()]);
  const main = drawn.find(([, figures]) => figures.includes(id))?.[0];
  const others = drawn.map(([title, figures]) => [title, figures.filter(figure => figure !== id)]).filter(([, figures]) => figures.length);
  return {
    concepts: entries.map(([title, text]) => ({ title, text })),
    illustration: Boolean(main),
    ...(main ? { figureAfter: main } : {}),
    ...(others.length ? { conceptFigures: Object.fromEntries(others) } : {}),
  };
}
const follow = (course, lesson, why) => `${why} [Open the refresher](#course/${course}/${lesson}).`;

export function intro(id, title, summary, entries, sources, fields = {}) {
  return { id, title, summary, intro: true, minutes: 7, markdown: true,
    ...concepts(id, entries), questions: [], sources, ...fields };
}

function item(id, [prompt, choices, correct, explanation], lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export function practice(id, title, summary, {
  teach, example, questions, check, review, sources, refresher, ...fields
}) {
  return {
    lesson: {
      id, title, summary, outcome: summary, minutes: 18, markdown: true,
      ...concepts(id, teach), examples: [{ title: example[0], text: example[1] }],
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
