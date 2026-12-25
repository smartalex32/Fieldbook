import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import deciding from './figures/deciding.jsx';
import direction from './figures/direction.jsx';
import growing from './figures/growing.jsx';
import interfaces from './figures/interfaces.jsx';

const drawings = { ...deciding, ...interfaces, ...growing, ...direction };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
