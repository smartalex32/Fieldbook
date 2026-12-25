import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import StaticIllustration from './StaticIllustration.jsx';
import arraysCaptions from './content/diagrams/arrays-and-imaging.js';
import arrays from './figures/arrays-and-imaging.jsx';
import systemsCaptions from './content/diagrams/systems-engineering.js';
import systems from './figures/systems-engineering.jsx';

const diagrams = {
  ...arraysCaptions,
  ...systemsCaptions,
};

const drawings = {
  ...arrays,
  ...systems,
};

export default function Illustration({ lesson, figure = lesson.id }) {
  // Lessons that are still waiting for a new drawing keep the old one.
  if (!Object.hasOwn(diagrams, figure)) return lesson.conceptFigures ? null : <StaticIllustration lesson={lesson} />;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
