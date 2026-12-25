import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import StaticIllustration from './StaticIllustration.jsx';
import radarBasics from './figures/radar-basics.jsx';
import radarBasicsText from './content/diagrams/radar-basics.js';

const drawings = {
  ...radarBasics,
};
const diagrams = {
  ...radarBasicsText,
};

export default function Illustration({ lesson, figure = lesson.id }) {
  // Lessons without a new drawing keep the earlier one.
  if (!Object.hasOwn(drawings, figure)) return figure === lesson.id ? <StaticIllustration lesson={lesson} /> : null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
