export function lesson({ concepts, practice, ...fields }) {
  return {
    markdown: true,
    illustration: Boolean(fields.figureAfter),
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
  };
}

const nasaChapters = {
  2: 'fundamentals-of-systems-engineering',
  3: 'nasa-program-project-life-cycle',
  4: 'system-design-processes',
  5: 'product-realization',
  6: 'crosscutting-technical-management',
};

export function nasa(chapter, locator) {
  return {
    label: 'NASA Systems Engineering Handbook, ' + locator,
    url: 'https://www.nasa.gov/reference/' + chapter + '-0-' + nasaChapters[chapter] + '/',
  };
}

export function sebok(page, title) {
  return { label: 'SEBoK Part 3, ' + title, url: 'https://sebokwiki.org/wiki/' + page };
}
