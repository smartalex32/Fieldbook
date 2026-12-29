import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import changing from './figures/changing.jsx';
import growing from './figures/growing.jsx';
import joining from './figures/joining.jsx';
import starting from './figures/starting.jsx';
import talking from './figures/talking.jsx';

const drawings = { ...starting, ...talking, ...growing, ...joining, ...changing };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
