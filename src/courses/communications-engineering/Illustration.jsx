import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import coding from './figures/coding.jsx';
import foundations from './figures/foundations.jsx';
import modulation from './figures/modulation.jsx';
import systems from './figures/systems.jsx';

const drawings = { ...foundations, ...modulation, ...coding, ...systems };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
