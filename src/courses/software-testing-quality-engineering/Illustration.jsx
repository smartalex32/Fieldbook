import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import build from './figures/build.jsx';
import design from './figures/design.jsx';
import evidence from './figures/evidence.jsx';

const drawings = { ...design, ...build, ...evidence };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
