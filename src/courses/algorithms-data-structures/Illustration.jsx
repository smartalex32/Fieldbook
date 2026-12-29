import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import foundations from './figures/foundations.jsx';
import graphs from './figures/graphs.jsx';
import indexes from './figures/indexes.jsx';
import limits from './figures/limits.jsx';
import order from './figures/order.jsx';
import scale from './figures/scale.jsx';
import strategies from './figures/strategies.jsx';

const drawings = { ...foundations, ...order, ...indexes, ...graphs, ...strategies, ...scale, ...limits };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
