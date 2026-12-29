import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import asynchronous from './figures/async.jsx';
import execution from './figures/execution.jsx';
import memory from './figures/memory.jsx';
import shared from './figures/shared.jsx';
import speed from './figures/speed.jsx';
import split from './figures/split.jsx';

const drawings = { ...execution, ...shared, ...asynchronous, ...split, ...memory, ...speed };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
