import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import credibility from './figures/credibility.jsx';
import experiments from './figures/experiments.jsx';
import purpose from './figures/purpose.jsx';
import time from './figures/time.jsx';

const drawings = { ...purpose, ...time, ...experiments, ...credibility };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
