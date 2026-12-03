export const nasa = (section, page) => ({
  label: 'NASA-STD-7009B · ' + section + ' (NASA applicability example)',
  url: 'https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf#page=' + page,
});

export const dod = (section, page) => ({
  label: 'DoDI 5000.61 (17 September 2024) · ' + section + ' (in-scope DoD policy example)',
  url: 'https://www.esd.whs.mil/Portals/54/Documents/DD/issuances/dodi/500061p.pdf#page=' + page,
});

export const factorial = {
  label: 'NIST/SEMATECH e-Handbook · §5.3.3.3.1 Two-level full factorial designs',
  url: 'https://www.itl.nist.gov/div898/handbook/pri/section3/pri3331.htm',
};

export function lesson({ concepts, example, practice, check, ...fields }) {
  return {
    markdown: true,
    illustration: Boolean(fields.figureAfter),
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: example[0], text: example[1] }],
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [{ id: 'application', ...check }],
    },
  };
}
