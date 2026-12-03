export function lesson({ check, ...content }) {
  return {
    minutes: 12,
    markdown: true,
    illustration: false,
    ...content,
    knowledgeCheck: {
      id: content.id + '-check',
      title: 'Check your understanding',
      questions: [{ ...check, lessonId: content.id }],
    },
  };
}

export const concept = (title, text) => ({ title, text });
export const worked = (prompt, answer) => ({ prompt, answer });
export const scored = (id, prompt, choices, correct, explanation, lessonId) => ({
  id, prompt, choices, correct, explanation, ...(lessonId ? { lessonId } : {}),
});

const foundationSyllabus = 'https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf';
export const ctfl = section => ({
  label: 'ISTQB Foundation Level syllabus v4.0.1, ' + section,
  url: foundationSyllabus,
});

export const sources = {
  quality: { label: 'ISO/IEC 25010:2023, product quality model', url: 'https://www.iso.org/standard/78176.html' },
  vv: { label: 'IEEE 1012-2024, verification and validation', url: 'https://standards.ieee.org/ieee/1012/7324/' },
  techniques: { label: 'ISO/IEC/IEEE 29119-4:2021, test techniques', url: 'https://www.iso.org/standard/79430.html' },
  documentation: { label: 'ISO/IEC/IEEE 29119-3:2021, test documentation', url: 'https://www.iso.org/standard/79429.html' },
  process: { label: 'ISO/IEC/IEEE 29119-2:2021, test processes', url: 'https://www.iso.org/standard/79428.html' },
  mit: { label: 'MIT 6.102, Reading 2, Testing', url: 'https://web.mit.edu/6.102/www/sp26/classes/02-testing/' },
  quickcheck: { label: 'Claessen and Hughes, QuickCheck, ICFP 2000', url: 'https://research.chalmers.se/en/publication/?id=237427' },
  mutation: { label: 'Ammann and Offutt, Introduction to Software Testing, 2nd ed., chapter 9 overview', url: 'https://www.cambridge.org/highereducation/books/introduction-to-software-testing/95E57CCADEA697EC8594F03729F47311/syntax-based-testing/E6654D20E83F4445A97B2BFA47BD8402' },
  nasa: { label: 'NASA-STD-7009B, Standard for Models and Simulations', url: 'https://standards.nasa.gov/standard/NASA/NASA-STD-7009' },
  accreditation: { label: 'DoDI 5000.61, modelling and simulation VV&A', url: 'https://www.esd.whs.mil/Portals/54/Documents/DD/issuances/dodi/500061p.pdf' },
};
