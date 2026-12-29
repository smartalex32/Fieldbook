const placements = {
  'measure-and-model': {
    figureId: 'measure-and-model',
    figureAfter: 'What the instrument sees',
    conceptFigures: { 'What counts as evidence': 'gauge-zero' },
  },
  'units-and-dimensions': {
    figureId: 'plate-grid',
    figureAfter: 'Measure in a consistent system',
    conceptFigures: { 'Check dimensions before calculating': 'plate-thrust' },
  },
  'vectors-and-kinematics': {
    figureId: 'vectors-and-kinematics',
    figureAfter: 'Components inherit the frame',
    conceptFigures: { 'Use a slope or an area': 'hoist-area' },
  },
  'projectile-trajectories': {
    figureId: 'paired-drop',
    figureAfter: 'Two motions with one clock',
    conceptFigures: { 'Choose the physical event': 'impact-vector' },
  },
  'forces-and-balances-introduction': {
    figureId: 'cart-contact',
    figureAfter: 'Draw a boundary around the object',
    conceptFigures: { 'Choose what to track': 'push-interval' },
  },
  'forces-and-friction': {
    figureId: 'forces-and-friction',
    figureAfter: 'Isolate one object',
    conceptFigures: { 'Static friction adjusts up to a limit': 'breakaway' },
  },
};

export function placeFigures(curriculum) {
  return curriculum.map((group) => ({
    ...group,
    units: group.units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) =>
        placements[lesson.id] ? { ...lesson, illustration: true, ...placements[lesson.id] } : lesson,
      ),
    })),
  }));
}
