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
  'fluids-introduction': {
    figureId: 'bag-load', figureAfter: 'Water pushes on surfaces',
    conceptFigures: {'Moving water carries material and energy': 'bucket-flow'},
  },
  'pressure-and-buoyancy': {
    figureId: 'pressure-and-buoyancy', figureAfter: 'A water column has weight',
    conceptFigures: {'The difference in pressure supports a float': 'float-volume'},
  },
  'continuity-and-bernoulli': {
    figureId: 'continuity-and-bernoulli', figureAfter: 'Follow mass through a section',
    conceptFigures: {'Budget head in real hardware': 'head-budget'},
  },
  'viscous-flow-and-loads': {
    figureId: 'viscous-flow-and-loads', figureAfter: 'A wall develops a boundary layer',
    conceptFigures: {'Separate passage loss from external loads': 'tube-loss'},
  },
  'flow-similarity-and-cfd': {
    figureId: 'scale-fork', figureAfter: 'Match effects as well as shape',
    conceptFigures: {'Give the numerical model a physical target': 'mesh-taps'},
  },
  'thermodynamics-introduction': {
    figureId: 'flask-cut', figureAfter: 'Decide what belongs inside',
    conceptFigures: {'The same energy can have different uses': 'energy-split'},
  },
  'thermal-states-and-ideal-gas': {
    figureId: 'kelvin-ruler', figureAfter: 'Use kelvin and absolute pressure',
    conceptFigures: {'Name which variables are held fixed': 'sealed-load'},
  },
  'first-law-and-processes': {
    figureId: 'first-law-and-processes', figureAfter: 'Boundary work is an area',
    conceptFigures: {'Insulation changes the path': 'cold-piston'},
  },
  'entropy-and-machines': {
    figureId: 'entropy-pair', figureAfter: 'Energy balances give direction only with entropy',
    conceptFigures: {'Cooling moves heat using work': 'fridge-work'},
  },
  'heat-transfer-introduction': {
    figureId: 'lid-fork', figureAfter: 'Find the paths between temperatures',
    conceptFigures: {'A temperature can take time to settle': 'warm-delay'},
  },
  'heat-paths-and-resistance': {
    figureId: 'wall-section', figureAfter: 'A wall conducts down a temperature gradient',
    conceptFigures: {'Series and parallel paths': 'heat-paths-and-resistance'},
  },
  'thermal-transients': {
    figureId: 'heat-store', figureAfter: 'Thermal mass delays the response',
    conceptFigures: {'Read the target and time constant separately': 'rise-clock'},
  },
  'heat-exchangers': {
    figureId: 'heat-exchangers', figureAfter: 'Use both fluid balances',
    conceptFigures: {'The smaller capacity rate sets a bound': 'duty-ceiling'},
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
