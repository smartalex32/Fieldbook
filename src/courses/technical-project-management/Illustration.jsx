import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import control from './figures/control.jsx';
import delivery from './figures/delivery.jsx';
import planning from './figures/planning.jsx';
import scheduling from './figures/scheduling.jsx';

const drawings = { ...planning, ...scheduling, ...control, ...delivery };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
