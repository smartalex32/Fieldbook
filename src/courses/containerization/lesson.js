export function lesson(id, title, summary, { concepts, practice, sources, lab, figure = false, ...instruction }) {
  const figures = { ...instruction.conceptFigures };
  if (!instruction.figureAfter && Object.keys(figures).length) {
    const [title, first] = Object.entries(figures)[0];
    instruction.figureAfter = title;
    instruction.primaryFigure = first;
    delete figures[title];
  }
  return {
    id,
    title,
    summary,
    markdown: true,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sources.map(([label, url]) => ({ label, url })),
    illustration: figure || Boolean(instruction.figureAfter),
    ...instruction,
    conceptFigures: figures,
    ...(lab && { lab: lab.id, labPrompt: lab.prompt }),
  };
}

export function unit(id, title, lessons) {
  return { id, title, lessons };
}
