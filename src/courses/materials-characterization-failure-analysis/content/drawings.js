const placements = {
  'start-with-the-decision': [
    ['Name what has to work', 'load-threshold'],
    ['Measure on the right scale', 'scale-ladder'],
  ],
  'specimens-and-controls': [
    ['Keep parent and child records', 'specimens-and-controls'],
    ['Choose controls that answer different questions', 'control-pair'],
  ],
  'sampling-and-uncertainty': [
    ['Sample what the decision covers', 'sample-map'],
    ['Separate bias from scatter', 'bias-scatter'],
    ['Combine terms on the same basis', 'error-legs'],
  ],
  'what-an-image-shows': [
    ['Use scale and contrast', 'scale-zoom'],
    ['Ask what sent the signal', 'signal-source'],
  ],
  'optical-microscopy': [
    ['Choose how light reaches the piece', 'resolution-pair'],
    ['Plan the prepared plane', 'section-cut'],
    ['Count area on a declared basis', 'point-mask'],
  ],
  'scanning-electron-microscopy': [
    ['Scan and collect one signal at a time', 'escape-section'],
    ['Match field, scale and history', 'registered-patch'],
  ],
  'transmission-and-force-microscopy': [
    ['Look through a thin specimen', 'transmission-and-force-microscopy'],
    ['Trace the surface', 'terrace-step'],
  ],
  'read-a-pattern': [
    ['Ask what varies', 'pattern-axes'],
    ['Separate background and matches', 'blank-gap'],
  ],
  'crystal-planes-and-wave-paths': [
    ['Follow one extra path', 'crystal-planes-and-wave-paths'],
    ['Watch what the instrument labels', ['detector-arc', 'wave-sum']],
  ],
  'x-ray-diffraction': [
    ['Predict an allowed angle', 'bragg-angle'],
    ['Compare a pattern of lines', 'phase-lines'],
    ['Check position and width independently', 'width-check'],
  ],
  'raman-and-infrared': [
    ['Follow the energy that changes', 'photon-shift'],
    ['Use complementary selection rules', 'bond-motion'],
    ['Compare matched blanks and references', 'blank-spectrum'],
  ],
  'elemental-x-ray-spectroscopy': [
    ['Measure energies emitted from a volume', 'interaction-volume'],
    ['Match energies to elements', 'element-lines'],
    ['Retain background and overlapping lines', 'overlap-count'],
    ['Separate elemental presence from identity', 'joint-cut'],
  ],
  'what-heating-reveals': [
    ['Specify the temperature history', 'heat-ramp'],
    ['Read a hold on a graph', 'ramp-hold'],
    ['Separate heat flow from mass', 'two-signals'],
  ],
  'differential-scanning-calorimetry': [
    ['Compare a sample with a reference', 'twin-pans'],
    ['Distinguish a step from a peak', 'step-peak'],
    ['Turn area into energy', 'thermal-area'],
  ],
  'thermogravimetric-analysis': [
    ['Track mass under a declared programme', 'mass-steps'],
    ['Keep the denominator and atmosphere', 'residue-pair'],
  ],
  'choose-a-load-test': [
    ['Start with how the load arrives', 'load-history'],
    ['Separate geometry from response', 'geometry-pair'],
  ],
  'tensile-stress-strain': [
    ['Divide by original dimensions', 'coupon-gauge'],
    ['Read the slope and the offset', 'slope-offset'],
    ['Read the maximum and what follows', 'last-load'],
  ],
  'compression-hardness-and-impact': [
    ['Check compression geometry and alignment', 'crush-bow'],
    ['Use a declared hardness scale', ['indent-read', 'rockwell-depth']],
    ['Measure impact energy under matched conditions', 'pendulum-loss'],
  ],
  'fracture-toughness': [
    ['Account for a sharp crack', 'fracture-toughness'],
    ['Use compatible conditions', 'toughness-test'],
  ],
  'fatigue-testing': [
    ['Describe the load cycle', 'cycle-extrema'],
    ['Read the cycles axis by ratios', 'stress-life'],
    ['Keep runouts and avoid unsupported extrapolation', 'runout-arrows'],
  ],
  'creep-testing': [
    ['Hold a condition and measure the other quantity', 'hold-pair'],
    ['Read the shape and rate', ['creep-stages', 'rate-segment']],
  ],
  'look-before-cutting': [
    ['Plan coverage and a reference', 'coverage-gap'],
    ['Think about a returned signal', 'round-trip'],
  ],
  'ultrasonic-inspection': [
    ['Send sound and compare echoes', 'echo-wall'],
    ['Halve the round trip', 'face-datum'],
    ['Keep a map and a detection boundary', 'echo-map'],
  ],
  'radiographic-inspection': [
    ['Follow what reaches the detector', 'path-loss'],
    ['Separate projection from depth', 'radiographic-inspection'],
    ['Check image quality with a known object', 'wire-image'],
  ],
  'compare-delamination-evidence': [
    ['Distinguish likely geometries', 'ply-gaps'],
    ['Compare before and after', 'compare-delamination-evidence'],
    ['Combine methods at different scales', 'section-link'],
  ],
  'investigate-with-the-piece-intact': [
    ['Record what changed and when', 'event-line'],
    ['Put different claims in different records', 'connector-claims'],
  ],
  'corrosion-and-degradation': [
    ['Check the conditions for corrosion', 'washer-pairs'],
    ['Separate residue from a changed material', 'pit-profile'],
    ['Measure retained function after exposure', 'wet-film'],
  ],
  'fractography-and-failure-surfaces': [
    ['Locate candidate origins at low magnification', 'fractography-and-failure-surfaces'],
    ['Read local features and limits', 'feature-inset'],
    ['Challenge the origin and its cause', 'record-match'],
  ],
  'trace-the-root-cause': [
    ['Build a time-ordered evidence table', 'record-order'],
    ['Keep a place for missing evidence', 'map-withheld'],
    ['Ask what the alternatives predict', 'predict-echo'],
  ],
  'qualification-decision': [
    ['Qualify the method for its intended use', 'reference-target'],
    ['Count what the method finds', 'detection-curve'],
    ['Check the material against independent requirements', 'load-gate'],
    ['Choose a disposition with uncertainty', 'release-gap'],
  ],
};
export function illustrate(lesson) {
  const [[figureAfter, figureId], ...rest] = placements[lesson.id];
  return { ...lesson, illustration: true, figureAfter, figureId, conceptFigures: Object.fromEntries(rest) };
}
