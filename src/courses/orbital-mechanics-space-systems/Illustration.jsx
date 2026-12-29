import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import gravity from './figures/gravity.jsx';
import shape from './figures/shape.jsx';
import time from './figures/time.jsx';
import earth from './figures/earth.jsx';
import dynamics from './figures/dynamics.jsx';
import design from './figures/design.jsx';
import operations from './figures/operations.jsx';
import evidence from './figures/evidence.jsx';

const drawings = { ...gravity, ...shape, ...time, ...earth, ...dynamics, ...design, ...operations, ...evidence };

export default function Illustration({ lesson, figure = lesson.mainFigure ?? lesson.id }) {
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}><Drawing /></StaticFigure>;
}
