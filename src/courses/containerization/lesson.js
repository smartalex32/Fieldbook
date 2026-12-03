export function lesson(id, title, summary, { concepts, practice, sources, lab, figure = false, ...instruction }) {
  return {
    id,
    title,
    summary,
    markdown: true,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    sources: sources.map(([label, url]) => ({ label, url })),
    illustration: figure,
    ...instruction,
    ...(lab && { lab: lab.id, labPrompt: lab.prompt }),
  };
}

export function unit(id, title, lessons) {
  return { id, title, lessons };
}
