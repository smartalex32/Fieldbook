import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import accountability from './figures/accountability.jsx';
import duties from './figures/duties.jsx';
import evidence from './figures/evidence.jsx';
import information from './figures/information.jsx';

const drawings = { ...duties, ...evidence, ...information, ...accountability };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
