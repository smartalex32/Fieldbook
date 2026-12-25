import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import advanced from './figures/advanced.jsx';
import foundations from './figures/foundations.jsx';
import ownership from './figures/ownership.jsx';
import worth from './figures/worth.jsx';

const drawings = { ...foundations, ...worth, ...ownership, ...advanced };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
