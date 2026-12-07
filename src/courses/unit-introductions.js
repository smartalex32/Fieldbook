export function withUnitIntroductions(curriculum, introductions) {
  return curriculum.map(group => ({
    ...group,
    units: group.units.map(unit => {
      const introduction = introductions[unit.id];
      if (!introduction) return unit;

      const [first, ...rest] = unit.lessons;
      const id = unit.id + '-introduction';
      const { title, summary, preparation, concepts } = introduction;
      return {
        ...unit,
        lessons: [
          {
            id, title, summary, intro: true, minutes: 4, markdown: true, illustration: false,
            relevance: preparation,
            prerequisites: first.prerequisites ?? [],
            concepts: concepts.map(([heading, text]) => ({ title: heading, text })),
            questions: [],
            sources: first.sources,
          },
          { ...first, prerequisites: [...(first.prerequisites ?? []), id] },
          ...rest,
        ],
      };
    }),
  }));
}
