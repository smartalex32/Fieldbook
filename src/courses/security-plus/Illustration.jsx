import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import architecture from './figures/architecture.jsx';
import basics from './figures/basics.jsx';
import operations from './figures/operations.jsx';
import programme from './figures/programme.jsx';
import threats from './figures/threats.jsx';

const drawings = { ...basics, ...threats, ...architecture, ...operations, ...programme };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
