const mit = 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/';
const princeton = 'https://algs4.cs.princeton.edu/';
const design = 'https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/';

export const introAlgorithms = (section) => ({
  label: `MIT 6.006, Introduction to Algorithms, ${section}`,
  url: mit,
});

export const algorithms = (section, path = 'lectures/') => ({
  label: `Sedgewick and Wayne, Algorithms, 4th ed., ${section}`,
  url: princeton + path,
});

export const designAlgorithms = (section) => ({
  label: `MIT 6.046J, Design and Analysis of Algorithms, ${section}`,
  url: design,
});

export function reading({ concepts, ...fields }) {
  return {
    ...lessonFields(fields, concepts),
    intro: true,
    minutes: 6,
    questions: [],
  };
}

export function practice({ concepts, example, question, questions = [question], ...fields }) {
  return {
    ...lessonFields(fields, concepts),
    minutes: 16,
    examples: [{ title: example[0], text: example[1] }],
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
  };
}

function lessonFields(fields, concepts) {
  return {
    illustration: Boolean(fields.figureAfter),
    ...fields,
    outcome: fields.summary,
    markdown: true,
    concepts: concepts.map(([title, text, details]) => ({ title, text, details })),
  };
}
