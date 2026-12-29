import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import evidence from './figures/evidence.jsx';
import federation from './figures/federation.jsx';
import interfaces from './figures/interfaces.jsx';
import timing from './figures/timing.jsx';

const drawings = { ...federation, ...timing, ...interfaces, ...evidence };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
