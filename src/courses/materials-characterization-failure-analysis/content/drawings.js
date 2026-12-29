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
    ['Combine terms on the same basis', 'error-legs'],
  ],
  'what-an-image-shows': [
    ['Use scale and contrast', 'scale-zoom'],
    ['Ask what sent the signal', 'signal-source'],
  ],
  'optical-microscopy': [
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
};
export function illustrate(lesson) {
  if (!placements[lesson.id]) return lesson;
  const [[figureAfter, figureId], ...rest] = placements[lesson.id];
  return { ...lesson, illustration: true, figureAfter, figureId, conceptFigures: Object.fromEntries(rest) };
}
