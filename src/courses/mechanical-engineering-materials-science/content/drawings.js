// The first pair supplies the primary illustration. Further drawings follow their own headings.
const placements = {
  'statics-introduction': [
    ['A load needs a path', 'shelf-path'],
    ['Drawing a body free', 'shelf-free'],
  ],
  'equilibrium-and-free-bodies': [
    ['Cut the body free', 'equilibrium-and-free-bodies'],
    ['Balance forces and moments', 'plank-turn'],
  ],
  'structural-loads-and-safety': [
    ['Kinds of load and the load path', 'strip-width'],
    ['Combine loads, then keep a margin', 'line-load'],
  ],
  'trusses-and-internal-forces': [
    ['Why truss members carry only axial force', 'trusses-and-internal-forces'],
    ['The method of joints', 'apex-cut'],
  ],
  'dynamics-introduction': [
    ['Acceleration adds load', 'lift-start'],
    ['Sudden and repeated loads', 'repeated-lift'],
  ],
  'inertial-and-rotating-loads': [
    ['Newton’s law with moving parts', 'cable-load'],
    ['Rotating unbalance', 'eccentric-spin'],
  ],
};

export function illustrate(lesson) {
  if (!placements[lesson.id]) return lesson;
  const [[figureAfter, figureId], ...others] = placements[lesson.id];
  return { ...lesson, illustration: true, figureId, figureAfter, conceptFigures: Object.fromEntries(others) };
}
