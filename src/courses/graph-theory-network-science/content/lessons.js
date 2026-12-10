export const math = String.raw;

const mcs = 'https://courses.csail.mit.edu/6.042/spring18/mcs.pdf';
const ns = 'https://networksciencebook.com/';
const ek = 'https://www.cs.cornell.edu/home/kleinber/networks-book/';
const sgt = 'https://www.cs.yale.edu/homes/spielman/561/';

export const mit = section => ({ label: `Lehman, Leighton and Meyer, Mathematics for Computer Science, ${section}`, url: mcs });
export const barabasi = section => ({ label: `Barabási, Network Science, ${section}`, url: ns });
export const cornell = section => ({ label: `Easley and Kleinberg, Networks, Crowds, and Markets, ${section}`, url: ek });
export const spielman = section => ({ label: `Spielman, Spectral Graph Theory, ${section}`, url: sgt });
export const paper = (label, doi) => ({ label, url: `https://doi.org/${doi}` });

function concepts(ideas) {
  return ideas.map(([title, text, derivation]) => ({ title, text, ...(derivation && { derivation }) }));
}

export function opening({ ideas, ...lesson }) {
  return { ...lesson, intro: true, markdown: true, minutes: 5, illustration: false, concepts: concepts(ideas), questions: [] };
}

export function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export function practice({ ideas, worked, transfer, exercises, check, figure, ...lesson }) {
  return {
    ...lesson,
    markdown: true,
    minutes: lesson.minutes ?? 15,
    illustration: Boolean(figure),
    ...(figure && { figureAfter: figure }),
    concepts: concepts(ideas),
    examples: [worked, transfer].map(([title, text]) => ({ title, text })),
    questions: exercises.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: `${lesson.id}-check`,
      title: 'Check your reasoning',
      questions: [item('apply', lesson.id, ...check)],
    },
  };
}
