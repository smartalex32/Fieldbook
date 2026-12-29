const placements = {
  'measure-and-model': {
    figureId: 'measure-and-model', figureAfter: 'What the instrument sees',
    conceptFigures: {'What counts as evidence': 'gauge-zero'},
  },
  'units-and-dimensions': {
    figureId: 'plate-grid', figureAfter: 'Measure in a consistent system',
    conceptFigures: {'Check dimensions before calculating': 'plate-thrust'},
  },
  'vectors-and-kinematics': {
    figureId: 'vectors-and-kinematics', figureAfter: 'Components inherit the frame',
    conceptFigures: {'Use a slope or an area': 'hoist-area'},
  },
  'projectile-trajectories': {
    figureId: 'paired-drop', figureAfter: 'Two motions with one clock',
    conceptFigures: {'Choose the physical event': 'impact-vector'},
  },
  'forces-and-balances-introduction': {
    figureId: 'cart-contact', figureAfter: 'Draw a boundary around the object',
    conceptFigures: {'Choose what to track': 'push-interval'},
  },
  'forces-and-friction': {
    figureId: 'forces-and-friction', figureAfter: 'Isolate one object',
    conceptFigures: {'Static friction adjusts up to a limit': 'breakaway'},
  },
  'work-energy-power': {
    figureId: 'lift-height', figureAfter: 'Force along motion does work',
    conceptFigures: {'Power is a rate': 'lift-rate'},
  },
  'impulse-and-collisions': {
    figureId: 'impulse-and-collisions', figureAfter: 'Track the two-cart system',
    conceptFigures: {'Use restitution to connect the outgoing speeds': 'unequal-carts'},
  },
  'rotation-and-vibration-introduction': {
    figureId: 'door-sweep', figureAfter: 'Where a load acts matters',
    conceptFigures: {'A mount can store and lose energy': 'mount-decay'},
  },
  'rigid-body-rotation': {
    figureId: 'rigid-body-rotation', figureAfter: 'Torque depends on the lever arm',
    conceptFigures: {'Equilibrium includes force and moment': 'tie-balance'},
  },
  'angular-momentum-and-gravity': {
    figureId: 'spin-rig', figureAfter: 'Track the chosen axis',
    conceptFigures: {'A central force has zero central torque': 'radial-torque'},
  },
  'oscillator-response': {
    figureId: 'spring-sag', figureAfter: 'A restoring force sets a natural frequency',
    conceptFigures: {'Driving produces a frequency-dependent response': 'resonant-bend'},
  },
};

export function placeFigures(curriculum) {
  return curriculum.map(group => ({
    ...group,
    units: group.units.map(unit => ({
      ...unit,
      lessons: unit.lessons.map(lesson => placements[lesson.id]
        ? { ...lesson, illustration: true, ...placements[lesson.id] }
        : lesson),
    })),
  }));
}
