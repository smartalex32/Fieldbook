import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import coordination from './figures/coordination.jsx';
import evidence from './figures/evidence.jsx';
import foundations from './figures/foundations.jsx';
import resilience from './figures/resilience.jsx';
import storage from './figures/storage.jsx';
import time from './figures/time.jsx';
import transactions from './figures/transactions.jsx';

const drawings = { ...foundations, ...time, ...storage, ...coordination, ...transactions, ...resilience, ...evidence };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
      <Drawing />
    </StaticFigure>
  );
}
