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
    conceptFigures: { 'From position to acceleration': 'hoist-slope', 'Use a slope or an area': 'hoist-area' },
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
  'work-energy-power': {
    figureId: 'lift-height',
    figureAfter: 'Force along motion does work',
    conceptFigures: { 'Power is a rate': 'lift-rate' },
  },
  'impulse-and-collisions': {
    figureId: 'impulse-and-collisions',
    figureAfter: 'Track the two-cart system',
    conceptFigures: { 'Use restitution to connect the outgoing speeds': 'unequal-carts' },
  },
  'rotation-and-vibration-introduction': {
    figureId: 'door-sweep',
    figureAfter: 'Where a load acts matters',
    conceptFigures: { 'A mount can store and lose energy': 'mount-decay' },
  },
  'rigid-body-rotation': {
    figureId: 'rigid-body-rotation',
    figureAfter: 'Torque depends on the lever arm',
    conceptFigures: { 'Equilibrium includes force and moment': 'tie-balance' },
  },
  'angular-momentum-and-gravity': {
    figureId: 'spin-rig',
    figureAfter: 'Track the chosen axis',
    conceptFigures: {
      'Pick a scale for constant gravity': 'gravity-height',
      'A central force has zero central torque': 'radial-torque',
    },
  },
  'oscillator-response': {
    figureId: 'spring-sag',
    figureAfter: 'A restoring force sets a natural frequency',
    conceptFigures: {
      'Damping changes the free response': 'damped-release',
      'Driving produces a frequency-dependent response': 'resonant-bend',
    },
  },
  'fluids-introduction': {
    figureId: 'bag-load',
    figureAfter: 'Water pushes on surfaces',
    conceptFigures: { 'Moving water carries material and energy': 'bucket-flow' },
  },
  'pressure-and-buoyancy': {
    figureId: 'pressure-and-buoyancy',
    figureAfter: 'A water column has weight',
    conceptFigures: { 'The difference in pressure supports a float': 'float-volume' },
  },
  'continuity-and-bernoulli': {
    figureId: 'continuity-and-bernoulli',
    figureAfter: 'Follow mass through a section',
    conceptFigures: { 'Budget head in real hardware': 'head-budget' },
  },
  'viscous-flow-and-loads': {
    figureId: 'viscous-flow-and-loads',
    figureAfter: 'A wall develops a boundary layer',
    conceptFigures: {
      'Viscosity transfers momentum across layers': 'pipe-regimes',
      'Pressure loss inside a pipe': 'tube-loss',
      'Drag and lift outside': 'cover-wake',
    },
  },
  'flow-similarity-and-cfd': {
    figureId: 'scale-fork',
    figureAfter: 'Match effects as well as shape',
    conceptFigures: { 'Give the numerical model a physical target': 'mesh-taps' },
  },
  'thermodynamics-introduction': {
    figureId: 'flask-cut',
    figureAfter: 'Decide what belongs inside',
    conceptFigures: { 'The same energy can have different uses': 'energy-split' },
  },
  'thermal-states-and-ideal-gas': {
    figureId: 'kelvin-ruler',
    figureAfter: 'Use kelvin and absolute pressure',
    conceptFigures: { 'Name which variables are held fixed': 'sealed-load' },
  },
  'first-law-and-processes': {
    figureId: 'first-law-and-processes',
    figureAfter: 'Boundary work is an area',
    conceptFigures: { 'Insulation changes the path': 'cold-piston' },
  },
  'entropy-and-machines': {
    figureId: 'entropy-pair',
    figureAfter: 'Energy balances give direction only with entropy',
    conceptFigures: { 'Cooling moves heat using work': 'fridge-work' },
  },
  'heat-transfer-introduction': {
    figureId: 'lid-fork',
    figureAfter: 'Find the paths between temperatures',
    conceptFigures: { 'A temperature can take time to settle': 'warm-delay' },
  },
  'heat-paths-and-resistance': {
    figureId: 'wall-section',
    figureAfter: 'A wall conducts down a temperature gradient',
    conceptFigures: {
      'When radiation changes the answer': 'outside-radiation',
      'Series and parallel paths': 'heat-paths-and-resistance',
    },
  },
  'thermal-transients': {
    figureId: 'heat-store',
    figureAfter: 'Thermal mass delays the response',
    conceptFigures: { 'Read the target and time constant separately': 'rise-clock' },
  },
  'heat-exchangers': {
    figureId: 'heat-exchangers',
    figureAfter: 'Use both fluid balances',
    conceptFigures: {
      'Respect local gradients and fouling': 'counterflow-profile',
      'The smaller capacity rate sets a bound': 'duty-ceiling',
    },
  },
  'wave-physics-introduction': {
    figureId: 'cork-track',
    figureAfter: 'A change moves across the medium',
    conceptFigures: { 'Two disturbances can meet': 'pulse-meet' },
  },
  'waves-and-phase': {
    figureId: 'wave-scales',
    figureAfter: 'A travelling pattern needs two scales',
    conceptFigures: { 'Follow one phase': 'waves-and-phase' },
  },
  'interference-and-modes': {
    figureId: 'signed-sum',
    figureAfter: 'Add the signed disturbances',
    conceptFigures: {
      'Compare the distances to the microphone': 'path-difference',
      'Openings spread waves': 'slit-spread',
      'The ends select modes': 'interference-and-modes',
    },
  },
  'acoustic-measurements': {
    figureId: 'sound-shell',
    figureAfter: 'Separate spreading and excess loss',
    conceptFigures: { 'Motion changes spacing between crests': 'crest-gap' },
  },
  'fields-light-and-optics': {
    figureId: 'field-pull',
    figureAfter: 'Fields describe forces in space',
    conceptFigures: {
      'Light can travel through vacuum': 'light-wave',
      'Rays bend at a boundary': 'fields-light-and-optics',
      'A lens forms an image under a different approximation': 'lens-cross',
    },
  },
  'modern-physics-limits': {
    figureId: 'red-packet',
    figureAfter: 'Light deposits energy in quanta',
    conceptFigures: {
      'Matter shows wave behaviour at small scales': 'band-gap',
      'Relativity changes time when speeds are large': 'clock-ratio',
    },
  },
  'engineering-evidence-introduction': {
    figureId: 'tank-timed',
    figureAfter: 'Account for what crosses the boundary',
    conceptFigures: { 'Compare against an independent observation': 'bucket-check' },
  },
  'balance-and-closure': {
    figureId: 'balance-and-closure',
    figureAfter: 'Draw the accounting boundary',
    conceptFigures: {
      'Material response closes a balance': 'outlet-rule',
      'Choose boundary and initial conditions': 'start-level',
    },
  },
  'verify-and-measure': {
    figureId: 'step-chords',
    figureAfter: 'Check a solver against a result you know',
    conceptFigures: { 'Use a distinct comparison': 'measured-interval', 'Build an uncertainty budget': 'spread-bars' },
  },
  'station-design-review': {
    figureId: 'mast-pair',
    figureAfter: 'Use one stated operating point',
    conceptFigures: {
      'Apply a thermal and pressure screen': 'case-temperature',
      'Carry margins to the decision': 'vapour-gap',
    },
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
